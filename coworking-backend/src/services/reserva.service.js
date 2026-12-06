import { db } from '../config/db.js';

const HORA = 60 * 60 * 1000;
const ZONA_GUATEMALA = -6; // Guatemala es UTC-6
const NOCHE_INICIO = 19; // de 19:00
const NOCHE_FIN = 7; // a 07:00

// cada bloque completo de 24 horas lo cobro con precio_dia
// las horas que sobran van hora por hora: de noche precio_nocturno, sabado o domingo precio_fin_semana, si no precio_hora
const calcularPrecio = (espacio, inicio, fin) => {
  let total = 0;
  let t = inicio.getTime();
  while (fin.getTime() - t >= 24 * HORA) {
    total += Number(espacio.precio_dia);
    t += 24 * HORA;
  }
  for (; t < fin.getTime(); t += HORA) {
    // paso la hora UTC a hora de Guatemala para saber si es de noche o fin de semana
    const local = new Date(t + ZONA_GUATEMALA * HORA);
    const hora = local.getUTCHours();
    const dia = local.getUTCDay(); // 0 = domingo, 6 = sabado

    if (hora >= NOCHE_INICIO || hora < NOCHE_FIN) {
      total += Number(espacio.precio_nocturno);
    } else if (dia === 0 || dia === 6) {
      total += Number(espacio.precio_fin_semana);
    } else {
      total += Number(espacio.precio_hora);
    }
  }
  return total;
};

export const crearReserva = async (usuarioId, { espacio_id, fecha_inicio, fecha_fin }) => {
  const inicio = new Date(fecha_inicio);
  const fin = new Date(fecha_fin);

  // el formato ya lo reviso zod, aqui solo el orden de las fechas
  if (!(fin > inicio)) {
    const error = new Error('La fecha fin debe ser mayor que la fecha inicio');
    error.statusCode = 400;
    throw error;
  }

  // la transaccion necesita un solo cliente del pool para todos los pasos
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    // 1. bloqueo la fila del espacio, otra reserva del mismo espacio espera aqui
    // si el espacio esta inactivo (2) tambien da 404
    const { rows } = await client.query(
      'SELECT precio_hora, precio_dia, precio_fin_semana, precio_nocturno FROM espacios WHERE id = $1 AND estado = 1 FOR UPDATE',
      [espacio_id]
    );
    if (!rows[0]) {
      const error = new Error('Espacio no encontrado');
      error.statusCode = 404;
      throw error;
    }

    // 2. cuento las reservas no canceladas que se cruzan con el horario nuevo
    const solapadas = await client.query(
      `SELECT COUNT(*) FROM reservas
       WHERE espacio_id = $1 AND estado <> 3 AND fecha_inicio < $3 AND fecha_fin > $2`,
      [espacio_id, inicio.toISOString(), fin.toISOString()]
    );

    // 3. si hay choque rechazo sin guardar nada
    if (Number(solapadas.rows[0].count) > 0) {
      const error = new Error('Ese horario ya esta ocupado');
      error.statusCode = 409;
      throw error;
    }

    // 4. si esta libre la guardo en la misma transaccion, las fechas van en UTC
    const precioTotal = calcularPrecio(rows[0], inicio, fin);
    const nueva = await client.query(
      `INSERT INTO reservas (usuario_id, espacio_id, fecha_inicio, fecha_fin, estado, precio_total)
       VALUES ($1, $2, $3, $4, 2, $5) RETURNING *`,
      [usuarioId, espacio_id, inicio.toISOString(), fin.toISOString(), precioTotal]
    );

    await client.query('COMMIT');
    return nueva.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// todas las reservas del usuario, con el nombre del espacio
export const listarMisReservas = async (usuarioId) => {
  const { rows } = await db.query(
    `SELECT r.id, r.fecha_inicio, r.fecha_fin, r.estado, r.precio_total, e.nombre AS espacio
     FROM reservas r
     INNER JOIN espacios e ON e.id = r.espacio_id
     WHERE r.usuario_id = $1
     ORDER BY r.fecha_inicio DESC`,
    [usuarioId]
  );
  return rows;
};

// solo el dueno puede cancelar, si no es suya respondo 404
export const cancelarReserva = async (usuarioId, id) => {
  const { rows } = await db.query(
    'UPDATE reservas SET estado = 3 WHERE id = $1 AND usuario_id = $2 RETURNING *',
    [id, usuarioId]
  );
  if (!rows[0]) {
    const error = new Error('Reserva no encontrada');
    error.statusCode = 404;
    throw error;
  }
  return rows[0];
};

// ocupacion = horas reservadas / horas del periodo * 100, sin contar canceladas
export const estadisticasOcupacion = async (desdeTexto, hastaTexto) => {
  const desde = new Date(desdeTexto);
  const hasta = new Date(hastaTexto);
  if (!(hasta > desde)) {
    const error = new Error('La fecha hasta debe ser mayor que la fecha desde');
    error.statusCode = 400;
    throw error;
  }

  const [espacios, reservas] = await Promise.all([
    db.query('SELECT id, nombre FROM espacios ORDER BY nombre'),
    db.query(
      `SELECT espacio_id, fecha_inicio, fecha_fin, estado, precio_total FROM reservas
       WHERE fecha_inicio < $2 AND fecha_fin > $1`,
      [desde.toISOString(), hasta.toISOString()]
    )
  ]);

  const horasDelPeriodo = (hasta - desde) / HORA;

  // una fila por espacio, la busco rapido por id
  const filas = new Map(espacios.rows.map((espacio) => [
    espacio.id,
    { id: espacio.id, nombre: espacio.nombre, reservas: 0, horas: 0, ingresos: 0 }
  ]));

  let canceladas = 0;
  for (const reserva of reservas.rows) {
    if (reserva.estado === 3) {
      canceladas += 1;
      continue;
    }
    const fila = filas.get(reserva.espacio_id);

    // solo cuento la parte de la reserva que cae dentro del periodo
    const inicio = Math.max(reserva.fecha_inicio.getTime(), desde.getTime());
    const fin = Math.min(reserva.fecha_fin.getTime(), hasta.getTime());

    fila.reservas += 1;
    fila.horas += (fin - inicio) / HORA;
    fila.ingresos += Number(reserva.precio_total);
  }

  const redondear = (valor, decimales) => Number(valor.toFixed(decimales));

  const lista = [...filas.values()].map((fila) => ({
    ...fila,
    horas: redondear(fila.horas, 1),
    ingresos: redondear(fila.ingresos, 2),
    ocupacion: redondear((fila.horas / horasDelPeriodo) * 100, 1)
  }));

  // los espacios mas populares primero (mas reservas)
  lista.sort((a, b) => b.reservas - a.reservas);

  const horasTotales = [...filas.values()].reduce((suma, fila) => suma + fila.horas, 0);
  const total = {
    reservas: lista.reduce((suma, fila) => suma + fila.reservas, 0),
    canceladas,
    horas: redondear(horasTotales, 1),
    ingresos: redondear(lista.reduce((suma, fila) => suma + fila.ingresos, 0), 2),
    // ocupacion de todo el coworking: todos los espacios juntos
    ocupacion: redondear((horasTotales / (horasDelPeriodo * lista.length)) * 100, 1)
  };

  return { espacios: lista, total };
};

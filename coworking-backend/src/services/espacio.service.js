import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileTypeFromBuffer } from 'file-type';
import sharp from 'sharp';
import { db } from '../config/db.js';

const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

export const listarEspacios = async (page, limit, filtros) => {
  const offset = (page - 1) * limit;

  // voy armando la consulta solo con los filtros que llegaron
  const params = [];
  // el catalogo publico solo muestra los activos (estado 1)
  const condiciones = ['e.estado = 1'];
  let joins = '';
  let having = '';

  if (Number(filtros.capacidad) > 0) {
    params.push(Number(filtros.capacidad));
    condiciones.push(`e.capacidad >= $${params.length}`);
  }
  if (Number(filtros.precio_min) > 0) {
    params.push(Number(filtros.precio_min));
    condiciones.push(`e.precio_hora >= $${params.length}`);
  }
  if (Number(filtros.precio_max) > 0) {
    params.push(Number(filtros.precio_max));
    condiciones.push(`e.precio_hora <= $${params.length}`);
  }

  // libre desde/hasta: que no tenga ninguna reserva no cancelada que se cruce
  if (filtros.desde && filtros.hasta) {
    const desde = new Date(filtros.desde);
    const hasta = new Date(filtros.hasta);
    if (!(hasta > desde)) {
      const error = new Error('La fecha hasta debe ser mayor que la fecha desde');
      error.statusCode = 400;
      throw error;
    }
    params.push(desde.toISOString(), hasta.toISOString());
    joins += ` LEFT JOIN reservas r ON r.espacio_id = e.id AND r.estado <> 3
      AND r.fecha_inicio < $${params.length} AND r.fecha_fin > $${params.length - 1}`;
    condiciones.push('r.id IS NULL');
  }

  // facilidades llegan como ids separados por coma, el espacio debe tener todas
  if (filtros.facilidades) {
    const ids = filtros.facilidades.split(',');
    const marcas = ids.map((id) => {
      params.push(id);
      return `$${params.length}`;
    });
    joins += ` LEFT JOIN espacio_facilidades ef ON ef.espacio_id = e.id AND ef.facilidad_id IN (${marcas.join(', ')})`;
    having = ` HAVING COUNT(ef.facilidad_id) = ${ids.length}`;
  }

  const where = ` WHERE ${condiciones.join(' AND ')}`;
  const filtrados = `SELECT e.* FROM espacios e${joins}${where} GROUP BY e.id${having}`;

  const total = await db.query(`SELECT COUNT(*) FROM (${filtrados}) f`, params);
  const totalEspacios = Number(total.rows[0].count);

  // una sola consulta con JOIN para traer las imagenes, sin N+1 (Tarea 5)
  const { rows } = await db.query(
    `SELECT e.*, i.url, i.orden
     FROM (${filtrados} ORDER BY e.created_at LIMIT $${params.length + 1} OFFSET $${params.length + 2}) e
     LEFT JOIN imagenes i ON i.espacio_id = e.id
     ORDER BY e.created_at, i.orden`,
    [...params, limit, offset]
  );

  // el JOIN trae una fila por imagen, las agrupo por espacio
  const espacios = [];
  const porId = new Map();
  for (const fila of rows) {
    const { url, orden, ...datos } = fila;
    if (!porId.has(datos.id)) {
      const espacio = { ...datos, imagenes: [] };
      porId.set(datos.id, espacio);
      espacios.push(espacio);
    }
    if (url) {
      porId.get(datos.id).imagenes.push({ url, orden });
    }
  }

  return {
    espacios,
    meta: { page, limit, total: totalEspacios, totalPages: Math.ceil(totalEspacios / limit) }
  };
};

export const obtenerEspacio = async (id) => {
  const { rows } = await db.query('SELECT * FROM espacios WHERE id = $1 AND estado = 1', [id]);
  if (!rows[0]) {
    const error = new Error('Espacio no encontrado');
    error.statusCode = 404;
    throw error;
  }
  return rows[0];
};

// reviso que las facilidades existan y no vengan repetidas antes de guardar nada
const revisarFacilidades = async (ids) => {
  if (ids.length === 0) return;
  const marcas = ids.map((id, i) => `$${i + 1}`);
  const { rows } = await db.query(`SELECT COUNT(*) FROM facilidades WHERE id IN (${marcas.join(', ')})`, ids);
  if (Number(rows[0].count) !== ids.length) {
    const error = new Error('Alguna facilidad no existe o viene repetida');
    error.statusCode = 400;
    throw error;
  }
};

export const crearEspacio = async (datos, archivos) => {
  if (!archivos || archivos.length === 0) {
    const error = new Error('Debes enviar al menos una imagen en imagenes');
    error.statusCode = 400;
    throw error;
  }
  await revisarFacilidades(datos.facilidades || []);

  // primero reviso y proceso todas, si una falla no guardo nada
  const buffers = [];
  for (const archivo of archivos) {
    const detectedType = await fileTypeFromBuffer(archivo.buffer);
    if (!detectedType || !ALLOWED_MIMES.includes(detectedType.mime)) {
      const error = new Error('Archivo rechazado. Solo se aceptan imagenes jpeg, png o webp');
      error.statusCode = 415;
      throw error;
    }

    const sanitizedBuffer = await sharp(archivo.buffer)
      .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
    buffers.push(sanitizedBuffer);
  }

  const { rows } = await db.query(
    `INSERT INTO espacios (nombre, descripcion, capacidad, precio_hora, precio_dia, precio_fin_semana, precio_nocturno)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [datos.nombre, datos.descripcion, datos.capacidad, datos.precio_hora, datos.precio_dia, datos.precio_fin_semana, datos.precio_nocturno]
  );
  const espacio = { ...rows[0], imagenes: [] };

  // guardo cada imagen en la carpeta uploads del servidor y su url en la tabla imagenes
  for (let i = 0; i < buffers.length; i++) {
    const safeFileName = `${crypto.randomUUID()}.webp`;
    const writeStream = fs.createWriteStream(`uploads/${safeFileName}`);
    writeStream.write(buffers[i]);
    writeStream.end();

    const url = `/uploads/${safeFileName}`;
    await db.query('INSERT INTO imagenes (espacio_id, url, orden) VALUES ($1, $2, $3)', [espacio.id, url, i + 1]);
    espacio.imagenes.push({ url, orden: i + 1 });
  }

  // las facilidades que marco el admin
  espacio.facilidades = datos.facilidades || [];
  for (const facilidadId of espacio.facilidades) {
    await db.query('INSERT INTO espacio_facilidades (espacio_id, facilidad_id) VALUES ($1, $2)', [espacio.id, facilidadId]);
  }

  return espacio;
};

// no hay DELETE: eliminar = poner estado 2, porque reservas no tiene cascade y quiero guardar el historial
export const editarEspacio = async (id, datos) => {
  await revisarFacilidades(datos.facilidades);
  // cambio el espacio y sus facilidades en una sola transaccion
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `UPDATE espacios SET nombre = $1, descripcion = $2, capacidad = $3, precio_hora = $4, precio_dia = $5,
       precio_fin_semana = $6, precio_nocturno = $7, estado = $8
       WHERE id = $9 RETURNING *`,
      [datos.nombre, datos.descripcion, datos.capacidad, datos.precio_hora, datos.precio_dia, datos.precio_fin_semana, datos.precio_nocturno, datos.estado, id]
    );
    if (!rows[0]) {
      const error = new Error('Espacio no encontrado');
      error.statusCode = 404;
      throw error;
    }

    // borro las facilidades que tenia y meto las nuevas
    await client.query('DELETE FROM espacio_facilidades WHERE espacio_id = $1', [id]);
    for (const facilidadId of datos.facilidades) {
      await client.query('INSERT INTO espacio_facilidades (espacio_id, facilidad_id) VALUES ($1, $2)', [id, facilidadId]);
    }

    await client.query('COMMIT');
    return { ...rows[0], facilidades: datos.facilidades };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// para la pantalla del admin: todos, activos e inactivos, con sus facilidades
export const listarEspaciosAdmin = async (page, limit) => {
  const offset = (page - 1) * limit;

  const total = await db.query('SELECT COUNT(*) FROM espacios');
  const totalEspacios = Number(total.rows[0].count);

  // igual que en el catalogo, un JOIN y despues agrupo por espacio
  const { rows } = await db.query(
    `SELECT e.*, f.id AS facilidad_id, f.nombre AS facilidad
     FROM (SELECT * FROM espacios ORDER BY created_at LIMIT $1 OFFSET $2) e
     LEFT JOIN espacio_facilidades ef ON ef.espacio_id = e.id
     LEFT JOIN facilidades f ON f.id = ef.facilidad_id
     ORDER BY e.created_at, f.nombre`,
    [limit, offset]
  );

  const espacios = [];
  const porId = new Map();
  for (const fila of rows) {
    const { facilidad_id, facilidad, ...datos } = fila;
    if (!porId.has(datos.id)) {
      const espacio = { ...datos, facilidades: [] };
      porId.set(datos.id, espacio);
      espacios.push(espacio);
    }
    if (facilidad_id) {
      porId.get(datos.id).facilidades.push({ id: facilidad_id, nombre: facilidad });
    }
  }

  return {
    espacios,
    meta: { page, limit, total: totalEspacios, totalPages: Math.ceil(totalEspacios / limit) }
  };
};

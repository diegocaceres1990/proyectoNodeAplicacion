import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { obtenerEspacio } from '../services/espacioService';
import { crearReserva } from '../services/reservaService';

const HORA = 60 * 60 * 1000;
const ZONA_GUATEMALA = -6; // Guatemala es UTC-6
const NOCHE_INICIO = 19;
const NOCHE_FIN = 7;

// mismo calculo que el backend, aqui solo es para mostrar el total
// cada 24 horas completas cobro precio_dia y lo que sobra hora por hora
function calcularPrecio(espacio, inicio, fin) {
  let total = 0;
  let t = inicio.getTime();
  while (fin.getTime() - t >= 24 * HORA) {
    total += Number(espacio.precio_dia);
    t += 24 * HORA;
  }
  for (; t < fin.getTime(); t += HORA) {
    const local = new Date(t + ZONA_GUATEMALA * HORA);
    const hora = local.getUTCHours();
    const dia = local.getUTCDay();

    if (hora >= NOCHE_INICIO || hora < NOCHE_FIN) {
      total += Number(espacio.precio_nocturno);
    } else if (dia === 0 || dia === 6) {
      total += Number(espacio.precio_fin_semana);
    } else {
      total += Number(espacio.precio_hora);
    }
  }
  return total;
}

export default function DetalleEspacio({ sesion }) {
  const { id } = useParams();
  const [espacio, setEspacio] = useState(null);
  const [inicio, setInicio] = useState('');
  const [fin, setFin] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerEspacio(id)
      .then((data) => setEspacio(data))
      .catch((err) => setError(err.message));
  }, [id]);

  if (!sesion) return <p>Debes <Link to="/login">iniciar sesion</Link> para reservar.</p>;

  if (!espacio) return error ? <p className="error">{error}</p> : <p>Cargando espacio...</p>;

  // el input datetime-local esta en hora local, new Date lo convierte bien
  const total = inicio && fin ? calcularPrecio(espacio, new Date(inicio), new Date(fin)) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    try {
      // mando las fechas en UTC
      const reserva = await crearReserva({
        espacio_id: id,
        fecha_inicio: new Date(inicio).toISOString(),
        fecha_fin: new Date(fin).toISOString()
      }, sesion.token);
      setMensaje(`Reserva confirmada. Total: Q ${reserva.precio_total}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="formulario" onSubmit={handleSubmit}>
      <h2>{espacio.nombre}</h2>
      <p>Q {espacio.precio_hora} la hora entre semana</p>
      <p>Q {espacio.precio_fin_semana} la hora en fin de semana</p>
      <p>Q {espacio.precio_nocturno} la hora de noche (19:00 a 07:00)</p>

      <label>Inicio</label>
      <input type="datetime-local" value={inicio} onChange={(e) => setInicio(e.target.value)} />
      <label>Fin</label>
      <input type="datetime-local" value={fin} onChange={(e) => setFin(e.target.value)} />

      <h3>Resumen</h3>
      {total > 0 ? (
        <>
          <p>Desde: {new Date(inicio).toLocaleString()}</p>
          <p>Hasta: {new Date(fin).toLocaleString()}</p>
          <p>Total: Q {total}</p>
        </>
      ) : (
        <p>Elige un inicio y un fin mayor al inicio</p>
      )}

      {mensaje && <p>{mensaje}</p>}
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={total === 0}>Confirmar reserva</button>
    </form>
  );
}

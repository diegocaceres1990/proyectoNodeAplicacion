import { useEffect, useState } from 'react';
import { listarMisReservas, cancelarReserva } from '../services/reservaService';

const ESTADOS = { 1: 'Pendiente', 2: 'Confirmada', 3: 'Cancelada' };

export default function MisReservas({ sesion }) {
  const [reservas, setReservas] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    listarMisReservas(sesion.token)
      .then((data) => setReservas(data))
      .catch((err) => setError(err.message));
  }, [sesion]);

  const cancelar = async (id) => {
    setMensaje('');
    setError('');
    try {
      await cancelarReserva(id, sesion.token);
      // la marco cancelada sin volver a pedir la lista
      setReservas(reservas.map((reserva) => (reserva.id === id ? { ...reserva, estado: 3 } : reserva)));
      setMensaje('Reserva cancelada, el espacio quedo libre');
    } catch (err) {
      setError(err.message);
    }
  };

  // activa = no cancelada y que todavia no termina
  const esActiva = (reserva) => reserva.estado !== 3 && new Date(reserva.fecha_fin) > new Date();

  return (
    <>
      <h2>Mis reservas</h2>
      {mensaje && <p className="centrado">{mensaje}</p>}
      {error && <p className="error centrado">{error}</p>}
      {reservas.length === 0 ? (
        <p className="centrado">Todavia no tienes reservas.</p>
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Espacio</th>
              <th>Desde</th>
              <th>Hasta</th>
              <th>Total</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {reservas.map((reserva) => (
              <tr key={reserva.id}>
                <td>{reserva.espacio}</td>
                <td>{new Date(reserva.fecha_inicio).toLocaleString()}</td>
                <td>{new Date(reserva.fecha_fin).toLocaleString()}</td>
                <td>Q {reserva.precio_total}</td>
                <td>{ESTADOS[reserva.estado]}</td>
                <td>
                  {esActiva(reserva) && <button onClick={() => cancelar(reserva.id)}>Cancelar</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

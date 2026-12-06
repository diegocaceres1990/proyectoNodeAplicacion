import { useState } from 'react';
import { obtenerEstadisticas } from '../services/reservaService';

export default function PanelAdmin({ sesion }) {
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  const consultar = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // mando el periodo en UTC
      const resultado = await obtenerEstadisticas(new Date(desde).toISOString(), new Date(hasta).toISOString(), sesion.token);
      setDatos(resultado);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <h2>Panel admin: ocupacion</h2>
      <form className="filtros" onSubmit={consultar}>
        <label>Desde</label>
        <input type="datetime-local" value={desde} onChange={(e) => setDesde(e.target.value)} />
        <label>Hasta</label>
        <input type="datetime-local" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        <button type="submit" disabled={!desde || !hasta}>Ver estadisticas</button>
      </form>

      {error && <p className="error centrado">{error}</p>}

      {datos && (
        <>
          <div className="tarjetas">
            <div className="tarjeta dato">
              <h3>{datos.total.ocupacion} %</h3>
              <p>Ocupacion total</p>
            </div>
            <div className="tarjeta dato">
              <h3>{datos.total.reservas}</h3>
              <p>Reservas</p>
            </div>
            <div className="tarjeta dato">
              <h3>{datos.total.canceladas}</h3>
              <p>Canceladas</p>
            </div>
            <div className="tarjeta dato">
              <h3>Q {datos.total.ingresos}</h3>
              <p>Ingresos</p>
            </div>
          </div>

          {/* el backend ya la manda ordenada de mas reservas a menos */}
          <h3 className="centrado">Espacios mas populares</h3>
          <table className="tabla">
            <thead>
              <tr>
                <th>Espacio</th>
                <th>Reservas</th>
                <th>Horas</th>
                <th>Ingresos</th>
                <th>Ocupacion</th>
              </tr>
            </thead>
            <tbody>
              {datos.espacios.map((espacio) => (
                <tr key={espacio.id}>
                  <td>{espacio.nombre}</td>
                  <td>{espacio.reservas}</td>
                  <td>{espacio.horas}</td>
                  <td>Q {espacio.ingresos}</td>
                  <td>{espacio.ocupacion} %</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}

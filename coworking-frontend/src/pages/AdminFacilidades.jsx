import { useEffect, useState } from 'react';
import { listarFacilidades, crearFacilidad, editarFacilidad, borrarFacilidad } from '../services/espacioService';

export default function AdminFacilidades({ sesion }) {
  const [facilidades, setFacilidades] = useState([]);
  const [nombre, setNombre] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    listarFacilidades()
      .then((data) => setFacilidades(data))
      .catch((err) => setError(err.message));
  }, []);

  const guardar = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    try {
      if (editandoId) {
        const editada = await editarFacilidad(editandoId, nombre, sesion.token);
        setFacilidades(facilidades.map((facilidad) => (facilidad.id === editandoId ? editada : facilidad)));
        setMensaje('Facilidad renombrada');
      } else {
        const nueva = await crearFacilidad(nombre, sesion.token);
        setFacilidades([...facilidades, nueva]);
        setMensaje('Facilidad creada');
      }
      setNombre('');
      setEditandoId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const empezarEdicion = (facilidad) => {
    setEditandoId(facilidad.id);
    setNombre(facilidad.nombre);
  };

  const borrar = async (id) => {
    setMensaje('');
    setError('');
    try {
      await borrarFacilidad(id, sesion.token);
      // la quito de la lista sin volver a pedirla
      setFacilidades(facilidades.filter((facilidad) => facilidad.id !== id));
      setMensaje('Facilidad borrada');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <h2>Facilidades</h2>

      <form className="filtros" onSubmit={guardar}>
        <input placeholder="Nombre de la facilidad" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <button type="submit">{editandoId ? 'Renombrar' : 'Crear'}</button>
      </form>

      {mensaje && <p className="centrado">{mensaje}</p>}
      {error && <p className="error centrado">{error}</p>}

      <table className="tabla">
        <thead>
          <tr>
            <th>Nombre</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {facilidades.map((facilidad) => (
            <tr key={facilidad.id}>
              <td>{facilidad.nombre}</td>
              <td>
                <button onClick={() => empezarEdicion(facilidad)}>Editar</button>{' '}
                <button onClick={() => borrar(facilidad.id)}>Borrar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

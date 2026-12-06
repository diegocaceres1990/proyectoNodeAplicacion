import { useEffect, useState } from 'react';
import { listarUsuarios, cambiarRol } from '../services/usuarioService';

const LIMITE = 10;

export default function AdminUsuarios({ sesion }) {
  const [usuarios, setUsuarios] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    listarUsuarios(pagina, LIMITE, sesion.token)
      .then((data) => {
        setUsuarios(data.usuarios);
        setTotalPaginas(data.meta.totalPages);
      })
      .catch((err) => setError(err.message));
  }, [pagina, sesion]);

  // roles: 1 = admin, 2 = cliente
  const asignarRol = async (id, rolId) => {
    setMensaje('');
    setError('');
    try {
      const actualizado = await cambiarRol(id, rolId, sesion.token);
      setUsuarios(usuarios.map((usuario) => (usuario.id === id ? { ...usuario, rol_id: actualizado.rol_id } : usuario)));
      setMensaje(`Rol actualizado para ${actualizado.nombre}`);
    } catch (err) {
      setError(err.message);
    }
  };

  const numeros = [];
  for (let i = 1; i <= totalPaginas; i++) {
    numeros.push(i);
  }

  return (
    <>
      <h2>Usuarios</h2>
      {mensaje && <p className="centrado">{mensaje}</p>}
      {error && <p className="error centrado">{error}</p>}

      <table className="tabla">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Rol</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((usuario) => (
            <tr key={usuario.id}>
              <td>{usuario.nombre}</td>
              <td>{usuario.email}</td>
              <td>
                <select value={usuario.rol_id} onChange={(e) => asignarRol(usuario.id, Number(e.target.value))}>
                  <option value={1}>Admin</option>
                  <option value={2}>Cliente</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="paginacion">
        <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        {numeros.map((numero) => (
          <button key={numero} disabled={numero === pagina} onClick={() => setPagina(numero)}>{numero}</button>
        ))}
        <button disabled={pagina >= totalPaginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </div>
    </>
  );
}

import { useEffect, useState } from 'react';
import { obtenerPerfil, editarPerfil } from '../services/usuarioService';

export default function Perfil({ sesion, onActualizar }) {
  const [email, setEmail] = useState('');
  const [nombre, setNombre] = useState('');
  const [password, setPassword] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerPerfil(sesion.token)
      .then((data) => {
        setEmail(data.email);
        setNombre(data.nombre);
      })
      .catch((err) => setError(err.message));
  }, [sesion.token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    try {
      // la contrasena solo la mando si escribio una nueva
      const datos = password ? { nombre, password } : { nombre };
      const usuario = await editarPerfil(datos, sesion.token);

      // cambio el nombre en la sesion para que el saludo se actualice
      const nuevaSesion = { ...sesion, usuario: { ...sesion.usuario, nombre: usuario.nombre } };
      sessionStorage.setItem('sesion', JSON.stringify(nuevaSesion));
      onActualizar(nuevaSesion);
      setPassword('');
      setMensaje('Perfil actualizado');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="formulario" onSubmit={handleSubmit}>
      <h2>Mi perfil</h2>
      <p>Correo: {email}</p>
      <input placeholder="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      <input type="password" placeholder="Nueva contrasena (opcional)" value={password} onChange={(e) => setPassword(e.target.value)} />
      {mensaje && <p>{mensaje}</p>}
      {error && <p className="error">{error}</p>}
      <button type="submit">Guardar</button>
    </form>
  );
}

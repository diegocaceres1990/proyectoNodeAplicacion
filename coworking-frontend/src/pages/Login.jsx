import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/authService';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const sesion = await login({ email, password });
      // uso sessionStorage: se borra al cerrar el navegador
      sessionStorage.setItem('sesion', JSON.stringify(sesion));
      onLogin(sesion);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="formulario" onSubmit={handleSubmit}>
      <h2>Iniciar sesion</h2>
      <input type="email" placeholder="Correo" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Contrasena" value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="error">{error}</p>}
      <button type="submit">Entrar</button>
    </form>
  );
}

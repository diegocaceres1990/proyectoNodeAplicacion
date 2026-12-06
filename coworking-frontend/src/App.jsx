import { useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import Catalogo from './pages/Catalogo'
import DetalleEspacio from './pages/DetalleEspacio'
import Login from './pages/Login'
import Registro from './pages/Registro'
import MisReservas from './pages/MisReservas'
import PanelAdmin from './pages/PanelAdmin'
import AdminEspacios from './pages/AdminEspacios'
import AdminFacilidades from './pages/AdminFacilidades'
import AdminUsuarios from './pages/AdminUsuarios'
import Perfil from './pages/Perfil'
import './App.css'

function App() {
  const [sesion, setSesion] = useState(JSON.parse(sessionStorage.getItem('sesion')))

  const cerrarSesion = () => {
    sessionStorage.removeItem('sesion')
    setSesion(null)
  }

  // las opciones del menu vienen del backend segun el rol
  const opciones = sesion && sesion.opciones ? sesion.opciones : []

  // pagina que va en cada ruta, solo se crea si la opcion llego en el login
  const paginas = {
    '/admin': <PanelAdmin sesion={sesion} />,
    '/admin/espacios': <AdminEspacios sesion={sesion} />,
    '/admin/facilidades': <AdminFacilidades sesion={sesion} />,
    '/admin/usuarios': <AdminUsuarios sesion={sesion} />,
    '/mis-reservas': <MisReservas sesion={sesion} />,
    '/perfil': <Perfil sesion={sesion} onActualizar={setSesion} />
  }

  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Catalogo</Link>
        {opciones.map((opcion) => (
          <Link key={opcion.id} to={opcion.ruta} style={{ color: opcion.color }}>{opcion.texto}</Link>
        ))}
        {sesion ? (
          <>
            <span>Hola, {sesion.usuario.nombre}</span>
            <button onClick={cerrarSesion}>Cerrar sesion</button>
          </>
        ) : (
          <>
            <Link to="/login">Iniciar sesion</Link>
            <Link to="/registro">Registrarme</Link>
          </>
        )}
      </nav>

      <Routes>
        <Route path="/" element={<Catalogo />} />
        <Route path="/login" element={<Login onLogin={setSesion} />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/espacios/:id" element={<DetalleEspacio sesion={sesion} />} />
        {opciones.map((opcion) => (
          <Route key={opcion.id} path={opcion.ruta} element={paginas[opcion.ruta]} />
        ))}
        {/* si la ruta no existe para su rol lo mando al inicio */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarEspacios, listarFacilidades } from '../services/espacioService';
import { API_URL } from '../services/api';

const LIMITE = 3;

export default function Catalogo() {
  const [espacios, setEspacios] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // campos del buscador
  const [facilidades, setFacilidades] = useState([]);
  const [capacidad, setCapacidad] = useState('');
  const [precioMin, setPrecioMin] = useState('');
  const [precioMax, setPrecioMax] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [marcadas, setMarcadas] = useState([]);
  const [filtros, setFiltros] = useState({});

  useEffect(() => {
    listarFacilidades()
      .then((data) => setFacilidades(data))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    listarEspacios(pagina, LIMITE, filtros)
      .then((data) => {
        setEspacios(data.espacios);
        setTotalPaginas(data.meta.totalPages);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [pagina, filtros]);

  const cambiarPagina = (numero) => {
    setCargando(true);
    setPagina(numero);
  };

  const marcar = (id) => {
    if (marcadas.includes(id)) {
      setMarcadas(marcadas.filter((marcada) => marcada !== id));
    } else {
      setMarcadas([...marcadas, id]);
    }
  };

  const buscar = (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    setPagina(1);
    // las fechas van en UTC igual que en la reserva
    setFiltros({
      capacidad,
      precio_min: precioMin,
      precio_max: precioMax,
      desde: desde && hasta ? new Date(desde).toISOString() : '',
      hasta: desde && hasta ? new Date(hasta).toISOString() : '',
      facilidades: marcadas.join(',')
    });
  };

  const limpiar = () => {
    setCapacidad('');
    setPrecioMin('');
    setPrecioMax('');
    setDesde('');
    setHasta('');
    setMarcadas([]);
    setError('');
    setCargando(true);
    setPagina(1);
    setFiltros({});
  };

  // un boton por cada pagina
  const numeros = [];
  for (let i = 1; i <= totalPaginas; i++) {
    numeros.push(i);
  }

  return (
    <>
      <h2>Espacios disponibles</h2>

      <form className="filtros" onSubmit={buscar}>
        <input type="number" placeholder="Capacidad minima" value={capacidad} onChange={(e) => setCapacidad(e.target.value)} />
        <input type="number" placeholder="Precio min por hora" value={precioMin} onChange={(e) => setPrecioMin(e.target.value)} />
        <input type="number" placeholder="Precio max por hora" value={precioMax} onChange={(e) => setPrecioMax(e.target.value)} />
        <label>Libre desde</label>
        <input type="datetime-local" value={desde} onChange={(e) => setDesde(e.target.value)} />
        <label>Libre hasta</label>
        <input type="datetime-local" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        <div className="casillas">
          {facilidades.map((facilidad) => (
            <label key={facilidad.id}>
              <input type="checkbox" checked={marcadas.includes(facilidad.id)} onChange={() => marcar(facilidad.id)} />
              {facilidad.nombre}
            </label>
          ))}
        </div>
        <button type="submit">Buscar</button>
        <button type="button" onClick={limpiar}>Limpiar</button>
      </form>

      {error && <p className="error">{error}</p>}

      {cargando ? (
        <p>Buscando espacios...</p>
      ) : (
        <>
          {espacios.length === 0 && <p>No hay espacios con esos filtros.</p>}
          <div className="tarjetas">
            {espacios.map((espacio) => (
              <div className="tarjeta" key={espacio.id}>
                {espacio.imagenes.map((imagen) => (
                  <img key={imagen.url} src={`${API_URL}${imagen.url}`} alt={espacio.nombre} />
                ))}
                <h3>{espacio.nombre}</h3>
                <p>{espacio.descripcion}</p>
                <p>Capacidad: {espacio.capacidad} personas</p>
                <p>Q {espacio.precio_hora} la hora / Q {espacio.precio_dia} el dia</p>
                <Link className="boton" to={`/espacios/${espacio.id}`}>Reservar</Link>
              </div>
            ))}
          </div>

          <div className="paginacion">
            <button disabled={pagina === 1} onClick={() => cambiarPagina(pagina - 1)}>Anterior</button>
            {numeros.map((numero) => (
              <button key={numero} disabled={numero === pagina} onClick={() => cambiarPagina(numero)}>{numero}</button>
            ))}
            <button disabled={pagina >= totalPaginas} onClick={() => cambiarPagina(pagina + 1)}>Siguiente</button>
          </div>
        </>
      )}
    </>
  );
}

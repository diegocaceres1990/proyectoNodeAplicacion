import { useEffect, useState } from 'react';
import { listarEspaciosAdmin, listarFacilidades, crearEspacio, editarEspacio } from '../services/espacioService';

const LIMITE = 5;
const VACIO = { nombre: '', descripcion: '', capacidad: '', precio_hora: '', precio_dia: '', precio_fin_semana: '', precio_nocturno: '' };

export default function AdminEspacios({ sesion }) {
  const [espacios, setEspacios] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [facilidades, setFacilidades] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  // el mismo formulario sirve para crear y para editar
  const [campos, setCampos] = useState(VACIO);
  const [marcadas, setMarcadas] = useState([]);
  const [imagenes, setImagenes] = useState([]);
  const [estado, setEstado] = useState(1);
  const [editandoId, setEditandoId] = useState(null);
  const [recargar, setRecargar] = useState(0);

  useEffect(() => {
    listarFacilidades()
      .then((data) => setFacilidades(data))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    listarEspaciosAdmin(pagina, LIMITE, sesion.token)
      .then((data) => {
        setEspacios(data.espacios);
        setTotalPaginas(data.meta.totalPages);
      })
      .catch((err) => setError(err.message));
  }, [pagina, recargar, sesion]);

  const cambiarCampo = (e) => {
    setCampos({ ...campos, [e.target.name]: e.target.value });
  };

  const marcar = (id) => {
    if (marcadas.includes(id)) {
      setMarcadas(marcadas.filter((marcada) => marcada !== id));
    } else {
      setMarcadas([...marcadas, id]);
    }
  };

  const limpiar = () => {
    setCampos(VACIO);
    setMarcadas([]);
    setImagenes([]);
    setEstado(1);
    setEditandoId(null);
  };

  // paso los datos del espacio al formulario
  const empezarEdicion = (espacio) => {
    setMensaje('');
    setError('');
    setEditandoId(espacio.id);
    setCampos({
      nombre: espacio.nombre,
      descripcion: espacio.descripcion || '',
      capacidad: espacio.capacidad,
      precio_hora: espacio.precio_hora,
      precio_dia: espacio.precio_dia,
      precio_fin_semana: espacio.precio_fin_semana,
      precio_nocturno: espacio.precio_nocturno
    });
    setMarcadas(espacio.facilidades.map((facilidad) => facilidad.id));
    setEstado(espacio.estado);
  };

  const guardar = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    try {
      if (editandoId) {
        await editarEspacio(editandoId, { ...campos, estado, facilidades: marcadas }, sesion.token);
        setMensaje('Espacio actualizado');
      } else {
        // multipart: los campos van como texto y las imagenes con el mismo nombre
        const formData = new FormData();
        for (const [clave, valor] of Object.entries(campos)) {
          formData.append(clave, valor);
        }
        marcadas.forEach((id) => formData.append('facilidades', id));
        for (const imagen of imagenes) {
          formData.append('imagenes', imagen);
        }
        await crearEspacio(formData, sesion.token);
        setMensaje('Espacio creado');
      }
      limpiar();
      setRecargar(recargar + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  // no se borra, solo cambio el estado (1 activo, 2 inactivo)
  const cambiarEstado = async (espacio) => {
    setMensaje('');
    setError('');
    try {
      await editarEspacio(espacio.id, {
        nombre: espacio.nombre,
        descripcion: espacio.descripcion || '',
        capacidad: espacio.capacidad,
        precio_hora: espacio.precio_hora,
        precio_dia: espacio.precio_dia,
        precio_fin_semana: espacio.precio_fin_semana,
        precio_nocturno: espacio.precio_nocturno,
        estado: espacio.estado === 1 ? 2 : 1,
        facilidades: espacio.facilidades.map((facilidad) => facilidad.id)
      }, sesion.token);
      setMensaje(espacio.estado === 1 ? 'Espacio desactivado' : 'Espacio activado');
      setRecargar(recargar + 1);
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
      <h2>Espacios</h2>

      <form className="formulario" onSubmit={guardar}>
        <h3>{editandoId ? 'Editar espacio' : 'Nuevo espacio'}</h3>
        <input name="nombre" placeholder="Nombre" value={campos.nombre} onChange={cambiarCampo} />
        <input name="descripcion" placeholder="Descripcion" value={campos.descripcion} onChange={cambiarCampo} />
        <input name="capacidad" type="number" placeholder="Capacidad" value={campos.capacidad} onChange={cambiarCampo} />
        <input name="precio_hora" type="number" placeholder="Precio por hora" value={campos.precio_hora} onChange={cambiarCampo} />
        <input name="precio_dia" type="number" placeholder="Precio por dia" value={campos.precio_dia} onChange={cambiarCampo} />
        <input name="precio_fin_semana" type="number" placeholder="Precio fin de semana" value={campos.precio_fin_semana} onChange={cambiarCampo} />
        <input name="precio_nocturno" type="number" placeholder="Precio nocturno" value={campos.precio_nocturno} onChange={cambiarCampo} />
        <div className="casillas">
          {facilidades.map((facilidad) => (
            <label key={facilidad.id}>
              <input type="checkbox" checked={marcadas.includes(facilidad.id)} onChange={() => marcar(facilidad.id)} />
              {facilidad.nombre}
            </label>
          ))}
        </div>
        {editandoId ? (
          <select value={estado} onChange={(e) => setEstado(Number(e.target.value))}>
            <option value={1}>Activo</option>
            <option value={2}>Inactivo</option>
          </select>
        ) : (
          <input type="file" name="imagenes" multiple onChange={(e) => setImagenes(e.target.files)} />
        )}
        {mensaje && <p>{mensaje}</p>}
        {error && <p className="error">{error}</p>}
        <button type="submit">{editandoId ? 'Guardar cambios' : 'Crear espacio'}</button>
        {editandoId && <button type="button" onClick={limpiar}>Cancelar edicion</button>}
      </form>

      <table className="tabla">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Capacidad</th>
            <th>Hora / Dia</th>
            <th>Facilidades</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {espacios.map((espacio) => (
            <tr key={espacio.id}>
              <td>{espacio.nombre}</td>
              <td>{espacio.capacidad}</td>
              <td>Q {espacio.precio_hora} / Q {espacio.precio_dia}</td>
              <td>{espacio.facilidades.map((facilidad) => facilidad.nombre).join(', ')}</td>
              <td>{espacio.estado === 1 ? 'Activo' : 'Inactivo'}</td>
              <td>
                <button onClick={() => empezarEdicion(espacio)}>Editar</button>{' '}
                <button onClick={() => cambiarEstado(espacio)}>{espacio.estado === 1 ? 'Desactivar' : 'Activar'}</button>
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

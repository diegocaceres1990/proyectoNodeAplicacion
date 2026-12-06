import { db } from '../config/db.js';

export const listarFacilidades = async () => {
  const { rows } = await db.query('SELECT id, nombre FROM facilidades ORDER BY nombre');
  return rows;
};

// el nombre es unico, si ya existe respondo 409
const revisarNombre = async (nombre, id) => {
  const { rows } = await db.query('SELECT id FROM facilidades WHERE nombre = $1', [nombre]);
  if (rows[0] && rows[0].id !== id) {
    const error = new Error('Ya existe una facilidad con ese nombre');
    error.statusCode = 409;
    throw error;
  }
};

export const crearFacilidad = async (nombre) => {
  await revisarNombre(nombre);
  const { rows } = await db.query('INSERT INTO facilidades (nombre) VALUES ($1) RETURNING id, nombre', [nombre]);
  return rows[0];
};

export const editarFacilidad = async (id, nombre) => {
  await revisarNombre(nombre, id);
  const { rows } = await db.query('UPDATE facilidades SET nombre = $1 WHERE id = $2 RETURNING id, nombre', [nombre, id]);
  if (!rows[0]) {
    const error = new Error('Facilidad no encontrada');
    error.statusCode = 404;
    throw error;
  }
  return rows[0];
};

// espacio_facilidades tiene ON DELETE CASCADE, se borran solas
export const borrarFacilidad = async (id) => {
  const { rows } = await db.query('DELETE FROM facilidades WHERE id = $1 RETURNING id, nombre', [id]);
  if (!rows[0]) {
    const error = new Error('Facilidad no encontrada');
    error.statusCode = 404;
    throw error;
  }
  return rows[0];
};

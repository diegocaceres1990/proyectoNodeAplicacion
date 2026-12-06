import bcrypt from 'bcrypt';
import { db } from '../config/db.js';

// nunca devuelvo password_hash, solo estas columnas
export const obtenerPerfil = async (id) => {
  const { rows } = await db.query('SELECT id, nombre, email, rol_id, created_at FROM usuarios WHERE id = $1', [id]);
  if (!rows[0]) {
    const error = new Error('Usuario no encontrado');
    error.statusCode = 404;
    throw error;
  }
  return rows[0];
};

// el email no se edita, la contrasena solo si mando una nueva
export const editarPerfil = async (id, { nombre, password }) => {
  if (password) {
    const passwordHash = await bcrypt.hash(password, 10);
    await db.query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [passwordHash, id]);
  }
  const { rows } = await db.query(
    'UPDATE usuarios SET nombre = $1 WHERE id = $2 RETURNING id, nombre, email, rol_id, created_at',
    [nombre, id]
  );
  if (!rows[0]) {
    const error = new Error('Usuario no encontrado');
    error.statusCode = 404;
    throw error;
  }
  return rows[0];
};

export const listarUsuarios = async (page, limit) => {
  const offset = (page - 1) * limit;

  const total = await db.query('SELECT COUNT(*) FROM usuarios');
  const totalUsuarios = Number(total.rows[0].count);

  const { rows } = await db.query(
    `SELECT u.id, u.nombre, u.email, u.rol_id, r.nombre AS rol, u.created_at
     FROM usuarios u
     INNER JOIN roles r ON r.id = u.rol_id
     ORDER BY u.created_at
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );

  return {
    usuarios: rows,
    meta: { page, limit, total: totalUsuarios, totalPages: Math.ceil(totalUsuarios / limit) }
  };
};

export const cambiarRol = async (id, rolId) => {
  const { rows } = await db.query(
    'UPDATE usuarios SET rol_id = $1 WHERE id = $2 RETURNING id, nombre, email, rol_id',
    [rolId, id]
  );
  if (!rows[0]) {
    const error = new Error('Usuario no encontrado');
    error.statusCode = 404;
    throw error;
  }
  return rows[0];
};

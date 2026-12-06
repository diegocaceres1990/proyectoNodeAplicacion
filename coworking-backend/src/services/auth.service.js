import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { db } from '../config/db.js';

export const registrarUsuario = async ({ nombre, email, password }) => {
  const existe = await db.query('SELECT id FROM usuarios WHERE email = $1', [email]);
  if (existe.rows[0]) {
    const error = new Error('El correo ya esta registrado');
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // el rol lo pongo yo: todo el que se registra es cliente (2)
  const { rows } = await db.query(
    'INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES ($1, $2, $3, 2) RETURNING id, nombre, email, rol_id',
    [nombre, email, passwordHash]
  );
  return rows[0];
};

export const loginUsuario = async ({ email, password }) => {
  const { rows } = await db.query('SELECT id, nombre, email, password_hash, rol_id FROM usuarios WHERE email = $1', [email]);
  const usuario = rows[0];

  // mismo mensaje si no existe o si la contrasena esta mal
  if (!usuario) {
    const error = new Error('Credenciales invalidas');
    error.statusCode = 401;
    throw error;
  }

  const validacion = await bcrypt.compare(password, usuario.password_hash);
  if (!validacion) {
    const error = new Error('Credenciales invalidas');
    error.statusCode = 401;
    throw error;
  }

  const token = jwt.sign(
    { id: usuario.id, rol: usuario.rol_id },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  // solo mando las opciones del menu de su rol
  const opciones = await db.query(
    'SELECT id, nombre, ruta, icono, texto, color FROM menu_opciones WHERE rol_id = $1 ORDER BY nombre',
    [usuario.rol_id]
  );

  const { password_hash, ...usuarioSinPassword } = usuario;
  return { usuario: usuarioSinPassword, token, opciones: opciones.rows };
};

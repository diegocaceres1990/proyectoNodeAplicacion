import { z } from 'zod';
import { registrarUsuario, loginUsuario } from '../services/auth.service.js';

// strict: si mandan un campo de mas (por ejemplo rol_id) da 400
const RegistroSchema = z.object({
  nombre: z.string().min(1, 'El nombre es obligatorio'),
  email: z.string().email('Formato de correo invalido'),
  password: z.string().min(4, 'La contrasena debe tener al menos 4 caracteres')
}).strict();

const LoginSchema = z.object({
  email: z.string().email('Formato de correo invalido'),
  password: z.string().min(1, 'La contrasena es obligatoria')
}).strict();

export const registro = async (req, res) => {
  const datos = RegistroSchema.parse(req.body);
  const usuario = await registrarUsuario(datos);
  res.status(201).json({ success: true, data: usuario });
};

export const login = async (req, res) => {
  const datos = LoginSchema.parse(req.body);
  const resultado = await loginUsuario(datos);
  res.json({ success: true, data: resultado });
};

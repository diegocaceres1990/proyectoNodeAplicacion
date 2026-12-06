import { z } from 'zod';
import { obtenerPerfil, editarPerfil, listarUsuarios, cambiarRol } from '../services/usuario.service.js';

const IdSchema = z.string().uuid('El id no es valido');

// el email no va aqui porque no se puede cambiar
const PerfilSchema = z.object({
  nombre: z.string().min(1, 'El nombre es obligatorio'),
  password: z.string().min(4, 'La contrasena debe tener al menos 4 caracteres').optional()
}).strict();

// roles: 1 = admin, 2 = cliente
const RolSchema = z.object({
  rol_id: z.number().refine((valor) => valor === 1 || valor === 2, 'El rol debe ser 1 (admin) o 2 (cliente)')
}).strict();

const PaginaSchema = z.object({
  page: z.coerce.number().positive('page debe ser mayor a 0').default(1),
  limit: z.coerce.number().positive('limit debe ser mayor a 0').default(10)
});

// el id sale del token, cada quien solo ve y edita su perfil
export const verPerfil = async (req, res) => {
  const usuario = await obtenerPerfil(req.usuario.id);
  res.json({ success: true, data: usuario });
};

export const actualizarPerfil = async (req, res) => {
  const datos = PerfilSchema.parse(req.body);
  const usuario = await editarPerfil(req.usuario.id, datos);
  res.json({ success: true, data: usuario });
};

export const listar = async (req, res) => {
  const { page, limit } = PaginaSchema.parse(req.query);
  const resultado = await listarUsuarios(page, limit);
  res.json({ success: true, data: resultado });
};

export const actualizarRol = async (req, res) => {
  const id = IdSchema.parse(req.params.id);
  const { rol_id } = RolSchema.parse(req.body);
  const usuario = await cambiarRol(id, rol_id);
  res.json({ success: true, data: usuario });
};

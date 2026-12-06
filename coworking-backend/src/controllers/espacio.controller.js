import { z } from 'zod';
import { listarEspacios, obtenerEspacio, crearEspacio, editarEspacio, listarEspaciosAdmin } from '../services/espacio.service.js';

const IdSchema = z.string().uuid('El id no es valido');
const FechaSchema = z.string().refine((valor) => !isNaN(new Date(valor)), 'La fecha no es valida');

// los query params siempre llegan como texto, coerce los pasa a numero
const PaginaSchema = z.object({
  page: z.coerce.number().positive('page debe ser mayor a 0').default(1),
  limit: z.coerce.number().positive('limit debe ser mayor a 0').default(10)
});

// los filtros son opcionales y se pueden combinar
const FiltrosSchema = z.object({
  page: z.coerce.number().positive('page debe ser mayor a 0').default(1),
  limit: z.coerce.number().positive('limit debe ser mayor a 0').default(10),
  capacidad: z.coerce.number().optional(),
  precio_min: z.coerce.number().optional(),
  precio_max: z.coerce.number().optional(),
  desde: FechaSchema.optional(),
  hasta: FechaSchema.optional(),
  facilidades: z.string().optional()
});

// con multipart todo llega como texto, por eso coerce en los numeros
const campos = {
  nombre: z.string().min(1, 'El nombre es obligatorio'),
  descripcion: z.string().optional(),
  capacidad: z.coerce.number().positive('La capacidad debe ser mayor a 0'),
  precio_hora: z.coerce.number().positive('El precio por hora debe ser mayor a 0'),
  precio_dia: z.coerce.number().positive('El precio por dia debe ser mayor a 0'),
  precio_fin_semana: z.coerce.number().positive('El precio de fin de semana debe ser mayor a 0'),
  precio_nocturno: z.coerce.number().positive('El precio nocturno debe ser mayor a 0')
};

const CrearEspacioSchema = z.object({
  ...campos,
  facilidades: z.array(IdSchema).optional()
}).strict();

const EditarEspacioSchema = z.object({
  ...campos,
  estado: z.coerce.number().refine((valor) => valor === 1 || valor === 2, 'El estado debe ser 1 (activo) o 2 (inactivo)'),
  facilidades: z.array(IdSchema)
}).strict();

export const listar = async (req, res) => {
  const filtros = FiltrosSchema.parse(req.query);
  // facilidades llegan como ids separados por coma, reviso cada uno
  if (filtros.facilidades) {
    z.array(IdSchema).parse(filtros.facilidades.split(','));
  }
  const resultado = await listarEspacios(filtros.page, filtros.limit, filtros);
  res.json({ success: true, data: resultado });
};

export const obtener = async (req, res) => {
  const id = IdSchema.parse(req.params.id);
  const espacio = await obtenerEspacio(id);
  res.json({ success: true, data: espacio });
};

export const crear = async (req, res) => {
  const body = { ...req.body };
  // con FormData si marcan una sola facilidad llega texto y si son varias llega arreglo
  if (body.facilidades !== undefined) {
    body.facilidades = [].concat(body.facilidades);
  }
  const datos = CrearEspacioSchema.parse(body);
  const espacio = await crearEspacio(datos, req.files);
  res.status(201).json({ success: true, data: espacio });
};

export const editar = async (req, res) => {
  const id = IdSchema.parse(req.params.id);
  const datos = EditarEspacioSchema.parse(req.body);
  const espacio = await editarEspacio(id, datos);
  res.json({ success: true, data: espacio });
};

export const listarAdmin = async (req, res) => {
  const { page, limit } = PaginaSchema.parse(req.query);
  const resultado = await listarEspaciosAdmin(page, limit);
  res.json({ success: true, data: resultado });
};

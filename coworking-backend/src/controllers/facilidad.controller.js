import { z } from 'zod';
import { listarFacilidades, crearFacilidad, editarFacilidad, borrarFacilidad } from '../services/facilidad.service.js';

const IdSchema = z.string().uuid('El id no es valido');

const FacilidadSchema = z.object({
  nombre: z.string().min(1, 'El nombre es obligatorio')
}).strict();

export const listar = async (req, res) => {
  const facilidades = await listarFacilidades();
  res.json({ success: true, data: facilidades });
};

export const crear = async (req, res) => {
  const { nombre } = FacilidadSchema.parse(req.body);
  const facilidad = await crearFacilidad(nombre);
  res.status(201).json({ success: true, data: facilidad });
};

export const editar = async (req, res) => {
  const id = IdSchema.parse(req.params.id);
  const { nombre } = FacilidadSchema.parse(req.body);
  const facilidad = await editarFacilidad(id, nombre);
  res.json({ success: true, data: facilidad });
};

export const borrar = async (req, res) => {
  const id = IdSchema.parse(req.params.id);
  const facilidad = await borrarFacilidad(id);
  res.json({ success: true, data: facilidad });
};

import { z } from 'zod';
import { crearReserva, listarMisReservas, cancelarReserva, estadisticasOcupacion } from '../services/reserva.service.js';

const IdSchema = z.string().uuid('El id no es valido');
// la fecha llega en texto ISO, reviso que new Date la entienda
const FechaSchema = z.string().refine((valor) => !isNaN(new Date(valor)), 'La fecha no es valida');

const ReservaSchema = z.object({
  espacio_id: IdSchema,
  fecha_inicio: FechaSchema,
  fecha_fin: FechaSchema
}).strict();

const PeriodoSchema = z.object({
  desde: FechaSchema,
  hasta: FechaSchema
});

export const crear = async (req, res) => {
  const datos = ReservaSchema.parse(req.body);
  // el usuario sale del token, no del body
  const reserva = await crearReserva(req.usuario.id, datos);
  res.status(201).json({ success: true, data: reserva });
};

export const misReservas = async (req, res) => {
  const reservas = await listarMisReservas(req.usuario.id);
  res.json({ success: true, data: reservas });
};

export const cancelar = async (req, res) => {
  const id = IdSchema.parse(req.params.id);
  const reserva = await cancelarReserva(req.usuario.id, id);
  res.json({ success: true, data: reserva });
};

export const estadisticas = async (req, res) => {
  const { desde, hasta } = PeriodoSchema.parse(req.query);
  const resultado = await estadisticasOcupacion(desde, hasta);
  res.json({ success: true, data: resultado });
};

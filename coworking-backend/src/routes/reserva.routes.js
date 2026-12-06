import express from 'express';
import { crear, misReservas, cancelar } from '../controllers/reserva.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';

export const reservaRoutes = express.Router();

// cualquier usuario con sesion puede reservar
reservaRoutes.post('/', verificarToken, crear);
reservaRoutes.get('/mias', verificarToken, misReservas);
reservaRoutes.patch('/:id/cancelar', verificarToken, cancelar);

import express from 'express';
import { estadisticas } from '../controllers/reserva.controller.js';
import { listarAdmin } from '../controllers/espacio.controller.js';
import { listar, actualizarRol } from '../controllers/usuario.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';
import { verificarRol } from '../middlewares/rol.middleware.js';

export const adminRoutes = express.Router();

// todo lo de aqui es solo para el admin (1)
adminRoutes.get('/estadisticas', verificarToken, verificarRol(1), estadisticas);
adminRoutes.get('/espacios', verificarToken, verificarRol(1), listarAdmin);
adminRoutes.get('/usuarios', verificarToken, verificarRol(1), listar);
adminRoutes.patch('/usuarios/:id/rol', verificarToken, verificarRol(1), actualizarRol);

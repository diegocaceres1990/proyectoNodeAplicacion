import express from 'express';
import { listar, obtener, crear, editar } from '../controllers/espacio.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';
import { verificarRol } from '../middlewares/rol.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';

export const espacioRoutes = express.Router();

// el GET es publico, crear y editar solo el admin (1)
espacioRoutes.get('/', listar);
espacioRoutes.get('/:id', obtener);
espacioRoutes.post('/', verificarToken, verificarRol(1), upload.array('imagenes', 5), crear);
espacioRoutes.put('/:id', verificarToken, verificarRol(1), editar);

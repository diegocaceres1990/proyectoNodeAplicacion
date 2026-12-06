import express from 'express';
import { verPerfil, actualizarPerfil } from '../controllers/usuario.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';

export const usuarioRoutes = express.Router();

// cualquier usuario con sesion ve y edita su perfil
usuarioRoutes.get('/perfil', verificarToken, verPerfil);
usuarioRoutes.put('/perfil', verificarToken, actualizarPerfil);

import express from 'express';
import { listar, crear, editar, borrar } from '../controllers/facilidad.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';
import { verificarRol } from '../middlewares/rol.middleware.js';

export const facilidadRoutes = express.Router();

// publica, la uso para pintar las casillas del filtro
facilidadRoutes.get('/', listar);
// crear, renombrar y borrar solo el admin (1)
facilidadRoutes.post('/', verificarToken, verificarRol(1), crear);
facilidadRoutes.put('/:id', verificarToken, verificarRol(1), editar);
facilidadRoutes.delete('/:id', verificarToken, verificarRol(1), borrar);

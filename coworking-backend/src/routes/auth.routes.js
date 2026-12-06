import express from 'express';
import { registro, login } from '../controllers/auth.controller.js';

export const authRoutes = express.Router();

authRoutes.post('/registro', registro);
authRoutes.post('/login', login);

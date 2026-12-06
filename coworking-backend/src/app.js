import express from 'express';
import cors from 'cors';
import { espacioRoutes } from './routes/espacio.routes.js';
import { authRoutes } from './routes/auth.routes.js';
import { reservaRoutes } from './routes/reserva.routes.js';
import { facilidadRoutes } from './routes/facilidad.routes.js';
import { adminRoutes } from './routes/admin.routes.js';
import { usuarioRoutes } from './routes/usuario.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';

export const app = express();

// solo dejo entrar al frontend de Vite
const allowedOrigins = ['http://localhost:5173'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Bloqueado por CORS'));
  }
}));
app.use(express.json());

// las imagenes de los espacios se sirven desde esta carpeta
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/espacios', espacioRoutes);
app.use('/api/reservas', reservaRoutes);
app.use('/api/facilidades', facilidadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/usuarios', usuarioRoutes);

app.use(errorHandler);

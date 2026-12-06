import multer from 'multer';
import { z } from 'zod';

export const errorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError && (err.code === 'LIMIT_FILE_SIZE' || err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE')) {
    return res.status(413).json({ success: false, error: 'Se excedio el limite: 5MB por imagen y maximo 5 imagenes' });
  }

  // lo que no paso la validacion de zod, junto todos los mensajes
  if (err instanceof z.ZodError) {
    const mensaje = err.issues.map((e) => {
      if (e.code === 'unrecognized_keys') return `Campo no permitido: ${e.keys.join(', ')}`;
      if (e.code === 'invalid_type') return `El campo '${e.path[e.path.length - 1]}' tiene un formato invalido o no fue enviado`;
      return e.message;
    }).join(' | ');
    return res.status(400).json({ success: false, error: mensaje });
  }

  // errores que lanzo yo con statusCode (401, 403, 409, 415...)
  if (err.statusCode) {
    return res.status(err.statusCode).json({ success: false, error: err.message });
  }

  console.error(err);
  res.status(500).json({ success: false, error: 'Error interno del servidor' });
};

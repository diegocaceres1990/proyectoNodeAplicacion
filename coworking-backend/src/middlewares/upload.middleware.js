import multer from 'multer';

// el archivo queda en memoria (req.files[i].buffer), maximo 5MB y 5 imagenes
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5
  }
});

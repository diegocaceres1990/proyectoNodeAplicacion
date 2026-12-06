import { app } from './app.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => console.log(`Servidor listo en el puerto ${PORT}`));

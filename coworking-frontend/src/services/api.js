export const API_URL = 'http://localhost:3000';

// todas las llamadas al backend pasan por aqui
export async function peticion(ruta, opciones = {}) {
  const respuesta = await fetch(`${API_URL}${ruta}`, opciones);
  const json = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(json.error);
  }
  return json.data;
}

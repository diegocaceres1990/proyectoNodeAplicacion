// mando dos reservas al mismo tiempo sobre el mismo horario, una debe pasar y la otra dar 409
// se corre con: node scripts/prueba-concurrencia.js (con el servidor encendido)
const API_URL = `http://localhost:${process.env.PORT || 3000}`;

// lleno estos datos antes de correrlo
const EMAIL = 'cliente@coworking.com';
const PASSWORD = 'test';
const ESPACIO_ID = '7b896ec2-c808-4da7-8ea1-861a10080f80';
const FECHA_INICIO = '2026-12-14T16:00:00.000Z'; // lunes 10:00 en Guatemala
const FECHA_FIN = '2026-12-14T18:00:00.000Z'; // lunes 12:00 en Guatemala

const login = await fetch(`${API_URL}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD })
});
const { data } = await login.json();

const reservar = async () => {
  const respuesta = await fetch(`${API_URL}/api/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.token}` },
    body: JSON.stringify({ espacio_id: ESPACIO_ID, fecha_inicio: FECHA_INICIO, fecha_fin: FECHA_FIN })
  });
  return { status: respuesta.status, body: await respuesta.json() };
};

// las dos salen al mismo tiempo
const resultados = await Promise.all([reservar(), reservar()]);
console.log('Peticion 1:', resultados[0].status, resultados[0].body);
console.log('Peticion 2:', resultados[1].status, resultados[1].body);

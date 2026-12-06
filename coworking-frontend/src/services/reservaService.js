import { peticion } from './api';

export function crearReserva(datos, token) {
  return peticion('/api/reservas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(datos)
  });
}

export function listarMisReservas(token) {
  return peticion('/api/reservas/mias', {
    headers: { Authorization: `Bearer ${token}` }
  });
}

export function cancelarReserva(id, token) {
  return peticion(`/api/reservas/${id}/cancelar`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` }
  });
}

export function obtenerEstadisticas(desde, hasta, token) {
  return peticion(`/api/admin/estadisticas?desde=${desde}&hasta=${hasta}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
}

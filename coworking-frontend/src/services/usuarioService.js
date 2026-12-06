import { peticion } from './api';

export function obtenerPerfil(token) {
  return peticion('/api/usuarios/perfil', {
    headers: { Authorization: `Bearer ${token}` }
  });
}

export function editarPerfil(datos, token) {
  return peticion('/api/usuarios/perfil', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(datos)
  });
}

export function listarUsuarios(pagina, limite, token) {
  return peticion(`/api/admin/usuarios?page=${pagina}&limit=${limite}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
}

export function cambiarRol(id, rolId, token) {
  return peticion(`/api/admin/usuarios/${id}/rol`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ rol_id: rolId })
  });
}

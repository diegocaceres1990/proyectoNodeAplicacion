import { peticion } from './api';

// solo agrego a la url los filtros que tengan valor
export function listarEspacios(pagina, limite, filtros = {}) {
  let ruta = `/api/espacios?page=${pagina}&limit=${limite}`;
  if (filtros.capacidad) ruta += `&capacidad=${filtros.capacidad}`;
  if (filtros.precio_min) ruta += `&precio_min=${filtros.precio_min}`;
  if (filtros.precio_max) ruta += `&precio_max=${filtros.precio_max}`;
  if (filtros.desde && filtros.hasta) ruta += `&desde=${filtros.desde}&hasta=${filtros.hasta}`;
  if (filtros.facilidades) ruta += `&facilidades=${filtros.facilidades}`;
  return peticion(ruta);
}

export function obtenerEspacio(id) {
  return peticion(`/api/espacios/${id}`);
}

export function listarFacilidades() {
  return peticion('/api/facilidades');
}

// lo de abajo es solo para el admin

export function listarEspaciosAdmin(pagina, limite, token) {
  return peticion(`/api/admin/espacios?page=${pagina}&limit=${limite}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
}

// va con FormData por las imagenes, el navegador pone el Content-Type solo
export function crearEspacio(formData, token) {
  return peticion('/api/espacios', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });
}

export function editarEspacio(id, datos, token) {
  return peticion(`/api/espacios/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(datos)
  });
}

export function crearFacilidad(nombre, token) {
  return peticion('/api/facilidades', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ nombre })
  });
}

export function editarFacilidad(id, nombre, token) {
  return peticion(`/api/facilidades/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ nombre })
  });
}

export function borrarFacilidad(id, token) {
  return peticion(`/api/facilidades/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
}

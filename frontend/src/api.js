/**
 * Cliente de API y configuración de peticiones HTTP para ZENDA.
 *
 * CONFIGURACIÓN:
 * La URL del backend está definida por VITE_API_URL (en .env del frontend).
 * Si no existe, usa http://localhost:4000 (backend local).
 *
 * Cómo cambiar para producción:
 * - Local: VITE_API_URL=http://localhost:4000
 * - Vercel/Netlify: URL del backend desplegado (ej. https://zenda-api.railway.app)
 *
 * CONVENCIONES DEL ESQUEMA:
 * En la base de datos el correo corresponde a `correo`, el identificador a `usuario_id`
 * y los roles se definen en mayúsculas (ADMINISTRADOR, INSTRUCTOR, COORDINADOR, APRENDIZ).
 */

const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:4000';

export async function descargarReporteExcel(ruta, nombre) {
  const res = await fetch(`${API_URL}${ruta}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) {
    const error = await res.json().catch(() => null);
    throw new Error(error?.message || 'No se pudo descargar el archivo');
  }

  guardarDescarga(await res.blob(), nombre);
}

function guardarDescarga(archivo, nombre) {
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function obtenerDiagnostico() {
  const res = await fetch(`${API_URL}/api/sistema/diagnostico`, {
    headers: { Authorization: `Bearer ${getToken()}` },
    cache: 'no-store',
  });
  const datos = await res.json();
  if (res.ok || (res.status === 503 && datos.servidor)) return datos;
  throw new Error(datos.message || 'No se pudo consultar el diagnóstico');
}

export async function descargarRespaldoSistema(password) {
  const res = await fetch(`${API_URL}/api/sistema/respaldo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => null);
    throw new Error(error?.message || 'No se pudo descargar la copia');
  }
  guardarDescarga(await res.blob(), `zenda-${new Date().toISOString().replaceAll(':', '-')}.dump`);
}

const CSRF_HEADERS = Object.freeze({
  'X-Zenda-CSRF': '1',
});

const rutaListas = '/api/instructor/lista-chequeo';

async function solicitarLista(ruta, payload, metodo = 'POST') {
  const headers = { Authorization: `Bearer ${getToken()}` };
  const opciones = { headers };
  if (payload) {
    headers['Content-Type'] = 'application/json';
    opciones.method = metodo;
    opciones.body = JSON.stringify(payload);
  }
  const res = await fetch(`${API_URL}${ruta}`, opciones);
  const dato = await res.json().catch(() => null);
  if (!res.ok) throw new Error(dato?.message || 'No se pudo procesar la lista de chequeo');
  return dato;
}

export const getListaChequeo = (fichaId) =>
  solicitarLista(`/api/instructor/fichas/${fichaId}/lista-chequeo`);
export const crearListaManual = (fichaId, items) =>
  solicitarLista(`/api/instructor/fichas/${fichaId}/lista-chequeo`, { items });
export const editarListaManual = (listaId, revision, items) =>
  solicitarLista(`${rutaListas}/${listaId}`, { revision, items }, 'PUT');
export const getAvanceLista = (fichaId) =>
  solicitarLista(`/api/instructor/fichas/${fichaId}/lista-chequeo/avance`);
export const evaluarItemLista = (itemId, datos) =>
  solicitarLista(`${rutaListas}/items/${itemId}/evaluar`, datos);
export const previaListaChequeo = (datos) => solicitarLista(`${rutaListas}/importar/previa`, datos);
export const importarListaChequeo = (datos) => solicitarLista(`${rutaListas}/importar`, datos);
export const copiarListaChequeo = (listaId, ficha_destino_id) =>
  solicitarLista(`${rutaListas}/${listaId}/copiar`, { ficha_destino_id });
export const descargarPlantillaLista = () =>
  descargarReporteExcel(`${rutaListas}/plantilla`, 'plantilla-lista-chequeo.xlsx');
export const exportarListaChequeo = (listaId) =>
  descargarReporteExcel(`${rutaListas}/${listaId}/exportar`, `lista-chequeo-${listaId}.xlsx`);
export const descargarOriginalLista = (listaId, { importacion_id, nombre_archivo }) =>
  descargarReporteExcel(`${rutaListas}/${listaId}/archivos/${importacion_id}`, nombre_archivo);

let sesion = null;
let operacionSesion = Promise.resolve();
let refresco = null;
let versionSesion = 0;

const marcaSesion = 'zenda-sesion-iniciada';
let puedeRestaurar = true;
try {
  const sesionAnterior = localStorage.getItem('zenda-token');
  puedeRestaurar = Boolean(localStorage.getItem(marcaSesion) || sesionAnterior);
  localStorage.removeItem('zenda-token');
  localStorage.removeItem('zenda-user');
  if (sesionAnterior) registrarSesionActiva(true);
} catch {
  // El navegador puede restringir el almacenamiento local.
}

function registrarSesionActiva(activa) {
  try {
    if (activa) localStorage.setItem(marcaSesion, '1');
    else localStorage.removeItem(marcaSesion);
  } catch {
    // La sesión funciona en memoria aunque el navegador restrinja localStorage.
  }
}

// La cookie rota al renovar. Serializar los cambios evita que dos pestañas
// intenten usar la misma cookie al mismo tiempo.
function conSesionExclusiva(operacion) {
  const pendiente = operacionSesion.then(() => {
    const locks = globalThis.navigator?.locks;
    return locks ? locks.request('zenda-sesion', operacion) : operacion();
  });
  operacionSesion = pendiente.catch(() => {});
  return pendiente;
}

export const getToken = () => sesion?.token ?? null;
export const getStoredUser = () => sesion?.user ?? null;
export const clearToken = () => logout();
export const isAdmin = () => getStoredUser()?.rol === 'ADMINISTRADOR';

export function restaurarSesion() {
  if (!puedeRestaurar) return Promise.resolve();
  return refreshSession().catch((error) => {
    if (error.status === 401) registrarSesionActiva(false);
  });
}

// Login - devuelve { user, token } o lanza un error con el mensaje del backend
export function login(correo, password) {
  const version = versionSesion;
  return conSesionExclusiva(async () => {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { ...CSRF_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al iniciar sesión');
    if (version === versionSesion) {
      sesion = { token: data.token, user: data.user };
      registrarSesionActiva(true);
    }
    return data;
  });
}

// Verifica el correo con el token del enlace enviado al registrarse (RS-006).
export async function verifyEmail(token) {
  const res = await fetch(`${API_URL}/api/auth/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'No se pudo verificar el correo');
  return data;
}

// Reenvía el enlace de verificación sin revelar si la cuenta existe.
export async function resendVerification(correo) {
  const res = await fetch(`${API_URL}/api/auth/resend-verification`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'No se pudo reenviar la verificación');
  return data;
}

// HU-004: renueva el token de acceso con la cookie HttpOnly de refresco.
export function refreshSession() {
  if (refresco) return refresco;
  const version = versionSesion;
  refresco = conSesionExclusiva(async () => {
    if (version !== versionSesion) return;
    const res = await fetch(`${API_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: CSRF_HEADERS,
    });

    const data = await res.json();
    if (version !== versionSesion) return;
    if (!res.ok) {
      const error = new Error(data.message || 'La sesión expiró');
      error.status = res.status;
      throw error;
    }
    const user = data.user ?? sesion?.user;
    if (data.token && user) {
      sesion = { token: data.token, user };
      registrarSesionActiva(true);
    }
    return data;
  }).finally(() => {
    refresco = null;
  });
  return refresco;
}

// HU-004: el cierre de sesión revoca el refresco en el servidor.
export function logout() {
  versionSesion += 1;
  sesion = null;
  registrarSesionActiva(false);
  return conSesionExclusiva(() =>
    fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: CSRF_HEADERS,
      keepalive: true,
    }),
  ).catch(() => {});
}

// Registro crea un usuario y devuelve { user, token }
export async function register(userData) {
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al registrarse');
  return data;
}

// Obtener todos los usuarios (solo admin) - requiere token
export async function getUsers() {
  const res = await fetch(`${API_URL}/api/users`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al obtener usuarios');
  return data;
}

// Crear usuario/estudiante/instructor (solo admin). Todo cambio delicado pide
// la contraseña del admin logueado (password) como confirmación.
export async function createUser(data) {
  const res = await fetch(`${API_URL}/api/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al crear usuario');
  return json;
}

// Editar usuario (solo admin) - password = contraseña del admin para confirmar
export async function updateUser(id, data) {
  const res = await fetch(`${API_URL}/api/users/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al actualizar usuario');
  return json;
}

// Vincular las fichas de un instructor (solo admin) - password de confirmación
export async function setInstructorFichas(id, fichas, password) {
  const res = await fetch(`${API_URL}/api/users/${id}/fichas`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ fichas, password }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al vincular fichas');
  return json;
}

// Eliminar usuario (solo admin) - password = contraseña del admin para confirmar
export async function deleteUser(id, password) {
  const res = await fetch(`${API_URL}/api/users/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ password }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al eliminar usuario');
  return json;
}

// Cambiar el rol de un usuario (solo admin) - pide la contraseña del admin que actúa
export async function updateUserRol(id, rol, password) {
  const res = await fetch(`${API_URL}/api/users/${id}/rol`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ rol, password }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al cambiar el rol');
  return data;
}

// ------------------------------------------------------------------
// FICHAS (esquema oficial MR_ZENDA)
// ------------------------------------------------------------------

// Listar todas las fichas con su programa y conteos (solo admin)
export async function getFichas() {
  const res = await fetch(`${API_URL}/api/fichas`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al obtener fichas');
  return data;
}

// Listar los programas disponibles para el formulario de fichas (solo admin)
export async function getProgramas() {
  const res = await fetch(`${API_URL}/api/fichas/programas`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al obtener programas');
  return data;
}

// Crear una ficha (solo admin) - password de confirmación
export async function createFicha(data) {
  const res = await fetch(`${API_URL}/api/fichas`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al crear la ficha');
  return json;
}

// Editar una ficha (solo admin) - password de confirmación
export async function updateFicha(id, data) {
  const res = await fetch(`${API_URL}/api/fichas/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al actualizar la ficha');
  return json;
}

// Eliminar una ficha (solo admin) - password de confirmación
export async function deleteFicha(id, password) {
  const res = await fetch(`${API_URL}/api/fichas/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ password }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al eliminar la ficha');
  return json;
}

// Vincular un aprendiz a una ficha (solo admin) - password de confirmación
export async function addAprendizAFicha(fichaId, usuarioId, password) {
  const res = await fetch(`${API_URL}/api/fichas/${fichaId}/aprendiz`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ usuario_id: usuarioId, password }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al vincular aprendiz');
  return json;
}

// Desvincular un aprendiz de una ficha (solo admin) - password de confirmación
export async function removeAprendizDeFicha(fichaId, usuarioId, password) {
  const res = await fetch(`${API_URL}/api/fichas/${fichaId}/aprendiz/${usuarioId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ password }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al desvincular aprendiz');
  return json;
}

//INSTRUCTOR
// Obtener las fichas asignadas al instructor logueado
export async function getMisFichasInstructor() {
  const res = await fetch(`${API_URL}/api/instructor/fichas`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener fichas del instructor');
  return json;
}

// Obtener los aprendices activos de una ficha (solo si es del instructor logueado)
export async function getAprendicesFicha(fichaId) {
  const res = await fetch(`${API_URL}/api/instructor/fichas/${fichaId}/aprendices`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener aprendices de la ficha');
  return json;
}

// Obtener los grupos de proyecto de una ficha (solo si es del instructor logueado)
export async function getGruposDeFicha(fichaId) {
  const res = await fetch(`${API_URL}/api/instructor/fichas/${fichaId}/grupos`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener los grupos de la ficha');
  return json;
}

// Obtener el README completo de un proyecto (solo si es del instructor logueado)
export async function getReadmeProyecto(proyectoId) {
  const res = await fetch(`${API_URL}/api/instructor/proyectos/${proyectoId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener el proyecto');
  return json;
}

// Lista de chequeo: carpetas y evidencias de una fase (solo si es del instructor logueado)
export async function getCarpetasDeFase(faseId) {
  const res = await fetch(`${API_URL}/api/instructor/fases/${faseId}/carpetas`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener la lista de chequeo');
  return json;
}

// Evaluar una evidencia como APROBADO o REPROBADO
export async function evaluarEvidencia(evidenciaId, resultado, versionActual) {
  const res = await fetch(`${API_URL}/api/instructor/evidencias/${evidenciaId}/evaluar`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ resultado, version_actual: versionActual }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al evaluar la evidencia');
  return json;
}

// Aprobar en bloque todas las evidencias de una carpeta (instructor)
export async function aprobarCarpetaInstructor(carpetaId) {
  const res = await fetch(`${API_URL}/api/instructor/carpetas/${carpetaId}/aprobar`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al aprobar la carpeta');
  return json;
}

// Evidencias reales de los proyectos de una ficha
export async function getEvidenciasFicha(fichaId) {
  const res = await fetch(`${API_URL}/api/instructor/fichas/${fichaId}/evidencias`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener las evidencias');
  return json;
}

// Historial de observaciones de un proyecto
export async function getObservacionesProyecto(proyectoId) {
  const res = await fetch(`${API_URL}/api/instructor/proyectos/${proyectoId}/observaciones`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener las observaciones');
  return json;
}

// Crear una observación hacia un proyecto/grupo
export async function crearObservacion(proyectoId, titulo, descripcion, evidenciaId = null) {
  const res = await fetch(`${API_URL}/api/instructor/proyectos/${proyectoId}/observaciones`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ titulo, descripcion, evidencia_id: evidenciaId }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al crear la observación');
  return json;
}

// Crear grupo de proyecto (el aprendiz queda como líder del grupo)
export async function crearProyectoAprendiz(data) {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al crear el proyecto');
  return json;
}

// Unirse a un grupo existente con su código de invitación
export async function unirseProyectoAprendiz(codigo_grupo) {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/unirse`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ codigo_grupo }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al unirse al proyecto');
  return json;
}

// Obtener el proyecto activo del aprendiz logueado (o 404 si no tiene ninguno)
export async function getMiProyectoAprendiz() {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/mio`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });

  if (res.status === 404) return null;
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener el proyecto');
  return json;
}

// Actualizar el cupo del grupo (solo el líder)
export async function actualizarCupoAprendiz(cupoMaximo) {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/mio/cupo`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ cupo_maximo: cupoMaximo }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al actualizar el cupo');
  return json;
}

// Crear una carpeta dentro de una fase (cualquier integrante del grupo)
export async function crearCarpetaAprendiz(faseId, nombreCarpeta) {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/fases/${faseId}/carpetas`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ nombre_carpeta: nombreCarpeta }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al crear la carpeta');
  return json;
}

// Subir una evidencia (link) dentro de una carpeta (cualquier integrante)
export async function subirEvidenciaAprendiz(carpetaId, data) {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/carpetas/${carpetaId}/evidencias`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al subir la evidencia');
  return json;
}

// Ver la lista de chequeo (carpetas + evidencias) de una fase del proyecto propio
export async function getCarpetasDeFaseAprendiz(faseId) {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/fases/${faseId}/carpetas`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener la lista de chequeo');
  return json;
}

// Ver las observaciones que el instructor publicó al proyecto propio
export async function getObservacionesDeMiProyecto() {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/observaciones`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener las observaciones');
  return json;
}

// Fichas públicas de ADSO, para el dropdown del registro (sin token)
export async function getFichasPublicas() {
  const res = await fetch(`${API_URL}/api/fichas/publicas`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al obtener las fichas');
  return data;
}

// El aprendiz corrige su propia ficha (solo si no tiene proyecto activo)
export async function cambiarMiFicha(numeroFicha) {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/mi-ficha`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ numero_ficha: numeroFicha }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al cambiar de ficha');
  return json;
}

export const getFichasCoordinador = async () => {
  const res = await fetch(`${API_URL}/api/coordinador/fichas`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al obtener fichas');
  return data;
};

export const getInstructoresCoordinador = async () => {
  const res = await fetch(`${API_URL}/api/coordinador/instructores`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al obtener instructores');
  return data;
};

export const setFichasInstructorCoordinador = async (id, fichas, password) => {
  const res = await fetch(`${API_URL}/api/coordinador/instructores/${id}/fichas`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify({ fichas, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al vincular fichas');
  return data;
};

export const getRutaPorRol = (rol) =>
  ({
    ADMINISTRADOR: '/admin',
    COORDINADOR: '/coordinador',
    INSTRUCTOR: '/instructor',
    APRENDIZ: '/aprendiz',
  })[rol] || '/dashboard';

export const getDashboardCoordinador = async () => {
  const res = await fetch(`${API_URL}/api/coordinador/dashboard`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al obtener el dashboard');
  return data;
};

export const getGruposCoordinador = async () => {
  const res = await fetch(`${API_URL}/api/coordinador/grupos`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al obtener los grupos');
  return data;
};

export const getProyectosCoordinador = async () => {
  const res = await fetch(`${API_URL}/api/coordinador/proyectos`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al obtener los proyectos');
  return data;
};

export const getSeguimientoProyecto = async (proyectoId) => {
  const res = await fetch(`${API_URL}/api/coordinador/proyectos/${proyectoId}/seguimiento`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al obtener el seguimiento');
  return data;
};

export const getPerfilCoordinador = async () => {
  const res = await fetch(`${API_URL}/api/coordinador/perfil`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al obtener el perfil');
  return data;
};

// tareas

export async function crearTareaAprendiz(data) {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/tareas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al crear la tarea');
  return json;
}

export async function getTareasAprendiz() {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/tareas`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener las tareas');
  return json;
}

export async function guardarCesion(grupoId, datos, cesionId) {
  const ruta = cesionId
    ? `/api/grupos/${grupoId}/cesiones/${cesionId}`
    : `/api/grupos/${grupoId}/cesiones`;
  const res = await fetch(`${API_URL}${ruta}`, {
    method: cesionId ? 'PATCH' : 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(datos),
  });
  const resultado = await res.json();
  if (!res.ok) throw new Error(resultado.message || 'No se pudo guardar la cesión');
  return resultado;
}

export async function cambiarEstadoTareaAprendiz(tareaId, estado) {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/tareas/${tareaId}/estado`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify({ estado }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al actualizar la tarea');
  return json;
}

export async function getProgresoTareasAprendiz() {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/tareas/progreso`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener el progreso');
  return json;
}

export async function getResumenAprendiz() {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/resumen`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener el resumen');
  return json;
}

export async function getResumenInstructor() {
  const res = await fetch(`${API_URL}/api/instructor/resumen`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener el resumen del instructor');
  return json;
}

// Consulta el número de la ficha vigente del aprendiz (para mostrarla antes de cambiarla)
export async function getMiFichaActual() {
  const res = await fetch(`${API_URL}/api/aprendiz/proyectos/mi-ficha`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (res.status === 404) return null;
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Error al obtener tu ficha actual');
  return json;
}

// ============================================
// CRUD DE PROGRAMAS DE FORMACIÓN
// ============================================

export async function createPrograma(data) {
  const token = getToken();
  const res = await fetch(`${API_URL}/api/programas`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || 'Error al crear programa');
  }
  return res.json();
}

export async function updatePrograma(id, data) {
  const token = getToken();
  const res = await fetch(`${API_URL}/api/programas/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || 'Error al actualizar programa');
  }
  return res.json();
}

export async function deletePrograma(id, password) {
  const token = getToken();
  const res = await fetch(`${API_URL}/api/programas/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || 'Error al eliminar programa');
  }
  return res.json();
}

// ============================================
// CARGA MASIVA DE USUARIOS (CSV)
// ============================================

export function previewUsersBulk(csv) {
  return enviarUsuariosCsv('/api/users/bulk/preview', typeof csv === 'string' ? { csv } : csv);
}

export function importUsersBulk(csv, password) {
  return enviarUsuariosCsv('/api/users/bulk', {
    ...(typeof csv === 'string' ? { csv } : csv),
    password,
  });
}

async function enviarUsuariosCsv(ruta, payload) {
  const token = getToken();
  const res = await fetch(`${API_URL}${ruta}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || 'Error al importar el archivo de usuarios');
  }
  return res.json();
}

// Petición para solicitar correo de restablecimiento de contraseña
export async function solicitarRecuperacion(correo) {
  const res = await fetch(`${API_URL}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al solicitar la restauración');
  return data;
}

// Petición para actualizar contraseña usando el token recibido por URL
export async function resetPassword(token, nuevaContrasena) {
  const res = await fetch(`${API_URL}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, contrasena: nuevaContrasena }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al restablecer la contraseña');
  return data;
}

export async function retirarPendientes(carpetaId) {
  const res = await fetch(
    API_URL + '/api/aprendiz/proyectos/carpetas/' + carpetaId + '/pendientes',
    {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + getToken() },
    },
  );
  const datos = await res.json();
  if (!res.ok) throw new Error(datos.message || 'No se pudo retirar la entrega');
  return datos.retiradas;
}

export async function modificarEnlace(evidencia, ubicacion) {
  const borrar = ubicacion === null;
  const ruta = API_URL + '/api/aprendiz/proyectos/evidencias/' + evidencia.evidencia_id;
  const res = await fetch(
    borrar
      ? ruta + '/versiones/' + (evidencia.numero ?? evidencia.version_actual)
      : ruta + '/versiones',
    {
      method: borrar ? 'DELETE' : 'POST',
      headers: { Authorization: 'Bearer ' + getToken(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ version_actual: evidencia.version_actual, ubicacion }),
    },
  );
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'No se pudo modificar la evidencia');
  return json;
}

export async function subirArchivoProyecto(carpetaId, nombre, archivo, evidencia) {
  const parametros = new URLSearchParams({ nombre, archivo: archivo.name });
  if (evidencia) {
    parametros.set('evidencia', evidencia.evidencia_id);
    parametros.set('version', evidencia.version_actual);
  }
  const ruta = API_URL + '/api/aprendiz/proyectos/carpetas/' + carpetaId + '/archivo?' + parametros;
  const res = await fetch(ruta, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + getToken(),
      'Content-Type': 'application/octet-stream',
    },
    body: archivo,
  });
  const datos = await res.json();
  if (!res.ok) throw new Error(datos.message || 'Error al enviar archivo');
  return datos;
}

export async function descargarArchivoProyecto(evidencia) {
  const res = await fetch(
    API_URL +
      '/api/aprendiz/proyectos/evidencias/' +
      evidencia.evidencia_id +
      '/archivo' +
      (evidencia.numero ? '?version=' + evidencia.numero : ''),
    { headers: { Authorization: 'Bearer ' + getToken() } },
  );
  if (!res.ok) throw new Error('No se pudo descargar el archivo');
  const blob = await res.blob();
  const ext = {
    'application/pdf': 'pdf',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'video/mp4': 'mp4',
  }[blob.type];
  const nombre = evidencia.nombre_evidencia;
  guardarDescarga(
    blob,
    ext && !nombre.toLowerCase().endsWith('.' + ext) ? nombre + '.' + ext : nombre,
  );
}

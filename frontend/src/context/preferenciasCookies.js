export const CLAVE_AVISO_COOKIES = 'zenda.avisoCookies.v2';
const CLAVE_TEMA = 'zenda-theme';

function leer(almacen, clave) {
  try {
    return window[almacen].getItem(clave);
  } catch {
    return null;
  }
}

function guardar(almacen, clave, valor) {
  try {
    if (valor === null) window[almacen].removeItem(clave);
    else window[almacen].setItem(clave, valor);
  } catch {
    // La selección sigue vigente en memoria si el navegador bloquea el almacenamiento.
  }
}

export function leerPreferenciasCookies() {
  for (const [ambito, almacen] of [
    ['sesion', 'sessionStorage'],
    ['navegador', 'localStorage'],
  ]) {
    const valor = leer(almacen, CLAVE_AVISO_COOKIES);
    if (valor === 'tema' || valor === 'esenciales') return { ambito, tema: valor === 'tema' };
  }
  return null;
}

export function guardarPreferenciasCookies({ ambito, tema }) {
  const valor = tema ? 'tema' : 'esenciales';
  const sesion = ambito === 'sesion';
  guardar('sessionStorage', CLAVE_AVISO_COOKIES, sesion ? valor : null);
  guardar('localStorage', CLAVE_AVISO_COOKIES, sesion ? null : valor);
}

export function preferenciasTema(eleccion, tema) {
  const ambito = eleccion?.tema ? eleccion.ambito : null;
  guardar('localStorage', CLAVE_TEMA, ambito === 'navegador' ? tema : null);
  guardar('sessionStorage', CLAVE_TEMA, ambito === 'sesion' ? tema : null);
}

export function leerTemaGuardado(eleccion) {
  if (!eleccion?.tema) return 'dark';
  const almacen = eleccion.ambito === 'sesion' ? 'sessionStorage' : 'localStorage';
  return leer(almacen, CLAVE_TEMA) === 'light' ? 'light' : 'dark';
}

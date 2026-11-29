import env from '../config/env.js';

// Obtiene el origen de la solicitud.
// Referer solo se utiliza cuando Origin está ausente.
const obtenerOrigen = (req) => {
  const origin = req.get('Origin');

  if (origin !== undefined) {
    return origin;
  }

  const referer = req.get('Referer');

  if (!referer) {
    return null;
  }

  try {
    const url = new URL(referer);

    if (!['http:', 'https:'].includes(url.protocol)) {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
};

// Protección CSRF para operaciones de autenticación
// que establecen o utilizan cookies de sesión.
export const protegerCSRF = (req, res, next) => {
  const origen = obtenerOrigen(req);

  const origenPermitido = origen && origen !== 'null' && env.frontendUrls.includes(origen);

  const cabeceraValida = req.get('X-Zenda-CSRF') === '1';

  if (!origenPermitido || !cabeceraValida) {
    return res.status(403).json({
      message: 'Solicitud no autorizada',
    });
  }

  return next();
};

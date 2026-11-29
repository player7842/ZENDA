import env from '../config/env.js';
import { generarExcelAcademico, obtenerReporteAcademico } from '../services/reportesAcademicos.js';

async function descargarReporte(res, ficha, instructorId, codigoPrograma) {
  const fichaId = ficha === undefined ? null : Number(ficha);
  if (
    ficha !== undefined &&
    (typeof ficha !== 'string' || !/^[1-9]\d{0,9}$/.test(ficha) || fichaId > 2147483647)
  ) {
    return res.status(400).json({ message: 'La ficha indicada no es válida' });
  }

  try {
    const reporte = await obtenerReporteAcademico(fichaId, instructorId, codigoPrograma);
    if (!reporte) return res.status(404).json({ message: 'Ficha fuera del alcance del reporte' });
    const nombre =
      fichaId === null
        ? 'reporte-adso.xlsx'
        : `reporte-ficha-${reporte.fichas[0].numero_ficha}.xlsx`;
    const archivo = await generarExcelAcademico(reporte);
    return res
      .set('Cache-Control', 'private, no-store')
      .attachment(nombre)
      .send(Buffer.from(archivo));
  } catch (error) {
    console.error('Error al generar reporte académico:', error.code || error.name);
    return res.status(500).json({ message: 'No se pudo generar el reporte académico' });
  }
}

export const reporteInstructor = (req, res) =>
  descargarReporte(res, req.params.id, req.user.usuario_id, null);

export const reporteCoordinador = (req, res) =>
  descargarReporte(res, req.query.ficha, null, env.codigoProgramaCoordinador);

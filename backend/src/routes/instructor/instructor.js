import express from 'express';
import auth from '../../middleware/auth.js';
import isInstructor from '../../middleware/isInstructor.js';
import { reporteInstructor } from '../../controllers/reportesController.js';
import {
  getMisFichas,
  getAprendicesDeFicha,
  getGruposDeFicha,
  getReadmeProyecto,
  getCarpetasDeFase,
  evaluarEvidencia,
  aprobarCarpeta,
  getEvidenciasDeFicha,
  getObservacionesDeProyecto,
  crearObservacion,
  getResumenInstructor,
} from '../../controllers/instructorController/instructorController.js';

const router = express.Router();

router.get('/fichas', auth, isInstructor, getMisFichas);
router.get('/fichas/:id/reporte', auth, isInstructor, reporteInstructor);
router.get('/fichas/:id/aprendices', auth, isInstructor, getAprendicesDeFicha);
router.get('/fichas/:id/grupos', auth, isInstructor, getGruposDeFicha);
router.get('/proyectos/:proyectoId', auth, isInstructor, getReadmeProyecto);
router.get('/fases/:faseId/carpetas', auth, isInstructor, getCarpetasDeFase);
router.post('/evidencias/:evidenciaId/evaluar', auth, isInstructor, evaluarEvidencia);
router.post('/carpetas/:carpetaId/aprobar', auth, isInstructor, aprobarCarpeta);
router.get('/fichas/:id/evidencias', auth, isInstructor, getEvidenciasDeFicha);
router.get('/proyectos/:proyectoId/observaciones', auth, isInstructor, getObservacionesDeProyecto);
router.post('/proyectos/:proyectoId/observaciones', auth, isInstructor, crearObservacion);

router.get('/resumen', auth, isInstructor, getResumenInstructor);

export default router;

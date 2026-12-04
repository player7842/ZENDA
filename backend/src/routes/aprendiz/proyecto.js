import express from 'express';
import auth from '../../middleware/auth.js';
import isAprendiz from '../../middleware/isAprendiz.js';
import {
  crearProyecto,
  unirseAProyecto,
  getMiProyecto,
  crearCarpeta,
  subirEvidencia,
  modificarEvidencia,
  retirarPendientesCarpeta,
  getCarpetasDeFaseAprendiz,
  getObservacionesDeMiProyecto,
  cambiarMiFicha,
  getResumenAprendiz,
  getFichaActual,
  actualizarCupoProyecto,
} from '../../controllers/aprendizController/proyectoController.js';

// Controlador de tareas de proyecto
import {
  crearTarea,
  getTareasDeMiProyecto,
  cambiarEstadoTarea,
  getProgresoTareas,
} from '../../controllers/aprendizController/tareaController.js';

import {
  subirArchivo,
  descargarArchivo,
} from '../../controllers/aprendizController/archivosController.js';

const router = express.Router();
router.post(
  '/carpetas/:carpetaId/archivo',
  auth,
  isAprendiz,
  express.raw({ type: 'application/octet-stream', limit: '10mb', inflate: false }),
  subirArchivo,
);
router.get('/evidencias/:id/archivo', auth, descargarArchivo);

router.post('/', auth, isAprendiz, crearProyecto);
router.post('/unirse', auth, isAprendiz, unirseAProyecto);
router.get('/mio', auth, isAprendiz, getMiProyecto);
router.put('/mio/cupo', auth, isAprendiz, actualizarCupoProyecto);
router.get('/observaciones', auth, isAprendiz, getObservacionesDeMiProyecto);
router.get('/fases/:faseId/carpetas', auth, isAprendiz, getCarpetasDeFaseAprendiz);
router.post('/fases/:faseId/carpetas', auth, isAprendiz, crearCarpeta);
router.post('/carpetas/:carpetaId/evidencias', auth, isAprendiz, subirEvidencia);
router.get('/mi-ficha', auth, isAprendiz, getFichaActual);
router.put('/mi-ficha', auth, isAprendiz, cambiarMiFicha);

// Gestión interna de tareas de proyecto
router.post('/tareas', auth, isAprendiz, crearTarea);
router.get('/tareas', auth, isAprendiz, getTareasDeMiProyecto);
router.get('/tareas/progreso', auth, isAprendiz, getProgresoTareas);
router.put('/tareas/:id/estado', auth, isAprendiz, cambiarEstadoTarea);

router.get('/resumen', auth, isAprendiz, getResumenAprendiz);

router.post('/evidencias/:id/versiones', auth, isAprendiz, modificarEvidencia);
router.delete('/carpetas/:id/pendientes', auth, isAprendiz, retirarPendientesCarpeta);
router.delete('/evidencias/:id/versiones/:numero', auth, isAprendiz, modificarEvidencia);
router.delete('/evidencias/:id', auth, isAprendiz, modificarEvidencia);
export default router;

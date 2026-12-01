// [OMAR][OMA-09] Pruebas nuevas de permisos de evaluacion (OMA-09): un instructor sin la ficha y una asignacion cerrada reciben 403 al evaluar evidencia y al aprobar carpeta.
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import pool from '../src/config/db.js';
import env from '../src/config/env.js';

let dbDisponible = false;
try {
  const { rows } = await pool.query(
    `SELECT to_regclass('public.evaluaciones') IS NOT NULL AS evaluaciones,
            (SELECT count(*)::int FROM usuarios WHERE correo = 'felipe@zenda.com') AS instructor`,
  );
  dbDisponible = rows[0].evaluaciones && rows[0].instructor === 1;
} catch {
  dbDisponible = false;
}

if (!dbDisponible && process.env.REQUIRE_DB === '1') {
  throw new Error('REQUIRE_DB=1 pero PostgreSQL no está disponible para las pruebas de permisos.');
}

// [OMAR][OMA-09] Cliente Supertest reutilizado para no abrir un servidor real.
const api = request(app);
const authHeaders = {
  Origin: env.frontendUrl,
  'X-Zenda-CSRF': '1',
};

const sufijo = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
let admin;
let rosa;
let instructorCerrado;
let instructorCerradoId;
let evidenciaId;
let carpetaId;

// [OMAR][OMA-09] Inicia sesion con la clave del seed; el admin usa Admin123! y el resto Prueba123!.
async function login(correo, password) {
  const respuesta = await api.post('/api/auth/login').set(authHeaders).send({ correo, password });
  expect(respuesta.status).toBe(200);
  return respuesta.body;
}

// [OMAR][OMA-09] Cuenta las evaluaciones de un instructor para comprobar que un 403 no inserto historial.
async function contarEvaluaciones(instructorId) {
  const { rows } = await pool.query(
    'SELECT count(*)::int AS total FROM evaluaciones WHERE instructor_id = $1',
    [instructorId],
  );
  return rows[0].total;
}

describe.skipIf(!dbDisponible)(
  'Permisos de evaluacion entre fichas y asignaciones cerradas (OMA-09)',
  () => {
    // [OMAR][OMA-09] Toma una evidencia real de la ficha 2724285 y prepara un instructor temporal cuya asignacion se cierra.
    beforeAll(async () => {
      admin = await login('admin@zenda.com', 'Admin123!');
      rosa = await login('rosa@zenda.com', 'Prueba123!');

      const { rows } = await pool.query(
        `SELECT e.evidencia_id, c.carpeta_id
         FROM evidencias e
         JOIN carpetas c ON c.carpeta_id = e.carpeta_id
         JOIN fases f ON f.fase_id = c.fase_id
         JOIN proyectos p ON p.proyecto_id = f.proyecto_id
         JOIN grupos g ON g.grupo_id = p.grupo_id
         JOIN fichas fi ON fi.ficha_id = g.ficha_id
         WHERE fi.numero_ficha = $1
         ORDER BY e.evidencia_id
         LIMIT 1`,
        [2724285],
      );
      evidenciaId = rows[0].evidencia_id;
      carpetaId = rows[0].carpeta_id;

      const correo = `permisos${sufijo}@zenda.com`;
      const creado = await api
        .post('/api/users')
        .set('Authorization', `Bearer ${admin.token}`)
        .send({
          nombre: 'Instructor',
          apellido: 'Temporal',
          correo,
          tipo_documento: 'CC',
          numero_documento: String(220000000 + Math.floor(Math.random() * 99999999)),
          rol: 'INSTRUCTOR',
          fichas: [2724285],
          userPassword: 'Prueba123!',
          password: 'Admin123!',
        });
      expect(creado.status).toBe(201);
      instructorCerradoId = creado.body.user.usuario_id;
      instructorCerrado = await login(correo, 'Prueba123!');

      const cerrado = await api
        .put(`/api/users/${instructorCerradoId}/fichas`)
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ fichas: [], password: 'Admin123!' });
      expect(cerrado.status).toBe(200);
    });

    // [OMAR][OMA-09] Borra solo el instructor temporal, sus sesiones y su historial de asignacion; no toca a Felipe ni a Rosa.
    afterAll(async () => {
      if (instructorCerradoId) {
        await pool.query('DELETE FROM sesiones_refresh WHERE usuario_id = $1', [
          instructorCerradoId,
        ]);
        await pool.query('DELETE FROM evaluaciones WHERE instructor_id = $1', [
          instructorCerradoId,
        ]);
        await pool.query('DELETE FROM instructor_ficha WHERE instructor_id = $1', [
          instructorCerradoId,
        ]);
        await pool.query('DELETE FROM usuarios WHERE usuario_id = $1', [instructorCerradoId]);
      }
      await pool.end();
    });

    // [OMAR][OMA-09] Rosa tiene otras fichas del seed: evaluar una evidencia de 2724285 debe dar 403 y no insertar evaluacion.
    it('instructor sin la ficha no puede evaluar una evidencia', async () => {
      const antes = await contarEvaluaciones(rosa.user.usuario_id);
      const respuesta = await api
        .post(`/api/instructor/evidencias/${evidenciaId}/evaluar`)
        .set('Authorization', `Bearer ${rosa.token}`)
        .send({ resultado: 'APROBADO' });
      expect(respuesta.status).toBe(403);
      expect(respuesta.body.message).toBe('Esta evidencia no está a tu cargo');
      expect(await contarEvaluaciones(rosa.user.usuario_id)).toBe(antes);
    });

    // [OMAR][OMA-09] La misma restriccion aplica a la aprobacion en bloque de una carpeta de otra ficha.
    it('instructor sin la ficha no puede aprobar una carpeta', async () => {
      const antes = await contarEvaluaciones(rosa.user.usuario_id);
      const respuesta = await api
        .post(`/api/instructor/carpetas/${carpetaId}/aprobar`)
        .set('Authorization', `Bearer ${rosa.token}`)
        .send({});
      expect(respuesta.status).toBe(403);
      expect(respuesta.body.message).toBe('Esta carpeta no está a tu cargo');
      expect(await contarEvaluaciones(rosa.user.usuario_id)).toBe(antes);
    });

    // [OMAR][OMA-09] La asignacion del instructor temporal fue cerrada con fecha_fin: evaluar debe dar 403 aunque antes estuvo a cargo.
    it('asignacion cerrada no puede evaluar una evidencia', async () => {
      const antes = await contarEvaluaciones(instructorCerradoId);
      const respuesta = await api
        .post(`/api/instructor/evidencias/${evidenciaId}/evaluar`)
        .set('Authorization', `Bearer ${instructorCerrado.token}`)
        .send({ resultado: 'APROBADO' });
      expect(respuesta.status).toBe(403);
      expect(respuesta.body.message).toBe('Esta evidencia no está a tu cargo');
      expect(await contarEvaluaciones(instructorCerradoId)).toBe(antes);
    });

    // [OMAR][OMA-09] La asignacion cerrada tampoco permite aprobar la carpeta en bloque.
    it('asignacion cerrada no puede aprobar una carpeta', async () => {
      const antes = await contarEvaluaciones(instructorCerradoId);
      const respuesta = await api
        .post(`/api/instructor/carpetas/${carpetaId}/aprobar`)
        .set('Authorization', `Bearer ${instructorCerrado.token}`)
        .send({});
      expect(respuesta.status).toBe(403);
      expect(respuesta.body.message).toBe('Esta carpeta no está a tu cargo');
      expect(await contarEvaluaciones(instructorCerradoId)).toBe(antes);
    });
  },
);

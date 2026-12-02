// [OMAR][OMA-09] Pruebas nuevas del flujo de tareas (OMA-04): transiciones, roles de lider y responsable, pertenencia activa y progreso; usan el seed y limpian lo creado.
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import pool from '../src/config/db.js';
import env from '../src/config/env.js';

let dbDisponible = false;
try {
  const { rows } = await pool.query(
    `SELECT to_regclass('public.tareas') IS NOT NULL AS tareas,
            (SELECT count(*)::int FROM usuarios WHERE correo = 'carlos@zenda.com') AS lider`,
  );
  dbDisponible = rows[0].tareas && rows[0].lider === 1;
} catch {
  dbDisponible = false;
}

if (!dbDisponible && process.env.REQUIRE_DB === '1') {
  throw new Error('REQUIRE_DB=1 pero PostgreSQL no está disponible para las pruebas de tareas.');
}

// [OMAR][OMA-09] Cliente Supertest reutilizado para no abrir un servidor real.
const api = request(app);
const authHeaders = {
  Origin: env.frontendUrl,
  'X-Zenda-CSRF': '1',
};

const tareasCreadas = [];
const estadosOriginales = new Map();
let grupoId;
let lider;
let juan;
let marta;
let ajeno;
let ids;

// [OMAR][OMA-09] Inicia sesion con los aprendices del seed; Prueba123! es la clave comun del seed.
async function login(correo) {
  const respuesta = await api
    .post('/api/auth/login')
    .set(authHeaders)
    .send({ correo, password: 'Prueba123!' });
  expect(respuesta.status).toBe(200);
  return respuesta.body;
}

// [OMAR][OMA-09] Crea una tarea como el lider del proyecto PRY-2724285-01 y guarda su id para limpiarla despues.
async function crearTarea(responsableId, titulo) {
  const respuesta = await api
    .post('/api/aprendiz/proyectos/tareas')
    .set('Authorization', `Bearer ${lider.token}`)
    .send({ titulo, responsable_id: responsableId });
  expect(respuesta.status).toBe(201);
  tareasCreadas.push(respuesta.body.tarea_id);
  return respuesta.body.tarea_id;
}

// [OMAR][OMA-09] Mueve una tarea con el token indicado y devuelve la respuesta para comprobar codigo y mensaje.
function moverTarea(tareaId, estado, token) {
  return api
    .put(`/api/aprendiz/proyectos/tareas/${tareaId}/estado`)
    .set('Authorization', `Bearer ${token}`)
    .send({ estado });
}

// [OMAR][OMA-09] Desactiva temporalmente un integrante y conserva su estado original para restaurarlo.
async function desactivarIntegrante(usuarioId) {
  const { rows } = await pool.query(
    `SELECT estado_integrante FROM integrantes_grupo WHERE grupo_id = $1 AND usuario_id = $2`,
    [grupoId, usuarioId],
  );
  estadosOriginales.set(usuarioId, rows[0].estado_integrante);
  await pool.query(
    `UPDATE integrantes_grupo SET estado_integrante = 'Inactivo'
     WHERE grupo_id = $1 AND usuario_id = $2`,
    [grupoId, usuarioId],
  );
}

// [OMAR][OMA-09] Restaura el estado de los integrantes que pudo cambiar una prueba.
async function restaurarIntegrantes() {
  for (const [usuarioId, estado] of estadosOriginales) {
    await pool.query(
      `UPDATE integrantes_grupo SET estado_integrante = $1 WHERE grupo_id = $2 AND usuario_id = $3`,
      [estado, grupoId, usuarioId],
    );
  }
  estadosOriginales.clear();
}

describe.skipIf(!dbDisponible)(
  'Tareas: autorizacion, transiciones y progreso (OMA-04/OMA-09)',
  () => {
    // [OMAR][OMA-09] Obtiene los ids del seed y los tokens de carlos (lider), juan, marta y laura (ajena a la ficha).
    beforeAll(async () => {
      const usuarios = await pool.query(
        `SELECT usuario_id, correo FROM usuarios WHERE correo = ANY($1::text[])`,
        [['carlos@zenda.com', 'juan@zenda.com', 'marta@zenda.com', 'laura@zenda.com']],
      );
      ids = Object.fromEntries(usuarios.rows.map((fila) => [fila.correo, fila.usuario_id]));

      const proyecto = await pool.query(
        `SELECT p.grupo_id
         FROM proyectos p
         JOIN grupos g ON g.grupo_id = p.grupo_id
         WHERE g.codigo_grupo = $1`,
        ['PRY-2724285-01'],
      );
      grupoId = proyecto.rows[0].grupo_id;

      [lider, juan, marta, ajeno] = await Promise.all([
        login('carlos@zenda.com'),
        login('juan@zenda.com'),
        login('marta@zenda.com'),
        login('laura@zenda.com'),
      ]);
    });

    // [OMAR][OMA-09] Borra solo las tareas creadas aqui, restaura integrantes y cierra el pool para no dejar datos de prueba.
    afterAll(async () => {
      if (tareasCreadas.length > 0) {
        await pool.query('DELETE FROM tareas WHERE tarea_id = ANY($1::int[])', [tareasCreadas]);
      }
      await restaurarIntegrantes();
      await pool.end();
    });

    // [OMAR][OMA-09] Valida transiciones permitidas y rechaza el salto a Confirmada y el reintento desde Confirmada.
    it('acepta transiciones validas y rechaza las invalidas', async () => {
      const tareaId = await crearTarea(ids['juan@zenda.com'], 'Transiciones OMA-04');

      const salto = await moverTarea(tareaId, 'Confirmada', lider.token);
      expect(salto.status).toBe(400);
      expect(salto.body.message).toBe('No se puede pasar de "Pendiente" a "Confirmada"');

      expect((await moverTarea(tareaId, 'En proceso', juan.token)).status).toBe(200);
      expect((await moverTarea(tareaId, 'Finalizada', juan.token)).status).toBe(200);
      expect((await moverTarea(tareaId, 'Confirmada', lider.token)).status).toBe(200);

      const reintento = await moverTarea(tareaId, 'En proceso', juan.token);
      expect(reintento.status).toBe(400);
      expect(reintento.body.message).toBe('No se puede pasar de "Confirmada" a "En proceso"');
    });

    // [OMAR][OMA-09] Comprueba que confirmar o marcar incompleta una tarea Finalizada solo lo puede hacer el lider.
    it('solo el lider confirma o marca incompleta', async () => {
      const tareaId = await crearTarea(ids['juan@zenda.com'], 'Cierre por lider OMA-04');
      expect((await moverTarea(tareaId, 'En proceso', juan.token)).status).toBe(200);
      expect((await moverTarea(tareaId, 'Finalizada', juan.token)).status).toBe(200);

      const sinPermiso = await moverTarea(tareaId, 'Confirmada', juan.token);
      expect(sinPermiso.status).toBe(403);
      expect(sinPermiso.body.message).toBe(
        'Solo el líder del grupo puede confirmar o rechazar esta tarea',
      );

      const incompleta = await moverTarea(tareaId, 'Incompleta', lider.token);
      expect(incompleta.status).toBe(200);
      expect(incompleta.body.estado).toBe('Incompleta');

      const reintento = await moverTarea(tareaId, 'En proceso', juan.token);
      expect(reintento.status).toBe(200);
      expect(reintento.body.estado).toBe('En proceso');
    });

    // [OMAR][OMA-09] Comprueba que avanzar Pendiente -> En proceso solo lo hace el responsable asignado.
    it('solo el responsable avanza la tarea', async () => {
      const tareaId = await crearTarea(ids['juan@zenda.com'], 'Avance responsable OMA-04');

      const porLider = await moverTarea(tareaId, 'En proceso', lider.token);
      expect(porLider.status).toBe(403);
      expect(porLider.body.message).toBe('Solo el responsable puede mover esta tarea');

      const porOtro = await moverTarea(tareaId, 'En proceso', marta.token);
      expect(porOtro.status).toBe(403);
      expect(porOtro.body.message).toBe('No tienes relación con esta tarea');

      const porResponsable = await moverTarea(tareaId, 'En proceso', juan.token);
      expect(porResponsable.status).toBe(200);
    });

    // [OMAR][OMA-09] Laura pertenece a otra ficha: no es lider ni responsable y debe recibir 403.
    it('un no integrante recibe 403', async () => {
      const tareaId = await crearTarea(ids['juan@zenda.com'], 'Sin relacion OMA-04');
      const respuesta = await moverTarea(tareaId, 'En proceso', ajeno.token);
      expect(respuesta.status).toBe(403);
      expect(respuesta.body.message).toBe('No tienes relación con esta tarea');
    });

    // [OMAR][OMA-09] Con juan inactivo en integrantes_grupo, su token sigue siendo valido pero debe recibir 403 por la nueva validacion.
    it('un integrante inactivo recibe 403', async () => {
      const tareaId = await crearTarea(ids['juan@zenda.com'], 'Inactivo OMA-04');
      await desactivarIntegrante(ids['juan@zenda.com']);

      try {
        const respuesta = await moverTarea(tareaId, 'En proceso', juan.token);
        expect(respuesta.status).toBe(403);
        expect(respuesta.body.message).toBe('No tienes relación con esta tarea');
      } finally {
        await restaurarIntegrantes();
      }
    });

    // [OMAR][OMA-09] Con carlos inactivo, el lider tampoco puede confirmar: la validacion de pertenencia activa aplica a quien actua.
    it('un lider inactivo recibe 403', async () => {
      const tareaId = await crearTarea(ids['juan@zenda.com'], 'Lider inactivo OMA-04');
      await moverTarea(tareaId, 'En proceso', juan.token);
      await moverTarea(tareaId, 'Finalizada', juan.token);
      await desactivarIntegrante(ids['carlos@zenda.com']);

      try {
        const respuesta = await moverTarea(tareaId, 'Confirmada', lider.token);
        expect(respuesta.status).toBe(403);
        expect(respuesta.body.message).toBe('No tienes relación con esta tarea');
      } finally {
        await restaurarIntegrantes();
      }
    });

    // [OMAR][OMA-09] Compara el progreso antes y despues de confirmar una de dos tareas nuevas: solo la confirmada suma.
    it('serializa dos confirmaciones de la misma tarea', async () => {
      const tareaId = await crearTarea(ids['juan@zenda.com'], 'Confirmación concurrente');
      expect((await moverTarea(tareaId, 'En proceso', juan.token)).status).toBe(200);
      expect((await moverTarea(tareaId, 'Finalizada', juan.token)).status).toBe(200);
      const confirmar = () => moverTarea(tareaId, 'Confirmada', lider.token);
      const respuestas = await Promise.all([confirmar(), confirmar()]);
      expect(respuestas.map((respuesta) => respuesta.status).sort()).toEqual([200, 400]);
    });

    it('el porcentaje cuenta solo las confirmadas', async () => {
      const base = await api
        .get('/api/aprendiz/proyectos/tareas/progreso')
        .set('Authorization', `Bearer ${juan.token}`);
      expect(base.status).toBe(200);

      const tareaUno = await crearTarea(ids['juan@zenda.com'], 'Confirmada OMA-04');
      const tareaDos = await crearTarea(ids['juan@zenda.com'], 'Sin confirmar OMA-04');
      await moverTarea(tareaUno, 'En proceso', juan.token);
      await moverTarea(tareaUno, 'Finalizada', juan.token);
      await moverTarea(tareaUno, 'Confirmada', lider.token);

      await moverTarea(tareaDos, 'En proceso', juan.token);
      await moverTarea(tareaDos, 'Finalizada', juan.token);

      const final = await api
        .get('/api/aprendiz/proyectos/tareas/progreso')
        .set('Authorization', `Bearer ${juan.token}`);
      expect(final.status).toBe(200);

      const totalEsperado = base.body.total + 2;
      const confirmadasEsperadas = base.body.confirmadas + 1;
      expect(final.body.total).toBe(totalEsperado);
      expect(final.body.confirmadas).toBe(confirmadasEsperadas);
      expect(final.body.porcentaje).toBe(Math.round((confirmadasEsperadas / totalEsperado) * 100));
    });
  },
);

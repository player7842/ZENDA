import crypto from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import pool from '../src/config/db.js';
import env from '../src/config/env.js';

let dbDisponible = false;
try {
  const { rows } = await pool.query(
    `SELECT to_regclass('public.usuarios') IS NOT NULL AS usuarios,
            (SELECT count(*)::int FROM usuarios) AS total`,
  );
  dbDisponible = rows[0].usuarios && rows[0].total > 0;
} catch {
  dbDisponible = false;
}

if (!dbDisponible && process.env.REQUIRE_DB === '1') {
  throw new Error('REQUIRE_DB=1 pero PostgreSQL no está disponible.');
}

const api = request(app);
const authHeaders = {
  Origin: env.frontendUrl,
  'X-Zenda-CSRF': '1',
};
const sufijo = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
let contador = 0;

async function login(correo, password) {
  const respuesta = await api.post('/api/auth/login').set(authHeaders).send({ correo, password });
  expect(respuesta.status).toBe(200);
  return respuesta.body;
}

async function registrarAprendiz() {
  contador += 1;
  const correo = `seguridad${sufijo}${contador}@soy.sena.edu.co`;
  const registro = await api.post('/api/auth/register').send({
    nombre: 'Seguridad',
    apellido: `Prueba ${contador}`,
    correo,
    tipo_documento: 'CC',
    numero_documento: String(2100000000 + contador),
    password: 'Prueba123!',
    numero_ficha: '2724285',
    acepta_terminos: true,
    acepta_privacidad: true,
    acepta_cookies: true,
    acepta_tratamiento_datos: true,
  });
  expect(registro.status).toBe(201);
  await pool.query('UPDATE usuarios SET correo_verificado = true WHERE correo = $1', [correo]);
  return login(correo, 'Prueba123!');
}

describe.skipIf(!dbDisponible)('seguridad e integridad administrativa', () => {
  let admin;
  let instructor;
  let lider;
  let integrante;
  let grupoId;
  let fichaId;

  beforeAll(async () => {
    admin = await login(
      process.env.ADMIN_EMAIL || 'admin@zenda.com',
      process.env.ADMIN_PASSWORD || 'Admin123!',
    );
    instructor = await login('felipe@zenda.com', 'Prueba123!');
    lider = await registrarAprendiz();
    integrante = await registrarAprendiz();

    const creacion = await api
      .post('/api/aprendiz/proyectos')
      .set('Authorization', `Bearer ${lider.token}`)
      .send({
        nombre_grupo: `Grupo seguridad ${sufijo}`,
        nombre_proyecto: `Proyecto seguridad ${sufijo}`,
        descripcion: 'Proyecto para validar integridad administrativa.',
        problema: 'Validar protecciones de borrado.',
        objetivo: 'Conservar el historial asociado.',
        alcance: 'Prueba de integración aislada.',
        tecnologias: 'Node.js',
        fecha_inicio: '2026-01-10',
        fecha_fin_estimada: '2026-06-10',
        cupo_maximo: 2,
      });
    expect(creacion.status).toBe(201);
    grupoId = creacion.body.grupo_id;

    const union = await api
      .post('/api/aprendiz/proyectos/unirse')
      .set('Authorization', `Bearer ${integrante.token}`)
      .send({ codigo_grupo: creacion.body.codigo_grupo });
    expect(union.status).toBe(200);

    const ficha = await pool.query('SELECT ficha_id FROM grupos WHERE grupo_id = $1', [grupoId]);
    fichaId = ficha.rows[0].ficha_id;
  });

  afterAll(async () => {
    await pool.end();
  });

  it('rechaza accesos de roles no autorizados', async () => {
    const aprendizAdmin = await api.get('/api/users').set('Authorization', `Bearer ${lider.token}`);
    expect(aprendizAdmin.status).toBe(403);

    const instructorProyecto = await api
      .post('/api/aprendiz/proyectos')
      .set('Authorization', `Bearer ${instructor.token}`)
      .send({});
    expect(instructorProyecto.status).toBe(403);

    const adminProyecto = await api
      .post('/api/aprendiz/proyectos/tareas')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({});
    expect(adminProyecto.status).toBe(403);
  });

  it('mantiene respuesta uniforme al solicitar recuperación', async () => {
    const existente = await api
      .post('/api/auth/forgot-password')
      .send({ correo: admin.user.correo });
    const inexistente = await api
      .post('/api/auth/forgot-password')
      .send({ correo: `ausente${crypto.randomBytes(4).toString('hex')}@soy.sena.edu.co` });

    expect(existente.status).toBe(200);
    expect(inexistente.status).toBe(200);
    expect(existente.body).toEqual(inexistente.body);
  });

  it('protege un líder y su ficha contra eliminación destructiva', async () => {
    const usuario = await api
      .delete(`/api/users/${lider.user.usuario_id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ password: process.env.ADMIN_PASSWORD || 'Admin123!' });
    expect(usuario.status).toBe(409);
    expect(usuario.body.codigo).toBe('USUARIO_CON_HISTORIAL');
    expect(Number(usuario.body.dependencias.liderazgos)).toBeGreaterThan(0);

    const ficha = await api
      .delete(`/api/fichas/${fichaId}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ password: process.env.ADMIN_PASSWORD || 'Admin123!' });
    expect(ficha.status).toBe(409);
    expect(ficha.body.codigo).toBe('FICHA_CON_HISTORIAL');
    expect(Number(ficha.body.dependencias.proyectos)).toBeGreaterThan(0);
  });

  it('protege la ficha y el rol mientras el aprendiz lidera un proyecto activo', async () => {
    const clave = { password: process.env.ADMIN_PASSWORD || 'Admin123!' };
    const autorizacion = 'Bearer ' + admin.token;
    const id = lider.user.usuario_id;
    const cambio = await api
      .put('/api/users/' + id + '/rol')
      .set('Authorization', autorizacion)
      .send({ ...clave, rol: 'INSTRUCTOR' });
    expect(cambio.status).toBe(409);
    const baja = await api
      .put('/api/users/' + id)
      .set('Authorization', autorizacion)
      .send({ ...clave, rol: 'APRENDIZ', estado: 'Inactivo' });
    expect(baja.status).toBe(409);
    const ficha = await api
      .delete('/api/fichas/' + fichaId + '/aprendiz/' + id)
      .set('Authorization', autorizacion)
      .send(clave);
    expect(ficha.status).toBe(409);
  });

  it('permite rechazar y cancelar, y cede solo al aceptar el destinatario activo', async () => {
    const ruta = '/api/grupos/' + grupoId + '/cesiones';
    const ajeno = await registrarAprendiz();
    const proponer = (destinatario = integrante.user.usuario_id) =>
      api
        .post(ruta)
        .set('Authorization', 'Bearer ' + lider.token)
        .send({ destinatario_id: destinatario });
    const responder = (id, token, accion) =>
      api
        .patch(ruta + '/' + id)
        .set('Authorization', 'Bearer ' + token)
        .send({ accion });
    const miProyecto = (token) =>
      api.get('/api/aprendiz/proyectos/mio').set('Authorization', 'Bearer ' + token);

    expect((await proponer(ajeno.user.usuario_id)).status).toBe(409);
    const propuestas = await Promise.all([proponer(), proponer()]);
    expect(propuestas.map((r) => r.status).sort()).toEqual([201, 409]);
    const id = propuestas.find((r) => r.status === 201).body.cesion_id;
    const espera = await miProyecto(integrante.token);
    expect(espera.body.cesion.cesion_id).toBe(id);
    expect(espera.body.grupo.lider_id).toBe(lider.user.usuario_id);
    expect((await responder(id, ajeno.token, 'aceptar')).status).toBe(403);
    expect((await responder(id, integrante.token, 'rechazar')).body.estado).toBe('rechazada');

    const creada = await proponer();
    expect(creada.status).toBe(201);
    const siguienteId = creada.body.cesion_id;
    await pool.query(
      "UPDATE integrantes_grupo SET estado_integrante='Inactivo' WHERE grupo_id=$1 AND usuario_id=$2",
      [grupoId, integrante.user.usuario_id],
    );
    try {
      expect((await responder(siguienteId, integrante.token, 'aceptar')).status).toBe(409);
      expect((await responder(siguienteId, lider.token, 'cancelar')).body.estado).toBe('cancelada');
    } finally {
      await pool.query(
        "UPDATE integrantes_grupo SET estado_integrante='Activo' WHERE grupo_id=$1 AND usuario_id=$2",
        [grupoId, integrante.user.usuario_id],
      );
    }

    const tarea = await api
      .post('/api/aprendiz/proyectos/tareas')
      .set('Authorization', 'Bearer ' + lider.token)
      .send({
        titulo: 'Confirmación durante el relevo',
        responsable_id: integrante.user.usuario_id,
      });
    expect(tarea.status).toBe(201);
    const mover = (estado, token) =>
      api
        .put('/api/aprendiz/proyectos/tareas/' + tarea.body.tarea_id + '/estado')
        .set('Authorization', 'Bearer ' + token)
        .send({ estado });
    expect((await mover('En proceso', integrante.token)).status).toBe(200);
    expect((await mover('Finalizada', integrante.token)).status).toBe(200);

    const definitiva = await proponer();
    expect(definitiva.status).toBe(201);
    const aceptar = () => responder(definitiva.body.cesion_id, integrante.token, 'aceptar');
    const [primera, segunda, confirmacion] = await Promise.all([
      aceptar(),
      aceptar(),
      mover('Confirmada', lider.token),
    ]);
    expect([primera.status, segunda.status].sort()).toEqual([200, 409]);
    expect([200, 403]).toContain(confirmacion.status);
    if (confirmacion.status === 403) {
      expect((await mover('Confirmada', integrante.token)).status).toBe(200);
    }
    const estado = await pool.query('SELECT estado FROM tareas WHERE tarea_id = $1', [
      tarea.body.tarea_id,
    ]);
    expect(estado.rows[0].estado).toBe('Confirmada');
    const confirmado = await miProyecto(integrante.token);
    expect(confirmado.body.grupo.lider_id).toBe(integrante.user.usuario_id);
    expect(confirmado.body.proyecto.proyecto_id).toBe(espera.body.proyecto.proyecto_id);
    expect(confirmado.body.integrantes).toHaveLength(2);
    expect(confirmado.body.cesion).toBeNull();
  });

  it('retira la asignación administrativa directa', async () => {
    const res = await api
      .put('/api/grupos/' + grupoId + '/lider')
      .set('Authorization', 'Bearer ' + admin.token)
      .send({ nuevo_lider_id: integrante.user.usuario_id });
    expect(res.status).toBe(404);
  });
});

import { randomUUID } from 'node:crypto';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import app from '../src/app.js';
import pool from '../src/config/db.js';
import env from '../src/config/env.js';

const dbDisponible = await pool
  .query("SELECT to_regclass('evidencia_versiones') AS versiones")
  .then(({ rows }) => Boolean(rows[0].versiones))
  .catch(() => false);
if (!dbDisponible && process.env.REQUIRE_DB === '1') {
  throw new Error('REQUIRE_DB=1 pero el esquema de evidencias no está disponible');
}

const api = request(app);
const base = '/api/aprendiz/proyectos';
const pdf = (marca) =>
  Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%' + marca + '\n%%EOF\n');
const auth = (token) => 'Bearer ' + token;

async function login(correo) {
  const r = await api
    .post('/api/auth/login')
    .set({ Origin: env.frontendUrl, 'X-Zenda-CSRF': '1' })
    .send({ correo, password: 'Prueba123!' });
  expect(r.status).toBe(200);
  return r.body.token;
}

function cuerpoBinario(res, terminar) {
  const chunks = [];
  res.on('data', (chunk) => chunks.push(chunk));
  res.on('end', () => terminar(null, Buffer.concat(chunks)));
  res.on('error', terminar);
}

describe.skipIf(!dbDisponible)('E3 · evidencia binaria e historial por versión', () => {
  let raiz;
  let carpeta;
  let fase;
  let autor;
  let instructor;
  let ajeno;
  const nombre = 'E3-' + randomUUID();

  beforeAll(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'zenda-evidencias-'));
    vi.stubEnv('EVIDENCE_STORAGE_DRIVER', 'filesystem');
    vi.stubEnv('EVIDENCE_STORAGE_DIR', raiz);
    const sesiones = await Promise.all([
      login('marta@zenda.com'),
      login('felipe@zenda.com'),
      login('laura@zenda.com'),
    ]);
    [autor, instructor, ajeno] = sesiones;
    const {
      rows: [proyecto],
    } = await pool.query(
      `SELECT f.fase_id FROM fases f
        JOIN proyectos p USING(proyecto_id) JOIN grupos g USING(grupo_id)
        WHERE g.codigo_grupo='PRY-2724285-01' AND f.numero_fase=1`,
    );
    fase = proyecto.fase_id;
    const creada = await api
      .post(base + '/fases/' + fase + '/carpetas')
      .set('Authorization', auth(autor))
      .send({ nombre_carpeta: nombre });
    expect(creada.status).toBe(201);
    carpeta = creada.body.carpeta_id;
  });

  afterAll(async () => {
    if (carpeta) {
      await pool.query(
        'DELETE FROM evaluaciones WHERE evidencia_id IN (SELECT evidencia_id FROM evidencias WHERE carpeta_id=$1)',
        [carpeta],
      );
      await pool.query(
        'DELETE FROM evidencia_versiones WHERE evidencia_id IN (SELECT evidencia_id FROM evidencias WHERE carpeta_id=$1)',
        [carpeta],
      );
      await pool.query('DELETE FROM evidencias WHERE carpeta_id=$1', [carpeta]);
      await pool.query('DELETE FROM carpetas WHERE carpeta_id=$1', [carpeta]);
      await pool.query('SELECT zenda_recalcular_fase($1)', [fase]);
    }
    if (raiz) await rm(raiz, { recursive: true, force: true });
    vi.unstubAllEnvs();
    await pool.end();
  });

  it('conserva los bytes y evaluaciones de las versiones, y retira de las vistas vigentes', async () => {
    const ruta = base + '/carpetas/' + carpeta + '/archivo';
    const subir = (bytes, token, extra = {}) =>
      api
        .post(ruta)
        .query({ nombre, archivo: 'acta.pdf', ...extra })
        .set('Authorization', auth(token))
        .type('application/octet-stream')
        .send(bytes);
    expect((await subir(Buffer.from('texto'), autor)).status).toBe(400);
    expect((await subir(pdf('1'), ajeno)).status).toBe(403);
    const entrega = await subir(pdf('1'), autor);
    expect(entrega.status).toBe(201);
    const id = entrega.body.evidencia_id;
    const evidencia = base + '/evidencias/' + id;
    const descargar = (token, version) => {
      const r = api.get(evidencia + '/archivo').set('Authorization', auth(token));
      if (version) r.query({ version });
      return r.buffer(true).parse(cuerpoBinario);
    };
    const evaluar = (version, resultado) =>
      api
        .post('/api/instructor/evidencias/' + id + '/evaluar')
        .set('Authorization', auth(instructor))
        .send({ version_actual: version, resultado });
    expect((await descargar(ajeno)).status).toBe(404);
    expect((await descargar(instructor)).body).toEqual(pdf('1'));
    expect((await evaluar(1, 'REPROBADO')).status).toBe(200);
    const reemplazar = () => subir(pdf('2'), autor, { evidencia: id, version: 1 });
    const par = await Promise.all([reemplazar(), reemplazar()]);
    expect(par.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await readdir(join(raiz, 'evidencias'))).toHaveLength(2);
    expect((await descargar(instructor, 1)).body).toEqual(pdf('1'));
    expect((await descargar(autor)).body).toEqual(pdf('2'));
    expect((await evaluar(1, 'APROBADO')).status).toBe(409);
    const enlace = await api
      .post(evidencia + '/versiones')
      .set('Authorization', auth(autor))
      .send({ version_actual: 2, ubicacion: 'https://example.org/tercera-entrega' });
    expect(enlace.body.version_actual).toBe(3);
    const retirada = await api
      .delete(evidencia)
      .set('Authorization', auth(autor))
      .send({ version_actual: 3 });
    expect(retirada.status).toBe(200);
    expect(retirada.body.version_actual).toBe(2);
    expect((await descargar(autor, 1)).body).toEqual(pdf('1'));
    expect((await descargar(autor, 3)).status).toBe(404);
    const protegida = await api
      .delete(evidencia + '/versiones/1')
      .set('Authorization', auth(autor))
      .send({ version_actual: 2 });
    expect(protegida.status).toBe(409);
    const cuarta = await api
      .post(evidencia + '/versiones')
      .set('Authorization', auth(autor))
      .send({ version_actual: 2, ubicacion: 'https://example.org/cuarta' });
    expect(cuarta.body.version_actual).toBe(4);
    const otra = await subir(pdf('pendiente'), autor);
    expect(otra.status).toBe(201);
    const masivo = base + '/carpetas/' + carpeta + '/pendientes';
    expect((await api.delete(masivo).set('Authorization', auth(ajeno))).status).toBe(403);
    expect((await api.delete(masivo).set('Authorization', auth(autor))).status).toBe(403);
    const lider = await login('carlos@zenda.com');
    const retiroMasivo = await api.delete(masivo).set('Authorization', auth(lider));
    expect(retiroMasivo.body.retiradas).toBe(1);
    expect((await descargar(autor, 1)).body).toEqual(pdf('1'));
    const { rows } = await pool.query(
      'SELECT numero FROM evidencia_versiones WHERE evidencia_id=$1 ORDER BY numero',
      [id],
    );
    expect(rows.map((r) => r.numero)).toEqual([1, 2, 3, 4]);
    const evaluaciones = await pool.query(
      'SELECT version_numero FROM evaluaciones WHERE evidencia_id=$1',
      [id],
    );
    expect(evaluaciones.rows.map((r) => r.version_numero)).toEqual([1]);
  });
});

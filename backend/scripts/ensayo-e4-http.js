import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import app from '../src/app.js';
import env from '../src/config/env.js';
import pool from '../src/config/db.js';

const [modo, dato] = process.argv.slice(2);
assert.ok(['preparar', 'verificar'].includes(modo) && dato, 'Indica el modo y datos del ensayo');
assert.ok(process.env.DB_NAME?.startsWith('zenda_e4_'), 'Usa una base de ensayo E4');

const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
const api = 'http://127.0.0.1:' + server.address().port;
const proyectos = '/api/aprendiz/proyectos';
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

async function pedir(ruta, status, { token, metodo = 'GET', datos, bytes } = {}) {
  const headers = { Origin: env.frontendUrl };
  if (token) headers.Authorization = 'Bearer ' + token;
  if (datos) headers['Content-Type'] = 'application/json';
  if (bytes) headers['Content-Type'] = 'application/octet-stream';
  if (ruta === '/api/auth/login') headers['X-Zenda-CSRF'] = '1';
  const respuesta = await fetch(api + ruta, {
    method: metodo,
    headers,
    body: bytes ?? (datos && JSON.stringify(datos)),
    signal: AbortSignal.timeout(20000),
  });
  if (respuesta.status !== status) {
    const error = await respuesta.json().catch(() => ({}));
    assert.fail(
      metodo +
        ' ' +
        ruta +
        ': esperado ' +
        status +
        ', recibido ' +
        respuesta.status +
        ' ' +
        (error.message ?? ''),
    );
  }
  return respuesta;
}

async function iniciar(cuenta) {
  const { token } = await (
    await pedir('/api/auth/login', 200, {
      metodo: 'POST',
      datos: { correo: cuenta + '@zenda.com', password: 'Prueba123!' },
    })
  ).json();
  assert.ok(token, 'La cuenta demo debe poder iniciar sesión');
  return token;
}

async function preparar(marca) {
  const token = await iniciar('marta');
  const { fases } = await (await pedir(proyectos + '/mio', 200, { token })).json();
  const { carpeta_id: carpeta } = await (
    await pedir(proyectos + '/fases/' + fases[0].fase_id + '/carpetas', 201, {
      token,
      metodo: 'POST',
      datos: { nombre_carpeta: 'Recuperación QA ' + marca },
    })
  ).json();
  const pdf = (version) =>
    Buffer.from(
      '%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n% E4 ' +
        marca +
        ' v' +
        version +
        '\n%%EOF\n',
    );
  async function subir(version, campos, status) {
    const query = new URLSearchParams({
      nombre: 'Evidencia QA ' + marca,
      archivo: 'acta.pdf',
      ...campos,
    });
    return (
      await pedir(proyectos + '/carpetas/' + carpeta + '/archivo?' + query, status, {
        metodo: 'POST',
        token,
        bytes: pdf(version),
      })
    ).json();
  }
  const primera = await subir(1, {}, 201);
  const segunda = await subir(2, { evidencia: primera.evidencia_id, version: 1 }, 200);
  assert.equal(segunda.version_actual, 2);
  return { id: primera.evidencia_id, hashes: [hash(pdf(1)), hash(pdf(2))] };
}

async function verificar({ id, hashes }) {
  const origen = env.frontendUrl;
  await pedir('/api/health', 200);
  const respuesta = await pedir('/api/fichas/publicas', 200);
  assert.equal(respuesta.headers.get('access-control-allow-origin'), origen);
  const fichas = await respuesta.json();
  const { rows } = await pool.query(
    'SELECT f.numero_ficha FROM fichas f JOIN programas p USING (programa_id) WHERE p.codigo_programa=2338 ORDER BY f.numero_ficha',
  );
  assert.ok(rows.length > 0, 'Se esperan fichas del seed QA');
  assert.deepEqual(
    fichas.map((ficha) => String(ficha.numero_ficha)),
    rows.map((fila) => String(fila.numero_ficha)),
  );

  const [docente, ajeno] = await Promise.all([iniciar('felipe'), iniciar('laura')]);
  const archivo = proyectos + '/evidencias/' + id + '/archivo';
  for (const [indice, esperado] of hashes.entries()) {
    const descarga = await pedir(archivo + '?version=' + (indice + 1), 200, { token: docente });
    assert.equal(hash(Buffer.from(await descarga.arrayBuffer())), esperado);
  }
  await pedir(archivo, 404, { token: ajeno });
  return { fichas: fichas.length, evidencia: id, versionesVerificadas: hashes.length };
}

try {
  const resultado = modo === 'preparar' ? await preparar(dato) : await verificar(JSON.parse(dato));
  console.log(JSON.stringify(resultado));
} finally {
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
}

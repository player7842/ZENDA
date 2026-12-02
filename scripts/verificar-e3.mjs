import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';

const api = 'http://localhost:4001';
const origen = 'http://localhost:8081';
const compose = [
  'compose',
  '-f',
  'docker-compose.yml',
  '-f',
  '../ZENDA_E3_QA.puertos.yml',
  '-p',
  'zenda_e3_qa',
];
const proyectos = '/api/aprendiz/proyectos';
const instructor = '/api/instructor';
const marca = 'QA E3 ' + randomUUID();
const huella = (bytes) => createHash('sha256').update(bytes).digest('hex');

async function llamar(ruta, esperado, { token, metodo = 'GET', json, binario } = {}) {
  const headers = { Origin: origen };
  if (token) headers.Authorization = 'Bearer ' + token;
  if (json) headers['Content-Type'] = 'application/json';
  if (binario) headers['Content-Type'] = 'application/octet-stream';
  if (ruta === '/api/auth/login') headers['X-Zenda-CSRF'] = '1';
  const respuesta = await fetch(api + ruta, {
    method: metodo,
    headers,
    body: json ? JSON.stringify(json) : binario,
    signal: AbortSignal.timeout(20000),
  });
  if (respuesta.status !== esperado) {
    const error = await respuesta.json().catch(() => ({}));
    assert.fail(
      metodo +
        ' ' +
        ruta +
        ': esperado ' +
        esperado +
        ', recibido ' +
        respuesta.status +
        ' ' +
        (error.message ?? ''),
    );
  }
  return respuesta;
}

async function login(cuenta) {
  const respuesta = await llamar('/api/auth/login', 200, {
    metodo: 'POST',
    json: { correo: cuenta + '@zenda.com', password: 'Prueba123!' },
  });
  const { token } = await respuesta.json();
  assert.ok(token);
  return token;
}

function docker(...args) {
  const r = spawnSync('docker', [...compose, ...args], { encoding: 'utf8', timeout: 45000 });
  assert.equal(r.status, 0, r.error?.message ?? r.stderr);
  return r.stdout.trim();
}

async function salud() {
  for (let intento = 0; intento < 20; intento += 1) {
    const respuesta = await fetch(api + '/api/health', { signal: AbortSignal.timeout(1500) }).catch(
      () => null,
    );
    if (respuesta?.ok) return;
    await esperar(1000);
  }
  assert.fail('La API de ensayo no respondió en localhost:4001.');
}

function contarArchivos() {
  return Number(
    docker('exec', '-T', 'backend', 'sh', '-c', 'find /var/lib/zenda/evidencias -type f | wc -l'),
  );
}

const pdf = (numero) =>
  Buffer.from(
    '%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n% ' + marca + ' ' + numero + '\n%%EOF\n',
  );

async function probarArchivos(autor, docente, ajeno, fase) {
  const creada = await llamar(proyectos + '/fases/' + fase + '/carpetas', 201, {
    metodo: 'POST',
    token: autor,
    json: { nombre_carpeta: marca },
  });
  const { carpeta_id: carpeta } = await creada.json();
  const cargar = (binario, estado, token, extra = {}) =>
    llamar(
      proyectos +
        '/carpetas/' +
        carpeta +
        '/archivo?' +
        new URLSearchParams({ nombre: marca, archivo: 'acta.pdf', ...extra }),
      estado,
      { token, metodo: 'POST', binario },
    );
  const antes = contarArchivos();
  await cargar(Buffer.from('texto'), 400, autor);
  await cargar(Buffer.alloc(10 * 1024 * 1024 + 1), 413, autor);
  const primera = await cargar(pdf(1), 201, autor);
  const { evidencia_id: id } = await primera.json();
  const ruta = proyectos + '/evidencias/' + id;
  const descargar = (version, token = autor, status = 200) =>
    llamar(ruta + '/archivo?version=' + version, status, { token });
  const evaluar = (version, status) =>
    llamar(instructor + '/evidencias/' + id + '/evaluar', status, {
      token: docente,
      metodo: 'POST',
      json: { version_actual: version, resultado: 'REPROBADO' },
    });
  await descargar(1, ajeno, 404);
  await descargar(1, docente);
  await evaluar(1, 200);
  // La misma versión optimista solo puede reemplazarse una vez.
  const url = new URLSearchParams({
    nombre: marca,
    archivo: 'acta.pdf',
    evidencia: id,
    version: 1,
  });
  const sustituir = () =>
    fetch(api + proyectos + '/carpetas/' + carpeta + '/archivo?' + url, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + autor, 'Content-Type': 'application/octet-stream' },
      body: pdf(2),
      signal: AbortSignal.timeout(20000),
    });
  const par = await Promise.all([sustituir(), sustituir()]);
  assert.deepEqual(par.map((r) => r.status).sort(), [200, 409]);
  await evaluar(1, 409);
  assert.equal(contarArchivos(), antes + 2, 'Dos versiones binarias y ningún archivo extra');

  docker('restart', 'backend');
  await salud();
  for (const version of [1, 2]) {
    const respuesta = await descargar(version, docente);
    assert.equal(huella(Buffer.from(await respuesta.arrayBuffer())), huella(pdf(version)));
  }
  const enlace = await llamar(ruta + '/versiones', 200, {
    metodo: 'POST',
    token: autor,
    json: { version_actual: 2, ubicacion: 'https://example.org/evidencia-qa' },
  });
  assert.equal((await enlace.json()).version_actual, 3);
  await llamar(ruta, 200, {
    metodo: 'DELETE',
    token: autor,
    json: { version_actual: 3 },
  });
  await descargar(1, autor, 404);
  assert.equal(contarArchivos(), antes + 2, 'El retiro preserva los bytes del historial');
  console.log(
    'OK HU-020/022: límites, permisos, dos versiones, persistencia, evaluación y retiro. Evidencia #' +
      id,
  );
}

async function probarLista(docente, fichaId, grupoId, otroGrupoId) {
  const rutaFicha = instructor + '/fichas/' + fichaId + '/lista-chequeo';
  const actual = await (await llamar(rutaFicha, 200, { token: docente })).json();
  const maxOrden = Math.max(0, ...actual.items.map((item) => item.orden));
  const nuevo = { fase: 1, nombre_evidencia: marca, obligatorio: true, orden: maxOrden + 1 };
  const ruta = actual.lista_id ? instructor + '/lista-chequeo/' + actual.lista_id : rutaFicha;
  const metodo = actual.lista_id ? 'PUT' : 'POST';
  const items = [...actual.items, nuevo];
  const creada = await (
    await llamar(ruta, actual.lista_id ? 200 : 201, {
      metodo,
      token: docente,
      json: { items, revision: actual.revision },
    })
  ).json();
  const itemId = creada.items.find((item) => item.nombre_evidencia === marca).item_id;
  const editarRuta = instructor + '/lista-chequeo/' + creada.lista_id;
  const editados = creada.items.map((item) =>
    item.item_id === itemId ? { ...item, descripcion: 'Edición manual comprobada' } : item,
  );
  const editada = await (
    await llamar(editarRuta, 200, {
      metodo: 'PUT',
      token: docente,
      json: { items: editados, revision: creada.revision },
    })
  ).json();
  assert.equal(
    editada.items.find((item) => item.item_id === itemId).descripcion,
    'Edición manual comprobada',
  );
  await llamar(editarRuta, 409, {
    metodo: 'PUT',
    token: docente,
    json: { items: editados, revision: creada.revision },
  });
  const evalRuta = instructor + '/lista-chequeo/items/' + itemId + '/evaluar';
  for (const resultado of ['REPROBADO', 'APROBADO']) {
    await llamar(evalRuta, 201, {
      metodo: 'POST',
      token: docente,
      json: { grupo_id: grupoId, resultado },
    });
  }
  await llamar(evalRuta, 403, {
    metodo: 'POST',
    token: docente,
    json: { grupo_id: otroGrupoId, resultado: 'APROBADO' },
  });
  const avance = await (await llamar(rutaFicha + '/avance', 200, { token: docente })).json();
  const grupo = avance.grupos.find((g) => g.grupo_id === grupoId);
  const vigente = grupo.items.find((item) => item.item_id === itemId);
  assert.equal(vigente.resultado, 'APROBADO');
  assert.equal(vigente.intentos, 2);
  await llamar(instructor + '/lista-chequeo/' + creada.lista_id, 409, {
    metodo: 'PUT',
    token: docente,
    json: {
      revision: editada.revision,
      items: creada.items.filter((item) => item.item_id !== itemId),
    },
  });
  console.log('OK RF-036/038: lista manual, permisos, historial y protección. Ítem #' + itemId);
}

try {
  docker('ps', '-a');
  await salud();
  const [autor, docente, ajeno] = await Promise.all(['marta', 'felipe', 'laura'].map(login));
  const proyecto = async (token) => (await llamar(proyectos + '/mio', 200, { token })).json();
  const { grupo, fases } = await proyecto(autor);
  const otroGrupo = (await proyecto(ajeno)).grupo;
  const fichas = await (await llamar(instructor + '/fichas', 200, { token: docente })).json();
  const ficha = fichas.find((f) => Number(f.numero_ficha) === 2724285);
  assert.ok(ficha?.ficha_id && grupo.grupo_id && fases.length && otroGrupo.grupo_id);
  await probarArchivos(autor, docente, ajeno, fases[0].fase_id);
  await probarLista(docente, ficha.ficha_id, grupo.grupo_id, otroGrupo.grupo_id);
  console.log('E3 QA: pasaron los casos automatizados del volumen y la lista. Marca: ' + marca);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

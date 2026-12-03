import assert from 'node:assert/strict';
import { test } from 'node:test';

const user = { usuario_id: 1, rol: 'APRENDIZ' };
const marca = 'zenda-sesion-iniciada';
let carga = 0;

function abrirPagina() {
  return import(`../src/api.js?carga=${++carga}`);
}

function simularNavegador(t, valores, responder) {
  const almacenamiento = new Map(valores);
  t.mock.method(globalThis, 'fetch', responder);
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (clave) => almacenamiento.get(clave) ?? null,
      setItem: (clave, valor) => almacenamiento.set(clave, valor),
      removeItem: (clave) => almacenamiento.delete(clave),
    },
  });
  t.after(() => delete globalThis.localStorage);
  return almacenamiento;
}

test('el visitante abre la portada sin consultar el refresco', async (t) => {
  simularNavegador(t, [], () => assert.fail('Un visitante no debe consultar la API de sesión'));
  const api = await abrirPagina();
  await api.restaurarSesion();
  assert.equal(api.getToken(), null);
});

test('limpia el almacenamiento anterior y restaura por cookie tras recargar', async (t) => {
  const peticiones = [];
  const almacenamiento = simularNavegador(
    t,
    [['zenda-token', 'token-antiguo'], ['zenda-user', '{}']],
    async (url, opciones) => {
      peticiones.push(url);
      assert.equal(opciones.credentials, 'include');
      assert.equal(opciones.headers['X-Zenda-CSRF'], '1');
      return Response.json({ token: `token-${peticiones.length}`, user });
    },
  );
  const api = await abrirPagina();
  assert.equal(api.getToken(), null);
  await Promise.all([api.restaurarSesion(), api.restaurarSesion()]);
  assert.equal(peticiones.length, 1);
  assert.ok(peticiones[0].endsWith('/api/auth/refresh'));
  assert.equal(api.getToken(), 'token-1');
  assert.deepEqual(api.getStoredUser(), user);

  const recarga = await abrirPagina();
  assert.equal(recarga.getToken(), null);
  await recarga.restaurarSesion();
  assert.equal(recarga.getToken(), 'token-2');
  assert.deepEqual([...almacenamiento], [[marca, '1']]);
});

test('cerrar sesión con un refresco en curso limpia la memoria y revoca la cookie después', async (t) => {
  const rutas = [];
  const respuesta = Promise.withResolvers();
  const recibida = Promise.withResolvers();
  const almacenamiento = simularNavegador(t, [], async (url) => {
    const ruta = new URL(url).pathname;
    rutas.push(ruta);
    if (ruta.endsWith('/refresh')) {
      recibida.resolve();
      return respuesta.promise;
    }
    return Response.json({ token: 'token-tras-login', user });
  });
  const api = await abrirPagina();
  await api.login('qa@example.invalid', 'clave-de-prueba');
  const renovacion = api.refreshSession();
  await recibida.promise;
  const salida = api.logout();
  assert.equal(api.getToken(), null);
  respuesta.resolve(Response.json({ token: 'token-de-respuesta-tardia', user }));
  await Promise.all([renovacion, salida]);
  assert.equal(api.getToken(), null);
  assert.equal(api.getStoredUser(), null);
  assert.equal(almacenamiento.size, 0);
  assert.deepEqual(rutas, ['/api/auth/login', '/api/auth/refresh', '/api/auth/logout']);
});

test('una cookie caducada deja el sitio sin sesión', async (t) => {
  const almacenamiento = simularNavegador(t, [[marca, '1']], async () =>
    Response.json({ message: 'La sesión expiró' }, { status: 401 }),
  );
  const api = await abrirPagina();
  await api.restaurarSesion();
  assert.equal(api.getToken(), null);
  assert.equal(almacenamiento.size, 0);
});

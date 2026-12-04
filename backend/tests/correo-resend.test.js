import assert from 'node:assert/strict';
import { afterEach, test, vi } from 'vitest';
import { enviarConResend } from '../src/utils/correoResend.js';

const config = { apiKey: 'clave-de-ensayo', from: 'ZENDA <equipo@example.test>' };
const correo = { to: 'aprendiz@example.test', subject: 'Ensayo', html: '<p>ZENDA</p>' };

afterEach(() => vi.unstubAllGlobals());

test('envía el mensaje a la API HTTPS con el remitente configurado', async () => {
  vi.stubGlobal('fetch', async (url, opciones) => {
    assert.equal(url, 'https://api.resend.com/emails');
    assert.equal(opciones.method, 'POST');
    assert.equal(opciones.headers.Authorization, 'Bearer clave-de-ensayo');
    assert.equal(opciones.headers['Content-Type'], 'application/json');
    assert.ok(opciones.signal instanceof AbortSignal);
    assert.deepEqual(JSON.parse(opciones.body), {
      ...correo,
      from: config.from,
      to: [correo.to],
    });
    return Response.json({ id: 'correo-ensayo' });
  });
  assert.deepEqual(await enviarConResend(config, correo), { id: 'correo-ensayo' });
});

test('evita solicitudes con credenciales o remitente incompletos', async () => {
  vi.stubGlobal('fetch', () => assert.fail('No debe llamar al proveedor'));
  await assert.rejects(enviarConResend({ ...config, apiKey: '' }, correo), /no configurado/);
  await assert.rejects(enviarConResend({ ...config, from: '' }, correo), /no configurado/);
});

test('devuelve un error sin copiar datos privados de la respuesta del proveedor', async () => {
  vi.stubGlobal('fetch', async () =>
    Response.json({ message: `Destinatario: ${correo.to}` }, { status: 403 }),
  );
  await assert.rejects(enviarConResend(config, correo), {
    message: 'Resend rechazó el correo (HTTP 403)',
  });
});

test('trata como fallo una respuesta exitosa sin identificador de correo', async () => {
  vi.stubGlobal('fetch', async () => Response.json({}));
  await assert.rejects(enviarConResend(config, correo), /no devolvió el identificador/);
});

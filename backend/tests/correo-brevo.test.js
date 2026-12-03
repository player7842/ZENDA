import assert from 'node:assert/strict';
import { afterEach, test, vi } from 'vitest';
import { enviarConBrevo } from '../src/utils/correoBrevo.js';

const config = { apiKey: 'clave-de-ensayo', from: 'equipo@example.test' };
const correo = { to: 'aprendiz@example.test', subject: 'Ensayo', html: '<p>ZENDA</p>' };

afterEach(() => vi.unstubAllGlobals());

test('envía por HTTPS y devuelve el identificador entregado por Brevo', async () => {
  vi.stubGlobal('fetch', async (url, opciones) => {
    assert.equal(url, 'https://api.brevo.com/v3/smtp/email');
    assert.equal(opciones.method, 'POST');
    assert.equal(opciones.headers['api-key'], 'clave-de-ensayo');
    assert.equal(opciones.headers['Content-Type'], 'application/json');
    assert.ok(opciones.signal instanceof AbortSignal);
    assert.deepEqual(JSON.parse(opciones.body), {
      sender: { name: 'Plataforma ZENDA', email: config.from },
      to: [{ email: correo.to }],
      subject: correo.subject,
      htmlContent: correo.html,
    });
    return Response.json({ messageId: 'correo-ensayo' }, { status: 201 });
  });
  assert.deepEqual(await enviarConBrevo(config, correo), { id: 'correo-ensayo' });
});

test('evita solicitudes con credenciales o remitente incompletos', async () => {
  vi.stubGlobal('fetch', () => assert.fail('No debe llamar al proveedor'));
  await assert.rejects(enviarConBrevo({ ...config, apiKey: '' }, correo), /no configurado/);
  await assert.rejects(enviarConBrevo({ ...config, from: '' }, correo), /no configurado/);
});

test('informa el rechazo sin copiar datos privados de la respuesta', async () => {
  vi.stubGlobal('fetch', async () =>
    Response.json({ message: `Destinatario: ${correo.to}` }, { status: 403 }),
  );
  await assert.rejects(enviarConBrevo(config, correo), {
    message: 'Brevo rechazó el correo (HTTP 403)',
  });
});

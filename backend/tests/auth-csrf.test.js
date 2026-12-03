
// NIC-02.2 — Protección CSRF de autenticación.
// Pruebas HTTP sobre Express con PostgreSQL simulado y un caso con BD real.

import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import app from '../src/app.js';
import env from '../src/config/env.js';
import pool from '../src/config/db.js';

const api = request(app);
const origen = env.frontendUrl;
const externo = 'https://externo.invalid';

const cabecerasValidas = {
  Origin: origen,
  'X-Zenda-CSRF': '1',
};

const rutas = ['login', 'refresh', 'logout'];

const estadosValidos = {
  login: 401,
  refresh: 401,
  logout: 200,
};

let query;
let connect;
let release;

function usarPostgresSimulado() {
  beforeEach(() => {
    release = vi.fn();

    query = vi.spyOn(pool, 'query').mockResolvedValue({
      rows: [],
      rowCount: 0,
    });

    connect = vi.spyOn(pool, 'connect').mockResolvedValue({
      query,
      release,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });
}

const casosInvalidos = [
  [
    'origen externo',
    {
      Origin: externo,
      'X-Zenda-CSRF': '1',
    },
  ],
  [
    'encabezado ausente',
    {
      Origin: origen,
    },
  ],
  [
    'encabezado incorrecto',
    {
      Origin: origen,
      'X-Zenda-CSRF': '0',
    },
  ],
  [
    'origen null',
    {
      Origin: 'null',
      'X-Zenda-CSRF': '1',
    },
  ],
  [
    'sin Origin ni Referer',
    {
      'X-Zenda-CSRF': '1',
    },
  ],
  [
    'Referer externo',
    {
      Referer: `${externo}/login`,
      'X-Zenda-CSRF': '1',
    },
  ],
  [
    'Referer malformado',
    {
      Referer: 'url-invalida',
      'X-Zenda-CSRF': '1',
    },
  ],
  [
    'Origin externo con Referer permitido',
    {
      Origin: externo,
      Referer: `${origen}/login`,
      'X-Zenda-CSRF': '1',
    },
  ],
];

describe.each(rutas)('NIC-02.2: CSRF en %s', (ruta) => {
  usarPostgresSimulado();

  it.each(casosInvalidos)(
    'rechaza solicitudes con %s',
    async (_caso, cabeceras) => {
      const respuesta = await api
        .post(`/api/auth/${ruta}`)
        .set(cabeceras)
        .set('Cookie', 'zenda_refresh=csrf_sintetico')
        .send({
          correo: 'csrf@example.invalid',
          password: 'Prueba123!',
        });

      expect(respuesta.status).toBe(403);

      expect(respuesta.body).toEqual({
        message: 'Solicitud no autorizada',
      });

      // No debe consultar ni adquirir conexiones de BD.
      expect(query).not.toHaveBeenCalled();
      expect(connect).not.toHaveBeenCalled();

      // No debe emitir ni eliminar cookies.
      expect(respuesta.headers['set-cookie'])
        .toBeUndefined();
    },
  );

  it('permite un origen autorizado y encabezado válido', async () => {
    const respuesta = await api
      .post(`/api/auth/${ruta}`)
      .set(cabecerasValidas)
      .send({});

    expect(respuesta.status).toBe(estadosValidos[ruta]);
  });

  it('permite Referer autorizado cuando Origin está ausente', async () => {
    const respuesta = await api
      .post(`/api/auth/${ruta}`)
      .set({
        Referer: `${origen}/login`,
        'X-Zenda-CSRF': '1',
      })
      .send({});

    expect(respuesta.status).toBe(estadosValidos[ruta]);
  });
});

describe('NIC-02.2: compatibilidad CORS', () => {
  usarPostgresSimulado();

  it('permite preflight desde el frontend autorizado', async () => {
    const respuesta = await api
      .options('/api/auth/logout')
      .set({
        Origin: origen,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'x-zenda-csrf',
      });

    expect(respuesta.status).toBe(204);

    expect(respuesta.headers['access-control-allow-origin'])
      .toBe(origen);

    expect(respuesta.headers['access-control-allow-credentials'])
      .toBe('true');

    expect(
      respuesta.headers['access-control-allow-headers']
        ?.toLowerCase(),
    ).toContain('x-zenda-csrf');
  });

  it('no autoriza preflight desde un origen externo', async () => {
    const respuesta = await api
      .options('/api/auth/logout')
      .set({
        Origin: externo,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'x-zenda-csrf',
      });

    expect(respuesta.headers['access-control-allow-origin'])
      .toBeUndefined();
  });

  it('mantiene operativo el endpoint de salud', async () => {
    const respuesta = await api.get('/api/health');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.status).toBe('OK');

    expect(query).not.toHaveBeenCalled();
    expect(connect).not.toHaveBeenCalled();
  });
});

describe('NIC-02.2: sesiones con PostgreSQL real', () => {
  it('conserva la sesión ante CSRF y permite renovación y cierre autorizados', async () => {
    // El ejecutor local valida además el puerto, usuario y base aislados.
    // No fijarlos aquí permite reutilizar el PostgreSQL efímero del CI existente.
    if (
      process.env.NODE_ENV !== 'test' ||
      process.env.DATABASE_URL ||
      !['127.0.0.1', 'localhost', '::1'].includes(process.env.DB_HOST)
    ) {
      throw new Error('La prueba CSRF real requiere PostgreSQL local de pruebas');
    }
    // No restaurar aquí: un mock filtrado desde otra suite debe hacer fallar la prueba.
    expect(vi.isMockFunction(pool.query)).toBe(false);
    expect(vi.isMockFunction(pool.connect)).toBe(false);

    const correo = `nic022-${crypto.randomUUID()}@example.invalid`;
    const token = crypto.randomBytes(48).toString('hex');
    const hashToken = (valor) => crypto.createHash('sha256').update(valor).digest('hex');
    const cookie = `zenda_refresh=${token}`;
    let usuarioId;

    const sesiones = async () => (await pool.query(
      `SELECT sesion_id, revocado_en, expira_en, token_hash = $2 AS es_original
       FROM sesiones_refresh WHERE usuario_id = $1 ORDER BY sesion_id`,
      [usuarioId, hashToken(token)],
    )).rows;

    try {
      const contrasena = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
      const usuario = await pool.query(
        `INSERT INTO usuarios (rol, nombre, apellido, correo, contrasena,
                               estado, correo_verificado)
         VALUES ('APRENDIZ', 'Prueba', 'CSRF', $1, $2, 'Activo', true)
         RETURNING usuario_id`,
        [correo, contrasena],
      );
      usuarioId = usuario.rows[0].usuario_id;
      await pool.query(
        `INSERT INTO sesiones_refresh (usuario_id, token_hash, expira_en)
         VALUES ($1, $2, now() + interval '7 days')`,
        [usuarioId, hashToken(token)],
      );
      const inicial = await sesiones();
      expect(inicial).toHaveLength(1);
      expect(inicial[0].revocado_en).toBeNull();
      expect(inicial[0].es_original).toBe(true);

      for (const ruta of ['refresh', 'logout']) {
        for (const cabeceras of [
          { Origin: externo, 'X-Zenda-CSRF': '1' },
          { Origin: 'null', 'X-Zenda-CSRF': '1' },
          { 'X-Zenda-CSRF': '1' },
          { Origin: origen },
        ]) {
          const respuesta = await api.post(`/api/auth/${ruta}`)
            .set(cabeceras).set('Cookie', cookie);
          expect(respuesta.status).toBe(403);
          expect(respuesta.body).toEqual({ message: 'Solicitud no autorizada' });
          expect(respuesta.headers['set-cookie']).toBeUndefined();
          expect(await sesiones()).toEqual(inicial);
        }
      }

      const renovada = await api.post('/api/auth/refresh')
        .set(cabecerasValidas).set('Cookie', cookie);
      expect(renovada.status).toBe(200);
      expect(renovada.body.token).toBeTypeOf('string');
      expect(renovada.body.user).toMatchObject({
        usuario_id: usuarioId,
        nombre: 'Prueba',
        apellido: 'CSRF',
        rol: 'APRENDIZ',
      });
      expect(renovada.body.user).not.toHaveProperty('sesion_id');
      expect(renovada.body.user).not.toHaveProperty('token_version');
      expect(renovada.body.user).not.toHaveProperty('contrasena');
      const nuevaCookie = renovada.headers['set-cookie']
        ?.find((valor) => valor.startsWith('zenda_refresh='))?.split(';')[0];
      expect(typeof nuevaCookie).toBe('string');
      expect(nuevaCookie !== cookie).toBe(true);
      const rotadas = await sesiones();
      expect(rotadas).toHaveLength(2);
      expect(rotadas[0].sesion_id).toBe(inicial[0].sesion_id);
      expect(rotadas[0].revocado_en).not.toBeNull();
      expect(rotadas[0].es_original).toBe(true);
      expect(rotadas[1].revocado_en).toBeNull();
      expect(rotadas[1].es_original).toBe(false);
      const coincidencia = await pool.query(
        `SELECT count(*)::int AS total FROM sesiones_refresh
         WHERE usuario_id = $1 AND token_hash = $2 AND revocado_en IS NULL`,
        [usuarioId, hashToken(nuevaCookie.slice('zenda_refresh='.length))],
      );
      expect(coincidencia.rows[0].total).toBe(1);

      const salida = await api.post('/api/auth/logout')
        .set(cabecerasValidas).set('Cookie', nuevaCookie);
      expect(salida.status).toBe(200);
      expect(salida.headers['set-cookie']?.some((valor) => valor.startsWith('zenda_refresh=;')))
        .toBe(true);
      const revocadas = await sesiones();
      expect(revocadas).toHaveLength(2);
      expect(revocadas[0]).toEqual(rotadas[0]);
      expect(revocadas[1].sesion_id).toBe(rotadas[1].sesion_id);
      expect(revocadas[1].revocado_en).not.toBeNull();

      const despues = await api.post('/api/auth/refresh')
        .set(cabecerasValidas).set('Cookie', nuevaCookie);
      expect(despues.status).toBe(401);
      expect(await sesiones()).toEqual(revocadas);
    } finally {
      try {
        if (usuarioId !== undefined) {
          await pool.query('DELETE FROM sesiones_refresh WHERE usuario_id = $1', [usuarioId]);
          await pool.query('DELETE FROM usuarios WHERE usuario_id = $1 AND correo = $2',
            [usuarioId, correo]);
        }
      } finally {
        await pool.end();
      }
    }
  }, 15000);
});

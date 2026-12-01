import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import net from 'node:net';
import jwt from 'jsonwebtoken';
import env from '../../src/config/env.js';

export const rutas = {
  register: 'register',
  resetPassword: 'reset-password',
  verifyEmail: 'verify-email',
  refresh: 'refresh',
};

export function solicitud(nombre, vacia = false) {
  const req = { body: {}, headers: {} };
  if (vacia) return req;
  if (nombre === 'register') {
    req.body = {
      nombre: 'Prueba', apellido: 'NIC02', correo: 'nic02@soy.sena.edu.co',
      password: 'Nic02test!', tipo_documento: 'CC', numero_documento: '2999999999',
      numero_ficha: '2724285', acepta_terminos: true, acepta_privacidad: true,
      acepta_cookies: true, acepta_tratamiento_datos: true,
    };
  } else if (nombre === 'refresh') {
    req.headers.cookie = 'zenda_refresh=nic02_synthetic_refresh';
  } else {
    req.body = {
      token: jwt.sign({ usuario_id: 1, purpose: nombre === 'resetPassword' ? 'reset' : 'verify' },
        env.jwtSecret, { expiresIn: '5m' }),
      contrasena: 'Nic02test!',
    };
  }
  return req;
}

// Fallos deterministas; ninguna consulta de este escenario sale a PostgreSQL.
export function escenario(fallo) {
  const original = Object.assign(new Error(`NIC02 ${fallo}`), {
    code: fallo === 'duplicate' ? '23505' : 'NIC02_PRIMARY',
  });
  const rollbackError = new Error('NIC02 rollback');
  const consultas = [];
  const liberaciones = [];
  const usuario = { usuario_id: 1, correo: 'nic02@soy.sena.edu.co', rol: 'APRENDIZ',
    estado: fallo.startsWith('inactive') ? 'Inactivo' : 'Activo', token_version: 0 };
  const client = {
    async query(sql) {
      const command = sql.trim().split(/\s+/)[0];
      consultas.push(command);
      if (command === 'BEGIN') {
        if (fallo === 'begin') throw original;
        return { rows: [] };
      }
      if (command === 'COMMIT') {
        if (fallo === 'commit') throw original;
        return { rows: [] };
      }
      if (command === 'ROLLBACK') {
        if (['rollback', 'early-rollback', 'inactive-rollback'].includes(fallo)) throw rollbackError;
        return { rows: [] };
      }
      if (['statement', 'rollback', 'duplicate'].includes(fallo)) throw original;
      if (['early', 'early-rollback'].includes(fallo)) return { rows: [] };
      if (sql.includes('INSERT INTO usuarios')) return { rows: [usuario] };
      if (sql.includes('SELECT numero_ficha')) return { rows: [{ numero_ficha: '2724285' }] };
      if (sql.includes('INSERT INTO grupos')) return { rows: [{ grupo_id: 1 }] };
      if (sql.includes('SELECT recuperacion_id')) return { rows: [{ recuperacion_id: 1 }] };
      if (sql.includes('SELECT verificacion_id')) return { rows: [{ verificacion_id: 1 }] };
      if (sql.includes('SELECT s.sesion_id')) return { rows: [{ ...usuario, sesion_id: 1 }] };
      return { rows: [] };
    },
    release(error) { liberaciones.push(error); },
  };
  return {
    original, rollbackError, consultas, liberaciones, client,
    async connect() {
      if (fallo === 'acquire') throw original;
      return client;
    },
    async query(sql) {
      if (fallo === 'preflight') throw original;
      return { rows: sql.includes('FROM fichas') ? [{ ficha_id: 1 }] : [] };
    },
  };
}

async function ejecutarHijo() {
  const [fallo, nombre] = process.argv.slice(2);
  let evidencia;
  if (fallo === 'unavailable') {
    // Puerto efímero reservado y cerrado: no se detiene ningún servicio ajeno.
    const reserva = net.createServer();
    await new Promise((ok, fail) => {
      reserva.once('error', fail);
      reserva.listen(0, '127.0.0.1', ok);
    });
    process.env.DATABASE_URL = '';
    process.env.DB_HOST = '127.0.0.1';
    process.env.DB_PORT = String(reserva.address().port);
    await new Promise((ok) => reserva.close(ok));
  }
  const { default: pool } = await import('../../src/config/db.js');
  if (fallo.startsWith('real-')) {
    if (process.env.NODE_ENV !== 'test' || process.env.DATABASE_URL ||
        !['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST)) {
      throw new Error('La regresión de PostgreSQL requiere una base local de pruebas');
    }
    pool.options.max = 1;
    await pool.query('CREATE TEMP TABLE nic02_atomicity (marker integer)');
    const inicial = (await pool.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
    const conectar = pool.connect.bind(pool);
    pool.connect = (...args) => {
      if (typeof args[0] === 'function') return conectar(...args);
      return conectar().then((client) => {
        const query = client.query;
        const release = client.release;
        client.query = async function (sql, ...params) {
          if (sql.includes('SELECT verificacion_id')) {
            await query.call(this, 'INSERT INTO nic02_atomicity VALUES (1)');
            return query.call(this, 'SELECT 1 / 0');
          }
          if (sql === 'ROLLBACK' && fallo === 'real-rollback') {
            // PostgreSQL rechaza esta sentencia en la transacción abortada.
            return query.call(this, 'SELECT 1 / 0');
          }
          return query.call(this, sql, ...params);
        };
        client.release = (error) => {
          client.query = query;
          release(error);
        };
        return client;
      });
    };
    evidencia = async () => {
      const actual = (await pool.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
      if (fallo === 'real-rollback') {
        return { discarded: actual !== inicial, healthy: (await pool.query('SELECT 1 AS ok')).rows[0].ok };
      }
      return { sameConnection: actual === inicial,
        rows: (await pool.query('SELECT count(*)::int AS n FROM nic02_atomicity')).rows[0].n };
    };
  } else if (fallo !== 'unavailable') {
    const mock = escenario(fallo);
    pool.connect = mock.connect;
    pool.query = mock.query;
  }
  const { default: app } = await import('../../src/app.js');
  const server = app.listen(0, '127.0.0.1', () => {
    process.send({ port: server.address().port, req: solicitud(nombre) });
  });
  process.on('message', async (message) => {
    if (message === 'close') {
      try {
        if (evidencia) process.send({ evidence: await evidencia() });
        await new Promise((ok) => server.close(ok));
        await pool.end();
        process.disconnect();
      } catch (error) {
        console.error(error);
        process.exit(1);
      }
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await ejecutarHijo();
}

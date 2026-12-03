import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import pool from '../../config/db.js';
import verificarPasswordAdmin from '../../utils/confirmarAdmin.js';

const ejecutar = promisify(execFile);
let generando = false;

function entornoPostgres() {
  const fuente = process.env.DATABASE_URL;
  const sslEstricto = process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false';
  const conexion = fuente ? new URL(fuente) : null;
  const usarSSL = Boolean(fuente) || process.env.DB_SSL === 'true';
  return {
    PATH: process.env.PATH,
    SystemRoot: process.env.SystemRoot,
    PGHOST: conexion?.hostname || process.env.DB_HOST || 'localhost',
    PGPORT: conexion?.port || process.env.DB_PORT || '5432',
    PGDATABASE: conexion ? decodeURIComponent(conexion.pathname.slice(1)) : process.env.DB_NAME,
    PGUSER: conexion ? decodeURIComponent(conexion.username) : process.env.DB_USER,
    PGPASSWORD: conexion ? decodeURIComponent(conexion.password) : process.env.DB_PASSWORD,
    PGSSLMODE: usarSSL ? (sslEstricto ? 'verify-full' : 'require') : 'disable',
    PGSSLROOTCERT: usarSSL && sslEstricto ? 'system' : undefined,
    PGCONNECT_TIMEOUT: '10',
  };
}

export async function diagnosticar(_req, res) {
  try {
    const { rows } = await pool.query(
      'SELECT (SELECT generado_en FROM sistema_respaldo WHERE id = 1) AS ultima_copia',
    );
    return res.json({ servidor: 'Operativo', base_datos: 'Conectada', ...rows[0] });
  } catch (error) {
    console.error('[sistema] Diagnóstico no disponible:', error.code || error.name);
    return res.status(503).json({ servidor: 'Operativo', base_datos: 'No verificada' });
  }
}

export async function descargarRespaldo(req, res, next) {
  const { password } = req.body || {};
  if (typeof password !== 'string' || !password || password.length > 72) {
    return res.status(400).json({ message: 'Ingresa tu contraseña para descargar la copia' });
  }

  try {
    await verificarPasswordAdmin(req.user.usuario_id, password);
  } catch (error) {
    if (!error.codigo) return next(error);
    return res.status(error.codigo).json({ message: error.message });
  }

  if (generando) return res.status(409).json({ message: 'Ya se está generando una copia' });
  generando = true;
  let carpeta;
  try {
    carpeta = await mkdtemp(join(tmpdir(), 'zenda-respaldo-'));
    const archivo = join(carpeta, 'zenda.dump');
    await ejecutar('pg_dump', ['--format=custom', '--no-password', '--file', archivo], {
      env: entornoPostgres(),
      timeout: 120000,
      windowsHide: true,
    });
    const { rows } = await pool.query(
      `INSERT INTO sistema_respaldo (id, generado_en) VALUES (1, now())
       ON CONFLICT (id) DO UPDATE SET generado_en = GREATEST(sistema_respaldo.generado_en, EXCLUDED.generado_en)
       RETURNING generado_en`,
    );
    const fecha = rows[0].generado_en.toISOString().replaceAll(':', '-');
    res.set('Cache-Control', 'no-store');
    await new Promise((resolve, reject) => {
      res.download(archivo, `zenda-${fecha}.dump`, (error) => (error ? reject(error) : resolve()));
    });
  } catch (error) {
    console.error('[sistema] Copia de seguridad no disponible:', error.code || error.name);
    if (!res.headersSent && !res.destroyed) {
      res.status(503).json({ message: 'No se pudo preparar la copia de seguridad' });
    } else if (!res.destroyed) {
      res.destroy();
    }
  } finally {
    generando = false;
    if (carpeta) {
      await rm(carpeta, { recursive: true, force: true }).catch(() => {
        console.error('[sistema] No se pudo limpiar la copia temporal');
      });
    }
  }
}

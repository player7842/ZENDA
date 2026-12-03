import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { closeSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const marca = randomUUID().replaceAll('-', '').slice(0, 10);
const demo = 'zenda_e4_demo';
const origen = 'zenda_e4_origen_' + marca;
const basePruebas = 'zenda_e4_tests_' + marca;
const restaurada = 'zenda_e4_restore_' + marca;
const raizArchivos = '/var/lib/zenda/evidencias';
const archivosRestaurados = raizArchivos + '/restore-' + marca;
const carpeta = join('.cache', 'qa', 'e4', marca);
// Proyecto aislado, sin puertos publicados y con cuentas de demostración.
const entorno = {
  ...process.env,
  DB_USER: 'zenda_e4',
  DB_PASSWORD: 'solo-laboratorio-e4',
  DB_NAME: demo,
  FRONTEND_URL: 'http://localhost:8080',
  JWT_SECRET: randomBytes(32).toString('hex'),
  EMAIL_USER: '',
  EMAIL_PASS: '',
};

function comando(programa, args, opciones = {}) {
  const resultado = spawnSync(programa, args, {
    env: entorno,
    encoding: 'utf8',
    timeout: 900000,
    ...opciones,
  });
  if (resultado.error || resultado.status !== 0) {
    throw new Error(
      programa +
        ' ' +
        args[0] +
        ' falló: ' +
        (resultado.error?.message || resultado.stderr || resultado.status),
    );
  }
  return resultado.stdout?.trim() || '';
}

const compose = (args, opciones) =>
  comando(
    'docker',
    [
      'compose',
      '--env-file',
      '.env.example',
      '-f',
      'docker-compose.yml',
      '-p',
      'zenda_e4_qa',
      ...args,
    ],
    opciones,
  );
const visible = { stdio: 'inherit' };
const db = (...args) => compose(['exec', '-T', 'db', ...args]);
const psql = (base, sql) =>
  db('psql', '-U', entorno.DB_USER, '-XAt', '-v', 'ON_ERROR_STOP=1', '-d', base, '-c', sql);
const ejecutarBackend = (args, opciones) =>
  compose(['run', '--rm', '--no-deps', '-T', ...args], opciones);
const api = (base, dir, modo, argumento) =>
  JSON.parse(
    ejecutarBackend([
      '-e',
      'DB_NAME=' + base,
      '-e',
      'EVIDENCE_STORAGE_DIR=' + dir,
      '--entrypoint',
      'node',
      'backend',
      'scripts/ensayo-e4-http.js',
      modo,
      argumento,
    ])
      .split('\n')
      .at(-1),
  );

function archivoVolumen(ruta, modo, argumentos) {
  const descriptor = openSync(ruta, modo);
  try {
    const stdio = modo === 'w' ? ['ignore', descriptor, 'pipe'] : [descriptor, 'pipe', 'pipe'];
    ejecutarBackend(['--entrypoint', 'sh', 'backend', '-ec', ...argumentos], { stdio });
  } finally {
    closeSync(descriptor);
  }
}

try {
  comando('docker', ['version', '--format', '{{.Server.Version}}']);
  const sha = comando('git', ['rev-parse', 'HEAD']);
  mkdirSync(carpeta, { recursive: true });
  compose(['up', '-d', '--wait', 'db'], visible);
  compose(['run', '--rm', '--no-deps', '-T', 'migrate'], visible);
  compose(['build', 'backend', 'frontend'], visible);

  db('createdb', '-U', entorno.DB_USER, '--template', demo, origen);
  const evidencia = api(origen, raizArchivos, 'preparar', marca);
  const conteos =
    'SELECT (SELECT count(*) FROM fichas), (SELECT count(*) FROM proyectos), (SELECT count(*) FROM evidencia_versiones), (SELECT count(*) FROM lista_chequeo_evaluaciones)';
  const inventario =
    'SELECT evidencia_id, numero, objeto_clave, tamano_bytes FROM evidencia_versiones ORDER BY evidencia_id, numero';
  const antes = psql(origen, conteos);
  const objetos = psql(origen, inventario);
  const inicio = Date.now();
  const archivoPg = '/tmp/zenda-e4-' + marca + '.dump';
  const dump = join(carpeta, 'zenda.dump');
  const volumen = join(carpeta, 'evidencias.tar');

  db('pg_dump', '-U', entorno.DB_USER, '-Fc', '-d', origen, '-f', archivoPg);
  compose(['cp', 'db:' + archivoPg, dump], visible);
  archivoVolumen(volumen, 'w', ['tar -cf - -C "$1" evidencias', 'sh', raizArchivos]);
  const checksums = [dump, volumen].map((ruta) => ({
    archivo: ruta,
    sha256: createHash('sha256').update(readFileSync(ruta)).digest('hex'),
  }));

  db('createdb', '-U', entorno.DB_USER, restaurada);
  db(
    'pg_restore',
    '-U',
    entorno.DB_USER,
    '--exit-on-error',
    '--single-transaction',
    '--no-owner',
    '--no-privileges',
    '-d',
    restaurada,
    archivoPg,
  );
  archivoVolumen(volumen, 'r', ['mkdir -p "$1"; tar -xf - -C "$1"', 'sh', archivosRestaurados]);
  assert.equal(psql(restaurada, conteos), antes, 'Los conteos deben coincidir');
  assert.equal(psql(restaurada, inventario), objetos, 'El inventario de versiones debe coincidir');
  const http = api(restaurada, archivosRestaurados, 'verificar', JSON.stringify(evidencia));
  const reporte = {
    marca,
    fecha: new Date().toISOString(),
    sha,
    origen,
    restaurada,
    segundosRecuperacion: Math.round((Date.now() - inicio) / 1000),
    conteos: antes,
    http,
    checksums,
    cobertura: 'pendiente',
  };
  const guardar = () =>
    writeFileSync(join(carpeta, 'resultado.json'), JSON.stringify(reporte, null, 2) + '\n');
  guardar();
  console.log('OK E4: respaldo, restauración, API y versiones de archivo. Evidencia en ' + carpeta);

  // La suite parte de una copia limpia del seed y puede escribir sus propios datos.
  db('createdb', '-U', entorno.DB_USER, '--template', demo, basePruebas);
  const pathPruebas = join(carpeta, 'backend-cobertura.log');
  const logPruebas = openSync(pathPruebas, 'w');
  console.log('Ejecutando lint y pruebas con cobertura. Registro en ' + pathPruebas);
  try {
    const contenedorDb = compose(['ps', '-q', 'db']);
    assert.ok(
      /^[a-f0-9]{12,64}$/.test(contenedorDb),
      'No se encontró el contenedor PostgreSQL de E4',
    );
    comando(
      'docker',
      [
        'run',
        '--rm',
        '--network',
        'container:' + contenedorDb,
        '--user',
        'root',
        '-e',
        'NODE_ENV=test',
        '-e',
        'REQUIRE_DB=1',
        '-e',
        'ADMIN_EMAIL=admin@zenda.com',
        '-e',
        'ADMIN_PASSWORD=Admin123!',
        '-e',
        'DB_HOST=127.0.0.1',
        '-e',
        'DB_PORT=5432',
        '-e',
        'DB_USER',
        '-e',
        'DB_PASSWORD',
        '-e',
        'DB_NAME=' + basePruebas,
        '-e',
        'DB_SSL=false',
        '-e',
        'JWT_SECRET',
        '-e',
        'FRONTEND_URL',
        '-e',
        'EMAIL_USER=',
        '-e',
        'EMAIL_PASS=',
        '--entrypoint',
        'sh',
        'zenda_e4_qa-backend:latest',
        '-ec',
        'pnpm install --frozen-lockfile --prod=false && pnpm lint && pnpm test:cov',
      ],
      { stdio: ['ignore', logPruebas, logPruebas] },
    );
  } finally {
    closeSync(logPruebas);
  }
  reporte.cobertura = 'ejecutada; consultar backend-cobertura.log';
  guardar();
  console.log('OK E4: lint y suite backend con cobertura.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

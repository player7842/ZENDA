/*
  Pruebas de integración de Semana 2 (C-03).

  Usan Supertest contra la app real y PostgreSQL. Si no hay base de datos o
  no está cargado el esquema actual, la suite se omite: así `pnpm test`
  sigue funcionando en un equipo sin PostgreSQL, mientras que el CI (que sí
  carga `Database/zenda_bd.sql`) ejecuta todas las pruebas.

  Fuera del alcance: archivos binarios de HU-020.
*/

import crypto from 'node:crypto';
import ExcelJS from 'exceljs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import app from '../src/app.js';
import pool from '../src/config/db.js';
import env from '../src/config/env.js';
import * as mailer from '../src/utils/mailer.js';

let dbDisponible = false;
try {
  const { rows } = await pool.query(
    `SELECT
       to_regclass('public.usuarios') IS NOT NULL AS usuarios,
       to_regclass('public.recuperacion_contrasena') IS NOT NULL AS recuperacion,
       (SELECT count(*)::int FROM usuarios) AS total`,
  );
  dbDisponible = rows[0].usuarios && rows[0].recuperacion && rows[0].total > 0;
} catch {
  dbDisponible = false;
}

// En CI (REQUIRE_DB=1) la suite no puede omitirse: si la base no está lista,
// el pipeline debe fallar en vez de reportar verde sin ejecutar integración.
if (!dbDisponible && process.env.REQUIRE_DB === '1') {
  throw new Error(
    'REQUIRE_DB=1 pero PostgreSQL no está disponible: las pruebas de integración no pueden omitirse.',
  );
}

// Credenciales de administración para las pruebas de integración.
// Se leen de variables de entorno para no tener credenciales hardcodeadas.
// En desarrollo local se pueden usar valores por defecto; en CI/Render/Neon
// deben definirse ADMIN_EMAIL y ADMIN_PASSWORD con credenciales reales del seed.
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@zenda.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin123!';

if (process.env.REQUIRE_DB === '1' && (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD)) {
  throw new Error(
    'REQUIRE_DB=1 pero faltan ADMIN_EMAIL o ADMIN_PASSWORD. Define ambas variables de entorno antes de ejecutar las pruebas de integración en CI.',
  );
}

const api = request(app);
const authHeaders = {
  Origin: env.frontendUrl,
  'X-Zenda-CSRF': '1',
};
const sufijo = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
let contador = 0;

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

async function login(correo, password) {
  const respuesta = await api.post('/api/auth/login').set(authHeaders).send({ correo, password });
  expect(respuesta.status).toBe(200);
  return respuesta.body;
}

async function registrarAprendiz({ ficha = '2724285' } = {}) {
  contador += 1;
  const correo = `integracion${sufijo}${contador}@soy.sena.edu.co`;
  const respuesta = await api.post('/api/auth/register').send({
    nombre: 'Prueba',
    apellido: `Integración ${contador}`,
    correo,
    tipo_documento: 'CC',
    numero_documento: String(2000000000 + contador),
    password: 'Prueba123!',
    numero_ficha: ficha,
    acepta_terminos: true,
    acepta_privacidad: true,
    acepta_cookies: true,
    acepta_tratamiento_datos: true,
  });
  expect(respuesta.status).toBe(201);
  expect(respuesta.body.requiere_verificacion).toBe(true);

  // La verificación real llega por correo. En pruebas se marca en la base y
  // se inicia sesión para obtener el token de acceso.
  await pool.query('UPDATE usuarios SET correo_verificado = true WHERE correo = $1', [correo]);
  const sesion = await login(correo, 'Prueba123!');

  return { ...respuesta.body, ...sesion };
}

describe.skipIf(!dbDisponible)('Integración Semana 2', () => {
  let admin;
  let instructor;
  let lider;
  let segundo;
  let ajeno;
  let proyecto;
  let fase;
  let carpetaId;
  let evidenciaIds = [];

  beforeAll(async () => {
    admin = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
    instructor = await login('felipe@zenda.com', 'Prueba123!');
  });

  afterAll(async () => {
    await pool.end();
  });

  it('HU-013: protege diagnóstico y respaldo con rol y contraseña', async () => {
    const ruta = '/api/sistema';
    const adminHeaders = { Authorization: `Bearer ${admin.token}` };
    const instructorHeaders = { Authorization: `Bearer ${instructor.token}` };
    expect((await api.get(`${ruta}/diagnostico`)).status).toBe(401);
    expect((await api.get(`${ruta}/diagnostico`).set(instructorHeaders)).status).toBe(403);
    const copia = (headers, password) =>
      api.post(`${ruta}/respaldo`).set(headers).send({ password });
    expect((await copia(instructorHeaders, 'Prueba123!')).status).toBe(403);
    expect((await copia(adminHeaders, '')).status).toBe(400);
    expect((await copia(adminHeaders, 'no-es-la-contraseña')).status).toBe(401);

    const diagnostico = await api.get(`${ruta}/diagnostico`).set(adminHeaders);
    expect(diagnostico.status).toBe(200);
    expect(diagnostico.body).toMatchObject({ servidor: 'Operativo', base_datos: 'Conectada' });
    expect(diagnostico.body).toHaveProperty('ultima_copia');
  });

  it.skipIf(process.env.REQUIRE_DB !== '1')(
    'HU-013: descarga un archivo pg_dump',
    async () => {
      const adminHeaders = { Authorization: `Bearer ${admin.token}` };
      const respaldo = await api
        .post('/api/sistema/respaldo')
        .set(adminHeaders)
        .send({ password: ADMIN_PASSWORD })
        .buffer(true)
        .parse((respuesta, terminar) => {
          const partes = [];
          respuesta.on('data', (parte) => partes.push(parte));
          respuesta.once('end', () => terminar(null, Buffer.concat(partes)));
          respuesta.once('error', terminar);
        });
      expect(respaldo.status).toBe(200);
      expect(respaldo.headers['content-disposition']).toMatch(/attachment;.*\.dump/);
      expect(respaldo.headers['cache-control']).toBe('no-store');
      expect(respaldo.body.subarray(0, 5).toString()).toBe('PGDMP');
      const diagnostico = await api.get('/api/sistema/diagnostico').set(adminHeaders);
      expect(diagnostico.body.ultima_copia).toBeTypeOf('string');
    },
    15000,
  );

  describe('HU-037: listas de chequeo por ficha', () => {
    const ruta = '/api/instructor/lista-chequeo';
    const columnas = { fase: 3, nombre: 2, descripcion: 1 };
    const base = () => `Bearer ${instructor.token}`;
    const post = (accion, datos) =>
      api.post(`${ruta}/${accion}`).set('Authorization', base()).send(datos);
    const get = (accion) => api.get(`${ruta}/${accion}`).set('Authorization', base());

    async function construirExcel(filas) {
      const libro = new ExcelJS.Workbook();
      const hoja = libro.addWorksheet('Fuente');
      hoja.addRow(['Detalle', 'Evidencia', 'Etapa']);
      for (const [numero, valores] of filas) hoja.getRow(numero).values = valores;
      libro.addWorksheet('Ignorar').addRow(['Otra hoja', 'Evidencia ajena', 9]);
      return Buffer.from(await libro.xlsx.writeBuffer());
    }

    async function obtenerFichas() {
      const numeros = new Set();
      while (numeros.size < 3) numeros.add(crypto.randomInt(1_500_000_000, 2_000_000_000));
      const { rows } = await pool.query(
        `INSERT INTO fichas (numero_ficha, programa_id, jornada, fecha_inicio, fecha_fin)
         SELECT n, p.programa_id, 'Diurna', '2026-01-01', '2026-12-31'
         FROM unnest($1::int[]) n CROSS JOIN programas p WHERE p.codigo_programa = 2338
         RETURNING ficha_id`,
        [[...numeros]],
      );
      const ids = rows.map(({ ficha_id }) => ficha_id);
      await pool.query(
        'INSERT INTO instructor_ficha (instructor_id, ficha_id) SELECT $1, unnest($2::int[])',
        [instructor.user.usuario_id, ids.slice(0, 2)],
      );
      return ids;
    }

    async function limpiarFichas(ids) {
      await pool.query('DELETE FROM instructor_ficha WHERE ficha_id = ANY($1::int[])', [ids]);
      await pool.query('DELETE FROM fichas WHERE ficha_id = ANY($1::int[])', [ids]);
    }

    const datosArchivo = (ficha_id, archivo) => ({
      ficha_id,
      nombre: 'checklist-prueba.xlsx',
      contenido: archivo.toString('base64'),
      tieneEncabezado: true,
    });

    async function descargar(accion) {
      const respuesta = await get(accion)
        .buffer(true)
        .parse((stream, callback) => {
          const partes = [];
          stream.on('data', (parte) => partes.push(parte));
          stream.on('error', callback);
          stream.on('end', () => callback(null, Buffer.concat(partes)));
        });
      expect(respuesta.status).toBe(200);
      expect(respuesta.headers['content-type']).toBe(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      return respuesta.body;
    }

    it('valida la primera hoja, el mapeo y las filas antes de guardar', async () => {
      const fichas = await obtenerFichas();
      try {
        const archivo = await construirExcel([
          [2, ['Detalle', '', 6]],
          [4, ['', { formula: '1+1', result: 2 }, 2]],
        ]);
        const datos = datosArchivo(fichas[0], archivo);
        const previa = await post('importar/previa', datos);
        expect(previa.status).toBe(200);
        expect(previa.body.columnas.map(({ nombre }) => nombre)).toEqual([
          'Detalle',
          'Evidencia',
          'Etapa',
        ]);
        expect(previa.body.muestra.map(({ fila }) => fila)).toEqual([2, 4]);
        const invalido = datosArchivo(fichas[0], Buffer.from('Esto no es un Excel'));
        expect((await post('importar/previa', invalido)).status).toBe(400);
        expect((await post('importar/previa', { ...datos, ficha_id: fichas[2] })).status).toBe(403);
        expect(
          (await post('importar/previa', { ...datos, columnas: { ...columnas, fase: 2 } })).status,
        ).toBe(400);
        const filas = await post('importar/previa', { ...datos, columnas });
        expect(filas.body.items.map(({ fila, errores }) => [fila, errores.length])).toEqual([
          [2, 2],
          [4, 1],
        ]);
        const confirmacion = await post('importar', { ...datos, columnas });
        expect(confirmacion.status).toBe(400);
        const lista = await api
          .get(`/api/instructor/fichas/${fichas[0]}/lista-chequeo`)
          .set('Authorization', base());
        expect(lista.body).toMatchObject({ lista_id: null, items: [], importaciones: [] });
      } finally {
        await limpiarFichas(fichas);
      }
    });

    it('conserva el original, exporta los ítems en orden y serializa copias al mismo destino', async () => {
      const fichas = await obtenerFichas();
      const [origen, destino, ajena] = fichas;
      try {
        const original = await construirExcel([
          [2, ['Descripción', '=texto literal', 3]],
          [3, ['', 'Segunda', 1]],
        ]);
        const datos = { ...datosArchivo(origen, original), columnas };
        expect((await post('importar', { ...datos, ficha_id: ajena })).status).toBe(403);
        const importada = await post('importar', datos);
        expect(importada.status).toBe(201);
        const { lista_id, items, importaciones } = importada.body;
        expect(items.map(({ fase, orden, obligatorio }) => [fase, orden, obligatorio])).toEqual([
          [3, 1, true],
          [1, 2, true],
        ]);
        expect(await descargar(`${lista_id}/archivos/${importaciones[0].importacion_id}`)).toEqual(
          original,
        );
        const libro = new ExcelJS.Workbook();
        await libro.xlsx.load(await descargar(`${lista_id}/exportar`));
        const hoja = libro.worksheets[0];
        expect(hoja.getColumn(2).values.slice(2)).toEqual(['=texto literal', 'Segunda']);
        expect(hoja.getCell('B2').type).toBe(ExcelJS.ValueType.String);

        const otroInstructor = await login('rosa@zenda.com', 'Prueba123!');
        const otraAuth = `Bearer ${otroInstructor.token}`;
        expect(
          (await api.get(`${ruta}/${lista_id}/exportar`).set('Authorization', otraAuth)).status,
        ).toBe(403);
        expect(
          (
            await api
              .get(`${ruta}/${lista_id}/archivos/${importaciones[0].importacion_id}`)
              .set('Authorization', otraAuth)
          ).status,
        ).toBe(403);
        expect(
          (
            await api
              .post(`${ruta}/${lista_id}/copiar`)
              .set('Authorization', otraAuth)
              .send({ ficha_destino_id: destino })
          ).status,
        ).toBe(403);

        const copiar = (ficha_destino_id) => post(`${lista_id}/copiar`, { ficha_destino_id });
        expect((await copiar(ajena)).status).toBe(403);
        expect((await copiar(origen)).status).toBe(400);
        const resultados = await Promise.all([copiar(destino), copiar(destino)]);
        expect(resultados.map((r) => r.status).sort()).toEqual([201, 409]);
        const copia = resultados.find((r) => r.status === 201).body;
        expect(copia.lista_id).not.toBe(lista_id);
        expect(copia.importaciones).toEqual([]);
        expect(copia.items.map(({ item_id, ...item }) => item)).toEqual(
          items.map(({ item_id, ...item }) => item),
        );
        expect(copia.items[0].item_id).not.toBe(items[0].item_id);
        expect((await copiar(destino)).status).toBe(409);
      } finally {
        await limpiarFichas(fichas);
      }
    });
  });

  describe('HU-035: reporte académico en Excel', () => {
    const numeros = (hoja) => hoja.getColumn(1).values.slice(2);
    const encabezados = ['Fichas', 'Grupos', 'Aprendices', 'Fases', 'Evaluaciones'];
    const autorizacion = (sesion) => `Bearer ${sesion.token}`;
    const rutaInstructor = (id) => `/api/instructor/fichas/${id}/reporte`;
    const rutaCoordinador = '/api/coordinador/reporte';
    const buscarFicha = async (numero) => {
      const { rows } = await pool.query('SELECT ficha_id FROM fichas WHERE numero_ficha = $1', [
        numero,
      ]);
      return rows[0].ficha_id;
    };

    async function leerExcel(ruta, sesion) {
      const respuesta = await api
        .get(ruta)
        .set('Authorization', autorizacion(sesion))
        .buffer(true)
        .parse((stream, callback) => {
          const partes = [];
          stream.on('data', (parte) => partes.push(parte));
          stream.on('error', callback);
          stream.on('end', () => callback(null, Buffer.concat(partes)));
        });
      expect(respuesta.status).toBe(200);
      expect(respuesta.headers['content-type']).toBe(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      expect(respuesta.headers['content-disposition']).toMatch(/attachment;.*\.xlsx"/);
      const libro = new ExcelJS.Workbook();
      await libro.xlsx.load(respuesta.body);
      expect(libro.worksheets.map((hoja) => hoja.name)).toEqual(encabezados);
      for (const hoja of libro.worksheets) {
        expect(hoja.autoFilter).toBeTruthy();
        expect(hoja.views[0]).toMatchObject({ state: 'frozen', ySplit: 1 });
        for (let fila = 1; fila <= hoja.rowCount; fila++) {
          for (let columna = 1; columna <= hoja.columnCount; columna++) {
            const borde = hoja.getCell(fila, columna).border;
            const lado = { style: fila === 1 ? 'medium' : 'thin' };
            expect(borde).toMatchObject({ top: lado, left: lado, bottom: lado, right: lado });
          }
        }
      }
      return libro;
    }

    it('descarga grupos, aprendices, fases y resultados solo de la ficha del instructor', async () => {
      const id = await buscarFicha(2724285);
      const libro = await leerExcel(rutaInstructor(id), instructor);
      for (const hoja of libro.worksheets) {
        expect(numeros(hoja).length).toBeGreaterThan(0);
        expect(new Set(numeros(hoja))).toEqual(new Set([2724285]));
      }
      const fichas = libro.getWorksheet('Fichas');
      expect(fichas.getCell('B2').value).toBe('Análisis y Desarrollo de Software');
      expect(fichas.getCell('D2').value).toBeInstanceOf(Date);
      const grupos = libro.getWorksheet('Grupos');
      expect(fichas.getCell('F2').value).toBe(
        grupos.getColumn(4).values.filter((tipo) => tipo === 'Proyecto').length,
      );
      const aprendices = libro.getWorksheet('Aprendices');
      expect(fichas.getCell('G2').value).toBe(aprendices.rowCount - 1);
      const evaluaciones = libro.getWorksheet('Evaluaciones');
      expect(evaluaciones.getColumn(7).values).toContain('APROBADO');
      expect(evaluaciones.getCell('H2').value).toBeInstanceOf(Date);
      expect(
        aprendices.getColumn(5).values.some((valor) => typeof valor === 'number' && valor > 0),
      ).toBe(true);
      const casosUso = evaluaciones
        .getColumn(5)
        .values.flatMap((nombre, indice) => (nombre === 'Diagrama_Casos_Uso.pdf' ? [indice] : []));
      expect(casosUso).toHaveLength(1);
      expect(evaluaciones.getCell(casosUso[0], 7).value).toBe('APROBADO');

      const { rows } = await pool.query(
        `INSERT INTO evaluaciones (evidencia_id, instructor_id, resultado, fecha_evaluacion)
         SELECT evidencia_id, $1, 'REPROBADO', now() + interval '1 minute'
         FROM evidencias WHERE nombre_evidencia = 'Diagrama_Casos_Uso.pdf'
         RETURNING evaluacion_id`,
        [instructor.user.usuario_id],
      );
      try {
        const actualizado = await leerExcel(rutaInstructor(id), instructor);
        const detalle = actualizado.getWorksheet('Evaluaciones');
        const indice = detalle.getColumn(5).values.indexOf('Diagrama_Casos_Uso.pdf');
        expect(detalle.getCell(indice, 7).value).toBe('REPROBADO');
        const resumen = actualizado.getWorksheet('Aprendices');
        const aprendiz = resumen.getColumn(4).values.indexOf(detalle.getCell(indice, 6).value);
        expect(resumen.getCell(aprendiz, 6).value).toBe(1);
      } finally {
        await pool.query('DELETE FROM evaluaciones WHERE evaluacion_id = $1', [
          rows[0].evaluacion_id,
        ]);
      }
    });

    it('impide exportar fichas ajenas o vencidas y restringe Coordinación a ADSO', async () => {
      const coordinador = await login('maria@zenda.com', 'Prueba123!');
      const fichaAdso = await buscarFicha(2724310);
      const otraFicha = await buscarFicha(2724290);
      expect((await api.get(rutaInstructor(fichaAdso))).status).toBe(401);
      expect(
        (await api.get(rutaInstructor(fichaAdso)).set('Authorization', autorizacion(coordinador)))
          .status,
      ).toBe(403);
      expect(
        (await api.get(rutaCoordinador).set('Authorization', autorizacion(instructor))).status,
      ).toBe(403);
      expect(
        (
          await api
            .get(rutaCoordinador + '?ficha=1e2')
            .set('Authorization', autorizacion(coordinador))
        ).status,
      ).toBe(400);
      expect(
        (
          await api
            .get(rutaCoordinador + '?ficha=' + otraFicha)
            .set('Authorization', autorizacion(coordinador))
        ).status,
      ).toBe(404);

      const comprobarFueraDeAlcance = async () =>
        expect(
          (await api.get(rutaInstructor(otraFicha)).set('Authorization', autorizacion(instructor)))
            .status,
        ).toBe(404);
      await comprobarFueraDeAlcance();
      const { rows } = await pool.query(
        `INSERT INTO instructor_ficha (instructor_id, ficha_id, fecha_inicio, fecha_fin, estado)
         VALUES ($1, $2, '2024-01-01', '2024-02-01', 'Inactivo') RETURNING instructor_ficha_id`,
        [instructor.user.usuario_id, otraFicha],
      );
      try {
        await comprobarFueraDeAlcance();
      } finally {
        await pool.query('DELETE FROM instructor_ficha WHERE instructor_ficha_id = $1', [
          rows[0].instructor_ficha_id,
        ]);
      }
      const regional = await leerExcel(rutaCoordinador, coordinador);
      expect(numeros(regional.getWorksheet('Fichas'))).toEqual([2724285, 2724310]);
      for (const hoja of regional.worksheets) {
        expect(numeros(hoja).every((numero) => [2724285, 2724310].includes(numero))).toBe(true);
      }
      const filtrado = await leerExcel(rutaCoordinador + '?ficha=' + fichaAdso, coordinador);
      expect(numeros(filtrado.getWorksheet('Fichas'))).toEqual([2724310]);
      for (const hoja of filtrado.worksheets) {
        expect(numeros(hoja).every((numero) => numero === 2724310)).toBe(true);
      }
    });

    it('exporta texto de PostgreSQL con prefijos de fórmula sin interpretarlo ni truncarlo', async () => {
      const { rows } = await pool.query(
        `SELECT e.evidencia_id, e.nombre_evidencia FROM evidencias e
         JOIN carpetas c ON c.carpeta_id = e.carpeta_id
         JOIN fases fa ON fa.fase_id = c.fase_id
         JOIN proyectos p ON p.proyecto_id = fa.proyecto_id
         JOIN grupos g ON g.grupo_id = p.grupo_id
         JOIN fichas f ON f.ficha_id = g.ficha_id
         WHERE f.numero_ficha = 2724285
           AND EXISTS (SELECT 1 FROM evaluaciones ev WHERE ev.evidencia_id = e.evidencia_id)
         ORDER BY e.evidencia_id LIMIT 1`,
      );
      expect(rows).toHaveLength(1);
      const [evidencia] = rows;
      const textos = ['=1+1', '+123', '-456', '@SUMA(1)'].map(
        (valor) => valor + ' áéíóú '.repeat(25),
      );
      try {
        const ruta = rutaInstructor(await buscarFicha(2724285));
        for (const texto of textos) {
          await pool.query('UPDATE evidencias SET nombre_evidencia = $1 WHERE evidencia_id = $2', [
            texto,
            evidencia.evidencia_id,
          ]);
          const libro = await leerExcel(ruta, instructor);
          const hoja = libro.getWorksheet('Evaluaciones');
          const indice = hoja.getColumn(5).values.indexOf(texto);
          expect(indice).toBeGreaterThan(1);
          const celda = hoja.getCell(indice, 5);
          expect(celda.type).toBe(ExcelJS.ValueType.String);
          expect(celda.formula).toBeUndefined();
        }
      } finally {
        await pool.query('UPDATE evidencias SET nombre_evidencia = $1 WHERE evidencia_id = $2', [
          evidencia.nombre_evidencia,
          evidencia.evidencia_id,
        ]);
      }
    });
  });

  describe('HU-008: carga masiva de usuarios', () => {
    const prefijo = `hu008-${sufijo}`;
    const doc = () => String(crypto.randomInt(3_000_000_000, 9_000_000_000));
    const correo = (nombre) => `${prefijo}-${nombre}@soy.sena.edu.co`;
    const encabezado = 'correo,rol,nombre,apellido,numero_ficha,numero_documento,tipo_documento';
    const fila = (email, numero, ficha = '2724285') =>
      `${email},APRENDIZ,Ana,Prueba,${ficha},${numero},CC`;
    const csv = (...filas) => [encabezado, ...filas].join('\r\n');
    const enviar = (ruta, body, token = admin.token) =>
      api.post(`/api/users/bulk${ruta}`).set('Authorization', `Bearer ${token}`).send(body);
    const importar = (archivo) => enviar('', { csv: archivo, password: ADMIN_PASSWORD });

    it('descarga las dos plantillas y procesa altas con Excel y CSV de punto y coma', async () => {
      const headers = { Authorization: `Bearer ${admin.token}` };
      const csvPlantilla = await api.get('/api/users/bulk/plantilla/csv').set(headers);
      expect(csvPlantilla.status).toBe(200);
      expect(csvPlantilla.text).toContain('nombre;apellido;correo');
      const url = '/api/users/bulk/plantilla/xlsx';
      expect((await api.get(url).set('Authorization', `Bearer ${instructor.token}`)).status).toBe(
        403,
      );
      const plantilla = await api
        .get(url)
        .set(headers)
        .buffer(true)
        .parse((res, fin) => {
          const partes = [];
          res.on('data', (parte) => partes.push(parte));
          res.once('end', () => fin(null, Buffer.concat(partes)));
          res.once('error', fin);
        });
      expect(plantilla.status).toBe(200);
      const libro = new ExcelJS.Workbook();
      await libro.xlsx.load(plantilla.body);
      const email = correo('excel');
      libro.worksheets[0].getCell('C2').value = email;
      libro.worksheets[0].getCell('E2').value = doc();
      const excel = {
        nombre: 'usuarios.xlsx',
        contenido: Buffer.from(await libro.xlsx.writeBuffer()).toString('base64'),
      };
      expect((await enviar('/preview', { excel })).body.validas).toBe(1);
      const alta = await enviar('', { excel, password: ADMIN_PASSWORD });
      expect(alta.status).toBe(200);
      expect(alta.body.creados).toBe(1);
      expect((await pool.query('SELECT 1 FROM usuarios WHERE correo=$1', [email])).rowCount).toBe(
        1,
      );
      const archivo = [encabezado, fila(correo('regional'), doc())]
        .join('\r\n')
        .replaceAll(',', ';');
      expect((await importar(archivo)).body.creados).toBe(1);
    });

    it('rechaza JSON inválido sin registrar la contraseña incluida en el cuerpo', async () => {
      const registrar = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        const respuesta = await api
          .post('/api/users/bulk')
          .set('Authorization', `Bearer ${admin.token}`)
          .type('json')
          .send('{"password":"valor-ficticio",');
        expect(respuesta.status).toBe(400);
        expect(registrar).not.toHaveBeenCalled();
      } finally {
        registrar.mockRestore();
      }
    });

    it('valida la vista previa por encabezado y fila, informa rechazos y permite recuperar el acceso', async () => {
      const email = correo('valida');
      const numero = doc();
      const emailInstructor = `${prefijo}-instructor@example.invalid`;
      const archivo = csv(
        `${email},APRENDIZ,"Ana, ""Naná""\nMaría",Prueba,2724285,${numero},CC`,
        '',
        fila(email.toUpperCase(), doc()),
        fila(correo('documento'), numero),
        fila(correo('sin-ficha'), doc(), '999999999'),
        'incompleta',
        `${emailInstructor},INSTRUCTOR,Inés,Prueba,2724285,${doc()},CC`,
      );
      expect((await enviar('/preview', { csv: archivo }, instructor.token)).status).toBe(403);
      expect((await enviar('', { csv: archivo, password: 'incorrecta' })).status).toBe(401);
      const previa = await enviar('/preview', { csv: archivo });
      expect(previa.status).toBe(200);
      expect(previa.body).toMatchObject({ creados: 0, validas: 2, rechazadas: 4 });
      expect(previa.body.filas.map((item) => item.fila)).toEqual([2, 5, 6, 7, 8, 9]);
      expect(previa.body.filas[0].nombre).toBe('Ana, "Naná"\nMaría');
      expect(previa.body.filas[1].errores).toContain('Correo repetido en el CSV');
      expect(previa.body.filas[2].errores).toContain('Documento repetido en el CSV');
      expect(previa.body.filas[3].errores).toContain('La ficha indicada no existe');
      expect(previa.body.filas[4].errores).toContain('Cantidad de columnas incorrecta');
      expect((await pool.query('SELECT 1 FROM usuarios WHERE correo = $1', [email])).rowCount).toBe(
        0,
      );
      expect(
        (await enviar('/preview', { csv: archivo.replace('correo,', 'password,') })).status,
      ).toBe(400);

      const alta = await importar(archivo);
      expect(alta.status).toBe(200);
      expect(alta.body).toMatchObject({ creados: 2, rechazadas: 4 });
      expect(alta.body.filas[0]).not.toHaveProperty('contrasena');
      const repetido = await importar(archivo);
      expect(repetido.body).toMatchObject({ creados: 0, rechazadas: 6 });
      expect(repetido.body.filas[0].errores).toContain('El correo ya está registrado');
      expect(repetido.body.filas[0].errores).toContain('El documento ya está registrado');

      const listado = await api.get('/api/users').set('Authorization', `Bearer ${admin.token}`);
      expect(listado.body.find((usuario) => usuario.correo === email).ficha).toBe(2724285);
      expect(listado.body.find((usuario) => usuario.correo === emailInstructor).fichas).toEqual([
        2724285,
      ]);

      const envio = vi.spyOn(mailer, 'enviarCorreoRecuperacion').mockResolvedValue();
      try {
        const solicitud = await api.post('/api/auth/forgot-password').send({ correo: email });
        expect(solicitud.status).toBe(200);
        expect(envio).toHaveBeenCalledWith(email, expect.any(String));
        const [, token] = envio.mock.calls[0];
        const contrasena = 'NuevaClaveHU008!';
        expect(
          (await api.post('/api/auth/reset-password').send({ token, contrasena })).status,
        ).toBe(200);
        expect((await login(email, contrasena)).user.correo).toBe(email);
      } finally {
        envio.mockRestore();
      }
    });

    it('serializa envíos simultáneos con el mismo correo y con el mismo documento', async () => {
      const numero = doc();
      const original = csv(fila(correo('simultaneo'), numero));
      const otroCorreo = csv(fila(correo('mismo-doc'), numero));
      const respuestas = await Promise.all([
        importar(original),
        importar(original),
        importar(otroCorreo),
      ]);
      expect(respuestas.map((respuesta) => respuesta.status)).toEqual([200, 200, 200]);
      expect(respuestas.map((respuesta) => respuesta.body.creados).sort()).toEqual([0, 0, 1]);
      const existentes = await pool.query(
        'SELECT correo FROM usuarios WHERE tipo_documento = $1 AND numero_documento = $2',
        ['CC', numero],
      );
      expect(existentes.rowCount).toBe(1);
    });

    it('revierte un alta anterior y sus vínculos si falla el segundo INSERT', async () => {
      const emails = [correo('rollback-1'), correo('rollback-2')];
      const conectar = pool.connect.bind(pool);
      let inserciones = 0;
      const spy = vi.spyOn(pool, 'connect').mockImplementation(async function (...args) {
        if (args.length) return conectar(...args);
        const client = await conectar();
        const query = client.query;
        const release = client.release;
        client.query = function (sql, ...params) {
          if (
            typeof sql === 'string' &&
            sql.includes('INSERT INTO usuarios') &&
            ++inserciones === 2
          ) {
            return query.call(this, 'SELECT 1 / 0');
          }
          return query.call(this, sql, ...params);
        };
        client.release = function (...params) {
          client.query = query;
          return release.apply(this, params);
        };
        return client;
      });
      try {
        const respuesta = await importar(csv(...emails.map((email) => fila(email, doc()))));
        expect(respuesta.status).toBe(500);
        expect(inserciones).toBe(2);
        expect(respuesta.body.message).toBe('No se pudo completar la importación de usuarios');
      } finally {
        spy.mockRestore();
      }
      expect(
        (await pool.query('SELECT 1 FROM usuarios WHERE correo = ANY($1)', [emails])).rowCount,
      ).toBe(0);
    });
  });

  it('HU-012: exige rol y contraseña de administrador para cada operación', async () => {
    const solicitudes = [
      () => api.post('/api/programas'),
      () => api.put('/api/programas/1'),
      () => api.delete('/api/programas/1'),
    ];

    for (const solicitar of solicitudes) {
      expect((await solicitar()).status).toBe(401);
      expect((await solicitar().set('Authorization', `Bearer ${instructor.token}`)).status).toBe(
        403,
      );
      expect(
        (await solicitar().set('Authorization', `Bearer ${admin.token}`).send({})).status,
      ).toBe(400);
      expect(
        (
          await solicitar()
            .set('Authorization', `Bearer ${admin.token}`)
            .send({ password: 'incorrecta' })
        ).status,
      ).toBe(401);
    }
  });

  it('HU-012: crea, edita y elimina programas, protegiendo la relación con fichas', async () => {
    const auth = `Bearer ${admin.token}`;
    const codigo = crypto.randomInt(1_000_000_000, 1_500_000_000);
    const datos = {
      codigo_programa: String(codigo),
      nombre_programa: '  Programa HU-012  ',
      password: ADMIN_PASSWORD,
    };
    const crear = (body) => api.post('/api/programas').set('Authorization', auth).send(body);

    for (const cambios of [
      { codigo_programa: '1e6' },
      { codigo_programa: 2147483648 },
      { nombre_programa: '  ' },
      { nombre_programa: 'a'.repeat(221) },
    ]) {
      expect((await crear({ ...datos, ...cambios })).status).toBe(400);
    }

    const alta = await crear(datos);
    expect(alta.status).toBe(201);
    const programa = alta.body.programa;
    expect(programa).toMatchObject({ codigo_programa: codigo, nombre_programa: 'Programa HU-012' });
    expect(alta.body.programas).toContainEqual(programa);
    expect((await crear({ ...datos, codigo_programa: `0${codigo}` })).body.message).toMatch(
      /ya existe/,
    );

    const ruta = `/api/programas/${programa.programa_id}`;
    const editar = (body) => api.put(ruta).set('Authorization', auth).send(body);
    const borrar = () =>
      api.delete(ruta).set('Authorization', auth).send({ password: ADMIN_PASSWORD });
    const lista = await api.get('/api/fichas/programas').set('Authorization', auth);
    expect(lista.status).toBe(200);
    expect(lista.body).toContainEqual(programa);

    const duplicado = await editar({ ...datos, codigo_programa: 2338 });
    expect(duplicado.status).toBe(400);
    expect(duplicado.body.message).toMatch(/ya existe/);
    const actualizacion = await editar({
      ...datos,
      codigo_programa: codigo + 1,
      nombre_programa: 'Programa actualizado',
    });
    expect(actualizacion.status).toBe(200);
    expect(actualizacion.body.programa).toEqual({
      ...programa,
      codigo_programa: codigo + 1,
      nombre_programa: 'Programa actualizado',
    });

    const ficha = await api
      .post('/api/fichas')
      .set('Authorization', auth)
      .send({
        codigo_programa: codigo + 1,
        numero_ficha: codigo,
        fecha_inicio: '2026-01-01',
        fecha_fin: '2026-12-31',
        jornada: 'Diurna',
        password: ADMIN_PASSWORD,
      });
    expect(ficha.status).toBe(201);
    const creada = ficha.body.fichas.find((item) => item.numero_ficha === codigo);
    expect(creada.programa_id).toBe(programa.programa_id);

    const bloqueo = await borrar();
    expect(bloqueo.status).toBe(409);
    expect(bloqueo.body.message).toMatch(/fichas asociadas/);
    const borrarFicha = await api
      .delete(`/api/fichas/${creada.ficha_id}`)
      .set('Authorization', auth)
      .send({ password: ADMIN_PASSWORD });
    expect(borrarFicha.status).toBe(200);
    const baja = await borrar();
    expect(baja.status).toBe(200);
    expect(baja.body.programas).not.toContainEqual(actualizacion.body.programa);
    expect((await borrar()).status).toBe(404);
  });

  it('HU-012: conserva el código y el registro del programa ADSO', async () => {
    const auth = `Bearer ${admin.token}`;
    const lista = await api.get('/api/fichas/programas').set('Authorization', auth);
    const adso = lista.body.find((programa) => programa.codigo_programa === 2338);
    const ruta = `/api/programas/${adso.programa_id}`;
    const datos = { nombre_programa: adso.nombre_programa, password: ADMIN_PASSWORD };
    const cambio = await api
      .put(ruta)
      .set('Authorization', auth)
      .send({ ...datos, codigo_programa: 2339 });
    expect(cambio.status).toBe(409);
    expect(cambio.body.message).toMatch(/código del programa ADSO/);
    const edicion = await api
      .put(ruta)
      .set('Authorization', auth)
      .send({ ...datos, codigo_programa: 2338 });
    expect(edicion.status).toBe(200);
    expect(edicion.body.programa).toEqual(adso);
    const baja = await api
      .delete(ruta)
      .set('Authorization', auth)
      .send({ password: ADMIN_PASSWORD });
    expect(baja.status).toBe(409);
    expect(baja.body.message).toMatch(/programa ADSO/);
  });

  it('muestra en Admin e Instructor la ficha elegida en registro público y en alta administrativa', async () => {
    const ficha = 2724310;
    const publico = await registrarAprendiz({ ficha: String(ficha) });
    const alta = await api
      .post('/api/users')
      .set('Authorization', 'Bearer ' + admin.token)
      .send({
        nombre: 'Alta',
        apellido: 'Ficha',
        correo: 'alta-' + sufijo + '@soy.sena.edu.co',
        tipo_documento: 'PPT',
        numero_documento: String(crypto.randomInt(1000000000, 2000000000)),
        rol: 'APRENDIZ',
        userPassword: 'Prueba123!',
        password: ADMIN_PASSWORD,
        ficha,
      });
    expect(alta.status).toBe(201);
    const ids = [publico.user.usuario_id, alta.body.user.usuario_id];
    const users = await api.get('/api/users').set('Authorization', 'Bearer ' + admin.token);
    for (const id of ids) expect(users.body.find((u) => u.usuario_id === id)?.ficha).toBe(ficha);
    const asignadas = await api
      .get('/api/instructor/fichas')
      .set('Authorization', 'Bearer ' + instructor.token);
    for (const f of asignadas.body) {
      const listado = await api
        .get('/api/instructor/fichas/' + f.ficha_id + '/aprendices')
        .set('Authorization', 'Bearer ' + instructor.token);
      expect(listado.status).toBe(200);
      for (const id of ids)
        expect(listado.body.some((u) => u.usuario_id === id)).toBe(f.numero_ficha === ficha);
    }
  });

  it('HU-001: registro con correo institucional, documento y cuatro aceptaciones', async () => {
    const base = {
      nombre: 'Ana',
      apellido: 'Legal',
      correo: `legal${sufijo}@soy.sena.edu.co`,
      tipo_documento: 'CC',
      numero_documento: '2011111111',
      password: 'Prueba123!',
      numero_ficha: '2724285',
    };

    const sinAceptaciones = await api.post('/api/auth/register').send(base);
    expect(sinAceptaciones.status).toBe(400);

    const correoInvalido = await api.post('/api/auth/register').send({
      ...base,
      correo: '@soy.sena.edu.co',
      acepta_terminos: true,
      acepta_privacidad: true,
      acepta_cookies: true,
      acepta_tratamiento_datos: true,
    });
    expect(correoInvalido.status).toBe(400);

    const tipoInvalido = await api.post('/api/auth/register').send({
      ...base,
      correo: `legal${sufijo}b@soy.sena.edu.co`,
      tipo_documento: 'OTRO',
      acepta_terminos: true,
      acepta_privacidad: true,
      acepta_cookies: true,
      acepta_tratamiento_datos: true,
    });
    expect(tipoInvalido.status).toBe(400);

    lider = await registrarAprendiz();
    expect(lider.token).toBeTruthy();
    expect(lider.user.rol).toBe('APRENDIZ');
  });

  it('RS-006: honeypot, verificación de correo y bloqueo de login sin verificar', async () => {
    contador += 1;
    const correo = `verifica${sufijo}${contador}@soy.sena.edu.co`;
    const base = {
      nombre: 'Vera',
      apellido: 'Verificación',
      correo,
      tipo_documento: 'CC',
      numero_documento: String(2020000000 + contador),
      password: 'Prueba123!',
      numero_ficha: '2724285',
      acepta_terminos: true,
      acepta_privacidad: true,
      acepta_cookies: true,
      acepta_tratamiento_datos: true,
    };

    // El campo trampa rechaza al bot y no deja ninguna cuenta creada.
    const bot = await api
      .post('/api/auth/register')
      .send({ ...base, sitio_web: 'https://spam.example' });
    expect(bot.status).toBe(400);
    const cuentaBot = await pool.query('SELECT 1 FROM usuarios WHERE correo = $1', [correo]);
    expect(cuentaBot.rowCount).toBe(0);

    // Registro real: sin token de sesión y pendiente de verificación.
    const registro = await api.post('/api/auth/register').send(base);
    expect(registro.status).toBe(201);
    expect(registro.body.token).toBeUndefined();
    expect(registro.body.requiere_verificacion).toBe(true);
    expect(registro.body.user.correo_verificado).toBe(false);

    const usuarioId = registro.body.user.usuario_id;

    const bloqueado = await api
      .post('/api/auth/login')
      .set(authHeaders)
      .send({ correo, password: 'Prueba123!' });
    expect(bloqueado.status).toBe(403);
    expect(bloqueado.body.codigo).toBe('CORREO_NO_VERIFICADO');

    // No hay correo saliente en pruebas: se inserta un token conocido.
    const token = jwt.sign({ usuario_id: usuarioId, correo, purpose: 'verify' }, env.jwtSecret, {
      expiresIn: '24h',
    });
    await pool.query('DELETE FROM verificacion_correo WHERE usuario_id = $1', [usuarioId]);
    await pool.query(
      `INSERT INTO verificacion_correo (usuario_id, token_hash, expira_en)
       VALUES ($1, $2, now() + interval '24 hours')`,
      [usuarioId, hashToken(token)],
    );

    // Un token de sesión no sirve para verificar el correo.
    const sesionComoToken = await api.post('/api/auth/verify-email').send({ token: lider.token });
    expect(sesionComoToken.status).toBe(400);

    const verificado = await api.post('/api/auth/verify-email').send({ token });
    expect(verificado.status).toBe(200);

    const segundoUso = await api.post('/api/auth/verify-email').send({ token });
    expect(segundoUso.status).toBe(400);

    const sesion = await login(correo, 'Prueba123!');
    expect(sesion.user.correo_verificado).toBe(true);
  });

  it('HU-014/HU-015: cupo, unión por código y ficha del aprendiz', async () => {
    const creacion = await api
      .post('/api/aprendiz/proyectos')
      .set('Authorization', `Bearer ${lider.token}`)
      .send({
        nombre_grupo: 'Equipo Integración',
        nombre_proyecto: 'Proyecto de integración',
        descripcion: 'Descripción del proyecto de integración',
        problema: 'Problema de integración',
        objetivo: 'Objetivo de integración',
        alcance: 'Alcance de integración',
        tecnologias: 'Node.js, PostgreSQL',
        fecha_inicio: '2026-01-10',
        fecha_fin_estimada: '2026-06-10',
        cupo_maximo: 1,
      });

    expect(creacion.status).toBe(201);
    expect(creacion.body.codigo_grupo).toMatch(/^PRY-[A-F0-9]{10}$/);
    proyecto = creacion.body;

    const segundoRegistro = await registrarAprendiz();
    segundo = segundoRegistro;

    const lleno = await api
      .post('/api/aprendiz/proyectos/unirse')
      .set('Authorization', `Bearer ${segundo.token}`)
      .send({ codigo_grupo: proyecto.codigo_grupo });
    expect(lleno.status).toBe(400);

    const cambiaCupo = await api
      .put('/api/aprendiz/proyectos/mio/cupo')
      .set('Authorization', `Bearer ${lider.token}`)
      .send({ cupo_maximo: 2 });
    expect(cambiaCupo.status).toBe(200);
    expect(cambiaCupo.body.cupo_maximo).toBe(2);

    const unido = await api
      .post('/api/aprendiz/proyectos/unirse')
      .set('Authorization', `Bearer ${segundo.token}`)
      .send({ codigo_grupo: proyecto.codigo_grupo });
    expect(unido.status).toBe(200);

    ajeno = await registrarAprendiz({ ficha: '2724310' });
    const otraFicha = await api
      .post('/api/aprendiz/proyectos/unirse')
      .set('Authorization', `Bearer ${ajeno.token}`)
      .send({ codigo_grupo: proyecto.codigo_grupo });
    expect(otraFicha.status).toBe(403);
  });

  it('HU-023/HU-024/HU-025: cascada, aprobación en bloque, historial y progreso', async () => {
    const mio = await api
      .get('/api/aprendiz/proyectos/mio')
      .set('Authorization', `Bearer ${lider.token}`);
    expect(mio.status).toBe(200);
    fase = mio.body.fases.find((f) => f.numero_fase === 1);
    expect(fase).toBeTruthy();

    const carpeta = await api
      .post(`/api/aprendiz/proyectos/fases/${fase.fase_id}/carpetas`)
      .set('Authorization', `Bearer ${lider.token}`)
      .send({ nombre_carpeta: 'Carpeta de integración' });
    expect(carpeta.status).toBe(201);
    carpetaId = carpeta.body.carpeta_id;

    evidenciaIds = [];
    for (let i = 1; i <= 2; i += 1) {
      const evidencia = await api
        .post(`/api/aprendiz/proyectos/carpetas/${carpetaId}/evidencias`)
        .set('Authorization', `Bearer ${segundo.token}`)
        .send({
          nombre_evidencia: `Evidencia ${i}`,
          tipo_evidencia: 'Enlace',
          ubicacion: `https://example.com/evidencia-${i}`,
        });
      expect(evidencia.status).toBe(201);
      evidenciaIds.push(evidencia.body.evidencia_id);
    }

    const listadoInicial = await api
      .get(`/api/instructor/fases/${fase.fase_id}/carpetas`)
      .set('Authorization', `Bearer ${instructor.token}`);
    expect(listadoInicial.status).toBe(200);
    expect(listadoInicial.body.estado_fase).toBe('En revisión');
    expect(listadoInicial.body.progreso.total).toBe(2);
    expect(listadoInicial.body.progreso.aprobadas).toBe(0);
    expect(listadoInicial.body.progreso.carpetas_total).toBe(1);

    const aprobacion = await api
      .post(`/api/instructor/carpetas/${carpetaId}/aprobar`)
      .set('Authorization', `Bearer ${instructor.token}`)
      .send({});
    expect(aprobacion.status).toBe(200);
    expect(aprobacion.body.evidencias_aprobadas).toBe(2);
    expect(aprobacion.body.estado_carpeta).toBe('Aprobada');
    expect(aprobacion.body.estado_fase).toBe('Aprobada');

    const reprobacion = await api
      .post(`/api/instructor/evidencias/${evidenciaIds[0]}/evaluar`)
      .set('Authorization', `Bearer ${instructor.token}`)
      .send({ resultado: 'REPROBADO' });
    expect(reprobacion.status).toBe(200);
    expect(reprobacion.body.estado_carpeta).toBe('Desaprobada');
    expect(reprobacion.body.estado_fase).toBe('Desaprobada');

    const reAprobacion = await api
      .post(`/api/instructor/carpetas/${carpetaId}/aprobar`)
      .set('Authorization', `Bearer ${instructor.token}`)
      .send({});
    expect(reAprobacion.status).toBe(200);
    expect(reAprobacion.body.evidencias_aprobadas).toBe(1);
    expect(reAprobacion.body.estado_carpeta).toBe('Aprobada');

    // Se conserva todo el historial: 2 de la primera aprobación, 1 reprobado
    // y 1 de la re-aprobación.
    const historial = await pool.query(
      `SELECT count(*)::int AS total
       FROM evaluaciones
       WHERE evidencia_id = ANY($1::int[])`,
      [evidenciaIds],
    );
    expect(historial.rows[0].total).toBe(4);

    const listadoFinal = await api
      .get(`/api/aprendiz/proyectos/fases/${fase.fase_id}/carpetas`)
      .set('Authorization', `Bearer ${segundo.token}`);
    expect(listadoFinal.status).toBe(200);
    expect(listadoFinal.body.estado_fase).toBe('Aprobada');
    expect(listadoFinal.body.progreso.porcentaje).toBe(100);
    expect(listadoFinal.body.progreso.carpetas_aprobadas).toBe(1);
    expect(listadoFinal.body.progreso.carpetas_total).toBe(1);
  });

  it('RN-018: una carpeta con evidencia mixta queda En revisión, no Aprobada', async () => {
    const carpeta = await api
      .post(`/api/aprendiz/proyectos/fases/${fase.fase_id}/carpetas`)
      .set('Authorization', `Bearer ${lider.token}`)
      .send({ nombre_carpeta: 'Carpeta mixta' });
    expect(carpeta.status).toBe(201);

    const ids = [];
    for (let i = 1; i <= 2; i += 1) {
      const evidencia = await api
        .post(`/api/aprendiz/proyectos/carpetas/${carpeta.body.carpeta_id}/evidencias`)
        .set('Authorization', `Bearer ${segundo.token}`)
        .send({
          nombre_evidencia: `Evidencia mixta ${i}`,
          tipo_evidencia: 'Enlace',
          ubicacion: `https://example.com/mixta-${i}`,
        });
      expect(evidencia.status).toBe(201);
      ids.push(evidencia.body.evidencia_id);
    }

    // Se aprueba solo una de las dos: la otra sigue sin evaluar.
    const aprobada = await api
      .post(`/api/instructor/evidencias/${ids[0]}/evaluar`)
      .set('Authorization', `Bearer ${instructor.token}`)
      .send({ resultado: 'APROBADO' });
    expect(aprobada.status).toBe(200);
    expect(aprobada.body.estado_carpeta).toBe('En revisión');
    expect(aprobada.body.estado_fase).toBe('En revisión');

    const listado = await api
      .get(`/api/instructor/fases/${fase.fase_id}/carpetas`)
      .set('Authorization', `Bearer ${instructor.token}`);
    expect(listado.status).toBe(200);

    const mixta = listado.body.carpetas.find((c) => c.carpeta_id === carpeta.body.carpeta_id);
    expect(mixta.estado_carpeta).toBe('En revisión');
    expect(listado.body.estado_fase).toBe('En revisión');

    // Fase: 3 de 4 evidencias aprobadas y 1 de 2 carpetas aprobadas.
    expect(listado.body.progreso.total).toBe(4);
    expect(listado.body.progreso.aprobadas).toBe(3);
    expect(listado.body.progreso.sinEvaluar).toBe(1);
    expect(listado.body.progreso.porcentaje).toBe(75);
    expect(listado.body.progreso.carpetas_aprobadas).toBe(1);
    expect(listado.body.progreso.carpetas_total).toBe(2);
  });

  it('HU-019: carpetas de una fase con validación de nombre, fase y pertenencia', async () => {
    const mio = await api
      .get('/api/aprendiz/proyectos/mio')
      .set('Authorization', `Bearer ${segundo.token}`);
    expect(mio.status).toBe(200);
    const faseDos = mio.body.fases.find((f) => f.numero_fase === 2);
    expect(faseDos).toBeTruthy();

    // CA-019.2: el nombre es obligatorio y tiene un máximo de 150 caracteres.
    const sinNombre = await api
      .post(`/api/aprendiz/proyectos/fases/${faseDos.fase_id}/carpetas`)
      .set('Authorization', `Bearer ${lider.token}`)
      .send({ nombre_carpeta: '   ' });
    expect(sinNombre.status).toBe(400);
    expect(sinNombre.body.message).toBe('El nombre de la carpeta es obligatorio');

    const nombreLargo = await api
      .post(`/api/aprendiz/proyectos/fases/${faseDos.fase_id}/carpetas`)
      .set('Authorization', `Bearer ${lider.token}`)
      .send({ nombre_carpeta: 'x'.repeat(151) });
    expect(nombreLargo.status).toBe(400);
    expect(nombreLargo.body.message).toContain('150 caracteres');

    // RF-019: una fase inexistente responde 404, no 403.
    const faseInexistente = await api
      .post('/api/aprendiz/proyectos/fases/99999999/carpetas')
      .set('Authorization', `Bearer ${lider.token}`)
      .send({ nombre_carpeta: 'Carpeta fantasma' });
    expect(faseInexistente.status).toBe(404);
    expect(faseInexistente.body.message).toBe('Fase no encontrada');

    // CA-019.4: una fase de otro grupo responde 403.
    const faseAjena = await api
      .post(`/api/aprendiz/proyectos/fases/${faseDos.fase_id}/carpetas`)
      .set('Authorization', `Bearer ${ajeno.token}`)
      .send({ nombre_carpeta: 'Carpeta ajena' });
    expect(faseAjena.status).toBe(403);

    // CA-019.3: cualquier integrante activo puede crear la carpeta, no solo el líder.
    const creada = await api
      .post(`/api/aprendiz/proyectos/fases/${faseDos.fase_id}/carpetas`)
      .set('Authorization', `Bearer ${segundo.token}`)
      .send({ nombre_carpeta: 'Carpeta del integrante' });
    expect(creada.status).toBe(201);
    expect(creada.body.nombre_carpeta).toBe('Carpeta del integrante');

    const listado = await api
      .get(`/api/aprendiz/proyectos/fases/${faseDos.fase_id}/carpetas`)
      .set('Authorization', `Bearer ${lider.token}`);
    expect(listado.status).toBe(200);
    expect(listado.body.carpetas.some((c) => c.carpeta_id === creada.body.carpeta_id)).toBe(true);
  });

  it('HU-026: una observación puede asociarse a una evidencia del proyecto', async () => {
    const creacion = await api
      .post(`/api/instructor/proyectos/${proyecto.proyecto_id}/observaciones`)
      .set('Authorization', `Bearer ${instructor.token}`)
      .send({
        titulo: 'Revisar esta evidencia',
        descripcion: 'La evidencia requiere un ajuste antes de la entrega final.',
        evidencia_id: evidenciaIds[0],
      });
    expect(creacion.status).toBe(201);

    const consulta = await api
      .get('/api/aprendiz/proyectos/observaciones')
      .set('Authorization', `Bearer ${segundo.token}`);
    expect(consulta.status).toBe(200);
    const observacion = consulta.body.find(
      (o) => o.observacion_id === creacion.body.observacion_id,
    );
    expect(observacion).toBeTruthy();
    expect(observacion.evidencia_id).toBe(evidenciaIds[0]);
    expect(observacion.nombre_evidencia).toBe('Evidencia 1');
  });

  it('HU-011: reasignar fichas conserva el historial del instructor', async () => {
    contador += 1;
    const correo = `instructor${sufijo}@zenda.com`;
    const creado = await api
      .post('/api/users')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        nombre: 'Instructor',
        apellido: 'Integración',
        correo,
        tipo_documento: 'CC',
        numero_documento: String(3000000000 + contador),
        rol: 'INSTRUCTOR',
        fichas: ['2724285', '2724310'],
        userPassword: 'Instructor123!',
        password: 'Admin123!',
      });
    expect(creado.status).toBe(201);
    const instructorId = creado.body.user.usuario_id;

    const cambio = await api
      .put(`/api/users/${instructorId}/fichas`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ fichas: ['2724285'], password: 'Admin123!' });
    expect(cambio.status).toBe(200);

    const historial = await pool.query(
      `SELECT ficha_id, fecha_fin, estado
       FROM instructor_ficha
       WHERE instructor_id = $1
       ORDER BY instructor_ficha_id`,
      [instructorId],
    );
    expect(historial.rows).toHaveLength(2);
    expect(historial.rows.filter((fila) => fila.fecha_fin === null)).toHaveLength(1);
    expect(historial.rows.filter((fila) => fila.estado === 'Inactivo')).toHaveLength(1);
  });

  it('RF-028: la fecha límite de una tarea no puede ser anterior al inicio', async () => {
    const invalida = await api
      .post('/api/aprendiz/proyectos/tareas')
      .set('Authorization', `Bearer ${lider.token}`)
      .send({
        titulo: 'Tarea con fechas invertidas',
        responsable_id: segundo.user.usuario_id,
        fecha_inicio: '2026-05-10',
        fecha_limite: '2026-05-01',
      });
    expect(invalida.status).toBe(400);
    expect(invalida.body.message).toBe(
      'La fecha límite no puede ser anterior a la fecha de inicio',
    );

    const valida = await api
      .post('/api/aprendiz/proyectos/tareas')
      .set('Authorization', `Bearer ${lider.token}`)
      .send({
        titulo: 'Tarea con fechas correctas',
        responsable_id: segundo.user.usuario_id,
        fecha_inicio: '2026-05-01',
        fecha_limite: '2026-05-10',
      });
    expect(valida.status).toBe(201);
    expect(valida.body.tarea_id).toBeTruthy();
  });

  it('HU-033: la alerta de 15 días usa actividad real, no un porcentaje', async () => {
    const coordinador = await login('maria@zenda.com', 'Prueba123!');

    const base = await api
      .get('/api/coordinador/dashboard')
      .set('Authorization', `Bearer ${coordinador.token}`);
    expect(base.status).toBe(200);
    const inicial = base.body.totales.proyectos_sin_actividad;
    expect(Number.isInteger(inicial)).toBe(true);

    // Proyecto nuevo con fecha de inicio antigua y sin evidencias: debe alertar.
    const nuevo = await registrarAprendiz();
    const inicio = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const fin = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const creacion = await api
      .post('/api/aprendiz/proyectos')
      .set('Authorization', `Bearer ${nuevo.token}`)
      .send({
        nombre_grupo: 'Grupo alerta 15 días',
        nombre_proyecto: 'Proyecto sin actividad reciente',
        descripcion: 'Proyecto para probar la alerta de 15 días',
        problema: 'Problema de prueba',
        objetivo: 'Objetivo de prueba',
        alcance: 'Alcance de prueba',
        tecnologias: 'Node.js, PostgreSQL',
        fecha_inicio: inicio,
        fecha_fin_estimada: fin,
        cupo_maximo: 2,
      });
    expect(creacion.status).toBe(201);

    const conAlerta = await api
      .get('/api/coordinador/dashboard')
      .set('Authorization', `Bearer ${coordinador.token}`);
    expect(conAlerta.body.totales.proyectos_sin_actividad).toBe(inicial + 1);

    // Con una evidencia reciente, el proyecto sale de la alerta.
    const mio = await api
      .get('/api/aprendiz/proyectos/mio')
      .set('Authorization', `Bearer ${nuevo.token}`);
    const faseUno = mio.body.fases.find((f) => f.numero_fase === 1);

    const carpeta = await api
      .post(`/api/aprendiz/proyectos/fases/${faseUno.fase_id}/carpetas`)
      .set('Authorization', `Bearer ${nuevo.token}`)
      .send({ nombre_carpeta: 'Evidencia reciente' });
    expect(carpeta.status).toBe(201);

    const evidencia = await api
      .post(`/api/aprendiz/proyectos/carpetas/${carpeta.body.carpeta_id}/evidencias`)
      .set('Authorization', `Bearer ${nuevo.token}`)
      .send({
        nombre_evidencia: 'Evidencia reciente',
        tipo_evidencia: 'Enlace',
        ubicacion: 'https://example.com/alerta-15-dias',
      });
    expect(evidencia.status).toBe(201);

    const sinAlerta = await api
      .get('/api/coordinador/dashboard')
      .set('Authorization', `Bearer ${coordinador.token}`);
    expect(sinAlerta.body.totales.proyectos_sin_actividad).toBe(inicial);
  });

  it('HU-004: refresco rotativo en cookie HttpOnly y revocación al cerrar sesión', async () => {
    const agente = request.agent(app);
    const entrada = await agente
      .post('/api/auth/login')
      .set(authHeaders)
      .send({ correo: lider.user.correo, password: 'Prueba123!' });
    expect(entrada.status).toBe(200);

    const cookies = entrada.headers['set-cookie']?.join(';') || '';
    expect(cookies).toContain('zenda_refresh=');
    expect(cookies.toLowerCase()).toContain('httponly');

    const renovado = await agente.post('/api/auth/refresh').set(authHeaders);
    expect(renovado.status).toBe(200);
    expect(renovado.body.token).toBeTruthy();

    const salida = await agente.post('/api/auth/logout').set(authHeaders);
    expect(salida.status).toBe(200);

    // El refresco revocado ya no sirve, aunque el navegador conserve la cookie.
    const despues = await agente.post('/api/auth/refresh').set(authHeaders);
    expect(despues.status).toBe(401);
  });

  it('C-01: el token de sesión no sirve para reset y el token de reset es de un solo uso', async () => {
    const sessionToken = segundo.token;
    const usuarioId = segundo.user.usuario_id;

    const intentoConSesion = await api.post('/api/auth/reset-password').send({
      token: sessionToken,
      contrasena: 'NuevaClave123!',
    });
    expect(intentoConSesion.status).toBe(400);

    const resetToken = jwt.sign(
      {
        usuario_id: usuarioId,
        correo: segundo.user.correo,
        purpose: 'reset',
      },
      env.jwtSecret,
      { expiresIn: '15m' },
    );

    await pool.query(
      `INSERT INTO recuperacion_contrasena (usuario_id, token_hash, expira_en, creado_en)
       VALUES ($1, $2, now() + interval '15 minutes', now())`,
      [usuarioId, hashToken(resetToken)],
    );

    const primero = await api.post('/api/auth/reset-password').send({
      token: resetToken,
      contrasena: 'NuevaClave123!',
    });
    expect(primero.status).toBe(200);

    const segundoIntento = await api.post('/api/auth/reset-password').send({
      token: resetToken,
      contrasena: 'OtraClave123!',
    });
    expect(segundoIntento.status).toBe(400);

    // La sesión anterior queda invalidada por token_version.
    const sesionVieja = await api
      .get('/api/aprendiz/proyectos/mi-ficha')
      .set('Authorization', `Bearer ${sessionToken}`);
    expect(sesionVieja.status).toBe(401);

    const loginNuevo = await api.post('/api/auth/login').set(authHeaders).send({
      correo: segundo.user.correo,
      password: 'NuevaClave123!',
    });
    expect(loginNuevo.status).toBe(200);
  });
});

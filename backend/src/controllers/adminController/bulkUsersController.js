import { leerUsuariosExcel, plantillaUsuarios } from '../../services/usuariosExcel.js';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import pool from '../../config/db.js';
import { sincronizarFichasInstructor } from '../../services/asignaciones.js';
import { obtenerOCrearGrupoGeneral } from '../../services/grupos.js';
import { leerUsuariosCsv } from '../../services/usuariosCsv.js';
import verificarPasswordAdmin from '../../utils/confirmarAdmin.js';
import { ROLES_VALIDOS } from './userController.js';

const tiposDocumento = new Set(['CC', 'TI', 'CE', 'PEP', 'PA', 'PPT']);
const documento = ({ tipo_documento, numero_documento }) => `${tipo_documento}:${numero_documento}`;

function normalizarFila(fila) {
  fila.correo = fila.correo.toLowerCase();
  fila.rol = fila.rol.toUpperCase();
  fila.tipo_documento = fila.tipo_documento.toUpperCase();
  fila.numero_documento = fila.numero_documento.toUpperCase();
  const { nombre, apellido, correo, rol, numero_ficha, tipo_documento, numero_documento, errores } =
    fila;

  if (!nombre || !apellido || nombre.length > 100 || apellido.length > 100) {
    errores.push('Nombre y apellido son obligatorios y admiten hasta 100 caracteres');
  }
  if (correo.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    errores.push('Correo electrónico inválido');
  } else if (rol === 'APRENDIZ' && !correo.endsWith('@soy.sena.edu.co')) {
    errores.push('El aprendiz debe tener correo institucional @soy.sena.edu.co');
  }
  if (!ROLES_VALIDOS.includes(rol)) errores.push('Rol inválido');
  if (!tiposDocumento.has(tipo_documento)) errores.push('Tipo de documento inválido');
  if (!/^[0-9]{6,11}$/.test(numero_documento)) errores.push('Número de documento inválido');
  if (Object.values(fila).some((valor) => typeof valor === 'string' && valor.includes('\0'))) {
    errores.push('La fila contiene un carácter no permitido');
  }
  if (numero_ficha) {
    if (!/^[1-9]\d{0,9}$/.test(numero_ficha) || Number(numero_ficha) > 2147483647) {
      errores.push('Número de ficha inválido');
    } else if (rol !== 'APRENDIZ' && rol !== 'INSTRUCTOR') {
      errores.push('Solo aprendices e instructores pueden vincularse a una ficha');
    }
  }
  return fila;
}

async function validarFilas(db, filas) {
  const candidatas = filas.filter((fila) => !fila.errores.length);
  if (!candidatas.length) return;
  const usuarios = await db.query(
    `SELECT lower(btrim(correo)) AS correo, upper(btrim(tipo_documento)) AS tipo_documento,
            upper(btrim(numero_documento)) AS numero_documento
     FROM usuarios
     WHERE lower(btrim(correo)) = ANY($1::text[])
        OR upper(btrim(tipo_documento)) || ':' || upper(btrim(numero_documento)) = ANY($2::text[])`,
    [candidatas.map((fila) => fila.correo), candidatas.map(documento)],
  );
  const existentesCorreo = new Set(usuarios.rows.map((usuario) => usuario.correo));
  const existentesDocumento = new Set(usuarios.rows.map(documento));
  const fichas = await db.query(
    'SELECT ficha_id, numero_ficha FROM fichas WHERE numero_ficha = ANY($1::int[])',
    [candidatas.filter((fila) => fila.numero_ficha).map((fila) => Number(fila.numero_ficha))],
  );
  const fichasPorNumero = new Map(
    fichas.rows.map((ficha) => [String(ficha.numero_ficha), ficha.ficha_id]),
  );
  const correos = new Set();
  const documentos = new Set();

  for (const fila of candidatas) {
    const identificacion = documento(fila);
    if (existentesCorreo.has(fila.correo)) fila.errores.push('El correo ya está registrado');
    if (existentesDocumento.has(identificacion))
      fila.errores.push('El documento ya está registrado');
    if (correos.has(fila.correo)) fila.errores.push('Correo repetido en el CSV');
    if (documentos.has(identificacion)) fila.errores.push('Documento repetido en el CSV');
    if (fila.numero_ficha) {
      fila.fichaId = fichasPorNumero.get(fila.numero_ficha);
      if (!fila.fichaId) fila.errores.push('La ficha indicada no existe');
    }
    if (!fila.errores.length) {
      correos.add(fila.correo);
      documentos.add(identificacion);
    }
  }
}

function resultado(filas, creados = 0) {
  const visibles = filas.map(({ fichaId: _fichaId, ...fila }) => fila);
  return {
    filas: visibles,
    validas: visibles.filter(({ errores }) => !errores.length).length,
    rechazadas: visibles.filter(({ errores }) => errores.length).length,
    creados,
  };
}

async function leerArchivo(req, res) {
  try {
    const filas = req.body?.excel
      ? await leerUsuariosExcel(req.body.excel)
      : leerUsuariosCsv(req.body?.csv);
    return filas.map(normalizarFila);
  } catch (error) {
    res.status(400).json({ message: error.message });
    return null;
  }
}

export async function previewBulkUsers(req, res) {
  const filas = await leerArchivo(req, res);
  if (!filas) return;
  try {
    await validarFilas(pool, filas);
    res.json(resultado(filas));
  } catch {
    res.status(500).json({ message: 'No se pudo validar el archivo' });
  }
}

async function guardarUsuario(db, fila, adminId) {
  const hash = await bcrypt.hash(randomBytes(32).toString('hex'), 10);
  const { rows } = await db.query(
    `INSERT INTO usuarios
      (rol, nombre, apellido, correo, contrasena, estado, fecha_creacion, fecha_actualizacion,
       tipo_documento, numero_documento, correo_verificado)
     VALUES ($1, $2, $3, $4, $5, 'Activo', now(), now(), $6, $7, false)
     RETURNING usuario_id`,
    [
      fila.rol,
      fila.nombre,
      fila.apellido,
      fila.correo,
      hash,
      fila.tipo_documento,
      fila.numero_documento,
    ],
  );
  const id = rows[0].usuario_id;
  if (fila.fichaId && fila.rol === 'INSTRUCTOR') {
    await sincronizarFichasInstructor(db, id, [fila.fichaId]);
  }
  if (fila.fichaId && fila.rol === 'APRENDIZ') {
    const grupo = await obtenerOCrearGrupoGeneral(db, fila.fichaId, adminId);
    await db.query(
      `INSERT INTO integrantes_grupo (grupo_id, usuario_id, estado_integrante, fecha_ingreso)
       VALUES ($1, $2, 'Activo', now())`,
      [grupo, id],
    );
  }
}

export async function importBulkUsers(req, res) {
  const filas = await leerArchivo(req, res);
  if (!filas) return;
  let client;
  let falloConexion;
  try {
    const adminId = req.user.usuario_id;
    const password = req.body?.password;
    await verificarPasswordAdmin(adminId, typeof password === 'string' ? password : undefined);
    client = await pool.connect();
    await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
    // El documento no tiene una restricción única. Serializa la comprobación y el alta.
    await client.query('LOCK TABLE usuarios IN SHARE ROW EXCLUSIVE MODE');
    await validarFilas(client, filas);
    const validas = filas.filter(({ errores }) => !errores.length);
    for (const fila of validas) await guardarUsuario(client, fila, adminId);
    await client.query('COMMIT');
    res.json(resultado(filas, validas.length));
  } catch (error) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (fallo) {
        falloConexion = fallo;
      }
    }
    if (error.codigo && !client) return res.status(error.codigo).json({ message: error.message });
    res.status(500).json({ message: 'No se pudo completar la importación de usuarios' });
  } finally {
    client?.release(falloConexion);
  }
}

export async function descargarPlantillaUsuarios(req, res) {
  if (!['csv', 'xlsx'].includes(req.params.formato)) return res.sendStatus(404);
  try {
    await plantillaUsuarios(res, req.params.formato);
  } catch {
    res.status(500).json({ message: 'No se pudo generar la plantilla' });
  }
}

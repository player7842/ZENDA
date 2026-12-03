import { pipeline } from 'node:stream/promises';
import pool from '../../config/db.js';
import { bloquearCarpeta, recalcularCarpetaYFase } from '../../services/cascada.js';
import {
  abrirAlmacen,
  nuevaClaveEvidencia,
  prepararArchivo,
} from '../../services/almacenamientoEvidencias.js';

const idValido = (id) => Number.isInteger(id) && id >= 1 && id <= 2147483647;

function fallo(status, message) {
  return Object.assign(new Error(message), { status });
}

const BLOQUEO_OBJETO = 'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))';

async function compensarObjeto(almacen, clave) {
  const client = await pool.connect();
  let error;
  try {
    await client.query('BEGIN');
    // Espera a que termine la transacción original antes de comprobar su resultado.
    await client.query(BLOQUEO_OBJETO, [clave]);
    const { rowCount } = await client.query(
      'SELECT 1 FROM evidencia_versiones WHERE objeto_clave = $1',
      [clave],
    );
    if (rowCount === 0) await almacen.retirar(clave);
    await client.query('COMMIT');
  } catch (err) {
    error = err;
    throw err;
  } finally {
    client.release(error);
  }
}

export async function subirArchivo(req, res) {
  const id = Number(req.params.carpetaId);
  const nombre = String(req.query.nombre || '').trim();
  const archivo = String(req.query.archivo || '');
  if (!idValido(id) || !nombre || nombre.length > 200 || !archivo || archivo.length > 255)
    return res.status(400).json({ message: 'Revisa la carpeta y el nombre del archivo' });
  const reemplazo = req.query.evidencia !== undefined;
  const evidenciaId = Number(req.query.evidencia);
  const version = Number(req.query.version);
  if (reemplazo && (!idValido(evidenciaId) || !idValido(version))) {
    return res.status(400).json({ message: 'Se necesita la evidencia y versión vigente' });
  }

  let db;
  let almacen;
  let clave;
  try {
    const datos = await prepararArchivo(req.body, archivo);
    almacen = await abrirAlmacen();
    db = await pool.connect();
    await db.query('BEGIN');
    if (!(await bloquearCarpeta(db, id))) throw fallo(404, 'Carpeta no encontrada');
    const {
      rows: [grupo],
    } = await db.query(
      `SELECT g.grupo_id, g.lider_id FROM carpetas c JOIN fases f USING(fase_id)
       JOIN proyectos p USING(proyecto_id) JOIN grupos g USING(grupo_id)
       WHERE c.carpeta_id=$1 FOR UPDATE OF g`,
      [id],
    );
    const acceso = await db.query(
      `SELECT integrante_id FROM integrantes_grupo
       WHERE grupo_id=$1 AND usuario_id=$2 AND estado_integrante='Activo' FOR SHARE`,
      [grupo.grupo_id, req.user.usuario_id],
    );
    if (!acceso.rowCount) throw fallo(403, 'No perteneces a este grupo');

    if (reemplazo) {
      const {
        rows: [actual],
      } = await db.query(
        'SELECT usuario_id,version_actual,eliminada_en FROM evidencias WHERE evidencia_id=$1 AND carpeta_id=$2 FOR UPDATE',
        [evidenciaId, id],
      );
      if (!actual) throw Object.assign(new Error('Evidencia no disponible'), { status: 404 });
      if (![actual.usuario_id, grupo.lider_id].includes(req.user.usuario_id))
        throw Object.assign(new Error('Solo el autor o el líder puede reemplazar'), {
          status: 403,
        });
      const {
        rows: [evaluacion],
      } = await db.query(
        'SELECT resultado FROM evaluaciones_vigentes WHERE evidencia_id=$1 ORDER BY evaluacion_id DESC LIMIT 1',
        [evidenciaId],
      );
      if (
        actual.eliminada_en ||
        version !== actual.version_actual ||
        evaluacion?.resultado === 'APROBADO'
      )
        throw Object.assign(new Error('La evidencia cambió o ya está aprobada'), { status: 409 });
    }
    clave = nuevaClaveEvidencia();
    await db.query(BLOQUEO_OBJETO, [clave]);
    await almacen.guardar(clave, datos.bytes, datos.mime);
    let resultado;
    if (reemplazo) {
      resultado = await db.query(
        `UPDATE evidencias SET version_actual=(SELECT MAX(numero)+1 FROM evidencia_versiones WHERE evidencia_id=$1), ubicacion=NULL,objeto_clave=$2,
         tipo_evidencia=$3,mime=$4,tamano_bytes=$5,fecha_subida=clock_timestamp()
         WHERE evidencia_id=$1 RETURNING evidencia_id,version_actual`,
        [evidenciaId, clave, datos.tipo, datos.mime, datos.bytes.length],
      );
      await db.query(
        `INSERT INTO evidencia_versiones(evidencia_id,numero,usuario_id,ubicacion,objeto_clave,mime,tamano_bytes,
          nombre_evidencia,tipo_evidencia,fecha_subida)
         SELECT evidencia_id,version_actual,$2,ubicacion,objeto_clave,mime,tamano_bytes,nombre_evidencia,tipo_evidencia,fecha_subida
         FROM evidencias WHERE evidencia_id=$1`,
        [evidenciaId, req.user.usuario_id],
      );
    } else {
      resultado = await db.query(
        `INSERT INTO evidencias(carpeta_id,usuario_id,nombre_evidencia,tipo_evidencia,objeto_clave,mime,tamano_bytes)
         VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING evidencia_id,version_actual`,
        [id, req.user.usuario_id, nombre, datos.tipo, clave, datos.mime, datos.bytes.length],
      );
    }
    await recalcularCarpetaYFase(db, id);
    await db.query('COMMIT');
    return res.status(reemplazo ? 200 : 201).json(resultado.rows[0]);
  } catch (err) {
    if (db) {
      let errorRollback;
      try {
        await db.query('ROLLBACK');
      } catch (error) {
        errorRollback = error;
      }
      db.release(errorRollback);
      db = undefined;
    }
    if (clave) {
      await compensarObjeto(almacen, clave).catch(() => {
        console.error('Objeto pendiente de conciliación', clave);
      });
    }
    if (!err.status) console.error('Error al registrar archivo:', err.code || err.name);
    return res
      .status(err.status || 503)
      .json({ message: err.status ? err.message : 'No se pudo completar la entrega' });
  } finally {
    db?.release();
  }
}

export async function descargarArchivo(req, res, next) {
  const id = Number(req.params.id);
  const version = req.query.version === undefined ? null : Number(req.query.version);
  if (!idValido(id) || (version !== null && !idValido(version))) {
    return res.status(400).json({ message: 'Revisa la evidencia y su versión' });
  }
  try {
    const {
      rows: [objeto],
    } = await pool.query(
      `SELECT v.objeto_clave,v.mime FROM evidencias_vigentes e JOIN evidencia_versiones v ON v.evidencia_id=e.evidencia_id AND v.numero=COALESCE($4,e.version_actual) JOIN carpetas c USING(carpeta_id)
       JOIN fases f USING(fase_id) JOIN proyectos p USING(proyecto_id) JOIN grupos g USING(grupo_id)
       WHERE e.evidencia_id=$1 AND v.retirada_en IS NULL AND v.objeto_clave IS NOT NULL AND (
        ($3='APRENDIZ' AND EXISTS (SELECT 1 FROM integrantes_grupo i WHERE i.grupo_id=g.grupo_id AND i.usuario_id=$2 AND i.estado_integrante='Activo'))
        OR ($3='INSTRUCTOR' AND EXISTS (SELECT 1 FROM instructor_ficha a WHERE a.ficha_id=g.ficha_id AND a.instructor_id=$2 AND a.estado='Activo' AND a.fecha_fin IS NULL))
       )`,
      [id, req.user.usuario_id, req.user.rol, version],
    );
    if (!objeto) return res.status(404).json({ message: 'Recurso no disponible' });
    const almacen = await abrirAlmacen();
    const archivo = await almacen.leer(objeto.objeto_clave);
    res.set({
      'Content-Type': objeto.mime,
      'Content-Disposition': 'attachment',
      'Cache-Control': 'private, no-store',
    });
    await pipeline(archivo.Body, res);
  } catch (err) {
    if (res.headersSent) return next(err);
    return res.status(503).json({ message: 'No se pudo recuperar el archivo' });
  }
}

import { createHash } from 'node:crypto';
import pool from '../config/db.js';

export function errorLista(status, message) {
  return Object.assign(new Error(message), { status });
}

export function validarItemLista({ fase, nombre_evidencia, descripcion = '', obligatorio, orden }) {
  const errores = [];
  if (!Number.isInteger(fase) || fase < 1 || fase > 5)
    errores.push('La fase debe ser un número del 1 al 5');
  if (
    typeof nombre_evidencia !== 'string' ||
    !nombre_evidencia.trim() ||
    [...nombre_evidencia].length > 200 ||
    nombre_evidencia.includes('\0')
  ) {
    errores.push('El nombre es obligatorio y admite hasta 200 caracteres');
  }
  if (
    descripcion !== null &&
    (typeof descripcion !== 'string' || [...descripcion].length > 500 || descripcion.includes('\0'))
  ) {
    errores.push('La descripción admite hasta 500 caracteres y debe ser texto válido');
  }
  if (obligatorio !== undefined && typeof obligatorio !== 'boolean')
    errores.push('El indicador obligatorio debe ser booleano');
  if (orden !== undefined && (!Number.isInteger(orden) || orden < 1))
    errores.push('El orden debe ser un entero positivo');
  return errores;
}

export async function conTransaccionLista(operacion) {
  const db = await pool.connect();
  let falloConexion;
  try {
    await db.query('BEGIN');
    const resultado = await operacion(db);
    await db.query('COMMIT');
    return resultado;
  } catch (error) {
    try {
      await db.query('ROLLBACK');
    } catch (fallo) {
      falloConexion = fallo;
    }
    throw error;
  } finally {
    db.release(falloConexion);
  }
}

export async function verificarFichasLista(db, instructorId, fichas, bloquear = false) {
  const ids = [...new Set(fichas)].sort((a, b) => a - b);
  if (bloquear) {
    // Toda escritura de listas serializa primero por ficha, incluso si aún no existe lista.
    await db.query(
      'SELECT ficha_id FROM fichas WHERE ficha_id = ANY($1::int[]) ORDER BY ficha_id FOR UPDATE',
      [ids],
    );
  }
  const { rowCount } = await db.query(
    `SELECT ficha_id FROM instructor_ficha
     WHERE instructor_id = $1 AND ficha_id = ANY($2::int[])
       AND fecha_fin IS NULL AND estado = 'Activo'
     FOR SHARE`,
    [instructorId, ids],
  );
  if (rowCount !== ids.length) throw errorLista(403, 'La ficha no está a tu cargo');
}

export async function leerLista(db, fichaId) {
  const {
    rows: [lista],
  } = await db.query('SELECT lista_id, ficha_id FROM listas_chequeo WHERE ficha_id = $1', [
    fichaId,
  ]);
  if (!lista)
    return { lista_id: null, ficha_id: fichaId, items: [], importaciones: [], revision: null };
  const { rows: items } = await db.query(
    `SELECT item_id, fase, nombre_evidencia, descripcion, obligatorio, orden
     FROM lista_chequeo_items WHERE lista_id = $1 ORDER BY orden`,
    [lista.lista_id],
  );
  const { rows: importaciones } = await db.query(
    `SELECT importacion_id, nombre_archivo, fecha_importacion FROM lista_chequeo_importaciones
     WHERE lista_id = $1 ORDER BY importacion_id DESC`,
    [lista.lista_id],
  );
  const revision = createHash('sha256').update(JSON.stringify(items)).digest('hex');
  return { ...lista, items, importaciones, revision };
}

export async function fichaDeLista(db, listaId) {
  const {
    rows: [lista],
  } = await db.query('SELECT ficha_id FROM listas_chequeo WHERE lista_id = $1', [listaId]);
  if (!lista) throw errorLista(404, 'Lista de chequeo no encontrada');
  return lista.ficha_id;
}

// Punto de guardado compartido con el editor. El llamador adquiere primero el bloqueo de ficha.
export async function anexarItemsLista(db, fichaId, items, { conservarOrden = false } = {}) {
  if (!items.length || items.some((item) => validarItemLista(item).length)) {
    throw errorLista(400, 'Los ítems de la lista no son válidos');
  }
  await db.query(
    'INSERT INTO listas_chequeo (ficha_id) VALUES ($1) ON CONFLICT (ficha_id) DO NOTHING',
    [fichaId],
  );
  const {
    rows: [lista],
  } = await db.query(
    `SELECT l.lista_id, COALESCE(max(i.orden), 0) AS ultimo
     FROM listas_chequeo l LEFT JOIN lista_chequeo_items i ON i.lista_id = l.lista_id
     WHERE l.ficha_id = $1 GROUP BY l.lista_id`,
    [fichaId],
  );
  await db.query(
    `INSERT INTO lista_chequeo_items (lista_id, fase, nombre_evidencia, descripcion, obligatorio, orden)
     SELECT $1, item.fase, item.nombre_evidencia, item.descripcion, item.obligatorio, item.orden
     FROM jsonb_to_recordset($2::jsonb) AS item(
       fase smallint, nombre_evidencia text, descripcion text, obligatorio boolean, orden integer
     )`,
    [
      lista.lista_id,
      JSON.stringify(
        items.map((item, indice) => ({
          ...item,
          obligatorio: item.obligatorio ?? true,
          orden: conservarOrden ? item.orden : lista.ultimo + indice + 1,
        })),
      ),
    ],
  );
  return lista.lista_id;
}

export async function editarItemsLista(db, actual, items) {
  const porId = new Map(actual.items.map((item) => [item.item_id, item]));
  const conservados = new Set(items.flatMap((item) => (item.item_id ? [item.item_id] : [])));
  if (
    conservados.size !== items.filter((item) => item.item_id).length ||
    [...conservados].some((id) => !porId.has(id))
  ) {
    throw errorLista(400, 'Los ítems repetidos o de otra lista no son válidos');
  }

  const eliminados = actual.items.filter((item) => !conservados.has(item.item_id));
  const afectados = [
    ...eliminados.map((item) => item.item_id),
    ...items
      .filter((item) => {
        const anterior = porId.get(item.item_id);
        return (
          anterior &&
          (anterior.fase !== item.fase ||
            anterior.nombre_evidencia !== item.nombre_evidencia ||
            anterior.descripcion !== item.descripcion ||
            anterior.obligatorio !== item.obligatorio)
        );
      })
      .map((item) => item.item_id),
  ];
  const { rowCount } = await db.query(
    'SELECT 1 FROM lista_chequeo_evaluaciones WHERE item_id = ANY($1::int[]) LIMIT 1',
    [afectados],
  );
  if (rowCount)
    throw errorLista(409, 'Los ítems con evaluación conservan su contenido e historial');

  await db.query('DELETE FROM lista_chequeo_items WHERE item_id = ANY($1::int[])', [
    eliminados.map((item) => item.item_id),
  ]);
  // Permite intercambiar el orden de filas existentes en la misma edición.
  await db.query('SET CONSTRAINTS lista_chequeo_items_lista_id_orden_key DEFERRED');

  for (const { item_id, fase, nombre_evidencia, descripcion, obligatorio, orden } of items) {
    if (!item_id) continue;
    await db.query(
      'UPDATE lista_chequeo_items SET fase=$2, nombre_evidencia=$3, descripcion=$4, obligatorio=$5, orden=$6 WHERE item_id=$1',
      [item_id, fase, nombre_evidencia, descripcion, obligatorio, orden],
    );
  }
  const nuevos = items.filter((item) => !item.item_id);
  if (nuevos.length) await anexarItemsLista(db, actual.ficha_id, nuevos, { conservarOrden: true });
}

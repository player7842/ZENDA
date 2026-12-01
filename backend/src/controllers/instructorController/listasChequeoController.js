import pool from '../../config/db.js';
import {
  anexarItemsLista,
  conTransaccionLista,
  errorLista,
  fichaDeLista,
  leerLista,
  verificarFichasLista,
} from '../../services/listasChequeo.js';
import {
  exportarListaExcel,
  leerOriginalLista,
  previsualizarLista,
} from '../../services/listasChequeoExcel.js';

function idPositivo(valor) {
  const id = Number(valor);
  if (
    !['number', 'string'].includes(typeof valor) ||
    !/^[1-9]\d{0,9}$/.test(String(valor)) ||
    id > 2147483647
  ) {
    throw errorLista(400, 'El identificador indicado no es válido');
  }
  return id;
}

function manejarLista(operacion) {
  return async (req, res) => {
    try {
      await operacion(req, res, req.user.usuario_id);
    } catch (error) {
      if (error.status) return res.status(error.status).json({ message: error.message });
      console.error('Error al procesar la lista de chequeo:', error.code || error.name);
      res.status(500).json({ message: 'No se pudo procesar la lista de chequeo' });
    }
  };
}

export const obtenerListaFicha = manejarLista(async (req, res, instructorId) => {
  const fichaId = idPositivo(req.params.id);
  const lista = await conTransaccionLista(async (db) => {
    await verificarFichasLista(db, instructorId, [fichaId]);
    return leerLista(db, fichaId);
  });
  res.json(lista);
});

export const previaImportarLista = manejarLista(async (req, res, instructorId) => {
  const body = req.body || {};
  await verificarFichasLista(pool, instructorId, [idPositivo(body.ficha_id)]);
  const { hoja } = await leerOriginalLista(body);
  res.json(previsualizarLista(hoja, body.columnas, body.tieneEncabezado));
});

export const importarLista = manejarLista(async (req, res, instructorId) => {
  const body = req.body || {};
  const fichaId = idPositivo(body.ficha_id);
  await verificarFichasLista(pool, instructorId, [fichaId]);
  if (!body.columnas) throw errorLista(400, 'Indica las columnas de la primera hoja');
  const { nombre, bytes, hoja } = await leerOriginalLista(body);
  const { items } = previsualizarLista(hoja, body.columnas, body.tieneEncabezado);
  if (!items.length || items.some((item) => item.errores.length)) {
    return res.status(400).json({ message: 'Corrige las filas inválidas antes de guardar', items });
  }

  const lista = await conTransaccionLista(async (db) => {
    await verificarFichasLista(db, instructorId, [fichaId], true);
    const listaId = await anexarItemsLista(db, fichaId, items);
    await db.query(
      'INSERT INTO lista_chequeo_importaciones (lista_id, nombre_archivo, archivo_original) VALUES ($1, $2, $3)',
      [listaId, nombre, bytes],
    );
    return leerLista(db, fichaId);
  });
  res.status(201).json(lista);
});

function enviarExcel(res, nombre, archivo) {
  res.set('Cache-Control', 'private, no-store').attachment(nombre).send(Buffer.from(archivo));
}

export const exportarLista = manejarLista(async (req, res, instructorId) => {
  const listaId = idPositivo(req.params.listaId);
  const lista = await conTransaccionLista(async (db) => {
    const fichaId = await fichaDeLista(db, listaId);
    await verificarFichasLista(db, instructorId, [fichaId]);
    return leerLista(db, fichaId);
  });
  enviarExcel(res, `lista-chequeo-${lista.lista_id}.xlsx`, await exportarListaExcel(lista.items));
});

export const descargarOriginalLista = manejarLista(async (req, res, instructorId) => {
  const listaId = idPositivo(req.params.listaId);
  const importacionId = idPositivo(req.params.importacionId);
  const original = await conTransaccionLista(async (db) => {
    const fichaId = await fichaDeLista(db, listaId);
    await verificarFichasLista(db, instructorId, [fichaId]);
    const {
      rows: [archivo],
    } = await db.query(
      `SELECT nombre_archivo, archivo_original FROM lista_chequeo_importaciones
       WHERE lista_id = $1 AND importacion_id = $2`,
      [listaId, importacionId],
    );
    if (!archivo) throw errorLista(404, 'Archivo original no encontrado');
    return archivo;
  });
  enviarExcel(res, original.nombre_archivo, original.archivo_original);
});

export const copiarLista = manejarLista(async (req, res, instructorId) => {
  const listaId = idPositivo(req.params.listaId);
  const destino = idPositivo(req.body?.ficha_destino_id);
  const lista = await conTransaccionLista(async (db) => {
    const origen = await fichaDeLista(db, listaId);
    await verificarFichasLista(db, instructorId, [origen, destino], true);
    if (origen === destino) throw errorLista(400, 'Selecciona una ficha distinta para la copia');

    const listaOrigen = await leerLista(db, origen);
    if (!listaOrigen.items.length) throw errorLista(409, 'La lista de origen está vacía');
    const listaDestino = await leerLista(db, destino);
    if (listaDestino.items.length) throw errorLista(409, 'La ficha destino ya tiene ítems');

    await anexarItemsLista(db, destino, listaOrigen.items, { conservarOrden: true });
    return leerLista(db, destino);
  });
  res.status(201).json(lista);
});

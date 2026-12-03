import pool from '../../config/db.js';
import {
  anexarItemsLista,
  conTransaccionLista,
  editarItemsLista,
  errorLista,
  fichaDeLista,
  leerLista,
  verificarFichasLista,
  validarItemLista,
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

export const descargarPlantillaLista = manejarLista(async (_req, res) => {
  const archivo = await exportarListaExcel([
    {
      fase: 1,
      nombre_evidencia: 'Documento de alcance',
      descripcion: 'Define el problema y el objetivo del proyecto.',
      obligatorio: true,
      orden: 1,
    },
  ]);
  enviarExcel(res, 'plantilla-lista-chequeo.xlsx', archivo);
});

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

function normalizarItems(items) {
  if (!Array.isArray(items)) {
    throw errorLista(400, 'Indica los ítems de la lista');
  }
  const ordenes = new Set();
  return items.map((item) => {
    if (
      !item ||
      typeof item !== 'object' ||
      validarItemLista(item).length ||
      !Number.isInteger(item.orden) ||
      item.orden > 2147483647 ||
      ordenes.has(item.orden)
    ) {
      throw errorLista(400, 'Revisa el contenido y el orden de los ítems');
    }
    ordenes.add(item.orden);
    return {
      item_id: item.item_id === undefined ? undefined : idPositivo(item.item_id),
      fase: item.fase,
      nombre_evidencia: item.nombre_evidencia.trim(),
      descripcion: item.descripcion?.trim() || null,
      obligatorio: item.obligatorio ?? true,
      orden: item.orden,
    };
  });
}

export const crearListaManual = manejarLista(async (req, res, instructorId) => {
  const fichaId = idPositivo(req.params.id);
  const items = normalizarItems(req.body?.items);
  if (!items.length || items.some((item) => item.item_id)) {
    throw errorLista(400, 'Indica al menos un ítem nuevo');
  }
  const lista = await conTransaccionLista(async (db) => {
    await verificarFichasLista(db, instructorId, [fichaId], true);
    if ((await leerLista(db, fichaId)).lista_id) {
      throw errorLista(409, 'La ficha ya tiene lista. Recarga y edítala');
    }
    await anexarItemsLista(db, fichaId, items, { conservarOrden: true });
    return leerLista(db, fichaId);
  });
  res.status(201).json(lista);
});

export const actualizarListaManual = manejarLista(async (req, res, instructorId) => {
  const listaId = idPositivo(req.params.listaId);
  const items = normalizarItems(req.body?.items);
  const revision = req.body?.revision;
  if (typeof revision !== 'string' || !/^[0-9a-f]{64}$/.test(revision)) {
    throw errorLista(400, 'Recarga la lista para obtener su revisión');
  }
  const lista = await conTransaccionLista(async (db) => {
    const fichaId = await fichaDeLista(db, listaId);
    await verificarFichasLista(db, instructorId, [fichaId], true);
    const actual = await leerLista(db, fichaId);
    if (actual.revision !== revision)
      throw errorLista(409, 'La lista cambió. Recarga y vuelve a editar');
    await editarItemsLista(db, actual, items);
    return leerLista(db, fichaId);
  });
  res.json(lista);
});

export const evaluarItemLista = manejarLista(async (req, res, instructorId) => {
  const itemId = idPositivo(req.params.itemId);
  const grupoId = idPositivo(req.body?.grupo_id);
  const { resultado, comentario = '' } = req.body;
  if (
    !['APROBADO', 'REPROBADO'].includes(resultado) ||
    typeof comentario !== 'string' ||
    [...comentario].length > 500 ||
    comentario.includes('\0')
  ) {
    throw errorLista(400, 'Revisa el resultado y el comentario');
  }

  const evaluacion = await conTransaccionLista(async (db) => {
    const {
      rows: [item],
    } = await db.query('SELECT lista_id FROM lista_chequeo_items WHERE item_id = $1', [itemId]);
    if (!item) throw errorLista(404, 'Ítem no encontrado');
    const fichaId = await fichaDeLista(db, item.lista_id);
    await verificarFichasLista(db, instructorId, [fichaId], true);
    const { rowCount: grupos } = await db.query(
      `SELECT 1 FROM grupos
       WHERE grupo_id=$1 AND ficha_id=$2 AND NOT es_general AND estado_grupo='Activo' FOR SHARE`,
      [grupoId, fichaId],
    );
    if (!grupos) throw errorLista(403, 'El grupo activo debe pertenecer a la misma ficha');
    const { rowCount: items } = await db.query(
      'SELECT 1 FROM lista_chequeo_items WHERE item_id=$1 AND lista_id=$2',
      [itemId, item.lista_id],
    );
    if (!items) throw errorLista(404, 'Ítem no encontrado');
    const {
      rows: [registro],
    } = await db.query(
      `INSERT INTO lista_chequeo_evaluaciones (item_id, grupo_id, instructor_id, resultado, comentario)
       VALUES ($1,$2,$3,$4,$5) RETURNING evaluacion_id, resultado, comentario, fecha_evaluacion`,
      [itemId, grupoId, instructorId, resultado, comentario.trim() || null],
    );
    return registro;
  });
  res.status(201).json(evaluacion);
});

export const obtenerAvanceLista = manejarLista(async (req, res, instructorId) => {
  const fichaId = idPositivo(req.params.id);
  const avance = await conTransaccionLista(async (db) => {
    await verificarFichasLista(db, instructorId, [fichaId]);
    const { rows } = await db.query(
      `SELECT g.grupo_id, g.nombre_grupo, i.item_id, i.obligatorio,
              vigente.resultado, vigente.comentario, vigente.intentos
       FROM grupos g
       LEFT JOIN listas_chequeo l ON l.ficha_id = g.ficha_id
       LEFT JOIN lista_chequeo_items i ON i.lista_id = l.lista_id
       LEFT JOIN LATERAL (
         SELECT e.resultado, e.comentario, count(*) OVER ()::int AS intentos
         FROM lista_chequeo_evaluaciones e
         WHERE e.grupo_id = g.grupo_id AND e.item_id = i.item_id
         ORDER BY e.evaluacion_id DESC LIMIT 1
       ) vigente ON true
       WHERE g.ficha_id=$1 AND NOT g.es_general AND g.estado_grupo='Activo'
       ORDER BY g.nombre_grupo, g.grupo_id, i.orden`,
      [fichaId],
    );
    const grupos = new Map();
    for (const fila of rows) {
      if (!grupos.has(fila.grupo_id)) {
        grupos.set(fila.grupo_id, {
          grupo_id: fila.grupo_id,
          nombre_grupo: fila.nombre_grupo,
          items: [],
        });
      }
      if (fila.item_id) {
        const { item_id, obligatorio, resultado, comentario, intentos } = fila;
        grupos
          .get(fila.grupo_id)
          .items.push({ item_id, obligatorio, resultado, comentario, intentos: intentos ?? 0 });
      }
    }
    const resultados = [...grupos.values()].map((grupo) => {
      const obligatorios = grupo.items.filter((item) => item.obligatorio);
      const aprobados = obligatorios.filter((item) => item.resultado === 'APROBADO').length;
      const porcentaje = obligatorios.length ? (100 * aprobados) / obligatorios.length : 0;
      return { ...grupo, porcentaje };
    });
    const promedio = resultados.length
      ? resultados.reduce((total, grupo) => total + grupo.porcentaje, 0) / resultados.length
      : 0;
    return {
      grupos: resultados.map((grupo) => ({ ...grupo, porcentaje: Math.round(grupo.porcentaje) })),
      porcentaje: Math.round(promedio),
    };
  });
  res.json(avance);
});

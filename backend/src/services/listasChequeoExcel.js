import { estilizarExcel } from './estiloExcel.js';
import { inflateRawSync } from 'node:zlib';
import ExcelJS from 'exceljs';
import { errorLista, validarItemLista } from './listasChequeo.js';

const maxArchivo = 524288;
const maxExpandido = 12 * 1024 * 1024;

function comprobarPaquete(archivo) {
  // ExcelJS recibe solo paquetes ZIP pequeños, incluidos sus datos al descomprimirlos.
  const indice = archivo.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (indice < 0 || indice + 22 > archivo.length) throw new Error('ZIP incompleto');
  const entradas = archivo.readUInt16LE(indice + 10);
  let posicion = archivo.readUInt32LE(indice + 16);
  let total = 0;
  if (
    entradas < 1 ||
    entradas > 200 ||
    indice + 22 + archivo.readUInt16LE(indice + 20) !== archivo.length
  ) {
    throw new Error('Directorio ZIP inválido');
  }
  for (let i = 0; i < entradas; i++) {
    if (posicion + 46 > indice || archivo.readUInt32LE(posicion) !== 0x02014b50)
      throw new Error('Entrada ZIP inválida');
    const metodo = archivo.readUInt16LE(posicion + 10);
    const comprimido = archivo.readUInt32LE(posicion + 20);
    const declarado = archivo.readUInt32LE(posicion + 24);
    const local = archivo.readUInt32LE(posicion + 42);
    if (
      local + 30 > posicion ||
      archivo.readUInt32LE(local) !== 0x04034b50 ||
      declarado + total > maxExpandido
    ) {
      throw new Error('Entrada ZIP fuera de los límites');
    }
    const inicio = local + 30 + archivo.readUInt16LE(local + 26) + archivo.readUInt16LE(local + 28);
    if (inicio + comprimido > posicion || (metodo !== 0 && metodo !== 8))
      throw new Error('Datos ZIP inválidos');
    const datos = archivo.subarray(inicio, inicio + comprimido);
    const longitud =
      metodo === 0
        ? datos.length
        : inflateRawSync(datos, { maxOutputLength: Math.max(1, declarado) }).length;
    if (longitud !== declarado) throw new Error('Tamaño ZIP inválido');
    total += longitud;
    posicion +=
      46 +
      archivo.readUInt16LE(posicion + 28) +
      archivo.readUInt16LE(posicion + 30) +
      archivo.readUInt16LE(posicion + 32);
  }
}

export async function leerOriginalLista(body) {
  const { nombre, contenido } = body;
  if (typeof nombre !== 'string' || nombre.length > 200 || !/^[^/\\\r\n\0]+\.xlsx$/i.test(nombre)) {
    throw errorLista(400, 'Selecciona un archivo .xlsx con nombre válido');
  }
  if (
    typeof contenido !== 'string' ||
    contenido.length > Math.ceil(maxArchivo / 3) * 4 ||
    !/^[a-z0-9+/]+={0,2}$/i.test(contenido)
  ) {
    throw errorLista(400, 'El archivo debe tener un tamaño máximo de 512 KiB');
  }
  const bytes = Buffer.from(contenido, 'base64');
  if (!bytes.length || bytes.length > maxArchivo || bytes.toString('base64') !== contenido) {
    throw errorLista(400, 'El contenido del archivo no es válido');
  }
  const libro = new ExcelJS.Workbook();
  try {
    comprobarPaquete(bytes);
    await libro.xlsx.load(bytes);
  } catch {
    throw errorLista(
      400,
      'El archivo no es un .xlsx válido o supera el tamaño permitido al abrirlo',
    );
  }
  const hoja = libro.worksheets[0];
  if (
    !hoja?.actualRowCount ||
    hoja.actualRowCount > 501 ||
    hoja.columnCount > 40 ||
    hoja.rowCount > 5000
  ) {
    throw errorLista(
      400,
      'La primera hoja debe contener datos y admite hasta 500 filas de datos y 40 columnas',
    );
  }
  return { nombre, bytes, hoja };
}

export function previsualizarLista(hoja, columnas, tieneEncabezado) {
  if (typeof tieneEncabezado !== 'boolean')
    throw errorLista(400, 'Indica si la primera fila tiene encabezados');
  const filas = [];
  hoja.eachRow((fila) => filas.push(fila));
  const encabezado = tieneEncabezado ? filas.shift() : null;
  const opciones = Array.from({ length: hoja.columnCount }, (_, i) => ({
    columna: i + 1,
    nombre: encabezado?.getCell(i + 1).text.trim() || `Columna ${i + 1}`,
  })).filter(
    ({ columna }) =>
      encabezado?.getCell(columna).text.trim() || filas.some((f) => f.getCell(columna).text.trim()),
  );
  if (filas.length > 500) throw errorLista(400, 'La primera hoja supera las 500 filas de datos');
  if (columnas == null) {
    return {
      columnas: opciones,
      muestra: filas.slice(0, 5).map((fila) => ({
        fila: fila.number,
        valores: opciones.map(({ columna }) => fila.getCell(columna).text),
      })),
    };
  }

  const seleccion = [columnas.fase, columnas.nombre, columnas.descripcion];
  if (
    new Set(seleccion).size !== 3 ||
    seleccion.some(
      (columna) =>
        !Number.isInteger(columna) || !opciones.some((opcion) => opcion.columna === columna),
    )
  ) {
    throw errorLista(400, 'Selecciona tres columnas distintas de la primera hoja');
  }
  const items = filas.map((fila) => {
    const celdas = seleccion.map((col) => fila.getCell(col));
    const [fase, nombre_evidencia, descripcion] = celdas.map((celda) => celda.text.trim());
    const item = {
      fase: /^[1-5]$/.test(fase) ? Number(fase) : null,
      nombre_evidencia,
      descripcion,
    };
    const errores = validarItemLista(item);
    if (
      celdas.some(
        (celda) =>
          celda.type === ExcelJS.ValueType.Formula || celda.type === ExcelJS.ValueType.Error,
      )
    ) {
      errores.push('Las columnas asignadas no pueden contener fórmulas ni errores de Excel');
    }
    return { fila: fila.number, ...item, errores };
  });
  return { columnas: opciones, items };
}

export async function exportarListaExcel(items) {
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet('Lista de chequeo', { views: [{ state: 'frozen', ySplit: 1 }] });
  hoja.columns = [
    { header: 'Fase', width: 10 },
    { header: 'Nombre de evidencia', width: 36 },
    { header: 'Descripción', width: 55 },
    { header: 'Obligatorio', width: 16 },
    { header: 'Orden', width: 10 },
  ];

  hoja.addRows(
    items.map((i) => [i.fase, i.nombre_evidencia, i.descripcion, i.obligatorio, i.orden]),
  );
  estilizarExcel(hoja, 5);
  hoja.autoFilter = { from: 'A1', to: `E${hoja.rowCount}` };
  return libro.xlsx.writeBuffer();
}

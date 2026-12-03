import ExcelJS from 'exceljs';
import { columnNames, leerFilasUsuarios } from './usuariosCsv.js';
import { leerOriginalLista } from './listasChequeoExcel.js';
import { estilizarExcel } from './estiloExcel.js';

export async function leerUsuariosExcel(archivo) {
  const { hoja } = await leerOriginalLista(archivo);
  const filas = [];
  hoja.eachRow((fila, numero) => {
    if (filas.length >= 101) throw new Error('El Excel admite hasta 100 filas de datos.');
    const valores = [];
    fila.eachCell({ includeEmpty: true }, (celda) => {
      if (celda.type === ExcelJS.ValueType.Formula || celda.type === ExcelJS.ValueType.Error)
        throw new Error('Elimina las fórmulas o errores de la fila ' + numero + '.');
      valores.push(celda.text.trim());
    });
    if (numero !== 1 && valores.length < columnNames.length) {
      while (valores.length < columnNames.length) valores.push('');
    }
    filas.push({ fila: numero, columnas: valores });
  });
  return leerFilasUsuarios(filas);
}

export function plantillaUsuarios(res, formato) {
  const ejemplo = [
    'Ana',
    'Ejemplo',
    'ana.ejemplo@soy.sena.edu.co',
    'CC',
    '12345678',
    'APRENDIZ',
    '2724285',
  ];
  if (formato === 'csv') {
    res.attachment('plantilla-usuarios.csv').type('text/csv; charset=utf-8');
    return res.send('\uFEFF' + [columnNames.join(';'), ejemplo.join(';')].join('\r\n') + '\r\n');
  }
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet('Usuarios', {
    views: [{ state: 'frozen', ySplit: 1, showGridLines: false }],
  });
  hoja.columns = columnNames.map((header) => ({ header, width: header === 'correo' ? 39 : 22 }));
  hoja.addRow(ejemplo);
  estilizarExcel(hoja, columnNames.length);
  hoja.getColumn(5).numFmt = '@';
  hoja.getColumn(7).numFmt = '@';
  res.attachment('plantilla-usuarios.xlsx');
  return libro.xlsx.writeBuffer().then((bytes) => res.send(Buffer.from(bytes)));
}

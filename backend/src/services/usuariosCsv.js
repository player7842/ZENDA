export const columnNames = [
  'nombre',
  'apellido',
  'correo',
  'tipo_documento',
  'numero_documento',
  'rol',
  'numero_ficha',
];

export function leerUsuariosCsv(csv) {
  if (typeof csv !== 'string' || !csv.trim() || Buffer.byteLength(csv, 'utf8') > 100_000) {
    throw new Error('Selecciona un CSV de hasta 100 KB');
  }

  const registros = [];
  let columnas = [];
  let campo = '';
  let estado = 'campo';
  let linea = 1;
  let inicio = 1;

  const terminarCampo = () => {
    columnas.push(campo.trim());
    campo = '';
    estado = 'campo';
  };
  const terminarFila = () => {
    terminarCampo();
    if (columnas.length > 1 || columnas[0]) registros.push({ fila: inicio, columnas });
    columnas = [];
  };

  const texto = csv.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const separador = texto.split('\n', 1)[0].includes(';') ? ';' : ',';
  for (let i = 0; i < texto.length; i += 1) {
    const caracter = texto[i];
    if (estado === 'comillas') {
      if (caracter === '"' && texto[i + 1] === '"') {
        campo += '"';
        i += 1;
      } else if (caracter === '"') {
        estado = 'cerrado';
      } else {
        campo += caracter;
        if (caracter === '\n') linea += 1;
      }
    } else if (caracter === separador) {
      terminarCampo();
    } else if (caracter === '\n') {
      terminarFila();
      linea += 1;
      inicio = linea;
    } else if (caracter === '"' && !campo && estado === 'campo') {
      estado = 'comillas';
    } else if (caracter === '"' || estado === 'cerrado') {
      throw new Error(`Comillas inválidas en la fila ${inicio}`);
    } else {
      campo += caracter;
    }
  }
  if (estado === 'comillas') throw new Error(`Comillas sin cerrar en la fila ${inicio}`);
  terminarFila();

  return leerFilasUsuarios(registros);
}

export function leerFilasUsuarios(registros) {
  const encabezados = registros.shift()?.columnas.map((valor) => valor.toLowerCase()) || [];
  if (
    encabezados.length !== columnNames.length ||
    !columnNames.every((col) => encabezados.includes(col))
  ) {
    throw new Error('Encabezados inválidos. Usa las columnas de la plantilla de usuarios');
  }
  if (!registros.length || registros.length > 100) {
    throw new Error('El archivo debe contener entre 1 y 100 filas de datos');
  }

  return registros.map(({ fila, columnas: valores }) => ({
    fila,
    errores: valores.length === encabezados.length ? [] : ['Cantidad de columnas incorrecta'],
    ...Object.fromEntries(encabezados.map((col, i) => [col, valores[i] ?? ''])),
  }));
}

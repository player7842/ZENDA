export function estilizarExcel(hoja, columnas) {
  const fondos = ['FF173F32', 'FF225344', 'FF263E37'];
  hoja.eachRow((fila, numero) => {
    for (let indice = 1; indice <= columnas; indice++) {
      const celda = fila.getCell(indice);
      celda.font = {
        name: 'Calibri',
        bold: numero === 1,
        color: { argb: numero === 1 ? 'FFFFFFFF' : 'FF17241F' },
      };
      celda.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: {
          argb:
            numero === 1
              ? fondos[(indice - 1) % fondos.length]
              : numero % 2
                ? 'FFF0F6F2'
                : 'FFFFFFFF',
        },
      };
      const lado = {
        style: numero === 1 ? 'medium' : 'thin',
        color: { argb: numero === 1 ? 'FF225344' : 'FFD6E0DB' },
      };
      celda.border = { top: lado, left: lado, bottom: lado, right: lado };
      celda.alignment = { vertical: 'middle', wrapText: true };
    }
  });
  hoja.getRow(1).height = 28;
}

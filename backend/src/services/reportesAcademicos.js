import ExcelJS from 'exceljs';
import pool from '../config/db.js';

const hojas = [
  ['Fichas', ['Ficha', 'Programa', 'Jornada', 'Inicio', 'Fin', 'Grupos de proyecto', 'Aprendices']],
  [
    'Grupos',
    [
      'Ficha',
      'Código de grupo',
      'Grupo',
      'Tipo de grupo',
      'Proyecto',
      'Estado del grupo',
      'Estado del proyecto',
      'Avance (%)',
    ],
  ],
  [
    'Aprendices',
    ['Ficha', 'Código de grupo', 'Grupo', 'Aprendiz', 'Aprobaciones', 'Reprobaciones'],
  ],
  ['Fases', ['Ficha', 'Código de grupo', 'Proyecto', 'Número de fase', 'Fase', 'Estado']],
  [
    'Evaluaciones',
    [
      'Ficha',
      'Código de grupo',
      'Proyecto',
      'Fase',
      'Evidencia',
      'Aprendiz',
      'Resultado vigente',
      'Fecha',
    ],
  ],
];

async function consultarReporte(db, fichaId, instructorId, codigoPrograma) {
  const { rows: fichas } = await db.query(
    `SELECT f.ficha_id, f.numero_ficha, p.nombre_programa, f.jornada,
            to_char(f.fecha_inicio, 'YYYY-MM-DD') AS inicio, to_char(f.fecha_fin, 'YYYY-MM-DD') AS fin
     FROM fichas f JOIN programas p ON p.programa_id = f.programa_id
     WHERE ($1::int IS NULL OR f.ficha_id = $1)
       AND ($2::int IS NULL OR EXISTS (
         SELECT 1 FROM instructor_ficha ifi
         WHERE ifi.ficha_id = f.ficha_id AND ifi.instructor_id = $2
           AND ifi.fecha_fin IS NULL AND ifi.estado = 'Activo'
       ))
       AND ($3::int IS NULL OR p.codigo_programa = $3)
     ORDER BY f.numero_ficha`,
    [fichaId, instructorId, codigoPrograma],
  );
  if (fichaId !== null && fichas.length === 0) return null;
  const ids = fichas.map((ficha) => ficha.ficha_id);

  const { rows: grupos } = await db.query(
    `SELECT f.numero_ficha, g.codigo_grupo, g.nombre_grupo, g.estado_grupo, g.es_general,
            p.nombre_proyecto, p.estado_proyecto,
            CASE WHEN p.proyecto_id IS NOT NULL THEN (
              SELECT round(100.0 * count(*) FILTER (WHERE fa.estado_fase = 'Aprobada') /
                           NULLIF(count(*), 0))::int
              FROM fases fa WHERE fa.proyecto_id = p.proyecto_id
            ) END AS avance
     FROM grupos g JOIN fichas f ON f.ficha_id = g.ficha_id
     LEFT JOIN proyectos p ON p.grupo_id = g.grupo_id
     WHERE g.ficha_id = ANY($1::int[])
     ORDER BY f.numero_ficha, g.codigo_grupo`,
    [ids],
  );
  const { rows: aprendices } = await db.query(
    `SELECT DISTINCT ON (f.numero_ficha, u.usuario_id)
            f.numero_ficha, u.usuario_id, g.codigo_grupo, g.nombre_grupo,
            concat_ws(' ', u.nombre, u.apellido) AS aprendiz
     FROM integrantes_grupo ig
     JOIN grupos g ON g.grupo_id = ig.grupo_id
     JOIN fichas f ON f.ficha_id = g.ficha_id
     JOIN usuarios u ON u.usuario_id = ig.usuario_id
     WHERE g.ficha_id = ANY($1::int[]) AND u.rol = 'APRENDIZ'
       AND g.estado_grupo = 'Activo' AND ig.estado_integrante = 'Activo'
     ORDER BY f.numero_ficha, u.usuario_id, g.es_general, ig.fecha_ingreso DESC, ig.integrante_id DESC`,
    [ids],
  );
  const { rows: fases } = await db.query(
    `SELECT f.numero_ficha, g.codigo_grupo, p.nombre_proyecto, fa.numero_fase,
            fa.nombre_fase, fa.estado_fase
     FROM fases fa JOIN proyectos p ON p.proyecto_id = fa.proyecto_id
     JOIN grupos g ON g.grupo_id = p.grupo_id
     JOIN fichas f ON f.ficha_id = g.ficha_id
     WHERE g.ficha_id = ANY($1::int[])
     ORDER BY f.numero_ficha, g.codigo_grupo, fa.numero_fase`,
    [ids],
  );
  const { rows: evaluaciones } = await db.query(
    `SELECT f.numero_ficha, g.codigo_grupo, p.nombre_proyecto, fa.nombre_fase,
            e.nombre_evidencia, e.usuario_id, concat_ws(' ', u.nombre, u.apellido) AS aprendiz,
            ultima.resultado, to_char(ultima.fecha_evaluacion, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS fecha
     FROM evidencias_vigentes e
     JOIN LATERAL (
       SELECT resultado, fecha_evaluacion FROM evaluaciones_vigentes
       WHERE evidencia_id = e.evidencia_id
       ORDER BY fecha_evaluacion DESC, evaluacion_id DESC LIMIT 1
     ) ultima ON true
     JOIN usuarios u ON u.usuario_id = e.usuario_id
     JOIN carpetas c ON c.carpeta_id = e.carpeta_id
     JOIN fases fa ON fa.fase_id = c.fase_id
     JOIN proyectos p ON p.proyecto_id = fa.proyecto_id
     JOIN grupos g ON g.grupo_id = p.grupo_id
     JOIN fichas f ON f.ficha_id = g.ficha_id
     WHERE g.ficha_id = ANY($1::int[])
     ORDER BY f.numero_ficha, g.codigo_grupo, fa.numero_fase, e.evidencia_id`,
    [ids],
  );
  return { fichas, grupos, aprendices, fases, evaluaciones };
}

export async function obtenerReporteAcademico(fichaId, instructorId, codigoPrograma) {
  const db = await pool.connect();
  let falloConexion;
  try {
    await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    const datos = await consultarReporte(db, fichaId, instructorId, codigoPrograma);
    await db.query('COMMIT');
    return datos;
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

export async function generarExcelAcademico({ fichas, grupos, aprendices, fases, evaluaciones }) {
  const totales = new Map(
    fichas.map(({ numero_ficha }) => [numero_ficha, { grupos: 0, aprendices: 0 }]),
  );
  for (const grupo of grupos) if (!grupo.es_general) totales.get(grupo.numero_ficha).grupos++;
  for (const aprendiz of aprendices) totales.get(aprendiz.numero_ficha).aprendices++;

  const resultados = new Map();
  for (const item of evaluaciones) {
    const clave = `${item.numero_ficha}:${item.usuario_id}`;
    const conteo = resultados.get(clave) || [0, 0];
    conteo[item.resultado === 'APROBADO' ? 0 : 1]++;
    resultados.set(clave, conteo);
  }

  const filas = [
    fichas.map(({ numero_ficha, nombre_programa, jornada, inicio, fin }) => {
      const total = totales.get(numero_ficha);
      return [
        numero_ficha,
        nombre_programa,
        jornada,
        new Date(inicio),
        new Date(fin),
        total.grupos,
        total.aprendices,
      ];
    }),
    grupos.map((g) => [
      g.numero_ficha,
      g.codigo_grupo,
      g.nombre_grupo,
      g.es_general ? 'General' : 'Proyecto',
      g.nombre_proyecto,
      g.estado_grupo,
      g.estado_proyecto,
      g.avance,
    ]),
    aprendices.map((a) => [
      a.numero_ficha,
      a.codigo_grupo,
      a.nombre_grupo,
      a.aprendiz,
      ...(resultados.get(`${a.numero_ficha}:${a.usuario_id}`) || [0, 0]),
    ]),
    fases.map((f) => [
      f.numero_ficha,
      f.codigo_grupo,
      f.nombre_proyecto,
      f.numero_fase,
      f.nombre_fase,
      f.estado_fase,
    ]),
    evaluaciones.map((e) => [
      e.numero_ficha,
      e.codigo_grupo,
      e.nombre_proyecto,
      e.nombre_fase,
      e.nombre_evidencia,
      e.aprendiz,
      e.resultado,
      new Date(e.fecha),
    ]),
  ];
  const libro = new ExcelJS.Workbook();
  for (const [i, [nombre, encabezados]] of hojas.entries()) {
    const hoja = libro.addWorksheet(nombre, { views: [{ state: 'frozen', ySplit: 1 }] });
    hoja.columns = encabezados.map((header) => ({
      header,
      width: Math.max(15, header.length + 3),
    }));
    hoja.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    hoja.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF164E36' } };
    // Los valores de texto se asignan como cadenas, sin objetos de fórmula o enlaces.
    hoja.addRows(filas[i]);
    hoja.eachRow((fila, numero) => {
      const lado = {
        style: numero === 1 ? 'medium' : 'thin',
        color: { argb: numero === 1 ? 'FF164E36' : 'FF84958E' },
      };
      for (let columna = 1; columna <= encabezados.length; columna++) {
        fila.getCell(columna).border = { top: lado, left: lado, bottom: lado, right: lado };
      }
    });
    hoja.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: hoja.rowCount, column: encabezados.length },
    };
    for (const columna of hoja.columns) columna.alignment = { vertical: 'top', wrapText: true };
    if (nombre === 'Fichas') {
      hoja.getColumn(4).numFmt = 'dd/mm/yyyy';
      hoja.getColumn(5).numFmt = 'dd/mm/yyyy';
    }
    if (nombre === 'Evaluaciones') {
      hoja.getColumn(8).numFmt = 'dd/mm/yyyy hh:mm';
      hoja.getColumn(8).width = 22;
    }
  }
  return libro.xlsx.writeBuffer();
}

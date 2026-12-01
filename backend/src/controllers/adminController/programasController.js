import pool from '../../config/db.js';
import env from '../../config/env.js';
import verificarPasswordAdmin from '../../utils/confirmarAdmin.js';

// El registro público usa 2338 y Coordinación permite configurar su código.
const codigosProtegidos = new Set([2338, env.codigoProgramaCoordinador]);
const columnas = 'programa_id, codigo_programa, nombre_programa';

async function leerProgramas(db) {
  const { rows } = await db.query(`SELECT ${columnas} FROM programas ORDER BY codigo_programa`);
  return rows;
}

export async function getProgramas(req, res) {
  try {
    res.json(await leerProgramas(pool));
  } catch (error) {
    console.error('Error al obtener programas:', error);
    res.status(500).json({ message: 'Error al obtener programas' });
  }
}

function enteroPositivo(valor) {
  if (typeof valor === 'string' && /^\d+$/.test(valor.trim())) valor = Number(valor);
  return Number.isInteger(valor) && valor > 0 && valor <= 2147483647 ? valor : null;
}

function errorPrograma(codigo, mensaje) {
  return Object.assign(new Error(mensaje), { codigo });
}

function validarPrograma(body) {
  const codigo = enteroPositivo(body.codigo_programa);
  const nombre = typeof body.nombre_programa === 'string' ? body.nombre_programa.trim() : '';
  if (!codigo || !nombre || [...nombre].length > 220 || nombre.includes('\0')) {
    throw errorPrograma(
      400,
      'Ingresa un código entero positivo y un nombre de hasta 220 caracteres',
    );
  }
  return { codigo, nombre };
}

async function bloquearPrograma(db, id) {
  const { rows } = await db.query(
    'SELECT codigo_programa FROM programas WHERE programa_id = $1 FOR UPDATE',
    [id],
  );
  if (!rows.length) throw errorPrograma(404, 'Programa no encontrado');
  return rows[0].codigo_programa;
}

function mutarPrograma(operacion, estado = 200) {
  return async (req, res) => {
    try {
      const body = req.body || {};
      await verificarPasswordAdmin(
        req.user.usuario_id,
        typeof body.password === 'string' ? body.password : undefined,
      );

      const id = enteroPositivo(req.params.id);
      if (req.params.id !== undefined && !id) {
        throw errorPrograma(400, 'El identificador del programa no es válido');
      }

      const client = await pool.connect();
      let resultado;
      try {
        await client.query('BEGIN');
        const programa = await operacion(client, body, id);
        resultado = { programa, programas: await leerProgramas(client) };
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }

      res.status(estado).json(resultado);
    } catch (error) {
      if (error.codigo) return res.status(error.codigo).json({ message: error.message });
      if (error.code === '23505') {
        return res.status(400).json({ message: 'El código del programa ya existe' });
      }
      if (error.code === '23503') {
        return res
          .status(409)
          .json({ message: 'No se puede eliminar un programa con fichas asociadas' });
      }
      console.error('Error al guardar cambios en programas:', error.code || error.name);
      res.status(500).json({ message: 'Error al guardar cambios en programas' });
    }
  };
}

export const createPrograma = mutarPrograma(async (db, body) => {
  const { codigo, nombre } = validarPrograma(body);
  const { rows } = await db.query(
    `INSERT INTO programas (codigo_programa, nombre_programa) VALUES ($1, $2) RETURNING ${columnas}`,
    [codigo, nombre],
  );
  return rows[0];
}, 201);

export const updatePrograma = mutarPrograma(async (db, body, id) => {
  const { codigo, nombre } = validarPrograma(body);
  const codigoActual = await bloquearPrograma(db, id);
  if (codigosProtegidos.has(codigoActual) && codigo !== codigoActual) {
    throw errorPrograma(409, 'El código del programa ADSO no se puede cambiar');
  }
  const { rows } = await db.query(
    `UPDATE programas SET codigo_programa = $1, nombre_programa = $2 WHERE programa_id = $3 RETURNING ${columnas}`,
    [codigo, nombre, id],
  );
  return rows[0];
});

export const deletePrograma = mutarPrograma(async (db, body, id) => {
  const codigoActual = await bloquearPrograma(db, id);
  if (codigosProtegidos.has(codigoActual)) {
    throw errorPrograma(409, 'No se puede eliminar el programa ADSO');
  }
  const { rows } = await db.query(
    `DELETE FROM programas WHERE programa_id = $1 RETURNING ${columnas}`,
    [id],
  );
  return rows[0];
});

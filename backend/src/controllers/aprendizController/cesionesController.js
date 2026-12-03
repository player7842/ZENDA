import pool from '../../config/db.js';

function fallo(status, message) {
  return Object.assign(new Error(message), { status });
}

// Mantiene el orden usuarios -> grupo que usa la unión al proyecto.
async function bloquearParticipantes(db, solicitante, destinatario) {
  await db.query(
    'SELECT usuario_id FROM usuarios WHERE usuario_id IN ($1,$2) ORDER BY usuario_id FOR UPDATE',
    [solicitante, destinatario],
  );
}

export async function gestionarCesion(req, res) {
  const grupoId = Number(req.params.id);
  const actor = req.user.usuario_id;
  const crear = req.method === 'POST';
  const destinatario = Number(req.body?.destinatario_id);
  const accion = req.body?.accion;
  const cesionId = Number(req.params.cesionId);
  if (
    !Number.isSafeInteger(grupoId) ||
    grupoId <= 0 ||
    (crear &&
      (!Number.isSafeInteger(destinatario) || destinatario <= 0 || destinatario === actor)) ||
    (!crear &&
      (!Number.isSafeInteger(cesionId) ||
        cesionId <= 0 ||
        !['aceptar', 'rechazar', 'cancelar'].includes(accion)))
  ) {
    return res.status(400).json({ message: 'Solicitud inválida' });
  }
  let db;
  try {
    db = await pool.connect();
    await db.query('BEGIN');
    if (crear) {
      await bloquearParticipantes(db, actor, destinatario);
    } else if (accion === 'aceptar') {
      const {
        rows: [pendiente],
      } = await db.query(
        'SELECT solicitante_id, destinatario_id FROM cesiones_liderazgo WHERE grupo_id=$1 AND cesion_id=$2',
        [grupoId, cesionId],
      );
      if (!pendiente) throw fallo(404, 'Solicitud no encontrada');
      if (actor !== pendiente.destinatario_id)
        throw fallo(403, 'No puedes responder esta solicitud');
      await bloquearParticipantes(db, pendiente.solicitante_id, pendiente.destinatario_id);
    }
    const {
      rows: [grupo],
    } = await db.query(
      'SELECT lider_id, es_general, estado_grupo FROM grupos WHERE grupo_id=$1 FOR UPDATE',
      [grupoId],
    );
    if (!grupo) throw fallo(404, 'Grupo no encontrado');
    if (grupo.es_general || grupo.estado_grupo !== 'Activo')
      throw fallo(409, 'Grupo sin cesión disponible');
    if (crear && grupo.lider_id !== actor)
      throw fallo(403, 'Solo el líder puede solicitar la cesión');
    let solicitud;
    if (!crear) {
      const { rows } = await db.query(
        'SELECT * FROM cesiones_liderazgo WHERE grupo_id=$1 AND cesion_id=$2 FOR UPDATE',
        [grupoId, cesionId],
      );
      solicitud = rows[0];
      if (!solicitud) throw fallo(404, 'Solicitud no encontrada');
      const autorizado =
        accion === 'cancelar' ? solicitud.solicitante_id : solicitud.destinatario_id;
      if (actor !== autorizado) throw fallo(403, 'No puedes responder esta solicitud');
      if (solicitud.estado !== 'pendiente') throw fallo(409, 'La solicitud ya se resolvió');
    }
    if (crear || accion === 'aceptar') {
      const receptor = crear ? destinatario : solicitud.destinatario_id;
      const emisor = crear ? actor : solicitud.solicitante_id;
      const miembros = await db.query(
        `SELECT u.usuario_id FROM integrantes_grupo ig JOIN usuarios u USING(usuario_id)
         WHERE ig.grupo_id=$1 AND ig.usuario_id IN ($2,$3) AND ig.estado_integrante='Activo'
           AND u.estado='Activo' AND u.rol='APRENDIZ' ORDER BY u.usuario_id FOR UPDATE OF ig`,
        [grupoId, emisor, receptor],
      );
      if (grupo.lider_id !== emisor || miembros.rowCount !== 2)
        throw fallo(409, 'El liderazgo o la membresía cambió');
    }
    let resultado;
    if (crear) {
      resultado = await db.query(
        'INSERT INTO cesiones_liderazgo(grupo_id,solicitante_id,destinatario_id) VALUES($1,$2,$3) RETURNING *',
        [grupoId, actor, destinatario],
      );
    } else {
      const estado = { aceptar: 'aceptada', rechazar: 'rechazada', cancelar: 'cancelada' }[accion];
      if (accion === 'aceptar')
        await db.query('UPDATE grupos SET lider_id=$1 WHERE grupo_id=$2', [actor, grupoId]);
      resultado = await db.query(
        'UPDATE cesiones_liderazgo SET estado=$1,resuelta_en=now() WHERE cesion_id=$2 RETURNING *',
        [estado, cesionId],
      );
    }
    await db.query('COMMIT');
    return res.status(crear ? 201 : 200).json(resultado.rows[0]);
  } catch (error) {
    if (db) {
      try {
        await db.query('ROLLBACK');
      } catch (rollbackError) {
        db.release(rollbackError);
        db = undefined;
      }
    }
    if (!error.status && error.code !== '23505') console.error('Error en cesión:', error);
    if (error.code === '23505')
      return res.status(409).json({ message: 'Ya existe una cesión pendiente' });
    return res
      .status(error.status || 500)
      .json({ message: error.status ? error.message : 'No se pudo guardar la cesión' });
  } finally {
    db?.release();
  }
}

/*
  Módulo "Equipo" del panel de aprendiz.
  Muestra los integrantes del equipo de trabajo con tarjeta de perfil.
  El liderazgo se identifica por grupos.lider_id (es_lider).
*/
import { useState } from 'react';
import { guardarCesion } from '../../api';
import { Crown, Mail, Hash } from 'lucide-react';

function Equipo({ integrantes, grupo, cesion, usuarioId, actualizar }) {
  const [destinatario, setDestinatario] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const esLider = grupo.lider_id === usuarioId;
  const candidatos = integrantes.filter((i) => i.usuario_id !== usuarioId && i.elegible_cesion);

  async function ejecutar(operacion, confirmacion = '') {
    setOcupado(true);
    setError('');
    setMensaje('');
    try {
      await operacion();
      setMensaje(confirmacion);
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }

  function solicitar(evento) {
    evento.preventDefault();
    ejecutar(async () => {
      await guardarCesion(grupo.grupo_id, { destinatario_id: Number(destinatario) });
      setDestinatario('');
      await actualizar();
    }, 'Solicitud enviada. El liderazgo cambia cuando el destinatario acepte.');
  }

  function responder(accion) {
    const confirmaciones = {
      aceptar: 'Cesión aceptada. El equipo tiene un nuevo líder.',
      rechazar: 'Cesión rechazada.',
      cancelar: 'Solicitud cancelada.',
    };
    ejecutar(async () => {
      await guardarCesion(grupo.grupo_id, { accion }, cesion.cesion_id);
      await actualizar();
    }, confirmaciones[accion]);
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 4,
          }}
        >
          <h2 style={{ margin: 0 }}>Equipo de Trabajo</h2>
          <span className="proyecto-header-badge">
            <Hash size={14} />
            Grupo: {grupo.codigo_grupo}
          </span>
          {grupo.cupo_maximo !== undefined && (
            <span className="proyecto-header-badge">
              Cupo: {grupo.total_integrantes || integrantes.length} / {grupo.cupo_maximo}
            </span>
          )}
        </div>
        <p className="admin-count">Integrantes activos asignados a este proyecto</p>
      </div>

      <section className="bloque-separado cesion-liderazgo" aria-labelledby="titulo-cesion">
        <h3 id="titulo-cesion">Cesión de liderazgo</h3>
        {cesion && cesion.destinatario_id === usuarioId && (
          <div className="cesion-estado">
            <p>
              {cesion.solicitante_nombre} {cesion.solicitante_apellido} te propone liderar este
              equipo.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="btn-rol"
                onClick={() => responder('aceptar')}
                disabled={ocupado}
              >
                Aceptar liderazgo
              </button>
              <button
                type="button"
                className="btn-cancelar"
                onClick={() => responder('rechazar')}
                disabled={ocupado}
              >
                Rechazar
              </button>
            </div>
          </div>
        )}
        {cesion && cesion.solicitante_id === usuarioId && (
          <div className="cesion-estado">
            <p>
              Esperando respuesta de {cesion.destinatario_nombre} {cesion.destinatario_apellido}.
            </p>
            <button
              type="button"
              className="btn-cancelar"
              onClick={() => responder('cancelar')}
              disabled={ocupado}
            >
              Cancelar solicitud
            </button>
          </div>
        )}
        {!cesion &&
          esLider &&
          (candidatos.length > 0 ? (
            <form className="cesion-formulario" onSubmit={solicitar}>
              <label htmlFor="destinatario-cesion">
                Propón el liderazgo a un integrante activo
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <select
                  id="destinatario-cesion"
                  className="modal-select"
                  style={{ width: 'auto', maxWidth: '100%' }}
                  value={destinatario}
                  onChange={(event) => setDestinatario(event.target.value)}
                  required
                  disabled={ocupado}
                >
                  <option value="">Seleccionar integrante</option>
                  {candidatos.map((i) => (
                    <option key={i.usuario_id} value={i.usuario_id}>
                      {i.nombre} {i.apellido}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn-rol" disabled={ocupado || !destinatario}>
                  {ocupado ? 'Procesando…' : 'Enviar solicitud'}
                </button>
              </div>
            </form>
          ) : (
            <p>El equipo necesita otro aprendiz activo para solicitar una cesión.</p>
          ))}
        {!cesion && !esLider && (
          <p>Cuando el líder te proponga una cesión, podrás responder aquí.</p>
        )}
        <button
          type="button"
          className="btn-cancelar"
          style={{ marginTop: 12 }}
          onClick={() => ejecutar(actualizar, 'Solicitudes actualizadas.')}
          disabled={ocupado}
        >
          Consultar estado
        </button>
        {error && (
          <p role="alert" style={{ marginTop: 8 }}>
            {error}
          </p>
        )}
        {mensaje && (
          <p role="status" style={{ marginTop: 8 }}>
            {mensaje}
          </p>
        )}
      </section>

      <div className="dash-grid-2" style={{ marginBottom: 24 }}>
        {integrantes.map((i, idx) => (
          <div key={i.usuario_id || idx} className="bloque-separado" style={{ margin: 0 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 12,
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>
                  {i.nombre} {i.apellido}
                </h3>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    marginTop: 4,
                    color: 'var(--color-text-muted)',
                    fontSize: '0.8rem',
                  }}
                >
                  <Mail size={14} />
                  <span>{i.correo}</span>
                </div>
              </div>
              {i.es_lider && (
                <span className="badge-equipo badge-equipo-lider">
                  <Crown size={12} />
                  Líder
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Equipo;

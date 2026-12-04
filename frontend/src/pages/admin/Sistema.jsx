import ClaveVisible from '../../components/ui/ClaveVisible';
import { useEffect, useState } from 'react';
import { Database, Download } from 'lucide-react';
import { descargarRespaldoSistema, obtenerDiagnostico } from '../../api';

function Sistema({ users = [], fichas = [], programas = [] }) {
  const sinInstructor = fichas.filter((f) => f.cantidad_instructores === 0);
  const sinFicha = users.filter((u) => u.rol === 'APRENDIZ' && u.estado === 'Activo' && !u.ficha);
  const cubiertas = fichas.length - sinInstructor.length;
  const [diagnostico, setDiagnostico] = useState(null);
  const [errorDiagnostico, setErrorDiagnostico] = useState('');
  const [password, setPassword] = useState('');
  const [descargando, setDescargando] = useState(false);
  const [estadoRespaldo, setEstadoRespaldo] = useState('');

  useEffect(() => {
    let vigente = true;
    obtenerDiagnostico()
      .then((datos) => {
        if (vigente) setDiagnostico(datos);
      })
      .catch((error) => {
        if (vigente) setErrorDiagnostico(error.message);
      });
    return () => {
      vigente = false;
    };
  }, []);

  const descargar = async (evento) => {
    evento.preventDefault();
    setDescargando(true);
    setEstadoRespaldo('');
    try {
      await descargarRespaldoSistema(password);
      setEstadoRespaldo('Copia generada. Revisa tus descargas.');
      obtenerDiagnostico()
        .then(setDiagnostico)
        .catch(() => {});
    } catch (error) {
      setEstadoRespaldo(error.message);
    } finally {
      setPassword('');
      setDescargando(false);
    }
  };

  return (
    <section className="sistema-panel">
      <h2 style={{ margin: '0 0 20px' }}>Sistema</h2>

      <div className="dash-grid-2">
        <div className="dash-card">
          <h3>
            <Database size={16} /> Diagnóstico del sistema
          </h3>
          {diagnostico ? (
            <dl>
              <dt>Servidor</dt>
              <dd>{diagnostico.servidor}</dd>
              <dt>Base de datos</dt>
              <dd>{diagnostico.base_datos}</dd>
              <dt>Última copia generada</dt>
              <dd>
                {diagnostico.ultima_copia
                  ? new Date(diagnostico.ultima_copia).toLocaleString('es-CO')
                  : 'Sin registro disponible'}
              </dd>
            </dl>
          ) : (
            <p role="status">{errorDiagnostico || 'Consultando el estado del sistema…'}</p>
          )}
        </div>

        <div className="dash-card">
          <h3>
            <Download size={16} /> Copia de seguridad
          </h3>
          <p>Descarga una copia de la base de datos de ZENDA.</p>
          <form onSubmit={descargar}>
            <label className="modal-label" htmlFor="respaldo-password">
              Contraseña de administrador
            </label>
            <ClaveVisible
              id="respaldo-password"
              className="modal-input"
              autoComplete="current-password"
              required
              maxLength={72}
              value={password}
              onChange={(evento) => setPassword(evento.target.value)}
            />
            <button className="btn-rol" type="submit" disabled={descargando}>
              {descargando ? 'Generando copia…' : 'Descargar copia de seguridad'}
            </button>
            {estadoRespaldo && <p role="status">{estadoRespaldo}</p>}
          </form>
        </div>
      </div>

      <div className="dash-card" style={{ marginTop: 20 }}>
        <h3>Datos registrados</h3>
        <div className="sistema-totales">
          <div>
            <span>Cuentas de usuario</span>
            <strong>{users.length}</strong>
          </div>
          <div>
            <span>Fichas académicas</span>
            <strong>{fichas.length}</strong>
          </div>
          <div>
            <span>Programas de formación</span>
            <strong>{programas.length}</strong>
          </div>
        </div>
      </div>
      <section className="dash-card sistema-asignaciones">
        <h3>Asignaciones académicas</h3>
        <p>
          {cubiertas} de {fichas.length} fichas con instructor asignado
        </p>
        {fichas.length > 0 && (
          <progress aria-label="Fichas con instructor" value={cubiertas} max={fichas.length} />
        )}
        {sinInstructor.length > 0 && (
          <details>
            <summary>Fichas sin instructor ({sinInstructor.length})</summary>
            <ul>
              {sinInstructor.map((f) => (
                <li key={f.ficha_id}>
                  <strong>{f.numero_ficha}</strong>
                  <span>{f.nombre_programa}</span>
                </li>
              ))}
            </ul>
          </details>
        )}
        {sinFicha.length > 0 ? (
          <details>
            <summary>Aprendices activos sin ficha ({sinFicha.length})</summary>
            <ul>
              {sinFicha.map((u) => (
                <li key={u.usuario_id}>
                  <strong>
                    {u.nombre} {u.apellido}
                  </strong>
                  <span>{u.correo}</span>
                </li>
              ))}
            </ul>
          </details>
        ) : (
          <p>Aprendices activos sin ficha: 0</p>
        )}
      </section>
    </section>
  );
}

export default Sistema;

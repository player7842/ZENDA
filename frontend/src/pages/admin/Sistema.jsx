import { useEffect, useState } from 'react';
import { Database, Download } from 'lucide-react';
import { descargarRespaldoSistema, obtenerDiagnostico } from '../../api';

function Sistema({ users = [], fichas = [], programas = [] }) {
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
    <div>
      <h2 style={{ margin: '0 0 20px' }}>Estado del Sistema y Mantenimiento</h2>

      <div className="dash-grid-2">
        <div className="dash-card">
          <h3 className="dash-section-title">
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
          <h3 className="dash-section-title">
            <Download size={16} /> Copia de seguridad
          </h3>
          <form onSubmit={descargar}>
            <label className="modal-label" htmlFor="respaldo-password">
              Confirma tu contraseña
            </label>
            <input
              id="respaldo-password"
              className="modal-input"
              type="password"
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
        <h3 className="dash-section-title">Resumen de datos cargados</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Cuentas de usuario</span>
            <strong>{users.length}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Fichas académicas</span>
            <strong>{fichas.length}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Programas de formación</span>
            <strong>{programas.length}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sistema;

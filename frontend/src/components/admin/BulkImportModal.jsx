import { useState } from 'react';
import { FileSpreadsheet, UploadCloud, X } from 'lucide-react';
import { previewUsersBulk } from '../../api';

function BulkImportModal({ onConfirmar, onCerrar }) {
  const [paso, setPaso] = useState('archivo');
  const [csv, setCsv] = useState('');
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [password, setPassword] = useState('');

  async function procesarCsv(event) {
    const archivo = event.target.files[0];
    event.target.value = '';
    if (!archivo) return;
    setError('');
    if (!/\.csv$/i.test(archivo.name) || archivo.size > 100_000) {
      setError('Selecciona un archivo CSV de hasta 100 KB.');
      return;
    }
    setCargando(true);
    try {
      const texto = await archivo.text();
      const previa = await previewUsersBulk(texto);
      setCsv(texto);
      setResultado(previa);
      setPaso('previa');
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setCargando(false);
    }
  }

  async function confirmar(event) {
    event.preventDefault();
    setCargando(true);
    setError('');
    setPassword('');
    try {
      setResultado(await onConfirmar(csv, password));
      setCsv('');
      setPaso('resultado');
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div
        className="modal-content-lg"
        style={{ maxWidth: 720 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="importar-usuarios-titulo"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 id="importar-usuarios-titulo">
            <FileSpreadsheet size={20} /> Carga masiva de usuarios
          </h3>
          <button
            type="button"
            className="btn-accion"
            aria-label="Cerrar"
            onClick={onCerrar}
            disabled={cargando}
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <p className="server-error" role="alert">
            {error}
          </p>
        )}

        {paso === 'archivo' && (
          <>
            <p>
              <a href={`${import.meta.env.BASE_URL}plantilla-usuarios.csv`} download>
                Descargar plantilla CSV
              </a>
            </p>
            <label className="dropzone-container" style={{ display: 'block' }}>
              <UploadCloud size={32} />
              <p>{cargando ? 'Validando archivo…' : 'Selecciona un archivo CSV'}</p>
              <input
                type="file"
                accept=".csv,text/csv"
                disabled={cargando}
                onChange={procesarCsv}
              />
            </label>
            <p className="admin-count">
              Hasta 100 filas. Borra la fila de ejemplo antes de usar la plantilla.
            </p>
          </>
        )}

        {(paso === 'previa' || paso === 'resultado') && (
          <>
            <p role="status">
              {paso === 'previa'
                ? `${resultado.validas} filas listas`
                : `${resultado.creados} cuentas creadas`}
              {' · '}
              {resultado.rechazadas} filas rechazadas
            </p>
            <div className="import-preview-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Fila</th>
                    <th>Usuario</th>
                    <th>Rol</th>
                    <th>Ficha</th>
                    <th>Resultado</th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.filas.map((fila) => (
                    <tr key={fila.fila}>
                      <td>{fila.fila}</td>
                      <td>
                        {fila.nombre} {fila.apellido}
                        <br />
                        {fila.correo}
                      </td>
                      <td>{fila.rol}</td>
                      <td>{fila.numero_ficha || '—'}</td>
                      <td>
                        {fila.errores.length
                          ? fila.errores.join('. ')
                          : paso === 'previa'
                            ? 'Lista'
                            : 'Creada'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal-actions">
              {paso === 'previa' ? (
                <>
                  <button className="btn-cancelar" onClick={() => setPaso('archivo')}>
                    Cambiar archivo
                  </button>
                  <button
                    className="btn-rol"
                    disabled={!resultado.validas}
                    onClick={() => setPaso('confirmar')}
                  >
                    Continuar
                  </button>
                </>
              ) : (
                <button className="btn-rol" onClick={onCerrar}>
                  Cerrar
                </button>
              )}
            </div>
            {paso === 'resultado' && resultado.creados > 0 && (
              <p className="admin-count">
                Los usuarios pueden establecer su contraseña desde «Olvidé mi contraseña».
              </p>
            )}
          </>
        )}

        {paso === 'confirmar' && (
          <form onSubmit={confirmar}>
            <p>
              Confirma la importación de {resultado.validas} filas con tu contraseña de
              administrador.
            </p>
            <label className="modal-label" htmlFor="bulk-admin-password">
              Contraseña de administrador
            </label>
            <input
              id="bulk-admin-password"
              type="password"
              autoComplete="current-password"
              className="modal-input"
              required
              disabled={cargando}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <div className="modal-actions">
              <button
                type="button"
                className="btn-cancelar"
                disabled={cargando}
                onClick={() => {
                  setError('');
                  setPaso('previa');
                }}
              >
                Atrás
              </button>
              <button className="btn-rol" disabled={cargando || !password}>
                {cargando ? 'Importando…' : 'Confirmar e importar'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default BulkImportModal;

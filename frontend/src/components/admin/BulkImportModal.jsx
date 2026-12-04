import DialogoPanel from '../ui/DialogoPanel';
import ClaveVisible from '../ui/ClaveVisible';
import { useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { previewUsersBulk, descargarReporteExcel } from '../../api';

function BulkImportModal({ onConfirmar, onCerrar }) {
  const [paso, setPaso] = useState('archivo');
  const [csv, setCsv] = useState('');
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [password, setPassword] = useState('');

  async function descargar(formato) {
    setError('');
    try {
      await descargarReporteExcel(
        '/api/users/bulk/plantilla/' + formato,
        'plantilla-usuarios.' + formato,
      );
    } catch (fallo) {
      setError(fallo.message);
    }
  }
  async function procesarCsv(event) {
    const archivo = event.target.files[0];
    event.target.value = '';
    if (!archivo) return;
    setError('');
    const excel = /\.xlsx$/i.test(archivo.name);
    if ((!excel && !/\.csv$/i.test(archivo.name)) || archivo.size > (excel ? 524288 : 100000)) {
      setError('Usa un Excel de hasta 512 KiB o un CSV de hasta 100 KB.');
      return;
    }
    setCargando(true);
    try {
      const texto = excel
        ? {
            excel: {
              nombre: archivo.name,
              contenido: await new Promise((resolver, rechazar) => {
                const lector = new FileReader();
                lector.onload = () => resolver(String(lector.result).split(',')[1]);
                lector.onerror = () => rechazar(new Error('No se pudo leer el Excel.'));
                lector.readAsDataURL(archivo);
              }),
            },
          }
        : await archivo.text();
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
    <DialogoPanel
      titulo="Carga masiva de usuarios"
      cerrar={() => {
        if (!cargando) onCerrar();
      }}
    >
      <div>
        {error && (
          <p className="server-error" role="alert">
            {error}
          </p>
        )}

        {paso === 'archivo' && (
          <>
            <div className="zenda-acciones">
              <button type="button" className="btn-rol" onClick={() => descargar('xlsx')}>
                Plantilla Excel
              </button>
              <button type="button" className="btn-accion" onClick={() => descargar('csv')}>
                Plantilla CSV
              </button>
            </div>
            <p>
              En Excel, completa la primera hoja y conserva los encabezados. Para abrir el CSV en
              columnas, usa Datos → Desde texto/CSV, elige UTF-8 y punto y coma. También se admiten
              CSV con coma.
            </p>
            <label className="dropzone-container" style={{ display: 'block' }}>
              <UploadCloud size={32} />
              <p>{cargando ? 'Validando archivo…' : 'Selecciona un archivo Excel o CSV'}</p>
              <input type="file" accept=".csv,.xlsx" disabled={cargando} onChange={procesarCsv} />
            </label>
            <p className="admin-count">
              Hasta 100 filas. Reemplaza o borra la fila de ejemplo antes de usar la plantilla.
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
            <ClaveVisible
              id="bulk-admin-password"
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
    </DialogoPanel>
  );
}

export default BulkImportModal;

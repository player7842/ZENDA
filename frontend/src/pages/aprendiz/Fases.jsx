/*
  Sección "Fases" del panel de aprendiz.
  UI/UX Avanzado: Historial de evidencias, badges de versión/re-entrega,
  alertas contextuales y soporte multilink de evidencias.
*/

import { useRef, useState } from 'react';
import {
  FolderPlus,
  UploadCloud,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Folder,
  FileText,
  Layers,
  Plus,
  X,
  History,
  RefreshCw,
} from 'lucide-react';
import {
  getCarpetasDeFaseAprendiz,
  crearCarpetaAprendiz,
  subirEvidenciaAprendiz,
  subirArchivoProyecto,
  modificarEnlace,
} from '../../api';
import GuiaPanel from '../../components/ui/GuiaPanel';
import DescargarArchivo from '../../components/ui/DescargarArchivo';
import { esUrlSegura } from '../../utils/urlSegura';

function Fases({ fases, usuarioId, esLider }) {
  const detalleFase = useRef(null);
  const solicitudFase = useRef(0);
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);
  const [faseSeleccionada, setFaseSeleccionada] = useState(null);
  const [carpetas, setCarpetas] = useState([]);
  const [infoFase, setInfoFase] = useState(null);
  const [cargandoCarpetas, setCargandoCarpetas] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const [nombreCarpeta, setNombreCarpeta] = useState('');
  const [carpetaEvidencia, setCarpetaEvidencia] = useState(null);
  const [archivo, setArchivo] = useState(null);
  const [formEvidencia, setFormEvidencia] = useState({
    nombre_evidencia: '',
    tipo_evidencia: 'Documento',
    ubicacion: '',
  });

  const seleccionarFase = async (fase) => {
    const solicitud = ++solicitudFase.current;
    setFaseSeleccionada(fase);
    detalleFase.current?.focus({ preventScroll: true });
    detalleFase.current?.scrollIntoView({ block: 'nearest' });
    setEdicion(null);
    setError('');
    setExito('');
    setCarpetaEvidencia(null);
    setCargandoCarpetas(true);
    try {
      const data = await getCarpetasDeFaseAprendiz(fase.fase_id);
      if (solicitud !== solicitudFase.current) return;
      setInfoFase(data);
      setCarpetas(data?.carpetas || []);
    } catch (err) {
      if (solicitud !== solicitudFase.current) return;
      setError(err?.message || 'Error al cargar carpetas');
      setInfoFase(null);
      setCarpetas([]);
    } finally {
      if (solicitud === solicitudFase.current) setCargandoCarpetas(false);
    }
  };

  const refrescarCarpetas = async () => {
    if (!faseSeleccionada) return;
    const solicitud = solicitudFase.current;
    const data = await getCarpetasDeFaseAprendiz(faseSeleccionada.fase_id);
    if (solicitud !== solicitudFase.current) return;
    setInfoFase(data);
    setCarpetas(data?.carpetas || []);
  };

  const [edicion, setEdicion] = useState(null);
  const [archivoNuevo, setArchivoNuevo] = useState(null);
  const [urlNueva, setUrlNueva] = useState('');
  async function confirmarEdicion(event) {
    event.preventDefault();
    setError('');
    setExito('');
    setGuardandoEdicion(true);
    try {
      if (!edicion.borrar && archivoNuevo) {
        await subirArchivoProyecto(
          edicion.evidencia.carpeta_id,
          edicion.evidencia.nombre_evidencia,
          archivoNuevo,
          edicion.evidencia,
        );
      } else {
        await modificarEnlace(edicion.evidencia, edicion.borrar ? null : urlNueva);
      }
      setExito(edicion.borrar ? 'Evidencia retirada' : 'Nueva versión enviada a revisión');
      setArchivoNuevo(null);
      setEdicion(null);
      setUrlNueva('');
      await refrescarCarpetas();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardandoEdicion(false);
    }
  }

  const handleCrearCarpeta = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');
    if (!nombreCarpeta.trim()) {
      setError('El nombre de la carpeta es obligatorio');
      return;
    }
    try {
      await crearCarpetaAprendiz(faseSeleccionada.fase_id, nombreCarpeta);
      setNombreCarpeta('');
      setExito('Carpeta creada correctamente');
      await refrescarCarpetas();
    } catch (err) {
      setError(err?.message || 'Error al crear carpeta');
    }
  };

  const handleSubirEvidencia = async (e) => {
    e.preventDefault();
    if (!formEvidencia.nombre_evidencia || (!formEvidencia.ubicacion && !archivo)) {
      setError('Indica un nombre y elige un archivo o enlace');
      return;
    }
    if (!archivo && !esUrlSegura(formEvidencia.ubicacion)) {
      setError('La ubicación debe ser una URL http(s) válida');
      return;
    }
    setError('');
    setExito('');
    try {
      if (archivo)
        await subirArchivoProyecto(carpetaEvidencia, formEvidencia.nombre_evidencia, archivo);
      else await subirEvidenciaAprendiz(carpetaEvidencia, formEvidencia);
      setArchivo(null);
      setFormEvidencia({ nombre_evidencia: '', tipo_evidencia: 'Documento', ubicacion: '' });
      setCarpetaEvidencia(null);
      setExito('Evidencia o re-entrega subida correctamente');
      await refrescarCarpetas();
    } catch (err) {
      setError(err?.message || 'Error al subir evidencia');
    }
  };

  const renderBadgeFase = (estado) => {
    switch (estado) {
      case 'Aprobada':
        return <span className="badge-fase aprobada">{estado}</span>;
      case 'Desaprobada':
        return <span className="badge-fase desaprobada">{estado}</span>;
      case 'En revisión':
        return <span className="badge-fase badge-fase-revision">{estado}</span>;
      default:
        return <span className="badge-fase">{estado}</span>;
    }
  };

  const renderBadgeResultado = (resultado) => {
    if (resultado === 'APROBADO') {
      return (
        <span
          className="badge-evidencia entregado"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          <CheckCircle2 size={12} /> APROBADO
        </span>
      );
    }
    if (resultado === 'REPROBADO') {
      return (
        <span
          className="badge-evidencia reprobado"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          <XCircle size={12} /> REPROBADO
        </span>
      );
    }
    return (
      <span
        className="badge-evidencia pendiente"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
      >
        <Clock size={12} /> Sin evaluar
      </span>
    );
  };

  return (
    <div>
      {error && (
        <div className="server-error" style={{ marginBottom: 16 }}>
          <AlertTriangle size={18} /> {error}
        </div>
      )}
      {exito && (
        <div className="server-exito" style={{ marginBottom: 16 }}>
          <CheckCircle2 size={18} /> {exito}
        </div>
      )}

      <div className="panel-split">
        {/* Lista de fases */}
        <div className="panel-list">
          <p className="panel-list-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Layers size={14} /> Fases del proyecto
          </p>
          {fases.map((f) => (
            <button
              key={f.fase_id}
              className={`panel-list-item ${faseSeleccionada?.fase_id === f.fase_id ? 'active' : ''}`}
              disabled={guardandoEdicion}
              aria-pressed={faseSeleccionada?.fase_id === f.fase_id}
              onClick={() => seleccionarFase(f)}
            >
              <span style={{ fontWeight: 600 }}>{f.nombre_fase}</span>
              {renderBadgeFase(f.estado_fase)}
            </button>
          ))}
        </div>

        {/* Detalle de fase */}
        <div className="panel-detail" ref={detalleFase} tabIndex={-1}>
          {!faseSeleccionada ? (
            <div className="fases-empty-state">
              <Layers size={40} opacity={0.4} />
              <div>
                <h4 style={{ margin: '0 0 4px', fontSize: '1rem' }}>Selecciona una fase</h4>
                <p style={{ margin: 0, fontSize: '0.82rem' }}>
                  Haz clic en cualquiera de las fases para consultar sus carpetas, evidencias e
                  historial de entregas.
                </p>
              </div>
            </div>
          ) : cargandoCarpetas ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="skeleton-box" style={{ height: 40, width: '40%' }} />
              <div className="skeleton-box" style={{ height: 140 }} />
            </div>
          ) : (
            <>
              <div className="panel-detail-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <h3 style={{ margin: 0 }}>{faseSeleccionada.nombre_fase}</h3>
                  {renderBadgeFase(infoFase?.estado_fase || faseSeleccionada.estado_fase)}
                </div>
              </div>

              <p className="admin-count">Al editar una entrega se crea una versión para revisión. Las anteriores se conservan en el historial. Las evidencias aprobadas quedan protegidas.</p>

              {/* HU-025: porcentaje de evidencias y carpetas aprobadas */}
              {infoFase?.progreso && (
                <div style={{ margin: '8px 0 14px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                      fontSize: '0.78rem',
                      marginBottom: 5,
                      opacity: 0.9,
                    }}
                  >
                    <span>
                      {infoFase.progreso.aprobadas} de {infoFase.progreso.total} evidencias
                      aprobadas
                    </span>
                    <span>
                      {infoFase.progreso.carpetas_aprobadas} de {infoFase.progreso.carpetas_total}{' '}
                      carpetas aprobadas
                    </span>
                  </div>
                  <div
                    style={{
                      height: 8,
                      borderRadius: 999,
                      background: 'rgba(148,163,184,0.25)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${infoFase.progreso.porcentaje}%`,
                        height: '100%',
                        background: 'var(--color-primary, #1e7e22)',
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.72rem', opacity: 0.75 }}>
                    Avance de la fase: {infoFase.progreso.porcentaje}%
                  </span>
                </div>
              )}

              {/* Banner contextual de Re-entrega si la fase fue desaprobada */}
              {(infoFase?.estado_fase || faseSeleccionada.estado_fase) === 'Desaprobada' && (
                <div className="fase-alert-banner">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <AlertTriangle size={20} style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      Hay evidencias desaprobadas. El autor o el líder puede usar «Editar entrega» para enviar una corrección.
                    </span>
                  </div>
                </div>
              )}

              {(carpetas.length === 0 ||
                carpetas.some((carpeta) => carpeta.evidencias.length === 0)) && (
                <GuiaPanel
                  key={faseSeleccionada.fase_id}
                  clave={`evidencia:${faseSeleccionada.fase_id}`}
                >
                  {carpetas.length === 0
                    ? 'Crea una carpeta para organizar la primera evidencia de esta fase.'
                    : 'En una carpeta sin entregables, usa «Subir evidencia» para agregar un archivo o un enlace.'}
                </GuiaPanel>
              )}

              {/* Formulario Crear Carpeta */}
              <div className="bloque-separado">
                <p
                  className="dash-section-title"
                  style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}
                >
                  <FolderPlus size={16} /> Crear nueva carpeta
                </p>
                <form onSubmit={handleCrearCarpeta} className="add-ficha">
                  <input
                    className="add-ficha-input"
                    placeholder="Ej. Entregables Fase Analisis"
                    value={nombreCarpeta}
                    maxLength={150}
                    onChange={(e) => setNombreCarpeta(e.target.value)}
                  />
                  <button
                    className="btn-rol"
                    type="submit"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <Plus size={14} /> Crear carpeta
                  </button>
                </form>
              </div>

              {carpetas.length === 0 && (
                <div className="fases-empty-state">
                  <Folder size={36} opacity={0.4} />
                  <p className="list-vacia" style={{ margin: 0, padding: 0 }}>
                    Esta fase aún no tiene carpetas.
                  </p>
                </div>
              )}

              {/* Listado de Carpetas con Versiones de Evidencias */}
              {carpetas.map((c) => {
                const tieneReprobadas = c.evidencias.some((e) => e.resultado === 'REPROBADO');

                return (
                  <div key={c.carpeta_id} className="bloque-separado">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Folder size={18} style={{ color: 'var(--color-primary)' }} />
                        <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{c.nombre_carpeta}</h4>
                      </div>
                      <span className="admin-count" style={{ fontSize: '0.78rem' }}>
                        {c.evidencias.length}{' '}
                        {c.evidencias.length === 1 ? 'evidencia' : 'evidencias'}
                      </span>
                    </div>

                    <div
                      className="admin-table-wrap"
                      style={{ background: 'transparent', padding: 0 }}
                    >
                      <table className="admin-table tabla-adaptable">
                        <thead>
                          <tr>
                            <th>Versión</th>
                            <th>Evidencia / Recurso</th>
                            <th>Tipo</th>
                            <th>Resultado</th>
                          </tr>
                        </thead>
                        <tbody>
                          {c.evidencias.length === 0 ? (
                            <tr>
                              <td
                                colSpan={4}
                                className="list-vacia"
                                style={{ textAlign: 'center', padding: '16px 0' }}
                              >
                                Sin evidencias en esta carpeta.
                              </td>
                            </tr>
                          ) : (
                            c.evidencias.map((e) => {
                              const esReentrega = e.version_actual > 1;

                              return (
                                <tr key={e.evidencia_id}>
                                  <td data-etiqueta="Versión">
                                    <span
                                      className={`badge-version ${esReentrega ? 'reentrega' : ''}`}
                                    >
                                      {esReentrega ? (
                                        <RefreshCw size={10} />
                                      ) : (
                                        <History size={10} />
                                      )}
                                      v{e.version_actual}
                                    </span>
                                    {e.versiones?.length > 1 && (
                                      <details>
                                        <summary>Ver historial ({e.versiones.length})</summary>
                                        <ul>
                                          {e.versiones.map((v) => (
                                            <li key={v.numero}>
                                              <strong>Versión {v.numero}{v.numero === e.version_actual ? ' · Actual' : ''}</strong>
                                              {v.fecha_subida && (
                                                <time dateTime={v.fecha_subida}>{' · '}{new Date(v.fecha_subida).toLocaleDateString('es-CO')}{' '}</time>
                                              )}
                                              {v.es_archivo ? (
                                                <DescargarArchivo
                                                  evidencia={{ ...e, numero: v.numero }}
                                                />
                                              ) : (
                                                esUrlSegura(v.ubicacion) && (
                                                  <a
                                                    href={v.ubicacion}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                  >
                                                    Abrir enlace
                                                  </a>
                                                )
                                              )}
                                            </li>
                                          ))}
                                        </ul>
                                      </details>
                                    )}
                                  </td>
                                  <td data-etiqueta="Recurso">
                                    {e.es_archivo ? (
                                      <DescargarArchivo evidencia={e} />
                                    ) : esUrlSegura(e.ubicacion) ? (
                                      <a
                                        href={e.ubicacion}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="evidencia-link"
                                      >
                                        <FileText size={14} />
                                        <span>{e.nombre_evidencia}</span>
                                        <ExternalLink size={12} opacity={0.7} />
                                      </a>
                                    ) : (
                                      <span className="evidencia-link" style={{ opacity: 0.75 }}>
                                        <FileText size={14} />
                                        <span>{e.nombre_evidencia} (enlace no válido)</span>
                                      </span>
                                    )}
                                  </td>
                                  <td data-etiqueta="Tipo">{e.tipo_evidencia}</td>
                                  <td data-etiqueta="Resultado">
                                    {renderBadgeResultado(e.resultado)}
                                    {e.resultado !== 'APROBADO' &&
                                      (esLider || e.usuario_id === usuarioId) && (
                                        <div className="entrega-acciones">
                                          <button type="button" className="btn-accion" disabled={guardandoEdicion}
                                            onClick={() => {
                                              setArchivoNuevo(null);
                                              setEdicion({ evidencia: e, borrar: false });
                                              setUrlNueva(esUrlSegura(e.ubicacion) ? e.ubicacion : '');
                                            }}
                                          >
                                            Editar entrega
                                          </button>
                                          <button type="button" className="btn-cancelar" disabled={guardandoEdicion}
                                            onClick={() =>
                                              setEdicion({ evidencia: e, borrar: true })
                                            }
                                          >
                                            Retirar
                                          </button>
                                        </div>
                                      )}
                                    {edicion?.evidencia.evidencia_id === e.evidencia_id && (
                                      <form className="entrega-edicion" onSubmit={confirmarEdicion}>
                                        {edicion.borrar ? (
                                          <p>¿Retirar esta evidencia? Dejará de aparecer en la fase.</p>
                                        ) : (
                                          <label>
                                            Nuevo archivo o enlace
                                            <input
                                              type="file"
                                              accept=".pdf,.jpg,.jpeg,.png,.mp4"
                                              onChange={(event) =>
                                                setArchivoNuevo(event.target.files[0] || null)
                                              }
                                            />
                                            <input
                                              required={!archivoNuevo}
                                              type="url"
                                              maxLength={500}
                                              value={urlNueva}
                                              onChange={(event) => setUrlNueva(event.target.value)}
                                            />
                                          </label>
                                        )}
                                        <button type="submit" className="btn-rol" disabled={guardandoEdicion}>{edicion.borrar ? 'Retirar evidencia' : 'Guardar nueva versión'}</button>
                                        <button type="button" className="btn-cancelar" disabled={guardandoEdicion} onClick={() => setEdicion(null)}>
                                          Cancelar
                                        </button>
                                      </form>
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Subir Evidencia o Re-entrega */}
                    {carpetaEvidencia === c.carpeta_id ? (
                      <form
                        onSubmit={handleSubirEvidencia}
                        className="bloque-separado"
                        style={{
                          marginTop: 14,
                          background: 'var(--surface, rgba(128,128,128,0.08))',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 12,
                          }}
                        >
                          <p
                            className="dash-section-title"
                            style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}
                          >
                            <UploadCloud size={16} />
                            {tieneReprobadas ? 'Subir evidencia' : `Subir nueva evidencia`}
                          </p>
                          <button
                            type="button"
                            onClick={() => setCarpetaEvidencia(null)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--color-text-muted)',
                              cursor: 'pointer',
                            }}
                          >
                            <X size={16} />
                          </button>
                        </div>

                        <label className="modal-label">Nombre de la evidencia</label>
                        <input
                          className="modal-input"
                          placeholder="Ej. Documento de Arquitectura v2.0"
                          value={formEvidencia.nombre_evidencia}
                          onChange={(e) =>
                            setFormEvidencia({ ...formEvidencia, nombre_evidencia: e.target.value })
                          }
                        />

                        <label>
                          Archivo (PDF, JPG, PNG o MP4, máximo 10 MiB)
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.mp4"
                            onChange={(e) => setArchivo(e.target.files[0] || null)}
                          />
                        </label>
                        <label className="modal-label">Tipo de archivo/recurso</label>
                        <select
                          className="modal-select"
                          value={formEvidencia.tipo_evidencia}
                          onChange={(e) =>
                            setFormEvidencia({ ...formEvidencia, tipo_evidencia: e.target.value })
                          }
                        >
                          <option value="Documento">Documento (PDF, Word, etc.)</option>
                          <option value="Imagen">Imagen / Diagrama</option>
                          <option value="Video">Video sustentación</option>
                          <option value="Enlace">Enlace / Repositorio</option>
                        </select>

                        <label className="modal-label">
                          Link del recurso (Google Drive, GitHub, etc.)
                        </label>
                        <input
                          className="modal-input"
                          disabled={Boolean(archivo)}
                          placeholder="https://..."
                          value={formEvidencia.ubicacion}
                          onChange={(e) =>
                            setFormEvidencia({ ...formEvidencia, ubicacion: e.target.value })
                          }
                        />

                        <div className="modal-actions">
                          <button
                            type="button"
                            className="btn-cancelar"
                            onClick={() => setCarpetaEvidencia(null)}
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="btn-rol"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                          >
                            <UploadCloud size={14} /> Subir evidencia
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        className="btn-accion"
                        style={{
                          marginTop: 14,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                        onClick={() => {
                          setArchivo(null);
                          setCarpetaEvidencia(c.carpeta_id);
                        }}
                      >
                        {tieneReprobadas ? <RefreshCw size={14} /> : <Plus size={14} />}
                        Subir evidencia
                      </button>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Fases;

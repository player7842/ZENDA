import { useState } from 'react';
import { Check, ClipboardList, FileText, FolderKanban, Users } from 'lucide-react';

const fases = [
  {
    nombre: 'Análisis',
    entregables: [
      'Acta de constitución',
      'Informe de requisitos',
      'Casos de uso',
      'Cronograma y roles',
    ],
  },
  {
    nombre: 'Diseño',
    entregables: [
      'Modelo entidad-relación',
      'Diccionario de datos y API',
      'Prototipo de interfaz',
      'Plan de pruebas',
    ],
  },
  {
    nombre: 'Desarrollo',
    entregables: [
      'Autenticación y roles',
      'API de proyectos y fases',
      'Gestor de evidencias',
      'Manual técnico y de usuario',
    ],
  },
  { nombre: 'Pruebas', entregables: ['Resultados de pruebas', 'Registro de correcciones'] },
  { nombre: 'Cierre o entrega', entregables: ['Manual de usuario', 'Acta de entrega'] },
];

const entregas = [
  'approved',
  'approved',
  'approved',
  'approved',
  'approved',
  'approved',
  'rejected',
  'pending',
  'approved',
  'pending',
  'pending',
  'pending',
  'pending',
  'pending',
  'pending',
  'pending',
];
const tareasEjemplo = { confirmadas: 12, total: 16 };

const roles = [
  ['aprendiz', 'Aprendiz'],
  ['instructor', 'Instructor'],
];

export default function VistaProyecto() {
  const [rol, setRol] = useState('aprendiz');
  const [fase, setFase] = useState(0);
  const [estados, setEstados] = useState(entregas);
  const esInstructor = rol === 'instructor';
  const actual = fases[fase];
  const inicio = fases.slice(0, fase).reduce((total, item) => total + item.entregables.length, 0);
  const total = estados.length;
  const completadas = estados.filter((estado) => estado !== 'pending').length;
  const aprobadas = estados.filter((estado) => estado === 'approved').length;
  const rechazadas = estados.filter((estado) => estado === 'rejected').length;
  const faseCompletadas = estados
    .slice(inicio, inicio + actual.entregables.length)
    .filter((estado) => estado !== 'pending').length;
  const avance = completadas ? Math.round((aprobadas / completadas) * 100) : 0;
  const requiereRevision = esInstructor && rechazadas > 0;
  const metricas = [
    [FolderKanban, String(fases.length), 'Fases'],
    [ClipboardList, tareasEjemplo.confirmadas + '/' + tareasEjemplo.total, 'Tareas confirmadas'],
    [FileText, completadas + '/' + total, 'Evidencias'],
    [Users, '5', 'Integrantes'],
  ];

  function actualizar(indice, estado) {
    setEstados((prev) => prev.map((valor, i) => (i === indice ? estado : valor)));
  }

  function inclinar(event) {
    if (
      event.pointerType !== 'mouse' ||
      !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches
    )
      return;
    const marco = event.currentTarget;
    const rect = marco.getBoundingClientRect();
    marco.style.setProperty(
      '--tarjeta-giro-y',
      ((event.clientX - rect.left) / rect.width - 0.5) * 4 + 'deg',
    );
    marco.style.setProperty(
      '--tarjeta-giro-x',
      (0.5 - (event.clientY - rect.top) / rect.height) * 4 + 'deg',
    );
  }

  function centrar(event) {
    event.currentTarget.style.removeProperty('--tarjeta-giro-x');
    event.currentTarget.style.removeProperty('--tarjeta-giro-y');
  }

  return (
    <div className="hero-preview reveal">
      <div className="vista-tarjeta-marco" onPointerMove={inclinar} onPointerLeave={centrar}>
        <div className="dashboard-card">
          <div className="card-role-bar">
            <div className="role-switcher" role="group" aria-label="Cambiar vista de ejemplo">
              {roles.map(([id, nombre]) => (
                <button
                  type="button"
                  key={id}
                  className={rol === id ? 'role-tab active' : 'role-tab'}
                  aria-pressed={rol === id}
                  onClick={() => setRol(id)}
                >
                  Vista {nombre}
                </button>
              ))}
            </div>
            <span className="ficha-pill">Ficha de ejemplo · ADSO</span>
          </div>
          <div className="dashboard-header">
            <div>
              <span className="small-title">Proyecto de ejemplo</span>
              <h3>Plataforma de Gestión ZENDA</h3>
            </div>
            <span className={requiereRevision ? 'status review' : 'status'}>
              {requiereRevision ? 'Con desaprobadas' : 'En proceso'}
            </span>
          </div>
          <div className="progress-section">
            <div className="progress-info">
              <span>Avance de evidencias</span>
              <strong aria-live="polite">{avance}%</strong>
            </div>
            <div
              className="progress-bar"
              role="progressbar"
              aria-label="Evidencias aprobadas sobre las cargadas"
              aria-valuenow={avance}
            >
              <div className="progress-value" style={{ width: avance + '%' }} />
            </div>
          </div>
          <div className="preview-grid">
            {metricas.map(([Icono, cantidad, etiqueta]) => (
              <div className="preview-item" key={etiqueta}>
                <Icono size={20} aria-hidden="true" />
                <div>
                  <strong>{cantidad}</strong>
                  <span>{etiqueta}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="phase-tabs" role="group" aria-label="Fases del ejemplo">
            {fases.map(({ nombre }, indice) => (
              <button
                type="button"
                key={nombre}
                className={fase === indice ? 'phase-tab-btn active' : 'phase-tab-btn'}
                aria-pressed={fase === indice}
                onClick={() => setFase(indice)}
              >
                <span className="phase-dot" aria-hidden="true" />
                Fase {indice + 1} · {nombre}
              </button>
            ))}
          </div>
          <div className="deliverables-box">
            <div className="deliverables-header" aria-live="polite">
              <span>Entregables · {actual.nombre}</span>
              <span>
                {faseCompletadas}/{actual.entregables.length} cargados
              </span>
            </div>
            <div className="deliverables-list">
              {actual.entregables.map((nombre, indice) => {
                const id = inicio + indice;
                const estado = estados[id];
                const cargada = estado !== 'pending';
                return (
                  <div className="deliverable-row" key={nombre}>
                    <div className="deliverable-left">
                      {!esInstructor && (
                        <button
                          type="button"
                          className={cargada ? 'check-toggle checked' : 'check-toggle'}
                          aria-label={'Marcar evidencia de ' + nombre}
                          aria-pressed={cargada}
                          onClick={() => actualizar(id, cargada ? 'pending' : 'submitted')}
                        >
                          {cargada && <Check size={13} aria-hidden="true" />}
                        </button>
                      )}
                      <span
                        className={
                          cargada && !esInstructor ? 'deliverable-title done' : 'deliverable-title'
                        }
                      >
                        {nombre}
                      </span>
                    </div>
                    {esInstructor && cargada ? (
                      <div className="instructor-actions">
                        <button
                          type="button"
                          className={
                            'inst-btn approve' + (estado === 'approved' ? ' selected' : '')
                          }
                          aria-pressed={estado === 'approved'}
                          aria-label={'Aprobar ' + nombre}
                          onClick={() => actualizar(id, 'approved')}
                        >
                          Aprobar
                        </button>
                        <button
                          type="button"
                          className={
                            'inst-btn observe' + (estado === 'rejected' ? ' selected' : '')
                          }
                          aria-pressed={estado === 'rejected'}
                          aria-label={'Desaprobar ' + nombre}
                          onClick={() => actualizar(id, 'rejected')}
                        >
                          Desaprobar
                        </button>
                      </div>
                    ) : (
                      <span
                        className={cargada ? 'deliverable-tag uploaded' : 'deliverable-tag pending'}
                      >
                        {cargada ? 'Evidencia cargada' : 'Pendiente'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="instructor-banner">
            <strong>{esInstructor ? 'Revisión del instructor' : 'Equipo de ejemplo · ADSO'}</strong>
            <span aria-live="polite">
              {esInstructor
                ? aprobadas + ' aprobadas · ' + rechazadas + ' desaprobadas'
                : completadas + ' de ' + total + ' cargadas'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

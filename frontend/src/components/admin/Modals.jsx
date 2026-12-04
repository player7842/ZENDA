import SelectorFicha from './SelectorFicha';
import DialogoPanel from '../ui/DialogoPanel';
import ClaveVisible from '../ui/ClaveVisible';
/*
  Los modales de "seguridad" del panel admin.
  Refactor UI/UX: Inclusión del campo Ficha en el formulario de usuario cuando el rol es APRENDIZ,
  estilos pulidos, avisos defensivos e iconografía.
*/

import { useState } from 'react';
import { ShieldCheck, AlertCircle } from 'lucide-react';

const TIPOS_DOCUMENTO = ['CC', 'TI', 'CE', 'PA', 'PPT', 'PEP'];
const ROLES = [
  { valor: 'APRENDIZ', label: 'Aprendiz' },
  { valor: 'INSTRUCTOR', label: 'Instructor' },
  { valor: 'COORDINADOR', label: 'Coordinador' },
  { valor: 'ADMINISTRADOR', label: 'Administrador' },
];
const JORNADAS = ['Diurna', 'Nocturna', 'Mixta'];

// Modal con el formulario de usuario (crear o editar según `initial`)
export function UserFormModal({
  titulo,
  initial, // si viene, es EDITAR (prellenado); si no, CREAR
  fichaFija,
  fichas = [],
  rolFijo, // rol obligatorio o null
  errorServidor,
  cargando,
  onConfirmar, // recibe el form (con password del admin)
  onCerrar,
}) {
  const [form, setForm] = useState(() => ({
    nombre: initial?.nombre || '',
    apellido: initial?.apellido || '',
    correo: initial?.correo || '',
    tipo_documento: initial?.tipo_documento || 'CC',
    numero_documento: initial?.numero_documento || '',
    ficha: fichaFija || initial?.ficha || '', // Campo de ficha asignada
    rol: initial?.rol || rolFijo || 'APRENDIZ',
    userPassword: '', // solo para crear
    password: '', // contraseña del admin siempre
  }));
  const [error, setError] = useState('');

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const manejarSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!form.nombre || !form.apellido || !form.correo || !form.numero_documento) {
      return setError('Por favor completa los campos obligatorios del usuario.');
    }
    if (!/^[0-9]{6,11}$/.test(form.numero_documento))
      return setError('El documento debe tener de 6 a 11 dígitos.');
    if (!form.password) {
      return setError('Ingresa tu contraseña de Administrador para autorizar los cambios.');
    }
    if (!initial && !form.userPassword) {
      return setError('Ingresa la contraseña para la nueva cuenta.');
    }
    onConfirmar(form);
  };

  const esAprendiz = form.rol === 'APRENDIZ';

  return (
    <DialogoPanel
      titulo={titulo}
      cerrar={() => {
        if (!cargando) onCerrar();
      }}
    >
      <div>
        <form onSubmit={manejarSubmit}>
          <div className="modal-grid" style={{ marginBottom: 10 }}>
            <div>
              <label htmlFor="admin-nombre" className="modal-label">
                Nombre
              </label>
              <input
                id="admin-nombre"
                required
                name="nombre"
                value={form.nombre}
                onChange={cambiar}
                className="modal-input"
                placeholder="Nombre"
              />
            </div>
            <div>
              <label htmlFor="admin-apellido" className="modal-label">
                Apellido
              </label>
              <input
                id="admin-apellido"
                required
                name="apellido"
                value={form.apellido}
                onChange={cambiar}
                className="modal-input"
                placeholder="Apellido"
              />
            </div>
          </div>

          <label htmlFor="admin-correo" className="modal-label">
            Correo Institucional
          </label>
          <input
            id="admin-correo"
            required
            name="correo"
            type="email"
            value={form.correo}
            onChange={cambiar}
            className="modal-input"
            placeholder="usuario@soy.sena.edu.co"
            style={{ marginBottom: 10 }}
          />

          <div className="modal-grid" style={{ marginBottom: 10 }}>
            <div>
              <label htmlFor="admin-tipo_documento" className="modal-label">
                Tipo Doc.
              </label>
              <select
                id="admin-tipo_documento"
                required
                name="tipo_documento"
                value={form.tipo_documento}
                onChange={cambiar}
                className="modal-input"
              >
                {TIPOS_DOCUMENTO.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="admin-numero_documento" className="modal-label">
                Nro. Documento
              </label>
              <input
                id="admin-numero_documento"
                required
                inputMode="numeric"
                pattern="[0-9]{6,11}"
                minLength={6}
                maxLength={11}
                title="Entre 6 y 11 dígitos"
                name="numero_documento"
                value={form.numero_documento}
                aria-describedby="regla-documento"
                onChange={(e) =>
                  setForm({
                    ...form,
                    numero_documento: e.target.value.replace(/[^0-9]/g, '').slice(0, 11),
                  })
                }
                className="modal-input"
                placeholder="Número de Identificación"
              />
              <small id="regla-documento" className="ayuda-documento">
                De 6 a 11 dígitos · {String(form.numero_documento).length}/11
              </small>
            </div>
          </div>

          {!rolFijo && (
            <div style={{ marginBottom: 10 }}>
              <label htmlFor="admin-rol" className="modal-label">
                Rol en el Sistema
              </label>
              <select
                id="admin-rol"
                required
                name="rol"
                value={form.rol}
                onChange={cambiar}
                className="modal-input"
              >
                {ROLES.map((r) => (
                  <option key={r.valor} value={r.valor}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Campo de Ficha visible únicamente si es Aprendiz */}
          {esAprendiz &&
            (initial ? (
              <p className="admin-count">Ficha actual: {form.ficha || 'Sin asignar'}</p>
            ) : (
              <SelectorFicha
                fichas={fichas}
                valor={form.ficha}
                cambiar={(ficha) => setForm({ ...form, ficha })}
                obligatorio
              />
            ))}

          {!initial && (
            <div style={{ marginBottom: 10 }}>
              <label htmlFor="admin-userPassword" className="modal-label">
                Contraseña de la nueva cuenta
              </label>
              <ClaveVisible
                id="admin-userPassword"
                required
                minLength={8}
                name="userPassword"
                value={form.userPassword}
                onChange={cambiar}
                className="modal-input"
                placeholder="Mínimo 8 caracteres"
              />
            </div>
          )}

          <div
            style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(128,128,128,0.15)' }}
          >
            <label
              htmlFor="clave-admin-alta"
              className="modal-label"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                color: 'var(--color-primary)',
              }}
            >
              <ShieldCheck size={14} /> Tu contraseña de Administrador (para confirmar)
            </label>
            <ClaveVisible
              id="clave-admin-alta"
              required
              name="password"
              value={form.password}
              onChange={cambiar}
              className="modal-input"
              placeholder="Confirma con tu contraseña"
            />
          </div>

          {(error || errorServidor) && (
            <div
              role="alert"
              className="server-error"
              style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <AlertCircle size={16} /> {error || errorServidor}
            </div>
          )}

          <div className="modal-actions" style={{ marginTop: 16 }}>
            <button type="button" className="btn-cancelar" onClick={onCerrar} disabled={cargando}>
              Cancelar
            </button>
            <button type="submit" className="btn-rol" disabled={cargando}>
              {cargando ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </DialogoPanel>
  );
}

// Modal del formulario de ficha
export function FichaFormModal({
  titulo,
  initial,
  programas,
  errorServidor,
  cargando,
  onConfirmar,
  onCerrar,
}) {
  const [form, setForm] = useState(() => ({
    codigo_programa: initial?.codigo_programa || '',
    numero_ficha: initial?.numero_ficha || '',
    fecha_inicio: initial?.fecha_inicio || '',
    fecha_fin: initial?.fecha_fin || '',
    jornada: initial?.jornada || 'Diurna',
    password: '',
  }));
  const [error, setError] = useState('');

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const manejarSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (
      !form.codigo_programa ||
      !form.numero_ficha ||
      !form.fecha_inicio ||
      !form.fecha_fin ||
      !form.jornada
    ) {
      return setError('Completa todos los campos obligatorios de la ficha.');
    }
    if (new Date(form.fecha_fin) <= new Date(form.fecha_inicio)) {
      return setError('La fecha de fin debe ser posterior a la fecha de inicio.');
    }
    if (!form.password) {
      return setError('Escribe tu contraseña de admin para confirmar la acción.');
    }
    onConfirmar(form);
  };

  return (
    <DialogoPanel
      titulo={titulo}
      cerrar={() => {
        if (!cargando) onCerrar();
      }}
    >
      <div>
        <form onSubmit={manejarSubmit}>
          <label htmlFor="admin-codigo_programa" className="modal-label">
            Programa de Formación
          </label>
          <select
            id="admin-codigo_programa"
            required
            name="codigo_programa"
            value={form.codigo_programa}
            onChange={cambiar}
            className="modal-input"
            disabled={!!initial}
            style={{ marginBottom: 10 }}
          >
            <option value="">Selecciona un programa</option>
            {programas.map((p) => (
              <option key={p.programa_id} value={p.codigo_programa}>
                {p.codigo_programa} - {p.nombre_programa}
              </option>
            ))}
          </select>

          <label htmlFor="admin-numero_ficha" className="modal-label">
            Número de Ficha
          </label>
          <input
            id="admin-numero_ficha"
            required
            name="numero_ficha"
            value={form.numero_ficha}
            onChange={cambiar}
            className="modal-input"
            placeholder="Ej: 2724290"
            style={{ marginBottom: 10 }}
          />

          <div className="modal-grid" style={{ marginBottom: 10 }}>
            <div>
              <label htmlFor="admin-fecha_inicio" className="modal-label">
                Fecha de Inicio
              </label>
              <input
                id="admin-fecha_inicio"
                required
                name="fecha_inicio"
                type="date"
                value={form.fecha_inicio}
                onChange={cambiar}
                className="modal-input"
              />
            </div>
            <div>
              <label htmlFor="admin-fecha_fin" className="modal-label">
                Fecha de Fin
              </label>
              <input
                id="admin-fecha_fin"
                required
                name="fecha_fin"
                type="date"
                value={form.fecha_fin}
                onChange={cambiar}
                className="modal-input"
              />
            </div>
          </div>

          <label htmlFor="admin-jornada" className="modal-label">
            Jornada
          </label>
          <select
            id="admin-jornada"
            required
            name="jornada"
            value={form.jornada}
            onChange={cambiar}
            className="modal-input"
            style={{ marginBottom: 12 }}
          >
            {JORNADAS.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
          </select>

          <div style={{ paddingTop: 12, borderTop: '1px solid rgba(128,128,128,0.15)' }}>
            <label
              htmlFor="admin-password"
              className="modal-label"
              style={{ color: 'var(--color-primary)' }}
            >
              Tu contraseña de admin (para confirmar)
            </label>
            <ClaveVisible
              id="admin-password"
              required
              name="password"
              value={form.password}
              onChange={cambiar}
              className="modal-input"
              placeholder="Tu contraseña"
            />
          </div>

          {(error || errorServidor) && (
            <div
              role="alert"
              className="server-error"
              style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <AlertCircle size={16} /> {error || errorServidor}
            </div>
          )}

          <div className="modal-actions" style={{ marginTop: 16 }}>
            <button type="button" className="btn-cancelar" onClick={onCerrar} disabled={cargando}>
              Cancelar
            </button>
            <button type="submit" className="btn-rol" disabled={cargando}>
              {cargando ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </DialogoPanel>
  );
}

// Modal de confirmación: pide la contraseña del admin
export function ConfirmPasswordModal({
  titulo,
  mensaje,
  children,
  textoBoton = 'Confirmar',
  errorServidor,
  cargando,
  onConfirmar,
  onCerrar,
}) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const manejarSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!password) return setError('Escribe tu contraseña para confirmar.');
    onConfirmar(password);
  };

  return (
    <DialogoPanel
      titulo={titulo}
      cerrar={() => {
        if (!cargando) onCerrar();
      }}
    >
      <div>
        <p className="admin-count" style={{ marginBottom: 14 }}>
          {mensaje}
        </p>

        <form onSubmit={manejarSubmit}>
          {children}
          <label
            htmlFor="confirmacion-admin"
            className="modal-label"
            style={{ color: 'var(--color-primary)' }}
          >
            Tu contraseña de Administrador
          </label>
          <ClaveVisible
            id="confirmacion-admin"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="modal-input"
            placeholder="Confirma con tu contraseña"
          />
          {(error || errorServidor) && (
            <div
              role="alert"
              className="server-error"
              style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <AlertCircle size={16} /> {error || errorServidor}
            </div>
          )}

          <div className="modal-actions" style={{ marginTop: 16 }}>
            <button type="button" className="btn-cancelar" onClick={onCerrar} disabled={cargando}>
              Cancelar
            </button>
            <button type="submit" className="btn-rol" disabled={cargando}>
              {cargando ? 'Procesando...' : textoBoton}
            </button>
          </div>
        </form>
      </div>
    </DialogoPanel>
  );
}

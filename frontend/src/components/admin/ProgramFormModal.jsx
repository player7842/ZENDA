import { useState } from 'react';
import { X, BookOpen, Plus, Save } from 'lucide-react';

function ProgramFormModal({ titulo, initial = null, cargando, error, onConfirmar, onCerrar }) {
  const [form, setForm] = useState({
    nombre_programa: initial?.nombre_programa ?? '',
    codigo_programa: initial?.codigo_programa ?? '',
  });
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirmar({ ...form, password });
    setPassword('');
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content-lg" style={{ maxWidth: 480 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={20} style={{ color: 'var(--color-primary)' }} />
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{titulo}</h3>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            disabled={cargando}
            onClick={onCerrar}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-muted)',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="modal-label" htmlFor="programa-nombre">
            Nombre del programa
          </label>
          <input
            id="programa-nombre"
            className="modal-input"
            required
            maxLength={220}
            disabled={cargando}
            placeholder="Ej: Análisis y Desarrollo de Software"
            value={form.nombre_programa}
            onChange={(e) => setForm({ ...form, nombre_programa: e.target.value })}
            style={{ marginBottom: 12 }}
          />

          <label className="modal-label" htmlFor="programa-codigo">
            Código del programa
          </label>
          <input
            id="programa-codigo"
            className="modal-input"
            required
            inputMode="numeric"
            pattern="[0-9]+"
            disabled={cargando}
            placeholder="Ej: 228106"
            value={form.codigo_programa}
            onChange={(e) => setForm({ ...form, codigo_programa: e.target.value })}
            style={{ marginBottom: 12 }}
          />

          <label className="modal-label" htmlFor="programa-password">
            Tu contraseña de administrador
          </label>
          <input
            id="programa-password"
            className="modal-input"
            type="password"
            autoComplete="current-password"
            required
            disabled={cargando}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ marginBottom: 16 }}
          />

          {error && (
            <div className="server-error" role="alert">
              {error}
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-cancelar" onClick={onCerrar} disabled={cargando}>
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-rol"
              disabled={cargando}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {initial ? <Save size={14} /> : <Plus size={14} />}
              {cargando ? 'Guardando...' : initial ? 'Guardar cambios' : 'Crear programa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProgramFormModal;

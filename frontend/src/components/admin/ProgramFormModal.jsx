import DialogoPanel from '../ui/DialogoPanel';
import ClaveVisible from '../ui/ClaveVisible';
import { useState } from 'react';
import { Plus, Save } from 'lucide-react';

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
    <DialogoPanel
      titulo={titulo}
      cerrar={() => {
        if (!cargando) onCerrar();
      }}
    >
      <div>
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
          <ClaveVisible
            id="programa-password"
            className="modal-input"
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
    </DialogoPanel>
  );
}

export default ProgramFormModal;

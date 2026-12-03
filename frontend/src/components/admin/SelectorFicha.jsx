import { useId, useState } from 'react';
import { List, Hash } from 'lucide-react';

export default function SelectorFicha({ fichas, valor, cambiar, obligatorio = false }) {
  const [manual, setManual] = useState(false);
  const id = useId();
  const codigo = String(valor || '');
  const existe = fichas.some((f) => String(f.numero_ficha) === codigo);
  const invalido = manual && codigo && !existe;
  function modo(nuevo) {
    if (!existe) cambiar('');
    setManual(nuevo);
  }
  return (
    <fieldset className="selector-ficha">
      <legend>Ficha de formación{obligatorio && ' (obligatoria)'}</legend>
      <div className="selector-modos">
        <button type="button" aria-pressed={!manual} onClick={() => modo(false)}>
          <List size={16} />
          Elegir de la lista
        </button>
        <button type="button" aria-pressed={manual} onClick={() => modo(true)}>
          <Hash size={16} />
          Ingresar número
        </button>
      </div>
      {manual ? (
        <input
          id={id}
          className="modal-input"
          aria-label="Número de ficha"
          inputMode="numeric"
          maxLength={10}
          placeholder="Escribe el número de ficha"
          value={codigo}
          required={obligatorio}
          aria-invalid={Boolean(invalido)}
          aria-describedby={invalido ? id + '-error' : undefined}
          ref={(nodo) => {
            if (nodo)
              nodo.setCustomValidity(invalido ? 'Elige una ficha registrada y disponible.' : '');
          }}
          onChange={(e) => cambiar(e.target.value.replace(/[^0-9]/g, ''))}
        />
      ) : (
        <select
          id={id}
          className="modal-input"
          aria-label="Ficha registrada"
          value={codigo}
          required={obligatorio}
          onChange={(e) => cambiar(e.target.value)}
        >
          <option value="">Selecciona una ficha</option>
          {fichas.map((f) => (
            <option key={f.ficha_id} value={f.numero_ficha}>
              {f.numero_ficha} · {f.nombre_programa} · {f.jornada}
            </option>
          ))}
        </select>
      )}
      {invalido && (
        <small id={id + '-error'}>Ese número no está entre las fichas disponibles.</small>
      )}
    </fieldset>
  );
}

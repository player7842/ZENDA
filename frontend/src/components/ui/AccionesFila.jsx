import { useId, useRef, useState } from 'react';
import { Ellipsis } from 'lucide-react';

export default function AccionesFila({ etiqueta, children }) {
  const [abierto, mostrar] = useState(false);
  const boton = useRef(null);
  const id = useId();
  function cerrar() {
    boton.current?.focus({ preventScroll: true });
    mostrar(false);
  }
  return (
    <div
      className="acciones-fila"
      data-abierto={abierto}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && abierto) {
          e.preventDefault();
          e.stopPropagation();
          cerrar();
        }
      }}
    >
      <button
        type="button"
        className="btn-accion"
        ref={boton}
        aria-label={etiqueta}
        title={etiqueta}
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => mostrar(!abierto)}
      >
        <Ellipsis size={18} aria-hidden="true" />
      </button>
      <div id={id} className="acciones-fila-carril" inert={!abierto}>
        <div className="acciones-fila-recorte">
          <div className="acciones-fila-opciones">{children(cerrar)}</div>
        </div>
      </div>
    </div>
  );
}

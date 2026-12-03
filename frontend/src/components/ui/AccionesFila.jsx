import { useRef } from 'react';
import { Ellipsis } from 'lucide-react';

export default function AccionesFila({ etiqueta, children }) {
  const control = useRef(null);

  const cerrar = () => {
    control.current.open = false;
  };

  return (
    <details
      className="acciones-fila"
      ref={control}
      onKeyDown={(evento) => {
        if (evento.key === 'Escape' && control.current.open) {
          cerrar();
          control.current.querySelector('summary')?.focus();
        }
      }}
    >
      <summary className="btn-accion" aria-label={etiqueta} title={etiqueta}>
        <Ellipsis size={18} aria-hidden="true" />
      </summary>
      <div className="acciones-fila-opciones">{children(cerrar)}</div>
    </details>
  );
}

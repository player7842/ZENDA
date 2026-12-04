import { useId, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function DialogoPanel({ titulo, cerrar, children }) {
  const ref = useRef(null);
  const tituloId = useId();
  useLayoutEffect(() => {
    const origen = document.activeElement;
    const dialogo = ref.current;
    dialogo.showModal();
    return () => {
      dialogo.close();
      origen?.focus({ preventScroll: true });
    };
  }, []);
  function navegarConFlechas(evento) {
    if (
      !evento.key.startsWith('Arrow') ||
      evento.target.closest('input,select,textarea,[contenteditable="true"]')
    )
      return;
    if (evento.target.closest('dialog') !== ref.current) return;
    const controles = [
      ...ref.current.querySelectorAll(
        'button:not(:disabled),a[href],input:not(:disabled),select,textarea',
      ),
    ].filter((nodo) => nodo.getClientRects().length && nodo.closest('dialog') === ref.current);
    const indice = controles.indexOf(document.activeElement);
    const paso = ['ArrowUp', 'ArrowLeft'].includes(evento.key) ? -1 : 1;
    const siguiente = controles[indice + paso];
    if (siguiente) {
      evento.preventDefault();
      siguiente.focus();
    }
  }
  return (
    <dialog
      ref={ref}
      className="dialogo-panel"
      aria-labelledby={tituloId}
      onKeyDown={navegarConFlechas}
      onCancel={(evento) => {
        if (evento.target !== evento.currentTarget) return;
        evento.stopPropagation();
        evento.preventDefault();
        cerrar();
      }}
    >
      <header>
        <h2 id={tituloId}>{titulo}</h2>
        <button type="button" aria-label="Cerrar" onClick={cerrar}>
          <X size={20} />
        </button>
      </header>
      <div className="dialogo-contenido">{children}</div>
    </dialog>
  );
}

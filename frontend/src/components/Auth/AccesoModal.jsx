import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AccesoModal({ titulo, children }) {
  const dialogo = useRef(null);
  const navigate = useNavigate();
  const cerrar = useRef(null);

  useEffect(() => {
    const elemento = dialogo.current;
    const origen = document.activeElement;
    elemento.showModal();
    useEffect(() => {
      cerrar.current.focus({ preventScroll: true });
      dialogo.current.scrollTop = 0;
    }, [titulo]);

    return () => {
      elemento.close();
      if (origen instanceof HTMLElement && origen.isConnected)
        origen.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialogo}
      className="acceso-modal"
      aria-label={titulo}
      onCancel={(event) => {
        event.preventDefault();
        navigate(-1);
      }}
    >
      <button
        ref={cerrar}
        type="button"
        className="acceso-cerrar"
        onClick={() => navigate(-1)}
        aria-label="Cerrar formulario"
      >
        Cerrar ×
      </button>
      {children}
    </dialog>
  );
}

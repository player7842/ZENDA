import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import '../../styles/AccesoModal.css';
import { useNavigate } from 'react-router-dom';

export default function AccesoModal({ titulo, children }) {
  const dialogo = useRef(null);
  const navigate = useNavigate();
  const cerrar = useRef(null);

  useEffect(() => {
    const elemento = dialogo.current;
    const origen = document.activeElement;
    if (!elemento.open) elemento.showModal();

    return () => {
      elemento.close();
      if (origen instanceof HTMLElement && origen.isConnected)
        origen.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    dialogo.current.scrollTop = 0;
    cerrar.current.focus({ preventScroll: true });
  }, [titulo]);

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
      <div className="acceso-cabecera">
        <span>{titulo}</span>
        <button
          ref={cerrar}
          type="button"
          className="acceso-cerrar"
          onClick={() => navigate(-1)}
          aria-label="Cerrar formulario"
        >
          <X size={21} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

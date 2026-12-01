import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AccesoModal({ titulo, children }) {
  const dialogo = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const elemento = dialogo.current;
    elemento.showModal();
    return () => elemento.close();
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

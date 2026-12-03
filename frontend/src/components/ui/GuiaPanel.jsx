import { useState } from 'react';

export default function GuiaPanel({ clave, children }) {
  const id = `zenda-guia:${clave}`;
  const [oculta, setOculta] = useState(() => {
    try {
      return sessionStorage.getItem(id) === '1';
    } catch {
      return false;
    }
  });

  if (oculta) return null;

  const descartar = () => {
    setOculta(true);
    try {
      sessionStorage.setItem(id, '1');
    } catch {
      // La guía puede descartarse aunque el navegador rechace el almacenamiento.
    }
  };

  return (
    <aside className="guia-panel" aria-label="Orientación">
      <p>{children}</p>
      <button className="btn-accion" type="button" onClick={descartar}>
        Ocultar guía
      </button>
    </aside>
  );
}

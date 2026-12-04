import { useId, useState } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

export default function PanelLateral({ children }) {
  const [compacto, setCompacto] = useState(false);
  const id = useId();
  const Icono = compacto ? PanelLeftOpen : PanelLeftClose;
  const accion = compacto ? 'Expandir barra lateral' : 'Colapsar barra lateral';

  return (
    <aside className={`admin-sidebar${compacto ? ' admin-sidebar-compacta' : ''}`}>
      <button
        type="button"
        className="admin-sidebar-control"
        aria-label={accion}
        title={accion}
        aria-controls={id}
        aria-expanded={!compacto}
        onClick={() => setCompacto((valor) => !valor)}
      >
        <Icono size={19} aria-hidden="true" />
      </button>
      <div className="admin-sidebar-contenido" id={id}>
        {children}
      </div>
    </aside>
  );
}

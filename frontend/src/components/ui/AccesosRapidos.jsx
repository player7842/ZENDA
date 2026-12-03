import { ArrowUpRight } from 'lucide-react';

export default function AccesosRapidos({ acciones, abrir }) {
  return (
    <nav className="accesos-panel" aria-label="Accesos rápidos">
      <h2>Accesos rápidos</h2>
      <div>
        {acciones.map(([id, nombre]) => (
          <button key={id} type="button" onClick={() => abrir(id)}>
            {nombre}
            <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        ))}
      </div>
    </nav>
  );
}

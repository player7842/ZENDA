import { useEffect, useRef, useState } from 'react';
import { Cookie, Settings2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCookies } from '../context/CookiesContext';
import '../styles/CookieBanner.css';

function ControlesCookies({ eleccion, elegir }) {
  const [recordarTema, setRecordarTema] = useState(eleccion?.tema ?? false);

  return (
    <>
      <ul className="aviso-cookies-categorias">
        <li>
          <strong>Esenciales</strong>
          <span className="aviso-cookies-estado">Siempre activas</span>
          <p>Permiten renovar tu sesión cuando inicias sesión en ZENDA.</p>
        </li>
        <li>
          <label className="aviso-cookies-opcion">
            <strong>Recordar el tema claro u oscuro</strong>
            <input
              type="checkbox"
              checked={recordarTema}
              onChange={(event) => setRecordarTema(event.target.checked)}
            />
          </label>
          <p>
            Elige si quieres guardar el tema que selecciones. Puedes cambiarlo en cualquier momento.
          </p>
        </li>
      </ul>
      <div className="aviso-cookies-acciones">
        <button type="button" onClick={() => elegir(recordarTema, 'sesion')}>
          Guardar esta vez
        </button>
        <button
          type="button"
          className="aviso-cookies-principal"
          onClick={() => elegir(recordarTema, 'navegador')}
        >
          Guardar preferencias
        </button>
      </div>
    </>
  );
}

export default function CookieBanner() {
  const { eleccion, configurando, abrirPreferencias, cerrarPreferencias, elegir } = useCookies();
  const titulo = useRef(null);

  useEffect(() => {
    if (configurando) titulo.current?.focus({ preventScroll: true });
  }, [configurando]);

  if (eleccion && !configurando) return null;

  return (
    <section
      className="aviso-cookies"
      aria-labelledby="titulo-aviso-cookies"
      onKeyDown={(event) => {
        if (configurando && event.key === 'Escape') cerrarPreferencias();
      }}
    >
      <div className="aviso-cookies-cabecera">
        <span className="aviso-cookies-icono">
          <Cookie size={22} aria-hidden="true" />
        </span>
        <h2 id="titulo-aviso-cookies" ref={titulo} tabIndex={-1}>
          {configurando ? 'Preferencias de cookies' : 'Cookies en ZENDA'}
        </h2>
        {configurando && (
          <button
            type="button"
            className="aviso-cookies-cerrar"
            onClick={cerrarPreferencias}
            aria-label="Cerrar preferencias"
          >
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>
      <p>
        Usamos una cookie para renovar tu sesión. Puedes permitir que ZENDA recuerde tu tema y
        revisar tu elección desde la <Link to="/cookies">Política de cookies</Link>. Consulta
        también nuestra <Link to="/privacidad">Política de privacidad</Link>.
      </p>
      {configurando ? (
        <ControlesCookies eleccion={eleccion} elegir={elegir} />
      ) : (
        <div className="aviso-cookies-acciones">
          <button type="button" onClick={abrirPreferencias}>
            <Settings2 size={17} aria-hidden="true" /> Preferencias
          </button>
          <button type="button" onClick={() => elegir(false, 'navegador')}>
            Solo esenciales
          </button>
          <button
            type="button"
            className="aviso-cookies-principal"
            onClick={() => elegir(true, 'navegador')}
          >
            Aceptar todas
          </button>
        </div>
      )}
    </section>
  );
}

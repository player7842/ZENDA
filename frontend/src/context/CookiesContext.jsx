import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  CLAVE_AVISO_COOKIES,
  guardarPreferenciasCookies,
  leerPreferenciasCookies,
} from './preferenciasCookies';

const CookiesContext = createContext(null);

export function CookiesProvider({ children }) {
  const [eleccion, setEleccion] = useState(leerPreferenciasCookies);
  const [configurando, setConfigurando] = useState(false);
  const origen = useRef(null);

  useEffect(() => {
    function sincronizar(evento) {
      if (evento.key === CLAVE_AVISO_COOKIES || evento.key === null) {
        setEleccion(leerPreferenciasCookies());
      }
    }
    window.addEventListener('storage', sincronizar);
    return () => window.removeEventListener('storage', sincronizar);
  }, []);

  function abrirPreferencias(evento) {
    origen.current = evento?.currentTarget ?? null;
    setConfigurando(true);
  }

  function cerrarPreferencias() {
    setConfigurando(false);
    if (origen.current?.isConnected) origen.current.focus({ preventScroll: true });
    origen.current = null;
  }

  function elegir(tema, ambito) {
    const resultado = { ambito, tema };
    guardarPreferenciasCookies(resultado);
    setEleccion(resultado);
    cerrarPreferencias();
  }

  return (
    <CookiesContext.Provider
      value={{ eleccion, configurando, abrirPreferencias, cerrarPreferencias, elegir }}
    >
      {children}
    </CookiesContext.Provider>
  );
}

export function useCookies() {
  return useContext(CookiesContext);
}

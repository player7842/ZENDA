import { createContext, useContext, useEffect, useState } from 'react';
import { useCookies } from './CookiesContext';
import { leerTemaGuardado, preferenciasTema } from './preferenciasCookies';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const { eleccion } = useCookies();
  const [theme, setTheme] = useState(() => leerTemaGuardado(eleccion));

  useEffect(() => {
    document.body.classList.toggle('light', theme === 'light');
    preferenciasTema(eleccion, theme);
  }, [eleccion, theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

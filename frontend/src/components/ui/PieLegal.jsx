import { Link } from 'react-router-dom';

export default function PieLegal() {
  return (
    <footer className="pie-legal">
      <nav aria-label="Documentos legales de ZENDA">
        <Link to="/terminos">Términos</Link>
        <Link to="/privacidad">Privacidad</Link>
        <Link to="/cookies">Cookies</Link>
        <Link to="/tratamiento-datos">Tratamiento de datos</Link>
      </nav>
      <small>© {new Date().getFullYear()} ZENDA</small>
    </footer>
  );
}

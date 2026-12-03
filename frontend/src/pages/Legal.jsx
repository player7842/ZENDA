import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCookies } from '../context/CookiesContext';
import ThemeToggle from '../components/ThemeToggle';
import ZendaLogo from '../components/ZendaLogo';
import '../styles/Legal.css';

const LEY = 'https://cancilleria.gov.co/normograma/compilacion/docs/ley_1581_2012.htm';
const POLITICA_SENA =
  'https://www.sena.edu.co/es-co/transparencia/documents/proteccion_datos_personales_sena_2016.pdf';

const documentos = {
  terminos: {
    ruta: '/terminos',
    titulo: 'Términos de uso',
    descripcion: 'Cómo se utiliza ZENDA durante el desarrollo de un proyecto formativo.',
    secciones: [
      [
        'Para qué se usa',
        'ZENDA organiza fichas, grupos y proyectos formativos. Permite asignar tareas, registrar enlaces a evidencias y consultar sus evaluaciones.',
      ],
      [
        'Cuenta y acceso',
        'El registro solicita correo institucional y la selección de la ficha. Verifica tu correo y conserva la confidencialidad de tus credenciales. Las acciones disponibles dependen de tu rol y de tu relación con la ficha o el proyecto.',
      ],
      [
        'Responsabilidades del equipo',
        'El líder gestiona las tareas asignadas y confirma o rechaza las finalizadas. Los integrantes aportan evidencias del proyecto. El instructor asignado realiza la evaluación y registra observaciones. Coordinación consulta el seguimiento de su programa.',
      ],
      [
        'Evidencias y enlaces',
        'Comparte únicamente materiales pertinentes y autorizados. Revisa los permisos del servicio externo donde guardas los archivos para que el instructor pueda abrirlos. Evita incluir datos personales innecesarios en los documentos.',
      ],
      [
        'Soporte',
        'Si tienes problemas de acceso, de ficha o de permisos, informa a tu instructor o a la coordinación de tu programa.',
      ],
    ],
  },
  privacidad: {
    ruta: '/privacidad',
    titulo: 'Privacidad',
    descripcion:
      'Qué información usa la aplicación y quién puede consultarla dentro del flujo formativo.',
    secciones: [
      [
        'Datos de registro',
        'El formulario solicita nombre, apellido, correo, tipo y número de documento, ficha y contraseña. La aplicación registra las aceptaciones y la verificación del correo. El servidor guarda un hash de la contraseña.',
      ],
      [
        'Actividad del proyecto',
        'Se guardan las relaciones con fichas y grupos, los proyectos, las tareas, las referencias a evidencias, las evaluaciones y las observaciones que se registran en el sistema.',
      ],
      [
        'Finalidad y acceso',
        'La información permite identificar la cuenta, administrar fichas, organizar el trabajo y hacer seguimiento de los proyectos. La aplicación verifica roles y asignaciones para definir a qué información puede acceder cada cuenta.',
      ],
      [
        'Consultas sobre tus datos',
        'La página de tratamiento de datos explica la autorización del registro, los derechos del titular y dónde consultar los canales institucionales.',
      ],
    ],
  },
  cookies: {
    ruta: '/cookies',
    titulo: 'Cookies',
    descripcion: 'Qué usa el navegador para la sesión y para recordar tus preferencias.',
    secciones: [
      [
        'Cookie de sesión',
        'La API usa zenda_refresh para renovar la sesión. Es una cookie HttpOnly. Al cerrar sesión, el servidor revoca el refresco asociado.',
      ],
      [
        'Almacenamiento local',
        'El navegador guarda tu decisión del aviso y si debe intentar recuperar una sesión. Si permites recordar el tema, también guarda esa preferencia. El token de acceso y los datos de sesión se conservan en memoria mientras la página está abierta.',
      ],
      [
        'Control desde el navegador',
        'Puedes borrar los datos de ZENDA desde la configuración del navegador. Borrar el almacenamiento local elimina tus preferencias guardadas. Borrar la cookie de renovación impide recuperar la sesión al volver a abrir la página.',
      ],
      [
        'Aviso y registro',
        'Solo esenciales y Aceptar todas guardan tu decisión para próximas visitas. En Preferencias puedes cambiarla o guardarla esta vez. La decisión temporal se mantiene al recargar esa pestaña. La aceptación del registro se gestiona en su propio formulario.',
      ],
    ],
  },
  tratamiento: {
    ruta: '/tratamiento-datos',
    titulo: 'Tratamiento de datos',
    descripcion:
      'Para qué se pide tu autorización y cómo consultar o reclamar sobre tus datos personales.',
    secciones: [
      [
        'Qué autoriza la casilla',
        'La autorización del registro se refiere al uso de tus datos para gestionar la cuenta, vincularte a una ficha y hacer seguimiento académico a tu proyecto, tareas y evidencias.',
      ],
      [
        'Derechos del titular',
        'La Ley 1581 de 2012 prevé el derecho a acceder a los datos, conocerlos, actualizarlos y rectificarlos, solicitar prueba de la autorización y conocer el uso que se les ha dado. La revocación, la supresión y las quejas proceden según las condiciones de la ley.',
      ],
      [
        'Cómo tramitar una solicitud',
        'Consulta los canales y requisitos indicados en la política institucional del SENA. Describe qué datos o registro deseas consultar o corregir y usa el canal oficial para facilitar tu identificación.',
      ],
    ],
  },
};

export default function Legal({ tipo }) {
  const pagina = documentos[tipo];
  const { abrirPreferencias } = useCookies();
  return (
    <div className="zenda-legal">
      <header className="zenda-legal-barra">
        <div className="zenda-legal-contenedor">
          <Link to="/" aria-label="Inicio de ZENDA">
            <ZendaLogo className="zenda-legal-logo" />
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="zenda-legal-contenedor zenda-legal-contenido">
        <Link to="/" className="zenda-legal-regreso">
          <ArrowLeft size={17} aria-hidden="true" /> Volver al inicio
        </Link>
        <h1>{pagina.titulo}</h1>
        <p className="zenda-legal-descripcion">{pagina.descripcion}</p>
        <nav className="zenda-legal-nav" aria-label="Documentos legales">
          {Object.values(documentos).map(({ ruta, titulo }) => (
            <NavLink key={ruta} to={ruta}>
              {titulo}
            </NavLink>
          ))}
        </nav>
        <article className="zenda-legal-documento">
          {pagina.secciones.map(([titulo, texto]) => (
            <section key={titulo}>
              <h2>{titulo}</h2>
              <p>{texto}</p>
            </section>
          ))}
          {tipo === 'cookies' && (
            <button type="button" className="zenda-legal-preferencias" onClick={abrirPreferencias}>
              Cambiar preferencias de cookies
            </button>
          )}
          {(tipo === 'privacidad' || tipo === 'tratamiento') && (
            <section>
              <h2>Fuentes y canales institucionales</h2>
              <ul>
                <li>
                  <a href={LEY}>Ley 1581 de 2012</a>
                </li>
                <li>
                  <a href={POLITICA_SENA}>Política de protección de datos personales del SENA</a>
                </li>
              </ul>
            </section>
          )}
        </article>
      </main>
    </div>
  );
}

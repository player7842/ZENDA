import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import Constelacion from '../components/Constelacion';
import VistaProyecto from '../components/home/VistaProyecto';
import { useTheme } from '../context/ThemeContext';
import '../styles/Home.css';

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const portada = useRef(null);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add('is-visible');
            observador.unobserve(entrada.target);
          }
        }
      },
      { threshold: 0.14 },
    );
    portada.current.querySelectorAll('.reveal').forEach((seccion) => observador.observe(seccion));
    return () => observador.disconnect();
  }, []);

  function abrirAcceso(ruta) {
    navigate(ruta, { state: { portada: location } });
  }

  return (
    <div className="home" ref={portada}>
      <header className="navbar">
        <div className="container navbar-content">
          <a href="#inicio" className="logo">
            <div className="logo-mark" aria-hidden="true">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="12 2 22 20 2 20"></polygon>
                <line x1="7" y1="14" x2="17" y2="14"></line>
              </svg>
            </div>
            <div className="logo-text-group">
              <span className="logo-wordmark">ZENDA</span>
              <span className="logo-sub">PROYECTOS SENA</span>
            </div>
          </a>

          <nav
            className={menuOpen ? 'nav-links active' : 'nav-links'}
            id="navLinks"
            aria-label="Navegación principal"
          >
            <a href="#inicio" onClick={() => setMenuOpen(false)}>
              Inicio
            </a>
            <a href="#vista-proyecto" onClick={() => setMenuOpen(false)}>
              Vista de proyecto
            </a>
            <a href="#como-funciona" onClick={() => setMenuOpen(false)}>
              Cómo funciona
            </a>
            <a href="#funcionalidades" onClick={() => setMenuOpen(false)}>
              Funcionalidades
            </a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>
              Preguntas frecuentes
            </a>

            <div className="mobile-actions">
              <button className="login-button" type="button" onClick={() => abrirAcceso('/login')}>
                Iniciar sesión
              </button>
              <button
                className="register-button"
                type="button"
                onClick={() => abrirAcceso('/register')}
              >
                Registrarse
              </button>
            </div>
          </nav>

          <div className="navbar-actions">
            <button
              className="theme-button"
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Activar tema claro' : 'Activar tema oscuro'}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              className="login-button desktop-action"
              type="button"
              onClick={() => abrirAcceso('/login')}
            >
              Iniciar sesión
            </button>

            <button
              className="register-button desktop-action"
              type="button"
              onClick={() => abrirAcceso('/register')}
            >
              Registrarse
            </button>

            <button
              className="menu-button"
              type="button"
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={menuOpen}
              aria-controls="navLinks"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        <div className="scroll-progress-line" aria-hidden="true"></div>
      </header>

      <main>
        <section id="inicio" className="hero">
          <div className="hero-glow"></div>
          <div className="hero-glow-secondary"></div>

          <div className="container hero-content">
            <div className="hero-text">
              <div className="hero-badge animate-enter delay-1">
                <span className="badge-dot"></span>
                Gestión y seguimiento de proyectos formativos
              </div>

              <h1 className="animate-enter delay-2">
                Tu proyecto.
                <span> Tu equipo.</span>
                <br />
                Todo su avance en un solo lugar.
              </h1>

              <p className="animate-enter delay-3">
                ZENDA permite organizar y realizar seguimiento a los proyectos formativos
                desarrollados por aprendices del SENA, conectando al equipo con las fases, tareas,
                evidencias y seguimiento del instructor.
              </p>

              <div className="hero-buttons animate-enter delay-4">
                <button
                  className="primary-button"
                  type="button"
                  onClick={() => abrirAcceso('/register')}
                >
                  Comenzar ahora
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>

                <a href="#vista-proyecto" className="secondary-button">
                  Conocer ZENDA
                </a>
              </div>

              <div className="hero-info animate-enter delay-5">
                <div>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                  <span>Organiza tu proyecto</span>
                </div>

                <div>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                  <span>Gestiona tu equipo</span>
                </div>

                <div>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                  <span>Haz seguimiento</span>
                </div>
              </div>
            </div>

            <div className="hero-constellation-wrapper animate-enter delay-3">
              <div className="constellation-stage">
                <div className="constellation-ring ring-outer"></div>
                <div className="constellation-ring ring-inner"></div>
                <Constelacion />

                <div className="orbit-pill pill-top">
                  <span className="pulse-dot"></span>
                  <span>5 Fases SENA</span>
                </div>
                <div className="orbit-pill pill-bottom">
                  <span className="pulse-dot"></span>
                  <span>Seguimiento de avance</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="roles-marquee" aria-label="Roles en proyectos formativos SENA">
          <div className="marquee-track">
            <div className="marquee-group">
              <span className="marquee-item">
                <span className="marquee-dot"></span>Líder de grupo
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Aprendiz Desarrollador
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Documentador Técnico
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>QA &amp; Testing
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Instructor Técnico
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Vocero de Ficha
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Líder de Evidencias
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Arquitectura de Software
              </span>
            </div>

            <div className="marquee-group" aria-hidden="true">
              <span className="marquee-item">
                <span className="marquee-dot"></span>Líder de grupo
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Aprendiz Desarrollador
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Documentador Técnico
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>QA &amp; Testing
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Instructor Técnico
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Vocero de Ficha
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Líder de Evidencias
              </span>
              <span className="marquee-item">
                <span className="marquee-dot"></span>Arquitectura de Software
              </span>
            </div>
          </div>
        </div>

        <section id="vista-proyecto" className="showcase-section">
          <div className="container showcase-grid">
            <div className="showcase-copy reveal">
              <div className="section-title">
                <span>PROYECTO DE EJEMPLO</span>
                <h2>Control total del avance, fase por fase.</h2>
                <p>
                  Experimenta cómo ZENDA conecta ambos lados del proyecto formativo. Cambia entre la{' '}
                  <strong>Vista Aprendiz</strong> y la <strong>Vista Instructor</strong>, navega
                  entre fases y marca entregables de ejemplo para ver cómo se recalcula el progreso
                  al instante.
                </p>
              </div>

              <div className="showcase-highlights">
                <div className="highlight-row">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <polyline points="9 11 12 14 22 4"></polyline>
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                  </svg>
                  <span>
                    <strong>Modo Aprendiz:</strong> gestiona entregables por fase, carga evidencias
                    oficiales y actualiza el avance del equipo.
                  </span>
                </div>
                <div className="highlight-row">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  </svg>
                  <span>
                    <strong>Modo Instructor:</strong> audita evidencias cargadas, aprueba
                    entregables o deja observaciones técnicas por ficha.
                  </span>
                </div>
              </div>

              <div className="showcase-tip">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
                <span>Prueba hacer clic en los roles, fases y entregables de la tarjeta →</span>
              </div>
            </div>

            <VistaProyecto />
          </div>
        </section>

        <section className="purpose">
          <div className="container">
            <div className="section-title center reveal">
              <span>¿POR QUÉ ZENDA?</span>
              <h2>Un proyecto formativo necesita más que archivos dispersos.</h2>
              <p>
                ZENDA centraliza la información esencial del proyecto sin convertirse en un LMS ni
                en una plataforma académica compleja.
              </p>
            </div>

            <div className="purpose-grid">
              <div className="purpose-card reveal" style={{ '--delay': '0ms' }}>
                <div className="card-number">01</div>
                <h3>Organización</h3>
                <p>Centraliza la estructura del proyecto, sus fases, documentación y evidencias.</p>
              </div>

              <div className="purpose-card reveal" style={{ '--delay': '110ms' }}>
                <div className="card-number">02</div>
                <h3>Trabajo en equipo</h3>
                <p>Permite organizar responsabilidades y tareas dentro del grupo de aprendices.</p>
              </div>

              <div className="purpose-card reveal" style={{ '--delay': '220ms' }}>
                <div className="card-number">03</div>
                <h3>Seguimiento</h3>
                <p>
                  Facilita al instructor consultar el avance y evaluar las evidencias del proyecto.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="como-funciona" className="how-it-works">
          <div className="container">
            <div className="section-title reveal">
              <span>PROCESO PRINCIPAL</span>
              <h2>Todo el proyecto sigue una estructura clara.</h2>
              <p>
                ZENDA acompaña la organización del proyecto desde la conformación del grupo hasta el
                seguimiento de su avance.
              </p>
            </div>

            <div className="workflow reveal">
              <div className="workflow-item">
                <div className="workflow-icon">1</div>
                <h3>Ficha</h3>
                <p>Los aprendices pertenecen a una ficha.</p>
              </div>

              <div className="workflow-line"></div>

              <div className="workflow-item">
                <div className="workflow-icon">2</div>
                <h3>Grupo</h3>
                <p>Se organiza el equipo de trabajo.</p>
              </div>

              <div className="workflow-line"></div>

              <div className="workflow-item">
                <div className="workflow-icon">3</div>
                <h3>Proyecto</h3>
                <p>El líder de grupo crea y administra el proyecto.</p>
              </div>

              <div className="workflow-line"></div>

              <div className="workflow-item">
                <div className="workflow-icon">4</div>
                <h3>Fases</h3>
                <p>El trabajo se organiza en cinco fases.</p>
              </div>

              <div className="workflow-line"></div>

              <div className="workflow-item">
                <div className="workflow-icon">5</div>
                <h3>Seguimiento</h3>
                <p>El instructor revisa y evalúa el avance.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="funcionalidades" className="features">
          <div className="container">
            <div className="section-title center reveal">
              <span>FUNCIONALIDADES</span>
              <h2>Lo necesario para gestionar un proyecto SENA.</h2>
            </div>

            <div className="features-grid">
              <article className="feature-card reveal" style={{ '--delay': '0ms' }}>
                <div className="feature-icon-box">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="3"></rect>
                    <path d="M9 3v18M15 3v12"></path>
                  </svg>
                </div>
                <h3>Gestión de proyectos</h3>
                <p>Consulta la información principal y el estado del proyecto.</p>
              </article>

              <article className="feature-card reveal" style={{ '--delay': '90ms' }}>
                <div className="feature-icon-box">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                  </svg>
                </div>
                <h3>Fases y documentación</h3>
                <p>Organiza el proyecto en fases y carpetas estructuradas.</p>
              </article>

              <article className="feature-card reveal" style={{ '--delay': '180ms' }}>
                <div className="feature-icon-box">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="8" y="2" width="8" height="4" rx="1"></rect>
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                    <path d="m9 14 2 2 4-4"></path>
                  </svg>
                </div>
                <h3>Gestión de tareas</h3>
                <p>Asigna, ejecuta y confirma las tareas del equipo.</p>
              </article>

              <article className="feature-card reveal" style={{ '--delay': '270ms' }}>
                <div className="feature-icon-box">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                </div>
                <h3>Evidencias</h3>
                <p>Almacena y consulta las evidencias oficiales del proyecto.</p>
              </article>
            </div>
          </div>
        </section>

        <section id="faq" className="faq-section">
          <div className="container">
            <div className="section-title center reveal">
              <span>PREGUNTAS FRECUENTES</span>
              <h2>Resuelve tus dudas antes de iniciar.</h2>
              <p>
                Todo lo que aprendices e instructores necesitan saber sobre el funcionamiento de
                ZENDA en su etapa lectiva.
              </p>
            </div>

            <div className="faq-list reveal">
              <details className="faq-item" open>
                <summary className="faq-question">
                  <span>¿ZENDA reemplaza a Zajuna o Territorium?</span>
                  <span className="faq-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                  </span>
                </summary>
                <div className="faq-answer-wrapper">
                  <div className="faq-answer">
                    <p>
                      No. ZENDA es un espacio especializado de gestión operativa y seguimiento
                      colaborativo para el proyecto formativo. Mientras Zajuna cumple el rol
                      institucional de LMS, ZENDA evita que los avances del equipo se dispersen en
                      chats o carpetas desordenadas antes de la entrega oficial.
                    </p>
                  </div>
                </div>
              </details>

              <details className="faq-item">
                <summary className="faq-question">
                  <span>¿Cómo se vincula mi número de ficha y mi grupo de proyecto?</span>
                  <span className="faq-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                  </span>
                </summary>
                <div className="faq-answer-wrapper">
                  <div className="faq-answer">
                    <p>
                      Al registrarte seleccionas tu ficha de formación. Una vez dentro, el líder
                      crea el grupo de trabajo e invita a sus compañeros mediante el código del
                      proyecto para compartir el mismo tablero de fases y evidencias.
                    </p>
                  </div>
                </div>
              </details>

              <details className="faq-item">
                <summary className="faq-question">
                  <span>
                    ¿Qué diferencia tiene el rol de líder de grupo frente a los demás aprendices?
                  </span>
                  <span className="faq-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                  </span>
                </summary>
                <div className="faq-answer-wrapper">
                  <div className="faq-answer">
                    <p>
                      El líder de grupo inicializa la estructura del proyecto, asigna tareas y
                      responsables, y consolida las evidencias finales que serán revisadas por el
                      instructor técnico. Todos los integrantes pueden actualizar el estado de sus
                      tareas asignadas en tiempo real.
                    </p>
                  </div>
                </div>
              </details>

              <details className="faq-item">
                <summary className="faq-question">
                  <span>¿Puedo presentar el historial de avances en la sustentación?</span>
                  <span className="faq-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                  </span>
                </summary>
                <div className="faq-answer-wrapper">
                  <div className="faq-answer">
                    <p>
                      Sí. ZENDA conserva la trazabilidad completa de las 5 fases (Análisis,
                      Planeación, Ejecución, Evaluación y Cierre), mostrando fechas de entrega,
                      evidencias aprobadas y observaciones del instructor listas para sustentar
                      frente al comité.
                    </p>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="container">
            <div className="cta-content reveal">
              <div className="cta-glow-orb"></div>
              <div>
                <span>ZENDA</span>
                <h2>Gestiona el avance de tu proyecto desde un solo lugar.</h2>
                <p>
                  Organiza tu equipo, estructura el trabajo y mantén el seguimiento del proyecto
                  formativo.
                </p>
              </div>

              <div className="cta-buttons">
                <button
                  className="primary-button"
                  type="button"
                  onClick={() => abrirAcceso('/register')}
                >
                  Crear una cuenta
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-content">
          <div>
            <h2>ZENDA</h2>
            <p>Sistema de gestión y seguimiento de proyectos formativos.</p>
          </div>

          <div className="footer-links">
            <a href="#inicio">Inicio</a>
            <a href="#vista-proyecto">Vista de proyecto</a>
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#funcionalidades">Funcionalidades</a>
            <a href="#faq">Preguntas frecuentes</a>
            <Link to="/terminos">Términos</Link>
            <Link to="/privacidad">Privacidad</Link>
            <Link to="/cookies">Cookies</Link>
          </div>
        </div>

        <div className="container footer-bottom">
          © {new Date().getFullYear()} ZENDA - Proyecto formativo SENA
        </div>
      </footer>
    </div>
  );
}

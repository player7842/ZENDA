import AccesosRapidos from '../components/ui/AccesosRapidos';
import PanelLateral from '../components/ui/PanelLateral';
/*
  Panel de instructor de ZENDA.
  Refactorizado UI/UX: Sidebar limpio sin selectores duplicados,
  control de fichas 100% integrado en la barra de contenido.
*/

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useSeccionPanel from '../components/ui/useSeccionPanel';
import { LayoutDashboard, FolderKanban, Briefcase, LogOut, AlertCircle } from 'lucide-react';
import { getMisFichasInstructor, clearToken, getStoredUser } from '../api';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';
import MisFichas from './instructor/MisFichas';
import Resumen from './instructor/Resumen';
import Proyectos from './instructor/Proyectos';
import '../styles/Admin.css';
import '../styles/Instructor.css';

function Instructor() {
  const [fichas, setFichas] = useState([]);
  const [fichaSeleccionada, setFichaSeleccionada] = useState(null);
  const [pestana, setPestana, contenido] = useSeccionPanel();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { theme } = useTheme();
  const instructor = getStoredUser();

  const fetchFichas = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMisFichasInstructor();
      setFichas(data || []);
      if (data && data.length > 0) setFichaSeleccionada(data[0]);
    } catch (err) {
      setError(err?.message || 'Error al obtener las fichas asignadas');
      if (err?.message?.includes('Token')) {
        clearToken();
        navigate('/login', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFichas();
  }, []);

  const handleLogout = () => {
    clearToken();
    navigate('/login', { replace: true });
  };

  const logo = theme === 'dark' ? '/logos/logo-dark.png' : '/logos/logo-light.png';

  return (
    <div className="admin">
      <header className="admin-header">
        <div className="admin-header-brand">
          <img src={logo} alt="ZENDA" className="admin-logo" />
          <div>
            <p>Panel de instructor</p>
          </div>
        </div>
        <div className="admin-header-actions">
          <ThemeToggle />
        </div>
      </header>

      <div className="admin-body">
        <PanelLateral>
          <nav className="admin-nav" aria-label="Secciones del panel">
            <button
              className={`admin-nav-btn ${pestana === 'resumen' ? 'active' : ''}`}
              aria-current={pestana === 'resumen' ? 'page' : undefined}
              onClick={() => setPestana('resumen')}
            >
              <LayoutDashboard size={18} />
              <span>Resumen</span>
            </button>

            <button
              className={`admin-nav-btn ${pestana === 'fichas' ? 'active' : ''}`}
              aria-current={pestana === 'fichas' ? 'page' : undefined}
              onClick={() => setPestana('fichas')}
            >
              <FolderKanban size={18} />
              <span>Mis fichas</span>
            </button>

            <button
              className={`admin-nav-btn ${pestana === 'proyectos' ? 'active' : ''}`}
              aria-current={pestana === 'proyectos' ? 'page' : undefined}
              onClick={() => setPestana('proyectos')}
            >
              <Briefcase size={18} />
              <span>Proyectos</span>
            </button>
          </nav>

          <div className="admin-sidebar-footer">
            <div className="admin-user">
              <span className="admin-user-name">
                {instructor ? `${instructor.nombre} ${instructor.apellido}` : 'Instructor'}
              </span>
              <span className="admin-user-email">{instructor?.correo}</span>
            </div>
            <button
              className="btn-logout"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <LogOut size={14} /> <span>Cerrar sesión</span>
            </button>
          </div>
        </PanelLateral>

        <main className="admin-content" ref={contenido} tabIndex={-1}>
          {pestana === 'resumen' && (
            <AccesosRapidos
              abrir={setPestana}
              acciones={[
                ['fichas', 'Consultar mis fichas'],
                ['proyectos', 'Revisar proyectos y evidencias'],
              ]}
            />
          )}
          {error && (
            <div className="server-error" style={{ marginBottom: 16 }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="skeleton-box" style={{ height: 32, width: 220 }} />
              <div className="skeleton-box" style={{ height: 260 }} />
            </div>
          ) : pestana === 'resumen' ? (
            <Resumen fichas={fichas} />
          ) : !fichaSeleccionada ? (
            <div className="fases-empty-state">
              <FolderKanban size={40} opacity={0.4} />
              <p style={{ margin: 0 }}>No tienes fichas asignadas actualmente.</p>
            </div>
          ) : pestana === 'fichas' ? (
            <MisFichas
              fichas={fichas}
              fichaSeleccionada={fichaSeleccionada}
              setFichaSeleccionada={setFichaSeleccionada}
            />
          ) : (
            <Proyectos
              fichas={fichas}
              fichaSeleccionada={fichaSeleccionada}
              setFichaSeleccionada={setFichaSeleccionada}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default Instructor;

/*
  Rutas del app.
  - El panel de admin (/admin) ES el dashboard principal. La raíz / manda ahí.
  - /dashboard es una landing simple SOLO para usuarios no-admin (aprendiz/
    instructor), que no tienen acceso al panel de administración.
  - Todo lo demás que no exista → al login.
*/

import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ForgotPassword from './components/Auth/ForgotPassword';
import ResetPassword from './components/Auth/ResetPassword';
import VerifyEmail from './components/Auth/VerifyEmail';
import SessionManager from './components/Auth/SessionManager';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import AdminRoute from './components/Auth/AdminRoute';
import DashboardLite from './pages/Dashboard';
import Admin from './pages/Admin';
import Aprendiz from './pages/aprendiz.jsx';
import AprendizRoute from './components/Auth/AprendizRoute.jsx';

// INSTRUCTOR
import Instructor from './pages/instructor.jsx';
import InstructorRoute from './components/Auth/InstructorRoute.jsx';

// COORDINADOR
import Coordinador from './pages/coordinador.jsx';
import CoordinadorRoute from './components/Auth/CoordinadorRoute.jsx';

// HOMEPAGE
import Home from './pages/Home.jsx';
import Legal from './pages/Legal.jsx';
import { getToken, getStoredUser, getRutaPorRol } from './api';

// COMPONENTE LEGAL (HABEAS DATA & LOCALSTORAGE)
import CookieBanner from './components/CookieBanner';

import AccesoModal from './components/Auth/AccesoModal';

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const acceso = ['/login', '/register'].includes(location.pathname);
  const portada =
    acceso && location.state?.portada?.pathname === '/' && !getToken()
      ? location.state.portada
      : null;
  const cambiarAcceso = (ruta) => navigate(ruta, { replace: true, state: { portada } });
  return (
    <>
      {/* Banner flotante global de almacenamiento local y cookies */}
      <CookieBanner />

      {/* HU-004: renovación de sesión y cierre por inactividad */}
      <SessionManager />

      <Routes location={portada || location}>
        <Route
          path="/login"
          element={
            getToken() ? <Navigate to={getRutaPorRol(getStoredUser()?.rol)} replace /> : <Login />
          }
        />
        <Route
          path="/register"
          element={
            getToken() ? (
              <Navigate to={getRutaPorRol(getStoredUser()?.rol)} replace />
            ) : (
              <Register />
            )
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verificar-correo" element={<VerifyEmail />} />
        <Route path="/terminos" element={<Legal tipo="terminos" />} />
        <Route path="/privacidad" element={<Legal tipo="privacidad" />} />
        <Route path="/cookies" element={<Legal tipo="cookies" />} />

        {/* ANTES: <Route path="/" element={<Navigate to="/admin" replace />} /> */}
        <Route
          path="/"
          element={
            getToken() ? <Navigate to={getRutaPorRol(getStoredUser()?.rol)} replace /> : <Home />
          }
        />

        {/* Landing simple para usuarios sin rol admin */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLite />
            </ProtectedRoute>
          }
        />

        {/* El panel de administración: solo admins */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          }
        />

        <Route
          path="/instructor"
          element={
            <InstructorRoute>
              <Instructor />
            </InstructorRoute>
          }
        />

        <Route
          path="/aprendiz"
          element={
            <AprendizRoute>
              <Aprendiz />
            </AprendizRoute>
          }
        />

        <Route
          path="/coordinador"
          element={
            <CoordinadorRoute>
              <Coordinador />
            </CoordinadorRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      {portada && (
        <AccesoModal titulo={location.pathname === '/login' ? 'Iniciar sesión' : 'Registrarse'}>
          {location.pathname === '/login' ? (
            <Login cambiarFormulario={() => cambiarAcceso('/register')} />
          ) : (
            <Register cambiarFormulario={() => cambiarAcceso('/login')} />
          )}
        </AccesoModal>
      )}
    </>
  );
}

export default App;

import { lazy, Suspense, useEffect, useState } from 'react';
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
import AprendizRoute from './components/Auth/AprendizRoute.jsx';

// INSTRUCTOR
import InstructorRoute from './components/Auth/InstructorRoute.jsx';

// COORDINADOR
import CoordinadorRoute from './components/Auth/CoordinadorRoute.jsx';

// HOMEPAGE
import Home from './pages/Home.jsx';
import Legal from './pages/Legal.jsx';
import { getToken, getStoredUser, getRutaPorRol, restaurarSesion } from './api';

// COMPONENTE LEGAL (HABEAS DATA & LOCALSTORAGE)
import CookieBanner from './components/CookieBanner';

import AccesoModal from './components/Auth/AccesoModal';
import PieLegal from './components/ui/PieLegal';

const rutasConPie = new Set([
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verificar-correo',
  '/terminos',
  '/privacidad',
  '/cookies',
  '/tratamiento-datos',
]);

const Admin = lazy(() => import('./pages/Admin'));

const Aprendiz = lazy(() => import('./pages/aprendiz.jsx'));

const Instructor = lazy(() => import('./pages/instructor.jsx'));

const Coordinador = lazy(() => import('./pages/coordinador.jsx'));

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sesionLista, setSesionLista] = useState(false);

  useEffect(() => {
    let vigente = true;
    restaurarSesion().finally(() => {
      if (vigente) setSesionLista(true);
    });
    return () => {
      vigente = false;
    };
  }, []);

  if (!sesionLista) return <p role="status">Comprobando sesión…</p>;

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
        <Route path="/tratamiento-datos" element={<Legal tipo="tratamiento" />} />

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
              <Suspense fallback={<p role="status">Cargando panel…</p>}>
                <Admin />
              </Suspense>
            </AdminRoute>
          }
        />

        <Route
          path="/instructor"
          element={
            <InstructorRoute>
              <Suspense fallback={<p role="status">Cargando panel…</p>}>
                <Instructor />
              </Suspense>
            </InstructorRoute>
          }
        />

        <Route
          path="/aprendiz"
          element={
            <AprendizRoute>
              <Suspense fallback={<p role="status">Cargando panel…</p>}>
                <Aprendiz />
              </Suspense>
            </AprendizRoute>
          }
        />

        <Route
          path="/coordinador"
          element={
            <CoordinadorRoute>
              <Suspense fallback={<p role="status">Cargando panel…</p>}>
                <Coordinador />
              </Suspense>
            </CoordinadorRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      {!portada && rutasConPie.has(location.pathname) && <PieLegal />}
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

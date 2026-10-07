import { Navigate, Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/authContext';
import AppShell, { AuthShell } from '../../components/shell/AppShell';

/* ─── Layout — public shell (HomePage) ─────────────────────
   Renders within AppShell with navigation and public topbar.
   ─────────────────────────────────────────────────────────── */
function Layout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

/* ─── AuthLayout — auth screens (login, register) ───────────
   Clean split-panel without sidebar navigation.
   ─────────────────────────────────────────────────────────── */
function AuthLayout() {
  return (
    <AuthShell>
      <Outlet />
    </AuthShell>
  );
}

/* ─── RequireAuth — protected routes ──────────────────────
   Redirects to /login if not authenticated.
   For admin-only routes: redirects to / silently (no alert).
   The window.alert was removed — it blocked the page and
   was exposed to all users. The redirect is sufficient UX.
   ─────────────────────────────────────────────────────────── */
function RequireAuth({ requiredRole }) {
  const { currentUser } = useContext(AuthContext);

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && currentUser.role !== requiredRole) {
    // Non-admin tried to access an admin route — silent redirect
    return <Navigate to="/" replace />;
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

export { Layout, AuthLayout, RequireAuth };
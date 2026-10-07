import { Navigate, Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/authContext';
import AppShell, { AuthShell } from '../../components/shell/AppShell';

/* ─── Layout — public routes (login, register) ─────────────
   No sidebar. Uses AuthShell (bare full-page container).
   ─────────────────────────────────────────────────────────── */
function Layout() {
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

export { Layout, RequireAuth };
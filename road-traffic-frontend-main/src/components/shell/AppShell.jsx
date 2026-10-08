/**
 * src/components/shell/AppShell.jsx
 *
 * App shell: Sidebar (desktop) + TopBar + mobile drawer + bottom nav.
 *
 * Layout:
 *   Desktop (≥769px): fixed sidebar (240px) + fixed topbar offset
 *   Mobile  (<769px): topbar with menu button, bottom nav (5 items),
 *                     full-height drawer overlay on "More" or hamburger
 *
 * Props for AppShell:
 *   fullHeight — boolean. When true the content area gets a definite
 *     height (100vh − topbar) so child maps render at known size.
 *     Use for: /analysis, /predictive-analysis, /traffic-status, /event.
 *     Default false → natural document flow, page scrolls normally.
 */

import { useContext, useEffect, useRef, useState, useCallback } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/authContext';
import apiRequest from '../../lib/apiRequest';
import { NAV_GROUPS, BOTTOM_NAV } from '../../config/navigation';
import ShellIcon, { ICONS } from './icons';
import './AppShell.css';

/* ─── Sidebar (desktop) ───────────────────────────────────── */
function Sidebar({ onLogout }) {
  const { currentUser } = useContext(AuthContext);
  const isAdmin = currentUser?.role === 'admin';
  const initial = (currentUser?.username?.[0] ?? '?').toUpperCase();

  return (
    <aside className="app-sidebar" aria-label="Primary navigation">
      {/* Brand */}
      <Link to="/" className="sidebar-brand">
        <img src="/logo.png" alt="" className="sidebar-brand__icon" />
        <span className="sidebar-brand__name">Traffic Analysis</span>
      </Link>

      {/* Nav groups */}
      <nav className="sidebar-nav">
        {NAV_GROUPS.map((group) => {
          if (group.adminOnly && !isAdmin) return null;
          return (
            <div className="sidebar-group" key={group.id}>
              <span className="sidebar-group__label">{group.label}</span>
              {group.links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `sidebar-link${isActive ? ' active' : ''}`
                  }
                >
                  <ShellIcon
                    name={link.icon}
                    className="sidebar-link__icon"
                    aria-hidden="true"
                  />
                  {link.label}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      {/* User footer */}
      {currentUser ? (
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user__avatar" aria-hidden="true">
              {initial}
            </div>
            <div className="sidebar-user__info">
              <div className="sidebar-user__name">{currentUser.username}</div>
              <div className="sidebar-user__role">
                {isAdmin ? 'Administrator' : 'Citizen'}
              </div>
            </div>
            <button
              className="sidebar-logout"
              onClick={onLogout}
              aria-label="Sign out"
            >
              <ShellIcon name="signOut" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="sidebar-footer">
          <Link to="/login" className="sidebar-auth-btn">
            <ShellIcon name="signIn" aria-hidden="true" />
            <span>Sign In</span>
          </Link>
        </div>
      )}
    </aside>
  );
}

/* ─── Drawer (mobile full-height overlay) ─────────────────── */
function Drawer({ open, onClose, onLogout }) {
  const { currentUser } = useContext(AuthContext);
  const isAdmin = currentUser?.role === 'admin';
  const drawerRef = useRef(null);
  const closeButtonRef = useRef(null);

  /* Focus trap */
  useEffect(() => {
    if (!open) return;

    // Move focus into drawer
    closeButtonRef.current?.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;

      const focusable = drawerRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  /* Body scroll lock */
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="drawer-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Panel */}
      <div
        ref={drawerRef}
        className={`drawer-panel${open ? ' drawer-panel--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        {/* Drawer header */}
        <div className="drawer-header">
          <Link to="/" className="sidebar-brand" onClick={onClose}>
            <img src="/logo.png" alt="" className="sidebar-brand__icon" />
            <span className="sidebar-brand__name">Traffic Analysis</span>
          </Link>
          <button
            ref={closeButtonRef}
            className="drawer-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <ShellIcon name="close" aria-hidden="true" />
          </button>
        </div>

        {/* Nav groups */}
        <nav className="sidebar-nav drawer-nav">
          {NAV_GROUPS.map((group) => {
            if (group.adminOnly && !isAdmin) return null;
            return (
              <div className="sidebar-group" key={group.id}>
                <span className="sidebar-group__label">{group.label}</span>
                {group.links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `sidebar-link${isActive ? ' active' : ''}`
                    }
                  >
                    <ShellIcon
                      name={link.icon}
                      className="sidebar-link__icon"
                      aria-hidden="true"
                    />
                    {link.label}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        {/* Drawer footer */}
        {currentUser ? (
          <div className="sidebar-footer">
            <div className="sidebar-user">
              <div className="sidebar-user__avatar" aria-hidden="true">
                {(currentUser.username?.[0] ?? '?').toUpperCase()}
              </div>
              <div className="sidebar-user__info">
                <div className="sidebar-user__name">{currentUser.username}</div>
                <div className="sidebar-user__role">
                  {isAdmin ? 'Administrator' : 'Citizen'}
                </div>
              </div>
              <button
                className="sidebar-logout"
                onClick={() => { onLogout(); onClose(); }}
                aria-label="Sign out"
              >
                <ShellIcon name="signOut" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="sidebar-footer">
            <Link to="/login" className="sidebar-auth-btn" onClick={onClose}>
              <ShellIcon name="signIn" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

/* ─── TopBar ──────────────────────────────────────────────── */
function TopBar({ onMenuClick, onLogout }) {
  const { currentUser } = useContext(AuthContext);

  return (
    <header className="app-topbar">
      {/* Left: hamburger (mobile only) + logo text */}
      <div className="topbar-left">
        <button
          className="topbar-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <ShellIcon name="menu" aria-hidden="true" />
        </button>
        <span className="topbar-brand-name">Traffic Analysis</span>
      </div>

      {/* Right: username + sign out OR sign in / register */}
      <div className="topbar-right">
        {currentUser ? (
          <>
            <span className="topbar-username">{currentUser.username}</span>
            <button
              className="topbar-logout-btn"
              onClick={onLogout}
              aria-label="Sign out"
            >
              <ShellIcon name="signOut" aria-hidden="true" />
              <span className="topbar-logout-label">Sign out</span>
            </button>
          </>
        ) : (
          <div className="topbar-auth-links">
            <Link to="/login" className="topbar-login-link">
              Sign In
            </Link>
            <Link to="/register" className="topbar-register-btn">
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

/* ─── Bottom nav (mobile) ─────────────────────────────────── */
function BottomNav({ onDrawerOpen }) {
  return (
    <nav className="app-bottom-nav" aria-label="Primary navigation">
      {BOTTOM_NAV.map((item, i) => {
        if (item.type === 'drawer') {
          return (
            <button
              key={i}
              className="bottom-nav-item bottom-nav-btn"
              onClick={onDrawerOpen}
              aria-label={item.label}
            >
              <ShellIcon name={item.icon} className="bottom-nav-icon" aria-hidden="true" />
              <span className="bottom-nav-label">{item.label}</span>
            </button>
          );
        }
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `bottom-nav-item${isActive ? ' active' : ''}`
            }
            aria-label={item.label}
          >
            <ShellIcon name={item.icon} className="bottom-nav-icon" aria-hidden="true" />
            <span className="bottom-nav-label">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

/* ─── AppShell (authenticated shell) ─────────────────────── */

/**
 * Routes that contain full-viewport maps and need a definite height
 * so the map renders correctly. Matched by startsWith so nested paths
 * (/analysis/something) also match.
 */
const FULL_HEIGHT_PATHS = [
  '/analysis',
  '/predictive-analysis',
  '/traffic-status',
  '/event',
];

function AppShell({ children, fullHeight: fullHeightProp }) {
  const { updateUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Auto-detect fullHeight if not explicitly passed
  const fullHeight =
    fullHeightProp ??
    FULL_HEIGHT_PATHS.some((p) => location.pathname.startsWith(p));

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const handleLogout = useCallback(async () => {
    try {
      await apiRequest.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    }
    updateUser(null);
    navigate('/login');
  }, [updateUser, navigate]);

  const openDrawer  = useCallback(() => setDrawerOpen(true),  []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const isMapMode = location.pathname === '/';

  return (
    <div className={`app-shell${isMapMode ? ' app-shell--map-mode' : ''}`}>
      {!isMapMode && <Sidebar onLogout={handleLogout} />}

      <Drawer
        open={drawerOpen}
        onClose={closeDrawer}
        onLogout={handleLogout}
      />

      {isMapMode ? (
        <button
          className="map-floating-menu-btn"
          onClick={openDrawer}
          aria-label="Open navigation menu"
        >
          <ShellIcon name="menu" aria-hidden="true" />
        </button>
      ) : (
        <TopBar onMenuClick={openDrawer} onLogout={handleLogout} />
      )}

      <main
        className={`app-main${isMapMode ? ' app-main--map-mode' : fullHeight ? ' app-main--full-height' : ''}`}
      >
        <div
          className={`app-content${isMapMode ? ' app-content--map-mode' : fullHeight ? ' app-content--full-height' : ''}`}
        >
          {children}
        </div>
      </main>

      {!isMapMode && <BottomNav onDrawerOpen={openDrawer} />}
    </div>
  );
}

/* ─── AuthShell (public layout — no sidebar) ──────────────── */
function AuthShell({ children }) {
  return (
    <div className="auth-layout">
      {children}
    </div>
  );
}

export { AppShell, AuthShell, Sidebar, TopBar, Drawer };
export default AppShell;

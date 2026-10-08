import React, { useRef, useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/authContext';
import apiRequest from '../../lib/apiRequest';
import MapComponent from '../../components/mapComponent/mapComponent';
import ShellIcon from '../../components/shell/icons';
import './homePage.css';

function HomePage() {
  const { currentUser, updateUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const mapRef = useRef(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await apiRequest.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    }
    updateUser(null);
    setUserMenuOpen(false);
    navigate('/login');
  };

  const handleLocateMe = () => {
    mapRef.current?.recenter();
  };

  return (
    <div className="home-map-page">
      {/* 1. Full-screen edge-to-edge Leaflet Map */}
      <div className="home-map-canvas">
        <MapComponent ref={mapRef} />
      </div>

      {/* 2. Floating Top-Right Auth / Account Widget */}
      <div className="home-floating-top-right">
        {currentUser ? (
          <div className="home-user-menu-wrapper">
            <button
              className="home-user-avatar-btn"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              aria-label="User account menu"
              aria-expanded={userMenuOpen}
            >
              <span className="home-user-avatar">
                {(currentUser.username?.[0] ?? '?').toUpperCase()}
              </span>
              <span className="home-user-name">{currentUser.username}</span>
            </button>

            {userMenuOpen && (
              <div className="home-user-dropdown" role="menu">
                <div className="home-user-dropdown-header">
                  <strong>{currentUser.username}</strong>
                  <span>{currentUser.role === 'admin' ? 'Administrator' : 'Citizen'}</span>
                </div>
                <div className="home-user-dropdown-divider" />
                <button
                  className="home-user-dropdown-item logout"
                  onClick={handleLogout}
                  role="menuitem"
                >
                  <ShellIcon name="signOut" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="home-auth-buttons">
            <Link to="/login" className="home-login-btn">
              Sign in
            </Link>
            <Link to="/register" className="home-register-btn">
              Register
            </Link>
          </div>
        )}
      </div>

      {/* 3. Floating Bottom-Right Controls: Plan a route + Locate Me */}
      <div className="home-floating-bottom-right">
        <Link
          to={currentUser ? '/predictive-analysis' : '/login'}
          className="home-plan-route-btn"
          aria-label="Plan a route"
        >
          <ShellIcon name="trafficPrediction" aria-hidden="true" />
          <span>Plan a route</span>
        </Link>

        <button
          className="home-locate-btn"
          onClick={handleLocateMe}
          aria-label="Locate me (center map on GPS location)"
          title="Locate me"
        >
          <ShellIcon name="locate" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default HomePage;

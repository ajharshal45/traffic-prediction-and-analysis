import React, { useRef, useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Marker, Popup } from 'react-leaflet';
import { AuthContext } from '../../context/authContext';
import apiRequest from '../../lib/apiRequest';
import MapComponent from '../../components/mapComponent/mapComponent';
import ShellIcon from '../../components/shell/icons';
import { createLayerIcon } from '../../components/mapComponent/layerIcons';
import TrafficBadge from '../../components/shared/TrafficBadge/TrafficBadge';
import './homePage.css';

const LAYER_CONFIG = [
  { id: 'construction', label: 'Construction', color: '#f59e0b', defaultOn: true },
  { id: 'potholes',     label: 'Potholes',     color: '#ef4444', defaultOn: false },
  { id: 'complaints',   label: 'Complaints',   color: '#8b5cf6', defaultOn: false },
  { id: 'events',       label: 'Events',       color: '#3b82f6', defaultOn: false },
];

const MONITORED_ROUTES = [
  { id: 'Hinjewadi-Swargate', name: 'Hinjewadi → Swargate' },
  { id: 'Katraj-Kondhwa', name: 'Katraj → Kondhwa' },
  { id: 'Kondhwa-Hinjewadi', name: 'Kondhwa → Hinjewadi' },
  { id: 'Kothrud-Shivajinagar', name: 'Kothrud → Shivajinagar' },
  { id: 'Swargate-Katraj', name: 'Swargate → Katraj' },
];

const MAX_ITEMS_PER_LAYER = 300;

const INITIAL_LAYER_DATA = {
  construction: { items: [], total: 0, loading: false, error: null, fetched: false },
  potholes:     { items: [], total: 0, loading: false, error: null, fetched: false },
  complaints:   { items: [], total: 0, loading: false, error: null, fetched: false },
  events:       { items: [], total: 0, loading: false, error: null, fetched: false },
};

const INITIAL_ROUTES_DATA = {
  items: [],
  loading: false,
  error: null,
  fetched: false,
};

function HomePage() {
  const { currentUser, updateUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const mapRef = useRef(null);

  // Floating controls state
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('layers'); // 'layers' | 'routes'

  // Layers state
  const [activeLayers, setActiveLayers] = useState({
    construction: true,
    potholes: false,
    complaints: false,
    events: false,
  });

  const [layerData, setLayerData] = useState(INITIAL_LAYER_DATA);

  // Corridors condition state
  const [routesData, setRoutesData] = useState(INITIAL_ROUTES_DATA);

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

  // Fetch a specific layer lazily
  const fetchLayer = async (layerId) => {
    if (!currentUser) return;
    setLayerData((prev) => ({
      ...prev,
      [layerId]: { ...prev[layerId], loading: true, error: null },
    }));

    try {
      let items = [];

      if (layerId === 'construction') {
        const res = await apiRequest.get('/construction/getAllConstructionProjects');
        const raw = Array.isArray(res.data) ? res.data : [];
        const active = raw.filter((c) => c.status === 'active' || !c.status);
        active.sort((a, b) => new Date(b.createdAt || b.startDate) - new Date(a.createdAt || a.startDate));
        const total = active.length;
        const capped = active.slice(0, MAX_ITEMS_PER_LAYER);

        items = capped.map((c) => ({
          id: c._id,
          lat: c.constructionPoints?.[0]?.lat,
          lng: c.constructionPoints?.[0]?.lng,
          title: c.projectName,
          vendor: c.vendorName,
          type: c.type,
          startDate: c.startDate ? new Date(c.startDate).toLocaleDateString() : 'N/A',
          expectedEndDate: c.expectedEndDate ? new Date(c.expectedEndDate).toLocaleDateString() : 'N/A',
        })).filter((item) => item.lat != null && item.lng != null);

        setLayerData((prev) => ({
          ...prev,
          construction: { items, total, loading: false, error: null, fetched: true },
        }));
      } else if (layerId === 'potholes') {
        const res = await apiRequest.get('/model/getPotholeData');
        const raw = Array.isArray(res.data) ? res.data : [];
        const active = raw.filter((p) => !p.isresolved);
        active.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const total = active.length;
        const capped = active.slice(0, MAX_ITEMS_PER_LAYER);

        items = capped.map((p) => ({
          id: p._id,
          lat: p.latitude,
          lng: p.longitude,
          src: p.src,
          createdAt: p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'Recent',
        })).filter((item) => item.lat != null && item.lng != null);

        setLayerData((prev) => ({
          ...prev,
          potholes: { items, total, loading: false, error: null, fetched: true },
        }));
      } else if (layerId === 'complaints') {
        const res = await apiRequest.get('/complaint/getComplaintData');
        const raw = Array.isArray(res.data) ? res.data : [];
        const active = raw.filter((c) => !c.isresolved);
        active.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const total = active.length;
        const capped = active.slice(0, MAX_ITEMS_PER_LAYER);

        items = capped.map((c) => ({
          id: c._id,
          lat: c.latitude,
          lng: c.longitude,
          category: c.category,
          description: c.description,
          createdAt: c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Recent',
        })).filter((item) => item.lat != null && item.lng != null);

        setLayerData((prev) => ({
          ...prev,
          complaints: { items, total, loading: false, error: null, fetched: true },
        }));
      } else if (layerId === 'events') {
        const res = await apiRequest.get('/event/getEventData');
        const raw = Array.isArray(res.data) ? res.data : [];
        const now = new Date();
        const ongoing = raw.filter((e) => !e.endTime || new Date(e.endTime) >= now);
        ongoing.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
        const total = ongoing.length;
        const capped = ongoing.slice(0, MAX_ITEMS_PER_LAYER);

        items = capped.map((e) => ({
          id: e._id,
          lat: e.eventPoints?.[0]?.lat,
          lng: e.eventPoints?.[0]?.lng,
          category: e.category,
          crowd: e.crowd,
          vehicleCount: e.vehicleCount,
          startTime: e.startTime ? new Date(e.startTime).toLocaleString() : 'N/A',
          endTime: e.endTime ? new Date(e.endTime).toLocaleString() : 'N/A',
        })).filter((item) => item.lat != null && item.lng != null);

        setLayerData((prev) => ({
          ...prev,
          events: { items, total, loading: false, error: null, fetched: true },
        }));
      }
    } catch (err) {
      setLayerData((prev) => ({
        ...prev,
        [layerId]: { ...prev[layerId], loading: false, error: 'Failed to load', fetched: false },
      }));
    }
  };

  // Fetch the 5 corridor conditions lazily when switching to routes tab or on mount
  const fetchRouteConditions = async () => {
    if (!currentUser) return;
    setRoutesData((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const results = await Promise.all(
        MONITORED_ROUTES.map(async (route) => {
          try {
            const res = await apiRequest.get(`/analytics/trends?route=${route.id}&days=7`);
            const dataArr = res.data?.data || [];
            const latest = dataArr.length > 0 ? dataArr[dataArr.length - 1] : null;
            return {
              ...route,
              avgScore: latest?.avgScore != null ? Math.round(latest.avgScore) : null,
              peakSlot: latest?.peakSlot || 'N/A',
            };
          } catch {
            return { ...route, avgScore: null, peakSlot: 'N/A' };
          }
        })
      );
      setRoutesData({ items: results, loading: false, error: null, fetched: true });
    } catch (err) {
      setRoutesData((prev) => ({ ...prev, loading: false, error: 'Failed to load routes' }));
    }
  };

  // Lifecycle: handle login and logout
  useEffect(() => {
    if (!currentUser) {
      setLayerData(INITIAL_LAYER_DATA);
      setRoutesData(INITIAL_ROUTES_DATA);
      return;
    }

    if (activeLayers.construction && !layerData.construction.fetched) {
      fetchLayer('construction');
    }
    if (!routesData.fetched && !routesData.loading) {
      fetchRouteConditions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const toggleLayer = (layerId) => {
    const nextState = !activeLayers[layerId];
    setActiveLayers((prev) => ({ ...prev, [layerId]: nextState }));

    if (nextState && !layerData[layerId].fetched && !layerData[layerId].loading) {
      fetchLayer(layerId);
    }
  };

  return (
    <div className="home-map-page">
      {/* 1. Full-screen Leaflet Map with Active Overlays */}
      <div className="home-map-canvas">
        <MapComponent ref={mapRef}>
          {/* Construction Markers */}
          {activeLayers.construction && layerData.construction.items.map((item) => (
            <Marker key={item.id} position={[item.lat, item.lng]} icon={createLayerIcon('construction')}>
              <Popup>
                <div className="map-popup-card">
                  <div className="map-popup-badge construction">Construction</div>
                  <h4 className="map-popup-title">{item.title}</h4>
                  <div className="map-popup-row">
                    <span>Type:</span>
                    <strong>{item.type}</strong>
                  </div>
                  <div className="map-popup-row">
                    <span>Vendor:</span>
                    <strong>{item.vendor}</strong>
                  </div>
                  <div className="map-popup-row">
                    <span>Timeline:</span>
                    <span>{item.startDate} – {item.expectedEndDate}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Potholes Markers */}
          {activeLayers.potholes && layerData.potholes.items.map((item) => (
            <Marker key={item.id} position={[item.lat, item.lng]} icon={createLayerIcon('potholes')}>
              <Popup>
                <div className="map-popup-card">
                  <div className="map-popup-badge pothole">Pothole Hazard</div>
                  {item.src && (
                    <img
                      src={item.src}
                      alt="Reported pothole hazard"
                      className="map-popup-image"
                      loading="lazy"
                    />
                  )}
                  <div className="map-popup-row">
                    <span>Status:</span>
                    <strong style={{ color: '#ef4444' }}>Unresolved</strong>
                  </div>
                  <div className="map-popup-row">
                    <span>Reported:</span>
                    <span>{item.createdAt}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Complaints Markers */}
          {activeLayers.complaints && layerData.complaints.items.map((item) => (
            <Marker key={item.id} position={[item.lat, item.lng]} icon={createLayerIcon('complaints')}>
              <Popup>
                <div className="map-popup-card">
                  <div className="map-popup-badge complaint">Civic Complaint</div>
                  <h4 className="map-popup-title">{item.category}</h4>
                  <p className="map-popup-desc">{item.description}</p>
                  <div className="map-popup-row">
                    <span>Reported:</span>
                    <span>{item.createdAt}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Events Markers */}
          {activeLayers.events && layerData.events.items.map((item) => (
            <Marker key={item.id} position={[item.lat, item.lng]} icon={createLayerIcon('events')}>
              <Popup>
                <div className="map-popup-card">
                  <div className="map-popup-badge event">Traffic Event</div>
                  <h4 className="map-popup-title">{item.category}</h4>
                  <div className="map-popup-row">
                    <span>Expected Crowd:</span>
                    <strong>{item.crowd} people</strong>
                  </div>
                  <div className="map-popup-row">
                    <span>Vehicles:</span>
                    <strong>{item.vehicleCount}</strong>
                  </div>
                  <div className="map-popup-row">
                    <span>Time:</span>
                    <span>{item.startTime} to {item.endTime}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapComponent>
      </div>

      {/* 2. Floating Top-Right Auth Widget */}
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

      {/* 4. Collapsible Map Layers & Route Conditions Panel */}
      <div className={`home-layers-panel ${panelOpen ? 'open' : 'closed'}`}>
        <div className="home-layers-header">
          <div className="home-panel-tabs">
            <button
              className={`home-tab-btn ${activeTab === 'layers' ? 'active' : ''}`}
              onClick={() => setActiveTab('layers')}
            >
              <ShellIcon name="layers" aria-hidden="true" />
              <span>Layers</span>
            </button>
            <button
              className={`home-tab-btn ${activeTab === 'routes' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('routes');
                if (currentUser && !routesData.fetched && !routesData.loading) {
                  fetchRouteConditions();
                }
              }}
            >
              <ShellIcon name="routeComparison" aria-hidden="true" />
              <span>Corridors</span>
            </button>
          </div>

          <button
            className="home-layers-toggle-btn"
            onClick={() => setPanelOpen((prev) => !prev)}
            aria-label={panelOpen ? 'Collapse panel' : 'Expand panel'}
          >
            {panelOpen ? '–' : '+'}
          </button>
        </div>

        {panelOpen && (
          <div className="home-layers-body">
            {!currentUser ? (
              <div className="home-layers-guest-prompt">
                <p>Sign in to view real-time traffic overlays, hazard reports, and automated corridor conditions.</p>
                <Link to="/login" className="home-layers-signin-link">
                  Sign in
                </Link>
              </div>
            ) : activeTab === 'layers' ? (
              <div className="home-layers-list">
                {LAYER_CONFIG.map((layer) => {
                  const state = layerData[layer.id];
                  const isChecked = activeLayers[layer.id];
                  return (
                    <div key={layer.id} className="home-layer-row">
                      <label className="home-layer-label">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleLayer(layer.id)}
                          disabled={state.loading}
                        />
                        <span
                          className="home-layer-color-dot"
                          style={{ backgroundColor: layer.color }}
                        />
                        <span className="home-layer-name">{layer.label}</span>
                      </label>

                      <div className="home-layer-meta">
                        {state.loading && <span className="home-layer-tag loading">Loading…</span>}
                        {state.error && (
                          <button
                            className="home-layer-retry-btn"
                            onClick={() => fetchLayer(layer.id)}
                          >
                            Retry
                          </button>
                        )}
                        {state.fetched && !state.loading && !state.error && (
                          <span className="home-layer-tag">
                            {state.items.length === 0
                              ? '0 active'
                              : state.total > MAX_ITEMS_PER_LAYER
                              ? `300 of ${state.total}`
                              : `${state.items.length}`}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="home-routes-list">
                {routesData.loading ? (
                  <div className="home-routes-loading">Loading corridors…</div>
                ) : routesData.error ? (
                  <div className="home-routes-error">
                    <span>{routesData.error}</span>
                    <button onClick={fetchRouteConditions}>Retry</button>
                  </div>
                ) : (
                  <>
                    <div className="home-routes-items">
                      {routesData.items.map((route) => (
                        <div key={route.id} className="home-route-row">
                          <span className="home-route-name">{route.name}</span>
                          {route.avgScore != null ? (
                            <TrafficBadge score={route.avgScore} showScore={true} />
                          ) : (
                            <span className="home-route-no-data">N/A</span>
                          )}
                        </div>
                      ))}
                    </div>
                    <Link to="/route-comparison" className="home-routes-more-link">
                      Detailed comparison →
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;

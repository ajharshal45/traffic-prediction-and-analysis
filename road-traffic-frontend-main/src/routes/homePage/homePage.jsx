import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/authContext';
import apiRequest from '../../lib/apiRequest';
import PageHeader from '../../components/shared/PageHeader/PageHeader';
import Card from '../../components/shared/Card/Card';
import TrafficBadge from '../../components/shared/TrafficBadge/TrafficBadge';
import Skeleton from '../../components/shared/Skeleton/Skeleton';
import ErrorState from '../../components/shared/ErrorState/ErrorState';
import EmptyState from '../../components/shared/EmptyState/EmptyState';
import ShellIcon from '../../components/shell/icons';
import MapComponent from '../../components/mapComponent/mapComponent';
import './homePage.css';

const ROUTES = [
  { id: 'Hinjewadi-Swargate', name: 'Hinjewadi → Swargate' },
  { id: 'Katraj-Kondhwa', name: 'Katraj → Kondhwa' },
  { id: 'Kondhwa-Hinjewadi', name: 'Kondhwa → Hinjewadi' },
  { id: 'Kothrud-Shivajinagar', name: 'Kothrud → Shivajinagar' },
  { id: 'Swargate-Katraj', name: 'Swargate → Katraj' },
];

const QUICK_ACTIONS = [
  { to: '/predictive-analysis', label: 'Traffic Prediction', icon: 'trafficPrediction', desc: 'Predict congestion & travel times' },
  { to: '/analysis',            label: 'Route Analysis',     icon: 'routeAnalysis',     desc: 'Deep-dive into historical traffic trends' },
  { to: '/traffic-status',      label: 'Live Traffic',       icon: 'liveTraffic',       desc: 'Report and monitor real-time incidents' },
  { to: '/pothole',             label: 'Report Pothole',     icon: 'pothole',           desc: 'Submit road hazard reports with photo' },
  { to: '/complaint',           label: 'Report an Issue',    icon: 'complaint',         desc: 'Submit civic & traffic grievances' },
  { to: '/traffic-calendar',    label: 'Traffic Calendar',   icon: 'calendar',          desc: 'Monthly pattern & peak hour forecasts' },
];

function HomePage() {
  const { currentUser } = useContext(AuthContext);
  const [routeConditions, setRouteConditions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchConditions = async () => {
    if (!currentUser) return;
    setLoading(true);
    setError(null);
    try {
      const results = await Promise.all(
        ROUTES.map(async (route) => {
          try {
            const res = await apiRequest.get(`/analytics/trends?route=${route.id}&days=7`);
            const dataArr = res.data?.data || [];
            const latest = dataArr.length > 0 ? dataArr[dataArr.length - 1] : null;
            return {
              ...route,
              avgScore: latest?.avgScore != null ? Math.round(latest.avgScore) : null,
              peakSlot: latest?.peakSlot || 'N/A',
              date: latest?.date || null,
            };
          } catch {
            return { ...route, avgScore: null, peakSlot: 'N/A', date: null };
          }
        })
      );
      setRouteConditions(results);
    } catch (err) {
      setError('Unable to load route conditions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchConditions();
    } else {
      setRouteConditions([]);
      setLoading(false);
      setError(null);
    }
  }, [currentUser]);

  const formattedDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const greeting = currentUser?.username
    ? `Welcome back, ${currentUser.username}`
    : 'Pune Traffic Intelligence';

  return (
    <div className="home-dashboard">
      <PageHeader
        eyebrow="Mobility Operations Center"
        title={greeting}
        subtitle={`Real-time mobility data, predictive analytics, and civic reporting for Pune • ${formattedDate}`}
      />

      <div className="home-main-layout">
        {/* Left Column: Quick Actions & Route Conditions */}
        <div className="home-left-col">
          {/* Quick Actions */}
          <section className="home-section" aria-labelledby="quick-actions-heading">
            <h2 id="quick-actions-heading" className="home-section-title">Quick Actions</h2>
            <div className="home-quick-actions-grid">
              {QUICK_ACTIONS.map((action) => (
                <Link to={action.to} key={action.to} className="quick-action-card">
                  <div className="quick-action-icon">
                    <ShellIcon name={action.icon} aria-hidden="true" />
                  </div>
                  <div className="quick-action-text">
                    <span className="quick-action-title">{action.label}</span>
                    <span className="quick-action-desc">{action.desc}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Route Conditions */}
          <section className="home-section" aria-labelledby="route-conditions-heading">
            <div className="home-section-header">
              <h2 id="route-conditions-heading" className="home-section-title">Automated Route Conditions</h2>
              {currentUser && (
                <Link to="/route-comparison" className="home-section-link">
                  Compare all routes →
                </Link>
              )}
            </div>

            {!currentUser ? (
              <div className="home-auth-prompt">
                <div className="home-auth-prompt__icon">
                  <ShellIcon name="liveTraffic" aria-hidden="true" />
                </div>
                <div className="home-auth-prompt__content">
                  <h3>Sign in to see route conditions</h3>
                  <p>Real-time tracked score trends across Pune's monitored corridors are available to authenticated users.</p>
                </div>
                <Link to="/login" className="home-auth-prompt__btn">
                  Sign in
                </Link>
              </div>
            ) : loading ? (
              <div className="home-routes-grid">
                {[1, 2, 3, 4, 5].map((idx) => (
                  <Card key={idx} className="home-route-card">
                    <Card.Body>
                      <Skeleton shape="text" width="60%" />
                      <div style={{ marginTop: 'var(--space-3)' }}>
                        <Skeleton shape="text-sm" width="40%" />
                      </div>
                      <div style={{ marginTop: 'var(--space-2)' }}>
                        <Skeleton shape="text-sm" width="50%" />
                      </div>
                    </Card.Body>
                  </Card>
                ))}
              </div>
            ) : error ? (
              <ErrorState
                title="Could not load route conditions"
                message={error}
                onRetry={fetchConditions}
              />
            ) : routeConditions.length === 0 ? (
              <EmptyState
                title="No route data available"
                message="Automated route monitoring data will appear once sensor entries are recorded."
              />
            ) : (
              <div className="home-routes-grid">
                {routeConditions.map((route) => {
                  const hasData = route.avgScore != null;
                  return (
                    <Card key={route.id} className="home-route-card">
                      <Card.Body>
                        <div className="home-route-header">
                          <span className="home-route-name">{route.name}</span>
                          {hasData && (
                            <TrafficBadge score={route.avgScore} showScore={true} />
                          )}
                        </div>

                        {hasData ? (
                          <div className="home-route-meta">
                            <span className="home-route-slot">
                              Peak Window: <strong>{route.peakSlot}</strong>
                            </span>
                            <Link to={`/analysis`} className="home-route-link">
                              Analyze
                            </Link>
                          </div>
                        ) : (
                          <div className="home-route-meta">
                            <span className="home-route-empty">No sensor logs for this window</span>
                          </div>
                        )}
                      </Card.Body>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Geographic Overview Map */}
        <div className="home-right-col">
          <section className="home-section home-map-section" aria-labelledby="map-overview-heading">
            <div className="home-map-header">
              <h2 id="map-overview-heading" className="home-section-title">Pune Location Map</h2>
              <span className="home-map-subtitle">GPS Current Location</span>
            </div>
            <div className="home-map-container">
              <MapComponent />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default HomePage;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiRequest from '../../lib/apiRequest';
import PageHeader from '../../components/shared/PageHeader/PageHeader';
import Card from '../../components/shared/Card/Card';
import TrafficBadge from '../../components/shared/TrafficBadge/TrafficBadge';
import Skeleton from '../../components/shared/Skeleton/Skeleton';
import ErrorState from '../../components/shared/ErrorState/ErrorState';
import { getTrafficStatus } from '../../lib/trafficStatus';
import './routeComparison.css';

const ROUTES = [
  { id: 'Kondhwa-Hinjewadi', name: 'Kondhwa → Hinjewadi' },
  { id: 'Swargate-Katraj', name: 'Swargate → Katraj' },
  { id: 'Hinjewadi-Swargate', name: 'Hinjewadi → Swargate' },
];

const RouteComparison = () => {
  const [routeData, setRouteData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await Promise.all(
        ROUTES.map(async (route) => {
          try {
            const res = await apiRequest.get(`/analytics/trends?route=${route.id}&days=1`);
            const d = res.data?.data?.[0];
            return {
              ...route,
              avgScore: d?.avgScore != null ? Math.round(d.avgScore) : null,
              peakSlot: d?.peakSlot || 'N/A',
            };
          } catch {
            return { ...route, avgScore: null, peakSlot: 'N/A' };
          }
        })
      );
      setRouteData(results);
    } catch (err) {
      setError('Failed to fetch route comparisons.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // Determine best/worst among routes that have data
  const withScores = routeData.filter((r) => r.avgScore != null);
  let bestId = null;
  let worstId = null;
  if (withScores.length > 0) {
    bestId = withScores.reduce((a, b) => (a.avgScore <= b.avgScore ? a : b)).id;
    worstId = withScores.reduce((a, b) => (a.avgScore >= b.avgScore ? a : b)).id;
    if (bestId === worstId) worstId = null; // don't badge same route as both
  }

  return (
    <div className="route-comparison-page">
      <PageHeader
        eyebrow="Corridor Analytics"
        title="Route Comparison"
        subtitle="Compare 24-hour congestion scores and peak traffic slots across primary Pune corridors"
        actions={
          <button
            type="button"
            className="route-comparison-refresh-btn"
            onClick={fetchAll}
            disabled={loading}
          >
            Refresh Data
          </button>
        }
      />

      {loading ? (
        <div className="route-cards-grid">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="route-compare-card">
              <Card.Body>
                <Skeleton shape="heading" width="70%" />
                <div style={{ marginTop: 'var(--space-4)' }}>
                  <Skeleton shape="text" width="40%" />
                </div>
                <div style={{ marginTop: 'var(--space-3)' }}>
                  <Skeleton shape="custom" height="8px" />
                </div>
                <div style={{ marginTop: 'var(--space-4)' }}>
                  <Skeleton shape="text-sm" width="50%" />
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load comparisons"
          message={error}
          onRetry={fetchAll}
        />
      ) : (
        <div className="route-cards-grid">
          {routeData.map((route) => {
            const hasData = route.avgScore != null;
            const score = hasData ? route.avgScore : 0;
            const status = hasData ? getTrafficStatus(score) : null;

            return (
              <Card key={route.id} className="route-compare-card">
                <Card.Body>
                  <div className="route-card-top">
                    <h3 className="route-card-title">{route.name}</h3>
                    <div className="route-badges-row">
                      {route.id === bestId && (
                        <span className="route-rank-badge route-rank-badge--best">
                          Optimal Route
                        </span>
                      )}
                      {route.id === worstId && (
                        <span className="route-rank-badge route-rank-badge--worst">
                          High Congestion
                        </span>
                      )}
                    </div>
                  </div>

                  {hasData ? (
                    <div className="route-card-stats">
                      <div className="route-score-row">
                        <TrafficBadge score={score} showScore={true} />
                        <span className="route-score-value">
                          Score <strong>{score}</strong>/100
                        </span>
                      </div>

                      <div className="route-score-bar" role="progressbar" aria-valuenow={score} aria-valuemin="0" aria-valuemax="100">
                        <div
                          className="route-score-fill"
                          style={{
                            width: `${score}%`,
                            backgroundColor: `var(${status.colorVar})`,
                          }}
                        />
                      </div>

                      <div className="route-details-list">
                        <div className="route-detail-item">
                          <span className="route-detail-label">Peak Slot</span>
                          <span className="route-detail-value">{route.peakSlot}</span>
                        </div>
                        <div className="route-detail-item">
                          <span className="route-detail-label">Category</span>
                          <span className="route-detail-value">{status.label}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="route-card-nodata">
                      <p>No 24h log data recorded for this corridor.</p>
                    </div>
                  )}

                  <div className="route-card-actions">
                    <Link to="/analysis" className="route-analyze-action">
                      Analyze This Route →
                    </Link>
                  </div>
                </Card.Body>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RouteComparison;

import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import "leaflet/dist/leaflet.css";
import apiRequest from '../../lib/apiRequest';
import PageHeader from '../../components/shared/PageHeader/PageHeader';
import Card from '../../components/shared/Card/Card';
import Button from '../../components/shared/Button/Button';
import Alert from '../../components/shared/Alert/Alert';
import ShellIcon from '../../components/shell/icons';
import PropTypes from 'prop-types';
import './trafficStatus.css';

const MapMarker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position ? <Marker position={position} /> : null;
};

MapMarker.propTypes = {
  position: PropTypes.arrayOf(PropTypes.number),
  setPosition: PropTypes.func.isRequired,
};

const TrafficStatus = () => {
  const [locationType, setLocationType] = useState('');
  const [position, setPosition] = useState(null);
  const [category, setCategory] = useState('Accidents/Crashes');
  const [isLoading, setIsLoading] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState(null); // { type: 'success' | 'error', message: '' }

  const getCurrentLocation = () => {
    setIsLoading(true);
    setStatusFeedback(null);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPosition([pos.coords.latitude, pos.coords.longitude]);
          setIsLoading(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          setStatusFeedback({
            type: 'error',
            message: 'Unable to retrieve your current location. Please select on map or check location permissions.',
          });
          setIsLoading(false);
        }
      );
    } else {
      setStatusFeedback({
        type: 'error',
        message: 'Geolocation is not supported by your browser.',
      });
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setStatusFeedback(null);

    if (!position) {
      setStatusFeedback({
        type: 'error',
        message: 'Please select a location first before submitting.',
      });
      return;
    }

    setIsLoading(true);
    try {
      await apiRequest.post('/traffic-status/', {
        latitude: position[0],
        longitude: position[1],
        category
      });
      setStatusFeedback({
        type: 'success',
        message: 'Traffic status reported successfully! Thank you for updating Pune road intelligence.',
      });
    } catch (error) {
      setStatusFeedback({
        type: 'error',
        message: 'Error updating traffic status: ' + (error.response?.data?.message || error.message),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="traffic-status-page">
      <PageHeader
        eyebrow="Crowdsourced Incident Feed"
        title="Live Traffic Update"
        subtitle="Report real-time road conditions, hazards, and congestion bottlenecks across Pune"
      />

      {statusFeedback && (
        <div className="traffic-status-alert-wrapper">
          <Alert variant={statusFeedback.type}>
            {statusFeedback.message}
          </Alert>
        </div>
      )}

      <div className="traffic-status-grid">
        {/* Left Column: Form Controls */}
        <div className="traffic-status-form-col">
          <Card className="traffic-status-card">
            <Card.Header
              title="Report Incident"
              subtitle="Choose location mode and specify the condition"
            />
            <Card.Body>
              <div className="location-selection-box">
                <span className="location-selection-label">Location Input Mode</span>
                <div className="location-options-group">
                  <label className={`location-option-card ${locationType === 'current' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      id="current"
                      name="locationType"
                      value="current"
                      checked={locationType === 'current'}
                      onChange={(e) => {
                        setLocationType(e.target.value);
                        getCurrentLocation();
                      }}
                    />
                    <div className="location-option-content">
                      <ShellIcon name="home" aria-hidden="true" />
                      <div>
                        <strong>Use current location</strong>
                        <span>Auto-detect via GPS</span>
                      </div>
                    </div>
                  </label>

                  <label className={`location-option-card ${locationType === 'map' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      id="map"
                      name="locationType"
                      value="map"
                      checked={locationType === 'map'}
                      onChange={(e) => {
                        setLocationType(e.target.value);
                        setPosition(null);
                        setStatusFeedback(null);
                      }}
                    />
                    <div className="location-option-content">
                      <ShellIcon name="routeAnalysis" aria-hidden="true" />
                      <div>
                        <strong>Select on map</strong>
                        <span>Click map coordinates</span>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {position && (
                <div className="coordinates-display">
                  <div className="coordinate-item">
                    <span className="coord-label">Latitude</span>
                    <span className="coord-val">{Number(position[0]).toFixed(6)}</span>
                  </div>
                  <div className="coordinate-item">
                    <span className="coord-label">Longitude</span>
                    <span className="coord-val">{Number(position[1]).toFixed(6)}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="incident-details-form">
                <div className="form-group">
                  <label htmlFor="status" className="form-label">Incident Category</label>
                  <select
                    id="status"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="category-select"
                  >
                    <option value="Accidents/Crashes">Accidents / Crashes</option>
                    <option value="Road Closures">Road Closures</option>
                    <option value="Hazards on the Road">Hazards on the Road</option>
                    <option value="Weather Issues">Weather Issues</option>
                  </select>
                </div>

                <div className="form-submit-row">
                  <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    loading={isLoading}
                    disabled={!position || isLoading}
                  >
                    {isLoading ? 'Submitting Report…' : 'Submit Traffic Status'}
                  </Button>
                </div>
              </form>
            </Card.Body>
          </Card>
        </div>

        {/* Right Column: Map Container or Placeholder */}
        <div className="traffic-status-map-col">
          {locationType === 'map' ? (
            <div className="map-view-wrapper">
              <div className="map-view-instructions">
                <span>📍 Click anywhere on the map to pin the incident point</span>
              </div>
              <div className="map-view-canvas">
                <MapContainer
                  center={[18.5204, 73.8567]}
                  zoom={13}
                  className="traffic-status-leaflet"
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <MapMarker position={position} setPosition={setPosition} />
                </MapContainer>
              </div>
            </div>
          ) : (
            <div className="map-placeholder-wrapper">
              <div className="map-placeholder-inner">
                <div className="map-placeholder-icon">
                  <ShellIcon name="liveTraffic" aria-hidden="true" />
                </div>
                <h3>Interactive Map</h3>
                <p>
                  {locationType === 'current'
                    ? position
                      ? `GPS Coordinates locked (${Number(position[0]).toFixed(4)}, ${Number(position[1]).toFixed(4)}). Ready to submit.`
                      : 'Detecting your device coordinates…'
                    : 'Select "Select on map" to choose the incident position by clicking directly on Pune’s street grid.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrafficStatus;
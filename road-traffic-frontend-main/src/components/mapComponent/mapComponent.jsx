import React, { useEffect, useState, useImperativeHandle, forwardRef, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './mapComponent.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Set default icon for Leaflet markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const PUNE_COORDINATES = [18.521279, 73.855104];

/**
 * Helper component inside MapContainer to react to external invalidateSize and center triggers.
 */
function MapController({ center, invalidateKey }) {
  const map = useMap();

  useEffect(() => {
    map.invalidateSize();
  }, [map, invalidateKey]);

  useEffect(() => {
    if (center && Array.isArray(center) && center.length === 2) {
      map.flyTo(center, 14, { duration: 1.2 });
    }
  }, [map, center]);

  return null;
}

const MapComponent = forwardRef(function MapComponent(
  {
    children,
    className = '',
    onLocationFound,
    invalidateKey,
  },
  ref
) {
  const [userPosition, setUserPosition] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const mapRef = useRef(null);

  const locateUser = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = [pos.coords.latitude, pos.coords.longitude];
          setUserPosition(coords);
          setFlyTarget(coords);
          onLocationFound?.(coords);
        },
        (error) => {
          console.warn('Geolocation warning / denied:', error);
          // Fall back to Pune coordinates
          setFlyTarget(PUNE_COORDINATES);
        },
        { timeout: 7000, enableHighAccuracy: true }
      );
    } else {
      setFlyTarget(PUNE_COORDINATES);
    }
  };

  useEffect(() => {
    locateUser();
  }, []);

  useImperativeHandle(ref, () => ({
    recenter: () => locateUser(),
    recenterPune: () => setFlyTarget(PUNE_COORDINATES),
    invalidateSize: () => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    },
  }));

  return (
    <div className={`map-wrapper-full ${className}`}>
      <MapContainer
        center={PUNE_COORDINATES}
        zoom={12}
        className="map-leaflet-instance"
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController center={flyTarget} invalidateKey={invalidateKey} />

        {userPosition && (
          <Marker position={userPosition}>
            <Popup>
              <strong>Your Location</strong>
              <div style={{ fontSize: '11px', color: '#64748b' }}>GPS Current Position</div>
            </Popup>
          </Marker>
        )}

        {children}
      </MapContainer>
    </div>
  );
});

export default MapComponent;

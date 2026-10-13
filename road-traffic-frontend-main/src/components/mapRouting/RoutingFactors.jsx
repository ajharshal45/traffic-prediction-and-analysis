import React from 'react';
import PropTypes from 'prop-types';

const RoutingFactors = ({
  analysis,
  diversions = [],
  constructions = [],
  potholes = [],
  complaints = [],
  events = [],
  trafficStatus = [],
  nearbyPlaces = [],
  spots = [],
  banquethalls = [],
  gardens = [],
  hospitals = [],
  hotels = [],
  malls = [],
  parkingbuildings = [],
  schools = [],
}) => {
  if (!analysis) return null;

  return (
    <div className="reason-container">
      <h2>Probable Traffic Reasons:</h2>
      {diversions.length > 0 && (
        <p id="feature">
          <span className="marker-icon">
            <svg width="20" height="20">
              <line x1="0" y1="10" x2="20" y2="10" stroke="#2A004E" strokeWidth="2" strokeDasharray="6, 6" />
            </svg>
          </span>
          Diversions - {diversions.length}
        </p>
      )}
      {constructions.length > 0 && (
        <p id="feature">
          <span className="marker-icon">
            <svg width="20" height="20" xmlns="http://www.w3.org/2000/svg">
              <polygon points="10,2 15,10 10,18 12,10" fill="#FF0000" />
            </svg>
          </span>
          Constructions - {constructions.length}
        </p>
      )}
      {potholes.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#6a0306' }}></span>
          Potholes - {potholes.length}
        </p>
      )}
      {complaints.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#28A745' }}></span>
          Complaints - {complaints.length}
        </p>
      )}
      {events.length > 0 && (
        <p id="feature">
          <span className="marker-icon">
            <svg width="20" height="20">
              <line x1="0" y1="10" x2="20" y2="10" stroke="#FF0000" strokeWidth="2" />
            </svg>
          </span>
          Events - {events.length}
        </p>
      )}
      {trafficStatus.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#FF0000' }}></span>
          Real-time updates - {trafficStatus.length}
        </p>
      )}
      {nearbyPlaces.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#17A2B8' }}></span>
          Schools/Colleges - {nearbyPlaces.length}
        </p>
      )}
      {spots.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#FD7E14' }}></span>
          Traffic Hotspots - {spots.length}
        </p>
      )}

      {banquethalls.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#20C997' }}></span>
          Banquet Halls - {banquethalls.length}
        </p>
      )}

      {gardens.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#17594A' }}></span>
          Gardens - {gardens.length}
        </p>
      )}

      {hospitals.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#6F42C1' }}></span>
          Hospitals - {hospitals.length}
        </p>
      )}

      {hotels.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#FFC107' }}></span>
          Hotels - {hotels.length}
        </p>
      )}

      {malls.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#E83E8C' }}></span>
          Malls - {malls.length}
        </p>
      )}

      {parkingbuildings.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#795548' }}></span>
          Parking Buildings - {parkingbuildings.length}
        </p>
      )}

      {schools.length > 0 && (
        <p id="feature">
          <span className="marker-color" style={{ backgroundColor: '#17A2B8' }}></span>
          Schools - {schools.length}
        </p>
      )}
    </div>
  );
};

RoutingFactors.propTypes = {
  analysis: PropTypes.bool.isRequired,
  diversions: PropTypes.array,
  constructions: PropTypes.array,
  potholes: PropTypes.array,
  complaints: PropTypes.array,
  events: PropTypes.array,
  trafficStatus: PropTypes.array,
  nearbyPlaces: PropTypes.array,
  spots: PropTypes.array,
  banquethalls: PropTypes.array,
  gardens: PropTypes.array,
  hospitals: PropTypes.array,
  hotels: PropTypes.array,
  malls: PropTypes.array,
  parkingbuildings: PropTypes.array,
  schools: PropTypes.array,
};

export default RoutingFactors;

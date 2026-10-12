import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './Calendar.css';
import fetchFestivals from '../../lib/fetchFestivals';
import { getTrafficStatus } from '../../lib/trafficStatus';

// Map traffic keys to CSS class names for tile background colour.
// Classes are defined in Calendar.css.
const TRAFFIC_CLASS = {
  'very-low':  'score-very-low',
  'low':       'score-low',
  'medium':    'score-medium',
  'high':      'score-high',
  'very-high': 'score-very-high',
  'unknown':   'no-data',
};

const CustomCalendar = ({ data }) => {
  const [hoveredDate, setHoveredDate] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [festivals, setFestivals] = useState([]);

  // Fetch festival data when the component mounts or the month changes
  useEffect(() => {
    const fetchData = async () => {
      const year = currentMonth.getFullYear();
      const country = 'IN';
      const festivalData = await fetchFestivals(year, country);
      setFestivals(festivalData);
    };
    fetchData();
  }, [currentMonth]);

  // Function to determine the class name for each tile
  const getTileClassName = ({ date }) => {
    const dayData = data.find(
      (entry) =>
        new Date(entry.date).toLocaleDateString('en-CA') ===
        date.toLocaleDateString('en-CA')
    );

    let baseClass = 'tile';
    if (date.getDay() === 0 || date.getDay() === 6) {
      baseClass += ' weekend';
    } else {
      baseClass += ' weekday';
    }

    if (!dayData) {
      return `${baseClass} no-data`;
    }

    // Single source of truth: getTrafficStatus drives both colour and label
    const status = getTrafficStatus(dayData.score);
    baseClass += ` ${TRAFFIC_CLASS[status.key]}`;

    // Check if the date has a festival
    const hasFestival = festivals.some(
      (festival) =>
        new Date(festival.date.iso).toLocaleDateString('en-CA') ===
        date.toLocaleDateString('en-CA')
    );

    if (hasFestival) {
      baseClass += ' festival';
    }

    return baseClass;
  };

  // Function to handle month change
  const handleMonthChange = ({ activeStartDate }) => {
    setCurrentMonth(activeStartDate);
  };

  // Function to get hovered day info — now uses the same utility
  const getHoveredDayInfo = (date) => {
    const dayData = data.find(
      (entry) => new Date(entry.date).toDateString() === date.toDateString()
    );
    if (!dayData) return 'No data';

    const status = getTrafficStatus(dayData.score);
    // ariaText provides "Traffic score N — Label" — readable and consistent
    return status.ariaText;
  };

  // Tile content with hover tooltip
  const tileContent = ({ date }) => (
    <div
      className="tile-content"
      onMouseOver={() => setHoveredDate(date)}
      onMouseOut={() => setHoveredDate(null)}
    >
      {hoveredDate?.toDateString() === date.toDateString() && (
        <div className="tooltip" role="tooltip">
          {getHoveredDayInfo(date)}
        </div>
      )}
    </div>
  );

  return (
    <div className="custom-calendar">
      <h2>MONTHLY TRAFFIC VISUALIZATION CALENDAR</h2>
      <div className="container-calender">
        <div className="legendd">
          <h3>Legend</h3>
          <div className="legend-item">
            <div className="legend-box score-very-low"></div> Very Low (0–15)
          </div>
          <div className="legend-item">
            <div className="legend-box score-low"></div> Low (16–29)
          </div>
          <div className="legend-item">
            <div className="legend-box score-medium"></div> Medium (30–59)
          </div>
          <div className="legend-item">
            <div className="legend-box score-high"></div> High (60–79)
          </div>
          <div className="legend-item">
            <div className="legend-box score-very-high"></div> Very High (80+)
          </div>
          <div className="legend-item">
            <div className="legend-box festival-border"></div> Festival
          </div>
        </div>
        <Calendar
          className="calendar"
          onActiveStartDateChange={handleMonthChange}
          tileClassName={getTileClassName}
          tileContent={tileContent}
          maxDate={new Date()}
          onClickDay={() => {}} // Disable click behaviour
        />
      </div>
    </div>
  );
};

export default CustomCalendar;
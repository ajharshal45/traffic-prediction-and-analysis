import React from 'react';
import { getTrafficStatus } from '../../../lib/trafficStatus';
import './TrafficBadge.css';

/**
 * TrafficBadge — displays traffic level derived from a numeric score.
 *
 * Uses getTrafficStatus() as the single source of truth.
 * Shows: label text, and optionally the numeric score.
 * Always includes aria-label for screen readers.
 *
 * Props:
 *   score      — number (raw traffic score, 0–100)
 *   showScore  — boolean, append "(N)" to the label (default: false)
 *   className  — extra classes
 */
function TrafficBadge({ score, showScore = false, className = '', ...rest }) {
  const status = getTrafficStatus(score);

  const style = {
    color: `var(${status.colorVar})`,
    backgroundColor: `var(${status.bgVar})`,
    borderColor: `var(${status.borderVar})`,
  };

  return (
    <span
      className={`traffic-badge ${className}`}
      style={style}
      aria-label={status.ariaText}
      {...rest}
    >
      {status.label}
      {showScore && status.score !== null && (
        <span className="traffic-badge__score">({status.score})</span>
      )}
    </span>
  );
}

export default TrafficBadge;

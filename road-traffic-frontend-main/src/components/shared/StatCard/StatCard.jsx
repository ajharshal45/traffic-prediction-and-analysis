import React from 'react';
import './StatCard.css';

/**
 * StatCard — KPI display card.
 *
 * Used on admin dashboard and any stats summary surface.
 *
 * Props:
 *   label       — string, the metric name (e.g. "Total Potholes")
 *   value       — string | number, the primary stat value
 *   change      — string, change description (e.g. "+12 this week")
 *   changeDir   — 'up' | 'down' | 'neutral'  (default: 'neutral')
 *   description — string, secondary explanation below the value
 *   accented    — boolean, adds left border accent
 *   className   — extra classes
 */
function StatCard({
  label,
  value,
  change,
  changeDir = 'neutral',
  description,
  accented = false,
  className = '',
  ...rest
}) {
  const classes = [
    'stat-card',
    accented ? 'stat-card--accented' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const changeIcon = changeDir === 'up' ? '↑' : changeDir === 'down' ? '↓' : '—';

  return (
    <div className={classes} {...rest}>
      {label && <span className="stat-card__label">{label}</span>}
      {value !== undefined && value !== null && (
        <span className="stat-card__value">{value}</span>
      )}
      {change && (
        <span className={`stat-card__change stat-card__change--${changeDir}`}>
          <span aria-hidden="true">{changeIcon}</span>
          {change}
        </span>
      )}
      {description && (
        <p className="stat-card__description">{description}</p>
      )}
    </div>
  );
}

export default StatCard;

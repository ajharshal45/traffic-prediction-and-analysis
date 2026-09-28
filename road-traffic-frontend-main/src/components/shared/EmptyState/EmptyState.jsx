import React from 'react';
import './EmptyState.css';

/**
 * EmptyState — shown when a data view has no records.
 *
 * Replaces bare <p>No X found.</p> patterns throughout the app.
 *
 * Props:
 *   icon     — emoji or element to display at top (default: '📭')
 *   title    — primary text (e.g. "No potholes found")
 *   message  — secondary text (e.g. "Reports will appear here once submitted.")
 *   action   — optional React node (e.g. a Button to refresh or add)
 *   className — extra classes
 */
function EmptyState({
  icon = '📭',
  title = 'No data found',
  message,
  action,
  className = '',
  ...rest
}) {
  return (
    <div className={`empty-state ${className}`} {...rest}>
      <span className="empty-state__icon" aria-hidden="true">{icon}</span>
      <h3 className="empty-state__title">{title}</h3>
      {message && <p className="empty-state__message">{message}</p>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}

export default EmptyState;

import React from 'react';
import './ErrorState.css';

/**
 * ErrorState — shown when a data fetch fails.
 *
 * Every data-driven page must handle the error state.
 * Provides a retry action slot so users can recover without a full reload.
 *
 * Props:
 *   icon     — emoji/element (default: '⚠')
 *   title    — primary text (default: 'Something went wrong')
 *   message  — secondary text (optional)
 *   onRetry  — function; if provided, a "Try again" button is shown
 *   action   — alternative React node to onRetry (custom action slot)
 *   className — extra classes
 */
function ErrorState({
  icon = '⚠',
  title = 'Something went wrong',
  message = "We couldn't load this data. Please try again.",
  onRetry,
  action,
  className = '',
  ...rest
}) {
  return (
    <div className={`error-state ${className}`} role="alert" {...rest}>
      <span className="error-state__icon" aria-hidden="true">{icon}</span>
      <h3 className="error-state__title">{title}</h3>
      {message && <p className="error-state__message">{message}</p>}
      {(onRetry || action) && (
        <div className="error-state__action">
          {action ?? (
            <button
              type="button"
              onClick={onRetry}
              style={{
                padding: 'var(--space-2) var(--space-4)',
                background: 'var(--color-primary)',
                color: 'var(--color-text-inverse)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                fontFamily: 'var(--font-family)',
                fontSize: 'var(--font-size-sm)',
                fontWeight: 'var(--font-weight-medium)',
                cursor: 'pointer',
              }}
            >
              Try again
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ErrorState;

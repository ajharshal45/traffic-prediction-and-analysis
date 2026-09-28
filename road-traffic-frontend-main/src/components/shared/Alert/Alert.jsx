import React from 'react';
import './Alert.css';

const ICONS = {
  error:   '⚠',
  warning: '⚠',
  success: '✓',
  info:    'ℹ',
};

/**
 * Alert — inline feedback banner.
 *
 * Replaces bare <span> error messages. Not a toast (persistent until removed).
 *
 * Props:
 *   variant  — 'error' | 'warning' | 'success' | 'info'  (default: 'error')
 *   title    — optional bold heading
 *   children — message content
 *   className — extra classes
 */
function Alert({ variant = 'error', title, children, className = '', ...rest }) {
  return (
    <div
      className={`alert alert--${variant} ${className}`}
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      {...rest}
    >
      <span className="alert__icon" aria-hidden="true">
        {ICONS[variant]}
      </span>
      <div className="alert__content">
        {title && <div className="alert__title">{title}</div>}
        {children && <div className="alert__message">{children}</div>}
      </div>
    </div>
  );
}

export default Alert;

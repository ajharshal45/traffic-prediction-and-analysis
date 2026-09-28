import React from 'react';
import './Badge.css';

/**
 * Badge — small inline label for statuses and categories.
 *
 * Props:
 *   variant — 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
 *   children — label text
 *   className — extra classes
 */
function Badge({ variant = 'default', children, className = '', ...rest }) {
  return (
    <span className={`badge badge--${variant} ${className}`} {...rest}>
      {children}
    </span>
  );
}

export default Badge;

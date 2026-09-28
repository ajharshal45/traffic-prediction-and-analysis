import React from 'react';
import './Button.css';

/**
 * Button — shared action component.
 *
 * Props:
 *   variant  — 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'  (default: 'primary')
 *   size     — 'sm' | 'base' | 'lg'  (default: 'base')
 *   fullWidth — boolean
 *   loading  — boolean (shows spinner-style text and disables interaction)
 *   disabled — boolean
 *   type     — 'button' | 'submit' | 'reset'  (default: 'button')
 *   onClick  — handler
 *   children — content
 *   className — additional CSS classes
 *   as       — 'button' | 'a' (for link buttons)  (default: 'button')
 *
 * All other props are forwarded to the underlying element.
 */
function Button({
  variant = 'primary',
  size = 'base',
  fullWidth = false,
  loading = false,
  disabled = false,
  type = 'button',
  onClick,
  children,
  className = '',
  as: Tag = 'button',
  ...rest
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size !== 'base' ? `btn--${size}` : '',
    fullWidth ? 'btn--full' : '',
    loading ? 'btn--loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag
      type={Tag === 'button' ? type : undefined}
      className={classes}
      disabled={Tag === 'button' ? (disabled || loading) : undefined}
      aria-disabled={Tag !== 'button' ? (disabled || loading) : undefined}
      aria-busy={loading || undefined}
      onClick={!disabled && !loading ? onClick : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default Button;

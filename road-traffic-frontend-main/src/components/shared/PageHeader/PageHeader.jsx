import React from 'react';
import './PageHeader.css';

/**
 * PageHeader — top-of-page heading block.
 *
 * Replaces scattered <h1> elements with inconsistent spacing.
 *
 * Props:
 *   eyebrow   — small uppercase label above the title (e.g. section name)
 *   title     — main heading text (required)
 *   subtitle  — description below the title
 *   actions   — React node slot for buttons/controls on the right
 *   compact   — boolean, reduces bottom spacing
 *   noBorder  — boolean, removes the bottom border
 *   className — extra classes
 */
function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  compact = false,
  noBorder = false,
  className = '',
  ...rest
}) {
  const classes = [
    'page-header',
    compact ? 'page-header--compact' : '',
    noBorder ? 'page-header--no-border' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      <div className="page-header__content">
        {eyebrow && <p className="page-header__eyebrow">{eyebrow}</p>}
        {title && <h1 className="page-header__title">{title}</h1>}
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && (
        <div className="page-header__actions">{actions}</div>
      )}
    </div>
  );
}

export default PageHeader;

import React from 'react';
import './Card.css';

/**
 * Card — surface container with optional header and footer.
 *
 * Composition:
 *   <Card>
 *     <Card.Header title="…" subtitle="…" actions={<Button />} />
 *     <Card.Body>…</Card.Body>
 *     <Card.Footer>…</Card.Footer>
 *   </Card>
 *
 * Or flat:
 *   <Card.Body>…</Card.Body>
 *
 * Props for Card:
 *   flat      — boolean, removes shadow
 *   clickable — boolean, adds hover effect + cursor
 *   onClick   — handler (used when clickable)
 *   className — extra classes
 */
function Card({ flat = false, clickable = false, onClick, children, className = '', ...rest }) {
  const classes = [
    'card',
    flat ? 'card--flat' : '',
    clickable ? 'card--clickable' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classes}
      onClick={clickable ? onClick : undefined}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={
        clickable
          ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick?.(e); }
          : undefined
      }
      {...rest}
    >
      {children}
    </div>
  );
}

function CardHeader({ title, subtitle, actions, children, className = '' }) {
  return (
    <div className={`card__header ${className}`}>
      <div>
        {title && <h3 className="card__title">{title}</h3>}
        {subtitle && <p className="card__subtitle">{subtitle}</p>}
        {children}
      </div>
      {actions && <div>{actions}</div>}
    </div>
  );
}

function CardBody({ children, className = '' }) {
  return <div className={`card__body ${className}`}>{children}</div>;
}

function CardFooter({ children, className = '' }) {
  return <div className={`card__footer ${className}`}>{children}</div>;
}

Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;

export default Card;

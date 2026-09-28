import React from 'react';
import './Skeleton.css';

/**
 * Skeleton — loading placeholder with shimmer effect.
 *
 * Props:
 *   shape    — 'text' | 'text-sm' | 'heading' | 'avatar' | 'card' | 'chart' | 'custom'
 *   width    — CSS string (used when shape='custom')
 *   height   — CSS string (used when shape='custom')
 *   count    — number of skeleton rows to render (default: 1)
 *   className — extra classes
 */
function Skeleton({ shape = 'text', width, height, count = 1, className = '', ...rest }) {
  const style =
    shape === 'custom'
      ? { width: width || '100%', height: height || '1em' }
      : undefined;

  const cls = [
    'skeleton',
    shape !== 'custom' ? `skeleton--${shape}` : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (count === 1) {
    return <div className={cls} style={style} aria-hidden="true" {...rest} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cls} style={style} aria-hidden="true" />
      ))}
    </div>
  );
}

export default Skeleton;

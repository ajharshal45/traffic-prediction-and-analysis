import L from 'leaflet';

/**
 * Creates a static SVG Leaflet divIcon with custom color and shape.
 * Rule: divIcon HTML must be purely static SVG with no interpolated data (safe against XSS).
 */
export function createLayerIcon(type) {
  let svg = '';
  let className = 'custom-map-marker';

  switch (type) {
    case 'construction':
      // Orange cone / barrier marker
      svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#f59e0b" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" fill="#f59e0b"/>
          <path d="M7 15h10M9 11h6M11 7h2" stroke="#ffffff" stroke-width="2"/>
        </svg>
      `;
      className += ' marker-construction';
      break;

    case 'potholes':
      // Red pothole/hazard circle marker
      svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#ef4444" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" fill="#ef4444"/>
          <circle cx="12" cy="12" r="4" fill="#ffffff" stroke="none"/>
        </svg>
      `;
      className += ' marker-pothole';
      break;

    case 'complaints':
      // Purple flag / speech marker
      svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#8b5cf6" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" fill="#8b5cf6"/>
          <path d="M8 8h8M8 12h5M8 16h3" stroke="#ffffff" stroke-width="1.75"/>
        </svg>
      `;
      className += ' marker-complaint';
      break;

    case 'events':
      // Blue calendar / star marker
      svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#3b82f6" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" fill="#3b82f6"/>
          <path d="M12 6l1.5 4 4.5.5-3.5 3 1 4.5-3.5-2-3.5 2 1-4.5-3.5-3 4.5-.5z" fill="#ffffff" stroke="none"/>
        </svg>
      `;
      className += ' marker-event';
      break;

    default:
      svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="#64748b" stroke="#ffffff" stroke-width="2">
          <circle cx="10" cy="10" r="8"/>
        </svg>
      `;
  }

  return L.divIcon({
    html: svg.trim(),
    className,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
}

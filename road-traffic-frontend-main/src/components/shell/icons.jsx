/**
 * src/components/shell/icons.jsx
 *
 * All navigation icons as inline SVGs — no icon package dependency.
 * 20×20 viewBox, currentColor fill/stroke so they inherit text color.
 * strokeLinecap/Join set to round for a clean look at small sizes.
 *
 * Usage:
 *   import { ICONS } from './icons';
 *   const Icon = ICONS['home'];
 *   <Icon aria-hidden="true" />
 *
 * Or via the helper:
 *   import ShellIcon from './icons';
 *   <ShellIcon name="home" aria-hidden="true" />
 */

const props = {
  xmlns: 'http://www.w3.org/2000/svg',
  width: 16,
  height: 16,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export const ICONS = {
  /** Home */
  home: (p) => (
    <svg {...props} {...p}>
      <path d="M3 9.5L10 3l7 6.5V17a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
      <path d="M7 18V11h6v7" />
    </svg>
  ),

  /** Live traffic — signal bars */
  liveTraffic: (p) => (
    <svg {...props} {...p}>
      <rect x="3" y="12" width="2.5" height="5" rx="1" />
      <rect x="8.75" y="8" width="2.5" height="9" rx="1" />
      <rect x="14.5" y="4" width="2.5" height="13" rx="1" />
    </svg>
  ),

  /** Route analysis — map with pin */
  routeAnalysis: (p) => (
    <svg {...props} {...p}>
      <path d="M1 4l6 2.5L13 4l6 2.5V17l-6-2.5L7 17 1 14.5V4z" />
      <path d="M7 6.5V17M13 4v12.5" />
    </svg>
  ),

  /** Traffic prediction — lightning bolt */
  trafficPrediction: (p) => (
    <svg {...props} {...p}>
      <path d="M12 2L6 11h5l-3 7 9-10h-5l3-6z" />
    </svg>
  ),

  /** Route comparison — balance / scale */
  routeComparison: (p) => (
    <svg {...props} {...p}>
      <path d="M10 3v14M5 17H3M17 17h-2" />
      <path d="M3 7l2 5h-4l2-5zM15 7l2 5h-4l2-5z" />
      <path d="M5 7h10" />
    </svg>
  ),

  /** Route history — clock with arrow */
  routeHistory: (p) => (
    <svg {...props} {...p}>
      <path d="M2.5 10a7.5 7.5 0 1014 0" />
      <path d="M2.5 6V10h4" />
      <path d="M10 6.5v4l2.5 2.5" />
    </svg>
  ),

  /** Pothole — road with hole */
  pothole: (p) => (
    <svg {...props} {...p}>
      <rect x="2" y="3" width="16" height="14" rx="2" />
      <ellipse cx="10" cy="12" rx="3.5" ry="2" />
      <path d="M6.5 7h7" />
    </svg>
  ),

  /** Complaint / report an issue — flag */
  complaint: (p) => (
    <svg {...props} {...p}>
      <path d="M4 3v14M4 3l12 4-12 4" />
    </svg>
  ),

  /** Report event — calendar with plus */
  event: (p) => (
    <svg {...props} {...p}>
      <rect x="3" y="5" width="14" height="13" rx="2" />
      <path d="M7 3v4M13 3v4M3 9h14" />
      <path d="M10 12v4M8 14h4" />
    </svg>
  ),

  /** Traffic calendar — calendar grid */
  calendar: (p) => (
    <svg {...props} {...p}>
      <rect x="3" y="5" width="14" height="13" rx="2" />
      <path d="M7 3v4M13 3v4M3 9h14" />
      <circle cx="7" cy="13" r="1" fill="currentColor" stroke="none" />
      <circle cx="10" cy="13" r="1" fill="currentColor" stroke="none" />
      <circle cx="13" cy="13" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),

  /** Festival impact — sparkle / star */
  festival: (p) => (
    <svg {...props} {...p}>
      <path d="M10 2v3M10 15v3M2 10h3M15 10h3" />
      <path d="M4.2 4.2l2.1 2.1M13.7 13.7l2.1 2.1M4.2 15.8l2.1-2.1M13.7 6.3l2.1-2.1" />
      <circle cx="10" cy="10" r="3" />
    </svg>
  ),

  /** 4-week trends — line chart */
  weeklyTrends: (p) => (
    <svg {...props} {...p}>
      <path d="M3 15l4-5 3 3 4-7 3 4" />
      <path d="M3 17h14" />
    </svg>
  ),

  /** Rewards — gift */
  rewards: (p) => (
    <svg {...props} {...p}>
      <rect x="3" y="10" width="14" height="8" rx="1" />
      <path d="M3 10h14M10 10V18" />
      <path d="M10 7a3 3 0 01-3-3c0-1.5 1.5-2 3-1 1.5-1 3-.5 3 1a3 3 0 01-3 3z" />
    </svg>
  ),

  /** Admin dashboard — grid */
  adminDashboard: (p) => (
    <svg {...props} {...p}>
      <rect x="3" y="3" width="6" height="6" rx="1" />
      <rect x="11" y="3" width="6" height="6" rx="1" />
      <rect x="3" y="11" width="6" height="6" rx="1" />
      <rect x="11" y="11" width="6" height="6" rx="1" />
    </svg>
  ),

  /** Analytics — bar chart */
  analytics: (p) => (
    <svg {...props} {...p}>
      <rect x="3" y="10" width="3" height="7" rx="1" />
      <rect x="8.5" y="6" width="3" height="11" rx="1" />
      <rect x="14" y="3" width="3" height="14" rx="1" />
    </svg>
  ),

  /** Prediction accuracy — target / bullseye */
  predictions: (p) => (
    <svg {...props} {...p}>
      <circle cx="10" cy="10" r="8" />
      <circle cx="10" cy="10" r="4" />
      <circle cx="10" cy="10" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),

  /** Admin potholes — wrench */
  adminPotholes: (p) => (
    <svg {...props} {...p}>
      <path d="M14.5 2a4 4 0 01-5 5.5L5 12a2 2 0 002 3l4.5-4.5A4 4 0 0114.5 2z" />
      <path d="M5 12l-2 2a2 2 0 002 3l2-2" />
    </svg>
  ),

  /** Admin complaints — clipboard */
  adminComplaints: (p) => (
    <svg {...props} {...p}>
      <rect x="5" y="4" width="10" height="14" rx="1" />
      <path d="M8 4a2 2 0 014 0" />
      <path d="M8 10h4M8 13h2" />
    </svg>
  ),

  /** Users — people */
  users: (p) => (
    <svg {...props} {...p}>
      <circle cx="8" cy="7" r="3" />
      <path d="M2 17a6 6 0 0112 0" />
      <path d="M14 5a3 3 0 010 6M18 17a5 5 0 00-5-5" />
    </svg>
  ),

  /** Construction — hard hat */
  construction: (p) => (
    <svg {...props} {...p}>
      <path d="M3 13h14v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2z" />
      <path d="M10 4v9M5 9a5 5 0 0110 0" />
    </svg>
  ),

  /** Hamburger menu (mobile topbar) */
  menu: (p) => (
    <svg {...props} {...p}>
      <path d="M3 6h14M3 10h14M3 14h14" />
    </svg>
  ),

  /** Close X */
  close: (p) => (
    <svg {...props} {...p}>
      <path d="M4 4l12 12M16 4L4 16" />
    </svg>
  ),

  /** Sign out — door with arrow */
  signOut: (p) => (
    <svg {...props} {...p}>
      <path d="M13 4H4a1 1 0 00-1 1v10a1 1 0 001 1h9" />
      <path d="M17 10H7M14 7l3 3-3 3" />
    </svg>
  ),

  /** Sign in — arrow entering doorway */
  signIn: (p) => (
    <svg {...props} {...p}>
      <path d="M10 4h6a1 1 0 011 1v10a1 1 0 01-1 1h-6" />
      <path d="M3 10h10M9 6l4 4-4 4" />
    </svg>
  ),

  /** Locate / GPS crosshair */
  locate: (p) => (
    <svg {...props} {...p}>
      <circle cx="10" cy="10" r="6" />
      <path d="M10 1v3M10 16v3M1 10h3M16 10h3" />
      <circle cx="10" cy="10" r="1.5" fill="currentColor" />
    </svg>
  ),

  /** Layers icon */
  layers: (p) => (
    <svg {...props} {...p}>
      <path d="M10 2L2 6.5l8 4.5 8-4.5L10 2z" />
      <path d="M2 11l8 4.5 8-4.5" />
      <path d="M2 15.5l8 4.5 8-4.5" />
    </svg>
  ),

  /** More (ellipsis — bottom nav overflow) */
  more: (p) => (
    <svg {...props} {...p}>
      <circle cx="5" cy="10" r="1.25" fill="currentColor" stroke="none" />
      <circle cx="10" cy="10" r="1.25" fill="currentColor" stroke="none" />
      <circle cx="15" cy="10" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  ),

  /** Traffic light (login visual) */
  trafficLight: (p) => (
    <svg {...props} {...p} viewBox="0 0 24 24" width={64} height={64}>
      <rect x="7" y="2" width="10" height="20" rx="3" />
      <circle cx="12" cy="7" r="2.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="17" r="2.5" fill="currentColor" stroke="none" />
      <path d="M7 8H4M7 12H4M17 8h3M17 12h3" />
    </svg>
  ),

  /** City skyline (register visual) */
  city: (p) => (
    <svg {...props} {...p} viewBox="0 0 24 24" width={64} height={64}>
      <path d="M1 20h22M2 20V10l4-2V6l2-1V3l2 1V20M8 20V6M12 20V8l4-3V3l2 2v2l2 1v12" />
      <path d="M5 12h2M5 15h2M14 10h2M14 13h2M14 16h2" />
    </svg>
  ),
};

/**
 * Default export: convenience wrapper component.
 * <ShellIcon name="home" className="..." aria-hidden="true" />
 */
function ShellIcon({ name, ...rest }) {
  const Icon = ICONS[name];
  if (!Icon) return null;
  return <Icon {...rest} />;
}

export default ShellIcon;

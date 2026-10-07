/**
 * src/config/navigation.js
 *
 * Single source of truth for the navigation structure.
 * Sidebar, drawer, and bottom nav all render from this config.
 *
 * Fields per link:
 *   to       — router path (must match App.jsx routes exactly)
 *   icon     — key into icons.jsx ICONS map
 *   label    — display text (matches UI_AUDIT.md nav table)
 *   end      — pass to NavLink `end` prop (exact-match for /)
 *
 * Fields per group:
 *   id       — stable key (used as React key and for bottom nav lookup)
 *   label    — group heading text
 *   adminOnly — if true, hidden entirely for non-admin users
 */

export const NAV_GROUPS = [
  {
    id: 'overview',
    label: 'Overview',
    links: [
      { to: '/', icon: 'home', label: 'Home', end: true },
    ],
  },
  {
    id: 'traffic',
    label: 'Traffic',
    links: [
      { to: '/traffic-status',      icon: 'liveTraffic',       label: 'Live Traffic' },
      { to: '/analysis',            icon: 'routeAnalysis',     label: 'Route Analysis' },
      { to: '/predictive-analysis', icon: 'trafficPrediction', label: 'Traffic Prediction' },
      { to: '/route-comparison',    icon: 'routeComparison',   label: 'Route Comparison' },
      { to: '/route-history',       icon: 'routeHistory',      label: 'Route History' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    links: [
      { to: '/pothole',   icon: 'pothole',   label: 'Report Pothole' },
      { to: '/complaint', icon: 'complaint', label: 'Report an Issue' },
      { to: '/event',     icon: 'event',     label: 'Report Event' },
    ],
  },
  {
    id: 'insights',
    label: 'Insights',
    links: [
      { to: '/traffic-calendar',  icon: 'calendar',       label: 'Traffic Calendar' },
      { to: '/festival-analysis', icon: 'festival',       label: 'Festival Impact' },
      { to: '/last-four-week',    icon: 'weeklyTrends',   label: '4-Week Trends' },
    ],
  },
  {
    id: 'rewards',
    label: 'Rewards',
    links: [
      { to: '/redeem', icon: 'rewards', label: 'Rewards' },
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    adminOnly: true,
    links: [
      { to: '/admin',                       icon: 'adminDashboard', label: 'Dashboard' },
      { to: '/admin/analytics',             icon: 'analytics',      label: 'Traffic Analytics' },
      { to: '/admin/predictions',           icon: 'predictions',    label: 'Prediction Accuracy' },
      { to: '/admin/potholes',              icon: 'adminPotholes',  label: 'Potholes' },
      { to: '/admin/complaints',            icon: 'adminComplaints',label: 'Complaints' },
      { to: '/admin/users',                 icon: 'users',          label: 'Users' },
      { to: '/admin/construction-timeline', icon: 'construction',   label: 'Construction' },
    ],
  },
];

/**
 * Bottom navigation items (mobile, ≤768 px).
 * Five slots maximum: a link or a "more drawer" trigger.
 * type: 'link' | 'drawer'
 */
export const BOTTOM_NAV = [
  { type: 'link',   to: '/',                    icon: 'home',              label: 'Home',       end: true },
  { type: 'link',   to: '/predictive-analysis', icon: 'trafficPrediction', label: 'Predict'              },
  { type: 'link',   to: '/pothole',             icon: 'pothole',           label: 'Report'               },
  { type: 'link',   to: '/traffic-calendar',    icon: 'calendar',          label: 'Insights'             },
  { type: 'drawer',                             icon: 'more',              label: 'More'                  },
];

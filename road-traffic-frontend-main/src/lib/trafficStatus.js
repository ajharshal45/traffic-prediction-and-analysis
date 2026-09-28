/**
 * src/lib/trafficStatus.js
 *
 * Single source of truth for traffic score → label + color mapping.
 *
 * Canonical bands (approved 2026-09-29):
 *   score ≤ 15  →  Very Low
 *   score ≤ 29  →  Low
 *   score ≤ 59  →  Medium
 *   score ≤ 79  →  High
 *   score > 79  →  Very High
 *
 * These match predictTraffic.controller.js. The utility derives everything
 * from the numeric score and NEVER trusts `level` strings from API responses
 * (those may use different bands from analytics.controller.js).
 *
 * Usage:
 *   import { getTrafficStatus } from '../lib/trafficStatus';
 *   const { label, colorVar, bgVar, borderVar, ariaText } = getTrafficStatus(score);
 *
 *   // To use CSS variables in inline styles:
 *   <span style={{ color: `var(${status.colorVar})` }}>{status.label}</span>
 *
 *   // To use raw hex values (e.g. for Chart.js, canvas):
 *   const { colorHex, bgHex } = getTrafficStatus(score);
 */

const BANDS = [
  {
    maxScore:   15,
    key:        'very-low',
    label:      'Very Low',
    colorVar:   '--traffic-very-low',
    bgVar:      '--traffic-very-low-bg',
    borderVar:  '--traffic-very-low-border',
    colorHex:   '#16a34a',
    bgHex:      '#f0fdf4',
    borderHex:  '#bbf7d0',
  },
  {
    maxScore:   29,
    key:        'low',
    label:      'Low',
    colorVar:   '--traffic-low',
    bgVar:      '--traffic-low-bg',
    borderVar:  '--traffic-low-border',
    colorHex:   '#65a30d',
    bgHex:      '#f7fee7',
    borderHex:  '#d9f99d',
  },
  {
    maxScore:   59,
    key:        'medium',
    label:      'Medium',
    colorVar:   '--traffic-medium',
    bgVar:      '--traffic-medium-bg',
    borderVar:  '--traffic-medium-border',
    colorHex:   '#d97706',
    bgHex:      '#fffbeb',
    borderHex:  '#fde68a',
  },
  {
    maxScore:   79,
    key:        'high',
    label:      'High',
    colorVar:   '--traffic-high',
    bgVar:      '--traffic-high-bg',
    borderVar:  '--traffic-high-border',
    colorHex:   '#dc2626',
    bgHex:      '#fef2f2',
    borderHex:  '#fecaca',
  },
  {
    maxScore:   Infinity,
    key:        'very-high',
    label:      'Very High',
    colorVar:   '--traffic-very-high',
    bgVar:      '--traffic-very-high-bg',
    borderVar:  '--traffic-very-high-border',
    colorHex:   '#7f1d1d',
    bgHex:      '#fff1f2',
    borderHex:  '#fda4af',
  },
];

/**
 * Returns the traffic status object for a given numeric score.
 *
 * @param {number} rawScore — raw traffic score (0–100+, clamped internally)
 * @returns {{
 *   key: string,        — 'very-low' | 'low' | 'medium' | 'high' | 'very-high'
 *   label: string,      — 'Very Low' | 'Low' | 'Medium' | 'High' | 'Very High'
 *   score: number,      — clamped score (0–100)
 *   colorVar: string,   — CSS variable name, e.g. '--traffic-very-low'
 *   bgVar: string,      — background CSS variable name
 *   borderVar: string,  — border CSS variable name
 *   colorHex: string,   — raw hex for Chart.js / canvas contexts
 *   bgHex: string,      — raw hex background
 *   borderHex: string,  — raw hex border
 *   ariaText: string,   — accessible description, e.g. "Traffic score 23 — Low"
 * }}
 */
export function getTrafficStatus(rawScore) {
  const score = Math.max(0, Math.min(100, Math.round(rawScore ?? 0)));
  const band = BANDS.find((b) => score <= b.maxScore) ?? BANDS[BANDS.length - 1];

  return {
    key:       band.key,
    label:     band.label,
    score,
    colorVar:  band.colorVar,
    bgVar:     band.bgVar,
    borderVar: band.borderVar,
    colorHex:  band.colorHex,
    bgHex:     band.bgHex,
    borderHex: band.borderHex,
    ariaText:  `Traffic score ${score} — ${band.label}`,
  };
}

/**
 * Convenience: returns the CSS var() string for the text color of a score.
 * Useful for one-liner inline styles.
 *
 * @param {number} score
 * @returns {string} e.g. "var(--traffic-medium)"
 */
export function getTrafficColorVar(score) {
  return `var(${getTrafficStatus(score).colorVar})`;
}

/**
 * Convenience: returns the raw hex color for a score.
 * Use this when CSS variables are not available (Chart.js, jsPDF, canvas).
 *
 * @param {number} score
 * @returns {string} e.g. "#d97706"
 */
export function getTrafficColorHex(score) {
  return getTrafficStatus(score).colorHex;
}

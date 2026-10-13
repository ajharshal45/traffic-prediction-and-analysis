# CLAUDE.md — Pune Traffic Intelligence: Frontend UI/UX Redesign

React 18 + Vite frontend (React Router, Axios, Leaflet, Google Maps, Chart.js, React Calendar, React Quill) for a Node/Express + MongoDB backend. Goal: make the existing app look and behave like a professional traffic-intelligence product **without changing what it does**.

## How to work

- Work on branch `redesign/ui`. Commit after every stage with a clear message.
- **Plan first, edit second.** At the start of each stage, state what you will change. Do not touch files outside the stage's scope.
- Run `npm run build` (and `npm run lint` if configured) after every stage. Do not proceed if the build fails.
- Make targeted edits. Do not rewrite a file wholesale unless the stage explicitly says to split or replace it.
- Stop at the end of each stage and wait for approval. Do not start the next stage on your own.
- If something is unclear, read the code. Do not guess.

## Hard rules

1. **Preserve behavior.** Keep every existing route path, API call, request/response shape, auth flow, and business rule. Reorganizing navigation is allowed; deleting routes is not.
2. **No fake data.** Never mock, hardcode, or invent API responses, KPIs, or prediction results. If a UI element needs data with no backing endpoint, omit it and list it under "Needs backend" in the stage summary.
3. **No fake progress.** Loading states must reflect real state. If the backend exposes no stages, use a skeleton or "Analyzing your route…", not staged messages.
4. **No secrets in frontend code.** Never print, copy, or commit values from `.env` or hardcoded keys. Anything prefixed `VITE_` is public. If you find hardcoded keys (e.g. festival/places APIs), report the file and line only. Do not move them yourself unless asked.
5. **No new dependencies** without asking first (state the reason and the size cost).
6. **No framework or stack changes.** Stay on React + Vite. Do not touch the backend.
7. Do not remove or alter working logic just to make a component easier to restyle.

## Design direction

Professional mobility/ops-center software: clean, dense but readable, trustworthy. Closer to Google Maps + modern analytics SaaS than a template dashboard.

- Light neutral surfaces, dark navy/charcoal text, one restrained blue accent.
- Green/yellow/orange/red are reserved for traffic and status meaning only.
- Subtle 1px borders over heavy shadows. Radius 8–12px. No gradients or glassmorphism as decoration. No hover-lift animations on every card.
- Not everything is a card. Use tables for management screens, plain sections for grouping.

## Design tokens

- All styling values come from CSS variables in a single tokens file (e.g. `src/styles/tokens.css`). No arbitrary hex colors or one-off spacing in component CSS.
- Spacing scale: 4, 8, 12, 16, 24, 32, 40, 48, 64.
- One type scale: page title, section title, card title, body, secondary, caption. Tabular numerals for scores and stats.
- Tokens needed: colors (primary, accent, background, surface, border, text-primary/secondary/muted, success/warning/danger/info), traffic colors (low → severe), radius, shadow, spacing, font sizes, z-index layers, breakpoints.

## Traffic score semantics

- There must be **exactly one** traffic-status utility (score → label, color token, accessible text). Every page uses it. Remove duplicated thresholds elsewhere.
- Known problem: the calendar uses two different threshold sets (tile colors vs tooltip labels). Fix this by deriving from the single utility.
- Take the canonical bands from the backend scoring code, not from assumption. If the backend has none, propose bands and ask before applying.
- Always show number + label + color. Never rely on color alone.

## Shared components

Build once, reuse everywhere. Extend existing components before creating new ones.

Button, IconButton, Input, Select, SearchInput, Card, StatCard, Badge, TrafficBadge, StatusBadge, Tabs, Modal, ConfirmDialog, Toast, Alert, EmptyState, ErrorState, Skeleton, DataTable (search, sort, filter, pagination), PageHeader, SectionHeader.

Every data-driven page must handle: **loading, empty, error (with retry), success.**

## App shell and navigation

Desktop sidebar + top bar; mobile top bar + bottom nav or drawer. Group routes without removing any:

- **Overview**: Home
- **Traffic**: Live traffic, Route analysis, Traffic prediction, Route comparison, Route history
- **Reports**: Pothole, Complaint (label: "Report an Issue"), Event
- **Insights**: Trends, Calendar, Festival impact, 4-week trends
- **Rewards**: Citizen score, Rewards
- **Administration** (admin role only): dashboard, analytics, prediction accuracy, potholes, complaints, users, construction

Keep the existing `RequireAuth` / `requiredRole="admin"` guards. Frontend role checks are UX only; do not treat them as security.

## Page-specific notes

- **Traffic prediction (flagship):** Keep the current flow: Google Directions → `overview_path` → lat/lng points → `POST /path-info/predictTraffic`. Redesign presentation only: route + time inputs, score with label, estimated vs normal time, factor breakdown from the real backend factor data, map with a clear legend. Note: the UI estimate is `base + base × score/100`; this is a UI formula, not the backend score. Don't present it as more than that.
- **Maps:** Three implementations exist (`mapComponent`, `mapDisplay`, `mapRouting`). Do not merge them during the redesign. Restyle the containers, controls, and legends only. Flag consolidation as a future task.
- **Analytics:** Keep all existing analysis. Introduce progressive disclosure (tabs/sections: overview, trends, route details, root causes, recommendations, advanced). Consistent Chart.js theme via one shared config.
- **Prediction accuracy:** Five routes are hardcoded because automated collection only covers five of 27. Keep that behavior; show a clear "insufficient historical data" empty state for other routes rather than a blank chart.
- **Rewards:** The Redeem button is currently UI-only. Preserve that. Do not fake a transaction.
- **Reporting (pothole/complaint/event):** Simple guided forms, mobile-first, real geolocation and upload logic untouched, professional success state after submit.
- **Admin lists:** Replace card grids with DataTable. Keep every existing API action; add confirm dialogs for destructive actions.

## Large files

`mapRouting.jsx` (~115 KB), `adminAnalytics.jsx` (~50 KB), `trafficPrediction.jsx` (~38 KB), and `adminPredictions.jsx` are risky. Only split them when a stage says so, after committing a clean build. Split by responsibility (selector, summary, factor breakdown, map, utils), not into arbitrary tiny files. Do not change logic while moving code.

## Responsive and accessibility

- Verify at 375, 768, 1024, 1280, and 1440+ px: no horizontal overflow, no clipped cards, maps and charts resize.
- Mobile layouts are designed, not shrunk: prediction order is route → time → score → travel time → map → factors.
- Semantic HTML, labeled inputs, visible focus states, keyboard-operable menus/modals/tables, sufficient contrast, `aria-label`s on icon buttons.

## Stages

1. **Audit + design system:** write `UI_AUDIT.md` (routes, components, API calls, threshold duplicates, oversized files, missing endpoints); add tokens, base styles, shared components. No page redesigns.
2. **App shell:** sidebar, top bar, mobile nav, auth screens.
3. **Core traffic UX:** Home, Traffic prediction, Route analysis, Live traffic, Route comparison.
4. **Citizen UX:** Pothole, Complaint, Event, Route history, Calendar, Festival, Rewards.
5. **Admin:** dashboard, analytics, prediction accuracy, potholes, complaints, users, construction.
6. **Polish:** responsive, accessibility, empty/error/loading consistency, leftover inconsistencies.

## End-of-stage summary (required)

Keep it short: **Changed**, **Preserved**, **Needs backend** (elements omitted for lack of data), **Issues found** (never include secret values), **Manual checks for me** (things you couldn't verify without a browser: login, geolocation, upload, map rendering, admin access).

## Out of scope (report, don't fix)

Rotating credentials, moving hardcoded API keys to the backend, the missing ML service, simulated historical data, the 5-vs-27 route collection gap, missing tests and rate limiting.
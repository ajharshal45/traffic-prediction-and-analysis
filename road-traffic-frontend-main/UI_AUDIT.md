# UI_AUDIT.md — Pune Traffic Intelligence Frontend
**Stage 1: Audit + Design System Proposal**
Generated: 2026-09-29 | Based on: `road-traffic-frontend-main/`

---

## Part A: Audit

---

### 1. Route Inventory

All routes from `src/App.jsx`. "In navbar" = linked from the `<nav>` element in `navbar.jsx`.

| Path | Component File | Auth Guard | In Navbar |
|------|---------------|-----------|-----------|
| `/` | `routes/homePage/homePage.jsx` | Public (Layout) | Yes — "Home" |
| `/login` | `routes/login/login.jsx` | Public (Layout) | Yes — when logged out |
| `/register` | `routes/register/register.jsx` | Public (Layout) | Yes — when logged out |
| `/pothole` | `routes/pothole/pothole.jsx` | `RequireAuth` | **No** |
| `/complaint` | `routes/complaint/complaint.jsx` | `RequireAuth` | **No** |
| `/analysis` | `routes/analysis/analysis.jsx` | `RequireAuth` | **No** |
| `/redeem` | `routes/redeem/redeem.jsx` | `RequireAuth` | Yes — "Redeem" |
| `/event` | `routes/event/event.jsx` | `RequireAuth` | **No** |
| `/route-history` | `routes/routeHistory/routeHistory.jsx` | `RequireAuth` | Yes — "Route-History" |
| `/predictive-analysis` | `routes/trafficPrediction/trafficPrediction.jsx` | `RequireAuth` | **No** |
| `/traffic-calendar` | `routes/trafficCalendar/trafficCalendar.jsx` | `RequireAuth` | **No** (linked from `/route-history`) |
| `/festival-analysis` | `routes/linescoredate/lineScoreDate.jsx` | `RequireAuth` | **No** (linked from `/route-history`) |
| `/last-four-week` | `routes/lineweekday/lineWeekDay.jsx` | `RequireAuth` | **No** (linked from `/route-history`) |
| `/traffic-status` | `routes/trafficStatus/trafficStatus.jsx` | `RequireAuth` | **No** (linked from `/`) |
| `/route-comparison` | `routes/routeComparison/routeComparison.jsx` | `RequireAuth` | **No** (linked from `/`) |
| `/admin` | `routes/admin/adminDashboard.jsx` | `RequireAuth(admin)` | Yes — "Admin" (shown to ALL users — UX bug) |
| `/admin/analytics` | `routes/adminAnalytics/adminAnalytics.jsx` | `RequireAuth(admin)` | **No** |
| `/admin/predictions` | `routes/adminPredictions/adminPredictions.jsx` | `RequireAuth(admin)` | **No** |
| `/admin/potholes` | `routes/potholeDisplay/potholeDisplay.jsx` | `RequireAuth(admin)` | **No** |
| `/admin/complaints` | `routes/complaintDisplay/complaintDisplay.jsx` | `RequireAuth(admin)` | **No** |
| `/admin/users` | `routes/userDisplay/userDisplay.jsx` | `RequireAuth(admin)` | **No** |
| `/admin/construction-timeline` | `routes/constructionTimeline/constructionTimeline.jsx` | `RequireAuth(admin)` | **No** |

**Total routes: 22** (3 public, 12 citizen-auth, 7 admin-auth)

**Navbar UX bug:** The "Admin" link is shown to all authenticated users regardless of role. Non-admin users who click it see `window.alert("You are not authorized…")` — a browser dialog. Should be hidden for non-admins entirely. *(Report-only — no fix in this stage.)*

---

### 2. Component Inventory

#### `src/components/`

| File | Size | CSS File | API Endpoints Called | Mixed Responsibilities |
|------|------|----------|---------------------|----------------------|
| `navbar/navbar.jsx` | 1.4 KB | `navbar.css` (1.4 KB) | `POST /auth/logout` | Auth, navigation, logout |
| `calendar/calendar.jsx` | 4.1 KB | `calendar.css` (3.9 KB) | None (receives `data` prop) + calls `fetchFestivals` lib | Rendering, festival fetch, threshold classification (two conflicting sets — see §3) |
| `scoreGauge/scoreGauge.jsx` | 3.7 KB | `scoreGauge.css` (0.7 KB) | None (pure display) | SVG gauge rendering, threshold classification |
| `lineGraph/lineGraph.jsx` | 3.0 KB | `lineGraph.css` (0 KB, empty) | `GET /path-info/getFestivalData` | Data fetch + Chart.js rendering |
| `mapComponent/mapComponent.jsx` | 3.7 KB | `mapComponent.css` (0.2 KB) | None | Geolocation, Leaflet map, user position |
| `mapDisplay/mapDisplay.jsx` | 2.2 KB | `mapDisplay.css` (0.1 KB) | External GoMaps Places API (hardcoded key — see §5) | Map render, external API fetch |
| `mapRouting/gmapRouting.jsx` | **115 KB ⚠️** | `gmapRouting.css` (4.5 KB) | 17 endpoints (see §4) | **Severely mixed:** Map init, autocomplete, 14 parallel data fetches, route scoring, traffic score display, factor breakdown, PDF export, heatmap toggle, marker management. Candidate for splitting in Stage 3+ |
| `card/card.jsx` | 0.4 KB | `card.css` (0 KB, empty) | None | Redeem voucher display (UI-only) |
| `complaintCard/complaintCard.jsx` | 0.6 KB | `complaintCard.css` (1.0 KB) | None (callback prop) | Display only |
| `potholeCard/potholeCard.jsx` | 0.6 KB | `potholeCard.css` (1.1 KB) | None (callback prop) | Display only |
| `pieChart/pieChart.jsx` | 1.1 KB | None | None | Chart.js pie chart, no CSS module |

#### `src/routes/` — Pages

| File | Size | CSS File | API Endpoints Called | Notes |
|------|------|----------|---------------------|-------|
| `homePage/homePage.jsx` | 0.9 KB | `homePage.css` (1.0 KB) | None | 7 `<a href>` links (SPA navigation broken — full reloads) |
| `login/login.jsx` | 1.8 KB | `login.css` | `POST /auth/login` | — |
| `register/register.jsx` | 1.8 KB | `register.css` | `POST /auth/register` | — |
| `pothole/pothole.jsx` | 3.6 KB | `pothole.css` (1.5 KB) | `POST /model/` (multipart) | Geolocation, file upload, ML prediction |
| `complaint/complaint.jsx` | 5.8 KB | `complaint.css` (1.5 KB) | `POST /complaint/` (multipart) | Geolocation, file upload |
| `event/event.jsx` | 6.4 KB | `event.css` | `POST /event/addEvent` | Leaflet-Draw map, polyline capture |
| `analysis/analysis.jsx` | 0.3 KB | `analysis.css` (0.7 KB) | (delegates to gmapRouting) | Thin shell; all logic in gmapRouting |
| `trafficPrediction/trafficPrediction.jsx` | **38 KB ⚠️** | `trafficPrediction.css` (7.7 KB) | `POST /path-info/predictTraffic`, `POST /path-info/suggestions` | Mixed: Google Maps JS SDK init, autocomplete, directions, score display, factor list, smart time suggestions. Candidate for split |
| `routeComparison/routeComparison.jsx` | 4.1 KB | `routeComparison.css` (2.1 KB) | `GET /analytics/trends` (×3 routes) | — |
| `routeHistory/routeHistory.jsx` | 0.5 KB | `routeHistory.css` | None | Just three `<a href>` links — no real content |
| `trafficCalendar/trafficCalendar.jsx` | 2.5 KB | None | `GET /path-info/getCalendarData` | Selector + delegates to `calendar` component |
| `linescoredate/lineScoreDate.jsx` | 3.9 KB | `lineScoreDate.css` | `fetchFestivals` lib (external API) | Delegates to lineGraph component |
| `lineweekday/lineWeekDay.jsx` | 5.3 KB | None | `GET /path-info/getLastFourWeek` | All inline — no CSS module, inline styles |
| `trafficStatus/trafficStatus.jsx` | 5.6 KB | `trafficStatus.css` (2.6 KB) | `POST /traffic-status/` | Leaflet map click + geolocation |
| `admin/adminDashboard.jsx` | 4.0 KB | `adminDashboard.css` (3.2 KB) | `GET /complaint/getComplaintData`, `GET /model/getPotholeData`, `GET /construction/getAllConstructionProjects`, `GET /analytics/trends` | 4 parallel stats fetches |
| `adminAnalytics/adminAnalytics.jsx` | **50 KB ⚠️** | `adminAnalytics.css` (24 KB) | 6 analytics endpoints (see §4) | Mixed: tab state, 6 chart types, drill-down, recommendations, 3-tab layout. CSS file is also oversized |
| `adminPredictions/adminPredictions.jsx` | 14.8 KB | `adminPredictions.css` (8.5 KB) | 3 prediction-log endpoints | Hardcoded 5-route list |
| `potholeDisplay/potholeDisplay.jsx` | 3.7 KB | `potholeDisplay.css` | `GET /model/getPotholeData`, `PUT /model/:id/resolve`, Nominatim reverse-geocode (per item — rate-limit risk) | — |
| `complaintDisplay/complaintDisplay.jsx` | 3.9 KB | `complaintDisplay.css` (0.5 KB) | `GET /complaint/getComplaintData`, `PUT /complaint/:id/resolve`, Nominatim reverse-geocode (per item) | — |
| `userDisplay/userDisplay.jsx` | 2.2 KB | `userDisplay.css` (1.2 KB) | `GET /user/`, `PUT /user/:id/make-admin` | — |
| `constructionTimeline/constructionTimeline.jsx` | 4.7 KB | `constructionTimeline.css` (2.5 KB) | `GET /construction/getAllConstructionProjects` | — |
| `redeem/redeem.jsx` | 1.9 KB | `redeem.css` | None | UI-only; no backend transaction. `citizen_score` from localStorage |

**Files over 20 KB (⚠️):**
- `gmapRouting.jsx` — 115 KB, 2976 lines. At least 7 distinct responsibilities.
- `adminAnalytics.jsx` — 50 KB, 1224 lines. At least 4 distinct responsibilities.
- `adminAnalytics.css` — 24 KB. Monolithic CSS for a single page.
- `trafficPrediction.jsx` — 38 KB, 758 lines. At least 4 distinct responsibilities.

---

### 3. Traffic Score Thresholds

**⚠️ Critical finding: 6 different threshold sets exist across the codebase, including a two-set conflict within the same file (calendar).**

#### Canonical backend bands
**Source: `road-traffic-backend-main/controllers/analytics.controller.js` lines 622–628**

```
≤ 15  →  "very low"
≤ 35  →  "low"
≤ 60  →  "medium"
≤ 85  →  "high"
> 85  →  "very high"
```

This is the `getTrafficLevel()` function used by the analytics API when it sends `level` fields in trend/timeslot/breakdown responses.

#### Secondary backend bands (suggestions endpoint)
**Source: `road-traffic-backend-main/controllers/predictTraffic.controller.js` line 328**

```
≤ 15  →  "very-low"
≤ 29  →  "low"
≤ 59  →  "medium"
≤ 79  →  "high"
> 79  →  "very-high"
```

**⚠️ Backend conflict:** The suggestions endpoint uses a different set from `analytics.controller.js`. These are inconsistent within the backend itself. The canonical set from `analytics.controller.js` (≤15/≤35/≤60/≤85) should be adopted as the single source of truth. *(This is flagged as an open question for your decision — see Part B, Open Questions.)*

#### Frontend threshold occurrences

| File | Lines | Set Used | What it Controls |
|------|-------|----------|-----------------|
| `calendar.jsx` — **tile colors** | 46–48 | `<20` faint-red / `<40` medium-red / `≥40` dark-red | Calendar tile background color |
| `calendar.jsx` — **tooltip labels** | 77–80 | `<20` Low / `<60` Medium / `≥60` High | Hover tooltip text on same tile |
| `scoreGauge.jsx` | 8–13 | `≥80` VERY HIGH / `≥60` HIGH / `≥30` MEDIUM / `≥16` LOW / else VERY LOW | Gauge level text + needle color |
| `scoreGauge.jsx` — arc zones | 31–36 | Tick marks at 0, 15, 29, 59, 79, 100 | SVG arc segment boundaries |
| `trafficPrediction.jsx` — text color | 497–505 | `≤15` green / `≤29` lightgreen / `≤59` orange / `≤79` red / else darkred | Inline color of prediction message |
| `trafficPrediction.jsx` — label text | 518–522 | `≤15` VERY LOW / 16–29 LOW / 30–59 MEDIUM / 60–79 HIGH / `≥80` VERY HIGH | Text label of prediction result |
| `gmapRouting.jsx` — level string | 1825–1828 | `≥80` "very hard" / `≥60` "hard" / `≥30` "medium" / `≥15` "low" / else "very low" | Internal label used for PDF export |
| `gmapRouting.jsx` — display label | 2625–2628 | `≥80` Very High / `≥60` High / `≥30` Medium / `≥16` Low | Score result text on screen |
| `gmapRouting.jsx` — text color | 2814–2828 | `≤15` / `≤29` / `≤59` / `≤79` / else | Inline message color |
| `routeComparison.jsx` | 11–16 | `≥80` VERY HIGH / `≥60` HIGH / `≥30` MEDIUM / `≥16` LOW / else VERY LOW | Route card badge text + color |
| `adminAnalytics.jsx` — chart points | 312–315 | `≥70` red / `≥50` yellow / else green | Chart.js point colors (**3-band, different thresholds**) |
| `adminAnalytics.jsx` — chart bars | 407–410 | `≥70` red / `≥50` yellow / else green | Route detail bar chart colors |
| `adminAnalytics.jsx` — `getLevelColor()` | 383–389 | String-based: "low"/"very low" / "moderate"/"medium" / "high" / "severe"/"very high" | Root-cause breakdown color mapping (relies on backend string labels) |

**Calendar known bug (CLAUDE.md §Traffic score semantics):**
In `calendar.jsx`, tile color uses `<20 / <40 / ≥40` but the tooltip label uses `<20 / <60 / ≥60`. A tile with score 45 is `dark-red` (highest severity) but the tooltip says "Medium". This is internally contradictory and will be fixed in Part C.

---

### 4. API Surface

#### All endpoints the frontend calls

| Method | Endpoint | Called From |
|--------|---------|-------------|
| `POST` | `/auth/login` | `login.jsx` |
| `POST` | `/auth/register` | `register.jsx` |
| `POST` | `/auth/logout` | `navbar.jsx` |
| `GET` | `/user/` | `userDisplay.jsx` |
| `PUT` | `/user/:id/make-admin` | `userDisplay.jsx` |
| `POST` | `/model/` *(multipart)* | `pothole.jsx` |
| `GET` | `/model/getPotholeData` | `potholeDisplay.jsx`, `adminDashboard.jsx`, `gmapRouting.jsx` |
| `PUT` | `/model/:id/resolve` | `potholeDisplay.jsx` |
| `POST` | `/complaint/` *(multipart)* | `complaint.jsx` |
| `GET` | `/complaint/getComplaintData` | `complaintDisplay.jsx`, `adminDashboard.jsx`, `gmapRouting.jsx` |
| `PUT` | `/complaint/:id/resolve` | `complaintDisplay.jsx` |
| `GET` | `/event/getEventData` | `gmapRouting.jsx` |
| `POST` | `/event/addEvent` | `event.jsx` |
| `GET` | `/construction/getAllConstructionProjects` | `constructionTimeline.jsx`, `adminDashboard.jsx`, `gmapRouting.jsx` |
| `GET` | `/diversion/getAllDiversions` | `gmapRouting.jsx` |
| `GET` | `/banquethall/getAllBanquetHallsByTime` | `gmapRouting.jsx` |
| `GET` | `/garden/get` | `gmapRouting.jsx` |
| `GET` | `/hospital/getAllHospitals` | `gmapRouting.jsx` |
| `GET` | `/hotel/get` | `gmapRouting.jsx` |
| `GET` | `/mall/get` | `gmapRouting.jsx` |
| `GET` | `/school/getAllSchoolsByTime` | `gmapRouting.jsx` |
| `GET` | `/parkingbuilding/getAllParkingBuildings` | `gmapRouting.jsx` |
| `POST` | `/nearby/hotspots` | `gmapRouting.jsx` |
| `POST` | `/nearby/schools` | `gmapRouting.jsx` |
| `GET` | `/traffic-status/getTrafficStatus` | `gmapRouting.jsx` |
| `POST` | `/traffic-status/` | `trafficStatus.jsx` |
| `POST` | `/path-info/` *(save route)* | `gmapRouting.jsx` |
| `POST` | `/path-info/predictTraffic` | `trafficPrediction.jsx` |
| `POST` | `/path-info/suggestions` | `trafficPrediction.jsx` |
| `GET` | `/path-info/getCalendarData` | `trafficCalendar.jsx` |
| `GET` | `/path-info/getLastFourWeek` | `lineWeekDay.jsx` |
| `GET` | `/path-info/getFestivalData` | `lineGraph.jsx` |
| `GET` | `/analytics/routes` | `adminAnalytics.jsx` |
| `GET` | `/analytics/trends` | `adminAnalytics.jsx`, `routeComparison.jsx`, `adminDashboard.jsx` |
| `GET` | `/analytics/timeslots` | `adminAnalytics.jsx` |
| `GET` | `/analytics/breakdown` | `adminAnalytics.jsx` |
| `GET` | `/analytics/recommendations` | `adminAnalytics.jsx` |
| `GET` | `/analytics/insights` | `adminAnalytics.jsx` |
| `GET` | `/prediction-logs/accuracy` | `adminPredictions.jsx` |
| `GET` | `/prediction-logs/accuracy/trend` | `adminPredictions.jsx` |
| `GET` | `/prediction-logs/accuracy/:route` | `adminPredictions.jsx` |

**Total: 40 distinct endpoint calls across the frontend.**

External third-party APIs called directly from frontend (not via backend):
- `calendarific.com/api/v2/holidays` — `fetchFestivals.js` (hardcoded API key)
- `nominatim.openstreetmap.org/reverse` — `potholeDisplay.jsx`, `complaintDisplay.jsx` (unbounded, per-item calls)
- `maps.gomaps.pro/maps/api/place/nearbysearch` — `mapDisplay.jsx` (hardcoded API key, currently unreferenced in any page route)

#### Needs backend — UI elements with no backing endpoint

The following elements from the redesign plan **have no existing endpoint**. They have been omitted from the redesign scope pending your decision.

| UI Element | Status | What's Missing |
|-----------|--------|---------------|
| **Home page live city-wide congestion summary** | ❌ No endpoint | No endpoint returns a city-wide aggregate score or per-route real-time status snapshot. `/analytics/trends` returns historical (past N days), not current. |
| **Dashboard KPI: active incidents count** | ❌ No endpoint | No single endpoint counts active incidents (would need to combine constructions, diversions, reported traffic statuses). |
| **Dashboard KPI: prediction accuracy on home** | ❌ No endpoint | `/prediction-logs/accuracy` exists but is admin-only. No public summary endpoint. |
| **Notifications / alert feed** | ❌ No endpoint | No notification, websocket, or SSE endpoint exists. |
| **"Popular routes with trends" for citizens** | ⚠️ Partial | `/analytics/trends` exists but requires selecting a specific route and date range. No endpoint returns a multi-route overview in a single call. |
| **Citizen score history / leaderboard** | ❌ No endpoint | `citizen_score` is only on the user object (from localStorage). No history or leaderboard endpoint. |
| **Redeem transaction** | ❌ No endpoint | Redeem button is UI-only per CLAUDE.md. No transaction endpoint. |

---

### 5. Security Findings (report only — values not printed)

| File | Line | Finding |
|------|------|---------|
| `src/lib/fetchFestivals.js` | 4 | Hardcoded **Calendarific API key** in frontend source. Visible to any user who inspects the bundle. |
| `src/components/mapDisplay/mapDisplay.jsx` | 24 | Hardcoded **GoMaps Places API key** in frontend source. Note: `mapDisplay.jsx` is not currently used by any route page in `App.jsx` — it appears to be dead code. |
| `src/.env` | 9 | `VITE_GOOGLE_MAPS_API_KEY` is VITE_-prefixed and therefore **compiled into the public bundle**. This is the same Google Maps key used by the backend server (the backend `.env` also has `GOOGLE_MAPS_API_KEY`). Using the same key for both client and server removes any server-side rate-limiting protection. *(Out of scope per CLAUDE.md — report only.)* |
| `src/.env` | 11 | `VITE_API_URL` is VITE_-prefixed and public. This is acceptable (it's just the API base URL), but noted for completeness. |

Other `.env` values (`MONGODB_URI`, `JWT_SECRET_KEY`, `CLOUDINARY_*`, `OPENWEATHER_API_KEY`) do **not** have the `VITE_` prefix and are **not** exposed to the frontend bundle. *(Out of scope — report only.)*

---

### 6. Existing Styling

#### Organization
- **Per-component CSS files** co-located with each component. No CSS Modules (class name collisions possible).
- **One global reset:** `src/index.css` — 17 lines (box-sizing reset, `a` color inherit, body font + overflow).
- **No shared variables file.** All colors, sizes, and spacing are hard-coded in each CSS file independently.
- **Sass dependency is installed** (`package.json` has `"sass": "^1.79.4"`) but **zero `.scss` files exist** — it is unused.
- **Layout CSS:** `routes/layout/layout.css` sets `height: 100vh; max-width: 1366px` — causes clipping on smaller screens. Content height is `calc(100vh - 100px)` (navbar height), which breaks when content overflows.

#### Colors currently in use (manually surveyed)
| Color | Value | Usage |
|-------|-------|-------|
| Primary amber | `#fabc3c`, `#fece51`, `#ffdc73` | Buttons, navbar right bg, logout, register, hover |
| Background light | `#f9f9f9`, `#fcf5f3`, `#f0f8ff` | Page bg, navbar right, calendar bg |
| Border / neutral | `#ddd`, `#ccc`, `#e5e7eb` | Cards, calendar, inputs |
| Text dark | `#2c3e50`, `#333`, `#444` | Headings, body |
| Traffic: green | `#22c55e`, `#86efac`, `lightgreen`, `#e8f5e9` | Low/very-low states |
| Traffic: amber | `#f59e0b` | Medium state |
| Traffic: red | `#ef4444`, `#E57373`, `#FFCDD2`, `red`, `#C62828` | High/very-high, calendar tiles |
| Traffic: severe | `#991b1b`, `#dc2626`, `darkred` | Very-high state |
| Accent blue | `#51b8e4`, `#007bff` | Calendar nav buttons, lineWeekDay button |
| Success green | `#22c55e`, `#3dcb3d` | Toast, resolved actions |
| Construction | `#f59e0b` (active), `#22c55e` (completed), `#9ca3af` (paused) | Timeline legend |

#### Duplication patterns
- **Button styles:** At least 4 independent button definitions: `homePage.css (.btn)`, `navbar.css (.logout/.register)`, `adminDashboard.css (.btn)`, `lineWeekDay.jsx` (inline), `trafficStatus.css (.submit-button)`.
- **Loading state:** Three independent patterns — plain text ("Loading..."), spinner div (adminDashboard), `<p>Loading...</p>` (lineGraph, constructionTimeline, routeComparison) — no shared skeleton or spinner component.
- **Error state:** Inline `<span>` with no styling (login/register), `console.error` only (most pages), no shared error component.
- **Search bar:** Two independent `.search-bar` definitions (potholeDisplay, userDisplay) with different styles.
- **Form group pattern:** `pothole.css` and `complaint.css` have nearly identical `.form-group`, `.location-input`, `.submit-btn` patterns.

#### Typography
- Font family: `"Lato", sans-serif` (set on `body` in `index.css`). **Not loaded via Google Fonts or a font file** — relies on system Lato if installed, falls back to `sans-serif`.
- No type scale defined. Font sizes scattered across files: 14px, 16px, 18px, 20px, 1rem, 1.2rem, 1.8rem.
- No tabular numerals applied anywhere.

---

### 7. Maps and Charts

#### Three map implementations

| Implementation | File | Library | Where Used | Purpose |
|---------------|------|---------|-----------|---------|
| **mapComponent** | `components/mapComponent/mapComponent.jsx` | Leaflet (react-leaflet) | `homePage.jsx` | Simple position marker; shows user GPS location or Pune centre |
| **mapDisplay** | `components/mapDisplay/mapDisplay.jsx` | Leaflet (react-leaflet) | **Nowhere** (not imported by any route) | Nearby places search via GoMaps API — dead code |
| **mapRouting (gmapRouting)** | `components/mapRouting/gmapRouting.jsx` | Google Maps JavaScript API (loaded at runtime via `<script>`) | `analysis.jsx` | Full routing, traffic layers, heatmap, 14 overlay data layers, directions renderer, PDF export |
| *(inline)* | `trafficPrediction.jsx` | Google Maps JavaScript API (same runtime script) | `trafficPrediction.jsx` | Route planning with directions + prediction score overlay |
| *(inline)* | `trafficStatus.jsx` | Leaflet (react-leaflet) | `trafficStatus.jsx` | Click-to-place marker for reporting location |
| *(inline)* | `event.jsx` | Leaflet + Leaflet-Draw | `event.jsx` | Draw polyline for event route |

**Key observations:**
- `mapComponent` and `gmapRouting`/`trafficPrediction` load Google Maps script independently. If both mount on the same page, the script-loading logic uses `setInterval` polling to avoid double-load — fragile.
- `mapDisplay.jsx` is dead code (not imported anywhere in App.jsx or any route) but still contains a hardcoded API key.
- **CLAUDE.md instruction:** Do not merge the three implementations during redesign. Restyle containers/controls/legends only. Flag consolidation for post-redesign.

#### Chart.js usage

| File | Charts Used | Registration | Theme |
|------|------------|-------------|-------|
| `adminAnalytics.jsx` | Line, Bar, Doughnut | Registers all 8 modules globally | Per-file colors (amber `#fabc3c`, traffic colors inline) |
| `adminPredictions.jsx` | Line, Bar | Registers 7 modules globally | Per-file colors |
| `lineGraph.jsx` | Line | Registers 7 modules globally | Hardcoded teal `rgba(75, 192, 192, ...)` |
| `lineWeekDay.jsx` | Line (inline, no separate component) | None (relies on global registration) | Same teal |

**Problems:**
- ChartJS modules registered multiple times across files (not idempotent by default, but Chart.js handles duplicate calls gracefully).
- No shared Chart.js theme/defaults — colors, grid lines, font sizes, tooltip styles are all defined per-chart.
- `lineGraph.css` and `lineWeekDay.jsx` have no CSS file — all layout via inline styles.
- A shared `chartTheme.js` config object (colors, font, grid, tooltip style) would eliminate all duplication and is straightforward to add.

---

## Part B: Proposal

---

### Navigation Grouping

All 22 routes mapped to the six navigation groups from CLAUDE.md. No route is dropped.

| Route Path | Component | Nav Group | Proposed Label |
|-----------|-----------|-----------|---------------|
| `/` | HomePage | **Overview** | Home |
| `/login` | Login | *(auth screen, not in nav)* | Sign In |
| `/register` | Register | *(auth screen, not in nav)* | Create Account |
| `/traffic-status` | TrafficStatus | **Traffic** | Live Traffic |
| `/analysis` | Analysis (gmapRouting) | **Traffic** | Route Analysis |
| `/predictive-analysis` | TrafficPrediction | **Traffic** | Traffic Prediction |
| `/route-comparison` | RouteComparison | **Traffic** | Route Comparison |
| `/route-history` | RouteHistory | **Traffic** | Route History *(becomes a nav group entry, not a dead-end page)* |
| `/pothole` | Pothole | **Reports** | Report Pothole |
| `/complaint` | Complaint | **Reports** | Report an Issue |
| `/event` | Event | **Reports** | Register Event |
| `/traffic-calendar` | CalendarApp | **Insights** | Traffic Calendar |
| `/festival-analysis` | LineScoreDate | **Insights** | Festival Impact |
| `/last-four-week` | LineWeekDay | **Insights** | 4-Week Trends |
| `/redeem` | Redeem | **Rewards** | Rewards |
| `/admin` | AdminDashboard | **Administration** | Dashboard |
| `/admin/analytics` | AdminAnalytics | **Administration** | Traffic Analytics |
| `/admin/predictions` | AdminPredictions | **Administration** | Prediction Accuracy |
| `/admin/potholes` | PotholeDisplay | **Administration** | Potholes |
| `/admin/complaints` | ComplaintDisplay | **Administration** | Complaints |
| `/admin/users` | UserDisplay | **Administration** | Users |
| `/admin/construction-timeline` | ConstructionTimeline | **Administration** | Construction Timeline |

**Note on `/route-history`:** Currently a dead-end page showing only three `<a href>` links to sub-pages. In Stage 2 (app shell), this will become a nav group ("Insights") with its three children accessible directly. The `/route-history` route will be kept per CLAUDE.md rule 1 (preserve all paths) but its content will be redesigned as a proper landing/index for Insights.

---

### Design Tokens

**Rationale:**
- **Palette:** Light neutral surfaces (slate family) with a single restrained blue accent (`#2563eb`). Traffic colors use semantic meaning only: green→amber→orange→red→deep-red. No amber for UI chrome (removes existing `#fabc3c` branding).
- **Font:** `Inter` with `system-ui` fallback. Chosen for professional readability, tabular numeral support, and zero dependency (add via Google Fonts in `index.html`). Falls back gracefully on systems without Inter.
- **All values live in `src/styles/tokens.css`** (a single `:root {}` block). Component CSS may only reference `var(--token-name)` — no arbitrary hex values.

```css
/* src/styles/tokens.css */
:root {
  /* ─── Brand / Primary ──────────────────── */
  --color-primary:        #2563eb;   /* Blue 600 — buttons, links, active states */
  --color-primary-hover:  #1d4ed8;   /* Blue 700 */
  --color-primary-subtle: #eff6ff;   /* Blue 50  — selected row bg, info tint */

  /* ─── Backgrounds & Surfaces ───────────── */
  --color-bg:             #f8fafc;   /* Slate 50  — page background */
  --color-surface:        #ffffff;   /* White     — cards, panels */
  --color-surface-raised: #f1f5f9;   /* Slate 100 — sidebar, table stripe */

  /* ─── Borders ───────────────────────────── */
  --color-border:         #e2e8f0;   /* Slate 200 — default border */
  --color-border-strong:  #cbd5e1;   /* Slate 300 — inputs, dividers */

  /* ─── Text ──────────────────────────────── */
  --color-text-primary:   #0f172a;   /* Slate 900 — headings, body */
  --color-text-secondary: #475569;   /* Slate 600 — labels, metadata */
  --color-text-muted:     #94a3b8;   /* Slate 400 — placeholders, captions */
  --color-text-inverse:   #ffffff;   /* White     — on dark/colored bg */

  /* ─── Semantic Status ───────────────────── */
  --color-success:        #16a34a;   /* Green 600 */
  --color-success-subtle: #f0fdf4;   /* Green 50  */
  --color-warning:        #d97706;   /* Amber 600 */
  --color-warning-subtle: #fffbeb;   /* Amber 50  */
  --color-danger:         #dc2626;   /* Red 600   */
  --color-danger-subtle:  #fef2f2;   /* Red 50    */
  --color-info:           #0284c7;   /* Sky 600   */
  --color-info-subtle:    #f0f9ff;   /* Sky 50    */

  /* ─── Traffic Scale ─────────────────────── */
  /* Canonical bands: ≤15 / ≤35 / ≤60 / ≤85 / >85  */
  /* (from analytics.controller.js getTrafficLevel) */
  --traffic-very-low:         #16a34a;   /* Green 600  */
  --traffic-very-low-bg:      #f0fdf4;
  --traffic-low:              #65a30d;   /* Lime 600   */
  --traffic-low-bg:           #f7fee7;
  --traffic-medium:           #d97706;   /* Amber 600  */
  --traffic-medium-bg:        #fffbeb;
  --traffic-high:             #dc2626;   /* Red 600    */
  --traffic-high-bg:          #fef2f2;
  --traffic-very-high:        #7f1d1d;   /* Red 900    */
  --traffic-very-high-bg:     #fff1f2;

  /* ─── Typography ────────────────────────── */
  --font-family:        'Inter', system-ui, -apple-system, sans-serif;
  --font-size-xs:       0.75rem;    /* 12px — captions */
  --font-size-sm:       0.875rem;   /* 14px — secondary, table cells */
  --font-size-base:     1rem;       /* 16px — body */
  --font-size-md:       1.125rem;   /* 18px — card titles */
  --font-size-lg:       1.25rem;    /* 20px — section headers */
  --font-size-xl:       1.5rem;     /* 24px — page titles */
  --font-size-2xl:      2rem;       /* 32px — stat numbers */
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold:   700;
  --font-tabular:       'Inter', system-ui; /* use with font-variant-numeric: tabular-nums */
  --line-height-tight:  1.2;
  --line-height-normal: 1.5;

  /* ─── Spacing Scale ─────────────────────── */
  --space-1:  4px;
  --space-2:  8px;
  --space-3:  12px;
  --space-4:  16px;
  --space-6:  24px;
  --space-8:  32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  /* ─── Border Radius ─────────────────────── */
  --radius-sm:   4px;
  --radius-md:   8px;
  --radius-lg:   12px;
  --radius-xl:   16px;
  --radius-full: 9999px;  /* pills, badges */

  /* ─── Shadows ────────────────────────────── */
  --shadow-xs: 0 1px 2px rgba(15, 23, 42, 0.06);
  --shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-md: 0 4px 6px rgba(15, 23, 42, 0.07), 0 2px 4px rgba(15, 23, 42, 0.05);

  /* ─── Z-Index Layers ─────────────────────── */
  --z-base:    1;
  --z-dropdown: 100;
  --z-sticky:  200;
  --z-overlay: 300;
  --z-modal:   400;
  --z-toast:   500;

  /* ─── Breakpoints (for reference in JS/media queries) ── */
  /* 375px mobile / 768px tablet / 1024px laptop / 1280px desktop / 1440px+ wide */

  /* ─── Navigation ─────────────────────────── */
  --nav-width-sidebar: 240px;
  --nav-height-topbar: 56px;
}
```

---

### Shared Component List

Build once, reuse everywhere. Per CLAUDE.md instruction, extend existing before creating new.

| Component | Existing? | Action | New File |
|-----------|----------|--------|---------|
| `Button` | Scattered per-file `.btn` CSS | New (replaces all inline button styles) | `src/components/shared/Button/Button.jsx` |
| `IconButton` | No | New | `src/components/shared/IconButton/IconButton.jsx` |
| `Input` | Scattered per-file | New | `src/components/shared/Input/Input.jsx` |
| `Select` | Uses `react-select` throughout | Wrap `react-select` with tokens applied | `src/components/shared/Select/Select.jsx` |
| `SearchInput` | `userDisplay.jsx`, `potholeDisplay.jsx` (duplicated) | New (extends Input) | `src/components/shared/SearchInput/SearchInput.jsx` |
| `Card` | `card/card.jsx` (empty CSS, only used for Redeem vouchers) | Extend existing — add proper card shell variant | `src/components/shared/Card/Card.jsx` |
| `StatCard` | `adminDashboard.jsx` (inline) | New — used by admin dashboard + future home | `src/components/shared/StatCard/StatCard.jsx` |
| `Badge` | No | New | `src/components/shared/Badge/Badge.jsx` |
| `TrafficBadge` | `routeComparison.jsx` inline | New — wraps traffic-status utility | `src/components/shared/TrafficBadge/TrafficBadge.jsx` |
| `StatusBadge` | `constructionTimeline.jsx` inline | New | `src/components/shared/StatusBadge/StatusBadge.jsx` |
| `Tabs` | `adminAnalytics.jsx` (custom inline) | New — shared; reuse in adminAnalytics Stage 5 | `src/components/shared/Tabs/Tabs.jsx` |
| `Modal` | No | New | `src/components/shared/Modal/Modal.jsx` |
| `ConfirmDialog` | Uses `window.confirm()` (potholeDisplay, userDisplay) | New — replaces browser confirm | `src/components/shared/ConfirmDialog/ConfirmDialog.jsx` |
| `Toast` | Inline div in potholeDisplay/complaintDisplay | New — global context-based | `src/context/ToastContext.jsx` + `src/components/shared/Toast/Toast.jsx` |
| `Alert` | `<span>` inline on login/register | New | `src/components/shared/Alert/Alert.jsx` |
| `EmptyState` | No (plain `<p>No data</p>`) | New | `src/components/shared/EmptyState/EmptyState.jsx` |
| `ErrorState` | No | New | `src/components/shared/ErrorState/ErrorState.jsx` |
| `Skeleton` | No | New | `src/components/shared/Skeleton/Skeleton.jsx` |
| `DataTable` | No (card grids used everywhere) | New — for admin lists | `src/components/shared/DataTable/DataTable.jsx` |
| `PageHeader` | No | New | `src/components/shared/PageHeader/PageHeader.jsx` |
| `SectionHeader` | No | New | `src/components/shared/SectionHeader/SectionHeader.jsx` |

**Traffic-status utility (special — not a component):**
```
src/lib/trafficStatus.js
```
Single function: `getTrafficStatus(score)` → `{ label, color, bgColor, ariaText }`.
Uses the canonical bands from analytics.controller.js (≤15/≤35/≤60/≤85). Replaces all 6 inline threshold sets.

---

### File Structure

```
src/
├── styles/
│   ├── tokens.css          ← NEW: all design tokens (:root variables)
│   └── base.css            ← NEW: reset + Inter font-face + global type defaults
│
├── lib/
│   ├── apiRequest.js       ← unchanged
│   ├── fetchFestivals.js   ← unchanged (key issue is out-of-scope)
│   ├── metroData.jsx       ← unchanged
│   └── trafficStatus.js    ← NEW: single traffic-status utility
│
├── context/
│   ├── authContext.jsx     ← unchanged
│   └── ToastContext.jsx    ← NEW: global toast state
│
├── components/
│   ├── shared/             ← NEW directory
│   │   ├── Button/         ← Button.jsx + Button.css
│   │   ├── IconButton/
│   │   ├── Input/
│   │   ├── Select/
│   │   ├── SearchInput/
│   │   ├── Card/
│   │   ├── StatCard/
│   │   ├── Badge/
│   │   ├── TrafficBadge/
│   │   ├── StatusBadge/
│   │   ├── Tabs/
│   │   ├── Modal/
│   │   ├── ConfirmDialog/
│   │   ├── Toast/
│   │   ├── Alert/
│   │   ├── EmptyState/
│   │   ├── ErrorState/
│   │   ├── Skeleton/
│   │   ├── DataTable/
│   │   ├── PageHeader/
│   │   └── SectionHeader/
│   │
│   ├── navbar/             ← unchanged in Stage 1; redesigned in Stage 2
│   ├── calendar/           ← calendar.jsx threshold bug fixed in Stage 1 Part C
│   ├── scoreGauge/         ← unchanged in Stage 1
│   ├── lineGraph/          ← unchanged in Stage 1
│   ├── mapComponent/       ← unchanged in Stage 1
│   ├── mapDisplay/         ← unchanged (dead code, flagged)
│   └── mapRouting/         ← unchanged in Stage 1 (split planned Stage 3)
│
├── routes/                 ← all unchanged in Stage 1
│   └── ...
│
└── main.jsx               ← import tokens.css and base.css once here
```

---

### Migration Order (Stages 2–5)

#### Stage 2: App Shell
1. `layout.jsx` + `layout.css` — remove 100vh trap, add sidebar shell structure
2. `navbar.jsx` + `navbar.css` — full redesign to grouped nav with tokens
3. Auth screens: `login.jsx`, `register.jsx` — split-panel layout, token-based forms

**Stage 2 specific implementation notes:**
- **Replace every `<a href="…">` with React Router `<Link to="…">`** across: `navbar.jsx`, `homePage.jsx`, `routeHistory.jsx`, `routeComparison.jsx` (line 116), `adminDashboard.jsx`. These cause full-page reloads and break SPA behaviour. Audit with: grep for `href="` in `src/` before closing the stage.
- **Fix `height: 100vh` layout trap in `layout.css`**: The current `height: 100vh; overflow: hidden` on the page wrapper clips content on small screens. Replace with `min-height: 100vh` on the outer shell; let the content area scroll naturally. The `max-width: 1366px` centring is acceptable — keep it but move it to the inner content container, not the root element.

**Risk:** Low. These wrap all pages. Test that `RequireAuth` guard still works after layout refactor.

#### Stage 3: Core Traffic UX
Order: `homePage` → `routeComparison` → `trafficStatus` → `trafficPrediction` → `analysis/gmapRouting`

**Risk — trafficPrediction.jsx (38 KB):** Split into `PredictionForm`, `PredictionResult`, `FactorBreakdown`, `SmartSuggestions`, `PredictionMap`. Do not change any API call or scoring logic. Commit clean build before splitting.

**Risk — gmapRouting.jsx (115 KB):** Highest-risk file. Split into at minimum: `RoutingMap` (Google Maps init + markers), `RoutingControls` (inputs), `RoutingScore` (score + gauge), `RoutingFactors` (factor lists), `RoutingDataFetcher` (14 API calls). Split only after a passing build of Stage 3 without gmapRouting changes.

#### Stage 4: Citizen UX
Order: `pothole` → `complaint` → `event` → `routeHistory/insights` → `trafficCalendar` → `lineScoreDate` → `lineWeekDay` → `redeem`

**Risk:** Low to medium. Forms are straightforward. Calendar fix is already done in Stage 1.

#### Stage 5: Admin
Order: `adminDashboard` → `userDisplay` → `potholeDisplay` → `complaintDisplay` → `constructionTimeline` → `adminPredictions` → `adminAnalytics`

**Risk — adminAnalytics.jsx (50 KB):** Split into `AnalyticsTabs`, `TrendsTab`, `RouteDetailsTab`, `InsightsTab`, and extract chart configs to `chartConfig.js`. The CSS file (24 KB) should also be split. Do this after committing a clean build of the data-table admin list screens.

**Risk — adminPredictions.jsx:** Hardcoded 5-route list — keep as-is per CLAUDE.md. Add clear "insufficient historical data" empty state for any route returning null.

**Stage 5 specific implementation note — Nominatim rate-limit fix:**
`potholeDisplay.jsx` and `complaintDisplay.jsx` call Nominatim reverse-geocode once per item on page load via `Promise.all`, which fires all requests simultaneously. OSM Nominatim's policy allows ~1 req/sec. Fix by:
1. Resolving addresses lazily (on hover or on card expand) rather than on mount, OR
2. Batching with a 1-second delay between calls using a sequential queue instead of `Promise.all`.
Do not change the Nominatim endpoint or add a paid proxy — that is out of scope. The fix is load-time behaviour only.

---

### Open Questions for Your Decision

1. **Threshold conflict — which set is canonical?**
   The backend has **two different sets**:
   - `analytics.controller.js` (≤15/≤35/≤60/≤85) — used by trends, timeslots, breakdown endpoints
   - `predictTraffic.controller.js` suggestion levels (≤15/≤29/≤59/≤79) — used by the suggestions endpoint and mirrored in most of the frontend

   I propose adopting **analytics.controller.js** (≤15/≤35/≤60/≤85) as the single canonical set because it is the one the backend's data-access layer uses when labelling stored records. **Please confirm or choose the other set before I write the utility.**

2. **Sidebar vs. top nav?**
   CLAUDE.md says "Desktop sidebar + top bar". Confirming: the sidebar is for the 5 citizen nav groups + Administration link; the top bar has brand, search, and user profile. Is this correct, or do you want a horizontal top-only nav?

3. **Administration group visibility:**
   Currently "Admin" is shown to all logged-in users. For Stage 2, should the Administration sidebar section be **hidden entirely** for non-admin users (recommended), or shown but disabled?

4. **`/route-history` path:**
   Currently a near-empty page. After Stage 2, `/traffic-calendar`, `/festival-analysis`, and `/last-four-week` will be directly in the Insights nav. Should `/route-history` be repurposed (e.g. show a brief description of each Insights tool), or silently redirect to `/traffic-calendar`? The path must be preserved.

5. **Calendarific API key exposure:**
   `fetchFestivals.js` has a hardcoded third-party API key. This is marked out-of-scope in CLAUDE.md. Should I add a comment indicating it should be proxied through the backend in a future phase, or leave the file completely untouched?

6. **`mapDisplay.jsx` dead code:**
   This file is not used by any route and contains a hardcoded API key. Should it be deleted in Stage 1, or preserved as dead code? Deleting it would remove the hardcoded key from the bundle.

7. **Inter font loading:**
   Should Inter be loaded via a `<link>` in `index.html` (Google Fonts CDN, requires internet) or via a local font file (no external dependency)? Default recommendation is Google Fonts CDN since the app already depends on internet for maps and API calls.

---

*End of UI_AUDIT.md — Stage 1 Part A (Audit) and Part B (Proposal). Awaiting your approval before beginning Part C (Implementation).*

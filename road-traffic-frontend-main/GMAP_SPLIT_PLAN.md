# GMAP_SPLIT_PLAN.md: Architecture Analysis & Refactoring Plan for `gmapRouting.jsx`

This document details the structure of `src/components/mapRouting/gmapRouting.jsx` (2937 lines, ~115 KB), its parent route `src/routes/analysis/analysis.jsx`, and associated styling `gmapRouting.css`. It provides a breakdown of states, refs, effects, handlers, JSX regions, shared dependencies, and proposes a safe, behavior-preserving decomposition into modular hooks, subcomponents, and utilities.

---

## 1. Inventory & Codebase Outline

### 1.1 State Variables (28 states)

| State Variable | Initial Value | Lines | Purpose / Responsibility |
|---|---|---|---|
| `sourceAddress` | `''` | 10 | Source text input value |
| `destinationAddress` | `''` | 11 | Destination text input value |
| `sourceCoords` | `null` | 12 | LatLng object `{ lat, lng }` from autocomplete selection |
| `destinationCoords` | `null` | 13 | LatLng object `{ lat, lng }` from autocomplete selection |
| `complaints` | `[]` | 14 | Fetched & filtered citizen complaints along route |
| `potholes` | `[]` | 15 | Fetched & filtered potholes along route |
| `events` | `[]` | 16 | Fetched & filtered road events along route |
| `nearbyPlaces` | `[]` | 17 | Institutions/schools from `/nearby/schools` |
| `schools` | `[]` | 18 | Fetched & filtered schools by time along route |
| `spots` | `[]` | 19 | Congestion hotspots from `/nearby/hotspots` |
| `banquethalls` | `[]` | 20 | Fetched & filtered banquet halls by time |
| `gardens` | `[]` | 21 | Fetched & filtered gardens along route |
| `hospitals` | `[]` | 22 | Fetched & filtered hospitals along route |
| `hotels` | `[]` | 23 | Fetched & filtered hotels along route |
| `malls` | `[]` | 24 | Fetched & filtered shopping malls along route |
| `parkingbuildings` | `[]` | 25 | Fetched & filtered parking structures along route |
| `diversions` | `[]` | 26 | Fetched & filtered road diversions (polylines) |
| `constructions` | `[]` | 27 | Fetched & filtered construction projects (polylines) |
| `festival` | `''` | 28 | Today's active festival object/string |
| `isClicked` | `false` | 29 | Flag set when user clicks "Get Route" |
| `totalScore` | `0` | 30 | Computed traffic score (0–100) |
| `analysis` | `false` | 31 | Boolean toggle showing the "Probable Traffic Reasons" breakdown |
| `routePoints` | `[]` | 32 | Array of `{ lat, lng }` from DirectionsRenderer `overview_path` |
| `loading` | `false` | 33 | Loading indicator for route fetch & parallel layer fetches |
| `isSent` | `false` | 34 | Guard flag for sending path info to backend |
| `trafficStatus` | `[]` | 35 | Real-time traffic status reports within 2 hours along route |
| `baseDuration` | `0` | 36 | Google Maps baseline driving duration without traffic (seconds) |
| `estimatedTime` | `0` | 37 | Calculated duration with traffic (seconds) |
| `heatmapVisible` | `false` | 38 | Toggle state for Google Maps visualization heatmap layer |
| `directionsRenderer` | `null` | 48 | Google Maps DirectionsRenderer instance |
| `markerGroups` | `{ potholes: [], ... }` | 53-69 | Map of active Google Maps `Marker` / `Polyline` instances by category |

---

### 1.2 Refs (11 refs)

| Ref Name | Lines | Purpose |
|---|---|---|
| `heatmapLayerRef` | 39 | Holds active `google.maps.visualization.HeatmapLayer` instance |
| `sourceInputRef` | 42 | DOM `<input>` element for source address autocomplete |
| `destinationInputRef` | 43 | DOM `<input>` element for destination address autocomplete |
| `sourceAutocomplete` | 44 | Google Places `Autocomplete` instance for source |
| `destinationAutocomplete` | 45 | Google Places `Autocomplete` instance for destination |
| `googleMapRef` | 46 | The `google.maps.Map` instance |
| `isScriptLoaded` | 50 | Guard ref for script loading |
| `isMapInitialized` | 51 | Guard ref preventing multiple map initializations |
| `sourceMarkerRef` | 72 | Endpoint marker on the map for source |
| `destinationMarkerRef` | 73 | Endpoint marker on the map for destination |

---

### 1.3 Effects (6 effects)

| Effect Lines | Dependencies | Purpose |
|---|---|---|
| 136–156 | `[]` | Mount lifecycle: invokes `initializeMap()`, cleanup on unmount |
| 737–760 | `[routePoints, isClicked]` | Trigger 14 parallel data-layer fetches via `Promise.all` when route is set |
| 764–1807 | `[potholes, spots, complaints, events, nearbyPlaces, festival, banquethalls, gardens, hospitals, hotels, malls, parkingbuildings, schools, diversions, constructions, routePoints, isClicked]` | Complex score calculation: predefined route match, custom formula adjustments (time of day, day of week, bus count, festival), Google Directions in traffic API call, weighted combination (70/30), marker creation for 12 groups |
| 1848–1858 | `[]` | Fetch today's national holiday/festival via `fetchFestivals` |
| 2293–2297 | `[sourceCoords, destinationCoords]` | Create/update source (green) and destination (red) endpoint markers |
| 2486–2493 | `[diversions, constructions, events]` | Draw animated dashed polylines on map for diversions, constructions, and events |

---

### 1.4 Handlers and Helper Functions

| Function Name | Lines | Responsibility |
|---|---|---|
| `loadGoogleMapsScript` | 77 | Invokes singleton `loadGoogleMaps(apiKey)` |
| `initializeMap` | 79–133 | Creates `Map`, `TrafficLayer`, `DirectionsRenderer`, triggers autocomplete setup |
| `initializeAutocomplete` | 158–185 | Binds `google.maps.places.Autocomplete` and place change listeners |
| `handleGetRoute` | 188–234 | Calculates driving directions with Google JS SDK, updates renderer & `routePoints` |
| `handleClearRoute` | 237–240 | Clears all overlay markers and hides analysis section |
| Data-layer fetchers (14): | 243–727 | |
| - `fetchComplaints` | 243–269 | `GET /complaint/getComplaintData` (distance <= 100m) |
| - `fetchPotholes` | 271–297 | `GET /model/getPotholeData` (distance <= 50m) |
| - `fetchSpots` | 301–338 | `POST /nearby/hotspots` (paginated, with 2s delay) |
| - `fetchNearbyPlace` | 340–379 | `POST /nearby/schools` (paginated, with 2s delay) |
| - `fetchEvents` | 382–412 | `GET /event/getEventData` (distance <= 100m) |
| - `fetchBanquetHalls` | 416–445 | `GET /banquethall/getAllBanquetHallsByTime` (distance <= 100m + vehicle capacity filter) |
| - `fetchGardens` | 447–474 | `GET /garden/get` (distance <= 100m) |
| - `fetchHospitals` | 477–504 | `GET /hospital/getAllHospitals` (distance <= 100m) |
| - `fetchHotels` | 507–535 | `GET /hotel/get` (distance <= 100m) |
| - `fetchMalls` | 537–564 | `GET /mall/get` (distance <= 100m) |
| - `fetchTrafficUpdates` | 566–607 | `GET /traffic-status/getTrafficStatus` (distance <= 100m && updated within 2 hours) |
| - `fetchParkingBuildings` | 611–638 | `GET /parkingbuilding/getAllParkingBuildings` (distance <= 100m) |
| - `fetchSchools` | 640–667 | `GET /school/getAllSchoolsByTime` (distance <= 200m) |
| - `fetchDiversions` | 669–697 | `GET /diversion/getAllDiversions` (distance <= 100m) |
| - `fetchConstructions` | 699–727 | `GET /construction/getAllConstructionProjects` (distance <= 100m) |
| `checkBuses` | 729–735 | Computes school bus congestion weight |
| `findMatchingRoute` | 1597–1618 | Matches route points against predefined corridors (50% threshold) |
| `getTrafficStatusUsingJsApi`| 1673–1729 | Computes Google traffic factor ratio (`durationInTraffic / normalDuration`) |
| `sendPathInfoToBackend` | 1809–1815 | `POST /path-info/` (currently commented out inside effect) |
| `formatTime` | 1818–1827 | Converts seconds into readable "X hr Y min" / "Y min" format |
| `determineTimeRange` | 1829–1846 | Calculates 2-hour bracket (e.g. `'14-16'`) |
| `clearMarkerGroup` | 1861–1879 | Clears markers/polylines for a given category group |
| `clearAllMarkers` | 1883–1895 | Loops through all category groups and removes markers |
| `createMarkerIcon` | 1897–1912 | Generates custom SVG pin symbols with label and colors |
| `createMarkersForGroup` | 1916–2254 | Switch statement adding category markers + InfoWindows to map |
| `updateEndpointMarkers` | 2257–2289 | Adds green/red Google Maps drop markers for source and destination |
| `createDiversionPolylines`| 2300–2365 | Adds animated dashed blue polylines + InfoWindows for diversions |
| `createConstructionPolylines`| 2368–2433 | Adds animated pulsing red arrow polylines + InfoWindows for constructions |
| `createEventPolylines` | 2435–2483 | Adds styled purple/red polylines + InfoWindows for events |
| `toggleHeatmap` | 2496–2543 | Toggles `google.maps.visualization.HeatmapLayer` with potholes & complaints |
| `handleDownloadReport` | 2546–2649 | Generates and saves PDF analysis report using `jsPDF` |

---

### 1.5 JSX Regions

| Region | Lines | Contents |
|---|---|---|
| Address & Route Controls | 2653–2688 | Inputs for source & destination, "Get Route" button, "Clear Route" button |
| Loading Banner | 2690 | `loading && <div className="loading">Fetching route...</div>` |
| Map & Legend Area | 2692–2767 | Left column legend (14 layer items with color swatches/SVG icons) + Google Map div (`#googleMap`) |
| Actions & Score Gauge | 2794–2812 | "View Detailed Analysis", "Download Report", "Toggle Heatmap", and `<ScoreGauge />` |
| Factors Breakdown Panel | 2814–2932 | `.detailed` container with "Probable Traffic Reasons" listing counts & icons |

---

## 2. Grouping by Responsibility

### Group A: Map Initialization & Autocomplete
- **Items:** `loadGoogleMapsScript`, `initializeMap`, `initializeAutocomplete`, `updateEndpointMarkers`, `googleMapRef`, `mapContainerRef`, `sourceInputRef`, `destinationInputRef`, `sourceAutocomplete`, `destinationAutocomplete`, `sourceMarkerRef`, `destinationMarkerRef`.
- **Shared State:** `sourceAddress`, `destinationAddress`, `sourceCoords`, `destinationCoords`, `directionsRenderer`.
- **Safe to Move:** Yes. Map container div and Places Autocomplete wiring can be isolated cleanly into a `RoutingMap` component and/or `RoutingControls` component, passing down the ref pointers.

### Group B: Directions Routing & Route Points
- **Items:** `handleGetRoute`, `handleClearRoute`, `DirectionsService` calculation, `routePoints`, `isClicked`.
- **Shared State:** `sourceCoords`, `destinationCoords`, `directionsRenderer`, `routePoints`.
- **Safe to Move:** Yes. Pure directions logic that updates route polylines and sets `routePoints`.

### Group C: The 14 Data-Layer Fetches (Data Fetching Engine)
- **Items:** 14 fetch functions (`fetchComplaints`, `fetchPotholes`, etc.), `checkBuses`, fetch effect (`lines 737–760`), `festival` effect (`lines 1848–1858`).
- **Shared State:** Requires `routePoints`, `isClicked`, `sourceCoords`. Populates the 14 data arrays (`potholes`, `complaints`, etc.).
- **Safe to Move:** Highly recommended for extraction into a custom hook: `useRoutingData(routePoints, isClicked, sourceCoords)`. Contains pure data retrieval and spherical geometric distance filtering without UI rendering.

### Group D: Score Calculation & Correlation
- **Items:** Scoring effect (`lines 764–1807`), `findMatchingRoute`, `predefinedRoutes`, `getTrafficStatusUsingJsApi`, `sendPathInfoToBackend`, `determineTimeRange`, `totalScore`, `baseDuration`, `estimatedTime`.
- **Shared State:** Consumes all 14 layer data arrays + `routePoints` + `sourceAddress` + `destinationAddress`.
- **Safe to Move:** Can be extracted into `useRouteScoring(...)` or a pure calculation utility function.

### Group E: Marker & Layer Management (Map Overlays)
- **Items:** `markerGroups`, `clearMarkerGroup`, `clearAllMarkers`, `createMarkerIcon`, `createMarkersForGroup`, `createDiversionPolylines`, `createConstructionPolylines`, `createEventPolylines`, polyline effect (`lines 2486–2493`).
- **Shared State:** `googleMapRef`, the 14 data arrays.
- **Safe to Move:** Encapsulated within `RoutingMap` or managed via a `useMapMarkers` hook.

### Group F: Heatmap Layer
- **Items:** `heatmapVisible`, `heatmapLayerRef`, `toggleHeatmap`.
- **Shared State:** `googleMapRef`, `potholes`, `complaints`.
- **Safe to Move:** Can be passed as callback/controls to map or isolated with heatmap toggle.

### Group G: PDF Export
- **Items:** `handleDownloadReport`, `jsPDF` library import.
- **Shared State:** Read-only access to `sourceAddress`, `destinationAddress`, `totalScore`, `estimatedTime`, `baseDuration`, layer counts, `formatTime`.
- **Safe to Move:** Completely safe to extract into a standalone pure utility: `src/components/mapRouting/exportRoutingPdf.js`.

### Group H: UI Display Panels (Gauge & Factor Reasons)
- **Items:** Actions bar (`lines 2794–2812`), `<ScoreGauge />`, Factor Breakdown (`lines 2814–2932`).
- **Shared State:** Read-only access to `totalScore`, `estimatedTime`, `baseDuration`, `analysis`, and layer array counts.
- **Safe to Move:** Can be extracted into `RoutingScore.jsx` and `RoutingFactors.jsx`.

---

## 3. Proposed Component & Hook Decomposition

```
src/components/mapRouting/
├── gmapRouting.jsx                 (Container / orchestrator shell, ~180 lines)
├── gmapRouting.css                 (Styling)
├── hooks/
│   ├── useRoutingData.js           (14 parallel API fetches + festival + distance filtering)
│   ├── useRouteScoring.js          (Corridor matching, Google traffic factor, custom weighting)
│   └── useMapOverlays.js           (Category pins, animated polylines, and heatmap layer)
├── components/
│   ├── RoutingControls.jsx         (Autocomplete address inputs, Get Route, Clear Route)
│   ├── RoutingMap.jsx              (Legend, Google Map DOM div, directionsRenderer)
│   ├── RoutingScore.jsx            (Actions toolbar, ScoreGauge, travel time comparison)
│   └── RoutingFactors.jsx          (Probable traffic reasons breakdown with counts & icons)
└── utils/
    ├── routingConstants.js         (Predefined corridor points, legend items, time slots)
    └── exportRoutingPdf.js         (Standalone jsPDF report generation)
```

---

## 4. Extraction Plan & Risk Assessment

| Step | Action / Extraction Target | Details | Risk Level | Mitigation |
|---|---|---|---|---|
| **Step 1** | Extract `exportRoutingPdf.js` | Move lines 2546–2649 (`handleDownloadReport`) and `jsPDF` import into a separate util. Accepts plain parameters `({ sourceAddress, destinationAddress, totalScore, estimatedTime, baseDuration, factors })`. | **Low** | Pure functional utility with zero UI and zero React lifecycle side effects. |
| **Step 2** | Extract `routingConstants.js` | Move `predefinedRoutes` (lines 766–1595) and legend item configurations into a constants file. | **Low** | Massive reduction of file size (~800 lines of static coordinate arrays) with zero behavioral impact. |
| **Step 3** | Extract `RoutingFactors.jsx` | Move the factor breakdown panel (lines 2814–2932). Accepts counts of the 14 categories and `analysis` toggle flag. | **Low** | Pure presentational component. |
| **Step 4** | Extract `RoutingScore.jsx` | Move the action buttons (Analysis toggle, PDF download, Heatmap toggle) and `<ScoreGauge />` rendering (lines 2794–2812). | **Low** | Receives score values and button callbacks as props. |
| **Step 5** | Extract `RoutingControls.jsx` | Move address inputs and "Get Route" / "Clear Route" buttons (lines 2653–2688). DOM input refs passed from parent. | **Low** | Similar to `RouteSelector.jsx` in `trafficPrediction`. Keeps input DOM refs intact. |
| **Step 6** | Extract `useRoutingData.js` | Extract the 14 parallel data-layer fetches, geometric distance filtering (`computeDistanceBetween`), and festival check into a custom hook. | **Medium** | Ensure `routePoints` and `isClicked` dependency checks behave identically. |
| **Step 7** | Extract `useRouteScoring.js` | Extract score weighting, Google Traffic factor API call, and time estimation formulas. | **Medium** | Keep ratio weights (70% Google / 30% Custom) and time calculations strictly identical. |
| **Step 8** | Extract `RoutingMap.jsx` & Overlay Hook | Encapsulate map container div, marker groups, polyline animations, and heatmap layer management. Keep `googleMapRef` stable. | **Medium** | Retain interval animations for SVG dashes and markers cleanup without double-attaching. |

---

## 5. Summary & Verification Boundaries

- **Zero Behavior Change:** No formulas, weights, API endpoints, threshold ranges, or marker colors are modified.
- **Scope Restriction:** Read-only planning phase completed. All implementation will proceed in verified, atomic steps with passing builds at each checkpoint.

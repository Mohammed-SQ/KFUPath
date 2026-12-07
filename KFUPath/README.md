# KFUPath v3.0 — KFUPM Batch 57 Digital Graduation Journey

Arabic-first, fully bilingual (Arabic RTL / English LTR) static web prototype for the KFUPM GradXThon / Batch 57 graduation journey. Built with semantic **HTML5**, modular **CSS3**, **vanilla JavaScript ES modules**, **JSON**, **SVG**, and **Three.js** (with automatic 2D/Canvas fallback) — zero build frameworks, zero React/TypeScript, zero backend, and zero emojis in the UI.

## 1. Quick Start (Static HTTP Server)

Because ES modules and `fetch('./data/*.json')` require HTTP (not `file://`), run any static server from inside the `KFUPath/` directory:

```bash
# Option A: Python 3
python3 -m http.server 8080

# Option B: Node.js
npx serve .
```

Then open `http://localhost:8080/index.html` in a modern browser.

### Deploy to Cloudflare Pages (Static Hosting)
1. Push the `KFUPath/` directory to your Git repository (or drag-and-drop the folder in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Direct Upload**).
2. Set **Build command** to empty (none) and **Build output directory** to `/` (the folder containing `index.html`).
3. No environment variables, secrets, or server functions are required.

### Optional Air-Gapped / Offline Three.js Setup
`js/stadium-viz.js` tries `./assets/vendor/three.module.js` first, then falls back to pinned CDN `three@0.170.0`, and finally degrades gracefully to interactive 2D SVG (for the Stadium) and a 3D-projection HTML5 Canvas walkthrough (for Campus Explore Mode). To run WebGL Three.js completely offline, place `three.module.js` (v0.170.0) at `assets/vendor/three.module.js`.

## 2. Modular File Structure (Easy to Edit)

```text
KFUPath/
├── index.html                  # Approved landing page (water-tower hero, 2 role cards, interactive campus preview)
├── graduate.html               # 11-station graduate journey, Graduation Day Mode, Stadium, Guest Radar, My Moment
├── guest.html                  # Lightweight account-free guest guide with ReturnPath & accessibility info
├── map.html                    # 2D/3D campus map, Explore Mode, SmartPark, 54-bus ShuttleSync, opt-in GPS
├── css/
│   ├── tokens.css              # KFUPM forest green/lime palette, WCAG AA contrast, RTL/LTR tokens, reduced-motion
│   ├── base.css                # Shared header/nav, buttons, badges, RIGHT circular floating help button & drawer
│   ├── landing.css             # Approved landing composition & responsive stack
│   ├── journey.css             # Profile selector, countdown, 11-station rail, Graduation Day Mode, Stadium, My Moment
│   ├── map.css                 # 2D/3D viewport, Explore Mode HUD & mini-map, SmartPark & ShuttleSync layout
│   └── guest.css               # Large-button guest guide layout
├── js/
│   ├── i18n.js                 # Full Arabic (RTL) & English (LTR) dictionary + persistence
│   ├── icons.js                # Consistent inline SVG icon library (zero emojis)
│   ├── storage.js              # Versioned safe localStorage wrapper (profile isolation, ReturnPath, reset-demo)
│   ├── data-service.js         # Fetches & validates JSON datasets, applies documented overrides without mutating raw JSON
│   ├── time-service.js         # Explicit Asia/Riyadh (+03:00) clock, clamped countdown, recommendation engine
│   ├── simulation-engine.js    # Single shared deterministic loop: SmartPark + 54-bus ShuttleSync + Guest Radar
│   ├── app-shell.js            # Shared top nav, language switcher, toast, accessible RIGHT Help Drawer
│   ├── landing.js              # Smooth-scroll CTA & working campus map preview controls
│   ├── stadium-viz.js          # Interactive 2D SVG stadium + lazy Three.js 3D stadium & animated procession
│   ├── my-moment.js            # Local Canvas 12s WebM video (MediaRecorder) + PNG celebration card + RTL + portrait
│   ├── graduate-page.js        # 11-station journey controller, 151-record search/filter, invitations, Guest Radar
│   ├── guest-page.js           # Account-free guest guide controller & safe URL parameter hydration
│   └── map-page.js             # 2D/3D campus map, GeoGuessr-inspired Explore Mode, SmartPark, ShuttleSync, GPS
├── data/
│   ├── stations.json           # All 11 official stations in exact order
│   ├── mock_graduates.json     # 151 fictional Batch 57 graduate records (raw dataset preserved unchanged)
│   ├── demo_config.json        # Ceremony dates, Riyadh presets, documented overrides & conflict register
│   ├── campus_locations.json   # Shared 2D/3D coordinates, university vs stadium gates, Explore waypoints
│   ├── stadium_seating.json    # V5 6-college seating plan (CCE, CES, CPG, KBS, CCM, CGS) & procession routes
│   ├── transport_routes.json   # SmartPark lots + ShuttleSync routes totaling exactly 54 virtual buses
│   └── faq_help.json           # Local source-based FAQ & 6 required quick questions
└── assets/
    ├── kfupath-logo.png        # Transparent PNG derived from attached KFUPath-logo-v2.jpg
    ├── kfupath-logo-v2.jpg     # Original attached logo
    └── hero-kfupm-tower.jpg    # Clean text-free illustrative hero scene derived from approved landing image
```

## 3. Source Provenance, Missing External Inputs & Conflict Register

### Inputs Used vs. Inaccessible External Files
- **Used directly:** Attached `KFUPath_Astra_Master_Prompt_v3.md`, `KFUPath-logo-v2.jpg`, and approved landing reference `image_a0bf9c.jpg`.
- **Inaccessible in this build environment:** External GitHub repository `Mohammed-SQ/KFUPath` (no outbound network in sandbox), `KFUPath_Astra_Handoff.md`, `دليل_المسار_التقني.pdf`, `هاكاثون حفل التخرج، رحلة الخريج.pdf`, `مرفقات المسار التقني.zip`, and `Archive.zip`. All JSON datasets in `data/` were authored cleanly to match the exact schema, counts (11 stations, 151 graduates, 6 colleges, 54 buses), and facts specified in `KFUPath_Astra_Master_Prompt_v3.md`, and can be swapped directly with official ZIP files without touching UI code.

### Recorded Conflicts & Explicit Demo Overrides (`data/demo_config.json` & `js/data-service.js`)
1. **Two-Guest Maximum (`guest_tickets`):** 38 of 151 raw records contain `3` or `4` guest tickets; `data-service.js` caps effective slots at **2** without editing `mock_graduates.json`. 6 records with `1` ticket are preserved at `1` (never inflated).
2. **Missing `gathering_point`:** 22 raw records have `gathering_point: null`; `data-service.js` applies the guide gender fallback (`B54` for male, `B60` for female) and surfaces an adapter note in the UI.
3. **Guest Arrival Discrepancy (16:00 vs 17:00):** Both times are displayed and marked "To be confirmed / قيد التأكيد" rather than silently choosing one.
4. **University Vehicle Gates vs. Stadium Pedestrian Gates:** Kept strictly distinct in `campus_locations.json` (`UG1`/`UG2` vs. Building 36 `E3`, `W1`, `N2`, `S4`).
5. **Simulated Operational Data:** Batch 56 lot capacities, field notes (600 spaces), 54-bus fleet, SmartPark occupancy, and Guest Radar positions are visibly labeled as local deterministic simulations.

## 4. Feature Matrix

| Module | Status | Notes / Fallback |
|---|---|---|
| Approved Landing Page (`index.html`) | Working | Real HTML/CSS hero, 2 clickable role cards, working preview zoom & marker links |
| 11-Station Graduate Journey & 151 Profiles | Working | Search/filter, profile-isolated progress, Riyadh countdown, demo clock, Grad Day Mode |
| 2D & 3D Stadium + Procession | Working | 2D SVG (6 college blocks, zoom/pan/rotate, animated procession) + lazy Three.js 3D with 2D fallback |
| 2D & 3D Campus Map + Explore Mode | Working | Shared location registry, Three.js 3D + offline Canvas 3D-projection walkthrough, mini-map, D-pad/WASD |
| SmartPark & 54-Bus ShuttleSync | Working | Single shared clock, bounded integer lot counts, 54 unique buses (`BUS-01`..`BUS-54`), computed ETAs |
| Two-Guest Invitations & Guest Guide | Working | Account-free guest guide, safe URLs (no student ID/seat), ReturnPath, meeting point |
| Guest Radar | Working | Locked until explicit simulated release, max 2 guests, per-participant opt-in, viewpoints |
| My Moment (Video + Card) | Working | 12s Canvas WebM via `MediaRecorder` + PNG celebration card + Arabic RTL + local portrait |
| Permanent RIGHT Help Drawer | Working | Local source-based FAQ search, 6 quick questions, honest counselor notice, Escape/focus handling |
| Opt-in Own Location (GPS) | Working | HTTPS `watchPosition` with denial/timeout handling; does not plot raw GPS on non-georeferenced schematic |

## 5. Actual QA Report

**Environment:** Linux sandbox, Python 3, Node.js v18.20.4 (automated schema, static link, syntax, and functional unit tests).
- **Passed (16/16 automated checks):**
  - All 7 JSON files valid and cross-referenced (11 stations in exact order, 151 graduates across all 6 colleges `CCE/CES/CPG/KBS/CCM/CGS`, 54 buses sum, valid parking location IDs, 6 quick FAQ questions).
  - Zero Unicode emojis across all HTML, CSS, JS, and JSON files.
  - All relative HTML/CSS/JS/asset paths resolved on disk.
  - All 13 JS ES modules passed `node --check`.
  - Functional unit tests passed: `data-service.js` overrides (38 capped to 2, 6 preserved at 1, 22 gathering fallbacks), `time-service.js` (before-open, overlapping windows, gaps, after-all, countdown clamp, Riyadh midnight boundaries), `simulation-engine.js` (54 unique buses, SmartPark integer bounds `[0, capacity]`, ShuttleSync ETA ordering, Guest Radar lock/release & 2-guest cap).
- **Not tested in this sandbox (verify in target browsers before judge demo):**
  - Live interactive visual rendering in desktop/mobile Safari & Chrome (including WebGL Three.js framerate, `MediaRecorder` WebM export on iOS Safari fallback, and real HTTPS GPS permission dialog).

## 6. Future Production Backend Boundaries
- **Guest Radar:** Requires authenticated short-lived sessions, server-enforced two-guest authorization, explicit revocable consent, short TTL location retention, and WebSocket/SSE pub-sub.
- **SmartPark & ShuttleSync:** Replace `simulation-engine.js` with read-only polling/WebSocket feeds from campus parking sensors and shuttle GPS transponders while keeping the same UI adapters.

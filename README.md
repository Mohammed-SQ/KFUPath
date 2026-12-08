# KFUPath — KFUPM Batch 57 Interactive 3D Graduation Guide

An interactive 3D digital twin and personalized graduation journey web app for King Fahd University of Petroleum & Minerals (KFUPM) graduates and guests, built for GradXThon.

## 3D Campus Integration (`assets/kfupm_campus_map.glb`)
The website loads our custom Blender campus model (`assets/kfupm_campus_map.glb`, `8.81 MB`) once via a single shared Three.js (`r128` + `GLTFLoader`) WebGL engine (`js/kfupm-3d-engine.js`) and reuses it across all navigation stations, the full-screen map, the 12-stage Graduation Journey simulator, and GeoGuessr-style virtual exploration:

- **Completed Blender Campus Assets Preserved**: KFUPM Water Tower, two iconic KFUPM University Entrance Gates (`KFUPM_University_Entrance_Mountain` and `KFUPM_University_Entrance_Parking` with right-to-left Arabic signage), 4-Floor Parking Building (with individual floor inspection), Outdoor Parking Area P2, 3 glass bus shelters, 5 open modeled stadium gates (Gates 1–5), Dhahran limestone mountain terrain, graduation stadium with `KFUPath` / `CLASS OF 57` LED stage, and all 24 college graduate seating blocks (`CCM`, `CEP`, `KBS`, `CDB`, `CCH`, `CPG` across blue male, pink female, and central red carpets).
- **Interactive Graduate Stations (Stations 5–10)**:
  - **Station 5 (Rehearsal)**: Rehearsal date, gathering location, and *"Experience the Rehearsal"* 3D walkthrough.
  - **Station 6 (Parking & SmartPark)**: University entrance-to-parking car drive simulation, 4-floor parking inspector, outdoor P2 support, and SmartPark simulated occupancy.
  - **Station 7 (54-Bus Shuttle)**: 54 instanced shuttle buses driven by a shared simulation clock with live arrival countdowns and interactive boarding-to-stadium simulation (labeled as simulated operational data).
  - **Station 8 (Stadium Gates)**: Open passageway walking navigation through Gate 3 and inspection of Gates 1–5 (strictly separate from university entrances; Gate 5 kept configurable).
  - **Station 9 (Personalized Seating)**: *"Find My Seat"* aerial-to-block flyover, highlighting the graduate's exact male/female college blocks while dimming unrelated blocks, plus a First-Person Stage View facing the `KFUPath` LED screen.
  - **Station 10 (Graduation Procession)**: Official procession route to the stage with certificate celebration and 1st/3rd-person camera toggle.
- **Signature 12-Stage Graduation Journey**: Launched from the graduate welcome hero (*"عِش رحلتك قبل يوم التخرج / Experience Your Graduation Journey"*), connecting every stage from entering KFUPM by car through the graduation procession.
- **Virtual Campus Exploration (GeoGuessr-style)**: First-person ground-level movement (WASD/Arrows on desktop, D-pad on mobile), collision clamping that permits walking through all 5 open stadium gates, quick destination teleports, and a live 2D mini-map radar (clearly labeled as virtual 3D exploration, not live GPS or Street View).
- **Bilingual & Fallback Ready**: Complete Arabic (RTL) and English (LTR) support, hidden-by-default navigation routes, and automatic 2D fallback if WebGL is unavailable.

## Running Locally
Because browsers restrict `fetch()` for local `.glb` files over `file://`, serve the repository over HTTP:

```bash
python3 -m http.server 8080
# Open http://localhost:8080/
```

## GitHub Pages / Deployment
All asset paths (`./assets/kfupm_campus_map.glb`, `./js/kfupm-3d-engine.js`, `./js/kfupm-experience-ui.js`, `./styles.css`) are relative so the site works cleanly on GitHub Pages (`https://mohammed-sq.github.io/KFUPath/`) or any static host.


## Optional Live Reunion Radar Sync (Firebase)
The post-ceremony Reunion Radar runs out of the box in interactive simulation mode with local device GPS support. To enable cross-device live location sharing in a production deployment, define `window.KFUPATH_FIREBASE_CONFIG = { databaseURL: "https://<your-project>.firebaseio.com" }` before loading `js/kfupm-v14-widgets.js`.

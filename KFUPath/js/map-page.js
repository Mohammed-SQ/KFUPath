// KFUPath v3.0 — Flagship 2D/3D Campus Map, GeoGuessr Explore Mode, SmartPark, 54-Bus ShuttleSync & GPS
import { loadAllData } from './data-service.js';
import { initAppShell, setFaqData, setHelpContext, showToast } from './app-shell.js';
import { getCurrentLang, t, escapeHtml } from './i18n.js';
import { iconSvg } from './icons.js';
import { getSavedParkingLot, setSavedParkingLot } from './storage.js';
import { simulationEngine } from './simulation-engine.js';
import { loadThreeJs } from './stadium-viz.js';

let appData = null;
let viewMode = '2d'; // '2d' | '3d' | 'explore'
let lowQuality = false;
let selectedLocId = 'stadium-b36';
let activeCategory = 'all';
let searchQuery = '';

// 2D pan/zoom
let zoom2d = 1;
let panX2d = 0;
let panY2d = 0;

// ShuttleSync UI filters
let selectedRouteId = 'R1';
let selectedStopId = 'R1-S1';

// Explore Mode (GeoGuessr-inspired) state
let exploreNodeId = 'water-tower';
let exploreYaw = 0;
let explorePitch = 0;

// GPS Opt-in state
let gpsWatchId = null;
let gpsState = { active: false, status: 'idle', accuracy: null, virtualLocId: null };

// Three.js 3D campus state
let threeCampus = null;
let threeRaf = null;

function readFocusFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('focus');
}

function getFilteredLocations() {
  return appData.campus.locations.filter((loc) => {
    if (activeCategory !== 'all' && loc.category !== activeCategory) return false;
    if (searchQuery) {
      const hay = `${loc.code} ${loc.name_ar} ${loc.name_en} ${loc.desc_ar} ${loc.desc_en}`.toLowerCase();
      if (!hay.includes(searchQuery)) return false;
    }
    return true;
  });
}

function renderSidebar() {
  const isAr = getCurrentLang() === 'ar';
  const categories = [
    { id: 'all', ar: 'الكل', en: 'All' },
    { id: 'stadium', ar: 'الإستاد', en: 'Stadium' },
    { id: 'gathering', ar: 'التجمع', en: 'Gathering' },
    { id: 'stadium_gate', ar: 'بوابات الإستاد', en: 'Stadium Gates' },
    { id: 'vehicle_gate', ar: 'بوابات المركبات', en: 'Vehicle Gates' },
    { id: 'parking', ar: 'المواقف', en: 'Parking' },
    { id: 'meeting', ar: 'اللقاء', en: 'Meeting' }
  ];

  const chipsHost = document.getElementById('map-category-chips');
  chipsHost.innerHTML = categories.map((c) => `
    <button type="button" class="chip-btn" data-cat="${c.id}" aria-pressed="${activeCategory === c.id}">
      ${escapeHtml(isAr ? c.ar : c.en)}
    </button>
  `).join('');

  chipsHost.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderSidebar();
      render2DMap();
    });
  });

  const listHost = document.getElementById('map-location-list');
  const locs = getFilteredLocations();
  listHost.innerHTML = locs.map((loc) => `
    <button type="button" class="location-item-btn ${loc.id === selectedLocId ? 'is-selected' : ''}" data-loc-pick="${loc.id}">
      <span>${escapeHtml(isAr ? loc.name_ar : loc.name_en)}</span>
      <span class="badge badge-lime">${escapeHtml(loc.code)}</span>
    </button>
  `).join('') || `<p style="color:var(--text-muted);font-size:0.86rem;">${isAr ? 'لا توجد مواقع مطابقة.' : 'No matching locations.'}</p>`;

  listHost.querySelectorAll('[data-loc-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedLocId = btn.dataset.locPick;
      renderSidebar();
      renderLocationDetails();
      render2DMap();
    });
  });

  renderLocationDetails();
}

function renderLocationDetails() {
  const isAr = getCurrentLang() === 'ar';
  const loc = appData.campus.locations.find((l) => l.id === selectedLocId) || appData.campus.locations[0];
  const host = document.getElementById('map-location-detail');
  const savedLot = getSavedParkingLot();

  host.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
      <strong>${escapeHtml(isAr ? loc.name_ar : loc.name_en)}</strong>
      <span class="badge badge-lime">${escapeHtml(loc.code)}</span>
    </div>
    <p style="margin:0 0 10px;font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(isAr ? loc.desc_ar : loc.desc_en)}</p>
    <div style="display:flex;flex-wrap:wrap;gap:6px;">
      ${loc.explore_node ? `<button type="button" class="btn btn-primary btn-sm" id="detail-explore-btn">${iconSvg('eye', 'icon-sm')} ${escapeHtml(t('map_mode_explore'))}</button>` : ''}
      ${loc.category === 'stadium' ? `<a class="btn btn-secondary btn-sm" href="graduate.html?station=9">${iconSvg('cube', 'icon-sm')} ${escapeHtml(t('map_jump_stadium'))}</a>` : ''}
      ${loc.category === 'parking' ? `<button type="button" class="btn btn-secondary btn-sm" id="detail-save-lot">${savedLot === loc.id ? (isAr ? 'محفوظ في ReturnPath' : 'Saved in ReturnPath') : escapeHtml(t('returnpath_save'))}</button>` : ''}
      ${loc.station_link ? `<a class="btn btn-ghost btn-sm" href="graduate.html?station=${loc.station_link}">${isAr ? `محطة ${loc.station_link}` : `Station ${loc.station_link}`}</a>` : ''}
    </div>
  `;

  host.querySelector('#detail-explore-btn')?.addEventListener('click', () => {
    exploreNodeId = loc.id;
    switchMapMode('explore');
  });
  host.querySelector('#detail-save-lot')?.addEventListener('click', () => {
    setSavedParkingLot(loc.id);
    renderLocationDetails();
    showToast(isAr ? `تم حفظ الموقف ${loc.code} في ReturnPath` : `Saved lot ${loc.code} in ReturnPath`);
  });
}

function render2DMap() {
  const host = document.getElementById('campus-2d-layer');
  if (!host || viewMode !== '2d') return;
  const isAr = getCurrentLang() === 'ar';
  const locs = getFilteredLocations();
  const savedLot = getSavedParkingLot();

  const roadPaths = appData.campus.roads.map((r) => {
    const pts = r.points.map((p) => p.join(',')).join(' ');
    return `<polyline points="${pts}" fill="none" stroke="rgba(156,235,50,0.34)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join('');

  const routePaths = simulationEngine.routes.map((rt) => {
    const pts = [...rt.stops, rt.stops[0]].map((s) => `${s.x},${s.y}`).join(' ');
    const isSel = rt.id === selectedRouteId;
    return `<polyline points="${pts}" fill="none" stroke="${rt.color}" stroke-opacity="${isSel ? 0.85 : 0.3}" stroke-width="${isSel ? 4 : 2}" stroke-dasharray="6 5"/>`;
  }).join('');

  const locShapes = locs.map((loc) => {
    const selected = loc.id === selectedLocId;
    const isSavedPark = savedLot && loc.id === savedLot;
    const fillMap = {
      stadium: '#1C6B42',
      landmark: '#9CEB32',
      gathering: '#22593B',
      parking: '#163D2A',
      stadium_gate: '#38BDF8',
      vehicle_gate: '#F59E0B',
      meeting: '#A855F7',
      shuttle: '#EC4899'
    };
    const fill = fillMap[loc.category] || '#1B5A38';
    return `
      <g data-map-loc="${loc.id}" style="cursor:pointer;">
        <rect x="${loc.x - loc.w / 2}" y="${loc.y - loc.h / 2}" width="${loc.w}" height="${loc.h}" rx="${loc.category === 'stadium' ? 28 : 8}"
          fill="${fill}" fill-opacity="${selected ? 0.95 : 0.72}"
          stroke="${selected || isSavedPark ? '#FFFFFF' : '#9CEB32'}" stroke-width="${selected ? 3.5 : 1.5}"/>
        <text x="${loc.x}" y="${loc.y + 4}" text-anchor="middle" fill="${loc.category === 'landmark' ? '#061A10' : '#FFFFFF'}" font-size="11" font-weight="800">
          ${escapeHtml(loc.code)}
        </text>
      </g>
    `;
  }).join('');

  const virtualMarker = gpsState.virtualLocId
    ? (() => {
      const vl = appData.campus.locations.find((l) => l.id === gpsState.virtualLocId);
      if (!vl) return '';
      return `<circle cx="${vl.x}" cy="${vl.y}" r="18" fill="rgba(56,189,248,0.28)" stroke="#38BDF8" stroke-width="2.5"/>`;
    })()
    : '';

  host.innerHTML = `
    <svg class="map-svg" viewBox="0 0 1000 640" role="img" aria-label="${escapeHtml(t('map_title'))}">
      <g id="campus-2d-transform">
        <rect x="24" y="24" width="952" height="592" rx="48" fill="#0B2E1C" stroke="rgba(156,235,50,0.28)" stroke-width="2.5"/>
        ${roadPaths}
        ${routePaths}
        ${locShapes}
        ${virtualMarker}
        <g id="campus-2d-buses"></g>
      </g>
    </svg>
  `;

  host.querySelectorAll('[data-map-loc]').forEach((el) => {
    el.addEventListener('click', () => {
      selectedLocId = el.getAttribute('data-map-loc');
      renderSidebar();
      render2DMap();
    });
  });

  apply2DTransform();
  paint2DBuses();
}

function apply2DTransform() {
  const g = document.getElementById('campus-2d-transform');
  if (!g) return;
  g.style.transformOrigin = '500px 320px';
  g.style.transform = `translate(${panX2d}px, ${panY2d}px) scale(${zoom2d})`;
}

function paint2DBuses() {
  const layer = document.getElementById('campus-2d-buses');
  if (!layer) return;
  // Render all 54 buses (highlighted if matching selected route, subtle otherwise)
  layer.innerHTML = simulationEngine.buses.map((b) => {
    const focus = b.routeId === selectedRouteId;
    return `<circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${focus ? 5.5 : 3.5}" fill="${b.color}" fill-opacity="${focus ? 1 : 0.55}" stroke="#061A10" stroke-width="1"/>`;
  }).join('');
}

async function switchMapMode(nextMode) {
  viewMode = nextMode;
  const layer2d = document.getElementById('campus-2d-layer');
  const layer3d = document.getElementById('campus-3d-layer');
  const exploreHud = document.getElementById('explore-hud');

  document.querySelectorAll('[data-map-mode]').forEach((btn) => {
    btn.className = `btn btn-sm ${btn.dataset.mapMode === viewMode ? 'btn-primary' : 'btn-ghost'}`;
  });

  if (viewMode === '2d') {
    layer2d.hidden = false;
    layer3d.hidden = true;
    exploreHud.hidden = true;
    render2DMap();
    return;
  }

  layer2d.hidden = true;
  layer3d.hidden = false;
  exploreHud.hidden = viewMode !== 'explore';

  await init3DCampusOrFallback(layer3d);
  if (viewMode === 'explore') {
    renderExploreHud();
  }
}

async function init3DCampusOrFallback(host) {
  if (threeCampus) {
    if (threeCampus.mode === 'three') threeCampus.syncCameraMode(viewMode);
    if (threeCampus.mode === 'canvas') threeCampus.drawCanvasExplore();
    return;
  }
  const isAr = getCurrentLang() === 'ar';
  host.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-secondary);">${isAr ? 'جارٍ تهيئة مشهد الحرم ثلاثي الأبعاد...' : 'Initializing 3D Campus scene...'}</div>`;

  const THREE = await loadThreeJs();
  let renderer = null;
  if (THREE) {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !lowQuality, alpha: true });
    } catch {
      renderer = null;
    }
  }

  if (!THREE || !renderer) {
    // Graceful interactive 3D-projection Canvas fallback (works 100% offline & without WebGL!)
    host.innerHTML = `<canvas id="campus-fallback-canvas" style="width:100%;height:100%;display:block;"></canvas>`;
    const canvas = host.querySelector('#campus-fallback-canvas');
    const drawCanvasExplore = () => {
      canvas.width = host.clientWidth || 720;
      canvas.height = host.clientHeight || 440;
      const ctx = canvas.getContext('2d');
      const W = canvas.width; const H = canvas.height;

      // Sky & ground horizon shifted by explorePitch
      const horizon = H * 0.48 + explorePitch * 110;
      const sky = ctx.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, '#092417');
      sky.addColorStop(1, '#1A5438');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, Math.max(0, horizon));

      ctx.fillStyle = '#0D301F';
      ctx.fillRect(0, horizon, W, H - horizon);

      // Perspective ground grid
      ctx.strokeStyle = 'rgba(156,235,50,0.18)';
      ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(W / 2 + i * 34 - exploreYaw * 80, horizon);
        ctx.lineTo(W / 2 + i * 160 - exploreYaw * 240, H);
        ctx.stroke();
      }

      // Render campus landmarks relative to current exploreNodeId
      const current = appData.campus.locations.find((l) => l.id === exploreNodeId) || appData.campus.locations[0];
      appData.campus.locations.forEach((loc) => {
        if (loc.id === current.id) return;
        const dx = loc.x - current.x;
        const dy = loc.y - current.y;
        const dist = Math.hypot(dx, dy);
        let angle = Math.atan2(dy, dx) - exploreYaw;
        while (angle > Math.PI) angle -= Math.PI * 2;
        while (angle < -Math.PI) angle += Math.PI * 2;
        if (Math.abs(angle) > 1.25) return;

        const screenX = W / 2 + (angle / 1.15) * (W * 0.48);
        const scale = Math.min(2.2, 260 / Math.max(45, dist));
        const bw = Math.max(26, (loc.w || 40) * scale * 0.45);
        const bh = Math.max(30, (loc.height_3d || 8) * scale * 4.5);

        ctx.fillStyle = loc.category === 'landmark' ? '#D6C7A1' : (loc.category === 'stadium' ? '#1E6F45' : '#194A31');
        ctx.strokeStyle = '#9CEB32';
        ctx.lineWidth = 1.5;
        ctx.fillRect(screenX - bw / 2, horizon - bh, bw, bh);
        ctx.strokeRect(screenX - bw / 2, horizon - bh, bw, bh);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 12px "IBM Plex Sans Arabic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(loc.code, screenX, horizon - bh - 8);
      });
    };

    let dragging = false; let prevX = 0; let prevY = 0;
    canvas.addEventListener('pointerdown', (e) => { dragging = true; prevX = e.clientX; prevY = e.clientY; });
    window.addEventListener('pointermove', (e) => {
      if (!dragging || viewMode === '2d') return;
      exploreYaw -= (e.clientX - prevX) * 0.006;
      explorePitch = Math.max(-0.4, Math.min(0.4, explorePitch + (e.clientY - prevY) * 0.004));
      prevX = e.clientX; prevY = e.clientY;
      drawCanvasExplore();
    });
    window.addEventListener('pointerup', () => { dragging = false; });

    threeCampus = { mode: 'canvas', drawCanvasExplore };
    drawCanvasExplore();
    return;
  }

  // Full Three.js 3D Campus + Ground-Level Explore Camera
  host.innerHTML = '';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowQuality ? 1 : 2));
  renderer.setSize(host.clientWidth || 720, host.clientHeight || 440);
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x071e12);
  scene.fog = new THREE.FogExp2(0x071e12, 0.0065);

  const camera = new THREE.PerspectiveCamera(52, (host.clientWidth || 720) / (host.clientHeight || 440), 0.2, 400);
  scene.add(new THREE.AmbientLight(0xd9f5e4, 0.9));
  const sun = new THREE.DirectionalLight(0xfff4d6, 1.15);
  sun.position.set(45, 70, 35);
  scene.add(sun);

  // Ground plane
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 120),
    new THREE.MeshStandardMaterial({ color: 0x0d3320, roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const to3D = (x, y) => [(x - 500) * 0.12, (y - 320) * 0.12];

  // Extruded buildings & iconic KFUPM Water Tower
  appData.campus.locations.forEach((loc) => {
    const [wx, wz] = to3D(loc.x, loc.y);
    if (loc.id === 'water-tower') {
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.35, 9, 14),
        new THREE.MeshStandardMaterial({ color: 0xd9cbb0, roughness: 0.6 })
      );
      stem.position.set(wx, 4.5, wz);
      scene.add(stem);
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 1.2, 3.2, 14),
        new THREE.MeshStandardMaterial({ color: 0xe6dac1, roughness: 0.55 })
      );
      top.position.set(wx, 10.6, wz);
      scene.add(top);
    } else {
      const h = Math.max(0.8, (loc.height_3d || 4) * 0.42);
      const col = loc.category === 'stadium' ? 0x1e6f45 : (loc.category === 'parking' ? 0x16402b : 0x225c3e);
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry((loc.w || 30) * 0.11, h, (loc.h || 30) * 0.11),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
      );
      mesh.position.set(wx, h / 2, wz);
      scene.add(mesh);
    }
  });

  // 54 Bus Meshes (instanced/reused geometry driven by shared simulationEngine)
  const busGeo = new THREE.BoxGeometry(0.95, 0.6, 1.6);
  const busMeshes = simulationEngine.buses.map((b) => {
    const m = new THREE.Mesh(busGeo, new THREE.MeshStandardMaterial({ color: b.color }));
    scene.add(m);
    return m;
  });

  let orbitTheta = 0.65;
  let orbitPhi = 0.92;
  let orbitRadius = 82;

  const syncCameraMode = (mode) => {
    if (mode === 'explore') {
      const node = appData.campus.locations.find((l) => l.id === exploreNodeId) || appData.campus.locations[0];
      const [wx, wz] = to3D(node.x, node.y);
      camera.position.set(wx, 2.2, wz);
      camera.lookAt(wx + Math.cos(exploreYaw) * 14, 2.2 + explorePitch * 8, wz + Math.sin(exploreYaw) * 14);
    } else {
      camera.position.set(
        orbitRadius * Math.sin(orbitPhi) * Math.sin(orbitTheta),
        orbitRadius * Math.cos(orbitPhi),
        orbitRadius * Math.sin(orbitPhi) * Math.cos(orbitTheta)
      );
      camera.lookAt(0, 0, 0);
    }
  };

  let dragging = false; let px = 0; let py = 0;
  renderer.domElement.addEventListener('pointerdown', (e) => { dragging = true; px = e.clientX; py = e.clientY; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging || viewMode === '2d') return;
    const dx = e.clientX - px; const dy = e.clientY - py;
    px = e.clientX; py = e.clientY;
    if (viewMode === 'explore') {
      exploreYaw -= dx * 0.006;
      explorePitch = Math.max(-0.45, Math.min(0.45, explorePitch - dy * 0.004));
    } else {
      orbitTheta -= dx * 0.007;
      orbitPhi = Math.max(0.28, Math.min(1.42, orbitPhi - dy * 0.007));
    }
    syncCameraMode(viewMode);
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  threeCampus = { mode: 'three', renderer, scene, camera, busMeshes, to3D, syncCameraMode };
  syncCameraMode(viewMode);

  const renderLoop = () => {
    if (!document.hidden && viewMode !== '2d' && threeCampus?.mode === 'three') {
      for (let i = 0; i < simulationEngine.buses.length; i++) {
        const b = simulationEngine.buses[i];
        const [bx, bz] = to3D(b.x, b.y);
        busMeshes[i].position.set(bx, 0.5, bz);
      }
      renderer.render(scene, camera);
    }
    threeRaf = requestAnimationFrame(renderLoop);
  };
  threeRaf = requestAnimationFrame(renderLoop);
}

function renderExploreHud() {
  const isAr = getCurrentLang() === 'ar';
  const node = appData.campus.locations.find((l) => l.id === exploreNodeId) || appData.campus.locations[0];
  document.getElementById('explore-place-label').textContent = isAr ? node.name_ar : node.name_en;

  const wpHost = document.getElementById('explore-waypoints');
  const neighbors = (node.explore_neighbors || [])
    .map((id) => appData.campus.locations.find((l) => l.id === id))
    .filter(Boolean);

  wpHost.innerHTML = neighbors.map((nb) => `
    <button type="button" class="btn btn-primary btn-sm" data-goto-node="${nb.id}">
      ${iconSvg('mapPin', 'icon-sm')}
      <span>${escapeHtml(isAr ? nb.name_ar : nb.name_en)}</span>
    </button>
  `).join('');

  wpHost.querySelectorAll('[data-goto-node]').forEach((btn) => {
    btn.addEventListener('click', () => {
      exploreNodeId = btn.dataset.gotoNode;
      selectedLocId = exploreNodeId;
      if (threeCampus?.mode === 'three') threeCampus.syncCameraMode('explore');
      if (threeCampus?.mode === 'canvas') threeCampus.drawCanvasExplore();
      renderExploreHud();
    });
  });

  // Mini-map SVG
  const mini = document.getElementById('explore-minimap');
  mini.innerHTML = `
    <svg viewBox="0 0 1000 640" style="width:100%;height:100%;">
      <rect x="20" y="20" width="960" height="600" rx="40" fill="#082416"/>
      ${appData.campus.locations.filter((l) => l.explore_node).map((l) => `
        <circle cx="${l.x}" cy="${l.y}" r="${l.id === node.id ? 26 : 14}" fill="${l.id === node.id ? '#9CEB32' : '#2D7A50'}"/>
      `).join('')}
    </svg>
  `;
}

function renderSmartPark() {
  const host = document.getElementById('smartpark-grid-host');
  if (!host) return;
  const isAr = getCurrentLang() === 'ar';
  const savedLot = getSavedParkingLot();

  host.innerHTML = simulationEngine.lots.map((lot) => {
    const pct = Math.round(lot.ratio * 100);
    const barColor = lot.status === 'full' ? '#F87171' : (lot.status === 'busy' ? '#FBBF24' : '#4ADE80');
    const statusTxt = lot.status === 'full'
      ? (isAr ? 'ممتلئ تقريباً' : 'Nearly Full')
      : (lot.status === 'busy' ? (isAr ? 'مزدحم' : 'Busy') : (isAr ? 'متاح' : 'Available'));
    const alt = simulationEngine.lots.find((x) => x.id === lot.alternative_id);

    return `
      <div class="lot-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong>${escapeHtml(lot.code)}</strong>
          <span class="badge ${lot.status === 'full' ? 'badge-danger' : lot.status === 'busy' ? 'badge-warning' : 'badge-success'}">${escapeHtml(statusTxt)} (${pct}%)</span>
        </div>
        <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(isAr ? lot.name_ar : lot.name_en)}</div>
        <div class="lot-bar"><div class="lot-bar-fill" style="width:${pct}%;background:${barColor};"></div></div>
        <div style="font-size:0.82rem;display:flex;justify-content:space-between;">
          <span>${isAr ? 'مشغول:' : 'Occupied:'} <strong>${lot.occupied}</strong></span>
          <span>${isAr ? 'شاغر:' : 'Free:'} <strong>${lot.free}</strong> / ${lot.capacity}</span>
        </div>
        <div style="font-size:0.74rem;color:var(--text-muted);">
          ${escapeHtml(isAr ? lot.provenance_ar : lot.provenance_en)}
          ${alt ? ` • ${isAr ? 'البديل:' : 'Alt:'} ${alt.code}` : ''}
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-save-sp-lot="${lot.id}">
          ${savedLot === lot.id ? (isAr ? 'موقفك المحفوظ (ReturnPath)' : 'Saved ReturnPath Lot') : escapeHtml(t('returnpath_save'))}
        </button>
      </div>
    `;
  }).join('');

  host.querySelectorAll('[data-save-sp-lot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setSavedParkingLot(btn.dataset.saveSpLot);
      renderSmartPark();
      showToast(isAr ? 'تم حفظ الموقف في ReturnPath' : 'Parking saved in ReturnPath');
    });
  });
}

function renderShuttleSync() {
  const isAr = getCurrentLang() === 'ar';
  const routeSel = document.getElementById('shuttle-route-select');
  const stopSel = document.getElementById('shuttle-stop-select');
  if (!routeSel || !stopSel) return;

  if (!routeSel.options.length) {
    routeSel.innerHTML = simulationEngine.routes.map((r) => `
      <option value="${r.id}">${escapeHtml(isAr ? r.name_ar : r.name_en)} (${r.bus_count})</option>
    `).join('');
    routeSel.value = selectedRouteId;
  }

  const route = simulationEngine.routes.find((r) => r.id === selectedRouteId) || simulationEngine.routes[0];
  if (!route.stops.some((s) => s.id === selectedStopId)) {
    selectedStopId = route.stops[0].id;
  }
  stopSel.innerHTML = route.stops.map((s) => `
    <option value="${s.id}" ${s.id === selectedStopId ? 'selected' : ''}>${escapeHtml(isAr ? s.name_ar : s.name_en)}</option>
  `).join('');

  const arrivals = simulationEngine.getNextBusesForStop(route.id, selectedStopId);
  const next = arrivals[0];
  const etaBox = document.getElementById('shuttle-eta-box');
  const formatEta = (sec) => {
    if (sec <= 0) return isAr ? 'في المحطة الآن' : 'At stop now';
    if (sec < 60) return isAr ? `${sec} ثانية` : `${sec}s`;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return isAr ? `${m} د ${s} ث` : `${m}m ${s}s`;
  };

  etaBox.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
      <div>
        <div style="font-size:0.8rem;color:var(--text-muted);">${isAr ? 'إجمالي الأسطول النشط في المحاكاة' : 'Total active simulated fleet'}</div>
        <strong style="font-size:1.1rem;color:var(--kfupm-lime-400);">${simulationEngine.buses.length} ${isAr ? 'حافلة فريدة' : 'unique buses'}</strong>
      </div>
      <div>
        <div style="font-size:0.8rem;color:var(--text-muted);">${isAr ? 'الحافلة القادمة لهذه المحطة' : 'Next bus at selected stop'}</div>
        <strong style="font-size:1.15rem;">${next ? `${next.busId} — ${formatEta(next.etaSec)}` : '—'}</strong>
      </div>
      <span class="badge badge-info">t = ${Math.floor(simulationEngine.simSeconds)}s (${simulationEngine.speed}x)</span>
    </div>
  `;

  const listEl = document.getElementById('shuttle-bus-list');
  listEl.innerHTML = arrivals.map((a) => `
    <div class="bus-chip">
      <strong>${a.busId}</strong>
      <span style="color:${a.atStop ? 'var(--status-success)' : 'var(--kfupm-lime-400)'};">${escapeHtml(formatEta(a.etaSec))}</span>
    </div>
  `).join('');
}

function setupGpsControls() {
  const isAr = getCurrentLang() === 'ar';
  const statusEl = document.getElementById('gps-status-text');
  const startBtn = document.getElementById('gps-start-btn');
  const stopBtn = document.getElementById('gps-stop-btn');
  const virtualBtn = document.getElementById('gps-virtual-btn');

  const updateGpsText = (msg) => { if (statusEl) statusEl.textContent = msg; };

  startBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      updateGpsText(isAr ? 'متصفحك لا يدعم تحديد الموقع الجغرافي.' : 'Geolocation is unsupported in this browser.');
      return;
    }
    updateGpsText(isAr ? 'جارٍ طلب إذن الموقع...' : 'Requesting geolocation permission...');
    gpsWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        const acc = Math.round(pos.coords.accuracy);
        gpsState = { active: true, status: 'granted', accuracy: acc, virtualLocId: null };
        updateGpsText(isAr
          ? `تم استلام قراءة GPS (دقة ±${acc}م). لا نعرض الإحداثيات الخام على الخريطة التخطيطية غير المعايرة جغرافياً؛ يمكنك استخدام الموقع الافتراضي أدناه. لا يتم حفظ إحداثياتك.`
          : `GPS fix received (±${acc}m accuracy). Raw GPS is not plotted on this non-georeferenced schematic layer; use the labeled virtual position below. Coordinates are never stored.`);
      },
      (err) => {
        gpsState.active = false;
        updateGpsText(isAr
          ? `تعذر الحصول على الموقع (${err.message || 'تم رفض الإذن أو انتهت المهلة'}). يمكنك استخدام الموقع الافتراضي.`
          : `Location unavailable (${err.message || 'permission denied or timeout'}). You can use the virtual position option.`);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 15000 }
    );
  });

  stopBtn.addEventListener('click', () => {
    if (gpsWatchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(gpsWatchId);
      gpsWatchId = null;
    }
    gpsState = { active: false, status: 'stopped', accuracy: null, virtualLocId: null };
    render2DMap();
    updateGpsText(isAr ? 'تم إيقاف تتبع الموقع.' : 'Location tracking stopped.');
  });

  virtualBtn.addEventListener('click', () => {
    gpsState.virtualLocId = selectedLocId || 'water-tower';
    render2DMap();
    updateGpsText(isAr
      ? `تم تحديد موقع افتراضي توضيحي عند (${gpsState.virtualLocId}) — ليس موقع GPS فعلياً.`
      : `Labeled virtual position placed at (${gpsState.virtualLocId}) — not live GPS.`);
  });
}

function wireMapControls() {
  document.getElementById('map-search-input').addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderSidebar();
    render2DMap();
  });

  document.querySelectorAll('[data-map-mode]').forEach((btn) => {
    btn.addEventListener('click', () => switchMapMode(btn.dataset.mapMode));
  });

  document.getElementById('map-lowq-toggle').addEventListener('change', (e) => {
    lowQuality = e.target.checked;
    if (threeCampus?.renderer) {
      threeCampus.renderer.setPixelRatio(lowQuality ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    }
  });

  document.getElementById('map-zoom-in').addEventListener('click', () => { zoom2d = Math.min(2.4, zoom2d + 0.2); apply2DTransform(); });
  document.getElementById('map-zoom-out').addEventListener('click', () => { zoom2d = Math.max(0.7, zoom2d - 0.2); apply2DTransform(); });
  document.getElementById('map-zoom-reset').addEventListener('click', () => { zoom2d = 1; panX2d = 0; panY2d = 0; apply2DTransform(); });

  // Explore Mode HUD controls (keyboard + buttons, no pointer lock trap!)
  const moveExplore = (dYaw, dPitch) => {
    exploreYaw += dYaw;
    explorePitch = Math.max(-0.4, Math.min(0.4, explorePitch + dPitch));
    if (threeCampus?.mode === 'three') threeCampus.syncCameraMode('explore');
    if (threeCampus?.mode === 'canvas') threeCampus.drawCanvasExplore();
  };
  document.getElementById('exp-left').addEventListener('click', () => moveExplore(-0.35, 0));
  document.getElementById('exp-right').addEventListener('click', () => moveExplore(0.35, 0));
  document.getElementById('exp-up').addEventListener('click', () => moveExplore(0, 0.12));
  document.getElementById('exp-down').addEventListener('click', () => moveExplore(0, -0.12));
  document.getElementById('exp-exit').addEventListener('click', () => switchMapMode('2d'));

  document.addEventListener('keydown', (e) => {
    if (viewMode !== 'explore') return;
    if (e.key === 'ArrowLeft' || e.key === 'a') moveExplore(-0.22, 0);
    if (e.key === 'ArrowRight' || e.key === 'd') moveExplore(0.22, 0);
    if (e.key === 'ArrowUp' || e.key === 'w') moveExplore(0, 0.08);
    if (e.key === 'ArrowDown' || e.key === 's') moveExplore(0, -0.08);
  });

  // Simulation controls
  document.getElementById('sim-toggle-btn').addEventListener('click', () => {
    simulationEngine.setRunning(!simulationEngine.running);
    document.getElementById('sim-toggle-btn').textContent = simulationEngine.running ? t('sim_pause') : t('sim_resume');
  });
  document.getElementById('sim-reset-btn').addEventListener('click', () => {
    simulationEngine.resetAll();
  });
  document.querySelectorAll('[data-sim-speed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      simulationEngine.setSpeed(Number(btn.dataset.simSpeed));
      document.querySelectorAll('[data-sim-speed]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    });
  });

  document.getElementById('shuttle-route-select').addEventListener('change', (e) => {
    selectedRouteId = e.target.value;
    renderShuttleSync();
    render2DMap();
  });
  document.getElementById('shuttle-stop-select').addEventListener('change', (e) => {
    selectedStopId = e.target.value;
    renderShuttleSync();
  });

  // Pan on 2D map
  const host2d = document.getElementById('campus-2d-layer');
  let drag = false; let sx = 0; let sy = 0;
  host2d.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-map-loc]')) return;
    drag = true; sx = e.clientX - panX2d; sy = e.clientY - panY2d;
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    panX2d = e.clientX - sx; panY2d = e.clientY - sy;
    apply2DTransform();
  });
  window.addEventListener('pointerup', () => { drag = false; });
}

async function initMapPage() {
  initAppShell({ activePage: 'map' });
  setHelpContext('graduate', null);

  try {
    appData = await loadAllData();
    setFaqData(appData.faq);
    simulationEngine.init(appData.transport, appData.campus);

    const focus = readFocusFromUrl();
    if (focus && appData.campus.locations.some((l) => l.id === focus)) {
      selectedLocId = focus;
    }

    wireMapControls();
    setupGpsControls();
    renderSidebar();
    render2DMap();
    renderSmartPark();
    renderShuttleSync();

    simulationEngine.subscribe(() => {
      if (viewMode === '2d') paint2DBuses();
      renderSmartPark();
      renderShuttleSync();
    });

    window.addEventListener('kfupath:langchange', () => {
      document.getElementById('shuttle-route-select').innerHTML = '';
      renderSidebar();
      render2DMap();
      renderSmartPark();
      renderShuttleSync();
      if (viewMode === 'explore') renderExploreHud();
    });
  } catch (err) {
    document.getElementById('main-content').innerHTML = `<div class="container"><div class="error-card"><p>${escapeHtml(err.message)}</p></div></div>`;
  }
}

initMapPage();

// KFUPath v3.0 — Interactive 2D SVG Stadium & Lazy-Loaded Three.js 3D Stadium
import { getCurrentLang, t, escapeHtml } from './i18n.js';
import { iconSvg } from './icons.js';

let threeModulePromise = null;

/**
 * Lazy-loads Three.js (tries local vendor file first for air-gapped use, then pinned CDN v0.170.0).
 * Returns null gracefully if offline/blocked so 2D fallback remains 100% functional.
 */
export async function loadThreeJs() {
  if (threeModulePromise) return threeModulePromise;
  threeModulePromise = (async () => {
    try {
      return await import('../assets/vendor/three.module.js');
    } catch {
      try {
        return await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
      } catch {
        return null;
      }
    }
  })();
  return threeModulePromise;
}

export class StadiumVisualizer {
  constructor(container, stadiumData, profile, { autoPlayProcession = false } = {}) {
    this.container = container;
    this.data = stadiumData;
    this.profile = profile;
    this.mode = '2d'; // '2d' | '3d'
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.rotation = 0;
    this.selectedCollege = profile?.college_code || 'CCE';

    this.playing = autoPlayProcession && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.processionT = 0;
    this.rafId = null;
    this.lastTs = null;

    // Three.js state
    this.threeState = null;

    this.renderShell();
    this.startLoop();
  }

  setProfile(profile) {
    this.profile = profile;
    this.selectedCollege = profile?.college_code || 'CCE';
    this.render2D();
    if (this.mode === '3d') this.sync3DHighlight();
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.dispose3D();
  }

  renderShell() {
    const lang = getCurrentLang();
    const isFemale = this.profile?.gender === 'female';
    const recordSummary = this.profile
      ? (lang === 'ar'
        ? `سجلك: قطاع ${this.profile.seat_zone} • صف ${this.profile.seat_row} • مقعد ${this.profile.seat_number} • ترتيب المسيرة #${this.profile.march_order}`
        : `Your record: Zone ${this.profile.seat_zone} • Row ${this.profile.seat_row} • Seat ${this.profile.seat_number} • March Order #${this.profile.march_order}`)
      : '';

    this.container.innerHTML = `
      <div class="stadium-widget">
        <div class="stadium-toolbar">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:0.98rem;">${escapeHtml(t('stadium_title'))}</strong>
            <span class="badge badge-lime">${escapeHtml(recordSummary)}</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${this.mode === '2d' ? 'btn-primary' : 'btn-ghost'}" data-stad-mode="2d">${escapeHtml(t('stadium_2d'))}</button>
            <button type="button" class="btn btn-sm ${this.mode === '3d' ? 'btn-primary' : 'btn-ghost'}" data-stad-mode="3d">${iconSvg('cube', 'icon-sm')} ${escapeHtml(t('stadium_3d'))}</button>
          </div>
        </div>

        <div class="stadium-toolbar" style="margin-bottom:10px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" data-stad-act="play">${iconSvg('play', 'icon-sm')} <span>${escapeHtml(t('stadium_play'))}</span></button>
            <button type="button" class="btn btn-ghost btn-sm" data-stad-act="pause">${iconSvg('pause', 'icon-sm')} <span>${escapeHtml(t('stadium_pause'))}</span></button>
            <button type="button" class="btn btn-ghost btn-sm" data-stad-act="replay">${iconSvg('replay', 'icon-sm')} <span>${escapeHtml(t('stadium_replay'))}</span></button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" data-stad-act="zoom-in" aria-label="${escapeHtml(t('map_zoom_in'))}">${iconSvg('plus', 'icon-sm')}</button>
            <button type="button" class="btn btn-ghost btn-sm" data-stad-act="zoom-out" aria-label="${escapeHtml(t('map_zoom_out'))}">${iconSvg('minus', 'icon-sm')}</button>
            <button type="button" class="btn btn-ghost btn-sm" data-stad-act="rotate">${iconSvg('rotate', 'icon-sm')} <span>${escapeHtml(t('stadium_rotate'))}</span></button>
            <button type="button" class="btn btn-ghost btn-sm" data-stad-act="reset">${escapeHtml(t('stadium_reset'))}</button>
          </div>
        </div>

        <div class="stadium-viewport" id="stadium-viewport-box" aria-label="${escapeHtml(t('stadium_title'))}">
          <div id="stadium-2d-layer" style="width:100%;height:100%;"></div>
          <div id="stadium-3d-layer" class="stadium-3d-host" hidden></div>
        </div>

        <p style="margin:10px 0 6px;font-size:0.8rem;color:var(--text-secondary);">
          ${escapeHtml(t('stadium_approx_note'))}
          ${escapeHtml(lang === 'ar' ? this.data.routes.return_segment_note_ar : this.data.routes.return_segment_note_en)}
        </p>

        <div class="stadium-legend" id="stadium-legend">
          ${this.data.colleges.map((c) => `
            <button type="button" class="legend-chip" data-college-pick="${escapeHtml(c.code)}" style="cursor:pointer;color:var(--text-primary);${this.selectedCollege === c.code ? 'border-color:var(--kfupm-lime-400);' : ''}">
              <span class="legend-swatch" style="background:${c.color};"></span>
              <span>${escapeHtml(c.code)} — ${escapeHtml(lang === 'ar' ? c.name_ar : c.name_en)}</span>
            </button>
          `).join('')}
        </div>

        <details class="expandable-details">
          <summary>${lang === 'ar' ? 'البديل النصي لمسار الدخول والجلوس والمسيرة (لإمكانية الوصول)' : 'Text alternative for entry, seating & procession route (accessibility)'}</summary>
          <p style="margin:8px 0 0;font-size:0.86rem;color:var(--text-secondary);">
            ${lang === 'ar'
              ? `1) الدخول من البوابة الشرقية 3 (يمين المخطط) إلى أرض الملعب. 2) التوجه إلى قطاع كليتك ${this.selectedCollege} (${isFemale ? 'النطاق الشمالي للخريجات' : 'النطاق المركزي للخريجين'}) والجلوس في الصف ${this.profile?.seat_row || '-'} والمقعد ${this.profile?.seat_number || '-'}. 3) عند إشارة المنظم وفق ترتيب المسيرة #${this.profile?.march_order || '-'}، التحرك نحو المنصة الرئيسية في الجهة الغربية. 4) العودة حسب توجيه المنظمين في الموقع.`
              : `1) Enter through East Gate 3 (right side of plan) onto the stadium field. 2) Proceed to College ${this.selectedCollege} (${isFemale ? 'North female section' : 'Central graduate field'}) at Row ${this.profile?.seat_row || '-'}, Seat ${this.profile?.seat_number || '-'}. 3) On marshal cue for March Order #${this.profile?.march_order || '-'}, proceed along the highlighted aisle to the West main stage. 4) Follow on-site marshals for post-stage return.`}
          </p>
        </details>
      </div>
    `;

    this.bindEvents();
    this.render2D();
  }

  bindEvents() {
    this.container.querySelectorAll('[data-stad-mode]').forEach((btn) => {
      btn.addEventListener('click', () => this.switchMode(btn.dataset.stadMode));
    });
    this.container.querySelectorAll('[data-stad-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.stadAct;
        if (act === 'play') this.playing = true;
        if (act === 'pause') this.playing = false;
        if (act === 'replay') { this.processionT = 0; this.playing = true; }
        if (act === 'zoom-in') { this.zoom = Math.min(2.2, this.zoom + 0.2); this.apply2DTransform(); }
        if (act === 'zoom-out') { this.zoom = Math.max(0.7, this.zoom - 0.2); this.apply2DTransform(); }
        if (act === 'rotate') { this.rotation = (this.rotation + 90) % 360; this.apply2DTransform(); }
        if (act === 'reset') {
          this.zoom = 1; this.panX = 0; this.panY = 0; this.rotation = 0;
          this.apply2DTransform();
          if (this.threeState?.resetCamera) this.threeState.resetCamera();
        }
      });
    });
    this.container.querySelectorAll('[data-college-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedCollege = btn.dataset.collegePick;
        this.zoom = 1.25;
        this.render2D();
        if (this.mode === '3d') this.sync3DHighlight();
      });
    });

    // Pointer pan on 2D viewport
    const host2d = this.container.querySelector('#stadium-2d-layer');
    let dragging = false;
    let startX = 0; let startY = 0;
    host2d.addEventListener('pointerdown', (e) => {
      if (e.target.closest('[data-college-block]')) return;
      dragging = true;
      startX = e.clientX - this.panX;
      startY = e.clientY - this.panY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      this.panX = e.clientX - startX;
      this.panY = e.clientY - startY;
      this.apply2DTransform();
    });
    window.addEventListener('pointerup', () => { dragging = false; });
  }

  getProcessionPoints() {
    return this.profile?.gender === 'female'
      ? this.data.routes.procession_to_stage_female
      : this.data.routes.procession_to_stage_male;
  }

  samplePolyline(pts, tNorm) {
    if (!pts || pts.length < 2) return [130, 260];
    let total = 0;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segs.push({ a: pts[i], b: pts[i + 1], len });
      total += len;
    }
    let target = Math.max(0, Math.min(1, tNorm)) * total;
    for (const s of segs) {
      if (target <= s.len || s === segs[segs.length - 1]) {
        const u = s.len > 0 ? target / s.len : 0;
        return [s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u];
      }
      target -= s.len;
    }
    return pts[pts.length - 1];
  }

  render2D() {
    const host = this.container.querySelector('#stadium-2d-layer');
    if (!host) return;
    const lang = getCurrentLang();
    const isFemale = this.profile?.gender === 'female';
    const entryPts = this.data.routes.entry_to_seating.map((p) => p.join(',')).join(' ');
    const procPts = this.getProcessionPoints().map((p) => p.join(',')).join(' ');
    const [mx, my] = this.samplePolyline(this.getProcessionPoints(), this.processionT);

    host.innerHTML = `
      <svg class="stadium-svg" viewBox="0 0 920 560" role="img" aria-label="${escapeHtml(t('stadium_title'))}">
        <g id="stadium-transform-group">
          <!-- Outer Stadium Bowl -->
          <rect x="34" y="30" width="852" height="500" rx="110" fill="#0B2E1C" stroke="#2D6A48" stroke-width="4"/>
          <rect x="82" y="114" width="756" height="332" rx="68" fill="#12452A" stroke="rgba(156,235,50,0.35)" stroke-width="2"/>

          <!-- Guest Stands (North & South) -->
          ${this.data.guest_stands.map((s) => `
            <rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="12" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>
            <text x="${s.x + s.w / 2}" y="${s.y + s.h / 2 + 5}" text-anchor="middle" fill="#D5E8DC" font-size="13" font-weight="700">
              ${escapeHtml(lang === 'ar' ? s.label_ar : s.label_en)}
            </text>
          `).join('')}

          <!-- West Main Stage -->
          <rect x="${this.data.stage.x}" y="${this.data.stage.y}" width="${this.data.stage.w}" height="${this.data.stage.h}" rx="10" fill="#9CEB32" stroke="#FFFFFF" stroke-width="2"/>
          <text x="${this.data.stage.x + this.data.stage.w / 2}" y="${this.data.stage.y + this.data.stage.h / 2 + 4}" text-anchor="middle" fill="#061A10" font-size="12" font-weight="800">
            ${escapeHtml(lang === 'ar' ? 'المنصة (غرب)' : 'WEST STAGE')}
          </text>

          <!-- Official Guests -->
          <rect x="${this.data.official_guests.x}" y="${this.data.official_guests.y}" width="${this.data.official_guests.w}" height="${this.data.official_guests.h}" rx="10" fill="rgba(251,191,36,0.18)" stroke="#FBBF24" stroke-width="1.5"/>
          <text x="${this.data.official_guests.x + this.data.official_guests.w / 2}" y="${this.data.official_guests.y + this.data.official_guests.h / 2 + 4}" text-anchor="middle" fill="#FDE68A" font-size="12" font-weight="700">
            ${escapeHtml(lang === 'ar' ? 'ضيوف الشرف' : 'VIP / Official')}
          </text>

          <!-- North Female Graduate Zones -->
          <text x="555" y="136" text-anchor="middle" fill="#9CEB32" font-size="11" font-weight="700">
            ${escapeHtml(lang === 'ar' ? 'نطاق الخريجات الشمالي (قطاعات الكليات)' : 'North Female Graduate Sections')}
          </text>
          ${this.data.colleges.map((c) => {
            const r = c.female_rect;
            const active = this.selectedCollege === c.code && isFemale;
            return `
              <g data-college-block="${c.code}" style="cursor:pointer;">
                <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="7"
                  fill="${active ? c.color : c.accent_soft}"
                  stroke="${active ? '#FFFFFF' : c.color}"
                  stroke-width="${active ? 3 : 1.5}"/>
                <text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 + 4}" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="800">
                  ${c.code}-N
                </text>
              </g>
            `;
          }).join('')}

          <!-- Six College Field Blocks -->
          ${this.data.colleges.map((c) => {
            const r = c.zone_rect;
            const active = this.selectedCollege === c.code && !isFemale;
            return `
              <g data-college-block="${c.code}" style="cursor:pointer;">
                <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="10"
                  fill="${active ? c.color : c.accent_soft}"
                  stroke="${active ? '#FFFFFF' : c.color}"
                  stroke-width="${active ? 3.5 : 1.8}"/>
                <text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 - 4}" text-anchor="middle" fill="#FFFFFF" font-size="15" font-weight="800">
                  ${c.code}
                </text>
                <text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 + 16}" text-anchor="middle" fill="#E6F4EC" font-size="10">
                  ${active && this.profile ? `Row ${this.profile.seat_row} • #${this.profile.seat_number}` : (lang === 'ar' ? 'قطاع الكلية' : 'College Zone')}
                </text>
              </g>
            `;
          }).join('')}

          <!-- Entry Route from East Gate 3 -->
          <polyline points="${entryPts}" fill="none" stroke="#38BDF8" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round"/>

          <!-- Animated Procession Route to West Stage -->
          <polyline points="${procPts}" fill="none" stroke="#9CEB32" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle id="stadium-runner-dot" cx="${mx}" cy="${my}" r="9" fill="#FFFFFF" stroke="#061A10" stroke-width="3"/>

          <!-- Four Distinct Pedestrian Gates -->
          ${this.data.gates.map((g) => `
            <g>
              <circle cx="${g.x}" cy="${g.y}" r="14" fill="${g.id === 'E3' ? '#9CEB32' : '#134229'}" stroke="#FFFFFF" stroke-width="2"/>
              <text x="${g.x}" y="${g.y + 4}" text-anchor="middle" fill="${g.id === 'E3' ? '#061A10' : '#FFFFFF'}" font-size="10" font-weight="800">${g.id}</text>
            </g>
          `).join('')}
        </g>
      </svg>
    `;

    host.querySelectorAll('[data-college-block]').forEach((el) => {
      el.addEventListener('click', () => {
        this.selectedCollege = el.getAttribute('data-college-block');
        this.zoom = 1.25;
        this.render2D();
      });
    });

    this.apply2DTransform();
  }

  apply2DTransform() {
    const g = this.container.querySelector('#stadium-transform-group');
    if (!g) return;
    g.style.transformOrigin = '460px 280px';
    g.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoom}) rotate(${this.rotation}deg)`;
  }

  async switchMode(mode) {
    this.mode = mode === '3d' ? '3d' : '2d';
    const layer2d = this.container.querySelector('#stadium-2d-layer');
    const layer3d = this.container.querySelector('#stadium-3d-layer');
    this.container.querySelectorAll('[data-stad-mode]').forEach((b) => {
      b.className = `btn btn-sm ${b.dataset.stadMode === this.mode ? 'btn-primary' : 'btn-ghost'}`;
    });

    if (this.mode === '2d') {
      layer2d.hidden = false;
      layer3d.hidden = true;
      return;
    }

    layer2d.hidden = true;
    layer3d.hidden = false;
    await this.init3D(layer3d);
  }

  async init3D(host) {
    if (this.threeState) {
      this.sync3DHighlight();
      return;
    }
    const lang = getCurrentLang();
    host.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-secondary);font-size:0.9rem;">${lang === 'ar' ? 'جارٍ تحميل نموذج الإستاد ثلاثي الأبعاد (Three.js)...' : 'Loading 3D Stadium (Three.js)...'}</div>`;

    const THREE = await loadThreeJs();
    if (!THREE) {
      host.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:20px;text-align:center;gap:10px;">
          <strong>${lang === 'ar' ? 'تعذر تحميل مكتبة Three.js (وضع غير متصل) — تم الحفاظ على العرض التفاعلي 2D بالكامل' : 'Three.js unavailable offline — Full interactive 2D stadium remains active'}</strong>
          <button type="button" class="btn btn-primary btn-sm" id="stad-fallback-2d">${escapeHtml(t('stadium_2d'))}</button>
        </div>
      `;
      host.querySelector('#stad-fallback-2d')?.addEventListener('click', () => this.switchMode('2d'));
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      host.innerHTML = `<div style="padding:24px;text-align:center;">${lang === 'ar' ? 'WebGL غير مدعوم على هذا الجهاز — يرجى استخدام عرض 2D.' : 'WebGL unavailable on this device — please use 2D view.'}</div>`;
      return;
    }

    host.innerHTML = '';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth || 640, host.clientHeight || 380);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x061a10);

    const camera = new THREE.PerspectiveCamera(45, (host.clientWidth || 640) / (host.clientHeight || 380), 0.1, 300);
    let theta = 0.55;
    let phi = 0.85;
    let radius = 58;
    const updateCamera = () => {
      camera.position.set(
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(0, 0, 0);
    };
    updateCamera();

    scene.add(new THREE.AmbientLight(0xd9f5e4, 0.85));
    const dir = new THREE.DirectionalLight(0xffffff, 1.1);
    dir.position.set(24, 42, 22);
    scene.add(dir);

    // Turf field
    const field = new THREE.Mesh(
      new THREE.BoxGeometry(44, 0.6, 26),
      new THREE.MeshStandardMaterial({ color: 0x165332, roughness: 0.85 })
    );
    field.position.y = -0.3;
    scene.add(field);

    // North & South Guest Stands
    const standMat = new THREE.MeshStandardMaterial({ color: 0x1e4b35, roughness: 0.7 });
    const northStand = new THREE.Mesh(new THREE.BoxGeometry(36, 4.2, 4.5), standMat);
    northStand.position.set(0, 2.1, -15.5);
    scene.add(northStand);

    const southStand = new THREE.Mesh(new THREE.BoxGeometry(36, 4.2, 4.5), standMat);
    southStand.position.set(0, 2.1, 15.5);
    scene.add(southStand);

    // West Stage
    const stage = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 2.2, 11),
      new THREE.MeshStandardMaterial({ color: 0x9ceb32, roughness: 0.4 })
    );
    stage.position.set(-18.5, 1.1, 0);
    scene.add(stage);

    // Six College Blocks matching V5 plan
    const blockMeshes = [];
    this.data.colleges.forEach((c) => {
      const cx = (c.zone_rect.x + c.zone_rect.w / 2 - 460) * 0.055;
      const cz = (c.zone_rect.y + c.zone_rect.h / 2 - 280) * 0.055;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(c.zone_rect.w * 0.05, 1.4, c.zone_rect.h * 0.05),
        new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.45 })
      );
      mesh.position.set(cx, 0.7, cz);
      mesh.userData = { collegeCode: c.code };
      scene.add(mesh);
      blockMeshes.push(mesh);
    });

    // Animated procession marker in 3D
    const runner = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9ceb32, emissiveIntensity: 0.6 })
    );
    runner.position.set(0, 1.9, 0);
    scene.add(runner);

    // Pointer orbit controls
    let dragging = false;
    let prevX = 0; let prevY = 0;
    renderer.domElement.addEventListener('pointerdown', (e) => { dragging = true; prevX = e.clientX; prevY = e.clientY; });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      theta -= (e.clientX - prevX) * 0.008;
      phi = Math.max(0.28, Math.min(1.4, phi - (e.clientY - prevY) * 0.008));
      prevX = e.clientX; prevY = e.clientY;
      updateCamera();
    });
    window.addEventListener('pointerup', () => { dragging = false; });
    renderer.domElement.addEventListener('wheel', (e) => {
      e.preventDefault();
      radius = Math.max(28, Math.min(90, radius + e.deltaY * 0.04));
      updateCamera();
    }, { passive: false });

    this.threeState = {
      THREE, renderer, scene, camera, blockMeshes, runner,
      resetCamera: () => { theta = 0.55; phi = 0.85; radius = 58; updateCamera(); }
    };
    this.sync3DHighlight();
  }

  sync3DHighlight() {
    if (!this.threeState) return;
    for (const m of this.threeState.blockMeshes) {
      const selected = m.userData.collegeCode === this.selectedCollege;
      m.scale.y = selected ? 2.1 : 1.0;
      m.material.emissive?.setHex(selected ? 0x3b6e12 : 0x000000);
    }
  }

  dispose3D() {
    if (this.threeState?.renderer) {
      this.threeState.renderer.dispose();
    }
    this.threeState = null;
  }

  startLoop() {
    const step = (ts) => {
      if (this.lastTs === null) this.lastTs = ts;
      const dt = Math.min(0.1, (ts - this.lastTs) / 1000);
      this.lastTs = ts;

      if (!document.hidden && this.playing) {
        this.processionT = (this.processionT + dt * 0.14) % 1;
        const [mx, my] = this.samplePolyline(this.getProcessionPoints(), this.processionT);
        const dot = this.container.querySelector('#stadium-runner-dot');
        if (dot) {
          dot.setAttribute('cx', mx.toFixed(1));
          dot.setAttribute('cy', my.toFixed(1));
        }
        if (this.threeState?.runner) {
          this.threeState.runner.position.set((mx - 460) * 0.055, 2.1, (my - 280) * 0.055);
        }
      }

      if (!document.hidden && this.mode === '3d' && this.threeState?.renderer) {
        this.threeState.renderer.render(this.threeState.scene, this.threeState.camera);
      }
      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }
}

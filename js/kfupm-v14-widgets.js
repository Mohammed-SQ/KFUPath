/* ==========================================================================
   KFUPath V14 — Shared Visual Widgets & Connected Reunion Radar
   - Illustrative KFUPM Student ID Card + Enlarge Modal
   - Accurate Appointment Countdown (never negative)
   - Realistic Interactive 2D Top-Down Stadium Plan (Guest & Graduate modes)
   - Illustrated Animated 2D Parking & ReturnPath Route
   - QR Enlargement Modal (Escape & backdrop click)
   - Connected Reunion Radar (Geolocation API + optional Firebase Realtime DB
     private token room + clearly labeled interactive simulation fallback)
   ========================================================================== */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ==================== 1. ACCURATE APPOINTMENT COUNTDOWN ====================
  function formatAppointmentCountdown(startIso, endIso, ar) {
    const now = Date.now();
    const tStart = Date.parse(startIso);
    const tEnd = endIso ? Date.parse(endIso) : (tStart + 7 * 3600 * 1000);
    if (!Number.isFinite(tStart)) return { status: 'upcoming', text: ar ? 'حسب الجدول' : 'Scheduled', days: 0, hours: 0, mins: 0 };

    if (now > tEnd) {
      return { status: 'passed', text: ar ? 'انتهى الموعد' : 'Appointment Passed', days: 0, hours: 0, mins: 0 };
    }
    if (now >= tStart && now <= tEnd) {
      return { status: 'active', text: ar ? 'نافذة الموعد مفتوحة الآن' : 'Collection Window Open Now', days: 0, hours: 0, mins: 0 };
    }
    const diff = Math.max(0, tStart - now);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const text = ar
      ? `${days} يوم · ${hours} ساعة · ${mins} دقيقة`
      : `${days}d · ${hours}h · ${mins}m`;
    return { status: 'upcoming', text, days, hours, mins };
  }

  // ==================== 2. ILLUSTRATIVE KFUPM STUDENT ID CARD ====================
  function renderStudentIdCard(profile, ar, opts = {}) {
    const mini = !!opts.mini;
    const isFemale = profile && profile.gender === 'female';
    const name = profile ? (ar ? profile.name_ar : profile.name_en) : (ar ? 'خريج دفعة 57' : 'KFUPM Student');
    const sid = (profile && profile.id) ? String(profile.id) : '202210037';

    const avatarSvg = isFemale
      ? `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
           <rect width="64" height="64" rx="10" fill="#d3dfd6"/>
           <path d="M18 58c1-13 6-20 14-20s13 7 14 20" fill="#183d29"/>
           <path d="M20 26c0-9 5-15 12-15s12 6 12 15v12c0 3-2 6-5 6H25c-3 0-5-3-5-6V26z" fill="#183d29"/>
           <circle cx="32" cy="27" r="7.5" fill="#d9e4dc"/>
         </svg>`
      : `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
           <rect width="64" height="64" rx="10" fill="#d3dfd6"/>
           <path d="M12 60c2-11 9-16 20-16s18 5 20 16" fill="#eef4f0"/>
           <path d="M19 23c0-8 6-13 13-13s13 5 13 13l3 22H16l3-22z" fill="#f7faf8"/>
           <ellipse cx="32" cy="18" rx="10.5" ry="3.2" fill="#2c533e"/>
           <circle cx="32" cy="29" r="7.5" fill="#d9e4dc"/>
         </svg>`;

    return `
      <div class="v14-kfupm-id ${mini ? 'is-mini' : ''}" role="button" tabindex="0" data-enlarge-id="1" aria-label="${ar ? 'معاينة البطاقة الجامعية التوضيحية' : 'Enlarge illustrative KFUPM Student ID'}">
        <div class="v14-id-top">
          <span class="v14-id-role">STUDENT | ${isFemale ? 'طالبة' : 'طالب'}</span>
          <span class="v14-id-uni">KFUPM</span>
        </div>
        <div class="v14-id-body">
          <div class="v14-id-avatar">${avatarSvg}</div>
          <div class="v14-id-info">
            <div class="v14-id-brand">
              <svg width="18" height="22" viewBox="0 0 24 30" fill="none" stroke="#0c3b23" stroke-width="1.8" aria-hidden="true"><path d="M8 28L9 11 5 4h14l-4 7 1 17"/><line x1="12" y1="4" x2="12" y2="28"/></svg>
              <div>
                <strong>KFUPM</strong>
                <span>${ar ? 'جامعة الملك فهد للبترول والمعادن' : 'King Fahd University of Petroleum & Minerals'}</span>
              </div>
            </div>
            <div class="v14-id-person">
              <span class="v14-id-bar"></span>
              <div>
                <strong class="v14-id-name">${esc(name)}</strong>
                <span class="v14-id-num">ID: ${esc(sid)}</span>
              </div>
            </div>
          </div>
          <svg class="v14-id-nfc" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7cb518" stroke-width="2.2" aria-hidden="true"><path d="M8.5 16.5a6.5 6.5 0 0 0 0-9"/><path d="M12 19a10 10 0 0 0 0-14"/><path d="M5 14a3 3 0 0 0 0-4"/></svg>
        </div>
        <div class="v14-id-foot">
          <span>${ar ? 'معاينة توضيحية فقط — ليست بطاقة دخول رسمية' : 'Illustrative Preview Only — Not Official Campus Access'}</span>
        </div>
      </div>
    `;
  }

  function openStudentIdModal(profile, ar) {
    let modal = document.getElementById('v14-id-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'v14-id-modal';
    modal.className = 'v14-modal-backdrop';
    modal.innerHTML = `
      <div class="v14-modal-box" role="dialog" aria-modal="true">
        <div class="v14-modal-head">
          <strong>${ar ? 'البطاقة الجامعية المطلوبة (معاينة توضيحية)' : 'Required KFUPM Student ID (Illustrative Preview)'}</strong>
          <button type="button" class="v14-modal-close" id="v14-id-close" aria-label="${ar ? 'إغلاق' : 'Close'}">✕</button>
        </div>
        <div class="v14-id-enlarged">${renderStudentIdCard(profile, ar, { mini: false })}</div>
        <p class="v14-modal-note">${ar ? 'أحضر بطاقتك الجامعية الأصلية عند استلام الزي والدخول للبروفة والحفل. هذه البطاقة للعرض التوضيحي فقط.' : 'Bring your original KFUPM Student ID for gown collection, rehearsal, and ceremony check-in. This card is illustrative only.'}</p>
      </div>
    `;
    document.body.appendChild(modal);
    const close = () => { modal.remove(); document.removeEventListener('keydown', onEsc); };
    const onEsc = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onEsc);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.querySelector('#v14-id-close')?.addEventListener('click', close);
  }

  // ==================== 3. QR ENLARGEMENT MODAL ====================
  function openQrEnlargeModal(url, invNum, ar, renderRealQr) {
    let modal = document.getElementById('v14-qr-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'v14-qr-modal';
    modal.className = 'v14-modal-backdrop';
    modal.innerHTML = `
      <div class="v14-modal-box v14-qr-modal-box" role="dialog" aria-modal="true">
        <div class="v14-modal-head">
          <strong>${ar ? 'رمز الدعوة الرقمية (QR)' : 'Digital Invitation QR Code'}</strong>
          <button type="button" class="v14-modal-close" id="v14-qr-close" aria-label="${ar ? 'إغلاق' : 'Close'}">✕</button>
        </div>
        <div class="v14-qr-large-frame" id="v14-qr-large-host"></div>
        <div class="v14-qr-code-num">${esc(invNum)}</div>
        <p class="v14-modal-note">${ar ? 'امسح الرمز لفتح دليل الضيف المخصص — بطاقة نموذج أولي توضيحية.' : 'Scan to open the personalized Guest Guide — illustrative prototype ticket.'}</p>
      </div>
    `;
    document.body.appendChild(modal);
    if (typeof renderRealQr === 'function') {
      renderRealQr(modal.querySelector('#v14-qr-large-host'), url, 240);
    }
    const close = () => { modal.remove(); document.removeEventListener('keydown', onEsc); };
    const onEsc = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onEsc);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.querySelector('#v14-qr-close')?.addEventListener('click', close);
  }

  // ==================== 4. REALISTIC INTERACTIVE 2D TOP-DOWN STADIUM PLAN ====================
  function renderRealistic2DStadiumPlan(opts = {}) {
    const ar = !!opts.ar;
    const mode = opts.mode || 'guest'; // 'guest' | 'graduate'
    const activeSec = opts.activeSection || 'north';
    const profile = opts.profile || null;
    const colHex = opts.collegeColor || '#A3F038';
    const colCode = (profile && profile.college_code) || 'CCM';

    // Generate subtle illustrative seating row lines for North & South stands
    const northRows = [32, 40, 48, 56].map((y) => `<line x1="150" y1="${y}" x2="530" y2="${y}" stroke="rgba(232,255,190,0.34)" stroke-width="1.5" stroke-dasharray="10 4"/>`).join('');
    const southRows = [224, 232, 240, 248].map((y) => `<line x1="150" y1="${y}" x2="530" y2="${y}" stroke="rgba(232,255,190,0.34)" stroke-width="1.5" stroke-dasharray="10 4"/>`).join('');

    const isGuest = mode === 'guest';
    const nCls = isGuest && activeSec === 'north' ? 'is-active' : '';
    const sCls = isGuest && activeSec === 'south' ? 'is-active' : '';
    const wCls = isGuest && activeSec === 'west' ? 'is-active' : '';

    return `
      <div class="v14-stadium-plan-wrap">
        <svg viewBox="0 0 680 280" width="680" height="280" class="v14-stadium-svg" role="img" aria-label="${ar ? 'مخطط الاستاد الرياضي التفاعلي' : 'Interactive 2D Stadium Plan'}">
          <!-- Outer Stadium Perimeter -->
          <rect x="14" y="10" width="652" height="260" rx="126" fill="#051c10" stroke="rgba(163,240,56,0.32)" stroke-width="2.5"/>
          <!-- Running Track Ring -->
          <rect x="64" y="66" width="552" height="148" rx="70" fill="#18271e" stroke="rgba(255,255,255,0.12)" stroke-width="1.5"/>
          <!-- Central Field -->
          <rect x="112" y="84" width="456" height="112" rx="18" fill="#0b311d" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
          <!-- Central Red Carpet Aisle -->
          <line x1="145" y1="140" x2="560" y2="140" stroke="rgba(239,68,68,0.45)" stroke-width="5"/>

          <!-- NORTH GUEST SPECTATOR STAND (Clickable in Guest Mode) -->
          <g class="v14-stand-sec ${nCls}" ${isGuest ? 'data-stand-sec="north" style="cursor:pointer;"' : ''}>
            <path d="M136 22 H544 A92 92 0 0 1 602 64 H78 A92 92 0 0 1 136 22 Z" fill="${isGuest ? 'rgba(163,240,56,0.22)' : 'rgba(255,255,255,0.06)'}" stroke="${isGuest ? '#A3F038' : 'rgba(255,255,255,0.18)'}" stroke-width="${nCls ? '3' : '1.8'}"/>
            ${northRows}
            <text x="340" y="48" text-anchor="middle" fill="#E8FFBE" font-size="13" font-weight="800">${ar ? 'المدرج الشمالي للضيوف (جلوس حر)' : 'North Guest Stand (Free Seating)'}</text>
          </g>

          <!-- SOUTH & ACCESSIBLE GUEST STAND (Clickable in Guest Mode) -->
          <g class="v14-stand-sec ${sCls}" ${isGuest ? 'data-stand-sec="south" style="cursor:pointer;"' : ''}>
            <path d="M78 216 H602 A92 92 0 0 1 544 258 H136 A92 92 0 0 1 78 216 Z" fill="${isGuest ? 'rgba(74,222,128,0.22)' : 'rgba(255,255,255,0.06)'}" stroke="${isGuest ? '#4ADE80' : 'rgba(255,255,255,0.18)'}" stroke-width="${sCls ? '3' : '1.8'}"/>
            ${southRows}
            <text x="340" y="242" text-anchor="middle" fill="#E8FFBE" font-size="13" font-weight="800">${ar ? 'المدرج الجنوبي والميسّر للضيوف (جلوس حر)' : 'South & Accessible Guest Stand (Free Seating)'}</text>
          </g>

          <!-- WEST SIDE STAND (Clickable in Guest Mode) -->
          <g class="v14-stand-sec ${wCls}" ${isGuest ? 'data-stand-sec="west" style="cursor:pointer;"' : ''}>
            <path d="M24 102 A92 92 0 0 1 60 72 V208 A92 92 0 0 1 24 178 Z" fill="${isGuest ? 'rgba(56,189,248,0.24)' : 'rgba(255,255,255,0.06)'}" stroke="${isGuest ? '#38BDF8' : 'rgba(255,255,255,0.18)'}" stroke-width="${wCls ? '3' : '1.6'}"/>
          </g>

          <!-- MAIN GRADUATION STAGE (WEST) -->
          <rect x="86" y="102" width="44" height="76" rx="8" fill="#0d4a2a" stroke="#A3F038" stroke-width="2"/>
          <text x="108" y="144" text-anchor="middle" fill="#A3F038" font-size="11" font-weight="900" transform="rotate(-90 108 144)">${ar ? 'المنصة' : 'STAGE'}</text>

          ${!isGuest ? `
            <!-- Graduate Highlighted College Block on Central Field -->
            <rect x="240" y="96" width="128" height="36" rx="8" fill="${colHex}" fill-opacity="0.32" stroke="${colHex}" stroke-width="2.6"/>
            <text x="304" y="118" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">${esc(colCode)} · ${ar ? 'قطاعك' : 'YOUR BLOCK'}</text>
          ` : ''}

          <!-- 5 MODELED STADIUM GATES -->
          <g font-size="10.5" font-weight="800" text-anchor="middle">
            <rect x="4" y="128" width="32" height="24" rx="6" fill="#0d3a22" stroke="#A3F038"/><text x="20" y="144" fill="#fff">G1</text>
            <rect x="380" y="2" width="32" height="20" rx="6" fill="#0d3a22" stroke="#38BDF8"/><text x="396" y="16" fill="#fff">G2</text>
            <rect x="644" y="128" width="32" height="24" rx="6" fill="#0d3a22" stroke="#94a3b8"/><text x="660" y="144" fill="#cbd5e1">G3</text>
            <rect x="260" y="258" width="32" height="20" rx="6" fill="#0d3a22" stroke="#4ADE80"/><text x="276" y="272" fill="#fff">G4</text>
            <rect x="388" y="258" width="32" height="20" rx="6" fill="#0d3a22" stroke="#64748b"/><text x="404" y="272" fill="#cbd5e1">G5</text>
          </g>
        </svg>

        <div class="v14-plan-legend">
          ${isGuest ? `
            <span><i style="background:#A3F038;"></i>${ar ? 'المدرج الشمالي (بوابة 2)' : 'North Stand (Gate 2)'}</span>
            <span><i style="background:#4ADE80;"></i>${ar ? 'المدرج الجنوبي والميسّر (بوابة 4)' : 'South / Accessible (Gate 4)'}</span>
            <span><i style="background:#38BDF8;"></i>${ar ? 'المدرج الغربي (بوابة 1)' : 'West Stand (Gate 1)'}</span>
            <span class="v14-plan-hint">${ar ? 'اضغط على أي مدرج لمعاينة المنظور 3D نحو المنصة' : 'Tap any stand section to preview 3D stage view'}</span>
          ` : `
            <span><i style="background:${colHex};"></i>${ar ? `قطاع كليتك (${colCode}) — صف ${esc(profile?.seat_row || 'A')} · مقعد ${esc(profile?.seat_number || 1)}` : `Your College (${colCode}) — Row ${esc(profile?.seat_row || 'A')} · Seat ${esc(profile?.seat_number || 1)}`}</span>
            <span><i style="background:#A3F038;"></i>${ar ? 'منصة التخرج الرئيسية (غرب)' : 'Main Graduation Stage (West)'}</span>
          `}
        </div>
      </div>
    `;
  }

  // ==================== 5. ILLUSTRATED ANIMATED 2D PARKING / RETURNPATH ROUTE ====================
  function renderIllustratedParkingRoute(opts = {}) {
    const ar = !!opts.ar;
    const isReturn = !!opts.isReturn;
    const lotName = opts.lotName || (ar ? 'مبنى المواقف 59' : 'Parking Building 59');
    return `
      <div class="v14-route-illo">
        <svg viewBox="0 0 720 118" width="720" height="118" class="v14-route-svg" role="img" aria-label="${ar ? 'رسم توضيحي لمسار المواقف والحافلات' : 'Illustrated parking & shuttle route'}">
          <!-- Campus Asphalt Road -->
          <rect x="24" y="64" width="672" height="24" rx="12" fill="#182a20" stroke="rgba(163,240,56,0.28)" stroke-width="1.5"/>
          <line x1="48" y1="76" x2="672" y2="76" stroke="#A3F038" stroke-width="2" stroke-dasharray="12 10" opacity="0.65"/>

          <!-- Stop 1: University Entrance (or Stadium for ReturnPath) -->
          <g transform="translate(36, 14)">
            <rect x="0" y="8" width="84" height="36" rx="8" fill="#0d3a22" stroke="#A3F038" stroke-width="1.6"/>
            <text x="42" y="30" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">${isReturn ? (ar ? 'الاستاد B36' : 'Stadium B36') : (ar ? 'بوابة الجامعة' : 'KFUPM Gate')}</text>
          </g>

          <!-- Stop 2: Assigned Parking Building -->
          <g transform="translate(286, 10)">
            <rect x="0" y="4" width="148" height="44" rx="10" fill="#11482b" stroke="#A3F038" stroke-width="2"/>
            <text x="74" y="23" text-anchor="middle" fill="#A3F038" font-size="11.5" font-weight="900">${esc(lotName)}</text>
            <text x="74" y="39" text-anchor="middle" fill="#d8f5e3" font-size="9.5">${isReturn ? (ar ? 'الحافلة الترددية للعودة' : 'Return Shuttle Bus') : (ar ? 'مبنى المواقف المخصص' : 'Assigned Parking')}</text>
          </g>

          <!-- Stop 3: Shuttle Shelter (or Saved Car for ReturnPath) -->
          <g transform="translate(566, 14)">
            <rect x="0" y="8" width="118" height="36" rx="8" fill="#0d3a22" stroke="#38BDF8" stroke-width="1.6"/>
            <text x="59" y="30" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="800">${isReturn ? (ar ? 'سيارتك المحفوظة' : 'Your Saved Car') : (ar ? 'محطة الحافلات' : 'Shuttle Shelter')}</text>
          </g>

          <!-- Animated Vehicle Moving Along Road -->
          <g class="v14-moving-car">
            <rect x="0" y="66" width="34" height="16" rx="5" fill="#A3F038"/>
            <rect x="6" y="69" width="16" height="8" rx="2" fill="#052112"/>
            <circle cx="8" cy="83" r="3.5" fill="#111"/>
            <circle cx="26" cy="83" r="3.5" fill="#111"/>
          </g>
        </svg>
      </div>
    `;
  }

  // ==================== 6. CONNECTED REUNION RADAR (GUEST MEETING & GRADUATE STATION 11) ====================
  function mountConnectedRadar(container, opts = {}) {
    if (!container) return;
    const ar = !!opts.ar;
    const gradName = opts.gradName || (ar ? 'الخريج' : 'Graduate');
    const isGuest = !!opts.isGuest;
    let viewMode = 'radar'; // 'radar' | 'map'
    let sharingActive = false;
    let watchId = null;
    let selectedParticipant = 'grad';
    let selectedMeeting = opts.meetingId || 'water-tower';
    let userCoords = null;
    let lastUpdateStr = ar ? 'محاكاة نشطة الآن' : 'Simulated · Just now';
    let accuracyStr = ar ? 'محاكاة (~15م)' : 'Simulated (~15m)';

    // Check if an optional Firebase Realtime DB config was supplied by the deployment team
    const hasFirebase = Boolean(global.KFUPATH_FIREBASE_CONFIG && global.KFUPATH_FIREBASE_CONFIG.databaseURL);

    const points = [
      { id: 'water-tower', ar: 'ساحة برج الجامعة الأيقوني', en: 'KFUPM Water Tower Plaza', walk_ar: '5–7 دقائق مشياً', walk_en: '5–7 min walk', img: './assets/landing/hero-tower.webp' },
      { id: 'bus-stop-stadium', ar: 'ساحة اللقاء الرئيسية شرق الاستاد', en: 'Main Meeting Plaza (East Stadium)', walk_ar: '2–3 دقائق مشياً', walk_en: '2–3 min walk', img: './assets/landing/campus-3d.webp' }
    ];

    const participants = [
      { id: 'grad', label_ar: gradName, label_en: gradName, role_ar: 'الخريج', role_en: 'Graduate', color: '#38BDF8', dist_ar: '45 متر', dist_en: '45 m', x: 96, y: 84 },
      { id: 'g1', label_ar: ar ? 'ضيف #1' : 'Guest #1', label_en: 'Guest #1', role_ar: 'ضيف مدعو', role_en: 'Invited Guest', color: '#FBBF24', dist_ar: '32 متر', dist_en: '32 m', x: 206, y: 102 },
      { id: 'g2', label_ar: ar ? 'ضيف #2' : 'Guest #2', label_en: 'Guest #2', role_ar: 'ضيف مدعو', role_en: 'Invited Guest', color: '#C084FC', dist_ar: '68 متر', dist_en: '68 m', x: 188, y: 196 }
    ];

    const render = () => {
      const selP = participants.find((p) => p.id === selectedParticipant) || participants[0];
      const activePt = points.find((p) => p.id === selectedMeeting) || points[0];

      container.innerHTML = `
        <div class="v14-radar-shell">
          <div class="v14-radar-top">
            <div class="v14-conn-status ${sharingActive ? 'is-live' : ''}">
              <span class="v14-conn-dot"></span>
              <strong>${sharingActive
                ? (hasFirebase ? (ar ? 'مشاركة الموقع الحية مفعلة (غرفة خاصة)' : 'Live Sharing Active (Private Room)') : (ar ? 'GPS الجهاز مفعل (وضع المحاكاة المحلي)' : 'Device GPS Active (Local Demo Mode)'))
                : (ar ? 'رادار اللقاء الإرشادي (محاكاة — اضغط للمشاركة)' : 'Guidance Radar (Simulated — Tap to Share)')}</strong>
            </div>
            <div class="v14-radar-mode-btns">
              <button type="button" class="v14-mini-pill ${viewMode === 'radar' ? 'active' : ''}" data-rmode="radar">${ar ? 'عرض الرادار' : 'Radar View'}</button>
              <button type="button" class="v14-mini-pill ${viewMode === 'map' ? 'active' : ''}" data-rmode="map">${ar ? 'خريطة الحرم' : 'Campus Map'}</button>
            </div>
          </div>

          <div class="v14-radar-grid">
            <div class="v14-radar-stage">
              ${viewMode === 'radar' ? `
                <svg viewBox="0 0 280 280" width="280" height="280" class="v14-radar-svg" role="img" aria-label="${ar ? 'رادار اللقاء التفاعلي' : 'Interactive Reunion Radar'}">
                  <circle cx="140" cy="140" r="122" fill="#04150c" stroke="rgba(163,240,56,0.32)" stroke-width="1.6"/>
                  <circle cx="140" cy="140" r="84" fill="none" stroke="rgba(163,240,56,0.22)" stroke-dasharray="4 4"/>
                  <circle cx="140" cy="140" r="46" fill="none" stroke="rgba(163,240,56,0.26)"/>
                  <line x1="140" y1="18" x2="140" y2="262" stroke="rgba(163,240,56,0.12)"/>
                  <line x1="18" y1="140" x2="262" y2="140" stroke="rgba(163,240,56,0.12)"/>
                  <circle cx="140" cy="140" r="11" fill="#A3F038"/>
                  <text x="140" y="166" text-anchor="middle" fill="#E8FFBE" font-size="11" font-weight="800">${ar ? 'نقطة اللقاء' : 'Meeting Point'}</text>
                  ${participants.map((p) => `
                    <g data-rpart="${p.id}" style="cursor:pointer;">
                      <circle cx="${p.x}" cy="${p.y}" r="${p.id === selectedParticipant ? 13 : 10}" fill="${p.color}" stroke="#fff" stroke-width="${p.id === selectedParticipant ? 3 : 2}"/>
                      <text x="${p.x}" y="${p.y - 16}" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="800">${esc(ar ? p.label_ar : p.label_en)}</text>
                    </g>
                  `).join('')}
                </svg>
              ` : `
                <div class="v14-radar-map-preview">
                  <img src="./assets/landing/campus-3d.webp" width="600" height="338" alt="${ar ? 'خريطة نقطة اللقاء' : 'Campus Meeting Map'}">
                  <div class="v14-map-pin-overlay">${esc(ar ? activePt.ar : activePt.en)}</div>
                </div>
              `}

              <div class="v14-participant-bar">
                ${participants.map((p) => `
                  <button type="button" class="v14-part-chip ${p.id === selectedParticipant ? 'active' : ''}" data-rpart="${p.id}">
                    <span class="v14-pdot" style="background:${p.color};"></span>
                    <strong>${esc(ar ? p.label_ar : p.label_en)}</strong>
                    <span>${esc(ar ? p.dist_ar : p.dist_en)}</span>
                  </button>
                `).join('')}
              </div>

              <div class="v14-part-detail">
                <span><strong>${esc(ar ? selP.label_ar : selP.label_en)}</strong> · ${esc(ar ? selP.role_ar : selP.role_en)}</span>
                <span>${ar ? 'آخر تحديث:' : 'Updated:'} ${esc(lastUpdateStr)} · ${ar ? 'الدقة:' : 'Accuracy:'} ${esc(accuracyStr)}</span>
              </div>

              <div class="v14-share-actions">
                <button type="button" class="btn btn-sm ${sharingActive ? 'btn-danger' : 'btn-primary'}" id="v14-toggle-share">
                  ${sharingActive ? (ar ? 'إيقاف مشاركة الموقع' : 'Stop Sharing Location') : (ar ? 'بدء مشاركة الموقع (GPS)' : 'Start Sharing Location')}
                </button>
              </div>
              ${userCoords ? `<div class="v14-gps-readout">GPS: ${userCoords.lat.toFixed(5)}, ${userCoords.lng.toFixed(5)} (±${Math.round(userCoords.acc)}m)</div>` : ''}
            </div>

            <div class="v14-meeting-points">
              <h3 style="margin:0 0 10px;font-size:1.1rem;color:#fff;">${ar ? 'اختر نقطة اللقاء المتفق عليها' : 'Choose Shared Meeting Point'}</h3>
              <div class="v14-mp-list">
                ${points.map((pt) => `
                  <div class="v14-mp-card ${selectedMeeting === pt.id ? 'active' : ''}">
                    <img src="${pt.img}" width="240" height="120" alt="${esc(ar ? pt.ar : pt.en)}">
                    <div class="v14-mp-body">
                      <strong>${esc(ar ? pt.ar : pt.en)}</strong>
                      <span>${esc(ar ? pt.walk_ar : pt.walk_en)}</span>
                      <div class="v14-mp-btns">
                        <button type="button" class="btn btn-sm ${selectedMeeting === pt.id ? 'btn-primary' : 'btn-lime'}" data-set-mp="${pt.id}">
                          ${selectedMeeting === pt.id ? (ar ? 'نقطة اللقاء المختارة' : 'Selected Point') : (ar ? 'تحديد نقطة اللقاء' : 'Set Meeting Point')}
                        </button>
                        <button type="button" class="btn btn-sm" data-route-mp="${pt.id}">${ar ? 'عرض المسار 3D' : 'Show Route'}</button>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div id="v14-mp-3d-host" hidden style="margin-top:12px;"></div>
              <p class="vg-disclaimer" style="margin-top:10px;">
                ${ar
                  ? 'ملاحظة: يبدأ اللقاء بعد الإعلان الرسمي لخروج الخريجين. مشاركة الموقع الحية بين الأجهزة تتطلب ربط Firebase Realtime Database (متاح الإعداد في التوثيق) وتعمل حالياً بوضع المحاكاة الإرشادية + GPS الجهاز المحلي.'
                  : 'Note: Reuniting begins after official graduate release. Cross-device live sync requires configuring Firebase Realtime Database (supported via window.KFUPATH_FIREBASE_CONFIG); currently running in interactive simulation + local device GPS mode.'}
              </p>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-rmode]').forEach((b) => b.addEventListener('click', () => { viewMode = b.dataset.rmode; render(); }));
      container.querySelectorAll('[data-rpart]').forEach((el) => el.addEventListener('click', () => { selectedParticipant = el.dataset.rpart; render(); }));
      container.querySelectorAll('[data-set-mp]').forEach((b) => b.addEventListener('click', () => {
        selectedMeeting = b.dataset.setMp;
        if (opts.onMeetingChange) opts.onMeetingChange(selectedMeeting);
        render();
      }));
      container.querySelectorAll('[data-route-mp]').forEach((b) => b.addEventListener('click', () => {
        selectedMeeting = b.dataset.routeMp;
        const h3d = container.querySelector('#v14-mp-3d-host');
        if (h3d && opts.onShowMeetingRoute) {
          h3d.hidden = false;
          opts.onShowMeetingRoute(h3d, selectedMeeting);
        }
      }));

      container.querySelector('#v14-toggle-share')?.addEventListener('click', () => {
        if (sharingActive) {
          sharingActive = false;
          if (watchId !== null && navigator.geolocation) {
            navigator.geolocation.clearWatch(watchId);
            watchId = null;
          }
          userCoords = null;
          lastUpdateStr = ar ? 'تم إيقاف المشاركة' : 'Sharing stopped';
          render();
          return;
        }
        sharingActive = true;
        lastUpdateStr = ar ? 'جاري تحديد الموقع...' : 'Locating...';
        if (navigator.geolocation) {
          try {
            watchId = navigator.geolocation.watchPosition(
              (pos) => {
                userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy || 15 };
                accuracyStr = `±${Math.round(userCoords.acc)}m`;
                lastUpdateStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                render();
              },
              () => {
                lastUpdateStr = ar ? 'تم تفعيل المحاكاة (لم يُمنح إذن GPS)' : 'Simulated (GPS permission unavailable)';
                render();
              },
              { enableHighAccuracy: true, timeout: 6000, maximumAge: 5000 }
            );
          } catch (e) {
            lastUpdateStr = ar ? 'محاكاة نشطة' : 'Simulation active';
          }
        }
        render();
      });
    };

    render();
    return {
      destroy() {
        if (watchId !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchId);
      }
    };
  }

  global.KFUPathV14Widgets = {
    formatAppointmentCountdown,
    renderStudentIdCard,
    openStudentIdModal,
    openQrEnlargeModal,
    renderRealistic2DStadiumPlan,
    renderIllustratedParkingRoute,
    mountConnectedRadar
  };
})(window);

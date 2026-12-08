/* ==========================================================================
   KFUPath V15 — Shared Visual Widgets, Illustrated 2D Routes & Connected Radar
   - Dedicated 3D-Matched Architectural Thumbnails (B54, B60, Gate 3, P59, P2)
   - Illustrative KFUPM Student ID Card + Enlarge Modal
   - Accurate Appointment Countdown (never negative)
   - Detailed Interactive 2D Top-Down Stadium Plan (Guest & 12-Block Graduate modes)
   - Recognizable Illustrated Animated 2D Routes (Parking, Shuttle, Gate, Procession, Return)
   - QR Enlargement Modal (Escape & backdrop click)
   - Connected Reunion Radar (clean participant list + horizontal landscape meeting cards)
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

  // ==================== 1B. DEDICATED ARCHITECTURAL THUMBNAILS (B54, B60, GATE 3, P59, P2) ====================
  function renderLocationThumbSVG(kind, ar) {
    if (kind === 'b54' || kind === 'b60') {
      const code = kind === 'b60' ? 'B60' : 'B54';
      const title = kind === 'b60' ? (ar ? 'مبنى 60' : 'BLDG 60') : (ar ? 'مبنى 54' : 'BLDG 54');
      return `
        <svg viewBox="0 0 260 112" width="260" height="112" class="v15-arch-thumb" role="img" aria-label="${esc(title)}">
          <defs>
            <linearGradient id="sky-${code}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#072214"/><stop offset="100%" stop-color="#0f3d24"/></linearGradient>
          </defs>
          <rect width="260" height="112" fill="url(#sky-${code})"/>
          <!-- Campus Lawn & Plaza -->
          <rect x="0" y="84" width="260" height="28" fill="#184a2d"/>
          <polygon points="36,112 90,84 170,84 224,112" fill="#2d4739"/>
          <!-- Modeled Sandstone Building 54 / 60 Exterior -->
          <rect x="52" y="28" width="156" height="58" rx="4" fill="#d9d1be" stroke="#b9ae95" stroke-width="1.5"/>
          <rect x="46" y="22" width="168" height="9" rx="2" fill="#c7bda7"/>
          <!-- Architectural Windows -->
          <g fill="#123624" opacity="0.82">
            <rect x="64" y="38" width="16" height="22" rx="2"/><rect x="86" y="38" width="16" height="22" rx="2"/>
            <rect x="158" y="38" width="16" height="22" rx="2"/><rect x="180" y="38" width="16" height="22" rx="2"/>
          </g>
          <!-- Emerald Entrance Canopy & Glass Doors -->
          <rect x="108" y="54" width="44" height="32" rx="2" fill="#0b3b22" stroke="#a3f038" stroke-width="1.4"/>
          <rect x="102" y="48" width="56" height="8" rx="2" fill="#0d4f2d" stroke="#a3f038" stroke-width="1"/>
          <line x1="130" y1="56" x2="130" y2="86" stroke="#a3f038" stroke-width="1.2" opacity="0.65"/>
          <!-- Prominent Glowing B54 / B60 Exterior Sign -->
          <rect x="100" y="10" width="60" height="24" rx="5" fill="#062112" stroke="#a3f038" stroke-width="2"/>
          <text x="130" y="26.5" text-anchor="middle" fill="#a3f038" font-size="14" font-weight="900" font-family="sans-serif">${code}</text>
          <!-- Palm Trees -->
          <g transform="translate(24,48)"><rect x="4" y="18" width="4" height="24" fill="#6b5239"/><ellipse cx="6" cy="16" rx="14" ry="5" fill="#2e7d47"/></g>
          <g transform="translate(224,48)"><rect x="4" y="18" width="4" height="24" fill="#6b5239"/><ellipse cx="6" cy="16" rx="14" ry="5" fill="#2e7d47"/></g>
        </svg>`;
    }
    if (kind === 'gate-3') {
      return `
        <svg viewBox="0 0 260 112" width="260" height="112" class="v15-arch-thumb" role="img" aria-label="${ar ? 'البوابة الشرقية 3' : 'East Gate 3'}">
          <rect width="260" height="112" fill="#072214"/>
          <rect x="0" y="84" width="260" height="28" fill="#173b27"/>
          <!-- Stadium Curved Exterior Wall -->
          <path d="M10 30 Q130 16 250 30 V86 H10 Z" fill="#d7cfbc" stroke="#b6ab92" stroke-width="1.5"/>
          <!-- Open Gate 3 Passageway -->
          <rect x="92" y="42" width="76" height="44" rx="4" fill="#051c10" stroke="#a3f038" stroke-width="2"/>
          <rect x="102" y="54" width="56" height="32" fill="#0f4c29"/>
          <!-- Green Field Visible Inside -->
          <polygon points="104,86 114,68 146,68 156,86" fill="#22c55e" opacity="0.55"/>
          <!-- Large GATE 3 Arch Sign -->
          <rect x="82" y="16" width="96" height="24" rx="6" fill="#062112" stroke="#a3f038" stroke-width="2"/>
          <text x="130" y="32" text-anchor="middle" fill="#a3f038" font-size="13.5" font-weight="900" font-family="sans-serif">GATE 3</text>
          <!-- Pedestrian Guides -->
          <line x1="130" y1="88" x2="130" y2="108" stroke="#a3f038" stroke-width="2.5" stroke-dasharray="4 4"/>
        </svg>`;
    }
    if (kind === 'p59' || kind === 'p2') {
      const code = kind === 'p2' ? 'P2' : 'P59';
      return `
        <svg viewBox="0 0 260 112" width="260" height="112" class="v15-arch-thumb" role="img" aria-label="${code}">
          <rect width="260" height="112" fill="#061e12"/>
          <rect x="0" y="84" width="260" height="28" fill="#1a2c23"/>
          <rect x="44" y="24" width="172" height="62" rx="6" fill="#173828" stroke="#a3f038" stroke-width="1.8"/>
          ${kind === 'p59'
            ? `<line x1="56" y1="40" x2="204" y2="40" stroke="#a3f038" stroke-opacity="0.45" stroke-width="2"/>
               <line x1="56" y1="54" x2="204" y2="54" stroke="#a3f038" stroke-opacity="0.45" stroke-width="2"/>
               <line x1="56" y1="68" x2="204" y2="68" stroke="#a3f038" stroke-opacity="0.45" stroke-width="2"/>`
            : `<rect x="60" y="42" width="38" height="34" rx="4" fill="#0c2a1b" stroke="#4ade80"/><rect x="111" y="42" width="38" height="34" rx="4" fill="#0c2a1b" stroke="#4ade80"/><rect x="162" y="42" width="38" height="34" rx="4" fill="#0c2a1b" stroke="#4ade80"/>`}
          <rect x="96" y="10" width="68" height="24" rx="5" fill="#062112" stroke="#a3f038" stroke-width="2"/>
          <text x="130" y="26.5" text-anchor="middle" fill="#a3f038" font-size="14" font-weight="900" font-family="sans-serif">${code}</text>
        </svg>`;
    }
    return '';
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

  // ==================== 4. DETAILED INTERACTIVE 2D TOP-DOWN STADIUM PLAN ====================
  const COLLEGE_BLOCKS = [
    { code: 'CCH', hex: '#D8A800' },
    { code: 'KBS', hex: '#E87722' },
    { code: 'CDB', hex: '#C8102E' },
    { code: 'CCM', hex: '#0085CA' },
    { code: 'CEP', hex: '#7B4B94' },
    { code: 'CPG', hex: '#5A7D36' }
  ];

  function renderRealistic2DStadiumPlan(opts = {}) {
    const ar = !!opts.ar;
    const mode = opts.mode || 'guest'; // 'guest' | 'graduate'
    const activeSec = opts.activeSection || 'north';
    const profile = opts.profile || null;
    const colHex = opts.collegeColor || '#A3F038';
    const colCode = (profile && profile.college_code) || 'CCM';
    const isFemale = Boolean(profile && profile.gender === 'female');
    const rowVal = (profile && (profile.seating_row || profile.seat_row)) || 'A';
    const seatVal = (profile && (profile.seating_seat || profile.seat_number)) || 1;

    const northRows = [30, 38, 46, 54].map((y) => `<line x1="150" y1="${y}" x2="530" y2="${y}" stroke="rgba(232,255,190,0.34)" stroke-width="1.5" stroke-dasharray="10 4"/>`).join('');
    const southRows = [246, 254, 262, 270].map((y) => `<line x1="150" y1="${y}" x2="530" y2="${y}" stroke="rgba(232,255,190,0.34)" stroke-width="1.5" stroke-dasharray="10 4"/>`).join('');

    const isGuest = mode === 'guest';
    const nCls = isGuest && activeSec === 'north' ? 'is-active' : '';
    const sCls = isGuest && activeSec === 'south' ? 'is-active' : '';
    const wCls = isGuest && activeSec === 'west' ? 'is-active' : '';

    // Build all 12 college blocks (6 Male in Front Blue Zone + 6 Female in Rear Pink Zone)
    let twelveBlocksSvg = '';
    if (!isGuest) {
      const renderZone = (gender, xStart, zoneFill, zoneStroke, zoneLabel) => {
        const blocks = COLLEGE_BLOCKS.map((cb, idx) => {
          const row = idx < 3 ? 0 : 1; // 3 above red carpet, 3 below
          const col = idx % 3;
          const bx = xStart + 8 + col * 58;
          const by = row === 0 ? 104 : 162;
          const isMine = (cb.code === colCode) && ((gender === 'female') === isFemale);
          return `
            <g class="v15-col-block ${isMine ? 'is-mine' : 'is-dim'}" ${isMine ? 'data-focus-college="1" style="cursor:pointer;"' : ''}>
              <rect x="${bx}" y="${by}" width="52" height="34" rx="6" fill="${cb.hex}" fill-opacity="${isMine ? '0.92' : '0.26'}" stroke="${isMine ? '#ffffff' : cb.hex}" stroke-width="${isMine ? '2.8' : '1.1'}"/>
              <text x="${bx + 26}" y="${by + (isMine ? 16 : 21)}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="900" opacity="${isMine ? '1' : '0.68'}">${cb.code}</text>
              ${isMine ? `<text x="${bx + 26}" y="${by + 28}" text-anchor="middle" fill="#05180d" font-size="8.5" font-weight="900">${ar ? 'مقعدك' : 'YOU'}</text>` : ''}
            </g>`;
        }).join('');

        return `
          <g>
            <rect x="${xStart}" y="94" width="186" height="112" rx="12" fill="${zoneFill}" stroke="${zoneStroke}" stroke-width="1.6" stroke-dasharray="5 3"/>
            <text x="${xStart + 93}" y="90" text-anchor="middle" fill="${zoneStroke}" font-size="10.5" font-weight="800">${zoneLabel}</text>
            ${blocks}
          </g>`;
      };

      twelveBlocksSvg =
        renderZone('male', 152, 'rgba(37,99,235,0.12)', '#60A5FA', ar ? 'قطاع الطلاب (أزرق · 6 كليات)' : 'Male Section (Blue · 6 Colleges)') +
        renderZone('female', 352, 'rgba(236,72,153,0.12)', '#F472B6', ar ? 'قطاع الطالبات (وردي · 6 كليات)' : 'Female Section (Pink · 6 Colleges)');
    }

    return `
      <div class="v14-stadium-plan-wrap">
        ${!isGuest ? `
          <div class="v15-seat-plan-head">
            <div>
              <strong>${ar ? 'مخطط الجلوس التفصيلي داخل الاستاد (12 قطاع كلية)' : 'Detailed 2D Stadium Seating Plan (12 College Blocks)'}</strong>
              <span>${ar ? 'اضغط على قطاع كليتك المضيء للتركيز المباشر عليه في المشهد ثلاثي الأبعاد' : 'Tap your highlighted college block to focus directly on it in 3D'}</span>
            </div>
            <div class="v15-seat-pill" style="border-color:${colHex};">
              <span style="color:${colHex};font-weight:900;">${esc(colCode)}</span>
              <span>${ar ? `صف ${esc(rowVal)} · مقعد ${esc(seatVal)}` : `Row ${esc(rowVal)} · Seat ${esc(seatVal)}`}</span>
            </div>
          </div>
        ` : ''}

        <svg viewBox="0 0 680 300" width="680" height="300" class="v14-stadium-svg" role="img" aria-label="${ar ? 'مخطط الاستاد الرياضي التفاعلي' : 'Interactive 2D Stadium Plan'}">
          <!-- Outer Stadium Perimeter -->
          <rect x="14" y="10" width="652" height="280" rx="132" fill="#051c10" stroke="rgba(163,240,56,0.34)" stroke-width="2.5"/>
          <!-- Running Track Ring -->
          <rect x="64" y="64" width="552" height="172" rx="78" fill="#18271e" stroke="rgba(255,255,255,0.12)" stroke-width="1.5"/>
          <!-- Central Field -->
          <rect x="108" y="80" width="464" height="140" rx="18" fill="#0b311d" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
          <!-- Central Red Carpet Aisle -->
          <line x1="142" y1="150" x2="564" y2="150" stroke="#ef4444" stroke-width="6" opacity="0.62"/>

          <!-- NORTH GUEST SPECTATOR STAND -->
          <g class="v14-stand-sec ${nCls}" ${isGuest ? 'data-stand-sec="north" style="cursor:pointer;"' : ''}>
            <path d="M136 20 H544 A92 92 0 0 1 602 62 H78 A92 92 0 0 1 136 20 Z" fill="${isGuest ? 'rgba(163,240,56,0.22)' : 'rgba(255,255,255,0.06)'}" stroke="${isGuest ? '#A3F038' : 'rgba(255,255,255,0.18)'}" stroke-width="${nCls ? '3' : '1.6'}"/>
            ${northRows}
            <text x="340" y="46" text-anchor="middle" fill="#E8FFBE" font-size="12.5" font-weight="800">${ar ? 'المدرج الشمالي للضيوف (جلوس حر)' : 'North Guest Stand (Free Seating)'}</text>
          </g>

          <!-- SOUTH & ACCESSIBLE GUEST STAND -->
          <g class="v14-stand-sec ${sCls}" ${isGuest ? 'data-stand-sec="south" style="cursor:pointer;"' : ''}>
            <path d="M78 238 H602 A92 92 0 0 1 544 280 H136 A92 92 0 0 1 78 238 Z" fill="${isGuest ? 'rgba(74,222,128,0.22)' : 'rgba(255,255,255,0.06)'}" stroke="${isGuest ? '#4ADE80' : 'rgba(255,255,255,0.18)'}" stroke-width="${sCls ? '3' : '1.6'}"/>
            ${southRows}
            <text x="340" y="264" text-anchor="middle" fill="#E8FFBE" font-size="12.5" font-weight="800">${ar ? 'المدرج الجنوبي والميسّر للضيوف (جلوس حر)' : 'South & Accessible Guest Stand (Free Seating)'}</text>
          </g>

          <!-- WEST SIDE STAND -->
          <g class="v14-stand-sec ${wCls}" ${isGuest ? 'data-stand-sec="west" style="cursor:pointer;"' : ''}>
            <path d="M24 108 A92 92 0 0 1 60 76 V224 A92 92 0 0 1 24 192 Z" fill="${isGuest ? 'rgba(56,189,248,0.24)' : 'rgba(255,255,255,0.06)'}" stroke="${isGuest ? '#38BDF8' : 'rgba(255,255,255,0.18)'}" stroke-width="${wCls ? '3' : '1.6'}"/>
          </g>

          <!-- MAIN GRADUATION STAGE (WEST) -->
          <rect x="86" y="106" width="48" height="88" rx="8" fill="#0d4a2a" stroke="#A3F038" stroke-width="2.2"/>
          <text x="110" y="154" text-anchor="middle" fill="#A3F038" font-size="11.5" font-weight="900" transform="rotate(-90 110 154)">${ar ? 'المنصة الرئيسية' : 'MAIN STAGE'}</text>

          ${twelveBlocksSvg}

          <!-- 5 MODELED STADIUM GATES -->
          <g font-size="10.5" font-weight="800" text-anchor="middle">
            <rect x="4" y="138" width="32" height="24" rx="6" fill="#0d3a22" stroke="#A3F038"/><text x="20" y="154" fill="#fff">G1</text>
            <rect x="380" y="2" width="32" height="20" rx="6" fill="#0d3a22" stroke="#38BDF8"/><text x="396" y="16" fill="#fff">G2</text>
            <rect x="644" y="138" width="32" height="24" rx="6" fill="#0d3a22" stroke="#A3F038" stroke-width="1.8"/><text x="660" y="154" fill="#A3F038">G3</text>
            <rect x="260" y="278" width="32" height="20" rx="6" fill="#0d3a22" stroke="#4ADE80"/><text x="276" y="292" fill="#fff">G4</text>
            <rect x="388" y="278" width="32" height="20" rx="6" fill="#0d3a22" stroke="#64748b"/><text x="404" y="292" fill="#cbd5e1">G5</text>
          </g>
        </svg>

        <div class="v14-plan-legend">
          ${isGuest ? `
            <span><i style="background:#A3F038;"></i>${ar ? 'المدرج الشمالي (بوابة 2)' : 'North Stand (Gate 2)'}</span>
            <span><i style="background:#4ADE80;"></i>${ar ? 'المدرج الجنوبي والميسّر (بوابة 4)' : 'South / Accessible (Gate 4)'}</span>
            <span><i style="background:#38BDF8;"></i>${ar ? 'المدرج الغربي (بوابة 1)' : 'West Stand (Gate 1)'}</span>
            <span class="v14-plan-hint">${ar ? 'اضغط على أي مدرج لمعاينة المنظور 3D نحو المنصة' : 'Tap any stand section to preview 3D stage view'}</span>
          ` : `
            <span><i style="background:${colHex};"></i>${ar ? `قطاع كليتك (${colCode}) — صف ${esc(rowVal)} · مقعد ${esc(seatVal)}` : `Your College (${colCode}) — Row ${esc(rowVal)} · Seat ${esc(seatVal)}`}</span>
            <span><i style="background:#60A5FA;"></i>${ar ? 'قطاع الطلاب (أمامي)' : 'Male Area (Front)'}</span>
            <span><i style="background:#F472B6;"></i>${ar ? 'قطاع الطالبات (خلفي)' : 'Female Area (Rear)'}</span>
            <span><i style="background:#ef4444;"></i>${ar ? 'الممر الأحمر للمسيرة' : 'Red Carpet Procession'}</span>
          `}
        </div>
      </div>
    `;
  }

  // ==================== 5. RECOGNIZABLE ILLUSTRATED 2D ROUTE ANIMATIONS (STATIONS 6, 7, 8, 10, 11) ====================
  function renderIllustratedStationRoute(kind, opts = {}) {
    const ar = !!opts.ar;
    const lotCode = opts.lotCode || 'P59';
    const lotName = opts.lotName || (ar ? 'مبنى المواقف 59' : 'Parking Building 59');

    if (kind === 'parking' || kind === 'return') {
      const isReturn = kind === 'return';
      return `
        <div class="v14-route-illo ${isReturn ? 'is-compact' : ''}">
          <svg viewBox="0 0 720 132" width="720" height="132" class="v14-route-svg" role="img" aria-label="${ar ? 'مسار المواقف والحافلات التوضيحي' : 'Illustrated parking route'}">
            <!-- Asphalt Road & Lane Dashes -->
            <rect x="24" y="80" width="672" height="28" rx="14" fill="#182a20" stroke="rgba(163,240,56,0.3)" stroke-width="1.5"/>
            <line x1="50" y1="94" x2="670" y2="94" stroke="#A3F038" stroke-width="2.2" stroke-dasharray="14 12" opacity="0.65"/>

            <!-- Landmark 1: KFUPM Entrance Arch (or Stadium for Return) -->
            <g transform="translate(36, 12)">
              ${isReturn
                ? `<rect x="0" y="14" width="96" height="48" rx="22" fill="#0d3a22" stroke="#a3f038" stroke-width="1.8"/>
                   <rect x="18" y="24" width="60" height="28" rx="12" fill="#156338"/>
                   <text x="48" y="42" text-anchor="middle" fill="#e8ffbe" font-size="10.5" font-weight="900">${ar ? 'الاستاد B36' : 'STADIUM'}</text>`
                : `<rect x="4" y="18" width="12" height="44" rx="2" fill="#d7cfbc"/>
                   <rect x="80" y="18" width="12" height="44" rx="2" fill="#d7cfbc"/>
                   <rect x="0" y="12" width="96" height="14" rx="4" fill="#0d4a2a" stroke="#a3f038" stroke-width="1.6"/>
                   <text x="48" y="22.5" text-anchor="middle" fill="#a3f038" font-size="9" font-weight="900">KFUPM</text>
                   <text x="48" y="72" text-anchor="middle" fill="#d8f5e3" font-size="10" font-weight="700">${ar ? 'بوابة الجامعة' : 'Univ. Gate'}</text>`}
            </g>

            <!-- Landmark 2: Multi-Story Parking Building (P59 / P2) -->
            <g transform="translate(304, 8)">
              <rect x="0" y="12" width="112" height="54" rx="7" fill="#143a27" stroke="#a3f038" stroke-width="2"/>
              <line x1="12" y1="28" x2="100" y2="28" stroke="#a3f038" stroke-opacity="0.45" stroke-width="2"/>
              <line x1="12" y1="40" x2="100" y2="40" stroke="#a3f038" stroke-opacity="0.45" stroke-width="2"/>
              <line x1="12" y1="52" x2="100" y2="52" stroke="#a3f038" stroke-opacity="0.45" stroke-width="2"/>
              <rect x="30" y="2" width="52" height="18" rx="4" fill="#062112" stroke="#a3f038" stroke-width="1.6"/>
              <text x="56" y="14.5" text-anchor="middle" fill="#a3f038" font-size="11" font-weight="900">${esc(lotCode)}</text>
              <text x="56" y="78" text-anchor="middle" fill="#e8ffbe" font-size="10" font-weight="800">${esc(lotName)}</text>
            </g>

            <!-- Landmark 3: Glass Bus Shelter (or Saved Car for Return) -->
            <g transform="translate(572, 14)">
              <path d="M6 22 Q54 12 102 22 V60 H6 Z" fill="rgba(56,189,248,0.16)" stroke="#38BDF8" stroke-width="1.8"/>
              <rect x="18" y="28" width="72" height="24" rx="4" fill="#072214" stroke="rgba(56,189,248,0.5)"/>
              <text x="54" y="44" text-anchor="middle" fill="#e0f2fe" font-size="10" font-weight="800">${isReturn ? (ar ? 'سيارتك' : 'YOUR CAR') : (ar ? 'محطة الحافلة' : 'BUS SHELTER')}</text>
            </g>

            <!-- Animated Car / Shuttle Vehicle -->
            <g class="v14-moving-car">
              ${isReturn
                ? `<rect x="0" y="81" width="46" height="19" rx="5" fill="#f8fafc" stroke="#16a34a" stroke-width="1.8"/>
                   <rect x="4" y="84" width="38" height="7" rx="2" fill="#0c3b23"/>
                   <rect x="0" y="92" width="46" height="4" fill="#a3f038"/>
                   <circle cx="10" cy="101" r="4" fill="#111827" stroke="#94a3b8" stroke-width="1.2"/>
                   <circle cx="36" cy="101" r="4" fill="#111827" stroke="#94a3b8" stroke-width="1.2"/>`
                : `<path d="M4 90 L10 81 H28 L35 90 H40 V99 H0 V90 Z" fill="#a3f038"/>
                   <rect x="12" y="83" width="14" height="6" rx="1.5" fill="#062112"/>
                   <circle cx="9" cy="100" r="4" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.2"/>
                   <circle cx="31" cy="100" r="4" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.2"/>`}
            </g>
          </svg>
        </div>`;
    }

    if (kind === 'shuttle') {
      return `
        <div class="v14-route-illo">
          <svg viewBox="0 0 720 132" width="720" height="132" class="v14-route-svg" role="img" aria-label="${ar ? 'مسار الحافلة الترددية' : 'Illustrated shuttle bus route'}">
            <rect x="24" y="80" width="672" height="28" rx="14" fill="#182a20" stroke="rgba(163,240,56,0.3)" stroke-width="1.5"/>
            <line x1="50" y1="94" x2="670" y2="94" stroke="#A3F038" stroke-width="2.2" stroke-dasharray="14 12" opacity="0.65"/>
            <!-- Glass Bus Shelter -->
            <g transform="translate(36, 14)">
              <path d="M4 22 Q54 12 104 22 V60 H4 Z" fill="rgba(56,189,248,0.16)" stroke="#38BDF8" stroke-width="1.8"/>
              <text x="54" y="44" text-anchor="middle" fill="#e0f2fe" font-size="10.5" font-weight="800">${ar ? 'محطة الحافلة' : 'BUS SHELTER'}</text>
            </g>
            <!-- Campus Route Label -->
            <g transform="translate(278, 22)">
              <rect x="0" y="10" width="164" height="32" rx="16" fill="rgba(163,240,56,0.12)" stroke="rgba(163,240,56,0.45)"/>
              <text x="82" y="30" text-anchor="middle" fill="#e8ffbe" font-size="11" font-weight="800">${ar ? 'أسطول 54 حافلة ترددية' : '54-Bus Shuttle Corridor'}</text>
            </g>
            <!-- Stadium Drop-off -->
            <g transform="translate(566, 12)">
              <rect x="0" y="14" width="114" height="48" rx="22" fill="#0d3a22" stroke="#a3f038" stroke-width="2"/>
              <rect x="18" y="24" width="78" height="28" rx="12" fill="#156338"/>
              <text x="57" y="42" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="900">${ar ? 'نزول الاستاد' : 'STADIUM HUB'}</text>
            </g>
            <!-- Animated KFUPM Green/White Shuttle Bus -->
            <g class="v14-moving-car">
              <rect x="0" y="79" width="52" height="21" rx="5" fill="#f8fafc" stroke="#16a34a" stroke-width="2"/>
              <rect x="5" y="83" width="40" height="7" rx="2" fill="#0c3b23"/>
              <rect x="0" y="92" width="52" height="4.5" fill="#a3f038"/>
              <circle cx="12" cy="101" r="4" fill="#111827" stroke="#e2e8f0" stroke-width="1.2"/>
              <circle cx="40" cy="101" r="4" fill="#111827" stroke="#e2e8f0" stroke-width="1.2"/>
            </g>
          </svg>
        </div>`;
    }

    if (kind === 'gate') {
      return `
        <div class="v14-route-illo">
          <svg viewBox="0 0 720 132" width="720" height="132" class="v14-route-svg" role="img" aria-label="${ar ? 'مسار الدخول عبر البوابة 3' : 'Illustrated route to Gate 3'}">
            <!-- Pedestrian Walkway -->
            <rect x="24" y="84" width="672" height="22" rx="11" fill="#1b3526" stroke="rgba(163,240,56,0.34)" stroke-width="1.5"/>
            <line x1="56" y1="95" x2="664" y2="95" stroke="#a3f038" stroke-width="2" stroke-dasharray="8 8" opacity="0.7"/>
            <!-- Walking Graduate Icon -->
            <g transform="translate(54, 16)">
              <circle cx="30" cy="18" r="9" fill="#f1f5f9"/>
              <polygon points="18,12 30,6 42,12 30,17" fill="#0f291c" stroke="#a3f038" stroke-width="1.4"/>
              <path d="M18 58 L22 30 H38 L42 58 Z" fill="#0b3b22" stroke="#a3f038" stroke-width="1.5"/>
              <text x="30" y="72" text-anchor="middle" fill="#e8ffbe" font-size="10" font-weight="800">${ar ? 'الخريج' : 'Graduate'}</text>
            </g>
            <!-- Stadium Gate 3 Arch -->
            <g transform="translate(302, 10)">
              <rect x="0" y="18" width="116" height="50" rx="6" fill="#d7cfbc" stroke="#a3f038" stroke-width="1.8"/>
              <rect x="34" y="34" width="48" height="34" rx="4" fill="#062112" stroke="#a3f038" stroke-width="1.6"/>
              <rect x="24" y="4" width="68" height="22" rx="5" fill="#062112" stroke="#a3f038" stroke-width="1.8"/>
              <text x="58" y="19" text-anchor="middle" fill="#a3f038" font-size="12" font-weight="900">GATE 3</text>
            </g>
            <!-- Stadium Field Interior -->
            <g transform="translate(566, 14)">
              <rect x="0" y="12" width="114" height="50" rx="22" fill="#0d4a2a" stroke="#4ade80" stroke-width="2"/>
              <rect x="16" y="22" width="82" height="30" rx="10" fill="#166534"/>
              <text x="57" y="41" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="900">${ar ? 'أرض الاستاد' : 'FIELD INSIDE'}</text>
            </g>
            <!-- Moving Glowing Walker Dot -->
            <g class="v14-moving-car">
              <circle cx="14" cy="95" r="7" fill="#a3f038" stroke="#062112" stroke-width="2"/>
            </g>
          </svg>
        </div>`;
    }

    // kind === 'procession'
    return `
      <div class="v14-route-illo">
        <svg viewBox="0 0 720 132" width="720" height="132" class="v14-route-svg" role="img" aria-label="${ar ? 'مسار مسيرة التخرج' : 'Illustrated graduation procession'}">
          <!-- Red Carpet Procession Runway -->
          <rect x="24" y="82" width="672" height="24" rx="12" fill="#7f1d1d" stroke="#ef4444" stroke-width="1.6"/>
          <line x1="48" y1="94" x2="672" y2="94" stroke="#fde047" stroke-width="2" stroke-dasharray="10 10" opacity="0.8"/>
          <!-- Step 1: Graduate Lineup -->
          <g transform="translate(36, 16)">
            <rect x="0" y="8" width="112" height="46" rx="10" fill="#0d3a22" stroke="#a3f038" stroke-width="1.6"/>
            <text x="56" y="35" text-anchor="middle" fill="#e8ffbe" font-size="11" font-weight="800">${ar ? 'اصطفاف الكلية' : 'College Lineup'}</text>
          </g>
          <!-- Step 2: Central Red Carpet -->
          <g transform="translate(220, 16)">
            <rect x="0" y="8" width="116" height="46" rx="10" fill="#450a0a" stroke="#ef4444" stroke-width="1.6"/>
            <text x="58" y="35" text-anchor="middle" fill="#fecaca" font-size="11" font-weight="800">${ar ? 'الممر الأحمر' : 'Red Carpet'}</text>
          </g>
          <!-- Step 3: Graduation Stage -->
          <g transform="translate(406, 12)">
            <rect x="0" y="10" width="122" height="50" rx="10" fill="#0b4627" stroke="#a3f038" stroke-width="2"/>
            <text x="61" y="33" text-anchor="middle" fill="#a3f038" font-size="11.5" font-weight="900">KFUPM STAGE</text>
            <text x="61" y="49" text-anchor="middle" fill="#fff" font-size="9.5">${ar ? 'منصة التكريم' : 'Main Stage'}</text>
          </g>
          <!-- Step 4: Golden Certificate -->
          <g transform="translate(584, 14)">
            <rect x="0" y="10" width="102" height="48" rx="10" fill="#422006" stroke="#facc15" stroke-width="1.8"/>
            <text x="51" y="38" text-anchor="middle" fill="#fef08a" font-size="11" font-weight="900">${ar ? 'استلام الشهادة' : 'Certificate'}</text>
          </g>
          <!-- Moving Graduate Marker -->
          <g class="v14-moving-car">
            <circle cx="14" cy="94" r="7.5" fill="#facc15" stroke="#062112" stroke-width="2"/>
          </g>
        </svg>
      </div>`;
  }

  function renderIllustratedParkingRoute(opts = {}) {
    return renderIllustratedStationRoute(opts.isReturn ? 'return' : 'parking', opts);
  }

  // ==================== 6. CONNECTED REUNION RADAR (STATION 11 TOP FULL-WIDTH & GUEST MEETING) ====================
  function mountConnectedRadar(container, opts = {}) {
    if (!container) return;
    const ar = !!opts.ar;
    const gradName = opts.gradName || (ar ? 'أنت (الخريج)' : 'You');
    let viewMode = 'radar'; // 'radar' | 'map'
    let sharingActive = false;
    let watchId = null;
    let selectedParticipant = 'grad';
    let selectedMeeting = opts.meetingId || 'water-tower';
    let userCoords = null;
    let lastUpdateStr = ar ? 'محاكاة نشطة الآن' : 'Simulated · Live';

    const points = [
      { id: 'water-tower', ar: 'ساحة برج الجامعة', en: 'Water Tower Plaza', walk_ar: '5–7 دقائق مشياً', walk_en: '5–7 min walk', img: './assets/landing/hero-tower.webp' },
      { id: 'bus-stop-stadium', ar: 'ساحة اللقاء الشرقية', en: 'East Meeting Plaza', walk_ar: '2–3 دقائق مشياً', walk_en: '2–3 min walk', img: './assets/landing/campus-3d.webp' }
    ];

    const participants = [
      { id: 'grad', label_ar: ar ? 'أنت (الخريج)' : 'You', label_en: 'You', sub_ar: gradName, sub_en: gradName, color: '#38BDF8', dist_ar: '45 متر', dist_en: '45 m', x: 96, y: 86 },
      { id: 'g1', label_ar: 'ضيف #1', label_en: 'Guest 1', sub_ar: 'ضيف مدعو', sub_en: 'Invited Guest', color: '#FBBF24', dist_ar: '32 متر', dist_en: '32 m', x: 204, y: 102 },
      { id: 'g2', label_ar: 'ضيف #2', label_en: 'Guest 2', sub_ar: 'ضيف مدعو', sub_en: 'Invited Guest', color: '#C084FC', dist_ar: '68 متر', dist_en: '68 m', x: 186, y: 196 }
    ];

    const render = () => {
      const activePt = points.find((p) => p.id === selectedMeeting) || points[0];

      container.innerHTML = `
        <div class="v14-radar-shell v15-radar-shell">
          <div class="v14-radar-top">
            <div class="v14-conn-status ${sharingActive ? 'is-live' : ''}">
              <span class="v14-conn-dot"></span>
              <strong>${sharingActive
                ? (ar ? 'مشاركة موقعك مفعلة (وضع محاكاة + GPS)' : 'Location Sharing Active (Simulated + GPS)')
                : (ar ? 'رادار اللقاء التفاعلي (محاكاة إرشادية)' : 'Interactive Reunion Radar (Simulated)')}</strong>
            </div>
            <div class="v14-radar-mode-btns">
              <button type="button" class="v14-mini-pill ${viewMode === 'radar' ? 'active' : ''}" data-rmode="radar">${ar ? 'عرض الرادار' : 'Radar View'}</button>
              <button type="button" class="v14-mini-pill ${viewMode === 'map' ? 'active' : ''}" data-rmode="map">${ar ? 'خريطة الحرم' : 'Campus Map'}</button>
            </div>
          </div>

          <!-- TOP ROW: LARGE RADAR + CLEAN NON-WRAPPING PARTICIPANT LIST -->
          <div class="v15-radar-main">
            <div class="v15-radar-visual">
              ${viewMode === 'radar' ? `
                <svg viewBox="0 0 280 280" width="280" height="280" class="v14-radar-svg" role="img" aria-label="${ar ? 'رادار اللقاء التفاعلي' : 'Interactive Reunion Radar'}">
                  <circle cx="140" cy="140" r="122" fill="#04150c" stroke="rgba(163,240,56,0.34)" stroke-width="1.8"/>
                  <circle cx="140" cy="140" r="84" fill="none" stroke="rgba(163,240,56,0.22)" stroke-dasharray="4 4"/>
                  <circle cx="140" cy="140" r="46" fill="none" stroke="rgba(163,240,56,0.28)"/>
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
            </div>

            <div class="v15-radar-roster">
              <div class="v15-roster-list">
                ${participants.map((p) => `
                  <button type="button" class="v15-roster-row ${p.id === selectedParticipant ? 'active' : ''}" data-rpart="${p.id}">
                    <span class="v15-roster-left">
                      <span class="v14-pdot" style="background:${p.color};"></span>
                      <strong>${esc(ar ? p.label_ar : p.label_en)}</strong>
                    </span>
                    <span class="v15-roster-dist">${esc(ar ? p.dist_ar : p.dist_en)}</span>
                  </button>
                `).join('')}
              </div>

              <button type="button" class="btn ${sharingActive ? 'btn-danger' : 'btn-primary'} v15-share-btn" id="v14-toggle-share">
                ${sharingActive ? (ar ? 'إيقاف مشاركة الموقع' : 'Stop sharing location') : (ar ? 'بدء مشاركة الموقع' : 'Start sharing location')}
              </button>

              <div class="v15-radar-status-line">
                <span>${esc(lastUpdateStr)}${userCoords ? ` · GPS ±${Math.round(userCoords.acc)}m` : ''}</span>
              </div>
            </div>
          </div>

          <!-- BOTTOM ROW OF RADAR: 2 HORIZONTAL LANDSCAPE MEETING POINT CARDS -->
          <div class="v15-mp-row">
            ${points.map((pt) => `
              <div class="v15-mp-landscape ${selectedMeeting === pt.id ? 'active' : ''}">
                <img src="${pt.img}" width="400" height="160" alt="${esc(ar ? pt.ar : pt.en)}">
                <div class="v15-mp-info">
                  <div class="v15-mp-txt">
                    <strong>${esc(ar ? pt.ar : pt.en)}</strong>
                    <span>${esc(ar ? pt.walk_ar : pt.walk_en)}</span>
                  </div>
                  <div class="v15-mp-actions">
                    <button type="button" class="btn btn-sm ${selectedMeeting === pt.id ? 'btn-primary' : 'btn-lime'}" data-set-mp="${pt.id}">
                      ${selectedMeeting === pt.id ? (ar ? 'مختارة' : 'Selected') : (ar ? 'اختيار' : 'Select')}
                    </button>
                    <button type="button" class="btn btn-sm" data-route-mp="${pt.id}">${ar ? 'عرض المسار' : 'Show route'}</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
          <div id="v14-mp-3d-host" hidden style="margin-top:12px;"></div>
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
        if (opts.onShowMeetingRoute && h3d) {
          h3d.hidden = false;
          opts.onShowMeetingRoute(h3d, selectedMeeting);
        } else if (opts.onOpenMap) {
          opts.onOpenMap(selectedMeeting);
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
          lastUpdateStr = ar ? 'تم إيقاف المشاركة · وضع المحاكاة' : 'Sharing paused · Simulated';
          render();
          return;
        }
        sharingActive = true;
        lastUpdateStr = ar ? 'جاري التحديد...' : 'Locating...';
        if (navigator.geolocation) {
          try {
            watchId = navigator.geolocation.watchPosition(
              (pos) => {
                userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy || 15 };
                lastUpdateStr = ar ? 'GPS الجهاز مفعل' : 'Device GPS active';
                render();
              },
              () => {
                lastUpdateStr = ar ? 'وضع المحاكاة التفاعلي نشط' : 'Interactive simulation active';
                render();
              },
              { enableHighAccuracy: true, timeout: 6000, maximumAge: 5000 }
            );
          } catch (e) {
            lastUpdateStr = ar ? 'وضع المحاكاة التفاعلي نشط' : 'Interactive simulation active';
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
    renderLocationThumbSVG,
    renderStudentIdCard,
    openStudentIdModal,
    openQrEnlargeModal,
    renderRealistic2DStadiumPlan,
    renderIllustratedStationRoute,
    renderIllustratedParkingRoute,
    mountConnectedRadar
  };
})(window);

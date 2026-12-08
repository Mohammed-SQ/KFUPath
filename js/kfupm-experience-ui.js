/* ==========================================================================
   KFUPath V10 — Automatic Cinematic 3D Station Demonstrations (Stations 5–10),
   Visual Station 11 (3 Illustrated Experiences), 12-Stage Graduation Journey,
   GeoGuessr Exploration & 11/11 Final Celebration
   ========================================================================== */
(function (global) {
  'use strict';

  function isAr() { return document.documentElement.lang !== 'en'; }
  function t(ar, en) { return isAr() ? ar : en; }
  function ico(name) { return global.kfupmIco ? global.kfupmIco(name) : ''; }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let activeTimers = [];
  function clearTimers() {
    activeTimers.forEach((id) => clearInterval(id));
    activeTimers = [];
  }

  // ==================== AUTOMATIC CINEMATIC 3D STATION VIEWER (V15 ORDER: CARDS -> 3D -> 2D ROUTE -> EXTRA) ====================
  function createAutoCinematicViewer(host, opts) {
    const id = 'k3d-' + Math.random().toString(36).slice(2, 7);
    const reducedMotion = Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    host.innerHTML = `
      <div class="k3d-station-wrap">
        ${opts.visualCardsHtml || ''}

        <div class="k3d-viewport-box v10-auto-box" id="${id}-box">
          <div class="k3d-canvas-host" id="${id}-canvas"></div>
          <div class="k3d-labels-layer" id="${id}-labels"></div>
          <div class="k3d-loader" id="${id}-loader">
            <div class="glb-spinner"></div>
            <span id="${id}-loadtxt">${t('جاري تحميل المشهد ثلاثي الأبعاد...', 'Loading 3D Campus Scene...')}</span>
          </div>
          <div class="k3d-fallback" id="${id}-fallback" hidden>
            <strong>${t('عرض بديل ثنائي الأبعاد', '2D Fallback View')}</strong>
            <p>${esc(opts.where || '')}</p>
          </div>

          <div class="k3d-v13-caption" id="${id}-simmsg">${esc(opts.initialMsg || '')}</div>
          <button type="button" class="k3d-fs-corner-btn" id="${id}-fs" aria-label="${t('ملء الشاشة', 'Full Screen')}" title="${t('ملء الشاشة', 'Full Screen')}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
          </button>
        </div>

        ${opts.belowRouteHtml || ''}

        <div class="k3d-extra-panel" id="${id}-extra"></div>
      </div>
    `;

    const eng = global.kfupmEngine;
    const canvasHost = host.querySelector(`#${id}-canvas`);
    const labelsHost = host.querySelector(`#${id}-labels`);
    const loaderEl = host.querySelector(`#${id}-loader`);
    const loadTxt = host.querySelector(`#${id}-loadtxt`);
    const fallbackEl = host.querySelector(`#${id}-fallback`);
    const simMsg = host.querySelector(`#${id}-simmsg`);

    function launchAutoSim() {
      eng.setSpeed(1.0);
      eng.startSimulation(opts.simType, opts.profile, {
        autoLoop: !reducedMotion,
        onUpdate: (info) => {
          if (opts.onStepMessage && simMsg) simMsg.textContent = opts.onStepMessage(info.t);
          if (opts.onCustomUpdate) opts.onCustomUpdate(info);
        },
        onComplete: () => {
          if (opts.onComplete) opts.onComplete();
        }
      });
      if (reducedMotion) {
        eng.sim.playing = false;
      }
    }

    const ok = eng.mountTo(canvasHost, {
      labelsEl: labelsHost,
      showLabels: false,
      manualControls: false,
      onLoadProgress: (pct) => {
        if (loadTxt) loadTxt.textContent = t(`جاري تحميل نموذج الحرم 3D... ${pct}%`, `Loading 3D Campus... ${pct}%`);
      },
      onLoadComplete: () => {
        if (loaderEl) loaderEl.hidden = true;
      },
      onLoadFail: () => {
        if (loaderEl) loaderEl.hidden = true;
        if (fallbackEl) fallbackEl.hidden = false;
      }
    });

    if (!ok) {
      if (loaderEl) loaderEl.hidden = true;
      if (fallbackEl) fallbackEl.hidden = false;
    } else {
      launchAutoSim();
    }

    host.querySelector(`#${id}-fs`).addEventListener('click', () => {
      const box = host.querySelector(`#${id}-box`);
      if (!document.fullscreenElement && box.requestFullscreen) box.requestFullscreen();
      else if (document.exitFullscreen) document.exitFullscreen();
    });

    host.querySelectorAll('[data-focus-lm]').forEach((b) => b.addEventListener('click', () => {
      eng.stopSimulation();
      eng.showLandmark(b.dataset.focusLm);
      const vp = host.querySelector(`#${id}-box`);
      if (vp) vp.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }));
    host.querySelectorAll('[data-enlarge-id]').forEach((el) => el.addEventListener('click', () => {
      if (global.KFUPathV14Widgets) global.KFUPathV14Widgets.openStudentIdModal(opts.profile, isAr());
    }));

    return {
      eng, simMsg, launchAutoSim,
      extraPanel: host.querySelector(`#${id}-extra`),
      destroy: () => {
        clearTimers();
        eng.stopSimulation();
      }
    };
  }

  // ==================== STATION 5: AUTOMATIC REHEARSAL EXPERIENCE (4 BALANCED VISUAL CARDS) ====================
  function mountStation5Rehearsal(host, profile, DATA) {
    const ar = isAr();
    const W = global.KFUPathV14Widgets;
    const gBld = profile.gender === 'female' ? 'B60' : 'B54';
    const bldLm = profile.gender === 'female' ? 'b60' : 'b54';
    const rDate = (DATA.config && DATA.config.ceremony && DATA.config.ceremony.rehearsal_date) || '2027-04-14';
    const cd = W ? W.formatAppointmentCountdown(`${rDate}T17:00:00+03:00`, `${rDate}T22:30:00+03:00`, ar) : { text: rDate };
    const miniId = W ? W.renderStudentIdCard(profile, ar, { mini: true }) : '';
    const bldThumb = W ? W.renderLocationThumbSVG(bldLm, ar) : '';
    const gateThumb = W ? W.renderLocationThumbSVG('gate-3', ar) : '';

    const st5Cards = `
      <div class="v14-st-cards-grid v15-cards-4">
        <div class="v14-info-card v15-card-cal">
          <div class="v15-card-ico-row">
            <span class="v15-ico-badge" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a3f038" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </span>
            <span class="v14-ic-lbl">${t('العد التنازلي للبروفة', 'Rehearsal Countdown')}</span>
          </div>
          <strong class="v14-ic-val">${esc(rDate)}</strong>
          <span class="v14-ic-sub">${t('الوصول 04:30 م · البروفة 05:00 م', 'Arrive 4:30 PM · Starts 5:00 PM')}</span>
          <div class="v14-cd-pill ${cd.status || ''}">${esc(cd.text)}</div>
        </div>

        <button type="button" class="v14-info-card v14-ic-click" data-focus-lm="${bldLm}">
          <div class="v14-loc-thumb">${bldThumb}<span>${gBld}</span></div>
          <span class="v14-ic-lbl">${t('مبنى التجمع (اضغط للتركيز 3D)', 'Gathering Building (Tap for 3D)')}</span>
          <strong class="v14-ic-val">${t(profile.gender === 'female' ? 'مبنى 60 (الطالبات)' : 'مبنى 54 (الطلاب)', profile.gender === 'female' ? 'Building 60 (Female)' : 'Building 54 (Male)')}</strong>
        </button>

        <button type="button" class="v14-info-card v14-ic-click" data-focus-lm="gate-3">
          <div class="v14-loc-thumb">${gateThumb}<span>GATE 3</span></div>
          <span class="v14-ic-lbl">${t('بوابة الاستاد (اضغط للتركيز 3D)', 'Stadium Entrance (Tap for 3D)')}</span>
          <strong class="v14-ic-val">${t('البوابة الشرقية 3', 'East Gate 3')}</strong>
        </button>

        <div class="v14-info-card v14-ic-id-wrap">
          <span class="v14-ic-lbl">${t('البطاقة الجامعية (اضغط للتكبير)', 'Required University ID (Tap)')}</span>
          ${miniId}
        </div>
      </div>`;

    const ui = createAutoCinematicViewer(host, {
      visualCardsHtml: st5Cards,
      profile,
      simType: 'rehearsal',
      where: t(`التجمع (${gBld}) ← البوابة الشرقية 3 ← قطاع ${profile.college_code}`, `Gathering (${gBld}) → East Gate 3 → ${profile.college_code} Block`),
      initialMsg: t(`1. الوصول إلى نقطة التجمع (${gBld})...`, `1. Arriving at gathering zone (${gBld})...`),
      onStepMessage: (u) => {
        if (u < 0.25) return t(`1. التجمع والاصطفاف عند ${gBld}`, `1. Gathering & lineup at ${gBld}`);
        if (u < 0.52) return t('2. التوجه مشياً نحو بوابة الاستاد الشرقية 3', '2. Walking toward Stadium East Gate 3');
        if (u < 0.78) return t('3. الدخول عبر الفتحة المعمارية المفتوحة للبوابة 3', '3. Entering through open Gate 3 passageway');
        return t(`4. الوصول إلى قطاع كلية ${profile.college_code} داخل الملعب`, `4. Arriving at ${profile.college_code} seating section`);
      }
    });
    return { destroy: ui.destroy };
  }

  // ==================== STATION 6: AUTOMATIC PARKING DEMONSTRATION ====================
  function mountStation6Parking(host, profile, DATA) {
    const ar = isAr();
    const W = global.KFUPathV14Widgets;
    const parkType = global.getGraduateParkingType(profile);
    const isOutdoor = parkType === 'parking-outdoor';
    const parkCode = isOutdoor ? 'P2' : 'P59';
    const parkLm = isOutdoor ? 'parking-outdoor' : 'parking-4f';
    const parkName = isOutdoor
      ? t('المواقف الخارجية (P2)', 'Outdoor Parking Area (P2)')
      : t('مبنى المواقف 4 أدوار (P59)', '4-Floor Parking Building (P59)');
    const univGate = isOutdoor
      ? t('بوابة الجامعة (جهة المواقف)', 'KFUPM Gate (Parking Side)')
      : t('بوابة الجامعة (جهة الجبل)', 'KFUPM Gate (Mountain Side)');
    const lots = (DATA.parking || []).slice(0, 4);
    const myLot = lots.find((l) => l.code === parkCode) || lots[0] || { initial_ratio: 0.58 };
    const occPct = Math.round((myLot.initial_ratio || 0.58) * 100);

    const st6Cards = `
      <div class="v14-st-cards-grid v15-cards-4">
        <button type="button" class="v14-info-card v14-ic-click" data-focus-lm="${parkLm}">
          <div class="v14-loc-thumb">${W ? W.renderLocationThumbSVG(isOutdoor ? 'p2' : 'p59', ar) : ''}<span>${parkCode}</span></div>
          <span class="v14-ic-lbl">${t('الموقف المخصص (اضغط للتركيز 3D)', 'Assigned Parking (Tap for 3D)')}</span>
          <strong class="v14-ic-val">${esc(parkName)}</strong>
          <div class="v14-cd-pill">${t(`الإشغال التقديري (محاكاة): ${occPct}%`, `Est. Occupancy (Sim): ${occPct}%`)}</div>
        </button>

        <button type="button" class="v14-info-card v14-ic-click" data-focus-lm="${isOutdoor ? 'univ-entrance-parking' : 'univ-entrance-mountain'}">
          <div class="v15-card-ico-row">
            <span class="v15-ico-badge" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a3f038" stroke-width="2"><path d="M3 21V7l9-4 9 4v14"/><path d="M9 21v-6h6v6"/></svg></span>
            <span class="v14-ic-lbl">${t('بوابة الدخول للجامعة', 'University Entrance')}</span>
          </div>
          <strong class="v14-ic-val">${esc(univGate)}</strong>
          <span class="v14-ic-sub">${t('اتبع اللوحات الإرشادية نحو الموقف', 'Follow signage directly to parking')}</span>
        </button>

        <div class="v14-info-card">
          <div class="v15-card-ico-row">
            <span class="v15-ico-badge" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a3f038" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></span>
            <span class="v14-ic-lbl">${t('نافذة الوصول المقترحة', 'Recommended Arrival')}</span>
          </div>
          <strong class="v14-ic-val">${t('04:30 – 05:30 م', '4:30 – 5:30 PM')}</strong>
          <span class="v14-ic-sub">${t('يوم حفل التخرج — دفعة 57', 'Ceremony Day — Batch 57')}</span>
        </div>

        <div class="v14-info-card v14-ic-id-wrap">
          <span class="v14-ic-lbl">${t('البطاقة الجامعية (اضغط للتكبير)', 'KFUPM ID (Tap to Enlarge)')}</span>
          ${W ? W.renderStudentIdCard(profile, ar, { mini: true }) : ''}
        </div>
      </div>`;

    const ui = createAutoCinematicViewer(host, {
      visualCardsHtml: st6Cards,
      belowRouteHtml: W ? W.renderIllustratedStationRoute('parking', { ar, lotCode: parkCode, lotName: parkName }) : '',
      profile,
      simType: 'parking-drive',
      where: `${univGate} → ${parkName}`,
      initialMsg: t('1. دخول بوابة جامعة الملك فهد للبترول والمعادن...', '1. Entering KFUPM University Gate...'),
      onStepMessage: (u) => {
        if (u < 0.28) return t(`1. عبور ${univGate} بالسيارة`, `1. Driving beneath ${univGate}`);
        if (u < 0.80) return t(`2. القيادة عبر شوارع الحرم نحو ${parkName}`, `2. Driving along campus roads to ${parkName}`);
        return t('3. إيقاف السيارة ونزول الخريج باتجاه محطة الحافلة', '3. Car parked — graduate exiting toward bus shelter');
      }
    });

    ui.extraPanel.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
        <div class="k3d-smartpark-grid" style="flex:1;">
          ${lots.map((lot) => {
            const pct = Math.round((lot.initial_ratio || 0.58) * 100);
            const avail = Math.max(20, Math.round((lot.capacity || 800) * (1 - (lot.initial_ratio || 0.58))));
            return `<div class="k3d-sp-card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="color:${lot.color};">${esc(ar ? lot.name_ar : lot.name_en)} (${esc(lot.code)})</strong>
                <span class="badge badge-lime">${pct}%</span>
              </div>
              <div style="font-size:0.78rem;color:var(--text-2);margin-top:4px;">${t('متاح (محاكاة):', 'Available (Sim):')} <strong>${avail}</strong> • ${t('البديل:', 'Alt:')} ${esc(lot.alt || 'P2')}</div>
            </div>`;
          }).join('')}
        </div>
        <button type="button" class="btn btn-lime" id="v10-save-rp">${ico('pin')}<span>${t('حفظ الموقف (ReturnPath)', 'Save Spot (ReturnPath)')}</span></button>
      </div>
    `;
    ui.extraPanel.querySelector('#v10-save-rp').addEventListener('click', () => {
      if (typeof global.saveKFUPathLot === 'function') global.saveKFUPathLot(parkName);
      if (typeof global.showToast === 'function') global.showToast(t(`تم حفظ موقع سيارتك: ${parkName}`, `Saved ReturnPath: ${parkName}`));
    });

    return { destroy: ui.destroy };
  }

  // ==================== STATION 7: AUTOMATIC SHUTTLE BUS DEMONSTRATION ====================
  function mountStation7Shuttle(host, profile) {
    const ar = isAr();
    const W = global.KFUPathV14Widgets;
    const isOutdoor = global.getGraduateParkingType(profile) === 'parking-outdoor';
    const shelterLm = isOutdoor ? 'bus-stop-p2' : 'bus-stop-p4f';
    const shelterName = isOutdoor
      ? t('محطة الحافلات 2 (المواقف P2)', 'Bus Shelter 2 (Outdoor P2)')
      : t('محطة الحافلات 1 (مبنى 59)', 'Bus Shelter 1 (4F Parking)');

    const st7Cards = `
      <div class="v14-st-cards-grid v15-cards-3">
        <button type="button" class="v14-info-card v14-ic-click" data-focus-lm="${shelterLm}">
          <div class="v15-card-ico-row">
            <span class="v15-ico-badge" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a3f038" stroke-width="2"><rect x="3" y="6" width="18" height="11" rx="2"/><path d="M3 11h18M7 17v2M17 17v2"/></svg></span>
            <span class="v14-ic-lbl">${t('محطة الانطلاق (اضغط للتركيز 3D)', 'Pickup Shelter (Tap for 3D)')}</span>
          </div>
          <strong class="v14-ic-val">${esc(shelterName)}</strong>
          <span class="v14-ic-sub">${t('محطة مكيفة قريبة من موقفك', 'Air-conditioned shelter by your lot')}</span>
        </button>

        <div class="v14-info-card" id="st7-live-bus-card">
          <div class="v15-card-ico-row">
            <span class="v15-ico-badge" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a3f038" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></span>
            <span class="v14-ic-lbl">${t('الحافلة القادمة (محاكاة موحدة)', 'Next Shuttle (Simulated)')}</span>
          </div>
          <strong class="v14-ic-val" id="st7-next-busid">BUS 019</strong>
          <div class="v14-cd-pill" id="st7-next-eta">${t('جاري التحديث...', 'Updating...')}</div>
        </div>

        <button type="button" class="v14-info-card v14-ic-click" data-focus-lm="bus-stop-stadium">
          <div class="v15-card-ico-row">
            <span class="v15-ico-badge" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a3f038" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></span>
            <span class="v14-ic-lbl">${t('محطة النزول (اضغط للتركيز 3D)', 'Drop-off Hub (Tap for 3D)')}</span>
          </div>
          <strong class="v14-ic-val">${t('محطة الاستاد (البوابة 3)', 'Stadium East Hub (Gate 3)')}</strong>
          <span class="v14-ic-sub">${t('أسطول 54 حافلة ترددية متواصلة', 'Continuous 54-bus shuttle fleet')}</span>
        </button>
      </div>`;

    const ui = createAutoCinematicViewer(host, {
      visualCardsHtml: st7Cards,
      belowRouteHtml: W ? W.renderIllustratedStationRoute('shuttle', { ar }) : '',
      profile,
      simType: 'shuttle-ride',
      where: `${shelterName} → ${t('محطة الاستاد الشرقية (البوابة 3)', 'Stadium East Hub (Gate 3)')}`,
      initialMsg: t('1. المشي والانتظار عند محطة الحافلة المكيفة...', '1. Waiting at glass-enclosed bus shelter...'),
      onStepMessage: (u) => {
        if (u < 0.18) return t('1. الانتظار في المحطة المكيفة وصعود الحافلة', '1. Waiting at shelter & boarding shuttle');
        if (u < 0.85) return t('2. انطلاق الحافلة عبر شارع الجامعة نحو الاستاد', '2. Shuttle riding along campus boulevard');
        return t('3. الوصول والنزول في محطة الاستاد الشرقية (البوابة 3)', '3. Arrived & exiting at Stadium East Hub (Gate 3)');
      }
    });

    function renderBusCountdown() {
      const buses = ui.eng.getSimulatedBusSchedule(profile);
      const nextBus = buses[0];
      const etaSec = nextBus ? nextBus.etaSec : 90;
      const cd = nextBus && nextBus.arrived
        ? t('وصلت الحافلة للمحطة', 'Bus Arrived at Bay')
        : formatCountdown(etaSec, false, ar);
      const bidEl = host.querySelector('#st7-next-busid');
      const etaEl = host.querySelector('#st7-next-eta');
      if (bidEl && nextBus) bidEl.textContent = nextBus.busId;
      if (etaEl) etaEl.textContent = cd;

      ui.extraPanel.innerHTML = `
        <div class="v9-bus-spotlight">
          <div>
            <span class="badge badge-lime">${ico('bus')} ${esc(nextBus ? nextBus.busId : 'BUS 019')}</span>
            <div class="v9-bus-countdown">${esc(cd)}</div>
          </div>
          <div style="text-align:end;">
            <span class="badge">${t('أسطول 54 حافلة • طوابير ذكية', '54-Bus Fleet • Smart Queues')}</span>
            <div style="font-size:0.74rem;color:var(--text-3);margin-top:4px;">${t('بيانات تشغيلية محاكاة موحدة مع الخريطة', 'Simulated operational data synced with 3D map')}</div>
          </div>
        </div>
      `;
    }
    renderBusCountdown();
    activeTimers.push(setInterval(renderBusCountdown, 1500));

    return { destroy: ui.destroy };
  }

  // ==================== STATION 8: AUTOMATIC STADIUM GATE DEMONSTRATION ====================
  function mountStation8Gates(host, profile) {
    const ar = isAr();
    const W = global.KFUPathV14Widgets;
    const st8Cards = `
      <div class="v14-st-cards-grid v15-cards-3">
        <button type="button" class="v14-info-card v14-ic-click" data-focus-lm="gate-3">
          <div class="v14-loc-thumb">${W ? W.renderLocationThumbSVG('gate-3', ar) : ''}<span>GATE 3</span></div>
          <span class="v14-ic-lbl">${t('مدخل الخريجين (اضغط للتركيز 3D)', 'Graduate Entrance (Tap for 3D)')}</span>
          <strong class="v14-ic-val">${t('البوابة الشرقية 3', 'East Gate 3')}</strong>
        </button>

        <div class="v14-info-card">
          <div class="v15-card-ico-row">
            <span class="v15-ico-badge" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a3f038" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></span>
            <span class="v14-ic-lbl">${t('وقت فتح البوابة', 'Gate Entry Window')}</span>
          </div>
          <strong class="v14-ic-val">${t('06:00 – 07:00 م', '6:00 – 7:00 PM')}</strong>
          <span class="v14-ic-sub">${t('مسار مشاة مفتوح ومباشر إلى أرض الاستاد', 'Direct pedestrian corridor to the field')}</span>
        </div>

        <div class="v14-info-card v14-ic-id-wrap">
          <span class="v14-ic-lbl">${t('بطاقة الخريج الجامعية (اضغط للتكبير)', 'Graduate ID / Pass (Tap)')}</span>
          ${W ? W.renderStudentIdCard(profile, ar, { mini: true }) : ''}
        </div>
      </div>`;

    const ui = createAutoCinematicViewer(host, {
      visualCardsHtml: st8Cards,
      belowRouteHtml: W ? W.renderIllustratedStationRoute('gate', { ar }) : '',
      profile,
      simType: 'gate-entry',
      where: t('بوابة الاستاد 3 (الشرقية — الخريجون)', 'Stadium Gate 3 (East — Graduates)'),
      initialMsg: t('1. التوجه من محطة الحافلات إلى البوابة الشرقية 3...', '1. Walking from bus hub to East Gate 3...'),
      onStepMessage: (u) => {
        if (u < 0.45) return t('1. المشي على الرصيف باتجاه بوابة الاستاد الشرقية 3', '1. Walking along plaza to Stadium East Gate 3');
        return t('2. الدخول عبر الممر المفتوح للبوابة 3 إلى أرض الملعب', '2. Entering open Gate 3 passageway into stadium');
      }
    });

    ui.extraPanel.innerHTML = `
      <div class="v9-gate-hero-strip">
        <div class="v9-gate-num-badge"><span>GATE</span><strong>3</strong></div>
        <div>
          <strong>${t('البوابة الشرقية 3 — مدخل الخريجين المعتمد', 'East Gate 3 — Official Graduate Entrance')}</strong>
          <div style="font-size:0.82rem;color:var(--text-2);">${t('ممر مشاة مفتوح بالكامل يوصلك مباشرة إلى أرض الملعب.', 'Open pedestrian passageway leading straight onto the stadium field.')}</div>
        </div>
      </div>
    `;
    return { destroy: ui.destroy };
  }

  // ==================== STATION 9: AUTOMATIC PERSONALIZED SEATING (SINGLE DETAILED 2D PLAN BELOW 3D) ====================
  function mountStation9Seating(host, profile) {
    const ar = isAr();
    const W = global.KFUPathV14Widgets;
    const theme = global.getCollegeTheme(profile.college_code);
    const isFemale = profile.gender === 'female';
    const genderAr = isFemale ? 'قطاع الطالبات (الوردي)' : 'قطاع الطلاب (الأزرق)';
    const genderEn = isFemale ? 'Female Section (Pink)' : 'Male Section (Blue)';
    const rowVal = profile.seating_row || profile.seat_row || 'A';
    const seatVal = profile.seating_seat || profile.seat_number || 1;

    const st9Cards = `
      <div class="v14-st-cards-grid v15-cards-4">
        <div class="v14-info-card">
          <div class="v14-color-swatch" style="background:${theme.hex};color:${theme.textOn};height:46px;">
            <strong>${esc(theme.code)}</strong>
          </div>
          <span class="v14-ic-lbl">${t('قطاع كليتك الرسمي', 'Assigned College Block')}</span>
          <strong class="v14-ic-val" style="color:${theme.hex};">${esc(ar ? theme.ar : theme.en)}</strong>
        </div>

        <div class="v14-info-card">
          <span class="v14-ic-lbl">${t('المقعد والصف المخصص', 'Your Row & Seat')}</span>
          <strong class="v14-ic-val" style="font-size:1.35rem;color:#a3f038;">${t(`صف ${rowVal} · مقعد ${seatVal}`, `Row ${rowVal} · Seat ${seatVal}`)}</strong>
          <span class="v14-ic-sub">${t('مواجه لمنصة التخرج الرئيسية', 'Facing the Main Graduation Stage')}</span>
        </div>

        <div class="v14-info-card">
          <span class="v14-ic-lbl">${t('القسم داخل الاستاد', 'Stadium Zone')}</span>
          <strong class="v14-ic-val" style="color:${isFemale ? '#F472B6' : '#60A5FA'};">${t(genderAr, genderEn)}</strong>
          <span class="v14-ic-sub">${t('من بين 12 قطاع كلية ملون', 'Out of 12 color-coded college blocks')}</span>
        </div>

        <div class="v14-info-card">
          <span class="v14-ic-lbl">${t('موعد الجلوس المعتمد', 'Be Seated By')}</span>
          <strong class="v14-ic-val">${t('07:30 مساءً', '7:30 PM')}</strong>
          <span class="v14-ic-sub">${t('قبل بدء الحفل بـ 30 دقيقة', '30 mins before ceremony start')}</span>
        </div>
      </div>`;

    const ui = createAutoCinematicViewer(host, {
      visualCardsHtml: st9Cards,
      // NO simplified 2D diagram above 3D! Single detailed 12-block 2D stadium plan BELOW 3D:
      belowRouteHtml: W ? W.renderRealistic2DStadiumPlan({ ar, mode: 'graduate', profile, collegeColor: theme.hex }) : '',
      profile,
      simType: 'find-seat',
      where: t(`${theme.ar} (${theme.code}) • صف ${rowVal} • مقعد ${seatVal}`, `${theme.en} (${theme.code}) • Row ${rowVal} • Seat ${seatVal}`),
      initialMsg: t('1. نظرة جوية على الاستاد ثم التحرك إلى قطاع كليتك...', '1. Stadium overview flying into your college block...'),
      onStepMessage: (u) => {
        if (u < 0.78) return t(`1. التوجه نحو قطاع ${theme.code} (${genderAr})`, `1. Walking to ${theme.code} block (${genderEn})`);
        return t('2. الجلوس في قطاع كليتك مواجهاً لمنصة KFUPath الرئيسية', '2. Seated in your college block facing KFUPath Stage');
      },
      onComplete: () => {
        ui.eng.highlightGraduateCollegeSeats(profile, { stageFirstPerson: true });
      }
    });

    // Clicking the graduate's highlighted college block in the 2D stadium plan focuses the embedded 3D map on it
    host.querySelectorAll('[data-focus-college]').forEach((el) => {
      el.addEventListener('click', () => {
        ui.eng.stopSimulation();
        ui.eng.highlightGraduateCollegeSeats(profile, { stageFirstPerson: false });
        const vp = host.querySelector('.k3d-viewport-box');
        if (vp) vp.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    return { destroy: ui.destroy };
  }

  // ==================== STATION 10: AUTOMATIC GRADUATION PROCESSION ====================
  function mountStation10Procession(host, profile) {
    const ar = isAr();
    const W = global.KFUPathV14Widgets;
    const theme = global.getCollegeTheme(profile.college_code);
    const orderNum = profile.procession_order || 1;

    const st10Cards = `
      <div class="v14-st-cards-grid v15-cards-3">
        <div class="v14-info-card">
          <span class="v14-ic-lbl">${t('ترتيبك في مسيرة الكلية', 'Personal Lineup Order')}</span>
          <strong class="v14-ic-val" style="font-size:1.45rem;color:#a3f038;">#${orderNum}</strong>
          <span class="v14-ic-sub">${esc(ar ? theme.ar : theme.en)} (${esc(theme.code)})</span>
        </div>

        <button type="button" class="v14-info-card v14-ic-click" data-focus-lm="stadium-b36">
          <span class="v14-ic-lbl">${t('مسار المنصة الرئيسية (اضغط للتركيز 3D)', 'Main Stage Route (Tap for 3D)')}</span>
          <strong class="v14-ic-val">${t(`قطاع ${theme.code} ← الممر الأحمر ← المنصة`, `${theme.code} Block → Red Carpet → Stage`)}</strong>
          <span class="v14-ic-sub">${t('استلام الشهادة واللقطة التذكارية', 'Certificate presentation & photo moment')}</span>
        </button>

        <button type="button" class="v14-info-card v14-ic-click" data-focus-lm="gate-1">
          <span class="v14-ic-lbl">${t('بوابة خروج المسيرة (اضغط للتركيز 3D)', 'Procession Exit (Tap for 3D)')}</span>
          <strong class="v14-ic-val">${t('البوابة الغربية 1', 'West Gate 1')}</strong>
          <span class="v14-ic-sub">${t('خروج منظم نحو ساحة اللقاء', 'Organized exit toward reunion plaza')}</span>
        </button>
      </div>`;

    const ui = createAutoCinematicViewer(host, {
      visualCardsHtml: st10Cards,
      belowRouteHtml: W ? W.renderIllustratedStationRoute('procession', { ar }) : '',
      profile,
      simType: 'procession',
      allowSpeed: true,
      where: t(`قطاع ${theme.code} ← الممر المركزي ← منصة KFUPath ← بوابة 1`, `${theme.code} Block → Central Aisle → KFUPath Stage → Exit Gate 1`),
      initialMsg: t(`1. الاصطفاف في قطاع ${theme.code} (#${orderNum})...`, `1. Lining up in ${theme.code} (#${orderNum})...`),
      onStepMessage: (u) => {
        if (u < 0.45) return t(`1. السير في المسيرة الرسمية نحو منصة KFUPath`, `1. Marching in official procession to KFUPath Stage`);
        if (u < 0.68) return t('2. الوصول للمنصة واستلام شهادة التخرج والاحتفال!', '2. Stage arrival, certificate presentation & celebration!');
        return t('3. الخروج المنظم للمسيرة باتجاه البوابة الغربية 1', '3. Exiting along the official route toward West Gate 1');
      }
    });
    return { destroy: ui.destroy };
  }

  // ==================== STATION 11: AFTER THE CEREMONY (TOP FULL-WIDTH RADAR + BOTTOM 2 BALANCED CARDS) ====================
  function mountStation11AfterCeremony(host, profile, opts = {}) {
    const theme = global.getCollegeTheme(profile.college_code);
    const ar = isAr();
    const W = global.KFUPathV14Widgets;
    const savedLot = opts.savedLot || t('مبنى المواقف 4 أدوار · P59', '4-Floor Parking · P59');
    const lotCode = savedLot.includes('P2') ? 'P2' : 'P59';
    const all11Done = !!opts.all11Done;
    const doneCount = Number(opts.doneCount || 0);

    host.innerHTML = `
      <div class="v15-st11-layout">
        <!-- TOP FULL-WIDTH SECTION: MEET YOUR GUESTS -->
        <section class="v15-st11-top-card">
          <div class="v10-panel-head">
            <span class="badge badge-lime">${ico('users')} ${t('1. لقاء ضيوفك', '1. Meet Your Guests')}</span>
            <span style="font-size:0.84rem;color:var(--text-2);">${t('اختر نقطة اللقاء وشارك موقعك مع ضيوفك', 'Pick a meeting point and reunite with your guests')}</span>
          </div>
          <div id="st11-connected-radar"></div>
        </section>

        <!-- BOTTOM 2 BALANCED SIDE-BY-SIDE CARDS (NATURAL HEIGHT) -->
        <div class="v15-st11-bottom-grid">
          <!-- CARD 1: RETURN TO YOUR CAR -->
          <section class="v15-st11-card">
            <div class="v10-panel-head">
              <span class="badge badge-lime">${ico('car')} ${t('2. العودة إلى سيارتك', '2. Return to Your Car')}</span>
              <span style="font-size:0.8rem;color:var(--lime-hi);font-weight:700;">ReturnPath</span>
            </div>
            ${W ? W.renderIllustratedStationRoute('return', { ar, lotCode, lotName: savedLot }) : ''}
            <div class="v15-saved-park-box">
              <span>${t('الموقف المحفوظ', 'Saved parking')}</span>
              <strong>${esc(savedLot)}</strong>
            </div>
            <button type="button" class="btn btn-primary v15-full-btn" id="st11-return-park">
              ${ico('pin')}<span>${t('التوجيه إلى سيارتي', 'Navigate to my car')}</span>
            </button>
          </section>

          <!-- CARD 2: GRADUATION MEMORIES -->
          <section class="v15-st11-card" style="border-color:${theme.border};">
            <div class="v10-panel-head">
              <span class="badge" style="background:${theme.hex};color:${theme.textOn};border:none;">${ico('sparkle')} ${t('3. ذكريات التخرج', '3. Graduation Memories')}</span>
              <span style="font-size:0.8rem;color:var(--text-2);">Batch 57</span>
            </div>
            <div class="v9-char-stage v15-st11-char">
              ${global.renderSaudiGraduateSVG(profile, { celebrating: true })}
            </div>
            <div class="v15-mem-actions">
              <button type="button" class="btn btn-primary v15-full-btn" id="st11-video">${ico('video')}<span>${t('شاهد فيديو تخرجي', 'Watch my graduation video')}</span></button>
              <button type="button" class="btn btn-lime v15-full-btn" id="st11-mem">${ico('download')}<span>${t('تحميل بطاقة ذكرى التخرج', 'Download memory card')}</span></button>
              <button type="button" class="btn v15-full-btn ${all11Done ? 'btn-primary' : 'v15-locked-btn'}" id="st11-celebrate" ${all11Done ? '' : 'disabled'}>
                ${all11Done ? ico('sparkle') : ico('lock')}
                <span>${all11Done ? t('افتح الاحتفال الختامي (11/11)', 'Open final celebration (11/11)') : t(`الاحتفال الختامي · ${doneCount}/11 مكتمل`, `Final celebration · ${doneCount}/11 completed`)}</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    `;

    host.querySelector('#st11-video').addEventListener('click', () => global.openGraduationVideoModal(profile, isAr()));
    host.querySelector('#st11-mem').addEventListener('click', () => global.downloadMemoryCardPNG(profile, isAr()));
    host.querySelector('#st11-return-park').addEventListener('click', () => opts.onOpenMap && opts.onOpenMap(global.getGraduateParkingType(profile)));
    if (W) {
      W.mountConnectedRadar(host.querySelector('#st11-connected-radar'), {
        ar,
        isGuest: false,
        gradName: ar ? profile.name_ar : profile.name_en,
        onOpenMap: (lmId) => opts.onOpenMap && opts.onOpenMap(lmId)
      });
    }
    if (all11Done) {
      host.querySelector('#st11-celebrate').addEventListener('click', () => openFinalCelebrationModal(profile, opts));
    }
    return { destroy: () => {} };
  }

  // ==================== FULL-SCREEN 11/11 FINAL GRADUATION CELEBRATION ====================
  function openFinalCelebrationModal(profile, opts = {}) {
    let modal = document.getElementById('v9-celebration-modal');
    if (modal) modal.remove();
    const theme = global.getCollegeTheme(profile.college_code);
    const ar = isAr();

    modal = document.createElement('div');
    modal.id = 'v9-celebration-modal';
    modal.className = 'v9-celebration-overlay';
    modal.innerHTML = `
      <canvas id="v9-gold-confetti" class="v9-confetti-canvas"></canvas>
      <div class="v9-cel-card" style="border-color:${theme.border};">
        <div class="v9-cel-content">
          <div class="v9-cel-char">
            ${global.renderSaudiGraduateSVG(profile, { celebrating: true })}
          </div>
          <div class="v9-cel-info">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <span class="badge badge-lime">${ico('check')} ${t('إكمال الرحلة 100% (11 / 11)', '100% Journey Complete (11 / 11)')}</span>
              <span class="badge" style="background:${theme.hex};color:${theme.textOn};border:none;">${esc(theme.code)} • BATCH 57</span>
            </div>
            <h1 class="v9-cel-headline">${t('من أول خطوة إلى لحظة الفخر', 'From your first step to your proudest moment')}</h1>
            <h2 class="v9-cel-name">${esc(ar ? profile.name_ar : profile.name_en)}</h2>
            <p class="v9-cel-meta">${esc(ar ? theme.ar : theme.en)} • ${esc(ar ? profile.degree_ar : profile.degree_en)}</p>
            <div class="v9-cel-actions">
              <button type="button" class="btn btn-primary" id="cel-video">${ico('video')}<span>${t('شاهد فيديو تخرجي', 'Watch My Graduation Video')}</span></button>
              <button type="button" class="btn btn-lime" id="cel-mem">${ico('download')}<span>${t('تحميل ذكرى التخرج', 'Download My Graduation Memory')}</span></button>
              <button type="button" class="btn" id="cel-share">${ico('share')}<span>${t('مشاركة إنجازي', 'Share My Achievement')}</span></button>
              <button type="button" class="btn" id="cel-guests">${ico('users')}<span>${t('لقاء ضيوفي', 'Meet My Guests')}</span></button>
              <button type="button" class="btn" id="cel-close">${ico('close')}<span>${t('العودة إلى رحلتي', 'Return to My Journey')}</span></button>
            </div>
            <p class="k3d-sim-disclaimer" style="margin-top:12px;">${t('توضيح: يمثل هذا الإنجاز إتمام خطوات الدليل الرقمي في KFUPath، ولا يُعد وثيقة تخرج أكاديمية رسمية.', 'Disclaimer: Completing this digital guide is not an official academic graduation certification.')}</p>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const canvas = modal.querySelector('#v9-gold-confetti');
    const ctx = canvas.getContext('2d');
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = null;
    if (!reduced) {
      canvas.width = global.innerWidth;
      canvas.height = global.innerHeight;
      const pieces = Array.from({ length: 85 }, (_, i) => ({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height - canvas.height,
        w: 6 + (i % 5) * 2, h: 4 + (i % 3) * 2, vy: 1.4 + (i % 5) * 0.55,
        vx: Math.sin(i) * 0.6, rot: Math.random() * Math.PI * 2,
        col: i % 3 === 0 ? '#D4AF37' : (i % 3 === 1 ? '#F4D573' : theme.hex)
      }));
      const draw = () => {
        rafId = requestAnimationFrame(draw);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of pieces) {
          p.y += p.vy; p.x += p.vx; p.rot += 0.04;
          if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = p.col; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      };
      draw();
    }

    const cleanup = () => { if (rafId) cancelAnimationFrame(rafId); modal.remove(); };
    modal.querySelector('#cel-video').addEventListener('click', () => global.openGraduationVideoModal(profile, isAr()));
    modal.querySelector('#cel-mem').addEventListener('click', () => global.downloadMemoryCardPNG(profile, isAr()));
    modal.querySelector('#cel-share').addEventListener('click', () => {
      const msg = ar
        ? `أتممت رحلة التخرج لدفعة 57 في جامعة الملك فهد للبترول والمعادن عبر KFUPath — ${profile.name_ar}`
        : `I completed my KFUPM Batch 57 Graduation Journey on KFUPath — ${profile.name_en}`;
      global.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });
    modal.querySelector('#cel-guests').addEventListener('click', () => { cleanup(); if (opts.onOpenMap) opts.onOpenMap('water-tower'); });
    modal.querySelector('#cel-close').addEventListener('click', cleanup);
  }

  // ==================== INTERACTIVE 3D BUS STATION PANEL (SHARED 54-BUS SIM) ====================
  let busPanelTimer = null;

  function formatCountdown(etaSec, arrived, ar) {
    if (arrived || etaSec <= 0) return ar ? 'وصلت الحافلة' : 'Bus Arrived';
    const m = Math.floor(etaSec / 60);
    const s = etaSec % 60;
    if (m === 0) return ar ? `${s} ثانية` : `${s} sec`;
    return ar ? `${m} د ${String(s).padStart(2, '0')} ث` : `${m} min ${String(s).padStart(2, '0')} sec`;
  }

  function formatMMSS(etaSec, arrived, ar) {
    if (arrived || etaSec <= 0) return ar ? 'وصلت الآن' : 'ARRIVED';
    const m = Math.floor(etaSec / 60);
    const s = etaSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function closeBusStationPanel() {
    if (busPanelTimer) { clearInterval(busPanelTimer); busPanelTimer = null; }
    const existing = document.getElementById('k3d-bus-station-panel');
    if (existing) existing.remove();
  }

  function openBusStationPanel(stationId, parentEl) {
    closeBusStationPanel();
    const eng = global.kfupmEngine;
    if (!eng || !eng.getStationArrivals) return;
    const host = parentEl || document.getElementById('view-map') || document.body;

    const panel = document.createElement('div');
    panel.id = 'k3d-bus-station-panel';
    panel.className = 'k3d-bus-panel';
    host.appendChild(panel);

    const render = () => {
      if (!document.getElementById('k3d-bus-station-panel')) {
        if (busPanelTimer) { clearInterval(busPanelTimer); busPanelTimer = null; }
        return;
      }
      const ar = isAr();
      const data = eng.getStationArrivals(stationId, 3);
      const next = data.arrivals[0];
      const isTrackingNext = next && eng.trackedBusId === next.busId;

      panel.innerHTML = `
        <div class="k3d-bp-head">
          <div class="k3d-bp-title-wrap">
            <span class="k3d-bp-ico" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><rect x="3" y="6" width="18" height="11" rx="2"/><path d="M3 11h18M7 17v2M17 17v2"/><circle cx="7.5" cy="14" r="1"/><circle cx="16.5" cy="14" r="1"/></svg>
            </span>
            <div>
              <strong class="k3d-bp-name">${esc(ar ? data.name_ar : data.name_en)}</strong>
              <span class="k3d-bp-dest">${t('الوجهة:', 'Destination:')} ${esc(ar ? data.dest_ar : data.dest_en)}</span>
            </div>
          </div>
          <div class="k3d-bp-head-right">
            <span class="k3d-bp-sim-tag">${t('محاكاة 54 حافلة', 'Simulated · 54 Buses')}</span>
            <button type="button" class="k3d-bp-close" id="k3d-bp-close-btn" aria-label="${t('إغلاق', 'Close')}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        </div>
        ${next ? `
          <div class="k3d-bp-next">
            <div class="k3d-bp-metric">
              <span class="k3d-bp-lbl">${t('الحافلة القادمة', 'Next Bus')}</span>
              <strong class="k3d-bp-busid">${esc(next.busId)}</strong>
            </div>
            <div class="k3d-bp-metric k3d-bp-metric-eta">
              <span class="k3d-bp-lbl">${t('وقت الوصول المتوقع', 'Estimated Arrival')}</span>
              <strong class="k3d-bp-eta ${next.arrived ? 'arrived' : ''}">${formatMMSS(next.etaSec, next.arrived, ar)}</strong>
            </div>
          </div>
        ` : ''}
        <div class="k3d-bp-list">
          <div class="k3d-bp-list-hd">${t('الرحلات القادمة (محسوبة من حركة الحافلات)', 'Next 3 Scheduled Arrivals (Live Sim)')}</div>
          ${data.arrivals.map((a) => {
            const trk = eng.trackedBusId === a.busId;
            return `<div class="k3d-bp-row ${a.arrived ? 'is-arrived' : ''}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${a.accentHex}" stroke-width="2" aria-hidden="true"><rect x="3" y="6" width="18" height="11" rx="2"/><path d="M3 11h18M7 17v2M17 17v2"/></svg>
              <strong class="k3d-bp-row-id">${esc(a.busId)}</strong>
              <span class="k3d-bp-row-eta">${formatCountdown(a.etaSec, a.arrived, ar)}</span>
              <button type="button" class="k3d-bp-mini-track ${trk ? 'active' : ''}" data-track-bus="${esc(a.busId)}">${trk ? t('متابع', 'Tracking') : t('تتبع', 'Track')}</button>
            </div>`;
          }).join('')}
        </div>
        ${next ? `
          <div class="k3d-bp-actions" style="margin-top:12px;margin-bottom:0;">
            <button type="button" class="btn ${isTrackingNext ? 'btn-lime' : 'btn-primary'}" id="k3d-bp-track-main" data-track-bus="${esc(next.busId)}" style="min-height:44px;font-weight:800;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>
              <span>${isTrackingNext ? t('إيقاف تتبع الحافلة', 'Stop Tracking Bus') : t('تتبع الحافلة على الخريطة', 'Track Bus on Map')}</span>
            </button>
          </div>
        ` : ''}
      `;

      panel.querySelector('#k3d-bp-close-btn')?.addEventListener('click', () => {
        closeBusStationPanel();
      });
      panel.querySelectorAll('[data-track-bus]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const bid = btn.dataset.trackBus;
          if (eng.trackedBusId === bid) {
            eng.stopTrackingBus();
          } else {
            eng.trackBus(bid);
            if (typeof global.showToast === 'function') {
              global.showToast(ar ? `جاري تتبع ${bid} مباشرة على الخريطة` : `Tracking ${bid} live on the 3D map`);
            }
          }
          render();
        });
      });
    };

    render();
    busPanelTimer = setInterval(render, 1000);
  }

  // ==================== FULL-SCREEN 12-STAGE GRADUATION JOURNEY ====================
  function openFullGraduationJourney(profile) {
    closeBusStationPanel();
    let modal = document.getElementById('k3d-journey-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'k3d-journey-modal';
    modal.className = 'k3d-fullscreen-modal';
    modal.innerHTML = `
      <div class="k3d-fs-topbar">
        <div class="k3d-fs-title-grp">
          <span class="badge badge-lime" id="fj-badge">1 / 12</span>
          <strong id="fj-title">${t('1. دخول جامعة الملك فهد بالسيارة', '1. Enter KFUPM by Car')}</strong>
        </div>
        <div class="k3d-fs-controls">
          <button type="button" class="btn btn-sm" id="fj-prev" aria-label="${t('المرحلة السابقة', 'Previous Stage')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 18 9 12 15 6"/></svg>
            <span>${t('السابق', 'Prev')}</span>
          </button>
          <button type="button" class="btn btn-primary btn-sm" id="fj-play" aria-label="${t('تشغيل أو إيقاف', 'Play or Pause')}">${ico('pause')}</button>
          <button type="button" class="btn btn-sm" id="fj-next" aria-label="${t('المرحلة التالية', 'Next Stage')}">
            <span>${t('التالي', 'Next')}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          <button type="button" class="btn btn-sm" id="fj-restart">${ico('restart')}<span>${t('إعادة', 'Restart')}</span></button>
          <button type="button" class="btn btn-sm" id="fj-spd">1x</button>
          <button type="button" class="btn btn-danger btn-sm" id="fj-exit">${ico('close')}<span>${t('خروج', 'Exit')}</span></button>
        </div>
      </div>
      <div class="k3d-fs-canvas" id="fj-canvas"></div>
      <div class="k3d-fs-bottom">
        <div class="k3d-fs-desc-row">
          <p class="k3d-fs-desc" id="fj-desc">${t('تعبر سيارتك بوابة جامعة الملك فهد للبترول والمعادن الرئيسية.', 'Drive beneath the iconic KFUPM university entrance gate.')}</p>
          <span class="k3d-fs-pct" id="fj-pct">8%</span>
        </div>
        <div class="k3d-fs-progress-track"><div class="k3d-fs-progress-fill" id="fj-bar" style="width:8%;"></div></div>
        <div class="k3d-fs-stages">
          ${global.KFUPM_FULL_JOURNEY_STAGES.map((st, idx) => `<button type="button" class="k3d-stage-pill ${idx === 0 ? 'active' : ''}" data-fj="${idx}" title="${esc(isAr() ? st.ar : st.en)}">${st.id}</button>`).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const eng = global.kfupmEngine;
    // CRITICAL: manualControls: false so Cinematic Follow has exclusive control!
    eng.mountTo(modal.querySelector('#fj-canvas'), { showLabels: false, manualControls: false });

    const badge = modal.querySelector('#fj-badge');
    const titleEl = modal.querySelector('#fj-title');
    const descEl = modal.querySelector('#fj-desc');
    const barEl = modal.querySelector('#fj-bar');
    const pctEl = modal.querySelector('#fj-pct');
    const playBtn = modal.querySelector('#fj-play');
    const spdBtn = modal.querySelector('#fj-spd');
    const pills = modal.querySelectorAll('[data-fj]');

    eng.startSimulation('full-journey', profile, {
      onUpdate: ({ t: u, stageIdx, stageInfo }) => {
        if (stageInfo) {
          badge.textContent = `${stageInfo.id} / 12`;
          titleEl.textContent = isAr() ? stageInfo.ar : stageInfo.en;
          descEl.textContent = isAr() ? stageInfo.desc_ar : stageInfo.desc_en;
        }
        const pct = Math.max(4, Math.round(u * 100));
        barEl.style.width = `${pct}%`;
        if (pctEl) pctEl.textContent = `${pct}%`;
        pills.forEach((p) => {
          const pi = Number(p.dataset.fj);
          p.classList.toggle('active', pi === stageIdx);
          p.classList.toggle('done', pi < stageIdx);
        });
      },
      onComplete: () => { playBtn.innerHTML = ico('play'); }
    });

    playBtn.addEventListener('click', () => { playBtn.innerHTML = eng.togglePlay() ? ico('pause') : ico('play'); });
    modal.querySelector('#fj-prev').addEventListener('click', () => eng.prevJourneyStage());
    modal.querySelector('#fj-next').addEventListener('click', () => eng.skipJourneyStage());
    modal.querySelector('#fj-restart').addEventListener('click', () => { eng.restartSimulation(); playBtn.innerHTML = ico('pause'); });
    spdBtn.addEventListener('click', () => {
      const next = eng.sim.speed === 1 ? 2 : (eng.sim.speed === 2 ? 0.5 : 1);
      eng.setSpeed(next);
      spdBtn.textContent = `${next}x`;
    });
    pills.forEach((p) => p.addEventListener('click', () => eng.jumpToJourneyStage(Number(p.dataset.fj))));
    modal.querySelector('#fj-exit').addEventListener('click', () => {
      eng.stopSimulation();
      modal.remove();
      if (typeof global.refreshCurrentKFUPathView === 'function') global.refreshCurrentKFUPathView();
    });
  }

  // ==================== GEO-GUESSR VIRTUAL CAMPUS EXPLORATION (MANUAL CONTROLS ENABLED!) ====================
  function openExploreOverlay(startLandmarkId) {
    let modal = document.getElementById('k3d-explore-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'k3d-explore-modal';
    modal.className = 'k3d-fullscreen-modal';
    modal.innerHTML = `
      <div class="k3d-fs-topbar">
        <div class="k3d-fs-title-grp">
          <span class="badge badge-lime">${ico('explore')} ${t('استكشاف الحرم الافتراضي', 'Virtual Campus Exploration')}</span>
          <span style="font-size:0.74rem;color:var(--text-2);">${t('تجربة 3D افتراضية (ليست GPS حي أو Street View)', 'Virtual 3D Exploration (Not Live GPS or Street View)')}</span>
        </div>
        <div class="k3d-fs-controls">
          <button type="button" class="btn btn-lime btn-sm" id="exp-exit">${ico('close')}<span>${t('العودة للخريطة الجوية', 'Return to Aerial Map')}</span></button>
        </div>
      </div>
      <div class="k3d-fs-canvas" id="exp-canvas"></div>
      <div class="k3d-explore-teleports">
        <button type="button" class="chip" data-tp="univ-entrance-mountain">${t('بوابة الجبل', 'Mountain Gate')}</button>
        <button type="button" class="chip" data-tp="univ-entrance-parking">${t('بوابة المواقف', 'Parking Gate')}</button>
        <button type="button" class="chip" data-tp="parking-4f">${t('مبنى 59', '4F Parking')}</button>
        <button type="button" class="chip" data-tp="bus-stop-stadium">${t('محطة الاستاد', 'Stadium Bus')}</button>
        <button type="button" class="chip" data-tp="gate-3">${t('بوابة الاستاد 3', 'Gate 3')}</button>
        <button type="button" class="chip" data-tp="stadium-b36">${t('داخل الاستاد', 'Stadium Interior')}</button>
        <button type="button" class="chip" data-tp="water-tower">${t('برج الجامعة', 'Water Tower')}</button>
      </div>
      <div class="k3d-minimap-box">
        <canvas id="exp-minimap" width="132" height="132"></canvas>
        <span class="k3d-minimap-lbl">${t('الموقع الافتراضي', 'Virtual Pos')}</span>
      </div>
      <div class="k3d-dpad">
        <button type="button" class="k3d-dp-btn" data-mv="fwd">▲</button>
        <div style="display:flex;gap:6px;">
          <button type="button" class="k3d-dp-btn" data-mv="left">◀</button>
          <button type="button" class="k3d-dp-btn" data-mv="back">▼</button>
          <button type="button" class="k3d-dp-btn" data-mv="right">▶</button>
        </div>
        <span style="font-size:0.68rem;color:var(--text-2);margin-top:4px;">${t('اسحب للتدوير • WASD للمشي', 'Drag to Look • WASD to Walk')}</span>
      </div>
    `;
    document.body.appendChild(modal);

    const eng = global.kfupmEngine;
    eng.mountTo(modal.querySelector('#exp-canvas'), { showLabels: false, manualControls: true });
    eng.enterExploreMode(startLandmarkId || 'bus-stop-stadium');

    modal.querySelectorAll('[data-tp]').forEach((b) => b.addEventListener('click', () => eng.teleportExplore(b.dataset.tp)));
    const bindHold = (sel, prop, val) => {
      const btn = modal.querySelector(sel);
      if (!btn) return;
      const start = (e) => { e.preventDefault(); eng.touchMove[prop] = val; };
      const stop = () => { eng.touchMove[prop] = 0; };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
      btn.addEventListener('pointercancel', stop);
    };
    bindHold('[data-mv="fwd"]', 'fwd', 1);
    bindHold('[data-mv="back"]', 'fwd', -1);
    bindHold('[data-mv="left"]', 'turn', 1);
    bindHold('[data-mv="right"]', 'turn', -1);

    const mmCanvas = modal.querySelector('#exp-minimap');
    const ctx = mmCanvas.getContext('2d');
    const mmTimer = setInterval(() => {
      const pos = eng.getExploreTelemetry();
      ctx.clearRect(0, 0, 132, 132);
      ctx.fillStyle = '#061a10';
      ctx.fillRect(0, 0, 132, 132);
      const mapX = (x) => 66 + (x / 150) * 58;
      const mapZ = (z) => 66 + (z / 150) * 58;
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(mapX(-72), mapZ(-64), mapX(66) - mapX(-72), mapZ(36) - mapZ(-64));
      ctx.strokeStyle = '#a3f038';
      ctx.beginPath();
      ctx.ellipse(mapX(0), mapZ(-14), 19, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      const px = mapX(pos.x), pz = mapZ(pos.z);
      ctx.fillStyle = 'rgba(163,240,56,0.35)';
      ctx.beginPath();
      ctx.moveTo(px, pz);
      ctx.arc(px, pz, 14, Math.atan2(Math.cos(pos.yaw), Math.sin(pos.yaw)) - 0.45, Math.atan2(Math.cos(pos.yaw), Math.sin(pos.yaw)) + 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c0ff66';
      ctx.beginPath();
      ctx.arc(px, pz, 4, 0, Math.PI * 2);
      ctx.fill();
    }, 100);

    modal.querySelector('#exp-exit').addEventListener('click', () => {
      clearInterval(mmTimer);
      eng.exitExploreMode();
      modal.remove();
      if (typeof global.refreshCurrentKFUPathView === 'function') global.refreshCurrentKFUPathView();
    });
  }

  global.KFUPath3DUI = {
    mountStation5Rehearsal,
    mountStation6Parking,
    mountStation7Shuttle,
    mountStation8Gates,
    mountStation9Seating,
    mountStation10Procession,
    mountStation11AfterCeremony,
    openFinalCelebrationModal,
    openFullGraduationJourney,
    openExploreOverlay,
    openBusStationPanel,
    closeBusStationPanel
  };
})(window);

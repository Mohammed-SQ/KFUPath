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

  // ==================== AUTOMATIC CINEMATIC 3D STATION VIEWER (V13: FULL-SCREEN ICON ONLY) ====================
  function createAutoCinematicViewer(host, opts) {
    const id = 'k3d-' + Math.random().toString(36).slice(2, 7);
    const reducedMotion = Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    host.innerHTML = `
      <div class="k3d-station-wrap">
        ${opts.visualCardsHtml || `<div class="v10-compact-facts">
          <div class="v10-fact-chip"><span>${t('الموقع', 'Where')}</span><strong>${esc(opts.where)}</strong></div>
          <div class="v10-fact-chip"><span>${t('الموعد', 'When')}</span><strong>${esc(opts.when)}</strong></div>
          ${opts.bring ? `<div class="v10-fact-chip"><span>${t('المتطلب', 'Bring')}</span><strong>${esc(opts.bring)}</strong></div>` : ''}
        </div>`}

        ${opts.hintHtml || ''}

        <div class="k3d-viewport-box v10-auto-box" id="${id}-box">
          <div class="k3d-canvas-host" id="${id}-canvas"></div>
          <div class="k3d-labels-layer" id="${id}-labels"></div>
          <div class="k3d-loader" id="${id}-loader">
            <div class="glb-spinner"></div>
            <span id="${id}-loadtxt">${t('جاري تحميل المشهد ثلاثي الأبعاد...', 'Loading 3D Campus Scene...')}</span>
          </div>
          <div class="k3d-fallback" id="${id}-fallback" hidden>
            <strong>${t('عرض بديل ثنائي الأبعاد', '2D Fallback View')}</strong>
            <p>${esc(opts.where)}</p>
          </div>

          <div class="k3d-v13-caption" id="${id}-simmsg">${esc(opts.initialMsg || '')}</div>
          <button type="button" class="k3d-fs-corner-btn" id="${id}-fs" aria-label="${t('ملء الشاشة', 'Full Screen')}" title="${t('ملء الشاشة', 'Full Screen')}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
          </button>
        </div>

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

  // ==================== STATION 5: AUTOMATIC REHEARSAL EXPERIENCE ====================
  function mountStation5Rehearsal(host, profile, DATA) {
    const gBld = profile.gender === 'female' ? 'B60' : 'B54';
    const bldLm = profile.gender === 'female' ? 'b60' : 'b54';
    const rDate = (DATA.config && DATA.config.ceremony && DATA.config.ceremony.rehearsal_date) || '2027-04-14';
    const cd = global.KFUPathV14Widgets ? global.KFUPathV14Widgets.formatAppointmentCountdown(`${rDate}T17:00:00+03:00`, `${rDate}T22:30:00+03:00`, isAr()) : { text: rDate };
    const miniId = global.KFUPathV14Widgets ? global.KFUPathV14Widgets.renderStudentIdCard(profile, isAr(), { mini: true }) : '';
    const st5Cards = `
      <div class="v14-st-cards-grid">
        <div class="v14-info-card">
          <span class="v14-ic-lbl">${t('العد التنازلي للبروفة', 'Rehearsal Countdown')}</span>
          <strong class="v14-ic-val">${esc(rDate)} · 17:00</strong>
          <div class="v14-cd-pill ${cd.status || ''}">${esc(cd.text)}</div>
        </div>
        <button type="button" class="v14-info-card v14-ic-click" data-focus-lm="${bldLm}">
          <span class="v14-ic-lbl">${t('مبنى التجمع (اضغط للتركيز)', 'Gathering Building (Tap)')}</span>
          <strong class="v14-ic-val">${gBld}</strong>
        </button>
        <button type="button" class="v14-info-card v14-ic-click" data-focus-lm="gate-3">
          <span class="v14-ic-lbl">${t('بوابة الدخول (اضغط للتركيز)', 'Stadium Entrance (Tap)')}</span>
          <strong class="v14-ic-val">${t('البوابة الشرقية 3', 'East Gate 3')}</strong>
        </button>
        <div class="v14-info-card v14-ic-id-wrap">${miniId}</div>
      </div>`;
    const ui = createAutoCinematicViewer(host, {
      visualCardsHtml: st5Cards,
      profile,
      simType: 'rehearsal',
      sceneBadge: t('عرض تلقائي: ليلة البروفة', 'Auto Preview: Rehearsal Night'),
      where: t(`التجمع (${gBld}) ← البوابة الشرقية 3 ← قطاع ${profile.college_code}`, `Gathering (${gBld}) → East Gate 3 → ${profile.college_code} Block`),
      when: t(`${rDate} • الوصول 04:30 م • بدء البروفة 05:00 م`, `${rDate} • Arrive 4:30 PM • Rehearsal 5:00 PM`),
      bring: t('البطاقة الجامعية', 'KFUPM Student ID'),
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
    const parkType = global.getGraduateParkingType(profile);
    const isOutdoor = parkType === 'parking-outdoor';
    const parkName = isOutdoor
      ? t('المواقف الخارجية (P2)', 'Outdoor Parking Area (P2)')
      : t('مبنى المواقف 4 أدوار (P59)', '4-Floor Parking Building (P59)');
    const univGate = isOutdoor
      ? t('بوابة الجامعة (جهة المواقف)', 'KFUPM Entrance (Parking Side)')
      : t('بوابة الجامعة (جهة الجبل)', 'KFUPM Entrance (Mountain Side)');

    const ui = createAutoCinematicViewer(host, {
      profile,
      simType: 'parking-drive',
      sceneBadge: t('عرض تلقائي: الدخول والموقف', 'Auto Preview: Campus Entry & Parking'),
      where: `${univGate} → ${parkName}`,
      when: t('يوم الحفل • 04:30 – 05:30 مساءً', 'Ceremony Day • 4:30 – 5:30 PM'),
      bring: t('البطاقة الجامعية', 'KFUPM ID'),
      hintHtml: global.renderStationVisualHint ? global.renderStationVisualHint(6, profile, isAr()) : '',
      initialMsg: t('1. دخول بوابة جامعة الملك فهد للبترول والمعادن...', '1. Entering KFUPM University Gate...'),
      onStepMessage: (u) => {
        if (u < 0.28) return t(`1. عبور ${univGate} بالسيارة`, `1. Driving beneath ${univGate}`);
        if (u < 0.80) return t(`2. القيادة عبر شوارع الحرم نحو ${parkName}`, `2. Driving along campus roads to ${parkName}`);
        return t('3. إيقاف السيارة ونزول الخريج باتجاه محطة الحافلة', '3. Car parked — graduate exiting toward bus shelter');
      }
    });

    const lots = (DATA.parking || []).slice(0, 4);
    ui.extraPanel.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
        <div class="k3d-smartpark-grid" style="flex:1;">
          ${lots.map((lot) => {
            const pct = Math.round((lot.initial_ratio || 0.58) * 100);
            const avail = Math.max(20, Math.round((lot.capacity || 800) * (1 - (lot.initial_ratio || 0.58))));
            return `<div class="k3d-sp-card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="color:${lot.color};">${esc(isAr() ? lot.name_ar : lot.name_en)} (${esc(lot.code)})</strong>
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
    const isOutdoor = global.getGraduateParkingType(profile) === 'parking-outdoor';
    const shelterName = isOutdoor
      ? t('محطة الحافلات 2 (المواقف P2)', 'Bus Shelter 2 (Outdoor P2)')
      : t('محطة الحافلات 1 (مبنى 59)', 'Bus Shelter 1 (4F Parking)');

    const ui = createAutoCinematicViewer(host, {
      profile,
      simType: 'shuttle-ride',
      sceneBadge: t('عرض تلقائي: الحافلة الترددية', 'Auto Preview: KFUPM Shuttle'),
      where: `${shelterName} → ${t('محطة الاستاد الشرقية (البوابة 3)', 'Stadium East Hub (Gate 3)')}`,
      when: t('حافلة كل 2–4 دقائق (محاكاة تشغيلية)', 'Bus every 2–4 mins (simulated)'),
      hintHtml: global.renderStationVisualHint ? global.renderStationVisualHint(7, profile, isAr()) : '',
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
      const mins = nextBus ? nextBus.etaMin : 2;
      const cd = isAr()
        ? (mins <= 1 ? 'الحافلة تصل خلال دقيقة واحدة' : (mins === 2 ? 'الحافلة تصل خلال دقيقتين' : `الحافلة تصل خلال ${mins} دقائق`))
        : `Bus arrives in ${mins} ${mins === 1 ? 'minute' : 'minutes'}`;
      ui.extraPanel.innerHTML = `
        <div class="v9-bus-spotlight">
          <div>
            <span class="badge badge-lime">${ico('bus')} ${esc(nextBus ? nextBus.busId : 'GREEN-01')}</span>
            <div class="v9-bus-countdown">${esc(cd)}</div>
          </div>
          <div style="text-align:end;">
            <span class="badge">${t('أسطول 54 حافلة • محاكاة موحدة', '54-Bus Fleet • Shared Clock')}</span>
            <div style="font-size:0.74rem;color:var(--text-3);margin-top:4px;">${t('بيانات تشغيلية محاكاة', 'Simulated operational data')}</div>
          </div>
        </div>
      `;
    }
    renderBusCountdown();
    activeTimers.push(setInterval(renderBusCountdown, 2000));

    return { destroy: ui.destroy };
  }

  // ==================== STATION 8: AUTOMATIC STADIUM GATE DEMONSTRATION ====================
  function mountStation8Gates(host, profile) {
    const ui = createAutoCinematicViewer(host, {
      profile,
      simType: 'gate-entry',
      sceneBadge: t('عرض تلقائي: الدخول عبر البوابة 3', 'Auto Preview: Gate 3 Entry'),
      where: t('بوابة الاستاد 3 (الشرقية — الخريجون)', 'Stadium Gate 3 (East — Graduates)'),
      when: t('يوم الحفل • 06:00 – 07:00 مساءً', 'Ceremony Day • 6:00 – 7:00 PM'),
      bring: t('بطاقة الخريج الرقمية (QR)', 'Graduate Digital Pass'),
      hintHtml: global.renderStationVisualHint ? global.renderStationVisualHint(8, profile, isAr()) : '',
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

  // ==================== STATION 9: AUTOMATIC PERSONALIZED SEATING ====================
  function mountStation9Seating(host, profile) {
    const theme = global.getCollegeTheme(profile.college_code);
    const genderAr = profile.gender === 'female' ? 'قطاع الطالبات (الوردي)' : 'قطاع الطلاب (الأزرق)';
    const genderEn = profile.gender === 'female' ? 'Female Section (Pink)' : 'Male Section (Blue)';

    const ui = createAutoCinematicViewer(host, {
      profile,
      simType: 'find-seat',
      sceneBadge: t(`عرض تلقائي: قطاع ${theme.code}`, `Auto Preview: ${theme.code} Seating`),
      where: t(`${theme.ar} (${theme.code}) • ${genderAr} • صف ${profile.seating_row || '—'} • مقعد ${profile.seating_seat || '—'}`, `${theme.en} (${theme.code}) • ${genderEn} • Row ${profile.seating_row || '—'} • Seat ${profile.seating_seat || '—'}`),
      when: t('الجلوس قبل الحفل بـ 30 دقيقة (07:30 مساءً)', 'Be seated by 7:30 PM'),
      hintHtml: global.renderStationVisualHint ? global.renderStationVisualHint(9, profile, isAr()) : '',
      initialMsg: t('1. نظرة جوية على الاستاد ثم التحرك إلى قطاع كليتك...', '1. Stadium overview flying into your college block...'),
      onStepMessage: (u) => {
        if (u < 0.78) return t(`1. التوجه نحو قطاع ${theme.code} (${genderAr})`, `1. Walking to ${theme.code} block (${genderEn})`);
        return t('2. الجلوس في قطاع كليتك مواجهاً لمنصة KFUPath الرئيسية', '2. Seated in your college block facing KFUPath Stage');
      },
      onComplete: () => {
        // Finish with First-Person View facing the graduation stage!
        ui.eng.highlightGraduateCollegeSeats(profile, { stageFirstPerson: true });
      }
    });
    if (global.KFUPathV14Widgets && ui.extraPanel) {
      const colHex = global.getCollegeTheme ? global.getCollegeTheme(profile.college_code).hex : '#A3F038';
      ui.extraPanel.innerHTML = global.KFUPathV14Widgets.renderRealistic2DStadiumPlan({ ar: isAr(), mode: 'graduate', profile, collegeColor: colHex });
    }
    return { destroy: ui.destroy };
  }

  // ==================== STATION 10: AUTOMATIC GRADUATION PROCESSION ====================
  function mountStation10Procession(host, profile) {
    const theme = global.getCollegeTheme(profile.college_code);
    const ui = createAutoCinematicViewer(host, {
      profile,
      simType: 'procession',
      allowSpeed: true,
      sceneBadge: t(`عرض تلقائي: مسيرة التخرج (#${profile.procession_order || 1})`, `Auto Preview: Procession (#${profile.procession_order || 1})`),
      where: t(`قطاع ${theme.code} ← الممر المركزي ← منصة KFUPath ← بوابة 1`, `${theme.code} Block → Central Aisle → KFUPath Stage → Exit Gate 1`),
      when: t(`ترتيبك في الاصطفاف: #${profile.procession_order || 1}`, `Personal Lineup Order: #${profile.procession_order || 1}`),
      hintHtml: global.renderStationVisualHint ? global.renderStationVisualHint(10, profile, isAr()) : '',
      initialMsg: t(`1. الاصطفاف في قطاع ${theme.code} (#${profile.procession_order || 1})...`, `1. Lining up in ${theme.code} (#${profile.procession_order || 1})...`),
      onStepMessage: (u) => {
        if (u < 0.45) return t(`1. السير في المسيرة الرسمية نحو منصة KFUPath`, `1. Marching in official procession to KFUPath Stage`);
        if (u < 0.68) return t('2. الوصول للمنصة واستلام شهادة التخرج والاحتفال!', '2. Stage arrival, certificate presentation & celebration!');
        return t('3. الخروج المنظم للمسيرة باتجاه البوابة الغربية 1', '3. Exiting along the official route toward West Gate 1');
      }
    });
    return { destroy: ui.destroy };
  }

  // ==================== STATION 11: THREE LARGE VISUAL POST-CEREMONY EXPERIENCES ====================
  function mountStation11AfterCeremony(host, profile, opts = {}) {
    const theme = global.getCollegeTheme(profile.college_code);
    const ar = isAr();
    const savedLot = opts.savedLot || t('مبنى المواقف 4 أدوار (P59)', '4-Floor Parking Building (P59)');
    const all11Done = !!opts.all11Done;
    const doneCount = Number(opts.doneCount || 0);

    host.innerHTML = `
      <div class="v10-st11-trio">
        <!-- 1. MEET YOUR GUESTS -->
        <div class="v10-st11-panel">
          <div class="v10-panel-head">
            <span class="badge badge-lime">${ico('users')} ${t('1. لقاء ضيوفك', '1. Meet Your Guests')}</span>
            <span style="font-size:0.78rem;color:var(--text-2);">${t('ساحة برج الجامعة', 'Water Tower Plaza')}</span>
          </div>
          <div id="st11-connected-radar"></div>
          <button type="button" class="btn btn-lime" id="st11-tower" style="width:100%;">${ico('tower')}<span>${t('توجيه لنقطة اللقاء (برج الجامعة)', 'Guide to Water Tower Meeting Point')}</span></button>
          <p class="k3d-sim-disclaimer">${t('رادار محاكاة إرشادي — لا يتطلب حسابات للضيوف.', 'Simulated guidance radar — no guest accounts required.')}</p>
        </div>

        <!-- 2. RETURN TO YOUR CAR -->
        <div class="v10-st11-panel">
          <div class="v10-panel-head">
            <span class="badge badge-lime">${ico('car')} ${t('2. العودة إلى سيارتك', '2. Return to Your Car')}</span>
            <span style="font-size:0.78rem;color:var(--lime-hi);">ReturnPath</span>
          </div>
          ${global.KFUPathV14Widgets ? global.KFUPathV14Widgets.renderIllustratedParkingRoute({ ar, isReturn: true, lotName: savedLot }) : ''}
          <div class="v9-st3-card" style="margin:4px 0;">
            <span>${t('الموقف المحفوظ', 'Saved Parking Spot')}</span>
            <strong>${esc(savedLot)}</strong>
          </div>
          <button type="button" class="btn btn-primary" id="st11-return-park" style="width:100%;">${ico('pin')}<span>${t('العودة إلى الموقف على الخريطة 3D', 'Navigate Back to Parking on 3D Map')}</span></button>
        </div>

        <!-- 3. KEEP YOUR GRADUATION MEMORIES -->
        <div class="v10-st11-panel" style="border-color:${theme.border};">
          <div class="v10-panel-head">
            <span class="badge" style="background:${theme.hex};color:${theme.textOn};border:none;">${ico('sparkle')} ${t('3. ذكريات تخرجك', '3. Graduation Memories')}</span>
            <span style="font-size:0.78rem;color:var(--text-2);">Batch 57</span>
          </div>
          <div class="v9-char-stage" style="min-height:210px;padding:10px;">
            ${global.renderSaudiGraduateSVG(profile, { celebrating: true })}
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button type="button" class="btn btn-primary" id="st11-video">${ico('video')}<span>${t('شاهد فيديو تخرجي', 'Watch My Graduation Video')}</span></button>
            <button type="button" class="btn btn-lime" id="st11-mem">${ico('download')}<span>${t('تحميل بطاقة ذكرى التخرج', 'Download Memory Card')}</span></button>
            <button type="button" class="btn ${all11Done ? 'btn-primary' : ''}" id="st11-celebrate" ${all11Done ? '' : 'disabled'}>
              ${all11Done ? ico('sparkle') : ico('lock')}
              <span>${all11Done ? t('افتح الاحتفال الختامي (11/11)', 'Open Final Celebration (11/11)') : t(`الاحتفال الختامي يُفتح عند إكمال 11/11 (${doneCount}/11)`, `Final Celebration unlocks at 11/11 (${doneCount}/11)`)}</span>
            </button>
          </div>
        </div>
      </div>
    `;

    host.querySelector('#st11-video').addEventListener('click', () => global.openGraduationVideoModal(profile, isAr()));
    host.querySelector('#st11-mem').addEventListener('click', () => global.downloadMemoryCardPNG(profile, isAr()));
    host.querySelector('#st11-return-park').addEventListener('click', () => opts.onOpenMap && opts.onOpenMap(global.getGraduateParkingType(profile)));
    if (global.KFUPathV14Widgets) {
      global.KFUPathV14Widgets.mountConnectedRadar(host.querySelector('#st11-connected-radar'), { ar, isGuest: false, gradName: ar ? profile.name_ar : profile.name_en });
    }
    host.querySelector('#st11-tower').addEventListener('click', () => opts.onOpenMap && opts.onOpenMap('water-tower'));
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

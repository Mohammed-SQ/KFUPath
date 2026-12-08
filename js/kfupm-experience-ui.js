/* ==========================================================================
   KFUPath — Interactive 3D Station UI, 12-Stage Full Graduation Journey,
   and GeoGuessr-Style Virtual Campus Exploration Controller
   ========================================================================== */
(function (global) {
  'use strict';

  function isAr() { return document.documentElement.lang !== 'en'; }
  function t(ar, en) { return isAr() ? ar : en; }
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

  // ==================== SHARED EMBEDDED 3D VIEWER SHELL ====================
  function create3DViewerShell(host, opts) {
    const id = 'k3d-' + Math.random().toString(36).slice(2, 7);
    host.innerHTML = `
      <div class="k3d-station-wrap">
        <div class="k3d-brief-grid">
          <div class="k3d-brief-item"><span class="k3d-brief-lbl">${t('ماذا أفعل؟', 'What should I do?')}</span><strong>${esc(opts.what)}</strong></div>
          <div class="k3d-brief-item"><span class="k3d-brief-lbl">${t('أين أذهب؟', 'Where should I go?')}</span><strong>${esc(opts.where)}</strong></div>
          <div class="k3d-brief-item"><span class="k3d-brief-lbl">${t('متى أذهب؟', 'When should I go?')}</span><strong>${esc(opts.when)}</strong></div>
          ${opts.bring ? `<div class="k3d-brief-item"><span class="k3d-brief-lbl">${t('ماذا أحضر؟', 'What should I bring?')}</span><strong>${esc(opts.bring)}</strong></div>` : ''}
        </div>

        <div class="k3d-action-bar">
          <button type="button" class="btn btn-primary btn-sm" id="${id}-primary">${esc(opts.primaryLabel)}</button>
          <button type="button" class="btn btn-lime btn-sm" id="${id}-showme">📍 ${t('أرني الموقع', 'Show Me')}</button>
          <button type="button" class="btn btn-sm" id="${id}-showpath">🧭 ${t('عرض المسار', 'Show Path')}</button>
          <button type="button" class="btn btn-sm" id="${id}-hidepath" hidden>✕ ${t('إخفاء المسار', 'Hide Path')}</button>
          <button type="button" class="btn btn-sm" id="${id}-explore">🚶 ${t('استكشاف حر', 'Explore')}</button>
        </div>

        <div class="k3d-viewport-box" id="${id}-box">
          <div class="k3d-canvas-host" id="${id}-canvas"></div>
          <div class="k3d-labels-layer" id="${id}-labels"></div>
          <div class="k3d-loader" id="${id}-loader">
            <div class="glb-spinner"></div>
            <span id="${id}-loadtxt">${t('جاري تحميل نموذج الحرم 3D (GLB)...', 'Loading 3D Campus GLB...')}</span>
          </div>
          <div class="k3d-fallback" id="${id}-fallback" hidden>
            <strong>${t('عرض بديل ثنائي الأبعاد (تعذر تفعيل WebGL)', '2D Fallback View (WebGL Unavailable)')}</strong>
            <p>${esc(opts.where)} — ${esc(opts.what)}</p>
          </div>

          <div class="k3d-cam-toolbar">
            <button type="button" class="k3d-tool-btn" id="${id}-iso" title="${t('منظور 3D', '3D View')}">3D</button>
            <button type="button" class="k3d-tool-btn" id="${id}-top" title="${t('منظور علوي', 'Top View')}">⬆</button>
            <button type="button" class="k3d-tool-btn" id="${id}-zin" title="${t('تكبير', 'Zoom In')}">+</button>
            <button type="button" class="k3d-tool-btn" id="${id}-zout" title="${t('تصغير', 'Zoom Out')}">−</button>
            <button type="button" class="k3d-tool-btn" id="${id}-rst" title="${t('إعادة الكاميرا', 'Reset')}">◎</button>
            <button type="button" class="k3d-tool-btn" id="${id}-fs" title="${t('ملء الشاشة', 'Fullscreen')}">⛶</button>
          </div>

          <div class="k3d-info-pill" id="${id}-info" hidden></div>

          <div class="k3d-sim-bar" id="${id}-simbar" hidden>
            <span class="k3d-sim-msg" id="${id}-simmsg"></span>
            <div class="k3d-sim-btns">
              <button type="button" class="btn btn-primary btn-sm" id="${id}-play">⏸</button>
              <button type="button" class="btn btn-sm" id="${id}-restart">↺</button>
              <button type="button" class="btn btn-sm" id="${id}-spd">1x</button>
              ${opts.extraSimBtn ? `<button type="button" class="btn btn-lime btn-sm" id="${id}-extrasim">${esc(opts.extraSimBtn)}</button>` : ''}
            </div>
          </div>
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
    const infoEl = host.querySelector(`#${id}-info`);
    const simBar = host.querySelector(`#${id}-simbar`);
    const simMsg = host.querySelector(`#${id}-simmsg`);
    const hidePathBtn = host.querySelector(`#${id}-hidepath`);
    const playBtn = host.querySelector(`#${id}-play`);
    const spdBtn = host.querySelector(`#${id}-spd`);

    function showInfo(title, desc) {
      infoEl.innerHTML = `<strong>${esc(title)}</strong><span>${esc(desc)}</span>`;
      infoEl.hidden = false;
    }

    const ok = eng.mountTo(canvasHost, {
      labelsEl: labelsHost,
      showLabels: true,
      onLoadProgress: (pct) => {
        if (loadTxt) loadTxt.textContent = t(`جاري تحميل نموذج الحرم 3D (GLB)... ${pct}%`, `Loading 3D Campus GLB... ${pct}%`);
      },
      onLoadComplete: () => {
        if (loaderEl) loaderEl.hidden = true;
        if (opts.onReady) opts.onReady();
      },
      onLoadFail: () => {
        if (loaderEl) loaderEl.hidden = true;
        if (fallbackEl) fallbackEl.hidden = false;
      },
      onSelectLandmark: (lm) => {
        showInfo(`${lm.pin} ${isAr() ? lm.ar : lm.en}`, isAr() ? lm.info_ar : lm.info_en);
      }
    });
    if (!ok) {
      if (loaderEl) loaderEl.hidden = true;
      if (fallbackEl) fallbackEl.hidden = false;
    }

    // Camera toolbar buttons
    host.querySelector(`#${id}-iso`).addEventListener('click', () => eng.setIsometricView());
    host.querySelector(`#${id}-top`).addEventListener('click', () => eng.setTopDownView());
    host.querySelector(`#${id}-zin`).addEventListener('click', () => eng.zoom(-14));
    host.querySelector(`#${id}-zout`).addEventListener('click', () => eng.zoom(14));
    host.querySelector(`#${id}-rst`).addEventListener('click', () => eng.resetCamera());
    host.querySelector(`#${id}-fs`).addEventListener('click', () => {
      const box = host.querySelector(`#${id}-box`);
      if (!document.fullscreenElement && box.requestFullscreen) box.requestFullscreen();
      else if (document.exitFullscreen) document.exitFullscreen();
    });
    host.querySelector(`#${id}-explore`).addEventListener('click', () => {
      openExploreOverlay(opts.defaultLandmark || 'bus-stop-stadium');
    });

    // Simulation playback buttons
    playBtn.addEventListener('click', () => {
      const playing = eng.togglePlay();
      playBtn.textContent = playing ? '⏸' : '▶';
    });
    host.querySelector(`#${id}-restart`).addEventListener('click', () => {
      eng.restartSimulation();
      playBtn.textContent = '⏸';
    });
    spdBtn.addEventListener('click', () => {
      const next = eng.sim.speed === 1 ? 2 : (eng.sim.speed === 2 ? 0.5 : 1);
      eng.setSpeed(next);
      spdBtn.textContent = `${next}x`;
    });
    hidePathBtn.addEventListener('click', () => {
      eng.stopSimulation();
      simBar.hidden = true;
      hidePathBtn.hidden = true;
    });

    return {
      id, eng, showInfo, simBar, simMsg, hidePathBtn, playBtn,
      primaryBtn: host.querySelector(`#${id}-primary`),
      showMeBtn: host.querySelector(`#${id}-showme`),
      showPathBtn: host.querySelector(`#${id}-showpath`),
      extraSimBtn: host.querySelector(`#${id}-extrasim`),
      extraPanel: host.querySelector(`#${id}-extra`),
      destroy: () => {
        clearTimers();
        eng.stopSimulation();
      }
    };
  }

  // ==================== STATION 5: REHEARSAL EXPERIENCE ====================
  function mountStation5Rehearsal(host, profile, DATA) {
    const gBld = profile.gender === 'female' ? 'B60' : 'B54';
    const gLm = profile.gender === 'female' ? 'b60' : 'b54';
    const rDate = (DATA.config && DATA.config.ceremony && DATA.config.ceremony.rehearsal_date) || '2027-04-14';
    const ui = create3DViewerShell(host, {
      what: t('المشاركة في البروفة الرسمية ومعرفة مسار الدخول والجلوس', 'Attend the official rehearsal and preview your entry & seating flow'),
      where: t(`نقطة التجمع (${gBld}) ← البوابة الشرقية 3 ← قطاع ${profile.college_code}`, `Gathering (${gBld}) → East Gate 3 → ${profile.college_code} Block`),
      when: t(`${rDate} • 05:00 مساءً (قبل الحفل بيوم)`, `${rDate} • 5:00 PM (1 day before ceremony)`),
      bring: t('البطاقة الجامعية + الزي المعتمد للبروفة', 'KFUPM ID + Rehearsal Attire'),
      primaryLabel: t('🎬 عِش تجربة البروفة', '🎬 Experience the Rehearsal'),
      defaultLandmark: gLm,
      onReady: () => ui.eng.showLandmark(gLm)
    });

    ui.showMeBtn.addEventListener('click', () => ui.eng.showLandmark(gLm));
    ui.showPathBtn.addEventListener('click', () => {
      ui.eng.showPath('rehearsal', profile);
      ui.hidePathBtn.hidden = false;
      ui.showInfo(t('مسار البروفة', 'Rehearsal Route'), t(`من نقطة التجمع (${gBld}) عبر البوابة الشرقية 3 إلى قطاع ${profile.college_code}`, `From ${gBld} through open East Gate 3 to ${profile.college_code} seating block`));
    });
    ui.primaryBtn.addEventListener('click', () => {
      ui.simBar.hidden = false;
      ui.hidePathBtn.hidden = false;
      ui.playBtn.textContent = '⏸';
      ui.eng.startSimulation('rehearsal', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.35
            ? t('التوجه من نقطة التجمع إلى بوابة الاستاد الشرقية 3...', 'Walking from gathering area to Stadium East Gate 3...')
            : (u < 0.75 ? t('الدخول عبر الممر المفتوح للبوابة 3 إلى أرض الملعب...', 'Entering through open Gate 3 passageway into the stadium...')
              : t(`الوصول إلى قطاع كلية ${profile.college_code} والتدريب على الجلوس!`, `Arriving at ${profile.college_code} seating block for rehearsal!`));
        }
      });
    });
    return { destroy: ui.destroy };
  }

  // ==================== STATION 6: INTERACTIVE PARKING + SMARTPARK ====================
  function mountStation6Parking(host, profile, DATA) {
    const parkType = global.getGraduateParkingType(profile);
    const isOutdoor = parkType === 'parking-outdoor';
    const parkName = isOutdoor
      ? t('المواقف الخارجية (P2)', 'Outdoor Parking Area (P2)')
      : t('مبنى المواقف 4 أدوار (P59)', '4-Floor Parking Building (P59)');
    const univGate = isOutdoor
      ? t('بوابة الجامعة (جهة المواقف)', 'KFUPM Entrance (Parking Side)')
      : t('بوابة الجامعة (جهة الجبل)', 'KFUPM Entrance (Mountain Side)');

    const ui = create3DViewerShell(host, {
      what: t('القيادة من بوابة الجامعة إلى الموقف المخصص وحفظ الموقع للعودة', 'Drive from the KFUPM entrance to your assigned parking & save spot'),
      where: `${univGate} ← ${parkName}`,
      when: t('يوم الحفل • 04:30 – 05:30 مساءً', 'Ceremony Day • 4:30 – 5:30 PM'),
      bring: t('تصريح الدخول / البطاقة الجامعية', 'Parking Pass / KFUPM ID'),
      primaryLabel: t('🚗 ابدأ محاكاة القيادة والموقف', '🚗 Start Parking Simulation'),
      defaultLandmark: parkType,
      onReady: () => ui.eng.showLandmark(parkType)
    });

    ui.showMeBtn.addEventListener('click', () => ui.eng.showLandmark(parkType));
    ui.showPathBtn.addEventListener('click', () => {
      ui.eng.showPath('parking-drive', profile);
      ui.hidePathBtn.hidden = false;
      ui.showInfo(t('مسار السيارة إلى الموقف', 'Vehicle Route to Parking'), `${univGate} → ${parkName}`);
    });
    ui.primaryBtn.addEventListener('click', () => {
      ui.simBar.hidden = false;
      ui.hidePathBtn.hidden = false;
      ui.playBtn.textContent = '⏸';
      ui.eng.startSimulation('parking-drive', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.3
            ? t('عبور بوابة جامعة الملك فهد للبترول والمعادن بالسيارة...', 'Driving beneath the iconic KFUPM University Entrance...')
            : (u < 0.82 ? t(`القيادة عبر الشوارع نحو ${parkName}...`, `Driving along campus boulevards to ${parkName}...`)
              : t('إيقاف السيارة ونزول الخريج باتجاه محطة الحافلة!', 'Car parked — graduate exiting vehicle toward shuttle stop!'));
        }
      });
    });

    // Floor Inspector (4-Floor Building) + SmartPark Live Occupancy Cards
    const lots = (DATA.parking || []).slice(0, 4);
    ui.extraPanel.innerHTML = `
      <div class="k3d-sub-row">
        <div class="k3d-floor-pills">
          <span class="k3d-mini-lbl">${t('معاينة المواقف في النموذج 3D:', 'Inspect 3D Parking Facilities:')}</span>
          <button type="button" class="chip" data-pk="parking-4f">🏢 ${t('مبنى 4 أدوار', '4-Floor Bldg')}</button>
          <button type="button" class="chip" data-fl="1">${t('الدور 1', 'Floor 1')}</button>
          <button type="button" class="chip" data-fl="2">${t('الدور 2', 'Floor 2')}</button>
          <button type="button" class="chip" data-fl="3">${t('الدور 3', 'Floor 3')}</button>
          <button type="button" class="chip" data-fl="4">${t('الدور 4', 'Floor 4')}</button>
          <button type="button" class="chip" data-pk="parking-outdoor">🅿️ ${t('المواقف الخارجية P2', 'Outdoor Lot P2')}</button>
        </div>
      </div>
      <div class="k3d-smartpark-grid">
        ${lots.map((lot) => {
          const pct = Math.round((lot.initial_ratio || 0.58) * 100);
          const avail = Math.max(20, Math.round((lot.capacity || 800) * (1 - (lot.initial_ratio || 0.58))));
          return `<div class="k3d-sp-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="color:${lot.color};">${esc(isAr() ? lot.name_ar : lot.name_en)} (${esc(lot.code)})</strong>
              <span class="badge badge-lime">${pct}%</span>
            </div>
            <div style="font-size:0.78rem;color:var(--text-2);margin-top:4px;">
              ${t('متاح (محاكاة):', 'Available (Sim):')} <strong>${avail}</strong> / ${lot.capacity} • ${t('البديل:', 'Alt:')} ${esc(lot.alt || 'P2')}
            </div>
          </div>`;
        }).join('')}
      </div>
      <p class="k3d-sim-disclaimer">${t('ملاحظة: نسب إشغال SmartPark وأعداد المواقف المتاحة بيانات تشغيلية محاكاة لأغراض العرض التفاعلي.', 'Note: SmartPark occupancy and available space counts are simulated operational data.')}</p>
    `;

    ui.extraPanel.querySelectorAll('[data-pk]').forEach((b) => {
      b.addEventListener('click', () => ui.eng.showLandmark(b.dataset.pk));
    });
    ui.extraPanel.querySelectorAll('[data-fl]').forEach((b) => {
      b.addEventListener('click', () => {
        const fl = Number(b.dataset.fl);
        ui.eng.inspectParkingFloor(fl);
        ui.showInfo(t(`مبنى المواقف — الدور ${fl}`, `4-Floor Parking — Level ${fl}`), t('استخدم الماوس لتدوير الكاميرا ومعاينة طابق الموقف.', 'Drag to orbit and inspect this parking floor.'));
      });
    });

    return { destroy: ui.destroy };
  }

  // ==================== STATION 7: 54-BUS SHUTTLE EXPERIENCE ====================
  function mountStation7Shuttle(host, profile) {
    const isOutdoor = global.getGraduateParkingType(profile) === 'parking-outdoor';
    const shelterId = isOutdoor ? 'bus-stop-p2' : 'bus-stop-p4f';
    const shelterName = isOutdoor
      ? t('محطة الحافلات 2 (المواقف P2)', 'Bus Shelter 2 (Outdoor P2)')
      : t('محطة الحافلات 1 (مبنى 59)', 'Bus Shelter 1 (4F Parking)');

    const ui = create3DViewerShell(host, {
      what: t('المشي لمحطة الحافلات الترددية والانتقال نحو محطة نزول الاستاد', 'Walk to your shuttle shelter and ride to Stadium East Drop-Off'),
      where: `${shelterName} ← ${t('محطة الاستاد الشرقية (البوابة 3)', 'Stadium East Bus Hub (Gate 3)')}`,
      when: t('تعمل 54 حافلة ترددية كل 2–4 دقائق (محاكاة)', '54 shuttle buses running every 2–4 mins (simulated)'),
      primaryLabel: t('🚌 ابدأ محاكاة الحافلة الترددية', '🚌 Start Shuttle Simulation'),
      defaultLandmark: shelterId,
      onReady: () => ui.eng.showLandmark(shelterId)
    });

    ui.showMeBtn.addEventListener('click', () => ui.eng.showLandmark(shelterId));
    ui.showPathBtn.addEventListener('click', () => {
      ui.eng.showPath('shuttle-ride', profile);
      ui.hidePathBtn.hidden = false;
      ui.showInfo(t('مسار الحافلة الترددية', 'Shuttle Bus Route'), `${shelterName} → ${t('محطة نزول الاستاد (البوابة 3)', 'Stadium East Drop-Off (Gate 3)')}`);
    });
    ui.primaryBtn.addEventListener('click', () => {
      ui.simBar.hidden = false;
      ui.hidePathBtn.hidden = false;
      ui.playBtn.textContent = '⏸';
      ui.eng.startSimulation('shuttle-ride', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.16
            ? t('انتظار الحافلة داخل المحطة المكيفة وصعود الخريج...', 'Waiting at glass shelter & boarding the KFUPM shuttle...')
            : (u < 0.86 ? t('الحافلة تعبر شارع الجامعة الرئيسي نحو الاستاد...', 'Shuttle traveling along campus boulevard toward the Stadium...')
              : t('وصول الحافلة ونزول الخريج أمام البوابة الشرقية 3!', 'Arrived at Stadium East Hub — graduate disembarking!'));
        }
      });
    });

    function renderBusBoard() {
      const buses = ui.eng.getSimulatedBusSchedule(profile);
      const nextBus = buses[0];
      ui.extraPanel.innerHTML = `
        <div class="k3d-bus-header">
          <span class="badge badge-lime">🚌 54 ${t('حافلة نشطة (ساعة محاكاة موحدة)', 'Active Buses (Shared Sim Clock)')}</span>
          ${nextBus ? `<span class="k3d-next-bus">${t('الحافلة الموصى بها:', 'Next Recommended:')} <strong>${esc(nextBus.busId)}</strong> (${nextBus.etaSec}s)</span>` : ''}
        </div>
        <div class="k3d-bus-grid">
          ${buses.slice(0, 4).map((b) => `
            <div class="k3d-bus-card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="color:${b.color};">${esc(b.busId)}</strong>
                <span class="badge">${b.etaSec}s (~${b.etaMin}m)</span>
              </div>
              <div style="font-size:0.75rem;color:var(--text-2);margin-top:4px;">
                ${esc(isAr() ? b.pickup_ar : b.pickup_en)} ← ${esc(isAr() ? b.dropoff_ar : b.dropoff_en)}
              </div>
            </div>
          `).join('')}
        </div>
        <p class="k3d-sim-disclaimer">${t('ملاحظة: حركة الحافلات الـ 54 ومواعيد الوصول التقديرية بيانات تشغيلية محاكاة مرتبطة بساعة موحدة.', 'Note: All 54 bus movements and arrival countdowns are simulated operational data driven by a shared clock.')}</p>
      `;
    }
    renderBusBoard();
    activeTimers.push(setInterval(renderBusBoard, 1500));

    return { destroy: ui.destroy };
  }

  // ==================== STATION 8: STADIUM GATE NAVIGATION ====================
  function mountStation8Gates(host, profile) {
    const ui = create3DViewerShell(host, {
      what: t('الدخول عبر بوابة الاستاد المفتوحة المخصصة للخريجين', 'Enter through your assigned open stadium gate passageway'),
      where: t('بوابة الاستاد 3 (الشرقية — الخريجون)', 'Stadium Gate 3 (East — Graduates)'),
      when: t('يوم الحفل • 06:00 – 07:00 مساءً', 'Ceremony Day • 6:00 – 7:00 PM'),
      bring: t('بطاقة الخريج الرقمية (Apple Wallet / QR)', 'Graduate Digital Pass (QR)'),
      primaryLabel: t('🚶 ابدأ محاكاة دخول البوابة 3', '🚶 Start Gate 3 Entry Simulation'),
      defaultLandmark: 'gate-3',
      onReady: () => ui.eng.showLandmark('gate-3')
    });

    ui.showMeBtn.addEventListener('click', () => ui.eng.showLandmark('gate-3'));
    ui.showPathBtn.addEventListener('click', () => {
      ui.eng.showPath('gate-entry', profile);
      ui.hidePathBtn.hidden = false;
      ui.showInfo(t('بوابة الاستاد 3 (الشرقية)', 'Stadium Gate 3 (East)'), t('ممر مشاة مفتوح بالكامل من محطة الحافلات إلى داخل الملعب.', 'Open unobstructed passageway from the bus drop-off into the stadium interior.'));
    });
    ui.primaryBtn.addEventListener('click', () => {
      ui.simBar.hidden = false;
      ui.hidePathBtn.hidden = false;
      ui.playBtn.textContent = '⏸';
      ui.eng.startSimulation('gate-entry', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.45
            ? t('المشي على الرصيف باتجاه البوابة الشرقية 3...', 'Walking along the plaza toward East Gate 3...')
            : t('عبور الفتحة المعمارية للبوابة 3 إلى داخل الاستاد!', 'Walking through the open Gate 3 passageway into the stadium!');
        }
      });
    });

    // Separate Stadium Gates selector (Gates 1-5, keeping University Entrances strictly separate!)
    ui.extraPanel.innerHTML = `
      <div class="k3d-floor-pills">
        <span class="k3d-mini-lbl">${t('معاينة بوابات الاستاد الـ 5 (منفصلة عن بوابات الجامعة):', 'Inspect 5 Stadium Gates (Separate from University Entrances):')}</span>
        <button type="button" class="chip" data-gt="gate-1" data-rt="gate-1-entry">🚪 ${t('بوابة 1 (الغربية)', 'Gate 1 (West)')}</button>
        <button type="button" class="chip" data-gt="gate-2" data-rt="gate-2-entry">🚪 ${t('بوابة 2 (الشمالية)', 'Gate 2 (North)')}</button>
        <button type="button" class="chip" data-gt="gate-3" data-rt="gate-entry">⭐ ${t('بوابة 3 (الشرقية — الخريجون)', 'Gate 3 (East — Graduates)')}</button>
        <button type="button" class="chip" data-gt="gate-4" data-rt="gate-4-entry">♿ ${t('بوابة 4 (الجنوبية)', 'Gate 4 (South)')}</button>
        <button type="button" class="chip" data-gt="gate-5" data-rt="gate-5-entry">🔧 ${t('بوابة 5 (قابلة للتخصيص)', 'Gate 5 (Configurable)')}</button>
      </div>
    `;
    ui.extraPanel.querySelectorAll('[data-gt]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.eng.showLandmark(b.dataset.gt);
        ui.eng.showPath(b.dataset.rt, profile, { keepCamera: true });
        ui.hidePathBtn.hidden = false;
      });
    });

    return { destroy: ui.destroy };
  }

  // ==================== STATION 9: PERSONALIZED STADIUM SEATING ====================
  function mountStation9Seating(host, profile) {
    const genderAr = profile.gender === 'female' ? 'قطاع الطالبات (السجادة الوردية)' : 'قطاع الطلاب (السجادة الزرقاء)';
    const genderEn = profile.gender === 'female' ? 'Female Section (Pink Carpet)' : 'Male Section (Blue Carpet)';
    const seatMeta = t(
      `الكلية: ${profile.college_code} • ${genderAr} • قطاع ${profile.seating_section || 'A'} • صف ${profile.seating_row || '—'} • مقعد ${profile.seating_seat || '—'}`,
      `College: ${profile.college_code} • ${genderEn} • Zone ${profile.seating_section || 'A'} • Row ${profile.seating_row || '—'} • Seat ${profile.seating_seat || '—'}`
    );

    const ui = create3DViewerShell(host, {
      what: t('التعرف على قطاع كليتك والجلوس في موقعك المواجه لمنصة KFUPath', 'Locate your college seating block and preview your stage view'),
      where: seatMeta,
      when: t('الجلوس قبل بدء الحفل بـ 30 دقيقة (07:30 مساءً)', 'Be seated 30 mins before ceremony start (7:30 PM)'),
      primaryLabel: t('🎓 اعثر على مقعدي (Find My Seat)', '🎓 Find My Seat'),
      extraSimBtn: t('👁 منظور المقعد باتجاه المنصة', '👁 First-Person Stage View'),
      defaultLandmark: 'stadium-b36',
      onReady: () => {
        ui.eng.highlightGraduateCollegeSeats(profile, { aerialFirst: true });
      }
    });

    ui.showMeBtn.addEventListener('click', () => {
      ui.eng.highlightGraduateCollegeSeats(profile, { aerialFirst: true });
      ui.showInfo(t(`قطاع كلية ${profile.college_code}`, `${profile.college_code} College Block`), seatMeta);
    });
    ui.showPathBtn.addEventListener('click', () => {
      ui.eng.highlightGraduateCollegeSeats(profile, { aerialFirst: false });
      ui.eng.showPath('find-seat', profile);
      ui.hidePathBtn.hidden = false;
    });
    ui.primaryBtn.addEventListener('click', () => {
      ui.simBar.hidden = false;
      ui.hidePathBtn.hidden = false;
      ui.playBtn.textContent = '⏸';
      ui.eng.highlightGraduateCollegeSeats(profile, { aerialFirst: false });
      ui.eng.startSimulation('find-seat', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.85
            ? t(`التوجه نحو قطاع ${profile.college_code} (${genderAr})...`, `Walking to ${profile.college_code} block (${genderEn})...`)
            : t('وصلت إلى قطاع كليتك مواجهاً لشاشة KFUPath!', 'Arrived at your college seating block facing the KFUPath stage!');
        }
      });
    });
    if (ui.extraSimBtn) {
      ui.extraSimBtn.addEventListener('click', () => {
        ui.eng.stopSimulation();
        ui.eng.highlightGraduateCollegeSeats(profile, { stageFirstPerson: true });
        ui.showInfo(t('منظور المقعد باتجاه المنصة', 'First-Person Stage View'), t('أنت الآن تشاهد منصة KFUPath الرئيسية من قطاع كليتك.', 'Viewing the KFUPath LED stage directly from your college seating block.'));
      });
    }

    ui.extraPanel.innerHTML = `
      <div class="k3d-seat-note">
        <span class="badge badge-lime">${esc(profile.college_code)}</span>
        <span>${esc(seatMeta)}</span>
      </div>
      <p class="k3d-sim-disclaimer">${t('ملاحظة: تمييز قطاع الكلية مبني على التوزيع المعتمد (24 قطاعاً)، وموقع المقعد الفردي توضيحي ضمن قطاع كليتك.', 'Note: College block highlighting matches the 24-block layout; individual chair position is illustrative within your assigned college block.')}</p>
    `;

    return { destroy: ui.destroy };
  }

  // ==================== STATION 10: GRADUATION PROCESSION ====================
  function mountStation10Procession(host, profile) {
    let fpv = false;
    const ui = create3DViewerShell(host, {
      what: t('السير في مسيرة التخرج الرسمية نحو المنصة لاستلام الشهادة', 'March in the official graduation procession to the stage'),
      where: t(`من قطاع ${profile.college_code} ← الممر المركزي ← منصة KFUPath ← بوابة الخروج 1`, `From ${profile.college_code} Block → Central Aisle → KFUPath Stage → West Exit Gate 1`),
      when: t(`الترتيب الشخصي في المسيرة: #${profile.procession_order || 1}`, `Personal Procession Order: #${profile.procession_order || 1}`),
      primaryLabel: t('🎖 ابدأ محاكاة مسيرة التخرج', '🎖 Start Procession Simulation'),
      extraSimBtn: t('🎥 تبديل المنظور (أول/ثالث)', '🎥 Toggle 1st / 3rd Person'),
      defaultLandmark: 'stadium-b36',
      onReady: () => {
        ui.eng.highlightGraduateCollegeSeats(profile, { aerialFirst: false });
      }
    });

    ui.showMeBtn.addEventListener('click', () => ui.eng.flyTo(-21, 4, -14, 4, 14, -4));
    ui.showPathBtn.addEventListener('click', () => {
      ui.eng.showPath('procession', profile);
      ui.hidePathBtn.hidden = false;
      ui.showInfo(t('مسار المسيرة الرسمي', 'Official Procession Route'), t(`ترتيبك في اصطفاف كلية ${profile.college_code}: #${profile.procession_order || 1}`, `Your ${profile.college_code} lineup order: #${profile.procession_order || 1}`));
    });
    ui.primaryBtn.addEventListener('click', () => {
      ui.simBar.hidden = false;
      ui.hidePathBtn.hidden = false;
      ui.playBtn.textContent = '⏸';
      ui.eng.startSimulation('procession', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.48
            ? t(`انطلاق مسيرة كلية ${profile.college_code} نحو منصة KFUPath...`, `${profile.college_code} procession marching toward the KFUPath stage...`)
            : (u < 0.68 ? t('🎓 لحظة الصعود أمام المنصة واستلام شهادة التخرج! ألف مبروك!', '🎓 Stage arrival & certificate celebration! Congratulations!')
              : t('الخروج المنظم للمسيرة باتجاه البوابة الغربية 1...', 'Exiting smoothly along the procession corridor toward West Gate 1...'));
        }
      });
    });
    if (ui.extraSimBtn) {
      ui.extraSimBtn.addEventListener('click', () => {
        fpv = !fpv;
        ui.eng.camMode = fpv ? 'fpv-seat' : 'follow';
      });
    }

    return { destroy: ui.destroy };
  }

  // ==================== FULL-SCREEN 12-STAGE GRADUATION JOURNEY ====================
  function openFullGraduationJourney(profile) {
    let modal = document.getElementById('k3d-journey-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'k3d-journey-modal';
    modal.className = 'k3d-fullscreen-modal';
    modal.innerHTML = `
      <div class="k3d-fs-topbar">
        <div class="k3d-fs-title-grp">
          <span class="badge badge-lime" id="fj-badge">1 / 12</span>
          <strong id="fj-title">${t('عِش رحلتك قبل يوم التخرج', 'Experience Your Graduation Journey')}</strong>
        </div>
        <div class="k3d-fs-controls">
          <button type="button" class="btn btn-primary btn-sm" id="fj-play">⏸</button>
          <button type="button" class="btn btn-sm" id="fj-skip">${t('تخطي المرحلة ⏭', 'Skip Stage ⏭')}</button>
          <button type="button" class="btn btn-sm" id="fj-restart">↺ ${t('إعادة', 'Restart')}</button>
          <button type="button" class="btn btn-sm" id="fj-spd">1x</button>
          <button type="button" class="btn btn-danger btn-sm" id="fj-exit">✕ ${t('خروج', 'Exit')}</button>
        </div>
      </div>
      <div class="k3d-fs-canvas" id="fj-canvas"></div>
      <div class="k3d-fs-labels" id="fj-labels"></div>
      <div class="k3d-fs-bottom">
        <p class="k3d-fs-desc" id="fj-desc">${t('محاكاة تفاعلية ثلاثية الأبعاد لرحلة تخرجك الكاملة داخل جامعة الملك فهد.', 'Real-time interactive 3D simulation of your full KFUPM graduation day.')}</p>
        <div class="k3d-fs-progress-track"><div class="k3d-fs-progress-fill" id="fj-bar" style="width:8%;"></div></div>
        <div class="k3d-fs-stages" id="fj-stages">
          ${global.KFUPM_FULL_JOURNEY_STAGES.map((st, idx) =>
            `<button type="button" class="k3d-stage-pill ${idx === 0 ? 'active' : ''}" data-fj="${idx}">${st.id}</button>`
          ).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const eng = global.kfupmEngine;
    eng.mountTo(modal.querySelector('#fj-canvas'), { labelsEl: modal.querySelector('#fj-labels'), showLabels: true });

    const badge = modal.querySelector('#fj-badge');
    const titleEl = modal.querySelector('#fj-title');
    const descEl = modal.querySelector('#fj-desc');
    const barEl = modal.querySelector('#fj-bar');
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
        barEl.style.width = `${Math.max(4, Math.round(u * 100))}%`;
        pills.forEach((p) => p.classList.toggle('active', Number(p.dataset.fj) === stageIdx));
      },
      onComplete: () => {
        playBtn.textContent = '▶';
      }
    });

    playBtn.addEventListener('click', () => { playBtn.textContent = eng.togglePlay() ? '⏸' : '▶'; });
    modal.querySelector('#fj-skip').addEventListener('click', () => eng.skipJourneyStage());
    modal.querySelector('#fj-restart').addEventListener('click', () => { eng.restartSimulation(); playBtn.textContent = '⏸'; });
    spdBtn.addEventListener('click', () => {
      const next = eng.sim.speed === 1 ? 2 : (eng.sim.speed === 2 ? 0.5 : 1);
      eng.setSpeed(next);
      spdBtn.textContent = `${next}x`;
    });
    pills.forEach((p) => p.addEventListener('click', () => eng.jumpToJourneyStage(Number(p.dataset.fj))));
    modal.querySelector('#fj-exit').addEventListener('click', () => {
      eng.stopSimulation();
      modal.remove();
      // Re-trigger active station or map re-mount if needed
      if (typeof global.refreshCurrentKFUPathView === 'function') global.refreshCurrentKFUPathView();
    });
  }

  // ==================== GEO-GUESSR VIRTUAL CAMPUS EXPLORATION ====================
  function openExploreOverlay(startLandmarkId) {
    let modal = document.getElementById('k3d-explore-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'k3d-explore-modal';
    modal.className = 'k3d-fullscreen-modal';
    modal.innerHTML = `
      <div class="k3d-fs-topbar">
        <div class="k3d-fs-title-grp">
          <span class="badge badge-lime">🚶 ${t('استكشاف الحرم الافتراضي', 'Virtual Campus Exploration')}</span>
          <span style="font-size:0.74rem;color:var(--text-2);">${t('تجربة ثلاثية الأبعاد افتراضية (ليست GPS حي أو Street View)', 'Virtual 3D Model Exploration (Not Live GPS or Street View)')}</span>
        </div>
        <div class="k3d-fs-controls">
          <button type="button" class="btn btn-lime btn-sm" id="exp-exit">🗺 ${t('العودة للخريطة الجوية', 'Return to Aerial Map')}</button>
        </div>
      </div>

      <div class="k3d-fs-canvas" id="exp-canvas"></div>

      <div class="k3d-explore-teleports">
        <button type="button" class="chip" data-tp="univ-entrance-mountain">🏛️ ${t('بوابة الجبل', 'Mountain Gate')}</button>
        <button type="button" class="chip" data-tp="univ-entrance-parking">🏛️ ${t('بوابة المواقف', 'Parking Gate')}</button>
        <button type="button" class="chip" data-tp="parking-4f">🅿️ ${t('مبنى 59', '4F Parking')}</button>
        <button type="button" class="chip" data-tp="bus-stop-stadium">🚌 ${t('محطة الاستاد', 'Stadium Bus')}</button>
        <button type="button" class="chip" data-tp="gate-3">🚪 ${t('بوابة الاستاد 3', 'Gate 3')}</button>
        <button type="button" class="chip" data-tp="stadium-b36">🏟️ ${t('داخل الاستاد', 'Stadium Interior')}</button>
        <button type="button" class="chip" data-tp="water-tower">🗼 ${t('برج الجامعة', 'Water Tower')}</button>
      </div>

      <div class="k3d-minimap-box" title="${t('موقعك الافتراضي داخل الحرم', 'Your Virtual Campus Position')}">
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
    eng.mountTo(modal.querySelector('#exp-canvas'), { showLabels: false });
    eng.enterExploreMode(startLandmarkId || 'bus-stop-stadium');

    modal.querySelectorAll('[data-tp]').forEach((b) => {
      b.addEventListener('click', () => eng.teleportExplore(b.dataset.tp));
    });

    // Touch / Mouse D-Pad controls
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

    // Live 2D Mini-Map Radar updater
    const mmCanvas = modal.querySelector('#exp-minimap');
    const ctx = mmCanvas.getContext('2d');
    const mmTimer = setInterval(() => {
      const pos = eng.getExploreTelemetry();
      ctx.clearRect(0, 0, 132, 132);
      ctx.fillStyle = '#061a10';
      ctx.fillRect(0, 0, 132, 132);
      // Draw Stadium ellipse & Boulevard ring
      const mapX = (x) => 66 + (x / 150) * 58;
      const mapZ = (z) => 66 + (z / 150) * 58;
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(mapX(-72), mapZ(-64), mapX(66) - mapX(-72), mapZ(36) - mapZ(-64));
      ctx.strokeStyle = '#a3f038';
      ctx.beginPath();
      ctx.ellipse(mapX(0), mapZ(-14), 19, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Player dot + heading cone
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
    openFullGraduationJourney,
    openExploreOverlay
  };
})(window);

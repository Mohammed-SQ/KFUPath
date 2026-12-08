/* ==========================================================================
   KFUPath V9 — Interactive 3D Stations (5–11), Mini Visual Hints,
   12-Stage Graduation Journey, GeoGuessr Explore & 11/11 Final Celebration
   Zero emojis — 100% professional SVG icons, full AR RTL & EN LTR support.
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

  // ==================== SHARED EMBEDDED 3D VIEWER SHELL (V9 FULL-WIDTH) ====================
  function create3DViewerShell(host, opts) {
    const id = 'k3d-' + Math.random().toString(36).slice(2, 7);
    const hintHtml = opts.hintHtml || '';
    host.innerHTML = `
      <div class="k3d-station-wrap">
        <div class="k3d-brief-grid">
          <div class="k3d-brief-item"><span class="k3d-brief-lbl">${t('ماذا أفعل؟', 'What to do')}</span><strong>${esc(opts.what)}</strong></div>
          <div class="k3d-brief-item"><span class="k3d-brief-lbl">${t('أين أذهب؟', 'Where to go')}</span><strong>${esc(opts.where)}</strong></div>
          <div class="k3d-brief-item"><span class="k3d-brief-lbl">${t('متى أذهب؟', 'When to go')}</span><strong>${esc(opts.when)}</strong></div>
          ${opts.bring ? `<div class="k3d-brief-item"><span class="k3d-brief-lbl">${t('ماذا أحضر؟', 'What to bring')}</span><strong>${esc(opts.bring)}</strong></div>` : ''}
        </div>

        ${hintHtml}

        <div class="k3d-action-bar">
          <button type="button" class="btn btn-primary" id="${id}-primary">${ico(opts.primaryIcon || 'play')}<span>${esc(opts.primaryLabel)}</span></button>
          <button type="button" class="btn btn-lime" id="${id}-showme">${ico('pin')}<span>${esc(opts.showMeLabel || t('أرني الموقع', 'Show Me'))}</span></button>
          <button type="button" class="btn" id="${id}-showpath">${ico('route')}<span>${t('عرض المسار', 'Show Path')}</span></button>
          <button type="button" class="btn" id="${id}-hidepath" hidden>${ico('close')}<span>${t('إخفاء المسار', 'Hide Path')}</span></button>
          <button type="button" class="btn" id="${id}-explore">${ico('explore')}<span>${t('استكشاف حر', 'Explore 3D')}</span></button>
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
            <button type="button" class="k3d-tool-btn" id="${id}-iso" title="${t('منظور 3D', '3D Isometric')}">3D</button>
            <button type="button" class="k3d-tool-btn" id="${id}-top" title="${t('منظور علوي', 'Top-Down')}">2D</button>
            <button type="button" class="k3d-tool-btn" id="${id}-zin" title="${t('تكبير', 'Zoom In')}">+</button>
            <button type="button" class="k3d-tool-btn" id="${id}-zout" title="${t('تصغير', 'Zoom Out')}">−</button>
            <button type="button" class="k3d-tool-btn" id="${id}-rst" title="${t('إعادة الكاميرا', 'Reset')}">${ico('restart')}</button>
            <button type="button" class="k3d-tool-btn" id="${id}-fs" title="${t('ملء الشاشة', 'Fullscreen')}">${ico('expand')}</button>
          </div>

          <div class="k3d-info-pill" id="${id}-info" hidden></div>

          <div class="k3d-sim-bar" id="${id}-simbar" hidden>
            <span class="k3d-sim-msg" id="${id}-simmsg"></span>
            <div class="k3d-sim-btns">
              <button type="button" class="btn btn-primary btn-sm" id="${id}-play">${ico('pause')}</button>
              <button type="button" class="btn btn-sm" id="${id}-restart">${ico('restart')}</button>
              <button type="button" class="btn btn-sm" id="${id}-spd">1x</button>
              ${opts.extraSimBtn ? `<button type="button" class="btn btn-lime btn-sm" id="${id}-extrasim">${ico('eye')}<span>${esc(opts.extraSimBtn)}</span></button>` : ''}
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
      visibleLandmarks: opts.visibleLandmarks || null,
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
        showInfo(isAr() ? lm.ar : lm.en, isAr() ? lm.info_ar : lm.info_en);
      }
    });
    if (!ok) {
      if (loaderEl) loaderEl.hidden = true;
      if (fallbackEl) fallbackEl.hidden = false;
    }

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

    playBtn.addEventListener('click', () => {
      const playing = eng.togglePlay();
      playBtn.innerHTML = playing ? ico('pause') : ico('play');
    });
    host.querySelector(`#${id}-restart`).addEventListener('click', () => {
      eng.restartSimulation();
      playBtn.innerHTML = ico('pause');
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
      what: t('المشاركة في البروفة الرسمية ومعرفة مسار الدخول والجلوس', 'Attend official rehearsal and preview entry & seating'),
      where: t(`نقطة التجمع (${gBld}) ← البوابة الشرقية 3 ← قطاع ${profile.college_code}`, `Gathering (${gBld}) → East Gate 3 → ${profile.college_code} Block`),
      when: t(`${rDate} • 05:00 مساءً`, `${rDate} • 5:00 PM`),
      bring: t('البطاقة الجامعية + الزي المعتمد', 'KFUPM ID + Rehearsal Attire'),
      primaryLabel: t('عِش تجربة البروفة', 'Experience the Rehearsal'),
      primaryIcon: 'play',
      defaultLandmark: gLm,
      visibleLandmarks: [gLm, 'gate-3', 'stadium-b36'],
      onReady: () => ui.eng.showLandmark(gLm, { instant: true })
    });

    ui.showMeBtn.addEventListener('click', () => ui.eng.showLandmark(gLm));
    ui.showPathBtn.addEventListener('click', () => {
      ui.eng.showPath('rehearsal', profile);
      ui.hidePathBtn.hidden = false;
      ui.showInfo(t('مسار البروفة', 'Rehearsal Route'), t(`من نقطة التجمع (${gBld}) عبر البوابة 3 إلى قطاع ${profile.college_code}`, `From ${gBld} through Gate 3 to ${profile.college_code} block`));
    });
    ui.primaryBtn.addEventListener('click', () => {
      ui.simBar.hidden = false;
      ui.hidePathBtn.hidden = false;
      ui.playBtn.innerHTML = ico('pause');
      ui.eng.startSimulation('rehearsal', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.35
            ? t('التوجه من نقطة التجمع إلى بوابة الاستاد الشرقية 3...', 'Walking from gathering area to Stadium East Gate 3...')
            : (u < 0.75 ? t('الدخول عبر الممر المفتوح للبوابة 3 إلى أرض الملعب...', 'Entering open Gate 3 passageway into the stadium...')
              : t(`الوصول إلى قطاع كلية ${profile.college_code} والتدريب على الجلوس.`, `Arriving at ${profile.college_code} seating block.`));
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
      what: t('القيادة من بوابة الجامعة إلى الموقف المخصص وحفظ الموقع للعودة', 'Drive from KFUPM entrance to your assigned parking & save ReturnPath'),
      where: `${univGate} → ${parkName}`,
      when: t('يوم الحفل • 04:30 – 05:30 مساءً', 'Ceremony Day • 4:30 – 5:30 PM'),
      bring: t('البطاقة الجامعية / تصريح الدخول', 'KFUPM ID / Parking Pass'),
      primaryLabel: t('ابدأ محاكاة القيادة والموقف', 'Start Parking Simulation'),
      primaryIcon: 'car',
      showMeLabel: t('أرني موقفي', 'Show My Parking'),
      hintHtml: global.renderStationVisualHint ? global.renderStationVisualHint(6, profile, isAr()) : '',
      defaultLandmark: parkType,
      visibleLandmarks: [parkType, isOutdoor ? 'univ-entrance-parking' : 'univ-entrance-mountain', isOutdoor ? 'bus-stop-p2' : 'bus-stop-p4f'],
      onReady: () => ui.eng.showLandmark(parkType, { instant: true })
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
      ui.playBtn.innerHTML = ico('pause');
      ui.eng.startSimulation('parking-drive', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.3
            ? t('عبور بوابة جامعة الملك فهد للبترول والمعادن بالسيارة...', 'Driving beneath the iconic KFUPM University Entrance...')
            : (u < 0.82 ? t(`القيادة عبر الشوارع نحو ${parkName}...`, `Driving along campus boulevards to ${parkName}...`)
              : t('إيقاف السيارة ونزول الخريج باتجاه محطة الحافلة.', 'Car parked — graduate exiting vehicle toward bus shelter.'));
        }
      });
    });

    const lots = (DATA.parking || []).slice(0, 4);
    ui.extraPanel.innerHTML = `
      <div class="k3d-sub-row">
        <div class="k3d-floor-pills">
          <span class="k3d-mini-lbl">${t('معاينة طوابق الموقف 3D:', 'Inspect 3D Parking Floors:')}</span>
          <button type="button" class="chip" data-pk="parking-4f">${t('مبنى 4 أدوار', '4-Floor Bldg')}</button>
          <button type="button" class="chip" data-fl="1">${t('الدور 1', 'Floor 1')}</button>
          <button type="button" class="chip" data-fl="2">${t('الدور 2', 'Floor 2')}</button>
          <button type="button" class="chip" data-fl="3">${t('الدور 3', 'Floor 3')}</button>
          <button type="button" class="chip" data-fl="4">${t('الدور 4', 'Floor 4')}</button>
          <button type="button" class="chip" data-pk="parking-outdoor">${t('المواقف الخارجية P2', 'Outdoor Lot P2')}</button>
          <button type="button" class="btn btn-lime btn-sm" id="v9-save-returnpath">${ico('pin')}<span>${t('حفظ الموقف (ReturnPath)', 'Save Spot (ReturnPath)')}</span></button>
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
      <p class="k3d-sim-disclaimer">${t('ملاحظة: نسب إشغال SmartPark وأعداد المواقف المتاحة بيانات تشغيلية محاكاة.', 'Note: SmartPark occupancy and available space counts are simulated operational data.')}</p>
    `;

    ui.extraPanel.querySelectorAll('[data-pk]').forEach((b) => {
      b.addEventListener('click', () => ui.eng.showLandmark(b.dataset.pk));
    });
    ui.extraPanel.querySelectorAll('[data-fl]').forEach((b) => {
      b.addEventListener('click', () => {
        const fl = Number(b.dataset.fl);
        ui.eng.inspectParkingFloor(fl);
        ui.showInfo(t(`مبنى المواقف — الدور ${fl}`, `4-Floor Parking — Level ${fl}`), t('اسحب للتدوير ومعاينة طابق الموقف.', 'Drag to orbit and inspect this floor.'));
      });
    });
    const saveRp = ui.extraPanel.querySelector('#v9-save-returnpath');
    if (saveRp) {
      saveRp.addEventListener('click', () => {
        if (typeof global.saveKFUPathLot === 'function') global.saveKFUPathLot(parkName);
        ui.showInfo(t('تم حفظ موقع سيارتك', 'ReturnPath Saved'), parkName);
      });
    }

    return { destroy: ui.destroy };
  }

  // ==================== STATION 7: SHUTTLE BUSES (CLEAN FOCUSED CARD) ====================
  function mountStation7Shuttle(host, profile) {
    const isOutdoor = global.getGraduateParkingType(profile) === 'parking-outdoor';
    const shelterId = isOutdoor ? 'bus-stop-p2' : 'bus-stop-p4f';
    const shelterName = isOutdoor
      ? t('محطة الحافلات 2 (المواقف P2)', 'Bus Shelter 2 (Outdoor P2)')
      : t('محطة الحافلات 1 (مبنى 59)', 'Bus Shelter 1 (4F Parking)');

    const ui = create3DViewerShell(host, {
      what: t('المشي لمحطة الانتظار المكيفة وركوب الحافلة الترددية نحو الاستاد', 'Walk to your glass bus shelter and board the shuttle to the Stadium'),
      where: `${shelterName} → ${t('محطة الاستاد الشرقية (البوابة 3)', 'Stadium East Bus Hub (Gate 3)')}`,
      when: t('خدمة متواصلة • 54 حافلة ترددية (محاكاة)', 'Continuous service • 54 simulated buses'),
      primaryLabel: t('ابدأ محاكاة الحافلة الترددية', 'Start Shuttle Simulation'),
      primaryIcon: 'bus',
      hintHtml: global.renderStationVisualHint ? global.renderStationVisualHint(7, profile, isAr()) : '',
      defaultLandmark: shelterId,
      visibleLandmarks: [shelterId, 'bus-stop-stadium'],
      onReady: () => ui.eng.showLandmark(shelterId, { instant: true })
    });

    ui.showMeBtn.addEventListener('click', () => ui.eng.showLandmark(shelterId));
    ui.showPathBtn.addEventListener('click', () => {
      ui.eng.showPath('shuttle-ride', profile);
      ui.hidePathBtn.hidden = false;
      ui.showInfo(t('مسار الحافلة الترددية', 'Shuttle Bus Route'), `${shelterName} → ${t('محطة الاستاد الشرقية', 'Stadium East Hub')}`);
    });
    ui.primaryBtn.addEventListener('click', () => {
      ui.simBar.hidden = false;
      ui.hidePathBtn.hidden = false;
      ui.playBtn.innerHTML = ico('pause');
      ui.eng.startSimulation('shuttle-ride', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.16
            ? t('انتظار الحافلة داخل المحطة المكيفة وصعود الخريج...', 'Waiting at glass shelter & boarding KFUPM shuttle...')
            : (u < 0.86 ? t('الحافلة تعبر شارع الجامعة نحو محطة الاستاد...', 'Shuttle traveling along campus boulevard to Stadium...')
              : t('وصول الحافلة ونزول الخريج أمام البوابة الشرقية 3.', 'Arrived at Stadium East Hub — graduate exiting bus.'));
        }
      });
    });

    function renderFocusedBusCard() {
      const buses = ui.eng.getSimulatedBusSchedule(profile);
      const nextBus = buses[0];
      const mins = nextBus ? nextBus.etaMin : 2;
      const countdownText = isAr()
        ? (mins <= 1 ? 'الحافلة تصل خلال دقيقة واحدة' : (mins === 2 ? 'الحافلة تصل خلال دقيقتين' : `الحافلة تصل خلال ${mins} دقائق`))
        : `Bus arrives in ${mins} ${mins === 1 ? 'minute' : 'minutes'}`;

      ui.extraPanel.innerHTML = `
        <div class="v9-bus-spotlight">
          <div class="v9-bus-main">
            <span class="badge badge-lime">${ico('bus')} ${t('الحافلة الموصى بها', 'Next Recommended Bus')} • ${esc(nextBus ? nextBus.busId : 'GREEN-01')}</span>
            <div class="v9-bus-countdown">${esc(countdownText)}</div>
            <div style="font-size:0.82rem;color:var(--text-2);">
              ${t('محطة الركوب:', 'Pickup:')} <strong>${esc(shelterName)}</strong> •
              ${t('الوجهة:', 'Destination:')} <strong>${t('محطة الاستاد الشرقية (البوابة 3)', 'Stadium East Hub (Gate 3)')}</strong>
            </div>
          </div>
          <div class="v9-bus-meta">
            <span class="badge">${t('أسطول 54 حافلة • ساعة موحدة', '54-Bus Fleet • Shared Clock')}</span>
            <p class="k3d-sim-disclaimer" style="margin-top:6px;">${t('بيانات تشغيلية محاكاة — يعرض المسار المخصص لك هنا لتقليل الازدحام البصري.', 'Simulated operational data — focused on your assigned bus line.')}</p>
          </div>
        </div>
      `;
    }
    renderFocusedBusCard();
    activeTimers.push(setInterval(renderFocusedBusCard, 2000));

    return { destroy: ui.destroy };
  }

  // ==================== STATION 8: ROUTE TO STADIUM GATE ====================
  function mountStation8Gates(host, profile) {
    const ui = create3DViewerShell(host, {
      what: t('المشي من نقطة النزول والدخول عبر بوابة الاستاد المفتوحة', 'Walk from drop-off and enter through your open stadium gate'),
      where: t('بوابة الاستاد 3 (الشرقية — الخريجون)', 'Stadium Gate 3 (East — Graduates)'),
      when: t('يوم الحفل • 06:00 – 07:00 مساءً', 'Ceremony Day • 6:00 – 7:00 PM'),
      bring: t('بطاقة الخريج الرقمية (QR)', 'Graduate Digital Pass (QR)'),
      primaryLabel: t('ابدأ محاكاة دخول البوابة 3', 'Start Gate 3 Entry Simulation'),
      primaryIcon: 'gate',
      hintHtml: global.renderStationVisualHint ? global.renderStationVisualHint(8, profile, isAr()) : '',
      defaultLandmark: 'gate-3',
      visibleLandmarks: ['bus-stop-stadium', 'gate-3', 'stadium-b36'],
      onReady: () => ui.eng.showLandmark('gate-3', { instant: true })
    });

    ui.showMeBtn.addEventListener('click', () => ui.eng.showLandmark('gate-3'));
    ui.showPathBtn.addEventListener('click', () => {
      ui.eng.showPath('gate-entry', profile);
      ui.hidePathBtn.hidden = false;
      ui.showInfo(t('بوابة الاستاد 3 (الشرقية)', 'Stadium Gate 3 (East)'), t('ممر مشاة مفتوح بالكامل إلى أرض الملعب.', 'Open unobstructed pedestrian passageway into the stadium.'));
    });
    ui.primaryBtn.addEventListener('click', () => {
      ui.simBar.hidden = false;
      ui.hidePathBtn.hidden = false;
      ui.playBtn.innerHTML = ico('pause');
      ui.eng.startSimulation('gate-entry', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.45
            ? t('المشي على الرصيف باتجاه بوابة الاستاد الشرقية 3...', 'Walking along plaza toward Stadium East Gate 3...')
            : t('عبور الممر المفتوح للبوابة 3 إلى داخل الاستاد.', 'Walking through open Gate 3 passageway into the stadium.');
        }
      });
    });

    ui.extraPanel.innerHTML = `
      <div class="v9-gate-hero-strip">
        <div class="v9-gate-num-badge"><span>GATE</span><strong>3</strong></div>
        <div style="flex:1;">
          <strong>${t('البوابة الشرقية 3 — مخصصة للخريجين', 'East Gate 3 — Designated for Graduates')}</strong>
          <div style="font-size:0.8rem;color:var(--text-2);">${t('بوابات الاستاد منفصلة تماماً عن بوابتي الجامعة الرئيسيتين.', 'Stadium gates are strictly separate from the two KFUPM university entrances.')}</div>
        </div>
      </div>
      <div class="k3d-floor-pills">
        <span class="k3d-mini-lbl">${t('معاينة بوابات الاستاد الـ 5:', 'Inspect 5 Stadium Gates:')}</span>
        <button type="button" class="chip" data-gt="gate-1" data-rt="gate-1-entry">${t('بوابة 1 (الغربية)', 'Gate 1 (West)')}</button>
        <button type="button" class="chip" data-gt="gate-2" data-rt="gate-2-entry">${t('بوابة 2 (الشمالية)', 'Gate 2 (North)')}</button>
        <button type="button" class="chip" data-gt="gate-3" data-rt="gate-entry">${t('بوابة 3 (الشرقية — الخريجون)', 'Gate 3 (East — Graduates)')}</button>
        <button type="button" class="chip" data-gt="gate-4" data-rt="gate-4-entry">${t('بوابة 4 (الجنوبية)', 'Gate 4 (South)')}</button>
        <button type="button" class="chip" data-gt="gate-5" data-rt="gate-5-entry">${t('بوابة 5 (قابلة للتخصيص)', 'Gate 5 (Configurable)')}</button>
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
    const theme = global.getCollegeTheme ? global.getCollegeTheme(profile.college_code) : { hex: '#A3F038', code: profile.college_code, ar: profile.college_ar, en: profile.college_en };
    const genderAr = profile.gender === 'female' ? 'قطاع الطالبات (السجادة الوردية)' : 'قطاع الطلاب (السجادة الزرقاء)';
    const genderEn = profile.gender === 'female' ? 'Female Section (Pink Carpet)' : 'Male Section (Blue Carpet)';
    const seatMeta = t(
      `${theme.ar} (${theme.code}) • ${genderAr} • قطاع ${profile.seating_section || 'A'} • صف ${profile.seating_row || '—'} • مقعد ${profile.seating_seat || '—'}`,
      `${theme.en} (${theme.code}) • ${genderEn} • Zone ${profile.seating_section || 'A'} • Row ${profile.seating_row || '—'} • Seat ${profile.seating_seat || '—'}`
    );

    const ui = create3DViewerShell(host, {
      what: t('التعرف على قطاع كليتك والجلوس في موقعك المواجه لمنصة KFUPath', 'Locate your college seating block and preview your stage view'),
      where: seatMeta,
      when: t('الجلوس قبل الحفل بـ 30 دقيقة (07:30 مساءً)', 'Be seated 30 mins before start (7:30 PM)'),
      primaryLabel: t('اعثر على مقعدي (Find My Seat)', 'Find My Seat'),
      primaryIcon: 'seat',
      extraSimBtn: t('منظور المقعد باتجاه المنصة', 'First-Person Stage View'),
      hintHtml: global.renderStationVisualHint ? global.renderStationVisualHint(9, profile, isAr()) : '',
      defaultLandmark: 'stadium-b36',
      visibleLandmarks: ['stadium-b36', 'gate-3'],
      onReady: () => {
        ui.eng.highlightGraduateCollegeSeats(profile, { aerialFirst: true });
      }
    });

    ui.showMeBtn.addEventListener('click', () => {
      ui.eng.highlightGraduateCollegeSeats(profile, { aerialFirst: true });
      ui.showInfo(t(`قطاع كلية ${theme.code}`, `${theme.code} College Block`), seatMeta);
    });
    ui.showPathBtn.addEventListener('click', () => {
      ui.eng.highlightGraduateCollegeSeats(profile, { aerialFirst: false });
      ui.eng.showPath('find-seat', profile);
      ui.hidePathBtn.hidden = false;
    });
    ui.primaryBtn.addEventListener('click', () => {
      ui.simBar.hidden = false;
      ui.hidePathBtn.hidden = false;
      ui.playBtn.innerHTML = ico('pause');
      ui.eng.highlightGraduateCollegeSeats(profile, { aerialFirst: false });
      ui.eng.startSimulation('find-seat', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.85
            ? t(`التوجه نحو قطاع ${theme.code} (${genderAr})...`, `Walking to ${theme.code} block (${genderEn})...`)
            : t('وصلت إلى قطاع كليتك مواجهاً لشاشة KFUPath.', 'Arrived at your college block facing the KFUPath stage.');
        }
      });
    });
    if (ui.extraSimBtn) {
      ui.extraSimBtn.addEventListener('click', () => {
        ui.eng.stopSimulation();
        ui.eng.highlightGraduateCollegeSeats(profile, { stageFirstPerson: true });
        ui.showInfo(t('منظور المقعد باتجاه المنصة', 'First-Person Stage View'), t('تشاهد الآن منصة KFUPath الرئيسية من قطاع كليتك.', 'Viewing the KFUPath stage directly from your college block.'));
      });
    }

    ui.extraPanel.innerHTML = `
      <div class="k3d-seat-note">
        <span class="badge" style="background:${theme.hex};color:${theme.textOn};border:none;">${esc(theme.code)}</span>
        <strong>${esc(seatMeta)}</strong>
      </div>
      <p class="k3d-sim-disclaimer">${t('ملاحظة: يعتمد التمييز على التوزيع المعتمد لـ 24 قطاعاً؛ وموقع المقعد الفردي توضيحي داخل قطاع كليتك.', 'Note: College block highlighting matches the 24-block layout; individual chair position is illustrative.')}</p>
    `;

    return { destroy: ui.destroy };
  }

  // ==================== STATION 10: PROCESSION & LINEUP ====================
  function mountStation10Procession(host, profile) {
    let fpv = false;
    const theme = global.getCollegeTheme ? global.getCollegeTheme(profile.college_code) : { hex: '#A3F038', code: profile.college_code };
    const ui = create3DViewerShell(host, {
      what: t('السير في مسيرة التخرج الرسمية نحو المنصة لاستلام الشهادة', 'March in the official graduation procession to the stage'),
      where: t(`من قطاع ${theme.code} ← الممر المركزي ← منصة KFUPath ← البوابة 1`, `From ${theme.code} Block → Central Aisle → KFUPath Stage → Exit Gate 1`),
      when: t(`ترتيبك الشخصي في الاصطفاف: #${profile.procession_order || 1}`, `Personal Lineup Order: #${profile.procession_order || 1}`),
      primaryLabel: t('ابدأ محاكاة مسيرة التخرج', 'Start Procession Simulation'),
      primaryIcon: 'stage',
      extraSimBtn: t('تبديل المنظور (أول/ثالث)', 'Toggle 1st / 3rd Person'),
      hintHtml: global.renderStationVisualHint ? global.renderStationVisualHint(10, profile, isAr()) : '',
      defaultLandmark: 'stadium-b36',
      visibleLandmarks: ['stadium-b36', 'gate-1'],
      onReady: () => ui.eng.highlightGraduateCollegeSeats(profile, { aerialFirst: false })
    });

    ui.showMeBtn.addEventListener('click', () => ui.eng.flyTo(-21, 4, -14, 4, 14, -4));
    ui.showPathBtn.addEventListener('click', () => {
      ui.eng.showPath('procession', profile);
      ui.hidePathBtn.hidden = false;
      ui.showInfo(t('مسار المسيرة الرسمي', 'Official Procession Route'), t(`ترتيبك في اصطفاف ${theme.code}: #${profile.procession_order || 1}`, `Your ${theme.code} lineup order: #${profile.procession_order || 1}`));
    });
    ui.primaryBtn.addEventListener('click', () => {
      ui.simBar.hidden = false;
      ui.hidePathBtn.hidden = false;
      ui.playBtn.innerHTML = ico('pause');
      ui.eng.startSimulation('procession', profile, {
        onUpdate: ({ t: u }) => {
          ui.simMsg.textContent = u < 0.48
            ? t(`انطلاق مسيرة كلية ${theme.code} نحو منصة KFUPath...`, `${theme.code} procession marching toward the KFUPath stage...`)
            : (u < 0.68 ? t('لحظة الصعود أمام المنصة واستلام الشهادة — ألف مبروك!', 'Stage arrival & certificate presentation — Congratulations!')
              : t('الخروج المنظم للمسيرة باتجاه البوابة الغربية 1...', 'Exiting smoothly toward West Gate 1...'));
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

  // ==================== STATION 11: AFTER THE CEREMONY (EMOTIONAL + GUEST RADAR) ====================
  function mountStation11AfterCeremony(host, profile, opts = {}) {
    const theme = global.getCollegeTheme(profile.college_code);
    const ar = isAr();
    const savedLot = opts.savedLot || t('مبنى المواقف 4 أدوار (P59)', '4-Floor Parking Building (P59)');
    const g1Dist = 42, g2Dist = 68;

    host.innerHTML = `
      <div class="v9-st11-grid">
        <div class="v9-st11-char-card" style="border-color:${theme.border};">
          <div class="v9-char-stage">
            ${global.renderSaudiGraduateSVG(profile, { celebrating: true })}
          </div>
          <div style="text-align:center;">
            <span class="badge" style="background:${theme.hex};color:${theme.textOn};border:none;">${esc(theme.code)} • BATCH 57</span>
            <h3 style="margin:8px 0 4px;font-size:1.3rem;">${ar ? 'ألف مبروك التخرج، ' : 'Congratulations, '}${esc(ar ? profile.name_ar : profile.name_en)}</h3>
            <p style="margin:0;font-size:0.85rem;color:var(--text-2);">${esc(ar ? theme.ar : theme.en)} • ${esc(ar ? profile.degree_ar : profile.degree_en)}</p>
          </div>
          <div class="v9-st11-media-btns">
            <button type="button" class="btn btn-primary" id="st11-video">${ico('video')}<span>${t('شاهد فيديو تخرجي', 'Watch My Graduation Video')}</span></button>
            <button type="button" class="btn btn-lime" id="st11-mem">${ico('download')}<span>${t('تحميل بطاقة الذكرى', 'Download Memory Card')}</span></button>
            <button type="button" class="btn" id="st11-celebrate">${ico('sparkle')}<span>${t('عرض شاشة الاحتفال', 'Open Celebration View')}</span></button>
          </div>
        </div>

        <div class="v9-st11-radar-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <strong style="font-size:1.05rem;">${ico('users')} ${t('رادار لقاء الضيوف (Guest Radar)', 'Guest Meeting Radar')}</strong>
            <span class="badge badge-lime">${t('ساحة برج الجامعة', 'Water Tower Plaza')}</span>
          </div>
          <div class="v9-radar-visual">
            <div class="v9-radar-ring r1"></div>
            <div class="v9-radar-ring r2"></div>
            <div class="v9-radar-dot grad" title="${t('أنت', 'You')}">${t('أنت', 'You')}</div>
            <div class="v9-radar-dot g1">${t('ضيف 1', 'G1')}</div>
            <div class="v9-radar-dot g2">${t('ضيف 2', 'G2')}</div>
          </div>
          <div class="v9-radar-list">
            <div class="v9-radar-row"><span>${t('الضيف #1 (المدرج الشمالي)', 'Guest #1 (North Stand)')}</span><strong>~${g1Dist}m</strong></div>
            <div class="v9-radar-row"><span>${t('الضيف #2 (المدرج الشمالي)', 'Guest #2 (North Stand)')}</span><strong>~${g2Dist}m</strong></div>
            <div class="v9-radar-row"><span>${t('موقفك المحفوظ (ReturnPath)', 'Saved Parking (ReturnPath)')}</span><strong>${esc(savedLot)}</strong></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
            <button type="button" class="btn btn-primary btn-sm" id="st11-return-park">${ico('car')}<span>${t('العودة إلى الموقف 3D', 'Navigate Back to Parking')}</span></button>
            <button type="button" class="btn btn-sm" id="st11-tower">${ico('tower')}<span>${t('نقطة اللقاء: برج الجامعة', 'Meeting: Water Tower')}</span></button>
          </div>
          <p class="k3d-sim-disclaimer" style="margin-top:8px;">${t('ملاحظة: رادار الضيوف محاكاة تفاعلية إرشادية ولا يتطلب إنشاء حساب للضيوف أو تتبع GPS حي بين الأجهزة.', 'Note: Guest Radar is a simulated guidance visualization (not live cross-device GPS tracking; no guest accounts required).')}</p>
        </div>
      </div>
    `;

    host.querySelector('#st11-video').addEventListener('click', () => global.openGraduationVideoModal(profile, isAr()));
    host.querySelector('#st11-mem').addEventListener('click', () => global.downloadMemoryCardPNG(profile, isAr()));
    host.querySelector('#st11-celebrate').addEventListener('click', () => openFinalCelebrationModal(profile, opts));
    host.querySelector('#st11-return-park').addEventListener('click', () => opts.onOpenMap && opts.onOpenMap(global.getGraduateParkingType(profile)));
    host.querySelector('#st11-tower').addEventListener('click', () => opts.onOpenMap && opts.onOpenMap('water-tower'));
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
        <div class="v9-cel-bg-silhouette" aria-hidden="true"></div>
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
            <p class="v9-cel-msg">${t('أتممت جميع مراحل الاستعداد ليوم تخرجك في جامعة الملك فهد للبترول والمعادن. نفخر بك ونتمنى لك حفلاً لا يُنسى!', 'You have completed every step of your KFUPM graduation guide. We are proud of your achievement and wish you an unforgettable ceremony!')}</p>
            <div class="v9-cel-actions">
              <button type="button" class="btn btn-primary" id="cel-video">${ico('video')}<span>${t('شاهد فيديو تخرجي', 'Watch My Graduation Video')}</span></button>
              <button type="button" class="btn btn-lime" id="cel-mem">${ico('download')}<span>${t('تحميل ذكرى التخرج', 'Download My Graduation Memory')}</span></button>
              <button type="button" class="btn" id="cel-share">${ico('share')}<span>${t('مشاركة إنجازي', 'Share My Achievement')}</span></button>
              <button type="button" class="btn" id="cel-guests">${ico('users')}<span>${t('لقاء ضيوفي', 'Meet My Guests')}</span></button>
              <button type="button" class="btn" id="cel-close">${ico('close')}<span>${t('العودة إلى رحلتي', 'Return to My Journey')}</span></button>
            </div>
            <p class="k3d-sim-disclaimer" style="margin-top:12px;">${t('توضيح: يمثل هذا الإنجاز إتمام خطوات الدليل الرقمي في KFUPath، ولا يُعد وثيقة تخرج أكاديمية رسمية من عمادة القبول والتسجيل.', 'Disclaimer: This celebrates completing the KFUPath digital guidance journey and is not an official academic graduation certification.')}</p>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    // Lightweight golden confetti animation (respects prefers-reduced-motion)
    const canvas = modal.querySelector('#v9-gold-confetti');
    const ctx = canvas.getContext('2d');
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = null;
    if (!reduced) {
      const resizeC = () => { canvas.width = global.innerWidth; canvas.height = global.innerHeight; };
      resizeC();
      const pieces = Array.from({ length: 85 }, (_, i) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        w: 6 + (i % 5) * 2,
        h: 4 + (i % 3) * 2,
        vy: 1.4 + (i % 5) * 0.55,
        vx: Math.sin(i) * 0.6,
        rot: Math.random() * Math.PI * 2,
        col: i % 3 === 0 ? '#D4AF37' : (i % 3 === 1 ? '#F4D573' : theme.hex)
      }));
      const draw = () => {
        rafId = requestAnimationFrame(draw);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of pieces) {
          p.y += p.vy; p.x += p.vx; p.rot += 0.04;
          if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.col;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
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
        ? `أتممت رحلتي للاستعداد لحفل تخرج دفعة 57 في جامعة الملك فهد للبترول والمعادن عبر KFUPath! — ${profile.name_ar}`
        : `I completed my KFUPM Batch 57 Graduation Journey on KFUPath! — ${profile.name_en}`;
      global.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });
    modal.querySelector('#cel-guests').addEventListener('click', () => {
      cleanup();
      if (opts.onOpenMap) opts.onOpenMap('water-tower');
    });
    modal.querySelector('#cel-close').addEventListener('click', cleanup);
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
          <button type="button" class="btn btn-primary btn-sm" id="fj-play">${ico('pause')}</button>
          <button type="button" class="btn btn-sm" id="fj-skip">${ico('skip')}<span>${t('تخطي', 'Skip')}</span></button>
          <button type="button" class="btn btn-sm" id="fj-restart">${ico('restart')}<span>${t('إعادة', 'Restart')}</span></button>
          <button type="button" class="btn btn-sm" id="fj-spd">1x</button>
          <button type="button" class="btn btn-danger btn-sm" id="fj-exit">${ico('close')}<span>${t('خروج', 'Exit')}</span></button>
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
    eng.mountTo(modal.querySelector('#fj-canvas'), { labelsEl: modal.querySelector('#fj-labels'), showLabels: false });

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
      onComplete: () => { playBtn.innerHTML = ico('play'); }
    });

    playBtn.addEventListener('click', () => { playBtn.innerHTML = eng.togglePlay() ? ico('pause') : ico('play'); });
    modal.querySelector('#fj-skip').addEventListener('click', () => eng.skipJourneyStage());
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
          <span class="badge badge-lime">${ico('explore')} ${t('استكشاف الحرم الافتراضي', 'Virtual Campus Exploration')}</span>
          <span style="font-size:0.74rem;color:var(--text-2);">${t('تجربة ثلاثية الأبعاد افتراضية (ليست GPS حي أو Street View)', 'Virtual 3D Model Exploration (Not Live GPS or Street View)')}</span>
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
      <div class="k3d-minimap-box" title="${t('موقعك الافتراضي', 'Virtual Position')}">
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
    openExploreOverlay
  };
})(window);

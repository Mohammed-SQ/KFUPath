/* ==========================================================================
   KFUPath V12 — Premium, Accessible, Full-Width Guest Experience
   Completely separate from the Graduate dashboard.
   Connected to the single shared 54-bus simulation (window.kfupmEngine).
   Lazy-loads 3D previews on demand — zero simultaneous WebGL canvases.
   ========================================================================== */
(function (global) {
  'use strict';

  let liveBusTimer = null;
  let activePanel = 'home'; // 'home' | 'invitation' | 'parking' | 'bus' | 'entrance' | 'seating' | 'meeting' | 'accessibility'
  let selectedGuestGate = 'gate-1';
  let selectedMeetingId = 'water-tower';

  function clearGuestTimers() {
    if (liveBusTimer) { clearInterval(liveBusTimer); liveBusTimer = null; }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function friendlyEtaAr(etaSec, arrived) {
    if (arrived || etaSec <= 0) return 'وصلت الحافلة الآن';
    const mins = Math.ceil(etaSec / 60);
    if (mins <= 1) return 'الحافلة القادمة خلال دقيقة واحدة';
    if (mins === 2) return 'الحافلة القادمة خلال دقيقتين';
    return `الحافلة القادمة خلال ${mins} دقائق`;
  }

  function friendlyEtaEn(etaSec, arrived) {
    if (arrived || etaSec <= 0) return 'Bus Arrived Now';
    const mins = Math.ceil(etaSec / 60);
    return mins === 1 ? 'Next bus arriving in 1 minute' : `Next bus arriving in ${mins} minutes`;
  }

  function formatMMSS(etaSec, arrived, ar) {
    if (arrived || etaSec <= 0) return ar ? 'وصلت الحافلة' : 'Bus Arrived';
    const m = Math.floor(etaSec / 60);
    const s = etaSec % 60;
    return ar ? `${m} د ${String(s).padStart(2, '0')} ث` : `${m} min ${String(s).padStart(2, '0')} sec`;
  }

  // Lazy-load Three.js + mount shared kfupmEngine inside a guest 3D preview box
  async function launchGuest3DDemo(containerEl, demoType, ctx) {
    if (!containerEl) return;
    const ar = ctx.isAr();
    containerEl.hidden = false;
    containerEl.innerHTML = `<div class="vg-3d-loading">${ar ? 'جاري تحميل العرض ثلاثي الأبعاد...' : 'Loading 3D campus preview...'}</div>`;

    try {
      if (global.ensureThreeLoaded && !global.THREE) {
        await global.ensureThreeLoaded();
      }
      const eng = global.kfupmEngine;
      if (!eng) throw new Error('3D engine unavailable');

      containerEl.innerHTML = `
        <div class="vg-3d-stage-wrap">
          <div class="vg-3d-canvas" id="vg-3d-canvas"></div>
          <div class="vg-3d-bar">
            <span class="vg-3d-caption" id="vg-3d-caption">${ar ? 'عرض توضيحي ثلاثي الأبعاد للحرم الجامعي' : '3D Campus Visual Guide'}</span>
            <button type="button" class="btn btn-sm" id="vg-3d-close">${ar ? 'إغلاق العرض 3D' : 'Close 3D Preview'}</button>
          </div>
        </div>
      `;

      const canvasHost = containerEl.querySelector('#vg-3d-canvas');
      const capEl = containerEl.querySelector('#vg-3d-caption');
      eng.setLangProvider(() => (ctx.isAr() ? 'ar' : 'en'));
      eng.mountTo(canvasHost, { showLabels: false, manualControls: false });

      const dummyGuestProfile = { gender: 'male', college_code: 'CCM', parking_lot: ctx.state.savedLot || 'lot-59' };
      if (demoType === 'parking') {
        if (capEl) capEl.textContent = ar ? 'محاكاة: الوصول للموقف والمشي نحو محطة الحافلات' : 'Demo: Arriving at parking & walking to shuttle station';
        eng.startSimulation('parking-drive', dummyGuestProfile);
      } else if (demoType === 'bus') {
        if (capEl) capEl.textContent = ar ? 'محاكاة: محطة حافلات موقف 59 ورحلة الحافلة نحو الاستاد' : 'Demo: Shuttle station boarding & ride toward Stadium';
        eng.startSimulation('shuttle-ride', dummyGuestProfile);
      } else if (demoType === 'gate-1' || demoType === 'gate-2' || demoType === 'gate-4') {
        const gLabel = demoType === 'gate-1'
          ? (ar ? 'مسار المشي نحو البوابة الغربية 1 (ضيوف فئة 1)' : 'Walking demo to West Gate 1 (Category 1 Guests)')
          : demoType === 'gate-2'
            ? (ar ? 'مسار المشي نحو البوابة الشمالية 2 (ضيوف فئة 2)' : 'Walking demo to North Gate 2 (Category 2 Guests)')
            : (ar ? 'مسار المشي الميسّر نحو البوابة الجنوبية 4 (كبار السن)' : 'Accessible walking demo to South Gate 4 (Elderly & Mobility)');
        if (capEl) capEl.textContent = gLabel;
        eng.startSimulation(`${demoType}-entry`, dummyGuestProfile);
      } else if (demoType === 'seating') {
        if (capEl) capEl.textContent = ar ? 'نظرة سينمائية على مدرجات الضيوف الحرة ومنصة التخرج' : 'Cinematic stadium overview: Guest Stands (Free Seating) & Stage';
        eng.mountTo(canvasHost, { showLabels: false, manualControls: true });
        eng.showGuestStadiumOverview();
      }

      containerEl.querySelector('#vg-3d-close')?.addEventListener('click', () => {
        eng.stopSimulation();
        containerEl.innerHTML = '';
        containerEl.hidden = true;
      });
    } catch (e) {
      containerEl.innerHTML = `<div class="vg-3d-loading">${ar ? 'تعذر تحميل العرض 3D — يمكنك فتح الخريطة التفاعلية.' : 'Unable to load 3D preview — try opening the interactive map.'}</div>`;
    }
  }

  // ==================== SIMPLIFIED ELDERLY-FIRST MODE ====================
  function renderSimpleMode(host, ctx) {
    const ar = ctx.isAr();
    const grad = ctx.getGuestHostGrad();
    const eng = global.kfupmEngine;
    const arrData = eng ? eng.getStationArrivals('bus-stop-p4f', 1) : null;
    const nextBus = arrData && arrData.arrivals[0];
    const etaText = nextBus
      ? (ar ? friendlyEtaAr(nextBus.etaSec, nextBus.arrived) : friendlyEtaEn(nextBus.etaSec, nextBus.arrived))
      : (ar ? 'حافلات ترددية مستمرة كل بضع دقائق' : 'Continuous shuttles every few minutes');

    const voiceMsg = ar
      ? `مرحباً بك في حفل تخرج جامعة الملك فهد. أوقف سيارتك في مواقف العوائل 59، ثم استقل الحافلة الترددية إلى الاستاد. ${etaText}. لدخول كبار السن وذوي الإعاقة، استخدم البوابة الجنوبية رقم 4. الجلوس في مدرجات الضيوف حر بدون حجز.`
      : `Welcome to the KFUPM Graduation Ceremony. Park at Guest Lot 59, then board the shuttle bus to the Stadium. ${etaText}. For elderly and accessible entry, use South Gate 4. Guest stand seating is free seating.`;

    host.innerHTML = `
      <div class="vg-simple-wrap">
        <div class="vg-simple-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'الوضع المبسط لكبار السن' : 'Simplified Elderly Mode'}</span>
            <h1 class="vg-simple-title">${ar ? 'مرحباً بك في حفل التخرج' : 'Welcome to Graduation Day'}</h1>
            ${grad ? `<p class="vg-simple-sub">${ar ? 'ضيف الخريج:' : 'Guest of:'} <strong>${esc(ar ? grad.name_ar : grad.name_en)}</strong></p>` : ''}
          </div>
          <button type="button" class="btn btn-sm" id="vg-exit-simple">${ar ? 'العودة للعرض الكامل' : 'Exit Simple Mode'}</button>
        </div>

        <div class="vg-simple-grid">
          <button type="button" class="vg-simple-btn" id="vg-sm-park">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>
            <span>${ar ? '1. أين أوقف سيارتي؟' : '1. Where Do I Park?'}</span>
            <small>${ar ? 'مواقف العوائل 59 أو موقف كبار السن P-ACC' : 'Guest Lot 59 or Accessible P-ACC'}</small>
          </button>

          <button type="button" class="vg-simple-btn" id="vg-sm-bus">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><rect x="3" y="6" width="18" height="11" rx="2"/><path d="M3 11h18M7 17v2M17 17v2"/></svg>
            <span>${ar ? '2. أين الحافلة؟' : '2. Where Is My Bus?'}</span>
            <small>${esc(etaText)} (${ar ? 'محاكاة' : 'Simulated'})</small>
          </button>

          <button type="button" class="vg-simple-btn" id="vg-sm-gate">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>
            <span>${ar ? '3. من أين أدخل؟' : '3. Which Entrance?'}</span>
            <small>${ar ? 'البوابة الجنوبية 4 (مخصصة لكبار السن)' : 'South Gate 4 (Elderly & Accessible)'}</small>
          </button>

          <button type="button" class="vg-simple-btn vg-simple-voice" id="vg-sm-voice">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
            <span>${ar ? 'استمع للتوجيه الصوتي' : 'Listen to Voice Guide'}</span>
            <small>${ar ? 'قراءة صوتية واضحة للتعليمات' : 'Clear spoken instructions'}</small>
          </button>

          <button type="button" class="vg-simple-btn" id="vg-sm-help">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            <span>${ar ? 'أحتاج مساعدة الآن' : 'I Need Help Now'}</span>
            <small>${ar ? 'فتح قائمة المساعدة والأسئلة السريعة' : 'Open quick help & guidance'}</small>
          </button>
        </div>

        <div class="vg-simple-answer" id="vg-sm-answer" hidden></div>
      </div>
    `;

    const ansBox = host.querySelector('#vg-sm-answer');
    const showStepAnswer = (title, body, mapFocus) => {
      ansBox.hidden = false;
      ansBox.innerHTML = `
        <h2>${esc(title)}</h2>
        <p>${esc(body)}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:14px;">
          <button type="button" class="btn btn-primary" id="vg-sm-map-go" style="min-height:54px;font-size:1.1rem;">${ar ? 'افتح الموقع على الخريطة' : 'Open Location on Map'}</button>
          <button type="button" class="btn" id="vg-sm-read-this" style="min-height:54px;font-size:1.1rem;">${ar ? 'استمع لهذه الخطوة' : 'Read Aloud'}</button>
        </div>
      `;
      ansBox.querySelector('#vg-sm-map-go')?.addEventListener('click', () => ctx.go('map', { focus: mapFocus }));
      ansBox.querySelector('#vg-sm-read-this')?.addEventListener('click', () => ctx.speakText(body));
      ansBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    host.querySelector('#vg-exit-simple')?.addEventListener('click', () => {
      ctx.state.simpleMode = false;
      ctx.saveState();
      ctx.renderRoleNavbar();
      render(host, ctx);
    });
    host.querySelector('#vg-sm-park')?.addEventListener('click', () => showStepAnswer(
      ar ? 'مواقف الضيوف وكبار السن' : 'Guest & Accessible Parking',
      ar ? 'توجّه إلى مواقف العوائل 59 (الخط الأزرق) أو موقف P-ACC القريب مباشرة من البوابة الجنوبية 4 لكبار السن وذوي الإعاقة.' : 'Head to Guest Parking Lot 59 (Blue Line) or Lot P-ACC located directly beside accessible South Gate 4.',
      'parking-4f'
    ));
    host.querySelector('#vg-sm-bus')?.addEventListener('click', () => showStepAnswer(
      ar ? 'الحافلات الترددية للاستاد' : 'Stadium Shuttle Buses',
      ar ? `${etaText} من محطة حافلات موقف 59 باتجاه الاستاد الرياضي (محاكاة). كما تتوفر عربات نقل مساندة من موقف P-ACC.` : `${etaText} from Parking 59 Shuttle Station toward the Stadium (simulated). Accessible transfer carts also serve Lot P-ACC.`,
      'bus-stop-p4f'
    ));
    host.querySelector('#vg-sm-gate')?.addEventListener('click', () => showStepAnswer(
      ar ? 'البوابة الجنوبية 4 — دخول ميسّر' : 'South Gate 4 — Accessible Entry',
      ar ? 'البوابة الجنوبية 4 مخصصة لكبار السن وذوي الإعاقة بمدخل ممهد وقريب من المدرج الجنوبي. الجلوس في مدرجات الضيوف حر بدون حجز.' : 'South Gate 4 is dedicated to elderly and wheelchair-accessible guests with step-free entry near the South Stand. Guest seating is free seating.',
      'gate-4'
    ));
    host.querySelector('#vg-sm-voice')?.addEventListener('click', () => ctx.speakText(voiceMsg));
    host.querySelector('#vg-sm-help')?.addEventListener('click', () => ctx.openHelp());
  }

  // ==================== MAIN GUEST HOMEPAGE + 7 SUB-VIEWS ====================
  function render(host, ctx) {
    clearGuestTimers();
    if (!host) return;
    if (ctx.state.simpleMode) {
      renderSimpleMode(host, ctx);
      return;
    }

    const ar = ctx.isAr();
    const grad = ctx.getGuestHostGrad();
    const col = grad && ctx.COL_MAP[grad.college_code]
      ? ctx.COL_MAP[grad.college_code]
      : { name_ar: grad ? grad.college_ar : '', name_en: grad ? grad.college_en : '', color: '#A3F038' };

    // Top Full-Width Cinematic Welcome Banner (always visible on Home, compact header on sub-views)
    if (activePanel === 'home') {
      host.innerHTML = `
        <div class="vg-shell">
          <section class="vg-hero">
            <img class="vg-hero-bg" src="./assets/landing/ending-ceremony.webp" width="1440" height="720" alt="${ar ? 'حفل تخرج جامعة الملك فهد للبترول والمعادن' : 'KFUPM Graduation Stadium Ceremony'}">
            <div class="vg-hero-overlay"></div>
            <div class="vg-hero-content">
              <div class="vg-hero-top-row">
                <span class="vg-badge-lime">
                  ${grad
                    ? (ar ? `دعوة خاصة لحفل التخرج · دفعة 57 · ضيف #${Math.min(2, Math.max(1, ctx.state.guestSlotNum || 1))}` : `Personal Ceremony Invitation · Batch 57 · Guest #${Math.min(2, Math.max(1, ctx.state.guestSlotNum || 1))}`)
                    : (ar ? 'دليل الضيف العام · دفعة 57 (لا يُعد تذكرة دخول رسمية)' : 'Public Guest Guide · Batch 57 (Not an Official Admission Pass)')}
                </span>
                ${!grad ? `
                  <div class="vg-hero-invite-actions">
                    <button type="button" class="btn btn-sm btn-lime" id="vg-scan-qr-btn">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v6h-6"/></svg>
                      <span>${ar ? 'مسح رمز QR للدعوة' : 'Scan Invitation QR'}</span>
                    </button>
                    <button type="button" class="btn btn-sm" id="vg-demo-inv-btn">${ar ? 'معاينة دعوة نموذجية' : 'Preview Sample Invite'}</button>
                  </div>
                ` : ''}
              </div>

              <h1 class="vg-hero-title">${ar ? 'مرحباً بك في حفل التخرج' : 'Welcome to Graduation Day'}</h1>
              <p class="vg-hero-sub">${ar ? 'دليلك من الوصول إلى الجامعة حتى لقاء خريجك' : 'Your guide from arriving on campus to reuniting with your graduate'}</p>

              ${grad ? `
                <div class="vg-grad-strip" style="border-color:${col.color};">
                  <span class="vg-grad-dot" style="background:${col.color};"></span>
                  <div>
                    <span class="vg-grad-lbl">${ar ? 'ضيف الخريج' : 'Celebrating Graduate'}</span>
                    <strong class="vg-grad-name">${esc(ar ? grad.name_ar : grad.name_en)}</strong>
                    <span class="vg-grad-col">${esc(ar ? col.name_ar : col.name_en)} · ${ar ? 'دفعة 57' : 'Batch 57'}</span>
                  </div>
                  <div class="vg-grad-meta">
                    <span>${ar ? '15 أبريل 2027' : 'Apr 15, 2027'}</span>
                    <strong>${ar ? '8:00 مساءً' : '8:00 PM'}</strong>
                  </div>
                </div>
              ` : `
                <div class="vg-ceremony-pills">
                  <span class="vg-pill">${ar ? 'الخميس 15 أبريل 2027 · 8:00 مساءً' : 'Thu, Apr 15, 2027 · 8:00 PM'}</span>
                  <span class="vg-pill">${ar ? 'الاستاد الرياضي (مبنى 36) · جلوس الضيوف حر' : 'KFUPM Stadium (B36) · Free Guest Seating'}</span>
                </div>
              `}
            </div>
          </section>

          <!-- 6 LARGE VISUAL ACTION CARDS -->
          <section class="vg-actions-grid" aria-label="${ar ? 'خدمات الضيف الرئيسية' : 'Main Guest Actions'}">
            <button type="button" class="vg-action-card" data-vg-open="invitation">
              <span class="vg-action-ico" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/></svg>
              </span>
              <strong class="vg-action-title">${ar ? 'دعوتي' : 'My Invitation'}</strong>
              <span class="vg-action-sub">${grad ? (ar ? `بطاقة ضيف #${Math.min(2, Math.max(1, ctx.state.guestSlotNum || 1))} ورمز QR` : `Guest #${Math.min(2, Math.max(1, ctx.state.guestSlotNum || 1))} Ticket & QR`) : (ar ? 'عرض تذكرة الدعوة الرقمية' : 'View digital invitation ticket')}</span>
            </button>

            <button type="button" class="vg-action-card" data-vg-open="parking">
              <span class="vg-action-ico" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>
              </span>
              <strong class="vg-action-title">${ar ? 'أين أوقف سيارتي؟' : 'Where Do I Park?'}</strong>
              <span class="vg-action-sub">${ar ? 'مواقف الضيوف وحفظ موقع سيارتك للعودة' : 'Guest parking lots & save your car location'}</span>
            </button>

            <button type="button" class="vg-action-card" data-vg-open="bus">
              <span class="vg-action-ico" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><rect x="3" y="6" width="18" height="11" rx="2"/><path d="M3 11h18M7 17v2M17 17v2"/><circle cx="7.5" cy="14" r="1"/><circle cx="16.5" cy="14" r="1"/></svg>
              </span>
              <strong class="vg-action-title">${ar ? 'أين الحافلة؟' : 'Where Is My Bus?'}</strong>
              <span class="vg-action-sub" id="vg-home-bus-eta">${ar ? 'مواعيد الحافلات المباشرة (54 حافلة محاكاة)' : 'Live shuttle countdown (54-bus sim)'}</span>
            </button>

            <button type="button" class="vg-action-card" data-vg-open="entrance">
              <span class="vg-action-ico" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h3"/><path d="M13 20h9"/><path d="M10 12v.01"/><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"/></svg>
              </span>
              <strong class="vg-action-title">${ar ? 'من أين أدخل؟' : 'Which Entrance?'}</strong>
              <span class="vg-action-sub">${ar ? 'بوابات الضيوف 1 و 2 والبوابة الميسّرة 4' : 'Guest Gates 1, 2 & Accessible Gate 4'}</span>
            </button>

            <button type="button" class="vg-action-card" data-vg-open="seating">
              <span class="vg-action-ico" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><path d="M4 18v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5"/><path d="M2 18h20"/><path d="M6 10V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4"/></svg>
              </span>
              <strong class="vg-action-title">${ar ? 'أين أجلس؟' : 'Where Do I Sit?'}</strong>
              <span class="vg-action-sub">${ar ? 'مدرجات الضيوف (جلوس حر بدون حجز)' : 'Guest spectator stands (Free Seating)'}</span>
            </button>

            <button type="button" class="vg-action-card" data-vg-open="meeting">
              <span class="vg-action-ico" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              </span>
              <strong class="vg-action-title">${ar ? 'أين أقابل خريجي؟' : 'Where Do We Meet?'}</strong>
              <span class="vg-action-sub">${ar ? 'نقطة اللقاء بعد الحفل ورادار الضيوف' : 'Post-ceremony meeting point & Guest Radar'}</span>
            </button>
          </section>

          <!-- PROMINENT ACCESSIBILITY & ELDERLY SUPPORT BANNER -->
          <button type="button" class="vg-a11y-banner" data-vg-open="accessibility">
            <div class="vg-a11y-left">
              <span class="vg-a11y-ico" aria-hidden="true">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><circle cx="12" cy="4" r="2"/><path d="M6 8h12M12 8v5M9 21l3-8 3 8"/></svg>
              </span>
              <div>
                <strong>${ar ? 'خدمات كبار السن وسهولة الوصول' : 'Accessibility & Elderly Support'}</strong>
                <span>${ar ? 'البوابة الجنوبية 4 · عربات النقل المساندة · الوضع المبسط مع التوجيه الصوتي' : 'South Gate 4 · Accessible carts · Simplified Mode with voice guidance'}</span>
              </div>
            </div>
            <span class="vg-a11y-cta">${ar ? 'افتح الدعم' : 'Open Support'}</span>
          </button>
        </div>
      `;

      // Update live bus preview line on homepage from shared 54-bus simulation
      const syncHomeEta = () => {
        const el = host.querySelector('#vg-home-bus-eta');
        if (!el || !global.kfupmEngine) return;
        const d = global.kfupmEngine.getStationArrivals('bus-stop-p4f', 1);
        const nxt = d.arrivals[0];
        if (nxt) {
          el.textContent = `${ar ? friendlyEtaAr(nxt.etaSec, nxt.arrived) : friendlyEtaEn(nxt.etaSec, nxt.arrived)} (${nxt.busId})`;
        }
      };
      syncHomeEta();
      liveBusTimer = setInterval(syncHomeEta, 2000);

      host.querySelectorAll('[data-vg-open]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activePanel = btn.dataset.vgOpen;
          render(host, ctx);
          global.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
      host.querySelector('#vg-scan-qr-btn')?.addEventListener('click', () => ctx.openQrScannerModal());
      host.querySelector('#vg-demo-inv-btn')?.addEventListener('click', () => {
        ctx.state.guestInviteGradId = ctx.GRADUATES[0].id;
        ctx.state.guestSlotNum = 1;
        ctx.saveState();
        render(host, ctx);
        ctx.toast(ar ? 'تم فتح دعوة ضيف نموذجية لدفعة 57' : 'Sample Batch 57 guest invitation opened');
      });
      return;
    }

    // ==================== SUB-VIEW SHELL (BACK BUTTON + QUICK SWITCHER) ====================
    const tabs = [
      { id: 'invitation', ar: 'دعوتي', en: 'Invitation' },
      { id: 'parking', ar: 'المواقف', en: 'Parking' },
      { id: 'bus', ar: 'الحافلة', en: 'Shuttle' },
      { id: 'entrance', ar: 'البوابة', en: 'Entrance' },
      { id: 'seating', ar: 'الجلوس', en: 'Seating' },
      { id: 'meeting', ar: 'اللقاء', en: 'Meeting' },
      { id: 'accessibility', ar: 'كبار السن', en: 'Accessibility' }
    ];

    host.innerHTML = `
      <div class="vg-shell">
        <div class="vg-sub-nav">
          <button type="button" class="btn btn-sm" id="vg-back-home">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 18 9 12 15 6"/></svg>
            <span>${ar ? 'الرئيسية للضيف' : 'Guest Home'}</span>
          </button>
          <div class="vg-sub-tabs">
            ${tabs.map((tb) => `<button type="button" class="vg-tab-pill ${activePanel === tb.id ? 'active' : ''}" data-vg-tab="${tb.id}">${ar ? tb.ar : tb.en}</button>`).join('')}
          </div>
          <button type="button" class="btn btn-sm btn-lime" id="vg-toggle-simple">${ar ? 'الوضع المبسط' : 'Simple Mode'}</button>
        </div>
        <div id="vg-panel-body"></div>
      </div>
    `;

    host.querySelector('#vg-back-home')?.addEventListener('click', () => {
      if (global.kfupmEngine) global.kfupmEngine.stopSimulation();
      activePanel = 'home';
      render(host, ctx);
    });
    host.querySelectorAll('[data-vg-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        if (global.kfupmEngine) global.kfupmEngine.stopSimulation();
        activePanel = b.dataset.vgTab;
        render(host, ctx);
      });
    });
    host.querySelector('#vg-toggle-simple')?.addEventListener('click', () => {
      ctx.state.simpleMode = true;
      ctx.saveState();
      ctx.renderRoleNavbar();
      render(host, ctx);
    });

    const body = host.querySelector('#vg-panel-body');
    if (activePanel === 'invitation') renderInvitationPanel(body, ctx, grad, col);
    else if (activePanel === 'parking') renderParkingPanel(body, ctx);
    else if (activePanel === 'bus') renderBusPanel(body, ctx);
    else if (activePanel === 'entrance') renderEntrancePanel(body, ctx);
    else if (activePanel === 'seating') renderSeatingPanel(body, ctx);
    else if (activePanel === 'meeting') renderMeetingPanel(body, ctx, grad);
    else if (activePanel === 'accessibility') renderAccessibilityPanel(body, ctx);
  }

  // ==================== 1. PREMIUM DIGITAL GUEST INVITATION ====================
  function renderInvitationPanel(body, ctx, grad, col) {
    const ar = ctx.isAr();
    const slotNum = Math.min(2, Math.max(1, ctx.state.guestSlotNum || 1));
    const displayGrad = grad || ctx.GRADUATES[0];
    const isPersonal = !!grad;
    const invNum = `KFUPM-57-${displayGrad.id.slice(-4)}-G${slotNum}`;
    const invUrl = ctx.buildInviteUrl(displayGrad.id, slotNum);
    

    body.innerHTML = `
      <div class="vg-card vg-ticket-shell">
        <div class="vg-ticket" style="--vg-col:${col.color};">
          <div class="vg-ticket-top">
            <div class="vg-ticket-brand">
              <img src="${ctx.LOGO_URI}" alt="KFUPath" width="112" height="30" style="height:28px;width:auto;">
              <span class="vg-ticket-uni">${ar ? 'جامعة الملك فهد للبترول والمعادن' : 'King Fahd University of Petroleum & Minerals'}</span>
            </div>
            <span class="vg-badge-lime">${isPersonal ? (ar ? `دعوة ضيف #${slotNum} من 2` : `Guest Pass #${slotNum} of 2`) : (ar ? 'بطاقة نموذجية توضيحية' : 'Sample Prototype Ticket')}</span>
          </div>

          <div class="vg-ticket-main">
            <div class="vg-ticket-info">
              <span class="vg-muted-lbl">${ar ? 'حفل التخرج السنوي — دفعة 57' : 'Annual Graduation Ceremony — Batch 57'}</span>
              <h2 class="vg-ticket-grad">${esc(ar ? displayGrad.name_ar : displayGrad.name_en)}</h2>
              <p class="vg-ticket-college" style="color:${col.color};">${esc(ar ? displayGrad.college_ar : displayGrad.college_en)} (${displayGrad.college_code})</p>

              <div class="vg-ticket-meta-grid">
                <div><span>${ar ? 'التاريخ' : 'Date'}</span><strong>${ar ? 'الخميس 15 أبريل 2027' : 'Thu, Apr 15, 2027'}</strong></div>
                <div><span>${ar ? 'الوقت' : 'Time'}</span><strong>${ar ? '8:00 مساءً' : '8:00 PM'}</strong></div>
                <div><span>${ar ? 'رقم الدعوة' : 'Invitation No.'}</span><strong>${esc(invNum)}</strong></div>
                <div><span>${ar ? 'الجلوس' : 'Seating'}</span><strong>${ar ? 'مدرجات الضيوف (جلوس حر)' : 'Guest Stands (Free)'}</strong></div>
              </div>
            </div>

            <div class="vg-ticket-qr">
              <div class="vg-qr-box" id="vg-qr-box"></div>
              <span class="vg-qr-cap">${esc(invNum)}</span>
            </div>
          </div>

          <div class="vg-ticket-foot">
            <div class="vg-ticket-btns">
              <button type="button" class="btn btn-primary" id="vg-inv-dl">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                <span>${ar ? 'تحميل بطاقة الدعوة' : 'Download Invitation'}</span>
              </button>
              <button type="button" class="btn btn-lime" id="vg-inv-wa">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                <span>${ar ? 'مشاركة عبر واتساب' : 'Share via WhatsApp'}</span>
              </button>
              ${!isPersonal ? `<button type="button" class="btn" id="vg-inv-scan">${ar ? 'مسح رمز QR لدعوتك' : 'Scan Your QR Code'}</button>` : ''}
            </div>
            <p class="vg-disclaimer">
              ${ar
                ? 'ملاحظة: هذه بطاقة دعوة رقمية ضمن النموذج الأولي لـ KFUPath (بحد أقصى دعوتين لكل خريج) ولا تُغني عن تذكرة الدخول الرسمية المعتمدة من الجامعة.'
                : 'Note: This digital invitation is a KFUPath prototype pass (max 2 guests per graduate) and is distinct from official university-issued admission credentials.'}
            </p>
          </div>
        </div>
      </div>
    `;

    if (typeof ctx.renderRealQr === 'function') ctx.renderRealQr(body.querySelector('#vg-qr-box'), invUrl, 136);

    body.querySelector('#vg-inv-dl')?.addEventListener('click', () => {
      if (typeof ctx.downloadGuestInvitationPNG === 'function') {
        ctx.downloadGuestInvitationPNG(displayGrad, slotNum, invNum);
      } else {
        ctx.toast(ar ? 'تم تجهيز بطاقة الدعوة للتحميل' : 'Invitation ready for download');
      }
    });
    body.querySelector('#vg-inv-wa')?.addEventListener('click', () => {
      const msg = ar
        ? `دعوة حضور حفل تخرج دفعة 57 في جامعة الملك فهد للبترول والمعادن — الخريج: ${displayGrad.name_ar}\nرقم الدعوة: ${invNum}\nافتح دليل الضيف:\n${invUrl}`
        : `Invitation to KFUPM Batch 57 Graduation Ceremony — Graduate: ${displayGrad.name_en}\nInvitation No: ${invNum}\nOpen Guest Guide:\n${invUrl}`;
      global.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });
    body.querySelector('#vg-inv-scan')?.addEventListener('click', () => ctx.openQrScannerModal());
  }

  // ==================== 2. GUEST PARKING EXPERIENCE ====================
  function renderParkingPanel(body, ctx) {
    const ar = ctx.isAr();
    const lots = [
      { id: 'lot-59', mapId: 'parking-4f', station_ar: 'محطة حافلات موقف 59', station_en: 'Parking 59 Shuttle Station',
        title_ar: 'مواقف العوائل 59 (الأزرق)', title_en: 'Guest Parking 59 (Blue)',
        ent_ar: 'الدخول عبر بوابة الجامعة الرئيسية (جهة الجبل)', ent_en: 'Enter via Main University Gate (Mountain Side)',
        avail: 64, color: '#2563EB' },
      { id: 'lot-consulate', mapId: 'parking-outdoor', station_ar: 'محطة حافلات المواقف P2', station_en: 'Parking P2 Shuttle Station',
        title_ar: 'مواقف الضيوف الخارجية P2 / القنصلية', title_en: 'Outdoor Guest Lot P2 / Consulate',
        ent_ar: 'الدخول عبر بوابة الجامعة الجنوبية (جهة المواقف)', ent_en: 'Enter via South University Gate (Parking Side)',
        avail: 41, color: '#9333EA' },
      { id: 'lot-pacc', mapId: 'gate-4', station_ar: 'البوابة الجنوبية 4 مباشرة (عربات ميسّرة)', station_en: 'Direct to South Gate 4 (Accessible Carts)',
        title_ar: 'موقف كبار السن وذوي الإعاقة (P-ACC)', title_en: 'Elderly & Accessible Lot (P-ACC)',
        ent_ar: 'أقرب موقف إلى البوابة الجنوبية 4 الميسّرة', ent_en: 'Closest drop-off & parking to Accessible South Gate 4',
        avail: 35, color: '#16A34A' }
    ];

    const saved = lots.find((l) => l.id === ctx.state.savedLot);

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'مواقف الضيوف المعتمدة · محاكاة الإشغال' : 'Official Guest Parking · Simulated Availability'}</span>
            <h2>${ar ? 'أين أوقف سيارتي؟' : 'Where Do I Park?'}</h2>
            <p>${ar ? 'اختر الموقف المناسب ثم احفظ موقع سيارتك ليسهل عليك الرجوع إليها بعد الحفل (لا يتم تخصيص رقم موقف فردي).' : 'Choose an approved guest parking area and save your parking lot for easy return after the ceremony (no individual stall numbers assigned).'}</p>
          </div>
          <div class="vg-head-actions">
            <button type="button" class="btn btn-primary" id="vg-park-demo">${ar ? 'شاهد عرض الوصول للموقف 3D' : 'Watch 3D Arrival Demo'}</button>
            <button type="button" class="btn" id="vg-park-map">${ar ? 'افتح على الخريطة' : 'Open on Map'}</button>
          </div>
        </div>

        ${saved ? `
          <div class="vg-return-banner">
            <div>
              <strong>${ar ? 'موقع سيارتك المحفوظ (ReturnPath):' : 'Saved Car Location (ReturnPath):'}</strong>
              <span>${esc(ar ? saved.title_ar : saved.title_en)} — ${esc(ar ? saved.station_ar : saved.station_en)}</span>
            </div>
            <button type="button" class="btn btn-sm btn-lime" id="vg-return-car-map">${ar ? 'التوجيه للعودة إلى سيارتي' : 'Guide Me Back to Car'}</button>
          </div>
        ` : ''}

        <div id="vg-park-3d-host" hidden></div>

        <div class="vg-lots-grid">
          ${lots.map((l) => {
            const isSaved = ctx.state.savedLot === l.id;
            return `
              <div class="vg-lot-card ${isSaved ? 'is-saved' : ''}">
                <div class="vg-lot-top">
                  <strong style="font-size:1.08rem;">${esc(ar ? l.title_ar : l.title_en)}</strong>
                  <span class="vg-pct-chip" style="border-color:${l.color};">${l.avail}% ${ar ? 'إشغال محاكى' : 'sim full'}</span>
                </div>
                <div class="vg-lot-bar"><div style="width:${l.avail}%;background:${l.color};"></div></div>
                <p class="vg-lot-meta">${ar ? 'المدخل:' : 'Entrance:'} ${esc(ar ? l.ent_ar : l.ent_en)}</p>
                <p class="vg-lot-meta">${ar ? 'أقرب محطة حافلة:' : 'Nearest shuttle:'} <strong>${esc(ar ? l.station_ar : l.station_en)}</strong></p>
                <div class="vg-lot-btns">
                  <button type="button" class="btn btn-sm ${isSaved ? 'btn-primary' : 'btn-lime'}" data-vg-save-lot="${l.id}">
                    ${isSaved ? (ar ? 'تم حفظ موقع سيارتي' : 'Parking Saved') : (ar ? 'حفظ موقع سيارتي' : 'Save My Parking Location')}
                  </button>
                  <button type="button" class="btn btn-sm" data-vg-lot-map="${l.mapId}">${ar ? 'عرض على الخريطة' : 'Show on Map'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    body.querySelector('#vg-park-demo')?.addEventListener('click', () => {
      launchGuest3DDemo(body.querySelector('#vg-park-3d-host'), 'parking', ctx);
    });
    body.querySelector('#vg-park-map')?.addEventListener('click', () => ctx.go('map', { focus: saved ? saved.mapId : 'parking-4f' }));
    body.querySelector('#vg-return-car-map')?.addEventListener('click', () => ctx.go('map', { focus: saved.mapId }));
    body.querySelectorAll('[data-vg-save-lot]').forEach((b) => {
      b.addEventListener('click', () => {
        ctx.state.savedLot = b.dataset.vgSaveLot;
        ctx.saveState();
        ctx.toast(ar ? 'تم حفظ موقع سيارتك للعودة بعد الحفل' : 'Your parking location has been saved');
        renderParkingPanel(body, ctx);
      });
    });
    body.querySelectorAll('[data-vg-lot-map]').forEach((b) => {
      b.addEventListener('click', () => ctx.go('map', { focus: b.dataset.vgLotMap }));
    });
  }

  // ==================== 3. GUEST SHUTTLE TRANSPORTATION (SHARED 54-BUS SIM) ====================
  function renderBusPanel(body, ctx) {
    const ar = ctx.isAr();
    const stationId = ctx.state.savedLot === 'lot-consulate' ? 'bus-stop-p2' : 'bus-stop-p4f';

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'نظام الحافلات الترددية المشترك (54 حافلة · محاكاة)' : 'Shared 54-Bus Shuttle System (Simulated)'}</span>
            <h2>${ar ? 'أين الحافلة؟' : 'Where Is My Bus?'}</h2>
            <p>${ar ? 'تعمل الحافلات الترددية بشكل مستمر بين مواقف الضيوف والاستاد الرياضي.' : 'Continuous shuttles connect guest parking shelters directly to the Graduation Stadium.'}</p>
          </div>
          <div class="vg-head-actions">
            <button type="button" class="btn btn-primary" id="vg-show-bus-3d">${ar ? 'أرني محطة الحافلات' : 'Show Me the Bus Station'}</button>
            <button type="button" class="btn" id="vg-bus-open-map">${ar ? 'تتبع الحافلات على الخريطة' : 'Track Buses on Map'}</button>
          </div>
        </div>

        <div id="vg-bus-live-box"></div>
        <div id="vg-bus-3d-host" hidden></div>

        <div class="vg-walk-steps">
          <div class="vg-walk-step"><strong>1</strong><span>${ar ? 'اتجه إلى محطة الانتظار المكيفة بجوار الموقف' : 'Walk to the glass-enclosed shuttle shelter beside the lot'}</span></div>
          <div class="vg-walk-step"><strong>2</strong><span>${ar ? 'اصعد الحافلة المتجهة إلى الاستاد الرياضي (مبنى 36)' : 'Board the shuttle bound for KFUPM Stadium (B36)'}</span></div>
          <div class="vg-walk-step"><strong>3</strong><span>${ar ? 'انزل عند محطة الاستاد ثم اتبع اللوحات نحو بوابة الضيوف' : 'Exit at the Stadium Hub and follow signs to your Guest Gate'}</span></div>
        </div>
      </div>
    `;

    const updateLive = () => {
      const box = body.querySelector('#vg-bus-live-box');
      if (!box || !global.kfupmEngine) return;
      const data = global.kfupmEngine.getStationArrivals(stationId, 3);
      const next = data.arrivals[0];
      box.innerHTML = `
        <div class="vg-bus-hero-card">
          <div class="vg-bus-hero-top">
            <div>
              <span class="vg-muted-lbl">${ar ? 'محطة الركوب' : 'Pickup Station'}</span>
              <strong class="vg-bus-st-name">${esc(ar ? data.name_ar : data.name_en)}</strong>
              <span class="vg-bus-dest">${ar ? 'الوجهة:' : 'Destination:'} ${esc(ar ? data.dest_ar : data.dest_en)}</span>
            </div>
            ${next ? `<div class="vg-bus-big-num">${esc(next.busId)}</div>` : ''}
          </div>
          ${next ? `
            <div class="vg-bus-big-eta ${next.arrived ? 'arrived' : ''}">
              ${ar ? friendlyEtaAr(next.etaSec, next.arrived) : friendlyEtaEn(next.etaSec, next.arrived)}
            </div>
          ` : ''}
          <div class="vg-bus-next3">
            ${data.arrivals.map((a) => `
              <div class="vg-bus-row">
                <span class="vg-dot" style="background:${a.accentHex};"></span>
                <strong>${esc(a.busId)}</strong>
                <span>${formatMMSS(a.etaSec, a.arrived, ar)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    };

    updateLive();
    liveBusTimer = setInterval(updateLive, 1000);

    body.querySelector('#vg-show-bus-3d')?.addEventListener('click', () => {
      launchGuest3DDemo(body.querySelector('#vg-bus-3d-host'), 'bus', ctx);
    });
    body.querySelector('#vg-bus-open-map')?.addEventListener('click', () => {
      ctx.go('map', { focus: stationId });
    });
  }

  // ==================== 4. GUEST STADIUM ENTRANCE (SEPARATE FROM GRADUATE GATE 3!) ====================
  function renderEntrancePanel(body, ctx) {
    const ar = ctx.isAr();
    const gates = [
      { id: 'gate-1', num: '1', color: '#A3F038', title_ar: 'البوابة الغربية 1', title_en: 'West Gate 1',
        who_ar: 'ضيوف الفئة الأولى (المدرج الغربي / الشمالي)', who_en: 'Category 1 Guests',
        desc_ar: 'بوابة مخصصة للضيوف بمدخل مشاة مفتوح وممهد من الجهة الغربية للاستاد.', desc_en: 'Dedicated guest entrance with open pedestrian passageway on the west side.' },
      { id: 'gate-2', num: '2', color: '#38BDF8', title_ar: 'البوابة الشمالية 2', title_en: 'North Gate 2',
        who_ar: 'ضيوف الفئة الثانية (المدرج الشمالي)', who_en: 'Category 2 Guests',
        desc_ar: 'بوابة ضيوف مباشرة من الجهة الشمالية للاستاد إلى المدرج الشمالي.', desc_en: 'Direct north guest entrance leading to the North Spectator Stands.' },
      { id: 'gate-4', num: '4', color: '#4ADE80', title_ar: 'البوابة الجنوبية 4', title_en: 'South Gate 4',
        who_ar: 'كبار السن وذوو الإعاقة (دخول ميسّر)', who_en: 'Elderly & Wheelchair Accessible',
        desc_ar: 'بوابة ميسّرة قريبة من موقف P-ACC مع مسار مختصر للمدرج الجنوبي.', desc_en: 'Step-free accessible entrance right next to Lot P-ACC and the South Stand.' }
    ];

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'بوابات الضيوف في الاستاد (مبنى 36)' : 'Guest Stadium Entrances (Building 36)'}</span>
            <h2>${ar ? 'من أين أدخل؟' : 'Which Entrance?'}</h2>
            <p>${ar ? 'يدخل الضيوف عبر البوابات 1 أو 2 أو البوابة الميسّرة 4. ملاحظة: البوابة الشرقية 3 مخصصة للخريجين فقط.' : 'Guests enter via Gate 1, Gate 2, or Accessible Gate 4. Note: East Gate 3 is reserved for graduates only.'}</p>
          </div>
          <div class="vg-head-actions">
            <button type="button" class="btn btn-primary" id="vg-gate-demo">${ar ? 'عرض مسار المشي للبوابة 3D' : 'Watch Walking Demo 3D'}</button>
          </div>
        </div>

        <div class="vg-gates-grid">
          ${gates.map((g) => `
            <button type="button" class="vg-gate-card ${selectedGuestGate === g.id ? 'active' : ''}" data-vg-gate="${g.id}">
              <div class="vg-gate-num" style="border-color:${g.color};color:${g.color};">${g.num}</div>
              <div>
                <strong>${esc(ar ? g.title_ar : g.title_en)}</strong>
                <span class="vg-gate-who">${esc(ar ? g.who_ar : g.who_en)}</span>
                <p>${esc(ar ? g.desc_ar : g.desc_en)}</p>
              </div>
            </button>
          `).join('')}
        </div>

        <div id="vg-gate-3d-host" hidden></div>

        <div class="vg-note-box">
          <strong>${ar ? 'تمييز مهم بين بوابات النموذج والبوابات المعتمدة:' : 'Modeled Gates vs. Official Ceremony Entrances:'}</strong>
          <p>${ar
            ? 'يضم نموذج الاستاد ثلاثي الأبعاد 5 بوابات مشاة مفتوحة: البوابات 1 و 2 و 4 للضيوف، والبوابة الشرقية 3 للخريجين فقط، والبوابة 5 بوابة إضافية قابلة للتخصيص بانتظار التوجيه الرسمي من اللجنة المنظمة.'
            : 'The 3D stadium model includes 5 open pedestrian gates: Gates 1, 2, and 4 for guests, East Gate 3 strictly for graduates, and Gate 5 as a configurable gate pending official committee assignment.'}</p>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-vg-gate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedGuestGate = btn.dataset.vgGate;
        body.querySelectorAll('[data-vg-gate]').forEach((b) => b.classList.toggle('active', b.dataset.vgGate === selectedGuestGate));
        launchGuest3DDemo(body.querySelector('#vg-gate-3d-host'), selectedGuestGate, ctx);
      });
    });
    body.querySelector('#vg-gate-demo')?.addEventListener('click', () => {
      launchGuest3DDemo(body.querySelector('#vg-gate-3d-host'), selectedGuestGate, ctx);
    });
  }

  // ==================== 5. GUEST SEATING EXPERIENCE ====================
  function renderSeatingPanel(body, ctx) {
    const ar = ctx.isAr();
    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'مدرجات الضيوف — جلوس حر بدون حجز' : 'Guest Spectator Stands — Free Seating'}</span>
            <h2>${ar ? 'أين أجلس؟' : 'Where Do I Sit?'}</h2>
            <p>${ar ? 'الجلوس في مدرجات الضيوف حر بالكامل (بدون مقاعد محجوزة أو صفوف مخصصة لبطاقة الدعوة). يُنصح بالحضور المبكر لاختيار موقع مريح.' : 'Guest seating in the spectator stands is completely free seating (no reserved seats, assigned rows, or invitation-linked seat reservations). Early arrival is advised.'}</p>
          </div>
          <div class="vg-head-actions">
            <button type="button" class="btn btn-primary" id="vg-seat-3d-btn">${ar ? 'نظرة سينمائية 3D على المدرجات' : 'Watch 3D Stadium Overview'}</button>
          </div>
        </div>

        <div id="vg-seat-3d-host" hidden></div>

        <div class="vg-seating-compare">
          <div class="vg-seat-zone-card vg-zone-guest">
            <span class="vg-badge-lime">${ar ? 'منطقة الضيوف (أنت هنا)' : 'Guest Area (You Are Here)'}</span>
            <h3>${ar ? 'المدرجات المحيطة (الشمالي والجنوبي)' : 'Outer Spectator Stands (North & South)'}</h3>
            <ul>
              <li>${ar ? 'المدرج الشمالي: جلوس حر للضيوف برؤية شاملة للمنصة وأرض الملعب.' : 'North Stand: Free seating with wide views of the stage and field.'}</li>
              <li>${ar ? 'المدرج الجنوبي: جلوس حر مع مقاعد ميسّرة لكبار السن وذوي الإعاقة قرب البوابة 4.' : 'South Stand: Free seating with accessible spaces near South Gate 4.'}</li>
            </ul>
          </div>

          <div class="vg-seat-zone-card vg-zone-grad">
            <span class="vg-badge-muted">${ar ? 'منطقة الخريجين فقط' : 'Graduates Only'}</span>
            <h3>${ar ? 'أرض الملعب الوسطى (24 قطاع كلية)' : 'Center Field (24 College Blocks)'}</h3>
            <ul>
              <li>${ar ? 'مخصصة لجلوس الخريجين والخريجات حسب الكلية واللون الرسمي.' : 'Reserved exclusively for graduates organized by college colors.'}</li>
              <li>${ar ? 'تواجه المنصة الغربية الرئيسية التي تحمل شاشة KFUPath.' : 'Faces the west main graduation stage and KFUPath LED display.'}</li>
            </ul>
          </div>
        </div>
      </div>
    `;

    body.querySelector('#vg-seat-3d-btn')?.addEventListener('click', () => {
      launchGuest3DDemo(body.querySelector('#vg-seat-3d-host'), 'seating', ctx);
    });
  }

  // ==================== 6. GUEST RADAR & POST-CEREMONY MEETING ====================
  function renderMeetingPanel(body, ctx, grad) {
    const ar = ctx.isAr();
    const points = [
      { id: 'water-tower', ar: 'ساحة برج الجامعة الأيقوني', en: 'KFUPM Water Tower Plaza', walk_ar: '5–7 دقائق مشياً من الاستاد', walk_en: '5–7 min walk from Stadium' },
      { id: 'bus-stop-stadium', ar: 'ساحة اللقاء الرئيسية شرق الاستاد', en: 'Main Meeting Plaza (East Stadium)', walk_ar: '2–3 دقائق مشياً من البوابة 3', walk_en: '2–3 min walk from Gate 3' }
    ];
    const activePt = points.find((p) => p.id === selectedMeetingId) || points[0];

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'رادار اللقاء الإرشادي (محاكاة — بدون تتبع حي بين الأجهزة)' : 'Meeting Guidance Radar (Simulated — No Live Cross-Device GPS)'}</span>
            <h2>${ar ? 'أين أقابل خريجي؟' : 'Where Do We Meet?'}</h2>
            <p>${ar ? 'يُسمح باللقاء بعد الإعلان الرسمي لانتهاء الحفل وخروج مسيرة الخريجين. اختر نقطة لقاء واضحة متفق عليها مسبقاً.' : 'Reuniting begins after the official post-ceremony release announcement. Choose a clear agreed meeting point below.'}</p>
          </div>
          <div class="vg-head-actions">
            <button type="button" class="btn btn-primary" id="vg-meet-map">${ar ? 'عرض نقطة اللقاء على الخريطة' : 'View Meeting Point on Map'}</button>
            <button type="button" class="btn" id="vg-meet-car">${ar ? 'العودة إلى سيارتي' : 'Return to Parking'}</button>
          </div>
        </div>

        <div class="vg-meet-grid">
          <div class="vg-radar-box">
            <svg width="280" height="280" viewBox="0 0 280 280" class="vg-radar-svg" role="img" aria-label="${ar ? 'رادار محاكاة لنقطة اللقاء' : 'Simulated meeting radar'}">
              <circle cx="140" cy="140" r="120" fill="#04150c" stroke="rgba(163,240,56,0.28)" stroke-width="1.5"/>
              <circle cx="140" cy="140" r="82" fill="none" stroke="rgba(163,240,56,0.22)" stroke-dasharray="4 4"/>
              <circle cx="140" cy="140" r="44" fill="none" stroke="rgba(163,240,56,0.25)"/>
              <line x1="140" y1="20" x2="140" y2="260" stroke="rgba(163,240,56,0.12)"/>
              <line x1="20" y1="140" x2="260" y2="140" stroke="rgba(163,240,56,0.12)"/>
              <!-- Shared Meeting Point (Center) -->
              <circle cx="140" cy="140" r="10" fill="#A3F038"/>
              <text x="140" y="164" text-anchor="middle" fill="#E8FFBE" font-size="11" font-weight="700">${ar ? 'نقطة اللقاء' : 'Meeting Point'}</text>
              <!-- Graduate Marker -->
              <circle cx="88" cy="86" r="8" fill="#38BDF8" stroke="#fff" stroke-width="2"/>
              <text x="88" y="72" text-anchor="middle" fill="#BAE6FD" font-size="11" font-weight="700">${grad ? esc(ar ? grad.name_ar.split(' ')[0] : grad.name_en.split(' ')[0]) : (ar ? 'الخريج' : 'Graduate')}</text>
              <!-- Guest 1 Marker -->
              <circle cx="204" cy="98" r="8" fill="#FBBF24" stroke="#fff" stroke-width="2"/>
              <text x="204" y="84" text-anchor="middle" fill="#FEF3C7" font-size="11" font-weight="700">${ar ? 'ضيف 1' : 'Guest 1'}</text>
              <!-- Guest 2 Marker -->
              <circle cx="192" cy="196" r="8" fill="#C084FC" stroke="#fff" stroke-width="2"/>
              <text x="192" y="216" text-anchor="middle" fill="#F3E8FF" font-size="11" font-weight="700">${ar ? 'ضيف 2' : 'Guest 2'}</text>
            </svg>
            <span class="vg-sim-pill">${ar ? 'مشاركة موقع محاكاة للتوضيح فقط' : 'Simulated Location Sharing (Demo)'}</span>
          </div>

          <div class="vg-meet-controls">
            <h3>${ar ? 'اختر نقطة اللقاء المتفق عليها' : 'Select Shared Meeting Point'}</h3>
            <div class="vg-pt-list">
              ${points.map((p) => `
                <button type="button" class="vg-pt-btn ${selectedMeetingId === p.id ? 'active' : ''}" data-vg-pt="${p.id}">
                  <strong>${esc(ar ? p.ar : p.en)}</strong>
                  <span>${esc(ar ? p.walk_ar : p.walk_en)}</span>
                </button>
              `).join('')}
            </div>

            <div class="vg-note-box">
              <strong>${ar ? 'خطة بديلة بسيطة في حال ضعف الاتصال:' : 'Simple Fallback If Tracking Is Unavailable:'}</strong>
              <p>${ar
                ? `اتفق مع خريجك مسبقاً على اللقاء عند «${activePt.ar}» بعد مرور 15 دقيقة من نهاية المسيرة.`
                : `Agree in advance to meet at "${activePt.en}" 15 minutes after the exit procession finishes.`}</p>
            </div>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-vg-pt]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedMeetingId = b.dataset.vgPt;
        renderMeetingPanel(body, ctx, grad);
      });
    });
    body.querySelector('#vg-meet-map')?.addEventListener('click', () => ctx.go('map', { focus: selectedMeetingId }));
    body.querySelector('#vg-meet-car')?.addEventListener('click', () => {
      const lotMap = ctx.state.savedLot === 'lot-consulate' ? 'parking-outdoor' : 'parking-4f';
      ctx.go('map', { focus: lotMap });
    });
  }

  // ==================== 7. ACCESSIBILITY & ELDERLY SUPPORT ====================
  function renderAccessibilityPanel(body, ctx) {
    const ar = ctx.isAr();
    const services = [
      { status: 'confirmed', title_ar: 'البوابة الجنوبية 4 (دخول ميسّر)', title_en: 'South Gate 4 (Accessible Entrance)',
        desc_ar: 'مدخل ممهد ومخصص لكبار السن ومستخدمي الكراسي المتحركة.', desc_en: 'Step-free entrance dedicated to elderly guests and wheelchair users.' },
      { status: 'confirmed', title_ar: 'موقف ونقطة نزول P-ACC', title_en: 'Lot P-ACC Drop-Off & Parking',
        desc_ar: 'أقرب نقطة نزول وموقف مباشر إلى البوابة الجنوبية 4.', desc_en: 'Closest parking and drop-off directly beside South Gate 4.' },
      { status: 'confirmed', title_ar: 'عربات نقل مساندة (مسار R5)', title_en: 'Accessible Transfer Carts (Route R5)',
        desc_ar: 'نقل ميسّر من موقف P-ACC إلى بوابة الدخول والمدرج الجنوبي.', desc_en: 'Mobility transfer carts linking Lot P-ACC to South Gate 4 and the South Stand.' },
      { status: 'confirmed', title_ar: 'مقاعد ميسّرة في المدرج الجنوبي', title_en: 'Accessible Seating in South Stand',
        desc_ar: 'مناطق مهيأة لسهولة الوصول بالقرب من البوابة الجنوبية 4.', desc_en: 'Accessible seating areas positioned near South Gate 4.' },
      { status: 'tbc', title_ar: 'دورات المياه القريبة ومنظمو الميدان', title_en: 'Nearby Restrooms & Organizing Guides',
        desc_ar: 'تتوفر فرق تنظيم ميدانية للإرشاد. المواقع التفصيلية لدورات المياه الميسّرة قيد التأكيد الرسمي.', desc_en: 'On-site organizing guides assist guests. Exact accessible restroom coordinates require official confirmation.' }
    ];

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'سهولة الوصول ودعم كبار السن' : 'Accessibility & Elderly Support'}</span>
            <h2>${ar ? 'خدمات ميسّرة لراحة ضيوفنا' : 'Accessible Services for Your Comfort'}</h2>
            <p>${ar ? 'يمكنك تفعيل الوضع المبسط بخط كبير وأزرار واضحة وتوجيه صوتي باللغة العربية.' : 'Enable Simplified Guest Mode for larger text, high-contrast buttons, and optional voice guidance.'}</p>
          </div>
          <div class="vg-head-actions">
            <button type="button" class="btn btn-primary" id="vg-acc-enable-simple">${ar ? 'تفعيل الوضع المبسط الآن' : 'Enable Simplified Mode'}</button>
            <button type="button" class="btn" id="vg-acc-voice">${ar ? 'استمع لإرشادات الوصول' : 'Listen to Voice Guide'}</button>
          </div>
        </div>

        <div class="vg-a11y-list">
          ${services.map((s) => `
            <div class="vg-a11y-item">
              <span class="vg-status-dot ${s.status}"></span>
              <div>
                <strong>${esc(ar ? s.title_ar : s.title_en)}</strong>
                <span class="vg-status-tag ${s.status}">${s.status === 'confirmed' ? (ar ? 'خدمة مؤكدة في الدليل' : 'Confirmed in Guide') : (ar ? 'قيد التأكيد الرسمي' : 'Requires Confirmation')}</span>
                <p>${esc(ar ? s.desc_ar : s.desc_en)}</p>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="vg-note-box">
          <strong>${ar ? 'تحتاج مساعدة فورية؟' : 'Need Immediate Assistance?'}</strong>
          <p>${ar ? 'لا تتوفر أرقام هواتف تشغيلية داخل هذا النموذج الأولي. يُرجى الاستعانة بالمنظمين الميدانيين عند البوابات أو الضغط على زر المساعدة العائم.' : 'No live operational phone numbers are configured in this prototype. Please ask on-site organizing guides at the gates or use the floating Help button.'}</p>
        </div>
      </div>
    `;

    body.querySelector('#vg-acc-enable-simple')?.addEventListener('click', () => {
      ctx.state.simpleMode = true;
      ctx.saveState();
      ctx.renderRoleNavbar();
      render(body.closest('#guest-host') || body, ctx);
    });
    body.querySelector('#vg-acc-voice')?.addEventListener('click', () => {
      const msg = ar
        ? 'لضيوفنا من كبار السن وذوي الإعاقة، نوصي باستخدام موقف P-ACC القريب من البوابة الجنوبية رقم 4، حيث تتوفر عربات نقل مساندة وممر ممهد للمدرج الجنوبي.'
        : 'For elderly and mobility-assisted guests, please use Lot P-ACC right next to accessible South Gate 4, with transfer carts and step-free access to the South Stand.';
      ctx.speakText(msg);
    });
  }

  global.KFUPathGuestV12 = {
    render,
    openPanel(panelId, host, ctx) {
      activePanel = panelId || 'home';
      render(host, ctx);
    },
    resetToHome() {
      activePanel = 'home';
      clearGuestTimers();
    },
    clearGuestTimers
  };
})(window);

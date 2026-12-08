/* ==========================================================================
   KFUPath V14 — Vertical-Sidebar, Visual, Voice-Guided, Connected Guest Experience
   - Vertical journey sidebar (Right in AR, Left in EN — ZERO secondary horizontal bar!)
   - Previous / Next destination navigation on every guest journey page
   - Third-Person POV walking animations for Gates 1, 2, 4, Accessibility & Meeting
   - Interactive 2D Top-Down Stadium Plan synced with 3D camera
   - Connected Reunion Radar (Geolocation API + optional Firebase + simulation)
   - Premium Digital Ticket with Ceremony Countdown, Clickable Location & QR Modal
   - Persistent bottom Voice Guidance Control Dock with immediate Stop/Cancel
   ========================================================================== */
(function (global) {
  'use strict';

  let liveBusTimer = null;
  let activePanel = 'home'; // 'home' | 'invitation' | 'parking' | 'bus' | 'entrance' | 'seating' | 'meeting' | 'accessibility'
  let selectedGuestPark = 'lot-59';
  let selectedGuestGate = 'gate-1';
  let selectedStandSec = 'north';
  let selectedMeetingId = 'water-tower';
  let continuousVoiceEnabled = false;
  let currentlySpeaking = false;
  let activeRadarCtrl = null;
  let lastCtx = null;

  const GUEST_STAGES = [
    { id: 'invitation',    num: 1, ar: 'دعوتي',         en: 'My Invitation',  ico: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/>' },
    { id: 'parking',       num: 2, ar: 'المواقف',       en: 'Parking',        ico: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>' },
    { id: 'bus',           num: 3, ar: 'الحافلات',      en: 'Shuttle',        ico: '<rect x="3" y="6" width="18" height="11" rx="2"/><path d="M3 11h18M7 17v2M17 17v2"/>' },
    { id: 'entrance',      num: 4, ar: 'بوابة الاستاد', en: 'Entrance',       ico: '<path d="M13 4h3a2 2 0 0 1 2 2v14M2 20h3M13 20h9M13 4.56v16.16a1 1 0 0 1-1.24.97L5 20V5.56a2 2 0 0 1 1.52-1.94l4-1A2 2 0 0 1 13 4.56Z"/>' },
    { id: 'seating',       num: 5, ar: 'الجلوس',        en: 'Seating',        ico: '<path d="M4 18v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5M2 18h20M6 10V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4"/>' },
    { id: 'meeting',       num: 6, ar: 'نقطة اللقاء',   en: 'Meeting',        ico: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>' },
    { id: 'accessibility', num: 7, ar: 'سهولة الوصول',  en: 'Accessibility',  ico: '<circle cx="12" cy="4" r="2"/><path d="M6 8h12M12 8v5M9 21l3-8 3 8"/>' }
  ];

  function clearGuestTimers() {
    if (liveBusTimer) { clearInterval(liveBusTimer); liveBusTimer = null; }
    if (activeRadarCtrl) { activeRadarCtrl.destroy(); activeRadarCtrl = null; }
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

  // ==================== PERSISTENT VOICE GUIDANCE WITH IMMEDIATE STOP (Req #10) ====================
  function removeVoiceDock() {
    const d = document.getElementById('vg-voice-dock');
    if (d) d.remove();
  }

  function stopVoice(disableContinuous = false) {
    currentlySpeaking = false;
    if (disableContinuous) {
      continuousVoiceEnabled = false;
      removeVoiceDock();
    }
    try {
      if ('speechSynthesis' in global) global.speechSynthesis.cancel();
    } catch (e) {}
    document.querySelectorAll('.vg-voice-btn').forEach((b) => b.classList.remove('speaking'));
    syncVoiceDock();
  }

  function syncVoiceDock() {
    const ar = lastCtx ? lastCtx.isAr() : (document.documentElement.lang !== 'en');
    const guestVisible = !document.getElementById('view-guest')?.hidden;
    if (!continuousVoiceEnabled || !guestVisible) {
      removeVoiceDock();
      return;
    }
    let dock = document.getElementById('vg-voice-dock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'vg-voice-dock';
      dock.className = 'vg-voice-dock';
      document.body.appendChild(dock);
    }
    dock.innerHTML = `
      <span class="vg-vd-ico" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
      </span>
      <span class="vg-vd-status">${currentlySpeaking ? (ar ? 'جاري التوجيه الصوتي...' : 'Speaking guidance...') : (ar ? 'التوجيه الصوتي المستمر مفعل' : 'Continuous Voice Active')}</span>
      <button type="button" class="btn btn-sm" id="vg-vd-replay">${ar ? 'إعادة' : 'Replay'}</button>
      <button type="button" class="btn btn-danger btn-sm" id="vg-vd-stop">${ar ? 'إيقاف الصوت' : 'Stop Voice'}</button>
    `;
    dock.querySelector('#vg-vd-replay')?.addEventListener('click', () => {
      if (lastCtx) speakContext(getContextVoiceText(activePanel, lastCtx), lastCtx.isAr(), document.getElementById('vg-voice-fallback'));
    });
    dock.querySelector('#vg-vd-stop')?.addEventListener('click', () => {
      stopVoice(true);
      document.querySelectorAll('#vg-voice-auto').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
        const sp = b.querySelector('span');
        if (sp) sp.textContent = ar ? 'تفعيل التوجيه الصوتي المستمر' : 'Continuous Voice Guide';
      });
    });
  }

  function getContextVoiceText(panelId, ctx) {
    const ar = ctx.isAr();
    const saved = ctx.state.savedLot;
    if (panelId === 'home') return ar ? 'مرحباً بك في حفل التخرج. اختر أي مرحلة من القائمة للبدء.' : 'Welcome to Graduation Day. Choose any stage to begin.';
    if (panelId === 'invitation') return ar ? 'هذه بطاقة دعوتك الرقمية لحفل تخرج دفعة سبعة وخمسين. اضغط على رمز الاستجابة لتكبيره أو عرض موقع الاستاد.' : 'This is your Batch 57 digital invitation. Tap the QR code to enlarge it or view the stadium location.';
    if (panelId === 'parking') {
      if (saved === 'lot-59') return ar ? 'تم حفظ موقف تسعة وخمسين. بعد إيقاف سيارتك، توجه إلى محطة الحافلات القريبة من الموقف.' : 'Parking 59 is saved. After parking your car, walk to the nearby shuttle station.';
      if (saved === 'lot-consulate') return ar ? 'تم حفظ مواقف الضيوف الخارجية. بعد إيقاف سيارتك، توجه إلى محطة حافلات المواقف القريبة.' : 'Outdoor Guest Lot P2 is saved. Walk to the nearby P2 shuttle shelter.';
      if (saved === 'lot-pacc') return ar ? 'تم حفظ موقف كبار السن وذوي الإعاقة. توجه مباشرة نحو البوابة الجنوبية أربعة الميسرة.' : 'Accessible Lot P-ACC is saved. Head toward step-free South Gate 4.';
      return ar ? 'بعد إيقاف سيارتك، توجه إلى محطة الحافلات القريبة من الموقف.' : 'After parking your car, walk to the nearby shuttle station.';
    }
    if (panelId === 'bus') return ar ? 'انتظر الحافلة في المحطة المحددة، ثم استقلها للوصول إلى الاستاد.' : 'Wait for the shuttle at the designated station, then board it to reach the stadium.';
    if (panelId === 'entrance') return ar ? 'توجه إلى البوابة المحددة للدخول إلى مدرجات الضيوف.' : 'Proceed to your selected gate to enter the guest spectator stands.';
    if (panelId === 'seating') return ar ? 'يمكنك الجلوس في المقاعد المخصصة للضيوف حسب الأسبقية.' : 'Guest seating is available on a first-come, first-served basis.';
    if (panelId === 'meeting') return ar ? 'بعد انتهاء الحفل، توجه إلى نقطة اللقاء المتفق عليها مع خريجك.' : 'After the ceremony, head to the agreed meeting point with your graduate.';
    return ar ? 'تتوفر بوابة أربعة الميسرة وموقف كبار السن وعربات النقل المساندة لراحتك.' : 'Accessible Gate 4, Lot P-ACC, and mobility assistance carts are available for your comfort.';
  }

  function speakContext(text, ar, fallbackEl) {
    stopVoice(false);
    if (!text) return;
    try {
      if ('speechSynthesis' in global && typeof SpeechSynthesisUtterance !== 'undefined') {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = ar ? 'ar-SA' : 'en-US';
        u.rate = 0.96;
        u.onstart = () => { currentlySpeaking = true; document.querySelectorAll('.vg-voice-btn').forEach((b) => b.classList.add('speaking')); syncVoiceDock(); };
        u.onend = u.onerror = () => { currentlySpeaking = false; document.querySelectorAll('.vg-voice-btn').forEach((b) => b.classList.remove('speaking')); syncVoiceDock(); };
        global.speechSynthesis.speak(u);
      } else if (fallbackEl) {
        fallbackEl.hidden = false; fallbackEl.textContent = text;
      }
    } catch (e) {
      if (fallbackEl) { fallbackEl.hidden = false; fallbackEl.textContent = text; }
    }
    syncVoiceDock();
  }

  function voiceToolbarHtml(ar) {
    return `
      <div class="vg-voice-bar">
        <button type="button" class="vg-voice-btn" id="vg-voice-play">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
          <span>${ar ? 'استمع للإرشاد' : 'Listen'}</span>
        </button>
        <button type="button" class="vg-voice-auto-btn ${continuousVoiceEnabled ? 'active' : ''}" id="vg-voice-auto" aria-pressed="${continuousVoiceEnabled}">
          <span>${continuousVoiceEnabled ? (ar ? 'التوجيه التلقائي: مفعل' : 'Auto Voice: ON') : (ar ? 'تفعيل التوجيه الصوتي المستمر' : 'Continuous Voice Guide')}</span>
        </button>
        <div class="vg-voice-fallback" id="vg-voice-fallback" hidden></div>
      </div>
    `;
  }

  function wireVoiceToolbar(scopeEl, panelId, ctx) {
    const ar = ctx.isAr();
    const playBtn = scopeEl.querySelector('#vg-voice-play');
    const autoBtn = scopeEl.querySelector('#vg-voice-auto');
    const fbEl = scopeEl.querySelector('#vg-voice-fallback');

    playBtn?.addEventListener('click', () => {
      if (currentlySpeaking) stopVoice(false);
      else speakContext(getContextVoiceText(panelId, ctx), ar, fbEl);
    });
    autoBtn?.addEventListener('click', () => {
      continuousVoiceEnabled = !continuousVoiceEnabled;
      autoBtn.classList.toggle('active', continuousVoiceEnabled);
      autoBtn.setAttribute('aria-pressed', String(continuousVoiceEnabled));
      autoBtn.querySelector('span').textContent = continuousVoiceEnabled
        ? (ar ? 'التوجيه التلقائي: مفعل' : 'Auto Voice: ON')
        : (ar ? 'تفعيل التوجيه الصوتي المستمر' : 'Continuous Voice Guide');
      if (continuousVoiceEnabled) speakContext(getContextVoiceText(panelId, ctx), ar, fbEl);
      else stopVoice(true);
      syncVoiceDock();
    });
    if (continuousVoiceEnabled) speakContext(getContextVoiceText(panelId, ctx), ar, fbEl);
    syncVoiceDock();
  }

  // ==================== AUTOMATIC EMBEDDED 3D VIEWER (FULL-SCREEN ICON ONLY) ====================
  async function mountAutoGuest3D(containerEl, simType, captionText, ctx) {
    if (!containerEl) return;
    const ar = ctx.isAr();
    const reduced = Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const boxId = 'vg3d-' + Math.random().toString(36).slice(2, 7);

    containerEl.innerHTML = `
      <div class="vg-3d-stage-wrap" id="${boxId}">
        <div class="vg-3d-canvas" id="${boxId}-canvas"></div>
        <div class="vg-3d-loader" id="${boxId}-loader">
          <div class="glb-spinner"></div>
          <span>${ar ? 'جاري تجهيز العرض ثلاثي الأبعاد...' : 'Preparing 3D Visual Guide...'}</span>
        </div>
        <div class="k3d-v13-caption">${esc(captionText)}</div>
        <button type="button" class="k3d-fs-corner-btn" id="${boxId}-fs" aria-label="${ar ? 'ملء الشاشة' : 'Full Screen'}" title="${ar ? 'ملء الشاشة' : 'Full Screen'}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
        </button>
      </div>
    `;

    const box = containerEl.querySelector(`#${boxId}`);
    const canvasHost = containerEl.querySelector(`#${boxId}-canvas`);
    const loader = containerEl.querySelector(`#${boxId}-loader`);

    box.querySelector(`#${boxId}-fs`)?.addEventListener('click', () => {
      if (!document.fullscreenElement && box.requestFullscreen) box.requestFullscreen();
      else if (document.exitFullscreen) document.exitFullscreen();
    });

    try {
      if (global.ensureThreeLoaded && !global.THREE) await global.ensureThreeLoaded();
      if (!document.getElementById(boxId)) return;
      const eng = global.kfupmEngine;
      if (!eng) throw new Error('Engine unavailable');

      eng.setLangProvider(() => (ctx.isAr() ? 'ar' : 'en'));
      eng.mountTo(canvasHost, {
        showLabels: false,
        manualControls: false,
        onLoadComplete: () => { if (loader) loader.hidden = true; },
        onLoadFail: () => { if (loader) loader.hidden = true; }
      });
      if (eng.loaded && loader) loader.hidden = true;

      const guestProfile = { gender: 'male', college_code: 'CCM', parking_lot: ctx.state.savedLot || 'lot-59' };
      eng.startSimulation(simType, guestProfile, { autoLoop: !reduced });
      if (reduced) eng.sim.playing = false;
    } catch (e) {
      if (loader) loader.innerHTML = `<span>${ar ? 'العرض المرئي التوضيحي جاهز' : 'Visual guide ready'}</span>`;
    }
  }

  // ==================== PREVIOUS / NEXT JOURNEY NAVIGATION FOOTER (Req #2) ====================
  function buildPrevNextHtml(panelId, ar) {
    const idx = GUEST_STAGES.findIndex((s) => s.id === panelId);
    if (idx < 0) return '';
    const prev = idx > 0 ? GUEST_STAGES[idx - 1] : null;
    const next = idx < GUEST_STAGES.length - 1 ? GUEST_STAGES[idx + 1] : null;
    return `
      <div class="vg-prevnext-bar">
        ${prev
          ? `<button type="button" class="btn vg-pn-btn" data-vg-goto="${prev.id}">${ar ? `السابق: ${prev.ar}` : `Previous: ${prev.en}`}</button>`
          : `<button type="button" class="btn vg-pn-btn" data-vg-goto="home">${ar ? 'الرئيسية للضيف' : 'Guest Home'}</button>`}
        ${next
          ? `<button type="button" class="btn btn-primary vg-pn-btn" data-vg-goto="${next.id}">${ar ? `التالي: ${next.ar}` : `Next: ${next.en}`}</button>`
          : `<button type="button" class="btn btn-lime vg-pn-btn" data-vg-goto="home">${ar ? 'العودة للرئيسية للضيف' : 'Back to Guest Home'}</button>`}
      </div>
    `;
  }

  // ==================== MAIN RENDERER WITH VERTICAL GUEST SIDEBAR (Req #1) ====================
  function render(host, ctx) {
    clearGuestTimers();
    stopVoice(false);
    lastCtx = ctx;
    if (!host) return;

    const ar = ctx.isAr();
    const grad = ctx.getGuestHostGrad();
    const col = grad && ctx.COL_MAP[grad.college_code]
      ? ctx.COL_MAP[grad.college_code]
      : { name_ar: grad ? grad.college_ar : '', name_en: grad ? grad.college_en : '', color: '#A3F038' };

    const switchPanel = (pid) => {
      if (global.kfupmEngine) global.kfupmEngine.stopSimulation();
      activePanel = pid;
      render(host, ctx);
      global.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const sidebarHtml = `
      <aside class="vg-sidebar" aria-label="${ar ? 'مراحل رحلة الضيف' : 'Guest Journey Navigation'}">
        <div class="vg-sb-head">
          <strong>${ar ? 'مراحل رحلة الضيف' : 'Guest Journey'}</strong>
          <span class="badge badge-lime">${ar ? '7 مراحل' : '7 Stages'}</span>
        </div>
        <div class="vg-sb-list">
          <button type="button" class="vg-sb-item ${activePanel === 'home' ? 'active' : ''}" data-vg-nav="home">
            <span class="vg-sb-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg></span>
            <span>${ar ? 'الرئيسية للضيف' : 'Guest Home'}</span>
          </button>
          ${GUEST_STAGES.map((st) => `
            <button type="button" class="vg-sb-item ${activePanel === st.id ? 'active' : ''}" data-vg-nav="${st.id}">
              <span class="vg-sb-num">${st.num}</span>
              <span class="vg-sb-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${st.ico}</svg></span>
              <span>${ar ? st.ar : st.en}</span>
            </button>
          `).join('')}
        </div>
      </aside>
    `;

    host.innerHTML = `
      <div class="vg-layout-shell">
        ${sidebarHtml}
        <div class="vg-main-col" id="vg-main-col"></div>
      </div>
    `;

    host.querySelectorAll('[data-vg-nav]').forEach((b) => {
      b.addEventListener('click', () => switchPanel(b.dataset.vgNav));
    });

    const mainCol = host.querySelector('#vg-main-col');

    if (activePanel === 'home') {
      mainCol.innerHTML = `
        <div class="vg-shell">
          <section class="vg-hero">
            <img class="vg-hero-bg" src="./assets/landing/ending-ceremony.webp" width="1440" height="720" alt="${ar ? 'حفل تخرج جامعة الملك فهد للبترول والمعادن' : 'KFUPM Graduation Ceremony'}">
            <div class="vg-hero-overlay"></div>
            <div class="vg-hero-content">
              <div class="vg-hero-top-row">
                <span class="vg-badge-lime">
                  ${grad
                    ? (ar ? `دعوة خاصة · دفعة 57 · ضيف #${Math.min(2, Math.max(1, ctx.state.guestSlotNum || 1))}` : `Personal Invitation · Batch 57 · Guest #${Math.min(2, Math.max(1, ctx.state.guestSlotNum || 1))}`)
                    : (ar ? 'دليل الضيف العام · دفعة 57 (لا يُعد تذكرة دخول رسمية)' : 'Public Guest Guide · Batch 57 (Not an Official Admission Pass)')}
                </span>
                ${!grad ? `
                  <div class="vg-hero-invite-actions">
                    <button type="button" class="btn btn-sm btn-lime" id="vg-scan-qr-btn">${ar ? 'مسح رمز QR' : 'Scan QR'}</button>
                    <button type="button" class="btn btn-sm" id="vg-demo-inv-btn">${ar ? 'معاينة دعوة نموذجية' : 'Sample Invite'}</button>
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
              ` : ''}
              ${voiceToolbarHtml(ar)}
            </div>
          </section>

          <!-- 7 VISUAL ILLUSTRATED GUEST ACTION CARDS (Including Accessibility Visual Card — Req #9) -->
          <section class="vg-visual-grid">
            <button type="button" class="vg-vcard" data-vg-open="invitation">
              <div class="vg-vcard-media"><img src="./assets/landing/feat-smart-invites.webp" width="800" height="450" alt=""><span class="vg-vcard-num">01</span></div>
              <div class="vg-vcard-body"><strong>${ar ? 'دعوتي' : 'My Invitation'}</strong><span>${ar ? 'بطاقة التخرج الرقمية ورمز QR' : 'Digital graduation ticket & QR'}</span></div>
            </button>
            <button type="button" class="vg-vcard" data-vg-open="parking">
              <div class="vg-vcard-media"><img src="./assets/landing/feat-smartpark.webp" width="800" height="450" alt=""><span class="vg-vcard-num">02</span></div>
              <div class="vg-vcard-body"><strong>${ar ? 'أين أوقف سيارتي؟' : 'Where Do I Park?'}</strong><span>${ar ? 'موقف 59 · P2 · موقف كبار السن' : 'Lot 59 · Lot P2 · Accessible P-ACC'}</span></div>
            </button>
            <button type="button" class="vg-vcard" data-vg-open="bus">
              <div class="vg-vcard-media"><img src="./assets/landing/feat-shuttlesync.webp" width="800" height="450" alt=""><span class="vg-vcard-num">03</span></div>
              <div class="vg-vcard-body"><strong>${ar ? 'أين الحافلة؟' : 'Where Is My Bus?'}</strong><span id="vg-home-bus-eta">${ar ? 'مواعيد الحافلات المباشرة (محاكاة)' : 'Live shuttle countdown (sim)'}</span></div>
            </button>
            <button type="button" class="vg-vcard" data-vg-open="entrance">
              <div class="vg-vcard-media"><img src="./assets/landing/campus-3d.webp" width="800" height="450" alt=""><span class="vg-vcard-num">04</span></div>
              <div class="vg-vcard-body"><strong>${ar ? 'من أين أدخل؟' : 'Which Entrance?'}</strong><span>${ar ? 'جولة ثلاثية الأبعاد للبوابات 1 و 2 و 4' : 'Third-person walkthrough for Gates 1, 2 & 4'}</span></div>
            </button>
            <button type="button" class="vg-vcard" data-vg-open="seating">
              <div class="vg-vcard-media"><img src="./assets/landing/feat-find-seat.webp" width="800" height="450" alt=""><span class="vg-vcard-num">05</span></div>
              <div class="vg-vcard-body"><strong>${ar ? 'أين أجلس؟' : 'Where Do I Sit?'}</strong><span>${ar ? 'الجلوس متاح حسب الأسبقية' : 'First-come, first-served stands'}</span></div>
            </button>
            <button type="button" class="vg-vcard" data-vg-open="meeting">
              <div class="vg-vcard-media"><img src="./assets/landing/feat-guest-radar.webp" width="800" height="450" alt=""><span class="vg-vcard-num">06</span></div>
              <div class="vg-vcard-body"><strong>${ar ? 'أين أقابل خريجي؟' : 'Where Do We Meet?'}</strong><span>${ar ? 'رادار اللقاء المتصل ونقاط التجمع' : 'Connected reunion radar & meeting points'}</span></div>
            </button>
            <button type="button" class="vg-vcard vg-vcard-a11y" data-vg-open="accessibility">
              <div class="vg-vcard-media"><img src="./assets/landing/role-guest.webp" width="800" height="450" alt=""><span class="vg-vcard-num">07</span></div>
              <div class="vg-vcard-body"><strong>${ar ? 'خدمات كبار السن وسهولة الوصول' : 'Accessibility & Elderly Support'}</strong><span>${ar ? 'مداخل ميسّرة · مواقف قريبة · عربات نقل مساندة' : 'Accessible gates · Priority parking · Mobility carts'}</span></div>
            </button>
          </section>
        </div>
      `;

      wireVoiceToolbar(mainCol, 'home', ctx);
      const syncHomeEta = () => {
        const el = mainCol.querySelector('#vg-home-bus-eta');
        if (!el || !global.kfupmEngine) return;
        const stId = ctx.state.savedLot === 'lot-consulate' ? 'bus-stop-p2' : 'bus-stop-p4f';
        const nxt = global.kfupmEngine.getStationArrivals(stId, 1).arrivals[0];
        if (nxt) el.textContent = `${ar ? friendlyEtaAr(nxt.etaSec, nxt.arrived) : friendlyEtaEn(nxt.etaSec, nxt.arrived)} (${nxt.busId})`;
      };
      syncHomeEta();
      liveBusTimer = setInterval(syncHomeEta, 2000);

      mainCol.querySelectorAll('[data-vg-open]').forEach((b) => b.addEventListener('click', () => switchPanel(b.dataset.vgOpen)));
      mainCol.querySelector('#vg-scan-qr-btn')?.addEventListener('click', () => ctx.openQrScannerModal());
      mainCol.querySelector('#vg-demo-inv-btn')?.addEventListener('click', () => {
        ctx.state.guestInviteGradId = ctx.GRADUATES[0].id;
        ctx.state.guestSlotNum = 1;
        ctx.saveState();
        render(host, ctx);
        ctx.toast(ar ? 'تم فتح دعوة نموذجية لدفعة 57' : 'Sample Batch 57 invitation opened');
      });
      return;
    }

    if (activePanel === 'invitation') renderInvitationPanel(mainCol, ctx, grad, col, switchPanel);
    else if (activePanel === 'parking') renderParkingPanel(mainCol, ctx, switchPanel);
    else if (activePanel === 'bus') renderBusPanel(mainCol, ctx, switchPanel);
    else if (activePanel === 'entrance') renderEntrancePanel(mainCol, ctx, switchPanel);
    else if (activePanel === 'seating') renderSeatingPanel(mainCol, ctx, switchPanel);
    else if (activePanel === 'meeting') renderMeetingPanel(mainCol, ctx, grad, switchPanel);
    else if (activePanel === 'accessibility') renderAccessibilityPanel(mainCol, ctx, switchPanel);

    mainCol.querySelectorAll('[data-vg-goto]').forEach((b) => {
      b.addEventListener('click', () => switchPanel(b.dataset.vgGoto));
    });
  }

  // ==================== 1. PREMIUM INTERACTIVE INVITATION (Req #14) ====================
  function renderInvitationPanel(body, ctx, grad, col) {
    const ar = ctx.isAr();
    const slotNum = Math.min(2, Math.max(1, ctx.state.guestSlotNum || 1));
    const displayGrad = grad || ctx.GRADUATES[0];
    const isPersonal = !!grad;
    const invNum = `KFUPM-57-${displayGrad.id.slice(-4)}-G${slotNum}`;
    const invUrl = ctx.buildInviteUrl(displayGrad.id, slotNum);
    const cd = global.KFUPathV14Widgets
      ? global.KFUPathV14Widgets.formatAppointmentCountdown('2027-04-15T20:00:00+03:00', '2027-04-15T23:00:00+03:00', ar)
      : { text: '' };

    body.innerHTML = `
      <div class="vg-card vg-ticket-shell">
        <div class="vg-panel-head" style="margin-bottom:14px;">
          <div>
            <span class="vg-badge-lime">${ar ? 'المرحلة 1 · بطاقة الدعوة الرقمية' : 'Stage 1 · Digital Event Ticket'}</span>
            <h2 style="margin:6px 0 0;">${ar ? 'دعوتي الرقمية' : 'My Digital Invitation'}</h2>
          </div>
          ${voiceToolbarHtml(ar)}
        </div>

        <div class="vg-ticket" style="--vg-col:${col.color};">
          <div class="vg-ticket-top">
            <div class="vg-ticket-brand">
              <img src="${ctx.LOGO_URI}" alt="KFUPath" width="112" height="30" style="height:28px;width:auto;">
              <span class="vg-ticket-uni">${ar ? 'جامعة الملك فهد للبترول والمعادن' : 'KFUPM'}</span>
            </div>
            <span class="vg-badge-lime">${isPersonal ? (ar ? `ضيف #${slotNum} من 2` : `Guest #${slotNum} of 2`) : (ar ? 'بطاقة نموذجية' : 'Prototype Pass')}</span>
          </div>

          <div class="vg-ticket-main">
            <div class="vg-ticket-info">
              <span class="vg-muted-lbl">${ar ? 'حفل التخرج السنوي — دفعة 57' : 'Annual Graduation Ceremony — Batch 57'}</span>
              <h3 class="vg-ticket-grad">${esc(ar ? displayGrad.name_ar : displayGrad.name_en)}</h3>
              <p class="vg-ticket-college" style="color:${col.color};">${esc(ar ? displayGrad.college_ar : displayGrad.college_en)} (${displayGrad.college_code})</p>

              <div class="vg-ticket-meta-grid">
                <div><span>${ar ? 'تاريخ ووقت الحفل' : 'Ceremony Date & Time'}</span><strong>${ar ? '15 أبريل 2027 · 8:00 م' : 'Apr 15, 2027 · 8:00 PM'}</strong></div>
                <div><span>${ar ? 'العد التنازلي للحفل' : 'Countdown'}</span><strong style="color:#a3f038;">${esc(cd.text)}</strong></div>
                <div><span>${ar ? 'رقم الدعوة' : 'Invitation No.'}</span><strong>${esc(invNum)}</strong></div>
                <button type="button" class="vg-ticket-loc-btn" id="vg-inv-loc-tile">
                  <span>${ar ? 'الموقع (اضغط للمعاينة 3D)' : 'Location (Tap for 3D)'}</span>
                  <strong>${ar ? 'الاستاد الرياضي (مبنى 36)' : 'KFUPM Stadium (B36)'}</strong>
                </button>
              </div>
            </div>

            <button type="button" class="vg-ticket-qr vg-qr-click" id="vg-qr-enlarge-btn" aria-label="${ar ? 'اضغط لتكبير رمز QR' : 'Tap to enlarge QR code'}">
              <div class="vg-qr-box" id="vg-qr-box"></div>
              <span class="vg-qr-cap">${esc(invNum)}</span>
              <span class="vg-qr-tap-hint">${ar ? 'اضغط للتكبير' : 'Tap to enlarge'}</span>
            </button>
          </div>

          <div id="vg-inv-3d-host" hidden style="margin-top:16px;"></div>

          <div class="vg-ticket-foot">
            <div class="vg-ticket-btns">
              <button type="button" class="btn btn-primary" id="vg-inv-dl">${ar ? 'تحميل الدعوة' : 'Download Invitation'}</button>
              <button type="button" class="btn btn-lime" id="vg-inv-wa">${ar ? 'مشاركة عبر واتساب' : 'Share via WhatsApp'}</button>
              <button type="button" class="btn" id="vg-inv-view-loc">${ar ? 'عرض الموقع 3D' : 'View Location'}</button>
            </div>
            <p class="vg-disclaimer">${ar ? 'بطاقة نموذج أولي توضيحية (حد أقصى دعوتين لكل خريج) — ليست تذكرة دخول رسمية.' : 'Illustrative prototype ticket (max 2 guests per graduate) — not an official admission credential.'}</p>
          </div>
        </div>
        ${buildPrevNextHtml('invitation', ar)}
      </div>
    `;

    wireVoiceToolbar(body, 'invitation', ctx);
    if (typeof ctx.renderRealQr === 'function') ctx.renderRealQr(body.querySelector('#vg-qr-box'), invUrl, 136);

    const openLoc3D = () => {
      const h = body.querySelector('#vg-inv-3d-host');
      if (h) {
        h.hidden = false;
        mountAutoGuest3D(h, 'guest-seating-cinematic', ar ? 'الاستاد الرياضي (مبنى 36) وبوابات الضيوف' : 'KFUPM Stadium (B36) & Guest Entrances', ctx);
      }
    };
    body.querySelector('#vg-inv-loc-tile')?.addEventListener('click', openLoc3D);
    body.querySelector('#vg-inv-view-loc')?.addEventListener('click', openLoc3D);
    body.querySelector('#vg-qr-enlarge-btn')?.addEventListener('click', () => {
      global.KFUPathV14Widgets?.openQrEnlargeModal(invUrl, invNum, ar, ctx.renderRealQr);
    });
    body.querySelector('#vg-inv-dl')?.addEventListener('click', () => ctx.downloadGuestInvitationPNG?.(displayGrad, slotNum, invNum));
    body.querySelector('#vg-inv-wa')?.addEventListener('click', () => {
      const msg = ar ? `دعوة حفل تخرج دفعة 57 — ${displayGrad.name_ar} (${invNum})\n${invUrl}` : `KFUPM Batch 57 Invitation — ${displayGrad.name_en} (${invNum})\n${invUrl}`;
      global.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });
  }

  // ==================== 2. GUEST PARKING ====================
  function renderParkingPanel(body, ctx, switchPanel) {
    const ar = ctx.isAr();
    const lots = [
      { id: 'lot-59', simType: 'guest-park-59', color: '#2563EB', avail: 64,
        title_ar: 'موقف 59 (الأزرق)', title_en: 'Parking 59 (Blue)',
        ent_ar: 'بوابة الجامعة الرئيسية (جهة الجبل)', ent_en: 'Main Gate (Mountain Side)',
        shuttle_ar: 'محطة حافلات موقف 59', shuttle_en: 'Parking 59 Shuttle Station',
        cap_ar: 'مسار الوصول إلى مبنى المواقف 59 والتوجه لمحطة الحافلات', cap_en: 'Arriving at Parking 59 and walking to the shuttle shelter' },
      { id: 'lot-consulate', simType: 'guest-park-p2', color: '#9333EA', avail: 41,
        title_ar: 'المواقف الخارجية P2 / القنصلية', title_en: 'Outdoor Lot P2 / Consulate',
        ent_ar: 'بوابة الجامعة الجنوبية (جهة المواقف)', ent_en: 'South Gate (Parking Side)',
        shuttle_ar: 'محطة حافلات المواقف P2', shuttle_en: 'Parking P2 Shuttle Station',
        cap_ar: 'مسار الوصول إلى المواقف الخارجية P2 والتوجه لمحطة الحافلات', cap_en: 'Arriving at Outdoor Lot P2 and walking to Shelter 2' },
      { id: 'lot-pacc', simType: 'guest-park-pacc', color: '#16A34A', avail: 35,
        title_ar: 'موقف كبار السن وذوي الإعاقة (P-ACC)', title_en: 'Elderly & Accessible Lot (P-ACC)',
        ent_ar: 'أقرب نقطة للبوابة الجنوبية 4 (مقترح)', ent_en: 'Closest to South Gate 4 (illustrative)',
        shuttle_ar: 'مسار ميسّر مباشر نحو البوابة الجنوبية 4', shuttle_en: 'Direct accessible path to South Gate 4',
        cap_ar: 'مسار الوصول الميسّر نحو موقف كبار السن قرب البوابة 4', cap_en: 'Accessible arrival near South Gate 4' }
    ];
    const activeLot = lots.find((l) => l.id === selectedGuestPark) || lots[0];
    const savedLot = lots.find((l) => l.id === ctx.state.savedLot);

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'المرحلة 2 · مواقف الضيوف' : 'Stage 2 · Guest Parking'}</span>
            <h2>${ar ? 'أين أوقف سيارتي؟' : 'Where Do I Park?'}</h2>
          </div>
          ${voiceToolbarHtml(ar)}
        </div>

        ${global.KFUPathV14Widgets ? global.KFUPathV14Widgets.renderIllustratedParkingRoute({ ar, lotName: ar ? activeLot.title_ar : activeLot.title_en }) : ''}
        <div id="vg-park-3d-host"></div>

        ${savedLot ? `
          <div class="vg-return-banner" id="vg-saved-confirm">
            <div>
              <strong>${ar ? 'موقع سيارتك المحفوظ (ReturnPath):' : 'Saved Car Location (ReturnPath):'}</strong>
              <span>${esc(ar ? savedLot.title_ar : savedLot.title_en)} — ${esc(ar ? savedLot.shuttle_ar : savedLot.shuttle_en)}</span>
            </div>
          </div>
        ` : ''}

        <div class="vg-lots-grid">
          ${lots.map((l) => {
            const isSelected = selectedGuestPark === l.id;
            const isSaved = ctx.state.savedLot === l.id;
            return `
              <div class="vg-lot-card ${isSelected ? 'is-selected' : ''} ${isSaved ? 'is-saved' : ''}">
                <div class="vg-lot-top">
                  <strong>${esc(ar ? l.title_ar : l.title_en)}</strong>
                  <span class="vg-pct-chip" style="border-color:${l.color};">${l.avail}% ${ar ? 'محاكاة' : 'sim'}</span>
                </div>
                <div class="vg-lot-bar"><div style="width:${l.avail}%;background:${l.color};"></div></div>
                <p class="vg-lot-meta">${esc(ar ? l.ent_ar : l.ent_en)}</p>
                <p class="vg-lot-meta"><strong>${esc(ar ? l.shuttle_ar : l.shuttle_en)}</strong></p>
                <div class="vg-lot-btns">
                  <button type="button" class="btn btn-sm ${isSaved ? 'btn-primary' : 'btn-lime'}" data-vg-save-lot="${l.id}">${isSaved ? (ar ? 'تم الحفظ' : 'Saved') : (ar ? 'حفظ موقع سيارتي' : 'Save My Parking')}</button>
                  <button type="button" class="btn btn-sm" data-vg-focus-lot="${l.id}">${ar ? 'عرض على الخريطة' : 'Show on Map'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        ${buildPrevNextHtml('parking', ar)}
      </div>
    `;

    wireVoiceToolbar(body, 'parking', ctx);
    mountAutoGuest3D(body.querySelector('#vg-park-3d-host'), activeLot.simType, ar ? activeLot.cap_ar : activeLot.cap_en, ctx);

    body.querySelectorAll('[data-vg-focus-lot]').forEach((b) => b.addEventListener('click', () => { selectedGuestPark = b.dataset.vgFocusLot; renderParkingPanel(body, ctx, switchPanel); }));
    body.querySelectorAll('[data-vg-save-lot]').forEach((b) => b.addEventListener('click', () => {
      ctx.state.savedLot = b.dataset.vgSaveLot; selectedGuestPark = b.dataset.vgSaveLot; ctx.saveState();
      ctx.toast(ar ? 'تم حفظ موقع سيارتك في ReturnPath' : 'Parking location saved');
      renderParkingPanel(body, ctx, switchPanel);
    }));
    body.querySelectorAll('[data-vg-goto]').forEach((b) => b.addEventListener('click', () => switchPanel(b.dataset.vgGoto)));
  }

  // ==================== 3. GUEST SHUTTLE ====================
  function renderBusPanel(body, ctx) {
    const ar = ctx.isAr();
    const stationId = ctx.state.savedLot === 'lot-consulate' ? 'bus-stop-p2' : 'bus-stop-p4f';
    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'المرحلة 3 · أسطول 54 حافلة (محاكاة)' : 'Stage 3 · 54-Bus Fleet (Simulated)'}</span>
            <h2>${ar ? 'أين الحافلة؟' : 'Where Is My Bus?'}</h2>
          </div>
          ${voiceToolbarHtml(ar)}
        </div>
        <div id="vg-bus-live-box"></div>
        <div id="vg-bus-3d-host"></div>
        ${buildPrevNextHtml('bus', ar)}
      </div>
    `;
    wireVoiceToolbar(body, 'bus', ctx);
    mountAutoGuest3D(body.querySelector('#vg-bus-3d-host'), 'shuttle-ride', ar ? 'مسار الحافلة الترددية من المحطة حتى الاستاد' : 'Shuttle ride from shelter to Stadium', ctx);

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
          ${next ? `<div class="vg-bus-big-eta ${next.arrived ? 'arrived' : ''}">${ar ? friendlyEtaAr(next.etaSec, next.arrived) : friendlyEtaEn(next.etaSec, next.arrived)}</div>` : ''}
          <div class="vg-bus-next3">
            ${data.arrivals.map((a) => `<div class="vg-bus-row"><span class="vg-dot" style="background:${a.accentHex};"></span><strong>${esc(a.busId)}</strong><span>${formatMMSS(a.etaSec, a.arrived, ar)}</span></div>`).join('')}
          </div>
        </div>
      `;
    };
    updateLive();
    liveBusTimer = setInterval(updateLive, 1000);
  }

  // ==================== 4. GUEST ENTRANCES — THIRD-PERSON POV (Req #3) ====================
  function renderEntrancePanel(body, ctx, switchPanel) {
    const ar = ctx.isAr();
    const gates = [
      { id: 'gate-1', simType: 'guest-gate-1-tpv', num: '1', color: '#A3F038', title_ar: 'البوابة الغربية 1', title_en: 'West Gate 1', who_ar: 'ضيوف الفئة 1', who_en: 'Category 1 Guests' },
      { id: 'gate-2', simType: 'guest-gate-2-tpv', num: '2', color: '#38BDF8', title_ar: 'البوابة الشمالية 2', title_en: 'North Gate 2', who_ar: 'ضيوف الفئة 2', who_en: 'Category 2 Guests' },
      { id: 'gate-4', simType: 'guest-gate-4-tpv', num: '4', color: '#4ADE80', title_ar: 'البوابة الجنوبية 4', title_en: 'South Gate 4', who_ar: 'كبار السن وسهولة الوصول', who_en: 'Elderly & Accessible' }
    ];
    const activeGate = gates.find((g) => g.id === selectedGuestGate) || gates[0];

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'المرحلة 4 · جولة دخول ثلاثية الأبعاد (منظور الشخص الثالث)' : 'Stage 4 · Third-Person Gate Walkthrough'}</span>
            <h2>${ar ? 'من أين أدخل؟' : 'Which Entrance?'}</h2>
          </div>
          ${voiceToolbarHtml(ar)}
        </div>
        <div class="vg-gates-grid" style="margin-bottom:16px;">
          ${gates.map((g) => `
            <button type="button" class="vg-gate-card ${selectedGuestGate === g.id ? 'active' : ''}" data-vg-gate="${g.id}">
              <div class="vg-gate-num" style="border-color:${g.color};color:${g.color};">${g.num}</div>
              <div><strong>${esc(ar ? g.title_ar : g.title_en)}</strong><span class="vg-gate-who">${esc(ar ? g.who_ar : g.who_en)}</span></div>
            </button>
          `).join('')}
        </div>
        <div id="vg-gate-3d-host"></div>
        <p class="vg-disclaimer" style="margin-top:12px;">${ar ? 'البوابة الشرقية 3 مخصصة للخريجين فقط.' : 'East Gate 3 is reserved for graduates only.'}</p>
        ${buildPrevNextHtml('entrance', ar)}
      </div>
    `;
    wireVoiceToolbar(body, 'entrance', ctx);
    mountAutoGuest3D(body.querySelector('#vg-gate-3d-host'), activeGate.simType, ar ? `دخول ${activeGate.title_ar} بمنظور الشخص الثالث نحو المدرجات` : `Third-person walkthrough through ${activeGate.title_en}`, ctx);
    body.querySelectorAll('[data-vg-gate]').forEach((b) => b.addEventListener('click', () => { selectedGuestGate = b.dataset.vgGate; renderEntrancePanel(body, ctx, switchPanel); }));
    body.querySelectorAll('[data-vg-goto]').forEach((b) => b.addEventListener('click', () => switchPanel(b.dataset.vgGoto)));
  }

  // ==================== 5. GUEST SEATING — INTERACTIVE 2D STADIUM PLAN (Req #13) ====================
  function renderSeatingPanel(body, ctx, switchPanel) {
    const ar = ctx.isAr();
    const secLabels = {
      north: ar ? 'المدرج الشمالي للضيوف — الدخول عبر البوابة 2 (جلوس حر)' : 'North Guest Stand — Enter via Gate 2 (Free Seating)',
      south: ar ? 'المدرج الجنوبي والميسّر — الدخول عبر البوابة 4 (جلوس حر)' : 'South & Accessible Stand — Enter via Gate 4 (Free Seating)',
      west:  ar ? 'المدرج الغربي للضيوف — الدخول عبر البوابة 1 (جلوس حر)' : 'West Guest Stand — Enter via Gate 1 (Free Seating)'
    };

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'المرحلة 5 · مدرجات الضيوف (جلوس حر)' : 'Stage 5 · Guest Spectator Stands'}</span>
            <h2>${ar ? 'أين أجلس؟' : 'Where Do I Sit?'}</h2>
            <p class="vg-seat-headline">${ar ? 'الجلوس متاح في مدرجات الضيوف حسب الأسبقية.' : 'Guest seating is available on a first-come, first-served basis.'}</p>
          </div>
          ${voiceToolbarHtml(ar)}
        </div>

        <div id="vg-seat-3d-host"></div>
        <div class="vg-seat-sec-badge" id="vg-seat-sec-badge">${esc(secLabels[selectedStandSec])}</div>
        <div id="vg-stadium-plan-host">
          ${global.KFUPathV14Widgets ? global.KFUPathV14Widgets.renderRealistic2DStadiumPlan({ ar, mode: 'guest', activeSection: selectedStandSec }) : ''}
        </div>
        ${buildPrevNextHtml('seating', ar)}
      </div>
    `;

    wireVoiceToolbar(body, 'seating', ctx);
    mountAutoGuest3D(body.querySelector('#vg-seat-3d-host'), 'guest-seating-cinematic', ar ? 'مدرجات الضيوف المضيئة ومنظور المشاهدة نحو منصة التخرج' : 'Highlighted guest stands transitioning to stage view', ctx);

    body.querySelectorAll('[data-stand-sec]').forEach((g) => {
      g.addEventListener('click', () => {
        selectedStandSec = g.getAttribute('data-stand-sec');
        const badge = body.querySelector('#vg-seat-sec-badge');
        if (badge) badge.textContent = secLabels[selectedStandSec];
        body.querySelectorAll('[data-stand-sec]').forEach((el) => el.classList.toggle('is-active', el.getAttribute('data-stand-sec') === selectedStandSec));
        if (global.kfupmEngine && global.kfupmEngine.focusGuestStandSection) {
          global.kfupmEngine.focusGuestStandSection(selectedStandSec);
        }
      });
    });
  }

  // ==================== 6. CONNECTED REUNION MEETING (NO RETURN TO PARKING BUTTON! — Req #2 & #11) ====================
  function renderMeetingPanel(body, ctx, grad) {
    const ar = ctx.isAr();
    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'المرحلة 6 · رادار اللقاء المتصل' : 'Stage 6 · Connected Reunion Radar'}</span>
            <h2>${ar ? 'أين أقابل خريجي؟' : 'Where Do We Meet?'}</h2>
          </div>
          ${voiceToolbarHtml(ar)}
        </div>
        <div id="vg-connected-radar-host"></div>
        ${buildPrevNextHtml('meeting', ar)}
      </div>
    `;

    wireVoiceToolbar(body, 'meeting', ctx);
    if (global.KFUPathV14Widgets) {
      activeRadarCtrl = global.KFUPathV14Widgets.mountConnectedRadar(body.querySelector('#vg-connected-radar-host'), {
        ar,
        isGuest: true,
        gradName: grad ? (ar ? grad.name_ar : grad.name_en) : (ar ? 'الخريج' : 'Graduate'),
        meetingId: selectedMeetingId,
        onMeetingChange: (id) => { selectedMeetingId = id; },
        onShowMeetingRoute: (hostEl) => {
          mountAutoGuest3D(hostEl, 'guest-meeting-walk', ar ? 'مسار المشي بمنظور الشخص الثالث نحو نقطة اللقاء' : 'Third-person walking route toward meeting point', ctx);
        }
      });
    }
  }

  // ==================== 7. VISUAL INTERACTIVE ACCESSIBILITY (Req #9) ====================
  function renderAccessibilityPanel(body, ctx) {
    const ar = ctx.isAr();
    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'المرحلة 7 · سهولة الوصول وكبار السن' : 'Stage 7 · Accessibility & Elderly Support'}</span>
            <h2>${ar ? 'خدمات ميسّرة لراحتك' : 'Accessible Services'}</h2>
          </div>
          ${voiceToolbarHtml(ar)}
        </div>

        <div id="vg-a11y-3d-host" hidden style="margin-bottom:16px;"></div>

        <div class="vg-a11y-visual-grid">
          <button type="button" class="vg-a11y-vcard" data-a11y-demo="guest-gate-4-tpv">
            <div class="vg-a11y-illo">
              <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
                <rect width="72" height="72" rx="18" fill="rgba(163,240,56,0.14)"/>
                <circle cx="34" cy="20" r="5" fill="#A3F038"/>
                <path d="M34 27v13h11l5 11" stroke="#A3F038" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="31" cy="46" r="10" stroke="#fff" stroke-width="3"/>
              </svg>
              <span class="vg-a11y-gate-badge">G4</span>
            </div>
            <strong>${ar ? 'المدخل الميسّر — البوابة الجنوبية 4' : 'Accessible Entrance — South Gate 4'}</strong>
            <span>${ar ? 'اضغط لعرض مسار الدخول الميسّر ثلاثي الأبعاد' : 'Tap to preview third-person accessible entry'}</span>
          </button>

          <button type="button" class="vg-a11y-vcard" data-a11y-demo="guest-park-pacc">
            <div class="vg-a11y-illo">
              <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
                <rect width="72" height="72" rx="18" fill="rgba(56,189,248,0.14)"/>
                <rect x="14" y="14" width="44" height="44" rx="10" stroke="#38BDF8" stroke-width="3"/>
                <path d="M29 48V24h10a8 8 0 0 1 0 16H29" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
              </svg>
              <span class="vg-a11y-gate-badge">P-ACC</span>
            </div>
            <strong>${ar ? 'مواقف كبار السن وذوي الإعاقة' : 'Accessible Parking (P-ACC)'}</strong>
            <span>${ar ? 'أقرب موقف ونقطة نزول للبوابة 4 — اضغط للمعاينة 3D' : 'Closest drop-off to Gate 4 — tap for 3D preview'}</span>
          </button>

          <button type="button" class="vg-a11y-vcard" data-a11y-demo="guest-accessible-cart">
            <div class="vg-a11y-illo">
              <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
                <rect width="72" height="72" rx="18" fill="rgba(74,222,128,0.14)"/>
                <rect x="14" y="28" width="44" height="20" rx="6" stroke="#4ADE80" stroke-width="3"/>
                <path d="M22 28v-8h26v8" stroke="#fff" stroke-width="2.5"/>
                <circle cx="24" cy="52" r="5" fill="#A3F038"/><circle cx="48" cy="52" r="5" fill="#A3F038"/>
              </svg>
              <span class="vg-a11y-gate-badge">R5</span>
            </div>
            <strong>${ar ? 'عربات النقل المساندة (مسار R5)' : 'Mobility Assistance Carts (Route R5)'}</strong>
            <span>${ar ? 'نقل ميسّر لكبار السن نحو الاستاد — اضغط للمعاينة 3D' : 'Assisted transport toward stadium — tap for 3D'}</span>
          </button>

          <button type="button" class="vg-a11y-vcard" id="vg-a11y-restroom-btn">
            <div class="vg-a11y-illo">
              <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
                <rect width="72" height="72" rx="18" fill="rgba(251,191,36,0.14)"/>
                <circle cx="26" cy="24" r="4" fill="#FBBF24"/><path d="M26 30v18M20 36h12" stroke="#FBBF24" stroke-width="3" stroke-linecap="round"/>
                <circle cx="46" cy="24" r="4" fill="#fff"/><path d="M46 30l-5 12h10l-5-12zM46 42v6" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>
              </svg>
              <span class="vg-a11y-gate-badge">${ar ? 'إرشاد' : 'INFO'}</span>
            </div>
            <strong>${ar ? 'دورات المياه الميسّرة ومنظمو الميدان' : 'Accessible Restrooms & On-Site Guides'}</strong>
            <span>${ar ? 'المواقع التفصيلية قيد التأكيد الرسمي — اضغط لطلب المساعدة' : 'Exact locations to be confirmed — tap for assistance'}</span>
          </button>
        </div>

        ${buildPrevNextHtml('accessibility', ar)}
      </div>
    `;

    wireVoiceToolbar(body, 'accessibility', ctx);
    body.querySelectorAll('[data-a11y-demo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const h = body.querySelector('#vg-a11y-3d-host');
        if (h) {
          h.hidden = false;
          mountAutoGuest3D(h, btn.dataset.a11yDemo, ar ? 'معاينة مسار سهولة الوصول ثلاثي الأبعاد' : '3D Accessible Route Walkthrough', ctx);
          h.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });
    body.querySelector('#vg-a11y-restroom-btn')?.addEventListener('click', () => ctx.openHelp());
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
      stopVoice(false);
    },
    clearGuestTimers() {
      clearGuestTimers();
      stopVoice(false);
      removeVoiceDock();
    }
  };
})(window);

/* ==========================================================================
   KFUPath V13 — Visual, Voice-Guided, Accessible-by-Default Guest Experience
   - Zero Simple Mode duplication (default UI is large, clear, elderly-friendly)
   - Rich visual homepage cards using KFUPath campus & feature artwork
   - Automatic embedded 3D demonstrations (Full-Screen button only, no redirects)
   - 3 distinct Guest Parking 3D demos, First-Person POV Gates (1, 2, 4),
     and Cinematic Guest Seating (Overview -> Highlight -> First-Person Stage View)
   - Context-aware AR/EN Voice Guidance with zero overlapping speech
   ========================================================================== */
(function (global) {
  'use strict';

  let liveBusTimer = null;
  let activePanel = 'home'; // 'home' | 'invitation' | 'parking' | 'bus' | 'entrance' | 'seating' | 'meeting' | 'accessibility'
  let selectedGuestPark = 'lot-59'; // 'lot-59' | 'lot-consulate' | 'lot-pacc'
  let selectedGuestGate = 'gate-1'; // 'gate-1' | 'gate-2' | 'gate-4'
  let selectedMeetingId = 'water-tower';
  let continuousVoiceEnabled = false;
  let currentlySpeaking = false;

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

  // ==================== CONTEXT-AWARE VOICE GUIDANCE (ZERO OVERLAP) ====================
  function stopVoice() {
    currentlySpeaking = false;
    try {
      if ('speechSynthesis' in global) global.speechSynthesis.cancel();
    } catch (e) {}
    document.querySelectorAll('.vg-voice-btn').forEach((b) => b.classList.remove('speaking'));
  }

  function getContextVoiceText(panelId, ctx) {
    const ar = ctx.isAr();
    const saved = ctx.state.savedLot;
    if (panelId === 'home') {
      return ar
        ? 'مرحباً بك في حفل التخرج. اختر البطاقة التي تحتاجها: دعوتي، المواقف، الحافلة، البوابة، الجلوس، أو لقاء خريجك.'
        : 'Welcome to Graduation Day. Choose any visual card for your invitation, parking, shuttle, entrance, seating, or meeting point.';
    }
    if (panelId === 'invitation') {
      return ar
        ? 'هذه بطاقة دعوتك الرقمية لحفل تخرج دفعة سبعة وخمسين. يمكنك تحميلها أو مشاركتها عبر واتساب.'
        : 'This is your digital Batch 57 graduation invitation. You can download it or share it via WhatsApp.';
    }
    if (panelId === 'parking') {
      if (saved === 'lot-59') {
        return ar
          ? 'تم حفظ موقف تسعة وخمسين. بعد إيقاف سيارتك، توجه إلى محطة حافلات موقف تسعة وخمسين القريبة من الموقف.'
          : 'Parking 59 is saved. After parking your car, walk to the nearby Parking 59 Shuttle Station.';
      }
      if (saved === 'lot-consulate') {
        return ar
          ? 'تم حفظ مواقف الضيوف الخارجية. بعد إيقاف سيارتك، توجه إلى محطة حافلات المواقف القريبة للانتقال إلى الاستاد.'
          : 'Outdoor Guest Lot P2 is saved. After parking, walk to the nearby P2 Shuttle Station toward the stadium.';
      }
      if (saved === 'lot-pacc') {
        return ar
          ? 'تم حفظ موقف كبار السن وذوي الإعاقة. يمكنك التوجه مباشرة نحو البوابة الجنوبية أربعة الميسرة.'
          : 'Accessible Lot P-ACC is saved. Proceed directly toward step-free South Gate 4.';
      }
      return ar
        ? 'اختر موقف الضيوف المناسب، ثم اضغط حفظ موقع سيارتي. بعد إيقاف سيارتك، توجه إلى محطة الحافلات القريبة من الموقف.'
        : 'Select a guest parking area and tap Save My Parking. After parking, walk toward the nearby shuttle station.';
    }
    if (panelId === 'bus') {
      const stName = saved === 'lot-consulate'
        ? (ar ? 'محطة حافلات المواقف بي اثنان' : 'Parking P2 Shuttle Station')
        : (ar ? 'محطة حافلات موقف تسعة وخمسين' : 'Parking 59 Shuttle Station');
      return ar
        ? `انتظر الحافلة في ${stName}، ثم استقلها للوصول إلى الاستاد الرياضي.`
        : `Wait for the shuttle at ${stName}, then board it to reach the Graduation Stadium.`;
    }
    if (panelId === 'entrance') {
      const gTxt = selectedGuestGate === 'gate-1'
        ? (ar ? 'البوابة الغربية رقم واحد' : 'West Gate 1')
        : selectedGuestGate === 'gate-2'
          ? (ar ? 'البوابة الشمالية رقم اثنان' : 'North Gate 2')
          : (ar ? 'البوابة الجنوبية رقم أربعة الميسرة لكبار السن' : 'Accessible South Gate 4');
      return ar
        ? `توجه إلى ${gTxt} للدخول إلى مدرجات الضيوف.`
        : `Proceed to ${gTxt} to enter the guest spectator stands.`;
    }
    if (panelId === 'seating') {
      return ar
        ? 'يمكنك الجلوس في المقاعد المخصصة للضيوف حسب الأسبقية، دون الحاجة لحجز مقعد محدد.'
        : 'Guest seating is available on a first-come, first-served basis in the outer spectator stands.';
    }
    if (panelId === 'meeting') {
      const pt = selectedMeetingId === 'water-tower'
        ? (ar ? 'ساحة برج الجامعة الأيقوني' : 'KFUPM Water Tower Plaza')
        : (ar ? 'ساحة اللقاء الرئيسية شرق الاستاد' : 'Main Meeting Plaza east of the Stadium');
      return ar
        ? `بعد انتهاء الحفل وخروج المسيرة، توجه إلى ${pt} للقاء خريجك.`
        : `After the ceremony concludes, head to ${pt} to reunite with your graduate.`;
    }
    return ar
      ? 'لضيوفنا من كبار السن وذوي الإعاقة، نوصي بموقف بي إيه سي سي القريب من البوابة الجنوبية أربعة الميسرة.'
      : 'For elderly and mobility-assisted guests, we recommend Lot P-ACC beside step-free South Gate 4.';
  }

  function speakContext(text, ar, fallbackEl) {
    stopVoice();
    if (!text) return;
    try {
      if ('speechSynthesis' in global && typeof SpeechSynthesisUtterance !== 'undefined') {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = ar ? 'ar-SA' : 'en-US';
        u.rate = 0.96;
        u.onstart = () => {
          currentlySpeaking = true;
          document.querySelectorAll('.vg-voice-btn').forEach((b) => b.classList.add('speaking'));
        };
        u.onend = u.onerror = () => {
          currentlySpeaking = false;
          document.querySelectorAll('.vg-voice-btn').forEach((b) => b.classList.remove('speaking'));
        };
        global.speechSynthesis.speak(u);
      } else if (fallbackEl) {
        fallbackEl.hidden = false;
        fallbackEl.textContent = text;
      }
    } catch (e) {
      if (fallbackEl) {
        fallbackEl.hidden = false;
        fallbackEl.textContent = text;
      }
    }
  }

  function voiceToolbarHtml(panelId, ar) {
    return `
      <div class="vg-voice-bar">
        <button type="button" class="vg-voice-btn" id="vg-voice-play" aria-label="${ar ? 'تشغيل أو إيقاف التوجيه الصوتي' : 'Play or stop voice guidance'}">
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
    const text = getContextVoiceText(panelId, ctx);

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (currentlySpeaking) {
          stopVoice();
        } else {
          speakContext(getContextVoiceText(panelId, ctx), ar, fbEl);
        }
      });
    }
    if (autoBtn) {
      autoBtn.addEventListener('click', () => {
        continuousVoiceEnabled = !continuousVoiceEnabled;
        autoBtn.classList.toggle('active', continuousVoiceEnabled);
        autoBtn.setAttribute('aria-pressed', String(continuousVoiceEnabled));
        autoBtn.querySelector('span').textContent = continuousVoiceEnabled
          ? (ar ? 'التوجيه التلقائي: مفعل' : 'Auto Voice: ON')
          : (ar ? 'تفعيل التوجيه الصوتي المستمر' : 'Continuous Voice Guide');
        if (continuousVoiceEnabled) {
          speakContext(getContextVoiceText(panelId, ctx), ar, fbEl);
        } else {
          stopVoice();
        }
      });
    }
    if (continuousVoiceEnabled) {
      speakContext(text, ar, fbEl);
    }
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
      if (global.ensureThreeLoaded && !global.THREE) {
        await global.ensureThreeLoaded();
      }
      if (!document.getElementById(boxId)) return; // user navigated away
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

  // ==================== MAIN GUEST RENDERER (NO SIMPLE MODE DUPLICATION!) ====================
  function render(host, ctx) {
    clearGuestTimers();
    stopVoice();
    if (!host) return;

    const ar = ctx.isAr();
    const grad = ctx.getGuestHostGrad();
    const col = grad && ctx.COL_MAP[grad.college_code]
      ? ctx.COL_MAP[grad.college_code]
      : { name_ar: grad ? grad.college_ar : '', name_en: grad ? grad.college_en : '', color: '#A3F038' };

    if (activePanel === 'home') {
      host.innerHTML = `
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
                    <button type="button" class="btn btn-sm btn-lime" id="vg-scan-qr-btn">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v6h-6"/></svg>
                      <span>${ar ? 'مسح رمز QR' : 'Scan QR'}</span>
                    </button>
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

              ${voiceToolbarHtml('home', ar)}
            </div>
          </section>

          <!-- 6 VISUAL ILLUSTRATED ACTION CARDS (Req #5) -->
          <section class="vg-visual-grid" aria-label="${ar ? 'خدمات الضيف الرئيسية' : 'Main Guest Actions'}">
            <button type="button" class="vg-vcard" data-vg-open="invitation">
              <div class="vg-vcard-media">
                <img src="./assets/landing/feat-smart-invites.webp" width="800" height="450" alt="${ar ? 'بطاقة الدعوة الرقمية' : 'Digital Graduation Ticket'}" loading="eager">
                <span class="vg-vcard-num">01</span>
              </div>
              <div class="vg-vcard-body">
                <strong>${ar ? 'دعوتي' : 'My Invitation'}</strong>
                <span>${ar ? 'بطاقة التخرج الرقمية ورمز QR' : 'Digital graduation ticket & QR'}</span>
              </div>
            </button>

            <button type="button" class="vg-vcard" data-vg-open="parking">
              <div class="vg-vcard-media">
                <img src="./assets/landing/feat-smartpark.webp" width="800" height="450" alt="${ar ? 'مواقف الضيوف' : 'Guest Parking Building'}" loading="eager">
                <span class="vg-vcard-num">02</span>
              </div>
              <div class="vg-vcard-body">
                <strong>${ar ? 'أين أوقف سيارتي؟' : 'Where Do I Park?'}</strong>
                <span>${ar ? 'موقف 59 · P2 · موقف كبار السن' : 'Lot 59 · Lot P2 · Accessible P-ACC'}</span>
              </div>
            </button>

            <button type="button" class="vg-vcard" data-vg-open="bus">
              <div class="vg-vcard-media">
                <img src="./assets/landing/feat-shuttlesync.webp" width="800" height="450" alt="${ar ? 'الحافلات الترددية' : 'KFUPM Shuttle Bus'}" loading="eager">
                <span class="vg-vcard-num">03</span>
              </div>
              <div class="vg-vcard-body">
                <strong>${ar ? 'أين الحافلة؟' : 'Where Is My Bus?'}</strong>
                <span id="vg-home-bus-eta">${ar ? 'مواعيد الحافلات المباشرة (محاكاة)' : 'Live shuttle countdown (sim)'}</span>
              </div>
            </button>

            <button type="button" class="vg-vcard" data-vg-open="entrance">
              <div class="vg-vcard-media">
                <img src="./assets/landing/campus-3d.webp" width="800" height="450" alt="${ar ? 'بوابات الاستاد' : 'Stadium Guest Entrances'}" loading="lazy">
                <span class="vg-vcard-num">04</span>
              </div>
              <div class="vg-vcard-body">
                <strong>${ar ? 'من أين أدخل؟' : 'Which Entrance?'}</strong>
                <span>${ar ? 'جولة دخول بالمنظور الأول للبوابات 1 و 2 و 4' : 'First-person walkthrough for Gates 1, 2 & 4'}</span>
              </div>
            </button>

            <button type="button" class="vg-vcard" data-vg-open="seating">
              <div class="vg-vcard-media">
                <img src="./assets/landing/feat-find-seat.webp" width="800" height="450" alt="${ar ? 'مدرجات الضيوف' : 'Guest Spectator Stands'}" loading="lazy">
                <span class="vg-vcard-num">05</span>
              </div>
              <div class="vg-vcard-body">
                <strong>${ar ? 'أين أجلس؟' : 'Where Do I Sit?'}</strong>
                <span>${ar ? 'الجلوس متاح حسب الأسبقية' : 'First-come, first-served stands'}</span>
              </div>
            </button>

            <button type="button" class="vg-vcard" data-vg-open="meeting">
              <div class="vg-vcard-media">
                <img src="./assets/landing/feat-guest-radar.webp" width="800" height="450" alt="${ar ? 'نقطة لقاء الخريج' : 'Reunite with Graduate'}" loading="lazy">
                <span class="vg-vcard-num">06</span>
              </div>
              <div class="vg-vcard-body">
                <strong>${ar ? 'أين أقابل خريجي؟' : 'Where Do We Meet?'}</strong>
                <span>${ar ? 'نقطة اللقاء بعد الحفل ورادار الضيوف' : 'Post-ceremony meeting point & radar'}</span>
              </div>
            </button>
          </section>

          <button type="button" class="vg-a11y-banner" data-vg-open="accessibility">
            <div class="vg-a11y-left">
              <span class="vg-a11y-ico" aria-hidden="true">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#A3F038" stroke-width="2"><circle cx="12" cy="4" r="2"/><path d="M6 8h12M12 8v5M9 21l3-8 3 8"/></svg>
              </span>
              <div>
                <strong>${ar ? 'خدمات كبار السن وسهولة الوصول' : 'Accessibility & Elderly Support'}</strong>
                <span>${ar ? 'البوابة الجنوبية 4 · موقف P-ACC · عربات النقل المساندة' : 'South Gate 4 · Lot P-ACC · Accessible transfer carts'}</span>
              </div>
            </div>
            <span class="vg-a11y-cta">${ar ? 'عرض الخدمات' : 'View Support'}</span>
          </button>
        </div>
      `;

      wireVoiceToolbar(host, 'home', ctx);

      const syncHomeEta = () => {
        const el = host.querySelector('#vg-home-bus-eta');
        if (!el || !global.kfupmEngine) return;
        const stId = ctx.state.savedLot === 'lot-consulate' ? 'bus-stop-p2' : 'bus-stop-p4f';
        const d = global.kfupmEngine.getStationArrivals(stId, 1);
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
        ctx.toast(ar ? 'تم فتح دعوة نموذجية لدفعة 57' : 'Sample Batch 57 invitation opened');
      });
      return;
    }

    // ==================== SUB-VIEW SHELL (ZERO SIMPLE MODE BUTTONS!) ====================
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

    const body = host.querySelector('#vg-panel-body');
    if (activePanel === 'invitation') renderInvitationPanel(body, ctx, grad, col);
    else if (activePanel === 'parking') renderParkingPanel(body, ctx);
    else if (activePanel === 'bus') renderBusPanel(body, ctx);
    else if (activePanel === 'entrance') renderEntrancePanel(body, ctx);
    else if (activePanel === 'seating') renderSeatingPanel(body, ctx);
    else if (activePanel === 'meeting') renderMeetingPanel(body, ctx, grad);
    else if (activePanel === 'accessibility') renderAccessibilityPanel(body, ctx);
  }

  // ==================== 1. INVITATION ====================
  function renderInvitationPanel(body, ctx, grad, col) {
    const ar = ctx.isAr();
    const slotNum = Math.min(2, Math.max(1, ctx.state.guestSlotNum || 1));
    const displayGrad = grad || ctx.GRADUATES[0];
    const isPersonal = !!grad;
    const invNum = `KFUPM-57-${displayGrad.id.slice(-4)}-G${slotNum}`;
    const invUrl = ctx.buildInviteUrl(displayGrad.id, slotNum);

    body.innerHTML = `
      <div class="vg-card vg-ticket-shell">
        <div class="vg-panel-head" style="margin-bottom:14px;">
          <h2 style="margin:0;">${ar ? 'دعوتي الرقمية' : 'My Digital Invitation'}</h2>
          ${voiceToolbarHtml('invitation', ar)}
        </div>
        <div class="vg-ticket" style="--vg-col:${col.color};">
          <div class="vg-ticket-top">
            <div class="vg-ticket-brand">
              <img src="${ctx.LOGO_URI}" alt="KFUPath" width="112" height="30" style="height:28px;width:auto;">
              <span class="vg-ticket-uni">${ar ? 'جامعة الملك فهد للبترول والمعادن' : 'KFUPM'}</span>
            </div>
            <span class="vg-badge-lime">${isPersonal ? (ar ? `ضيف #${slotNum} من 2` : `Guest #${slotNum} of 2`) : (ar ? 'بطاقة نموذجية' : 'Prototype Sample')}</span>
          </div>
          <div class="vg-ticket-main">
            <div class="vg-ticket-info">
              <span class="vg-muted-lbl">${ar ? 'حفل التخرج — دفعة 57' : 'Graduation Ceremony — Batch 57'}</span>
              <h3 class="vg-ticket-grad">${esc(ar ? displayGrad.name_ar : displayGrad.name_en)}</h3>
              <p class="vg-ticket-college" style="color:${col.color};">${esc(ar ? displayGrad.college_ar : displayGrad.college_en)} (${displayGrad.college_code})</p>
              <div class="vg-ticket-meta-grid">
                <div><span>${ar ? 'التاريخ' : 'Date'}</span><strong>${ar ? '15 أبريل 2027' : 'Apr 15, 2027'}</strong></div>
                <div><span>${ar ? 'الوقت' : 'Time'}</span><strong>${ar ? '8:00 مساءً' : '8:00 PM'}</strong></div>
                <div><span>${ar ? 'رقم الدعوة' : 'Pass No.'}</span><strong>${esc(invNum)}</strong></div>
                <div><span>${ar ? 'الجلوس' : 'Seating'}</span><strong>${ar ? 'حسب الأسبقية' : 'First-Come, First-Served'}</strong></div>
              </div>
            </div>
            <div class="vg-ticket-qr">
              <div class="vg-qr-box" id="vg-qr-box"></div>
              <span class="vg-qr-cap">${esc(invNum)}</span>
            </div>
          </div>
          <div class="vg-ticket-foot">
            <div class="vg-ticket-btns">
              <button type="button" class="btn btn-primary" id="vg-inv-dl">${ar ? 'تحميل الدعوة' : 'Download'}</button>
              <button type="button" class="btn btn-lime" id="vg-inv-wa">${ar ? 'مشاركة واتساب' : 'WhatsApp'}</button>
              ${!isPersonal ? `<button type="button" class="btn" id="vg-inv-scan">${ar ? 'مسح QR' : 'Scan QR'}</button>` : ''}
            </div>
            <p class="vg-disclaimer">${ar ? 'بطاقة نموذج أولي توضيحية (حد أقصى دعوتين لكل خريج) — لا تُغني عن تذكرة الدخول الرسمية.' : 'Prototype pass (max 2 per graduate) — distinct from official university admission credentials.'}</p>
          </div>
        </div>
      </div>
    `;

    wireVoiceToolbar(body, 'invitation', ctx);
    if (typeof ctx.renderRealQr === 'function') ctx.renderRealQr(body.querySelector('#vg-qr-box'), invUrl, 136);
    body.querySelector('#vg-inv-dl')?.addEventListener('click', () => ctx.downloadGuestInvitationPNG?.(displayGrad, slotNum, invNum));
    body.querySelector('#vg-inv-wa')?.addEventListener('click', () => {
      const msg = ar
        ? `دعوة حفل تخرج دفعة 57 — ${displayGrad.name_ar} (${invNum})\n${invUrl}`
        : `KFUPM Batch 57 Graduation Invitation — ${displayGrad.name_en} (${invNum})\n${invUrl}`;
      global.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });
    body.querySelector('#vg-inv-scan')?.addEventListener('click', () => ctx.openQrScannerModal());
  }

  // ==================== 2. GUEST PARKING — 3 INTERACTIVE EXPERIENCES (NO REDIRECT!) ====================
  function renderParkingPanel(body, ctx) {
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
        ent_ar: 'أقرب نقطة للبوابة الجنوبية 4 (مقترح/توضيحي)', ent_en: 'Closest to South Gate 4 (illustrative)',
        shuttle_ar: 'مسار ميسّر مباشر نحو البوابة الجنوبية 4', shuttle_en: 'Direct accessible path to South Gate 4',
        cap_ar: 'مسار الوصول الميسّر نحو موقف كبار السن قرب البوابة 4', cap_en: 'Accessible arrival near South Gate 4' }
    ];

    const activeLot = lots.find((l) => l.id === selectedGuestPark) || lots[0];
    const savedLot = lots.find((l) => l.id === ctx.state.savedLot);

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'مواقف الضيوف · عرض تلقائي 3D' : 'Guest Parking · Automatic 3D Guide'}</span>
            <h2>${ar ? 'أين أوقف سيارتي؟' : 'Where Do I Park?'}</h2>
          </div>
          ${voiceToolbarHtml('parking', ar)}
        </div>

        <div id="vg-park-3d-host"></div>

        ${savedLot ? `
          <div class="vg-return-banner" id="vg-saved-confirm">
            <div>
              <strong>${ar ? 'تم حفظ موقع سيارتك (ReturnPath):' : 'Saved Car Location (ReturnPath):'}</strong>
              <span>${esc(ar ? savedLot.title_ar : savedLot.title_en)} — ${esc(ar ? savedLot.shuttle_ar : savedLot.shuttle_en)}</span>
            </div>
            <button type="button" class="btn btn-sm btn-lime" id="vg-next-to-bus">${ar ? 'الخطوة التالية: أين الحافلة؟' : 'Next: Where Is My Bus?'}</button>
          </div>
        ` : ''}

        <div class="vg-lots-grid">
          ${lots.map((l) => {
            const isSelected = selectedGuestPark === l.id;
            const isSaved = ctx.state.savedLot === l.id;
            return `
              <div class="vg-lot-card ${isSelected ? 'is-selected' : ''} ${isSaved ? 'is-saved' : ''}" data-vg-pick-lot="${l.id}">
                <div class="vg-lot-top">
                  <strong>${esc(ar ? l.title_ar : l.title_en)}</strong>
                  <span class="vg-pct-chip" style="border-color:${l.color};">${l.avail}% ${ar ? 'محاكاة' : 'sim'}</span>
                </div>
                <div class="vg-lot-bar"><div style="width:${l.avail}%;background:${l.color};"></div></div>
                <p class="vg-lot-meta">${esc(ar ? l.ent_ar : l.ent_en)}</p>
                <p class="vg-lot-meta"><strong>${esc(ar ? l.shuttle_ar : l.shuttle_en)}</strong></p>
                <div class="vg-lot-btns">
                  <button type="button" class="btn btn-sm ${isSaved ? 'btn-primary' : 'btn-lime'}" data-vg-save-lot="${l.id}">
                    ${isSaved ? (ar ? 'تم الحفظ' : 'Saved') : (ar ? 'حفظ موقع سيارتي' : 'Save My Parking')}
                  </button>
                  <button type="button" class="btn btn-sm" data-vg-focus-lot="${l.id}">${ar ? 'عرض على الخريطة' : 'Show on Map'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <p class="vg-disclaimer" style="margin-top:12px;">${ar ? 'توضيح: نسب الإشغال محاكاة توضيحية ولا يتم تخصيص رقم موقف فردي للسيارة.' : 'Note: Availability is simulated; no individual parking space numbers are assigned.'}</p>
      </div>
    `;

    wireVoiceToolbar(body, 'parking', ctx);
    // Automatically start 3D demonstration for the selected parking facility!
    mountAutoGuest3D(body.querySelector('#vg-park-3d-host'), activeLot.simType, ar ? activeLot.cap_ar : activeLot.cap_en, ctx);

    // Show on Map stays ON THIS PAGE and updates the embedded 3D viewer! (Req #8)
    body.querySelectorAll('[data-vg-focus-lot]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedGuestPark = b.dataset.vgFocusLot;
        renderParkingPanel(body, ctx);
      });
    });
    // Save My Parking stays ON THIS PAGE and updates ReturnPath! (Req #8)
    body.querySelectorAll('[data-vg-save-lot]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const lid = b.dataset.vgSaveLot;
        ctx.state.savedLot = lid;
        selectedGuestPark = lid;
        ctx.saveState();
        ctx.toast(ar ? 'تم حفظ موقع سيارتك في ReturnPath' : 'Parking location saved to ReturnPath');
        renderParkingPanel(body, ctx);
      });
    });
    body.querySelector('#vg-next-to-bus')?.addEventListener('click', () => {
      activePanel = 'bus';
      render(body.closest('#guest-host'), ctx);
    });
  }

  // ==================== 3. GUEST SHUTTLE — VISUAL + AUTO 3D + FIXED 54-BUS COUNTDOWNS ====================
  function renderBusPanel(body, ctx) {
    const ar = ctx.isAr();
    const stationId = ctx.state.savedLot === 'lot-consulate' ? 'bus-stop-p2' : 'bus-stop-p4f';

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'أسطول 54 حافلة ترددية · محاكاة مباشرة' : '54-Bus Shared Fleet · Live Simulation'}</span>
            <h2>${ar ? 'أين الحافلة؟' : 'Where Is My Bus?'}</h2>
          </div>
          ${voiceToolbarHtml('bus', ar)}
        </div>

        <div id="vg-bus-live-box"></div>
        <div id="vg-bus-3d-host"></div>

        <div class="vg-walk-steps">
          <div class="vg-walk-step"><strong>1</strong><span>${ar ? 'توجه إلى محطة الانتظار المكيفة' : 'Walk to the glass shuttle shelter'}</span></div>
          <div class="vg-walk-step"><strong>2</strong><span>${ar ? 'اصعد الحافلة نحو الاستاد' : 'Board the Stadium shuttle'}</span></div>
          <div class="vg-walk-step"><strong>3</strong><span>${ar ? 'انزل عند محطة الاستاد الشرقية' : 'Exit at Stadium East Hub'}</span></div>
        </div>
      </div>
    `;

    wireVoiceToolbar(body, 'bus', ctx);
    // Automatically show shuttle boarding & journey in embedded 3D viewer!
    mountAutoGuest3D(
      body.querySelector('#vg-bus-3d-host'),
      'shuttle-ride',
      ar ? 'مسار الحافلة الترددية من المحطة حتى نقطة نزول الاستاد' : 'Shuttle ride from shelter to Stadium East Drop-Off',
      ctx
    );

    const updateLive = () => {
      const box = body.querySelector('#vg-bus-live-box');
      if (!box || !global.kfupmEngine) return;
      const data = global.kfupmEngine.getStationArrivals(stationId, 3);
      const next = data.arrivals[0];
      box.innerHTML = `
        <div class="vg-bus-hero-card">
          <div class="vg-bus-hero-top">
            <div>
              <span class="vg-muted-lbl">${ar ? 'الخطوة التالية · محطة الركوب' : 'Next Step · Pickup Station'}</span>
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
  }

  // ==================== 4. GUEST ENTRANCES — FIRST-PERSON POV WALKTHROUGH (GATES 1, 2, 4) ====================
  function renderEntrancePanel(body, ctx) {
    const ar = ctx.isAr();
    const gates = [
      { id: 'gate-1', simType: 'guest-gate-1-fpv', num: '1', color: '#A3F038',
        title_ar: 'البوابة الغربية 1', title_en: 'West Gate 1',
        who_ar: 'بوابة الضيوف (فئة 1 — حسب الدليل)', who_en: 'Guest Gate (Cat 1 — per guide)' },
      { id: 'gate-2', simType: 'guest-gate-2-fpv', num: '2', color: '#38BDF8',
        title_ar: 'البوابة الشمالية 2', title_en: 'North Gate 2',
        who_ar: 'بوابة الضيوف (فئة 2 — حسب الدليل)', who_en: 'Guest Gate (Cat 2 — per guide)' },
      { id: 'gate-4', simType: 'guest-gate-4-fpv', num: '4', color: '#4ADE80',
        title_ar: 'البوابة الجنوبية 4', title_en: 'South Gate 4',
        who_ar: 'كبار السن وسهولة الوصول', who_en: 'Elderly & Accessible Entry' }
    ];
    const activeGate = gates.find((g) => g.id === selectedGuestGate) || gates[0];

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'جولة دخول بالمنظور الأول (POV)' : 'First-Person Walkthrough (POV)'}</span>
            <h2>${ar ? 'من أين أدخل؟' : 'Which Entrance?'}</h2>
          </div>
          ${voiceToolbarHtml('entrance', ar)}
        </div>

        <div class="vg-gates-grid" style="margin-bottom:16px;">
          ${gates.map((g) => `
            <button type="button" class="vg-gate-card ${selectedGuestGate === g.id ? 'active' : ''}" data-vg-gate="${g.id}">
              <div class="vg-gate-num" style="border-color:${g.color};color:${g.color};">${g.num}</div>
              <div>
                <strong>${esc(ar ? g.title_ar : g.title_en)}</strong>
                <span class="vg-gate-who">${esc(ar ? g.who_ar : g.who_en)}</span>
              </div>
            </button>
          `).join('')}
        </div>

        <div id="vg-gate-3d-host"></div>

        <p class="vg-disclaimer" style="margin-top:12px;">
          ${ar
            ? 'البوابة الشرقية 3 مخصصة للخريجين فقط. تصنيف البوابات في النموذج توضيحي ويخضع للتأكيد الرسمي يوم الحفل.'
            : 'East Gate 3 is for graduates only. Modeled gate categories are illustrative and subject to official ceremony-day confirmation.'}
        </p>
      </div>
    `;

    wireVoiceToolbar(body, 'entrance', ctx);
    // Automatically run First-Person POV walkthrough physically passing through the selected open Blender gate!
    mountAutoGuest3D(
      body.querySelector('#vg-gate-3d-host'),
      activeGate.simType,
      ar ? `منظور المشي الشخصي عبر ${activeGate.title_ar} إلى داخل الاستاد` : `First-person entry through ${activeGate.title_en} into the stadium`,
      ctx
    );

    body.querySelectorAll('[data-vg-gate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedGuestGate = btn.dataset.vgGate;
        renderEntrancePanel(body, ctx);
      });
    });
  }

  // ==================== 5. REDESIGNED WHERE DO I SIT? (ZERO GRADUATES-ONLY CARD!) ====================
  function renderSeatingPanel(body, ctx) {
    const ar = ctx.isAr();
    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'مدرجات الضيوف · جلوس حر' : 'Guest Spectator Stands · Free Seating'}</span>
            <h2>${ar ? 'أين أجلس؟' : 'Where Do I Sit?'}</h2>
            <p class="vg-seat-headline">${ar ? 'الجلوس متاح في مدرجات الضيوف حسب الأسبقية.' : 'Guest seating is available on a first-come, first-served basis.'}</p>
          </div>
          ${voiceToolbarHtml('seating', ar)}
        </div>

        <div id="vg-seat-3d-host"></div>

        <!-- Compact Illustrated Guest Seating Diagram (No Graduates-Only text wall!) -->
        <div class="vg-seat-diagram-card">
          <svg width="560" height="160" viewBox="0 0 560 160" class="vg-seat-svg" role="img" aria-label="${ar ? 'مخطط مدرجات الضيوف' : 'Guest spectator seating diagram'}">
            <rect x="6" y="6" width="548" height="148" rx="74" fill="#062213" stroke="rgba(163,240,56,0.35)" stroke-width="2"/>
            <!-- Highlighted North & South Guest Spectator Stands -->
            <path d="M120 18 H440 A50 50 0 0 1 488 52 H72 A50 50 0 0 1 120 18 Z" fill="rgba(163,240,56,0.28)" stroke="#A3F038" stroke-width="2.5"/>
            <text x="280" y="40" text-anchor="middle" fill="#E8FFBE" font-size="13" font-weight="800">${ar ? 'مدرج الضيوف الشمالي (جلوس حر)' : 'North Guest Stand (Free Seating)'}</text>
            <path d="M72 108 H488 A50 50 0 0 1 440 142 H120 A50 50 0 0 1 72 108 Z" fill="rgba(163,240,56,0.28)" stroke="#A3F038" stroke-width="2.5"/>
            <text x="280" y="130" text-anchor="middle" fill="#E8FFBE" font-size="13" font-weight="800">${ar ? 'مدرج الضيوف الجنوبي والميسّر (جلوس حر)' : 'South & Accessible Guest Stand (Free Seating)'}</text>
            <!-- Stage indicator on West -->
            <rect x="40" y="60" width="54" height="40" rx="8" fill="#0b3d23" stroke="#A3F038" stroke-width="2"/>
            <text x="67" y="84" text-anchor="middle" fill="#A3F038" font-size="11" font-weight="800">${ar ? 'المنصة' : 'Stage'}</text>
            <!-- Dimmed field -->
            <rect x="114" y="60" width="356" height="40" rx="10" fill="rgba(255,255,255,0.05)"/>
          </svg>
        </div>
      </div>
    `;

    wireVoiceToolbar(body, 'seating', ctx);
    // Automatically run Cinematic Guest Seating: Overview -> Highlight Stands -> First-Person Spectator View Facing Stage!
    mountAutoGuest3D(
      body.querySelector('#vg-seat-3d-host'),
      'guest-seating-cinematic',
      ar ? 'نظرة على مدرجات الضيوف المضيئة ثم منظور الجلوس أمام منصة التخرج' : 'Guest spectator stands overview transitioning to first-person stage view',
      ctx
    );
  }

  // ==================== 6. POST-CEREMONY MEETING & RADAR ====================
  function renderMeetingPanel(body, ctx, grad) {
    const ar = ctx.isAr();
    const points = [
      { id: 'water-tower', ar: 'ساحة برج الجامعة الأيقوني', en: 'KFUPM Water Tower Plaza', walk_ar: '5–7 دقائق مشياً', walk_en: '5–7 min walk' },
      { id: 'bus-stop-stadium', ar: 'ساحة اللقاء شرق الاستاد', en: 'Main Meeting Plaza (East)', walk_ar: '2–3 دقائق مشياً', walk_en: '2–3 min walk' }
    ];

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'رادار اللقاء الإرشادي (محاكاة)' : 'Meeting Guidance Radar (Simulated)'}</span>
            <h2>${ar ? 'أين أقابل خريجي؟' : 'Where Do We Meet?'}</h2>
          </div>
          ${voiceToolbarHtml('meeting', ar)}
        </div>

        <div class="vg-meet-grid">
          <div class="vg-radar-box">
            <svg width="280" height="280" viewBox="0 0 280 280" class="vg-radar-svg" role="img" aria-label="${ar ? 'رادار نقطة اللقاء' : 'Simulated meeting radar'}">
              <circle cx="140" cy="140" r="120" fill="#04150c" stroke="rgba(163,240,56,0.28)" stroke-width="1.5"/>
              <circle cx="140" cy="140" r="82" fill="none" stroke="rgba(163,240,56,0.22)" stroke-dasharray="4 4"/>
              <circle cx="140" cy="140" r="44" fill="none" stroke="rgba(163,240,56,0.25)"/>
              <circle cx="140" cy="140" r="10" fill="#A3F038"/>
              <text x="140" y="164" text-anchor="middle" fill="#E8FFBE" font-size="11" font-weight="700">${ar ? 'نقطة اللقاء' : 'Meeting Point'}</text>
              <circle cx="88" cy="86" r="8" fill="#38BDF8" stroke="#fff" stroke-width="2"/>
              <text x="88" y="72" text-anchor="middle" fill="#BAE6FD" font-size="11" font-weight="700">${grad ? esc(ar ? grad.name_ar.split(' ')[0] : grad.name_en.split(' ')[0]) : (ar ? 'الخريج' : 'Graduate')}</text>
              <circle cx="204" cy="98" r="8" fill="#FBBF24" stroke="#fff" stroke-width="2"/>
              <text x="204" y="84" text-anchor="middle" fill="#FEF3C7" font-size="11" font-weight="700">${ar ? 'ضيف 1' : 'Guest 1'}</text>
              <circle cx="192" cy="196" r="8" fill="#C084FC" stroke="#fff" stroke-width="2"/>
              <text x="192" y="216" text-anchor="middle" fill="#F3E8FF" font-size="11" font-weight="700">${ar ? 'ضيف 2' : 'Guest 2'}</text>
            </svg>
            <span class="vg-sim-pill">${ar ? 'محاكاة إرشادية — بدون تتبع GPS حي بين الأجهزة' : 'Simulated guidance — no live cross-device GPS'}</span>
          </div>

          <div class="vg-meet-controls">
            <div class="vg-pt-list">
              ${points.map((p) => `
                <button type="button" class="vg-pt-btn ${selectedMeetingId === p.id ? 'active' : ''}" data-vg-pt="${p.id}">
                  <strong>${esc(ar ? p.ar : p.en)}</strong>
                  <span>${esc(ar ? p.walk_ar : p.walk_en)}</span>
                </button>
              `).join('')}
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
              <button type="button" class="btn btn-primary" id="vg-meet-car">${ar ? 'العودة إلى سيارتي' : 'Return to Parking'}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    wireVoiceToolbar(body, 'meeting', ctx);
    body.querySelectorAll('[data-vg-pt]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedMeetingId = b.dataset.vgPt;
        renderMeetingPanel(body, ctx, grad);
      });
    });
    body.querySelector('#vg-meet-car')?.addEventListener('click', () => {
      activePanel = 'parking';
      render(body.closest('#guest-host'), ctx);
    });
  }

  // ==================== 7. ACCESSIBILITY & ELDERLY SUPPORT (NO SIMPLE MODE!) ====================
  function renderAccessibilityPanel(body, ctx) {
    const ar = ctx.isAr();
    const services = [
      { status: 'confirmed', title_ar: 'البوابة الجنوبية 4 (دخول ميسّر)', title_en: 'South Gate 4 (Accessible Entrance)',
        desc_ar: 'مدخل ممهد لكبار السن ومستخدمي الكراسي المتحركة.', desc_en: 'Step-free entrance for elderly & wheelchair users.' },
      { status: 'confirmed', title_ar: 'موقف ونقطة نزول P-ACC', title_en: 'Lot P-ACC Drop-Off',
        desc_ar: 'أقرب نقطة نزول مباشرة إلى البوابة الجنوبية 4.', desc_en: 'Closest drop-off directly beside South Gate 4.' },
      { status: 'confirmed', title_ar: 'عربات نقل مساندة (مسار R5)', title_en: 'Accessible Carts (Route R5)',
        desc_ar: 'نقل ميسّر نحو البوابة والمدرج الجنوبي.', desc_en: 'Mobility transfer carts toward Gate 4 & South Stand.' },
      { status: 'tbc', title_ar: 'دورات المياه القريبة', title_en: 'Nearby Accessible Restrooms',
        desc_ar: 'المواقع التفصيلية قيد التأكيد الرسمي؛ استعن بالمنظمين الميدانيين.', desc_en: 'Exact coordinates require official confirmation; ask on-site guides.' }
    ];

    body.innerHTML = `
      <div class="vg-card">
        <div class="vg-panel-head">
          <div>
            <span class="vg-badge-lime">${ar ? 'سهولة الوصول ودعم كبار السن' : 'Accessibility & Elderly Support'}</span>
            <h2>${ar ? 'خدمات ميسّرة لراحتك' : 'Accessible Services'}</h2>
          </div>
          ${voiceToolbarHtml('accessibility', ar)}
        </div>
        <div class="vg-a11y-list">
          ${services.map((s) => `
            <div class="vg-a11y-item">
              <span class="vg-status-dot ${s.status}"></span>
              <div>
                <strong>${esc(ar ? s.title_ar : s.title_en)}</strong>
                <span class="vg-status-tag ${s.status}">${s.status === 'confirmed' ? (ar ? 'مؤكد' : 'Confirmed') : (ar ? 'قيد التأكيد' : 'To Be Confirmed')}</span>
                <p>${esc(ar ? s.desc_ar : s.desc_en)}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    wireVoiceToolbar(body, 'accessibility', ctx);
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
      stopVoice();
    },
    clearGuestTimers() {
      clearGuestTimers();
      stopVoice();
    }
  };
})(window);

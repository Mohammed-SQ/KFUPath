/* KFUPath V11 — Premium Landing Page Controller (Safari & iPad Optimized)
 * - Lazy-loads Three.js r128 + GLTFLoader ONLY on demand (never blocks initial landing paint)
 * - Reuses single shared KFUPMCampus3D / GLB model without duplicate loops
 * - Pauses off-screen animations via IntersectionObserver
 * - Full bilingual AR (RTL) & EN (LTR) sync
 */
(function (global) {
  'use strict';

  // On-demand Three.js + GLTFLoader loader (zero render-blocking scripts on landing load)
  let threePromise = null;
  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing && existing.dataset.loaded === '1') { resolve(); return; }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => { s.dataset.loaded = '1'; resolve(); };
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }

  global.ensureThreeLoaded = function ensureThreeLoaded() {
    if (typeof global.THREE !== 'undefined' && global.THREE.GLTFLoader) {
      return Promise.resolve(global.THREE);
    }
    if (!threePromise) {
      threePromise = loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')
        .then(() => loadScriptOnce('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'))
        .then(() => global.THREE)
        .catch((err) => {
          threePromise = null;
          throw err;
        });
    }
    return threePromise;
  };

  const V11_COPY = {
    ar: {
      hero_pill: 'دفعة 57 | جامعة الملك فهد للبترول والمعادن',
      hero_h1_pre: 'دليلك الشامل ',
      hero_h1_hi: 'لتخرجك',
      hero_h1_post: '',
      hero_sub: 'من استلام زي التخرج إلى الوصول إلى الاستاد وعيش لحظة التخرج، كل ما تحتاجه في منصة تفاعلية واحدة.',
      hero_btn_start: 'ابدأ رحلة التخرج',
      hero_btn_discover: 'اكتشف التجربة',

      stat1_lbl: 'محطة تفاعلية في رحلة التخرج',
      stat2_lbl: 'تجربة تفاعلية للحرم الجامعي',
      stat3_lbl: 'حافلة في المحاكاة',
      stat4_lbl: 'دعوتان رقميتان لكل خريج',

      campus_pill: 'محاكاة تفاعلية للحفل',
      campus_h2: 'استكشف الحرم الجامعي بتقنية 3D',
      campus_desc: 'تعرّف على طريقك، ومواقف السيارات، ومحطات الحافلات، وموقع جلوسك قبل يوم الحفل.',
      campus_btn_sim: 'شاهد المحاكاة',
      campus_btn_map: 'استكشف الخريطة',
      campus_sim_badge: 'محاكاة عامة للحرم الجامعي 3D — بدون تسجيل دخول',
      campus_sim_loading: 'جاري تحميل مجسم الحرم الجامعي 3D...',
      campus_sim_pause: 'إيقاف مؤقت',
      campus_sim_play: 'تشغيل',
      campus_sim_replay: 'إعادة الجولة',
      campus_sim_close: 'العودة للمعاينة',

      tl_h2: 'رحلة التخرج في 11 محطة تفاعلية',
      tl_p1_t: 'الاستعداد للتخرج',
      tl_p1_d: 'حالة التخرج، موعد الزي، استلام الزي، والدعوات الرقمية',
      tl_p2_t: 'التوجه إلى الحفل',
      tl_p2_d: 'البروفة، المواقف، الحافلات الترددية، والطريق إلى البوابة',
      tl_p3_t: 'لحظة التخرج',
      tl_p3_d: 'الجلوس، المسيرة والاصطفاف، وما بعد الحفل',

      feat_h2_pre: 'أبرز المميزات الذكية في ',
      feat_h2_brand: 'KFUPath',
      f1_t: 'ShuttleSync',
      f1_d: 'الحافلات الترددية — تعرّف على المحطات ومواعيد الوصول في المحاكاة.',
      f2_t: 'Find My Seat',
      f2_d: 'مقعدك بانتظارك — تعرّف على منطقة جلوسك داخل الاستاد.',
      f3_t: 'Guest Radar',
      f3_d: 'لحظة اللقاء — خطط للقاء ضيوفك بعد الحفل (محاكاة تفاعلية).',
      f4_t: 'SmartPark',
      f4_d: 'موقفك بكل سهولة — تعرّف على المواقف واحفظ موقع سيارتك.',
      f5_t: 'Smart Invitations',
      f5_d: 'شارك لحظتك — دعوتان رقميتان بتجربة مخصصة لكل ضيف.',
      f6_t: 'My Moment',
      f6_d: 'ذكرى تبقى معك — فيديو وبطاقة تخرج بتصميم شخصي.',

      roles_h2: 'لكل شخص رحلته الخاصة',
      r_grad_t: 'رحلة الخريج',
      r_grad_d: '11 محطة تفاعلية ترافقك حتى لحظة تخرجك.',
      r_grad_btn: 'ابدأ كخريج',
      r_guest_t: 'رحلة الضيف',
      r_guest_d: 'دليل مبسط من وصولك إلى الجامعة حتى لقاء خريجك بعد الحفل.',
      r_guest_btn: 'ابدأ كضيف',

      end_h2: 'لحظة التخرج، بتجربة استثنائية',
      end_sub: 'دعنا نهتم بتفاصيل رحلتك، لتستمتع أنت بيوم تخرجك.',
      end_btn: 'ابدأ رحلة التخرج الآن',

      ft_desc: 'منصة تفاعلية لرحلة التخرج',
      ft_meta: 'GradXThon • دفعة 57',
      ft_col_links: 'روابط سريعة',
      ft_lnk_grad: 'رحلة الخريج',
      ft_lnk_guest: 'رحلة الضيف',
      ft_lnk_map: 'الخريطة التفاعلية',
      ft_col_about: 'عن KFUPath',
      ft_lnk_acc: 'إمكانية الوصول',
      ft_lnk_help: 'المساعدة والدعم',
      ft_lnk_team: 'فريق المشروع — GradXThon (دفعة 57)',
      ft_note: 'نموذج تفاعلي تجريبي لدفعة 57 في جامعة الملك فهد للبترول والمعادن — بيانات الحافلات والمواقف والرادار لأغراض المحاكاة.'
    },
    en: {
      hero_pill: 'Class of 57 | King Fahd University of Petroleum & Minerals',
      hero_h1_pre: 'Your Complete ',
      hero_h1_hi: 'Graduation',
      hero_h1_post: ' Guide',
      hero_sub: 'From collecting your graduation attire to finding your seat and experiencing your graduation moment, everything you need in one interactive platform.',
      hero_btn_start: 'Start Your Graduation Journey',
      hero_btn_discover: 'Discover the Experience',

      stat1_lbl: 'Interactive Graduation Stations',
      stat2_lbl: 'Interactive 3D Campus',
      stat3_lbl: 'Simulated Shuttle Buses',
      stat4_lbl: 'Two Digital Guest Invitations',

      campus_pill: 'Interactive Ceremony Simulation',
      campus_h2: 'Explore Your Campus in 3D',
      campus_desc: 'Discover your route, parking, shuttle stations, and seating area before graduation day.',
      campus_btn_sim: 'Watch the Simulation',
      campus_btn_map: 'Explore the Campus',
      campus_sim_badge: 'Public 3D Campus Flyover — No Login Required',
      campus_sim_loading: 'Loading 3D Campus Model...',
      campus_sim_pause: 'Pause',
      campus_sim_play: 'Play',
      campus_sim_replay: 'Replay Tour',
      campus_sim_close: 'Back to Preview',

      tl_h2: 'Your Graduation Journey in 11 Interactive Stations',
      tl_p1_t: 'Preparation',
      tl_p1_d: 'Graduation status, gown appointment, collection & digital invitations',
      tl_p2_t: 'Getting to the Ceremony',
      tl_p2_d: 'Rehearsal, parking, shuttle buses & route to the stadium gate',
      tl_p3_t: 'Your Graduation Moment',
      tl_p3_d: 'Seating, procession & lineup, and after the ceremony',

      feat_h2_pre: 'Discover ',
      feat_h2_brand: 'KFUPath’s Smart Features',
      f1_t: 'ShuttleSync',
      f1_d: 'Explore shuttle stations and simulated bus arrival times.',
      f2_t: 'Find My Seat',
      f2_d: 'Preview your assigned college seating area inside the stadium.',
      f3_t: 'Guest Radar',
      f3_d: 'Plan your post-ceremony reunion with guests (simulated tracking).',
      f4_t: 'SmartPark',
      f4_d: 'Explore campus parking lots and save your parked location.',
      f5_t: 'Smart Invitations',
      f5_d: 'Two personalized digital invitations for your guests.',
      f6_t: 'My Moment',
      f6_d: 'Personalized graduation video and keepsake celebration card.',

      roles_h2: 'Two Experiences, One Graduation',
      r_grad_t: 'Graduate Journey',
      r_grad_d: '11 interactive stations guiding you toward your graduation moment.',
      r_grad_btn: 'Start as a Graduate',
      r_guest_t: 'Guest Journey',
      r_guest_d: 'A simple guide from your arrival at the university to meeting your graduate after the ceremony.',
      r_guest_btn: 'Start as a Guest',

      end_h2: 'An Extraordinary Graduation Experience',
      end_sub: 'Let us guide you through every detail, so you can enjoy your graduation moment.',
      end_btn: 'Start Your Graduation Journey',

      ft_desc: 'An Interactive Graduation Journey',
      ft_meta: 'GradXThon • Batch 57',
      ft_col_links: 'Quick Links',
      ft_lnk_grad: 'Graduate Journey',
      ft_lnk_guest: 'Guest Journey',
      ft_lnk_map: 'Interactive Campus Map',
      ft_col_about: 'About KFUPath',
      ft_lnk_acc: 'Accessibility',
      ft_lnk_help: 'Help & Support',
      ft_lnk_team: 'Project Team — GradXThon (Batch 57)',
      ft_note: 'Interactive Batch 57 prototype for KFUPM — shuttle, parking, and radar displays are simulated for demonstration.'
    }
  };

  const FLYOVER_STOPS = [
    { ar: 'برج جامعة الملك فهد الأيقوني', en: 'KFUPM Iconic Water Tower', cam: [-115, 52, 42], target: [-87, 18, -87] },
    { ar: 'بوابات الجامعة الرئيسية', en: 'KFUPM University Entrance Gates', cam: [110, 32, 68], target: [60, 6, 40] },
    { ar: 'مبنى المواقف متعدد الأدوار (4 طوابق)', en: '4-Floor Parking Building (P59)', cam: [-38, 28, 92], target: [-78, 8, 56] },
    { ar: 'المواقف الخارجية ومحطات الحافلات', en: 'Outdoor Parking & Glass Bus Shelters', cam: [55, 26, 78], target: [18, 4, 38] },
    { ar: 'التضاريس الجبلية والطرق المحيطة', en: 'Dhahran Mountain Terrain & Campus Roads', cam: [122, 54, -45], target: [45, 8, -35] },
    { ar: 'الإستاد الرياضي وبوابات الدخول المفتوحة', en: 'Graduation Stadium & Open Gates', cam: [68, 38, 42], target: [0, 6, -14] },
    { ar: 'قطاعات جلوس الكليات ومنصة KFUPath', en: 'College Seating Blocks & KFUPath Stage', cam: [32, 24, 16], target: [-18, 5, -14] }
  ];

  let landing3DEngine = null;
  let landing3DPlaying = false;
  let landing3DRaf = null;
  let landing3DTime = 0;
  let statsAnimated = false;
  let initialized = false;
  let ctxRef = null;

  function currentLang() {
    return (ctxRef && typeof ctxRef.isAr === 'function' && ctxRef.isAr()) ? 'ar' : 'en';
  }

  function applyLandingCopy() {
    const lang = currentLang();
    const dict = V11_COPY[lang] || V11_COPY.ar;
    document.querySelectorAll('[data-v11]').forEach((el) => {
      const key = el.getAttribute('data-v11');
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });
    const pauseBtn = document.getElementById('v11-sim-toggle');
    if (pauseBtn) {
      pauseBtn.textContent = landing3DPlaying ? dict.campus_sim_pause : dict.campus_sim_play;
    }
  }

  function animateCounters() {
    if (statsAnimated) return;
    statsAnimated = true;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('.v11-stat-num[data-count]').forEach((el) => {
      const target = Number(el.getAttribute('data-count'));
      if (!Number.isFinite(target)) return;
      if (reduced) { el.textContent = String(target); return; }
      const dur = 850;
      const start = performance.now();
      function step(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.max(1, Math.round(eased * target)));
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = String(target);
      }
      requestAnimationFrame(step);
    });
  }

  function setupScrollObservers() {
    const topbar = document.querySelector('.topbar');
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        if (topbar) topbar.classList.toggle('is-scrolled', window.scrollY > 28);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const reveals = document.querySelectorAll('.v11-reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target.id === 'v11-stats') animateCounters();
          }
          // Pause decorative timeline animations when outside viewport
          if (entry.target.id === 'v11-timeline') {
            entry.target.classList.toggle('is-in-view', entry.isIntersecting);
          }
          // Auto-start 3D campus flyover when scrolled into view; pause when outside viewport (Req #15)
          if (entry.target.id === 'v11-campus-3d') {
            const reduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
            if (entry.isIntersecting) {
              if (!landing3DEngine && !reduced && !document.getElementById('view-home')?.hidden) {
                launchPublicSimulation(false);
              } else if (landing3DEngine) {
                landing3DPlaying = !reduced;
              }
            } else if (landing3DEngine) {
              landing3DPlaying = false;
            }
          }
        });
      }, { threshold: 0.1 });
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
      animateCounters();
    }
  }

  let simStopTimer = null;
  let simStopIdx = 0;

  function destroyPublicSim() {
    landing3DPlaying = false;
    if (simStopTimer) { clearInterval(simStopTimer); simStopTimer = null; }
    if (landing3DRaf) { cancelAnimationFrame(landing3DRaf); landing3DRaf = null; }
    landing3DEngine = null;
    const liveWrap = document.getElementById('v11-sim-live');
    const previewWrap = document.getElementById('v11-sim-preview');
    if (liveWrap) liveWrap.hidden = true;
    if (previewWrap) previewWrap.hidden = false;
  }

  function applyFlyoverStop(idx, instant) {
    const stop = FLYOVER_STOPS[idx % FLYOVER_STOPS.length];
    const cap = document.getElementById('v11-sim-caption');
    if (cap) cap.textContent = currentLang() === 'ar' ? stop.ar : stop.en;
    if (global.kfupmEngine && typeof global.kfupmEngine.flyTo === 'function') {
      global.kfupmEngine.flyTo(stop.target[0], stop.target[1], stop.target[2], stop.cam[0], stop.cam[1], stop.cam[2], Boolean(instant));
    }
  }

  function stepPublicFlyover() {
    if (!landing3DEngine) return;
    if (landing3DPlaying && !document.hidden && typeof landing3DEngine.stepFrame === 'function') {
      landing3DEngine.stepFrame(0.016);
    }
    landing3DRaf = requestAnimationFrame(stepPublicFlyover);
  }

  function launchPublicSimulation(shouldScroll = true) {
    const previewWrap = document.getElementById('v11-sim-preview');
    const liveWrap = document.getElementById('v11-sim-live');
    const mount = document.getElementById('v11-sim-canvas-host');
    const cap = document.getElementById('v11-sim-caption');
    if (!liveWrap || !mount) return;

    previewWrap.hidden = true;
    liveWrap.hidden = false;
    simStopIdx = 0;
    landing3DPlaying = true;
    applyLandingCopy();
    if (cap) cap.textContent = V11_COPY[currentLang()].campus_sim_loading;

    if (shouldScroll) { const section = document.getElementById('v11-campus-3d'); if (section) section.scrollIntoView({ behavior: 'smooth', block: 'center' }); }

    global.ensureThreeLoaded()
      .then(() => {
        if (liveWrap.hidden) return;
        if (global.kfupmEngine && typeof global.THREE !== 'undefined') {
          global.kfupmEngine.setLangProvider(() => currentLang());
          const ok = global.kfupmEngine.mountTo(mount, { showLabels: false, interactive: false });
          if (!ok) throw new Error('WebGL unavailable');
          landing3DEngine = global.kfupmEngine;
          applyFlyoverStop(0, true);
          if (simStopTimer) clearInterval(simStopTimer);
          simStopTimer = setInterval(() => {
            if (!landing3DPlaying || document.hidden) return;
            simStopIdx = (simStopIdx + 1) % FLYOVER_STOPS.length;
            applyFlyoverStop(simStopIdx, false);
          }, 3600);
          if (landing3DRaf) cancelAnimationFrame(landing3DRaf);
          landing3DRaf = requestAnimationFrame(stepPublicFlyover);
        }
      })
      .catch(() => {
        if (cap) {
          cap.textContent = currentLang() === 'ar'
            ? 'جولة الحرم الجامعي 3D جاهزة — افتح الخريطة التفاعلية للاستكشاف الكامل.'
            : '3D Campus preview active — open Interactive Map for full exploration.';
        }
      });
  }

  function handleFeatureAction(feat) {
    if (!ctxRef) return;
    const ar = currentLang() === 'ar';
    const toastFn = typeof global.showToast === 'function' ? global.showToast : function () {};

    switch (feat) {
      case 'shuttlesync':
        toastFn(ar ? 'عرض محاكاة الحافلات الترددية (54 حافلة تجريبية) على الخريطة.' : 'Opening ShuttleSync simulated 54-bus network on the campus map.');
        ctxRef.go('map', { focus: 'drop-1' });
        break;
      case 'find-seat':
        if (ctxRef.isGraduateSignedIn()) {
          ctxRef.go('graduate', { station: 9 });
        } else {
          toastFn(ar ? 'معاينة الاستاد 3D — سجّل دخولك كخريج لتحديد مقعدك الشخصي.' : 'Previewing 3D Stadium — sign in as a graduate to locate your personal seat.');
          ctxRef.go('map', { focus: 'stadium-b36' });
        }
        break;
      case 'guest-radar':
        toastFn(ar ? 'نقطة اللقاء المقترحة (محاكاة رادار الضيوف — بدون تتبع مباشر).' : 'Reunion plaza preview (Guest Radar is simulated — no live GPS backend).');
        ctxRef.go('map', { focus: 'water-tower' });
        break;
      case 'smartpark':
        toastFn(ar ? 'استعراض مواقف الحرم الجامعي ومبنى المواقف 59.' : 'Exploring SmartPark campus lots and 4-floor Parking Building 59.');
        ctxRef.go('map', { focus: 'lot-59' });
        break;
      case 'smart-invites':
        if (ctxRef.isGraduateSignedIn()) {
          ctxRef.go('graduate', { station: 4 });
        } else {
          toastFn(ar ? 'الدعوات الرقمية المخصصة (لضيفين كحد أقصى) تتطلب تسجيل دخول الخريج.' : 'Personalized digital invitations (up to 2 guests) require graduate sign-in.');
          ctxRef.openCasLogin();
        }
        break;
      case 'my-moment':
        if (ctxRef.isGraduateSignedIn()) {
          ctxRef.go('graduate', { station: 11 });
        } else {
          toastFn(ar ? 'فيديو وبطاقة التخرج الشخصية تتطلب تسجيل دخول الخريج.' : 'Your personalized graduation video and keepsake card require graduate sign-in.');
          ctxRef.openCasLogin();
        }
        break;
      default:
        ctxRef.go('map');
    }
  }

  function wireLandingEvents() {
    const bind = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    bind('hero-cta', () => {
      const target = document.getElementById('roles-anchor');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
    bind('hero-discover-btn', () => {
      const target = document.getElementById('v11-campus-3d');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });

    bind('v11-watch-sim-btn', launchPublicSimulation);
    bind('v11-preview-play-btn', launchPublicSimulation);
    bind('landing-open-map', () => {
      destroyPublicSim();
      if (ctxRef) ctxRef.go('map');
    });

    bind('v11-sim-toggle', () => {
      landing3DPlaying = !landing3DPlaying;
      applyLandingCopy();
    });
    bind('v11-sim-replay', () => {
      simStopIdx = 0;
      landing3DPlaying = true;
      applyFlyoverStop(0, false);
      applyLandingCopy();
    });
    bind('v11-sim-close', destroyPublicSim);

    document.querySelectorAll('[data-v11-feat]').forEach((card) => {
      card.addEventListener('click', () => handleFeatureAction(card.getAttribute('data-v11-feat')));
    });

    bind('landing-grad-btn', () => { if (ctxRef) ctxRef.openCasLogin(); });
    bind('landing-guest-btn', () => { if (ctxRef) ctxRef.enterGuestFlow(); });
    bind('v11-ending-cta', () => { if (ctxRef) ctxRef.openCasLogin(); });

    bind('ft-grad-link', () => { if (ctxRef) ctxRef.openCasLogin(); });
    bind('ft-guest-link', () => { if (ctxRef) ctxRef.enterGuestFlow(); });
    bind('ft-map-link', () => { if (ctxRef) ctxRef.go('map'); });
    bind('ft-acc-link', () => { if (ctxRef) ctxRef.enableAccessibilityGuest(); });
    bind('ft-help-link', () => { if (ctxRef) ctxRef.openHelp(); });
  }

  global.KFUPathLandingV11 = {
    init(ctx) {
      ctxRef = ctx;
      if (!initialized) {
        initialized = true;
        wireLandingEvents();
        setupScrollObservers();
        const kickPreload = () => {
          if (global.kfupmEngine && typeof global.kfupmEngine.preloadGLBInBackground === 'function') {
            global.kfupmEngine.preloadGLBInBackground();
          }
        };
        if (typeof global.requestIdleCallback === 'function') global.requestIdleCallback(kickPreload, { timeout: 1400 });
        else setTimeout(kickPreload, 900);
      }
      applyLandingCopy();
    },
    syncLang() {
      applyLandingCopy();
    },
    cleanupSim() {
      destroyPublicSim();
    }
  };
})(window);

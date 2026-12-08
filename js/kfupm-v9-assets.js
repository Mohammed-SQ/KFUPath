/* ==========================================================================
   KFUPath V9 — Official KFUPM College Color System, Professional SVG Icons,
   Original 2D Saudi Graduate Characters (Male & Female), Mini Visual Hints,
   2D 24-Block Stadium Preview, Downloadable Invitations, Memory Card & Video
   ========================================================================== */
(function (global) {
  'use strict';

  // 1. Centralized Official KFUPM College Color System (from official Pantone/HEX reference)
  const COLLEGE_COLORS = {
    CCM: { hex: '#97A5B9', textOn: '#041009', ar: 'كلية الحوسبة والرياضيات', en: 'Computing and Mathematics' },
    CEP: { hex: '#FC4D0F', textOn: '#FFFFFF', ar: 'كلية الهندسة والفيزياء', en: 'Engineering and Physics' },
    KBS: { hex: '#00497A', textOn: '#FFFFFF', ar: 'كلية الأعمال', en: 'Business School' },
    CDB: { hex: '#674838', textOn: '#FFFFFF', ar: 'كلية التصاميم والبيئة المبنية', en: 'Design and Built Environment' },
    CCH: { hex: '#FFB92A', textOn: '#041009', ar: 'كلية الكيمياء والمواد', en: 'Chemicals and Materials' },
    CPG: { hex: '#981B32', textOn: '#FFFFFF', ar: 'كلية هندسة البترول وعلوم الأرض', en: 'Petroleum Engineering and Geosciences' },
    GS:  { hex: '#6957B8', textOn: '#FFFFFF', ar: 'الدراسات العامة', en: 'General Studies' }
  };

  function hexToRgba(hex, alpha) {
    const h = (hex || '#A3F038').replace('#', '');
    const r = parseInt(h.slice(0, 2), 16) || 163;
    const g = parseInt(h.slice(2, 4), 16) || 240;
    const b = parseInt(h.slice(4, 6), 16) || 56;
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function getCollegeTheme(code) {
    const key = String(code || 'CCM').toUpperCase();
    const c = COLLEGE_COLORS[key] || COLLEGE_COLORS.CCM;
    return {
      code: key,
      hex: c.hex,
      soft: hexToRgba(c.hex, 0.22),
      border: hexToRgba(c.hex, 0.55),
      textOn: c.textOn,
      ar: c.ar,
      en: c.en
    };
  }

  // 2. Professional SVG Icon Set (Zero Emojis!)
  const ICONS = {
    pin: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    route: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>',
    play: '<svg class="k-ico" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg class="k-ico" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    restart: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    car: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-5H7l-2 5v5Z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
    bus: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M3 11h18"/><circle cx="7" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg>',
    gate: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16"/><path d="M9 21v-8a3 3 0 0 1 6 0v8"/></svg>',
    seat: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 19v-8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8"/><path d="M4 15h16"/><path d="M6 19h12"/></svg>',
    stage: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>',
    explore: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    expand: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/></svg>',
    eye: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    check: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>',
    lock: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    download: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    share: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    video: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="14" height="12" rx="2"/><polygon points="22 8 16 12 22 16 22 8"/></svg>',
    users: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    sparkle: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/></svg>',
    tower: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v3"/><path d="M7 5h10l-1 4H8L7 5Z"/><path d="M9 9h6l1 13H8L9 9Z"/><path d="M5 22h14"/></svg>',
    close: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    skip: '<svg class="k-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>'
  };

  function ico(name) { return ICONS[name] || ''; }

  // 3. Original Full-Body Layered 2D Saudi Graduate Character SVG (Male & Female)
  // Dynamic college color applied directly to graduation bisht/stole + octagonal gold KFUPM chest emblem!
  function renderSaudiGraduateSVG(profile, opts = {}) {
    const theme = getCollegeTheme(profile && profile.college_code);
    const isFemale = profile && profile.gender === 'female';
    const celebrating = !!opts.celebrating;
    const uid = 'grad-' + Math.random().toString(36).slice(2, 7);
    const cls = `saudi-grad-svg ${celebrating ? 'is-celebrating' : 'is-idle'}`;

    // Octagonal KFUPM Gold Chest Emblem (reused accurately on both Male & Female attire)
    const kfupmEmblem = (cx, cy) => `
      <g transform="translate(${cx},${cy})">
        <polygon points="-9,-14 9,-14 15,-7 15,7 9,14 -9,14 -15,7 -15,-7" fill="#0B130E" stroke="#D4AF37" stroke-width="2.2"/>
        <polygon points="-7,-11 7,-11 12,-5 12,5 7,11 -7,11 -12,5 -12,-5" fill="none" stroke="#F4D573" stroke-width="0.9" opacity="0.85"/>
        <path d="M-3,7 L0,-8 L3,7 M-5,4 L5,4" stroke="#E8C65B" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        <circle cx="0" cy="-9" r="1.4" fill="#F4D573"/>
      </g>`;

    if (isFemale) {
      // Modest Black Saudi Graduation Abaya/Gown + Graduation Cap & Hijab + Dynamic College Stole + KFUPM Emblem
      return `
        <svg class="${cls}" viewBox="0 0 260 360" role="img" aria-label="Saudi Female KFUPM Graduate">
          <defs>
            <radialGradient id="${uid}-glow" cx="50%" cy="45%" r="50%">
              <stop offset="0%" stop-color="${theme.hex}" stop-opacity="0.32"/>
              <stop offset="100%" stop-color="${theme.hex}" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="${uid}-stole" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${theme.hex}"/>
              <stop offset="100%" stop-color="${theme.hex}" stop-opacity="0.78"/>
            </linearGradient>
            <linearGradient id="${uid}-gown" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1A1E21"/>
              <stop offset="100%" stop-color="#0A0C0E"/>
            </linearGradient>
          </defs>
          <ellipse cx="130" cy="336" rx="68" ry="12" fill="rgba(0,0,0,0.45)"/>
          <circle cx="130" cy="170" r="118" fill="url(#${uid}-glow)"/>

          <!-- Flowing Modest Black Graduation Abaya / Gown -->
          <path d="M74,126 C52,146 42,216 40,324 L220,324 C218,216 208,146 186,126 Z" fill="url(#${uid}-gown)" stroke="#2A3035" stroke-width="1.5"/>
          <!-- Wide Graceful Graduation Sleeves -->
          <path d="M76,132 L42,216 L76,226 L94,158 Z" fill="#121619" stroke="#262C31" stroke-width="1.2"/>
          <path d="M184,132 L218,216 L184,226 L166,158 Z" fill="#121619" stroke="#262C31" stroke-width="1.2"/>
          <!-- Center Vertical Pleat -->
          <line x1="130" y1="158" x2="130" y2="322" stroke="#23292E" stroke-width="1.5"/>

          <!-- Dynamic College-Colored V-Shaped Academic Stole / Collar (matches reference photo!) -->
          <path d="M88,108 L130,148 L172,108 L194,128 L130,174 L66,128 Z" fill="url(#${uid}-stole)" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.2"/>
          <path d="M98,114 L130,144 L162,114" fill="none" stroke="#D4AF37" stroke-width="1.4" opacity="0.8"/>

          <!-- Official KFUPM Gold Octagonal Emblem on Chest -->
          ${kfupmEmblem(98, 184)}

          <!-- Modest Black Hijab & Headscarf -->
          <path d="M96,68 C94,106 94,122 130,126 C166,122 166,106 164,68 Z" fill="#0F1316" stroke="#252B30" stroke-width="1.2"/>
          <ellipse cx="130" cy="84" rx="22" ry="26" fill="#0D1013"/>
          <!-- Subtle Face / Eyes Framing -->
          <rect x="114" y="75" width="32" height="10" rx="5" fill="#E8C7A8"/>
          <circle cx="123" cy="80" r="2.1" fill="#1C1917"/>
          <circle cx="137" cy="80" r="2.1" fill="#1C1917"/>
          <path d="M111,84 Q130,90 149,84 L147,112 Q130,118 113,112 Z" fill="#0B0E10"/>

          <!-- Black Graduation Mortarboard Cap & Gold Tassel -->
          <polygon points="130,36 178,52 130,66 82,52" fill="#111518" stroke="#2E353B" stroke-width="1.3"/>
          <rect x="108" y="54" width="44" height="16" rx="3" fill="#0D1114"/>
          <path d="M130,52 L166,58 L168,84" fill="none" stroke="#D4AF37" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="168" cy="87" r="4" fill="#F4D573"/>

          <!-- Modest Shoes -->
          <ellipse cx="110" cy="330" rx="14" ry="6" fill="#111417"/>
          <ellipse cx="150" cy="330" rx="14" ry="6" fill="#111417"/>
        </svg>`;
    }

    // Male Saudi Graduate Character (White Thobe, White Ghutra, Black Agal, Black Bisht with Gold Trim + College Fabric + KFUPM Emblem)
    return `
      <svg class="${cls}" viewBox="0 0 260 360" role="img" aria-label="Saudi Male KFUPM Graduate">
        <defs>
          <radialGradient id="${uid}-glow" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stop-color="${theme.hex}" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="${theme.hex}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${uid}-thobe" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="100%" stop-color="#E6ECE8"/>
          </linearGradient>
          <linearGradient id="${uid}-bisht" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1E2226"/>
            <stop offset="100%" stop-color="#090B0D"/>
          </linearGradient>
          <linearGradient id="${uid}-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F7DF88"/>
            <stop offset="50%" stop-color="#C9A227"/>
            <stop offset="100%" stop-color="#F1D06B"/>
          </linearGradient>
        </defs>
        <ellipse cx="130" cy="336" rx="68" ry="12" fill="rgba(0,0,0,0.45)"/>
        <circle cx="130" cy="170" r="118" fill="url(#${uid}-glow)"/>

        <!-- Crisp White Saudi Thobe -->
        <path d="M90,118 L170,118 L184,324 L76,324 Z" fill="url(#${uid}-thobe)" stroke="#CBD5D0" stroke-width="1.2"/>
        <!-- Thobe Collar & Placket -->
        <path d="M114,114 L130,126 L146,114 L146,124 L130,136 L114,124 Z" fill="#F8FAF9" stroke="#CBD5D0" stroke-width="1"/>
        <line x1="130" y1="134" x2="130" y2="196" stroke="#D4DDD8" stroke-width="1.5"/>

        <!-- Dynamic College-Colored Satin Right Shoulder & Sleeve Lining (exact match to KFUPM bisht reference!) -->
        <path d="M90,120 L58,136 C46,164 40,224 38,314 L74,316 L88,154 Z" fill="${theme.hex}" stroke="url(#${uid}-gold)" stroke-width="2.2"/>
        <path d="M78,128 C62,158 54,224 52,312" fill="none" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="2"/>

        <!-- Flowing Black Graduation Bisht Over Thobe -->
        <path d="M88,124 L68,142 L60,322 L114,322 L116,174 L98,124 Z" fill="url(#${uid}-bisht)"/>
        <path d="M172,124 L204,142 C214,186 218,248 218,322 L152,322 L150,158 Z" fill="url(#${uid}-bisht)"/>

        <!-- Metallic Gold Bisht Trim & Twin Gold Lapel Cords -->
        <path d="M94,124 L115,176 L114,322" fill="none" stroke="url(#${uid}-gold)" stroke-width="2.6"/>
        <path d="M166,124 L151,164 L152,322" fill="none" stroke="url(#${uid}-gold)" stroke-width="2.6"/>
        <line x1="152" y1="226" x2="152" y2="262" stroke="#E8C65B" stroke-width="2.2"/>
        <circle cx="152" cy="242" r="3.8" fill="#D4AF37"/>
        <circle cx="152" cy="252" r="3.4" fill="#F4D573"/>

        <!-- Official KFUPM Gold Octagonal Emblem on Right Chest -->
        ${kfupmEmblem(90, 178)}

        <!-- Head, Warm Smile & Short Neat Beard -->
        <ellipse cx="130" cy="84" rx="22" ry="26" fill="#E8C29F"/>
        <path d="M110,92 C112,110 148,110 150,92 C146,102 114,102 110,92 Z" fill="#231F1D"/>
        <circle cx="122" cy="82" r="2.2" fill="#1C1917"/>
        <circle cx="138" cy="82" r="2.2" fill="#1C1917"/>
        <path d="M123,93 Q130,98 137,93" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>

        <!-- Crisp White Saudi Ghutra Draped Over Shoulders -->
        <path d="M100,62 C98,44 162,44 160,62 L176,128 L156,142 L150,82 C144,64 116,64 110,82 L104,142 L84,128 Z" fill="#FFFFFF" stroke="#D7E0DC" stroke-width="1.3"/>
        <path d="M104,64 C118,56 142,56 156,64" fill="none" stroke="#E5ECE8" stroke-width="1.5"/>

        <!-- Iconic Double-Ring Black Agal -->
        <rect x="101" y="50" width="58" height="7" rx="3.5" fill="#121417"/>
        <rect x="103" y="56" width="54" height="6" rx="3" fill="#0A0C0E" stroke="#2D3238" stroke-width="0.8"/>

        <!-- Formal Shoes -->
        <ellipse cx="108" cy="330" rx="15" ry="6" fill="#14171A"/>
        <ellipse cx="152" cy="330" rx="15" ry="6" fill="#14171A"/>
      </svg>`;
  }

  // 4. Mini 2D Visual Hint SVG Diagrams before every major 3D simulation
  function renderStationVisualHint(stationId, profile, ar) {
    const theme = getCollegeTheme(profile && profile.college_code);
    const isFemale = profile && profile.gender === 'female';

    if (stationId === 6) {
      return `
        <div class="v9-hint-card">
          <svg viewBox="0 0 420 76" class="v9-hint-svg" aria-hidden="true">
            <rect x="8" y="18" width="76" height="40" rx="8" fill="#0B2A1A" stroke="#A3F038" stroke-width="1.5"/>
            <text x="46" y="42" text-anchor="middle" fill="#F7FBF9" font-size="11" font-weight="700">${ar ? 'بوابة الجامعة' : 'KFUPM Gate'}</text>
            <path d="M90,38 L220,38" stroke="#A3F038" stroke-width="3" stroke-dasharray="7 5" class="v9-dash-flow"/>
            <polygon points="222,38 212,32 212,44" fill="#A3F038"/>
            <rect x="136" y="27" width="34" height="16" rx="5" fill="#A3F038"/>
            <rect x="232" y="14" width="176" height="48" rx="10" fill="#071B10" stroke="${theme.hex}" stroke-width="2"/>
            <text x="320" y="34" text-anchor="middle" fill="#C0FF66" font-size="11.5" font-weight="800">${ar ? (isFemale ? 'المواقف الخارجية P2' : 'مبنى المواقف 4 أدوار') : (isFemale ? 'Outdoor Lot P2' : '4-Floor Parking P59')}</text>
            <text x="320" y="51" text-anchor="middle" fill="#B7D0C1" font-size="10">${ar ? 'أوقف سيارتك ثم اتجه لمحطة الحافلة' : 'Park here, then exit to bus shelter'}</text>
          </svg>
        </div>`;
    }

    if (stationId === 7) {
      return `
        <div class="v9-hint-card">
          <svg viewBox="0 0 420 76" class="v9-hint-svg" aria-hidden="true">
            <rect x="8" y="18" width="94" height="40" rx="8" fill="#0B2A1A" stroke="#A3F038" stroke-width="1.5"/>
            <text x="55" y="42" text-anchor="middle" fill="#F7FBF9" font-size="10.5" font-weight="700">${ar ? 'محطة الانتظار' : 'Bus Shelter'}</text>
            <path d="M108,38 L278,38" stroke="#A3F038" stroke-width="3" stroke-dasharray="7 5" class="v9-dash-flow"/>
            <polygon points="282,38 272,32 272,44" fill="#A3F038"/>
            <rect x="168" y="25" width="48" height="20" rx="5" fill="${theme.hex}"/>
            <text x="192" y="38" text-anchor="middle" fill="${theme.textOn}" font-size="9.5" font-weight="800">KFUPM</text>
            <rect x="290" y="14" width="122" height="48" rx="10" fill="#071B10" stroke="#A3F038" stroke-width="2"/>
            <text x="351" y="35" text-anchor="middle" fill="#C0FF66" font-size="11" font-weight="800">${ar ? 'نزول الاستاد' : 'Stadium Hub'}</text>
            <text x="351" y="51" text-anchor="middle" fill="#B7D0C1" font-size="9.5">${ar ? 'أمام البوابة 3' : 'Outside Gate 3'}</text>
          </svg>
        </div>`;
    }

    if (stationId === 8) {
      return `
        <div class="v9-hint-card">
          <svg viewBox="0 0 420 76" class="v9-hint-svg" aria-hidden="true">
            <rect x="8" y="18" width="98" height="40" rx="8" fill="#0B2A1A" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
            <text x="57" y="42" text-anchor="middle" fill="#F7FBF9" font-size="10.5" font-weight="700">${ar ? 'نقطة النزول' : 'Drop-Off Plaza'}</text>
            <path d="M112,38 L172,38" stroke="#A3F038" stroke-width="3" stroke-dasharray="6 4" class="v9-dash-flow"/>
            <rect x="178" y="12" width="84" height="52" rx="10" fill="#0B5D35" stroke="#A3F038" stroke-width="2"/>
            <text x="220" y="35" text-anchor="middle" fill="#C0FF66" font-size="13" font-weight="900">GATE 3</text>
            <text x="220" y="52" text-anchor="middle" fill="#FFFFFF" font-size="9.5">${ar ? 'ممر مفتوح' : 'Open Entry'}</text>
            <path d="M268,38 L320,38" stroke="#A3F038" stroke-width="3" stroke-dasharray="6 4" class="v9-dash-flow"/>
            <polygon points="324,38 314,32 314,44" fill="#A3F038"/>
            <rect x="330" y="18" width="82" height="40" rx="8" fill="#071B10" stroke="${theme.hex}" stroke-width="1.8"/>
            <text x="371" y="42" text-anchor="middle" fill="#F7FBF9" font-size="10.5" font-weight="700">${ar ? 'داخل الملعب' : 'Stadium Field'}</text>
          </svg>
        </div>`;
    }

    if (stationId === 9) {
      // Exact 2D 24-Block Approved Stadium Seating Preview (Blue Male front, Pink Female rear, Central Red Carpet!)
      const colCode = theme.code;
      const drawHalf = (gender, baseX, carpetFill) => {
        const colsTop = ['CCH', 'CDB', 'CEP'];
        const colsBot = ['KBS', 'CCM', 'CPG'];
        let out = `<rect x="${baseX}" y="12" width="128" height="106" rx="8" fill="${carpetFill}" stroke="rgba(255,255,255,0.2)"/>`;
        colsTop.forEach((c, i) => {
          const hit = (gender === (isFemale ? 'female' : 'male') && c === colCode);
          const cx = baseX + 8 + i * 40;
          const fill = hit ? COLLEGE_COLORS[c].hex : 'rgba(255,255,255,0.16)';
          out += `<rect x="${cx}" y="18" width="32" height="36" rx="4" fill="${fill}" stroke="${hit ? '#C0FF66' : 'rgba(255,255,255,0.35)'}" stroke-width="${hit ? 2.5 : 1}"/>`;
          out += `<text x="${cx + 16}" y="40" text-anchor="middle" fill="${hit ? COLLEGE_COLORS[c].textOn : '#E2E8F0'}" font-size="9" font-weight="800">${c}</text>`;
        });
        colsBot.forEach((c, i) => {
          const hit = (gender === (isFemale ? 'female' : 'male') && c === colCode);
          const cx = baseX + 8 + i * 40;
          const fill = hit ? COLLEGE_COLORS[c].hex : 'rgba(255,255,255,0.16)';
          out += `<rect x="${cx}" y="76" width="32" height="36" rx="4" fill="${fill}" stroke="${hit ? '#C0FF66' : 'rgba(255,255,255,0.35)'}" stroke-width="${hit ? 2.5 : 1}"/>`;
          out += `<text x="${cx + 16}" y="98" text-anchor="middle" fill="${hit ? COLLEGE_COLORS[c].textOn : '#E2E8F0'}" font-size="9" font-weight="800">${c}</text>`;
        });
        return out;
      };
      return `
        <div class="v9-hint-card">
          <svg viewBox="0 0 420 130" class="v9-hint-svg" aria-label="24-Block Stadium Seating Preview">
            <rect x="8" y="22" width="52" height="86" rx="8" fill="#0B3D24" stroke="#A3F038" stroke-width="1.8"/>
            <text x="34" y="61" text-anchor="middle" fill="#C0FF66" font-size="9.5" font-weight="900">KFUPath</text>
            <text x="34" y="75" text-anchor="middle" fill="#B7D0C1" font-size="8">${ar ? 'المنصة' : 'STAGE'}</text>
            ${drawHalf('male', 72, 'rgba(37,99,235,0.28)')}
            ${drawHalf('female', 214, 'rgba(236,72,153,0.28)')}
            <rect x="72" y="58" width="270" height="14" rx="3" fill="rgba(220,38,38,0.72)"/>
            <text x="207" y="68" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="700">${ar ? 'السجادة الحمراء المركزية' : 'CENTRAL RED CARPET'}</text>
            <text x="380" y="48" text-anchor="middle" fill="#93C5FD" font-size="9" font-weight="700">${ar ? 'أزرق: طلاب' : 'Blue: Male'}</text>
            <text x="380" y="68" text-anchor="middle" fill="#F9A8D4" font-size="9" font-weight="700">${ar ? 'وردي: طالبات' : 'Pink: Female'}</text>
            <text x="380" y="88" text-anchor="middle" fill="#C0FF66" font-size="9" font-weight="800">${colCode}</text>
          </svg>
        </div>`;
    }

    if (stationId === 10) {
      return `
        <div class="v9-hint-card">
          <svg viewBox="0 0 420 76" class="v9-hint-svg" aria-hidden="true">
            <rect x="8" y="18" width="84" height="40" rx="8" fill="#071B10" stroke="${theme.hex}" stroke-width="2"/>
            <text x="50" y="42" text-anchor="middle" fill="#F7FBF9" font-size="10.5" font-weight="800">${theme.code} #${(profile && profile.procession_order) || 1}</text>
            <path d="M98,38 L168,38" stroke="#A3F038" stroke-width="3" stroke-dasharray="6 4" class="v9-dash-flow"/>
            <rect x="174" y="14" width="110" height="48" rx="10" fill="#0B3D24" stroke="#A3F038" stroke-width="2"/>
            <text x="229" y="36" text-anchor="middle" fill="#C0FF66" font-size="11" font-weight="900">${ar ? 'منصة KFUPath' : 'KFUPath Stage'}</text>
            <text x="229" y="52" text-anchor="middle" fill="#FFFFFF" font-size="9.5">${ar ? 'استلام الشهادة' : 'Certificate Moment'}</text>
            <path d="M290,38 L334,38" stroke="#A3F038" stroke-width="3" stroke-dasharray="6 4" class="v9-dash-flow"/>
            <polygon points="338,38 328,32 328,44" fill="#A3F038"/>
            <rect x="344" y="18" width="68" height="40" rx="8" fill="#0B2A1A" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
            <text x="378" y="42" text-anchor="middle" fill="#F7FBF9" font-size="10" font-weight="700">${ar ? 'بوابة 1' : 'Exit G1'}</text>
          </svg>
        </div>`;
    }
    return '';
  }

  // 5. Downloadable Luxury Apple-Wallet-Inspired Invitation PNG Generator
  function downloadInvitationPNG(profile, slotNum, qrHostEl, ar) {
    const theme = getCollegeTheme(profile && profile.college_code);
    const canvas = document.createElement('canvas');
    canvas.width = 1040;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');

    // Deep forest-green luxury card background
    const grad = ctx.createLinearGradient(0, 0, 1040, 540);
    grad.addColorStop(0, '#04120A');
    grad.addColorStop(0.6, '#0A2918');
    grad.addColorStop(1, '#041009');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1040, 540);

    // Top college color accent bar
    ctx.fillStyle = theme.hex;
    ctx.fillRect(0, 0, 1040, 16);

    // Subtle geometric border & perforation line
    ctx.strokeStyle = 'rgba(163, 240, 56, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 32, 992, 480);

    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(690, 36);
    ctx.lineTo(690, 508);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ticket semicircular punch notches
    ctx.fillStyle = '#041009';
    ctx.beginPath(); ctx.arc(690, 32, 18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(690, 512, 18, 0, Math.PI * 2); ctx.fill();

    // Header text
    ctx.fillStyle = '#A3F038';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('KFUPath  |  KFUPM BATCH 57', 58, 88);

    ctx.fillStyle = theme.hex;
    ctx.fillRect(58, 108, 140, 34);
    ctx.fillStyle = theme.textOn;
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`${theme.code}  •  GUEST #${slotNum}`, 72, 131);

    // Graduate Name & College
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(ar ? (profile.name_ar || profile.name_en) : (profile.name_en || profile.name_ar), 58, 212);

    ctx.fillStyle = '#B7D0C1';
    ctx.font = '24px sans-serif';
    ctx.fillText(ar ? theme.ar : theme.en, 58, 256);

    // Ceremony Date, Time & Venue
    ctx.fillStyle = '#C0FF66';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(ar ? '15 أبريل 2027  •  08:00 مساءً' : 'April 15, 2027  •  8:00 PM', 58, 336);

    ctx.fillStyle = '#E5F2EA';
    ctx.font = '20px sans-serif';
    ctx.fillText(ar ? 'الاستاد الرياضي (مبنى 36) — جامعة الملك فهد للبترول والمعادن' : 'KFUPM Stadium (Bldg 36) — Dhahran, Saudi Arabia', 58, 376);

    ctx.fillStyle = '#7A9B87';
    ctx.font = '16px sans-serif';
    ctx.fillText(ar ? 'بطاقة دعوة رقمية لضيف واحد فقط — يُرجى إبراز رمز QR عند البوابة' : 'Official digital guest invitation (1 guest) — Present QR at stadium gate', 58, 466);

    // Draw real QR code from DOM into right ticket stub
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(746, 118, 224, 224);
    const qrSrc = qrHostEl && (qrHostEl.querySelector('canvas') || qrHostEl.querySelector('img'));
    if (qrSrc) {
      try { ctx.drawImage(qrSrc, 760, 132, 196, 196); } catch (e) {}
    }
    ctx.fillStyle = '#C0FF66';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(ar ? `دعوة ضيف #${slotNum}` : `GUEST PASS #${slotNum}`, 794, 384);
    ctx.fillStyle = '#B7D0C1';
    ctx.font = '15px sans-serif';
    ctx.fillText('SCAN FOR GUEST GUIDE', 772, 412);

    const a = document.createElement('a');
    a.download = `KFUPath_Invitation_${profile.id}_Guest${slotNum}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  // 6. Downloadable Personalized Graduation Memory Card PNG
  function downloadMemoryCardPNG(profile, ar) {
    const theme = getCollegeTheme(profile && profile.college_code);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 0, 1350);
    bg.addColorStop(0, '#04120A');
    bg.addColorStop(0.55, '#092B18');
    bg.addColorStop(1, '#041009');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1350);

    // Subtle Water Tower & Stadium architectural silhouette in background
    ctx.fillStyle = 'rgba(163, 240, 56, 0.08)';
    ctx.beginPath();
    ctx.ellipse(540, 1140, 440, 110, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(508, 340, 64, 380);
    ctx.beginPath();
    ctx.ellipse(540, 340, 110, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gold & college accent frame
    ctx.strokeStyle = theme.hex;
    ctx.lineWidth = 8;
    ctx.strokeRect(44, 44, 992, 1262);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(62, 62, 956, 1226);

    // Decorative confetti accents
    const confettiColors = ['#D4AF37', '#A3F038', theme.hex, '#FFFFFF'];
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = confettiColors[i % confettiColors.length];
      ctx.globalAlpha = 0.55;
      ctx.fillRect(90 + ((i * 197) % 900), 90 + ((i * 131) % 340), 12, 6);
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.fillStyle = '#A3F038';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('KFUPM  •  BATCH 57  •  KFUPath', 540, 160);

    ctx.fillStyle = '#F4D573';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText(ar ? 'من أول خطوة إلى لحظة الفخر' : 'From your first step to your proudest moment', 540, 250);

    // College color emblem pill
    ctx.fillStyle = theme.hex;
    ctx.fillRect(390, 300, 300, 52);
    ctx.fillStyle = theme.textOn;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`${theme.code}  •  100% JOURNEY`, 540, 335);

    // Graduate Name & Academic Info
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(ar ? (profile.name_ar || profile.name_en) : (profile.name_en || profile.name_ar), 540, 620);

    ctx.fillStyle = '#C0FF66';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(ar ? theme.ar : theme.en, 540, 695);

    ctx.fillStyle = '#D7E7DD';
    ctx.font = '28px sans-serif';
    ctx.fillText(ar ? (profile.degree_ar || 'درجة البكالوريوس') : (profile.degree_en || 'Bachelor Degree'), 540, 755);

    ctx.fillStyle = '#9BB8A6';
    ctx.font = '24px sans-serif';
    ctx.fillText(ar ? '15 أبريل 2027 • جامعة الملك فهد للبترول والمعادن' : 'April 15, 2027 • King Fahd University of Petroleum & Minerals', 540, 880);

    ctx.fillStyle = '#7A9B87';
    ctx.font = '18px sans-serif';
    ctx.fillText(ar ? 'بطاقة ذكرى رقمية لإتمام رحلة الإرشاد في KFUPath (ليست وثيقة تخرج أكاديمية رسمية)' : 'Digital KFUPath guidance journey memory card (not an official academic degree certificate)', 540, 1210);

    const a = document.createElement('a');
    a.download = `KFUPath_Memory_Batch57_${profile.id}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  // 7. Interactive Personalized Graduation Video Player Modal (Real Canvas Animation)
  function openGraduationVideoModal(profile, ar) {
    let modal = document.getElementById('v9-video-modal');
    if (modal) modal.remove();
    const theme = getCollegeTheme(profile && profile.college_code);

    modal = document.createElement('div');
    modal.id = 'v9-video-modal';
    modal.className = 'k3d-fullscreen-modal';
    modal.innerHTML = `
      <div class="k3d-fs-topbar">
        <div class="k3d-fs-title-grp">
          <span class="badge badge-lime">${ar ? 'فيديو التخرج الشخصي • دفعة 57' : 'Personalized Graduation Video • Batch 57'}</span>
          <strong>${ar ? (profile.name_ar || profile.name_en) : (profile.name_en || profile.name_ar)}</strong>
        </div>
        <div class="k3d-fs-controls">
          <button type="button" class="btn btn-lime btn-sm" id="v9v-replay">${ico('restart')} ${ar ? 'إعادة التشغيل' : 'Replay'}</button>
          <button type="button" class="btn btn-primary btn-sm" id="v9v-dl">${ico('download')} ${ar ? 'حفظ بطاقة الذكرى' : 'Save Memory Card'}</button>
          <button type="button" class="btn btn-danger btn-sm" id="v9v-close">${ico('close')} ${ar ? 'إغلاق' : 'Close'}</button>
        </div>
      </div>
      <div style="flex:1;display:flex;align-items:center;justify-content:center;padding:20px;background:#030D07;">
        <canvas id="v9-video-canvas" width="960" height="540" style="max-width:100%;max-height:74vh;border-radius:18px;border:1px solid ${theme.border};box-shadow:0 24px 60px rgba(0,0,0,0.65);"></canvas>
      </div>
    `;
    document.body.appendChild(modal);

    const canvas = modal.querySelector('#v9-video-canvas');
    const ctx = canvas.getContext('2d');
    let startTs = performance.now();
    let rafId = null;

    const particles = Array.from({ length: 65 }, (_, i) => ({
      x: (i * 97) % 960,
      y: (i * 53) % 540,
      vy: 0.6 + (i % 4) * 0.45,
      size: 4 + (i % 5) * 1.4,
      color: i % 3 === 0 ? '#D4AF37' : (i % 3 === 1 ? theme.hex : '#A3F038')
    }));

    function drawFrame(now) {
      rafId = requestAnimationFrame(drawFrame);
      const sec = ((now - startTs) / 1000) % 12;

      const bg = ctx.createLinearGradient(0, 0, 960, 540);
      bg.addColorStop(0, '#04120A');
      bg.addColorStop(0.5, '#0A2D1A');
      bg.addColorStop(1, '#041009');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 960, 540);

      // Animated college radial aura
      const aura = ctx.createRadialGradient(480, 270, 20, 480, 270, 340 + Math.sin(sec * 2) * 30);
      aura.addColorStop(0, hexToRgba(theme.hex, 0.34));
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 960, 540);

      // Golden confetti
      for (const p of particles) {
        p.y = (p.y + p.vy) % 540;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(p.x + Math.sin(sec * 2 + p.x) * 8, p.y, p.size, p.size * 0.55);
      }
      ctx.globalAlpha = 1;

      ctx.textAlign = 'center';
      ctx.fillStyle = '#A3F038';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('KING FAHD UNIVERSITY OF PETROLEUM & MINERALS  •  BATCH 57', 480, 96);

      if (sec < 4) {
        ctx.fillStyle = '#F4D573';
        ctx.font = 'bold 42px sans-serif';
        ctx.fillText(ar ? 'من أول خطوة إلى لحظة الفخر' : 'From your first step to your proudest moment', 480, 250);
        ctx.fillStyle = '#B7D0C1';
        ctx.font = '24px sans-serif';
        ctx.fillText(ar ? 'تهنئة خاصة لخريج دفعة 57' : 'A Proud Celebration for Batch 57', 480, 305);
      } else if (sec < 8.5) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 54px sans-serif';
        ctx.fillText(ar ? (profile.name_ar || profile.name_en) : (profile.name_en || profile.name_ar), 480, 240);
        ctx.fillStyle = theme.hex;
        ctx.font = 'bold 30px sans-serif';
        ctx.fillText(`${theme.code} — ${ar ? theme.ar : theme.en}`, 480, 300);
        ctx.fillStyle = '#D9F5E3';
        ctx.font = '22px sans-serif';
        ctx.fillText(ar ? (profile.degree_ar || '') : (profile.degree_en || ''), 480, 348);
      } else {
        ctx.fillStyle = '#C0FF66';
        ctx.font = 'bold 46px sans-serif';
        ctx.fillText(ar ? 'ألف مبروك التخرج!' : 'Congratulations, Graduate!', 480, 255);
        ctx.fillStyle = '#F4D573';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('KFUPath  •  CLASS OF 57  •  APRIL 15, 2027', 480, 310);
      }

      // Progress bar along bottom
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(60, 496, 840, 6);
      ctx.fillStyle = '#A3F038';
      ctx.fillRect(60, 496, 840 * (sec / 12), 6);
    }

    rafId = requestAnimationFrame(drawFrame);
    modal.querySelector('#v9v-replay').addEventListener('click', () => { startTs = performance.now(); });
    modal.querySelector('#v9v-dl').addEventListener('click', () => downloadMemoryCardPNG(profile, ar));
    modal.querySelector('#v9v-close').addEventListener('click', () => {
      cancelAnimationFrame(rafId);
      modal.remove();
    });
  }


  // ==================== V10: INTERACTIVE LABELED SAUDI ATTIRE GUIDE (STATION 3) ====================
  function renderInteractiveAttireGuide(profile, ar) {
    const theme = getCollegeTheme(profile && profile.college_code);
    const isFemale = profile && profile.gender === 'female';
    const items = isFemale ? [
      { id: 'headwear', side: 'left',  y: 58,  tx: 130, ty: 54,  ar: 'غطاء الرأس والقبعة', en: 'Headwear & Cap',
        desc_ar: 'حجاب أسود محتشم مع قبعة التخرج الرسمية وشرابة ذهبية.', desc_en: 'Modest black hijab paired with the official mortarboard cap & gold tassel.' },
      { id: 'stole',    side: 'right', y: 124, tx: 162, ty: 130, ar: 'الوشاح الأكاديمي', en: 'Academic Stole',
        desc_ar: `وشاح الكلية الرسمي بلون ${theme.ar} المعتمد (${theme.hex}).`, desc_en: `Official academic stole in ${theme.en} college color (${theme.hex}).` },
      { id: 'emblem',   side: 'left',  y: 184, tx: 98,  ty: 184, ar: 'شعار الجامعة', en: 'KFUPM Emblem',
        desc_ar: 'شعار جامعة الملك فهد للبترول والمعادن الذهبي المطرز على الصدر.', desc_en: 'Gold octagonal KFUPM crest embroidered on the chest.' },
      { id: 'color',    side: 'right', y: 205, tx: 145, ty: 152, ar: 'لون الكلية', en: 'College Color',
        desc_ar: `يمثل اللون ${theme.code} هوية ${theme.ar} في المسيرة والمقاعد.`, desc_en: `${theme.code} official color identifies ${theme.en} across seating and procession.` },
      { id: 'abaya',    side: 'left',  y: 268, tx: 96,  ty: 262, ar: 'عباءة التخرج', en: 'Graduation Abaya',
        desc_ar: 'عباءة تخرج سعودية سوداء محتشمة ومصممة خصيصاً لحفل التخرج.', desc_en: 'Modest black Saudi graduation abaya tailored for the ceremony.' }
    ] : [
      { id: 'agal',     side: 'left',  y: 50,  tx: 112, ty: 54,  ar: 'العقال', en: 'Agal',
        desc_ar: 'عقال أسود تقليدي يثبّت الشماغ الأبيض بأناقة رسمية.', desc_en: 'Traditional black double-ring agal securing the white ghutra.' },
      { id: 'ghutra',   side: 'right', y: 82,  tx: 162, ty: 88,  ar: 'الشماغ الأبيض', en: 'White Ghutra',
        desc_ar: 'غترة بيضاء سعودية رسمية متناسقة مع الثوب الأبيض.', desc_en: 'Crisp white Saudi ghutra worn formally over the thobe.' },
      { id: 'color',    side: 'left',  y: 136, tx: 64,  ty: 162, ar: 'لون الكلية', en: 'College Color',
        desc_ar: `بطانة وكتف البشت بلون ${theme.ar} الرسمي (${theme.hex}).`, desc_en: `Bisht satin panel in official ${theme.en} color (${theme.hex}).` },
      { id: 'emblem',   side: 'left',  y: 194, tx: 90,  ty: 178, ar: 'شعار الجامعة', en: 'KFUPM Emblem',
        desc_ar: 'شعار جامعة الملك فهد الذهبي المثمن على الجهة اليمنى من الصدر.', desc_en: 'Gold octagonal KFUPM crest embroidered on the right chest.' },
      { id: 'thobe',    side: 'right', y: 172, tx: 132, ty: 176, ar: 'الثوب', en: 'Thobe',
        desc_ar: 'ثوب سعودي أبيض رسمي يُرتدى أسفل بشت التخرج.', desc_en: 'Crisp white Saudi thobe worn beneath the graduation bisht.' },
      { id: 'bisht',    side: 'right', y: 264, tx: 184, ty: 248, ar: 'البشت', en: 'Bisht',
        desc_ar: 'بشت التخرج الأسود المزين بالزري الذهبي والخيوط التراثية.', desc_en: 'Black Saudi graduation bisht finished with metallic gold trim & cords.' }
    ];

    const charSvg = renderSaudiGraduateSVG(profile, { celebrating: false });
    const leftItems = items.filter((i) => i.side === 'left');
    const rightItems = items.filter((i) => i.side === 'right');

    // Build interactive callout SVG overlay aligned with 260x360 character viewBox
    const linesSvg = items.map((it) => {
      const sx = it.side === 'left' ? 14 : 246;
      return `<g class="v10-callout-line" data-part-line="${it.id}">
        <path d="M${sx},${it.y} L${it.tx},${it.ty}" stroke="${it.id === 'color' ? theme.hex : '#A3F038'}" stroke-width="1.6" stroke-dasharray="4 3" fill="none" opacity="0.85"/>
        <circle cx="${it.tx}" cy="${it.ty}" r="4.2" fill="${it.id === 'color' ? theme.hex : '#A3F038'}" stroke="#041009" stroke-width="1.5"/>
      </g>`;
    }).join('');

    return {
      items,
      html: `
        <div class="v10-attire-interactive">
          <div class="v10-attire-col left">
            ${leftItems.map((it) => `
              <button type="button" class="v10-part-pill" data-part-btn="${it.id}" style="${it.id === 'color' ? `border-color:${theme.hex};` : ''}">
                <span class="v10-part-dot" style="background:${it.id === 'color' ? theme.hex : 'var(--lime)'};"></span>
                <span>${ar ? it.ar : it.en}</span>
              </button>
            `).join('')}
          </div>
          <div class="v10-attire-stage" id="v10-attire-stage" style="border-color:${theme.border};">
            ${charSvg}
            <svg class="v10-callout-overlay" viewBox="0 0 260 360" aria-hidden="true">${linesSvg}</svg>
          </div>
          <div class="v10-attire-col right">
            ${rightItems.map((it) => `
              <button type="button" class="v10-part-pill" data-part-btn="${it.id}" style="${it.id === 'color' ? `border-color:${theme.hex};` : ''}">
                <span class="v10-part-dot" style="background:${it.id === 'color' ? theme.hex : 'var(--lime)'};"></span>
                <span>${ar ? it.ar : it.en}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="v10-part-explain" id="v10-part-explain">
          <strong>${ar ? items[0].ar : items[0].en}</strong>
          <span>${ar ? items[0].desc_ar : items[0].desc_en}</span>
        </div>`
    };
  }

  // ==================== V10: INTERACTIVE APRIL 2027 GRADUATION CALENDAR (STATION 2) ====================
  function downloadGraduationICS(profile, DATA) {
    const appt = (profile && profile.gown_appointment_date) || '2027-04-06';
    const dStr = appt.replace(/-/g, '');
    const rDate = ((DATA && DATA.config && DATA.config.ceremony && DATA.config.ceremony.rehearsal_date) || '2027-04-14').replace(/-/g, '');
    const cDate = ((DATA && DATA.config && DATA.config.ceremony && DATA.config.ceremony.ceremony_date) || '2027-04-15').replace(/-/g, '');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//KFUPath//KFUPM Batch 57//EN',
      'BEGIN:VEVENT',
      `DTSTART:${dStr}T090000`,
      `DTEND:${dStr}T160000`,
      'SUMMARY:KFUPM Gown Collection Appointment (Building 54)',
      'LOCATION:KFUPM Building 54, Dhahran',
      'END:VEVENT',
      'BEGIN:VEVENT',
      `DTSTART:${rDate}T170000`,
      `DTEND:${rDate}T200000`,
      'SUMMARY:KFUPM Batch 57 Graduation Rehearsal',
      'LOCATION:KFUPM Stadium (Building 36), Dhahran',
      'END:VEVENT',
      'BEGIN:VEVENT',
      `DTSTART:${cDate}T200000`,
      `DTEND:${cDate}T230000`,
      'SUMMARY:KFUPM Batch 57 Graduation Ceremony',
      'LOCATION:KFUPM Stadium (Building 36), Dhahran',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `KFUPM_Batch57_Schedule_${profile.id}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function renderApril2027Calendar(host, profile, DATA, ar) {
    const theme = getCollegeTheme(profile && profile.college_code);
    const apptDate = (profile && profile.gown_appointment_date) || '2027-04-06';
    const apptDay = Number(apptDate.split('-')[2]) || 6;
    const rehDay = Number((((DATA && DATA.config && DATA.config.ceremony && DATA.config.ceremony.rehearsal_date) || '2027-04-14').split('-')[2])) || 14;
    const cerDay = Number((((DATA && DATA.config && DATA.config.ceremony && DATA.config.ceremony.ceremony_date) || '2027-04-15').split('-')[2])) || 15;

    const events = {
      [apptDay]: {
        type: 'appt', color: '#A3F038', icon: 'sparkle',
        ar: 'موعد استلام زي التخرج المخصص لك', en: 'Your Assigned Gown Collection',
        time_ar: '09:00 صباحاً – 04:00 مساءً • مبنى 54', time_en: '9:00 AM – 4:00 PM • Building 54',
        desc_ar: 'أحضر بطاقتك الجامعية الأصلية لاستلام زي التخرج الرسمي بلون كليتك.', desc_en: 'Bring your original KFUPM ID to collect your official graduation attire.'
      },
      [rehDay]: {
        type: 'rehearsal', color: '#38BDF8', icon: 'gate',
        ar: 'ليلة البروفة الرسمية', en: 'Official Graduation Rehearsal',
        time_ar: '05:00 مساءً • الاستاد الرياضي (مبنى 36)', time_en: '5:00 PM • KFUPM Stadium (Bldg 36)',
        desc_ar: 'تدريب عملي على الاصطفاف، الدخول عبر البوابة 3، والموقع داخل الملعب.', desc_en: 'Practice lineup, Gate 3 entry, and your college seating block inside the stadium.'
      },
      [cerDay]: {
        type: 'ceremony', color: '#F4D573', icon: 'stage',
        ar: 'حفل التخرج — دفعة 57', en: 'Batch 57 Graduation Ceremony',
        time_ar: '08:00 مساءً • الاستاد الرياضي (مبنى 36)', time_en: '8:00 PM • KFUPM Stadium (Bldg 36)',
        desc_ar: 'الليلة المنتظرة! الوصول المبكر 05:30 مساءً ومسيرة التخرج نحو منصة KFUPath.', desc_en: 'The big night! Arrive by 5:30 PM for shuttle transfer and the procession to KFUPath Stage.'
      }
    };

    const weekdays = ar
      ? ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // April 1, 2027 is Thursday (day index 4 in Sun=0..Sat=6)
    const leadingBlanks = 4;
    let cells = '';
    for (let b = 0; b < leadingBlanks; b++) cells += '<div class="v10-cal-cell is-blank"></div>';
    for (let d = 1; d <= 30; d++) {
      const ev = events[d];
      const inDist = d >= 4 && d <= 10 && d !== apptDay;
      const cls = [
        'v10-cal-cell',
        ev ? `is-ev ev-${ev.type}` : '',
        inDist ? 'is-dist' : ''
      ].join(' ');
      cells += `<button type="button" class="${cls}" data-cday="${d}">
        <span class="v10-cal-num">${d}</span>
        ${ev ? `<span class="v10-cal-ico">${ico(ev.icon)}</span><span class="v10-cal-tag">${ar ? (ev.type === 'appt' ? 'موعدك' : (ev.type === 'rehearsal' ? 'البروفة' : 'الحفل')) : (ev.type === 'appt' ? 'Your Gown' : (ev.type === 'rehearsal' ? 'Rehearsal' : 'Ceremony'))}</span>` : (inDist ? `<span class="v10-cal-sub">${ar ? 'توزيع الزي' : 'Gowns'}</span>` : '')}
      </button>`;
    }

    host.innerHTML = `
      <div class="v10-cal-layout">
        <div class="v10-cal-main">
          <div class="v10-cal-header">
            <div>
              <strong style="font-size:1.2rem;color:#fff;">${ar ? 'أبريل 2027' : 'April 2027'}</strong>
              <span class="badge badge-lime" style="margin-inline-start:8px;">${ar ? `موعدك: ${apptDate}` : `Your Slot: ${apptDate}`}</span>
            </div>
            <button type="button" class="btn btn-lime btn-sm" id="v10-dl-ics">${ico('download')}<span>${ar ? 'إضافة للتقويم (.ics)' : 'Download Calendar (.ics)'}</span></button>
          </div>
          <div class="v10-cal-legend">
            <span><i style="background:#A3F038;"></i>${ar ? 'موعدك المخصص' : 'Assigned Appointment'}</span>
            <span><i style="background:rgba(163,240,56,0.28);"></i>${ar ? 'فترة توزيع الزي (4–10)' : 'Gown Window (4–10)'}</span>
            <span><i style="background:#38BDF8;"></i>${ar ? 'البروفة (14)' : 'Rehearsal (14)'}</span>
            <span><i style="background:#F4D573;"></i>${ar ? 'حفل التخرج (15)' : 'Ceremony (15)'}</span>
          </div>
          <div class="v10-cal-weekdays">${weekdays.map((w) => `<span>${w}</span>`).join('')}</div>
          <div class="v10-cal-grid">${cells}</div>
        </div>
        <div class="v10-cal-preview" id="v10-cal-preview"></div>
      </div>
    `;

    function renderPreview(day) {
      const ev = events[day] || (day >= 4 && day <= 10 ? {
        type: 'dist', color: theme.hex, icon: 'sparkle',
        ar: `فترة توزيع أزياء التخرج (${day} أبريل)`, en: `Gown Distribution Period (April ${day})`,
        time_ar: '09:00 صباحاً – 04:00 مساءً • مبنى 54', time_en: '9:00 AM – 4:00 PM • Building 54',
        desc_ar: `موعدك الرسمي المخصص هو ${apptDate}. يُنصح بالحضور في يومك المحدد لتجنب الانتظار.`, desc_en: `Your personal assigned date is ${apptDate}. Attending on your slot ensures quick pickup.`
      } : {
        type: 'info', color: '#7A9B87', icon: 'pin',
        ar: `${day} أبريل 2027`, en: `April ${day}, 2027`,
        time_ar: 'لا يوجد حدث مجدول في هذا اليوم', time_en: 'No scheduled graduation event on this date',
        desc_ar: 'اضغط على الأيام المميزة (موعدك، البروفة 14، الحفل 15) لمعاينة تفاصيل الحدث.', desc_en: 'Click highlighted dates (your appointment, Rehearsal 14, Ceremony 15) to preview.'
      });

      const pv = host.querySelector('#v10-cal-preview');
      pv.innerHTML = `
        <div class="v10-pv-badge" style="background:${ev.color};color:#041009;">${ico(ev.icon)}<span>${ar ? `${day} أبريل 2027` : `April ${day}, 2027`}</span></div>
        <h3 style="margin:12px 0 6px;font-size:1.2rem;color:#fff;">${ar ? ev.ar : ev.en}</h3>
        <div style="font-size:0.86rem;color:var(--lime-hi);font-weight:700;margin-bottom:8px;">${ar ? ev.time_ar : ev.time_en}</div>
        <p style="margin:0;font-size:0.9rem;color:var(--text-2);line-height:1.55;">${ar ? ev.desc_ar : ev.desc_en}</p>
      `;
    }

    renderPreview(apptDay);
    host.querySelectorAll('[data-cday]').forEach((b) => {
      b.addEventListener('click', () => {
        host.querySelectorAll('[data-cday]').forEach((x) => x.classList.remove('is-selected'));
        b.classList.add('is-selected');
        renderPreview(Number(b.dataset.cday));
      });
    });
    host.querySelector('#v10-dl-ics').addEventListener('click', () => downloadGraduationICS(profile, DATA));
  }

  global.renderInteractiveAttireGuide = renderInteractiveAttireGuide;
  global.renderApril2027Calendar = renderApril2027Calendar;
  global.downloadGraduationICS = downloadGraduationICS;

  global.KFUPM_COLLEGE_COLORS = COLLEGE_COLORS;
  global.getCollegeTheme = getCollegeTheme;
  global.KFUPM_ICONS = ICONS;
  global.kfupmIco = ico;
  global.renderSaudiGraduateSVG = renderSaudiGraduateSVG;
  global.renderStationVisualHint = renderStationVisualHint;
  global.downloadInvitationPNG = downloadInvitationPNG;
  global.downloadMemoryCardPNG = downloadMemoryCardPNG;
  global.openGraduationVideoModal = openGraduationVideoModal;
})(window);

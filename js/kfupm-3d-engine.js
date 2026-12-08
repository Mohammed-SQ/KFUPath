/* ==========================================================================
   KFUPath — Shared Three.js 3D Campus & Interactive Graduation Engine
   Uses the completed Blender model: ./assets/kfupm_campus_map.glb
   Single shared WebGL renderer + lazy-loaded GLB reused across all stations,
   full-screen 12-stage journey, and GeoGuessr-style virtual exploration.
   ========================================================================== */
(function (global) {
  'use strict';

  const GLB_URL = './assets/kfupm_campus_map.glb';

  // Exact Three.js Y-up coordinates verified directly from kfupm_campus_map.glb (v7)
  const LANDMARKS = {
    'univ-entrance-mountain': {
      id: 'univ-entrance-mountain', category: 'university_entrance',
      nodeName: 'KFUPM_University_Entrance_Mountain',
      pos: [41, 4.5, -108], cam: [22, 16, -138], pin: '',
      ar: 'بوابة الجامعة (جهة الجبل)', en: 'KFUPM Entrance (Mountain Side)',
      info_ar: 'المدخل الشمالي الرئيسي لجامعة الملك فهد للبترول والمعادن بجوار جبل الظهران.',
      info_en: 'North iconic KFUPM university entrance near Dhahran Mountain.'
    },
    'univ-entrance-parking': {
      id: 'univ-entrance-parking', category: 'university_entrance',
      nodeName: 'KFUPM_University_Entrance_Parking',
      pos: [92, 4.5, 86], cam: [112, 16, 118], pin: '',
      ar: 'بوابة الجامعة (جهة المواقف)', en: 'KFUPM Entrance (Parking Side)',
      info_ar: 'المدخل الجنوبي لجامعة الملك فهد للبترول والمعادن المتصل مباشرة بالمواقف الخارجية P2.',
      info_en: 'South iconic KFUPM university entrance connected directly to Outdoor Parking P2.'
    },
    'parking-4f': {
      id: 'parking-4f', category: 'parking',
      nodeName: 'Parking_Floor_1_Slab',
      pos: [-102, 5.5, 51], cam: [-136, 28, 86], pin: '',
      ar: 'مبنى المواقف 4 أدوار (59)', en: '4-Floor Parking Building (P59)',
      info_ar: 'مبنى مواقف متعدد الأدوار (4 طوابق) متصل مباشرة بمحطة الحافلات الترددية 1.',
      info_en: '4-floor parking structure connected directly to Shuttle Bus Shelter 1.'
    },
    'parking-outdoor': {
      id: 'parking-outdoor', category: 'parking',
      nodeName: 'Parking2_AsphaltLot',
      pos: [98, 2.0, 47], cam: [128, 26, 76], pin: '',
      ar: 'المواقف الخارجية (P2)', en: 'Outdoor Parking Area (P2)',
      info_ar: 'ساحة مواقف خارجية واسعة متصلة ببوابة الجامعة الجنوبية ومحطة الحافلات 2.',
      info_en: 'Spacious outdoor parking lot connected to the South University Entrance and Bus Shelter 2.'
    },
    'bus-stop-p4f': {
      id: 'bus-stop-p4f', category: 'bus_shelter',
      nodeName: 'BusStation_01_Parking4F_Platform',
      pos: [-74.0, 2.2, 44.9], cam: [-90, 14, 62], pin: '',
      ar: 'محطة الحافلات 1 (مبنى 59)', en: 'Bus Shelter 1 (4F Parking)',
      info_ar: 'محطة انتظار مكيفة لنقل الخريجين والضيوف من مبنى المواقف إلى الاستاد.',
      info_en: 'Glass-enclosed shuttle shelter serving the 4-Floor Parking Building.'
    },
    'bus-stop-p2': {
      id: 'bus-stop-p2', category: 'bus_shelter',
      nodeName: 'BusStation_02_Parking2_Platform',
      pos: [76.2, 2.2, 37.0], cam: [94, 14, 54], pin: '',
      ar: 'محطة الحافلات 2 (المواقف P2)', en: 'Bus Shelter 2 (Outdoor P2)',
      info_ar: 'محطة انتظار مكيفة تخدم المواقف الخارجية P2 باتجاه الاستاد.',
      info_en: 'Glass-enclosed shuttle shelter serving Outdoor Parking P2 toward the Stadium.'
    },
    'bus-stop-stadium': {
      id: 'bus-stop-stadium', category: 'bus_shelter',
      nodeName: 'BusStation_03_StadiumEast_Platform',
      pos: [62.5, 2.2, -14.0], cam: [84, 16, 4], pin: '',
      ar: 'محطة نزول الاستاد (البوابة 3)', en: 'Stadium East Bus Drop-Off',
      info_ar: 'نقطة النزول الرئيسية للحافلات الترددية أمام البوابة الشرقية للاستاد.',
      info_en: 'Main shuttle drop-off hub directly outside Stadium East Gate 3.'
    },
    'gate-1': {
      id: 'gate-1', category: 'stadium_gate',
      nodeName: 'Stadium_Gate_01_West_SignBoard',
      pos: [-56.5, 3.8, -14.0], cam: [-76, 12, -4], pin: '',
      ar: 'بوابة الاستاد 1 (الغربية)', en: 'Stadium Gate 1 (West)',
      info_ar: 'البوابة الغربية للاستاد — مخصصة للضيوف (فئة 1). ممر مفتوح وممهد.',
      info_en: 'West Stadium Gate — designated for Category 1 guests. Open pedestrian passageway.'
    },
    'gate-2': {
      id: 'gate-2', category: 'stadium_gate',
      nodeName: 'Stadium_Gate_02_North_SignBoard',
      pos: [12.0, 3.8, -50.7], cam: [22, 12, -72], pin: '',
      ar: 'بوابة الاستاد 2 (الشمالية)', en: 'Stadium Gate 2 (North)',
      info_ar: 'البوابة الشمالية للاستاد — مخصصة للضيوف (فئة 2). ممر مفتوح وممهد.',
      info_en: 'North Stadium Gate — designated for Category 2 guests. Open pedestrian passageway.'
    },
    'gate-3': {
      id: 'gate-3', category: 'stadium_gate',
      nodeName: 'Stadium_Gate_03_East_SignBoard',
      pos: [52.1, 3.8, -14.0], cam: [74, 12, -2], pin: '',
      ar: 'بوابة الاستاد 3 (الشرقية — الخريجون)', en: 'Stadium Gate 3 (East — Graduates)',
      info_ar: 'البوابة الشرقية الرئيسية لدخول الخريجين من نقطة التجمع ومحطة الحافلات إلى أرض الملعب.',
      info_en: 'Primary East Stadium Gate for graduates entering from the bus drop-off and gathering area.'
    },
    'gate-4': {
      id: 'gate-4', category: 'stadium_gate',
      nodeName: 'Stadium_Gate_04_South_SignBoard',
      pos: [-12.0, 3.8, 22.7], cam: [-24, 12, 42], pin: '',
      ar: 'بوابة الاستاد 4 (الجنوبية — سهولة الوصول)', en: 'Stadium Gate 4 (South — Accessibility)',
      info_ar: 'البوابة الجنوبية المخصصة لكبار السن وذوي الإعاقة مع مسار ممهد.',
      info_en: 'South Stadium Gate designated for elderly guests and wheelchair accessibility.'
    },
    'gate-5': {
      id: 'gate-5', category: 'stadium_gate',
      nodeName: 'Stadium_Gate_05_Configurable_SignBoard',
      pos: [14.0, 3.8, 22.7], cam: [26, 12, 42], pin: '',
      ar: 'بوابة الاستاد 5 (قابلة للتخصيص)', en: 'Stadium Gate 5 (Configurable)',
      info_ar: 'بوابة إضافية مفتوحة في النموذج — بانتظار التخصيص الرسمي من اللجنة المنظمة.',
      info_en: 'Additional open modeled stadium gate — reserved pending official committee assignment.'
    },
    'stadium-b36': {
      id: 'stadium-b36', category: 'stadium',
      nodeName: 'KFUPM_Stadium',
      pos: [0, 4.0, -14.0], cam: [46, 46, 34], pin: '',
      ar: 'الاستاد الرياضي (مبنى 36)', en: 'KFUPM Graduation Stadium (B36)',
      info_ar: 'ملعب حفل التخرج لدفعة 57 ويضم 24 قطاع جلوس للكليات وشاشة KFUPath الرئيسية.',
      info_en: 'Batch 57 Graduation Stadium featuring 24 college seating blocks and the KFUPath LED stage.'
    },
    'water-tower': {
      id: 'water-tower', category: 'landmark',
      nodeName: 'KFUPM_WaterTower_Iconic',
      pos: [-87, 14.0, -87], cam: [-56, 32, -56], pin: '',
      ar: 'برج الجامعة الأيقوني', en: 'KFUPM Water Tower',
      info_ar: 'معلم جامعة الملك فهد للبترول والمعادن ونقطة التقاء العائلات بعد الحفل.',
      info_en: 'Iconic KFUPM landmark and post-ceremony family meeting point.'
    },
    'dhahran-mountain': {
      id: 'dhahran-mountain', category: 'landmark',
      nodeName: 'Dhahran_Mountain_MainRidge',
      pos: [88, 12.0, -78], cam: [42, 34, -36], pin: '',
      ar: 'جبل الظهران', en: 'Dhahran Mountain',
      info_ar: 'تضاريس جبل الظهران الجيرية في الركن الشمالي الشرقي للحرم الجامعي.',
      info_en: 'Natural Dhahran limestone terrain framing the northeastern campus boundary.'
    },
    'b54': {
      id: 'b54', category: 'building',
      nodeName: 'Building_54',
      pos: [52, 4.0, 26], cam: [76, 18, 44], pin: '',
      ar: 'منطقة تجمع الطلاب (مبنى 54)', en: 'Male Gathering Zone (Bldg 54)',
      info_ar: 'نقطة تجمع الخريجين قبل التحرك نحو البوابة الشرقية للاستاد.',
      info_en: 'Male graduates gathering area prior to entering East Stadium Gate 3.'
    },
    'b60': {
      id: 'b60', category: 'building',
      nodeName: 'Building_60',
      pos: [52, 4.0, -48], cam: [78, 18, -30], pin: '',
      ar: 'منطقة تجمع الطالبات (مبنى 60)', en: 'Female Gathering Zone (Bldg 60)',
      info_ar: 'نقطة تجمع الخريجات قبل التحرك نحو البوابة الشرقية للاستاد.',
      info_en: 'Female graduates gathering area prior to entering East Stadium Gate 3.'
    }
  };

  // Exact 24 Graduate Seating Block centers verified from kfupm_campus_map.glb
  // Stage LED is at X = -23.02, Z = -14.0 (facing +X).
  // Male (Blue carpet) is front section (closest to stage: X = -14.59, -10.09, -5.59).
  // Female (Pink carpet) is rear section (behind male: X = +2.11, +6.61, +11.11).
  // Central Red Carpet runs along Z = -14.0.
  const SEAT_BLOCKS = {
    male: {
      CCH: { center: [-14.59, 0.85, -7.85],  blocks: ['Seats_Male_CCH_Block1', 'Seats_Male_CCH_Block2'], label: 'Label_Male_CCH' },
      KBS: { center: [-14.59, 0.85, -20.15], blocks: ['Seats_Male_KBS_Block1', 'Seats_Male_KBS_Block2'], label: 'Label_Male_KBS' },
      CDB: { center: [-10.09, 0.85, -7.85],  blocks: ['Seats_Male_CDB_Block1', 'Seats_Male_CDB_Block2'], label: 'Label_Male_CDB' },
      CCM: { center: [-10.09, 0.85, -20.15], blocks: ['Seats_Male_CCM_Block1', 'Seats_Male_CCM_Block2'], label: 'Label_Male_CCM' },
      CEP: { center: [-5.59,  0.85, -7.85],  blocks: ['Seats_Male_CEP_Block1', 'Seats_Male_CEP_Block2'], label: 'Label_Male_CEP' },
      CPG: { center: [-5.59,  0.85, -20.15], blocks: ['Seats_Male_CPG_Block1', 'Seats_Male_CPG_Block2'], label: 'Label_Male_CPG' }
    },
    female: {
      CCH: { center: [2.11,  0.85, -7.85],  blocks: ['Seats_Female_CCH_Block1', 'Seats_Female_CCH_Block2'], label: 'Label_Female_CCH' },
      KBS: { center: [2.11,  0.85, -20.15], blocks: ['Seats_Female_KBS_Block1', 'Seats_Female_KBS_Block2'], label: 'Label_Female_KBS' },
      CDB: { center: [6.61,  0.85, -7.85],  blocks: ['Seats_Female_CDB_Block1', 'Seats_Female_CDB_Block2'], label: 'Label_Female_CDB' },
      CCM: { center: [6.61,  0.85, -20.15], blocks: ['Seats_Female_CCM_Block1', 'Seats_Female_CCM_Block2'], label: 'Label_Female_CCM' },
      CEP: { center: [11.11, 0.85, -7.85],  blocks: ['Seats_Female_CEP_Block1', 'Seats_Female_CEP_Block2'], label: 'Label_Female_CEP' },
      CPG: { center: [11.11, 0.85, -20.15], blocks: ['Seats_Female_CPG_Block1', 'Seats_Female_CPG_Block2'], label: 'Label_Female_CPG' }
    }
  };

  // Determine which modeled parking facility maps to a graduate profile
  function getGraduateParkingType(profile) {
    if (!profile) return 'parking-4f';
    const raw = `${profile.parking_lot || ''} ${profile.parking_ar || ''} ${profile.parking_en || ''} ${profile.gender || ''}`.toLowerCase();
    if (profile.gender === 'female' || raw.includes('p2') || raw.includes('outdoor') || raw.includes('المدارس') || raw.includes('900')) {
      return 'parking-outdoor';
    }
    return 'parking-4f';
  }

  // Exact road- and sidewalk-aligned waypoints (never pass through walls/buildings/mountain!)
  function getRouteWaypoints(routeKey, profile) {
    const gender = (profile && profile.gender === 'female') ? 'female' : 'male';
    const colCode = (profile && profile.college_code && SEAT_BLOCKS[gender][profile.college_code]) ? profile.college_code : 'CCM';
    const seatInfo = SEAT_BLOCKS[gender][colCode];
    const parkType = getGraduateParkingType(profile);
    const isOutdoor = parkType === 'parking-outdoor';

    if (routeKey === 'parking-drive') {
      if (isOutdoor) {
        // South University Entrance -> Outdoor Parking P2
        return [
          [97, 0.35, 118], [97, 0.35, 86], [97, 0.35, 64], [97, 0.35, 52], [93, 0.35, 47]
        ];
      }
      // North Mountain Entrance -> Boulevard North -> Boulevard West -> 4-Floor Parking P59
      return [
        [36, 0.35, -134], [36, 0.35, -108], [36, 0.35, -64],
        [-72, 0.35, -64], [-72, 0.35, 36], [-86, 0.35, 46], [-96, 0.35, 50]
      ];
    }

    if (routeKey === 'parking-walk-to-bus') {
      if (isOutdoor) {
        return [[93, 0.35, 47], [86, 0.35, 42], [79, 0.35, 38], [76.2, 0.35, 37.0]];
      }
      return [[-96, 0.35, 50], [-86, 0.35, 48], [-78, 0.35, 46], [-74.0, 0.35, 44.9]];
    }

    if (routeKey === 'shuttle-ride') {
      if (isOutdoor) {
        // Bus Station 2 -> Boulevard East -> Stadium East Bus Hub
        return [
          [72, 0.35, 37], [66, 0.35, 36], [66, 0.35, 16], [66, 0.35, -4], [64.5, 0.35, -14]
        ];
      }
      // Bus Station 1 -> Boulevard South -> Boulevard East -> Stadium East Bus Hub
      return [
        [-72, 0.35, 41], [-72, 0.35, 36], [-36, 0.35, 36], [10, 0.35, 36],
        [66, 0.35, 36], [66, 0.35, 10], [66, 0.35, -14], [64.5, 0.35, -14]
      ];
    }

    if (routeKey === 'gate-entry') {
      // Stadium East Bus Hub -> Sidewalk -> Physically THROUGH open East Gate 3 -> Stadium interior!
      return [
        [62.5, 0.35, -14.0], [57.9, 0.35, -14.0], [46.0, 0.35, -14.0], [33.9, 0.35, -14.0], [22.0, 0.35, -14.0]
      ];
    }

    if (routeKey === 'gate-1-entry') {
      return [[-68, 0.35, -14], [-62.3, 0.35, -14], [-50, 0.35, -14], [-38.3, 0.35, -14], [-30, 0.35, -14]];
    }
    if (routeKey === 'gate-2-entry') {
      return [[12, 0.35, -62], [12, 0.35, -56.9], [12, 0.35, -44], [12, 0.35, -32.9], [12, 0.35, -24]];
    }
    if (routeKey === 'gate-4-entry') {
      return [[-12, 0.35, 34], [-12, 0.35, 28.9], [-12, 0.35, 16], [-12, 0.35, 4.9], [-12, 0.35, -2]];
    }
    if (routeKey === 'gate-5-entry') {
      return [[14, 0.35, 34], [14, 0.35, 28.9], [14, 0.35, 16], [14, 0.35, 4.9], [14, 0.35, -2]];
    }

    if (routeKey === 'rehearsal') {
      const startPt = gender === 'female' ? [56, 0.35, -24] : [56, 0.35, -4];
      return [
        startPt, [57.9, 0.35, -14.0], [46.0, 0.35, -14.0], [33.9, 0.35, -14.0],
        [20.0, 0.35, -14.0], [seatInfo.center[0] + 1.5, 0.35, -14.0],
        [seatInfo.center[0], 0.35, seatInfo.center[2]]
      ];
    }

    if (routeKey === 'find-seat') {
      return [
        [33.9, 0.35, -14.0], [20.0, 0.35, -14.0],
        [seatInfo.center[0] + 1.2, 0.35, -14.0],
        [seatInfo.center[0], 0.35, seatInfo.center[2]]
      ];
    }

    if (routeKey === 'procession') {
      // Official Procession: College block -> Central Red Carpet aisle -> Approach KFUPath Stage -> Stage side ramp -> Exit West Gate 1
      const zSign = gender === 'female' ? -1 : 1;
      return [
        [seatInfo.center[0], 0.35, seatInfo.center[2]],
        [seatInfo.center[0], 0.35, -14.0],
        [-17.5, 0.35, -14.0],
        [-19.8, 0.35, -14.0 + zSign * 3.8],
        [-21.2, 0.85, -14.0], // Stage front certificate moment!
        [-19.8, 0.35, -14.0 - zSign * 5.2],
        [-28.0, 0.35, -14.0 - zSign * 5.2],
        [-38.3, 0.35, -14.0]
      ];
    }

    return [[62.5, 0.35, -14.0], [33.9, 0.35, -14.0]];
  }

  // ==================== 12-STAGE FULL GRADUATION JOURNEY DEFINITION ====================
  const FULL_JOURNEY_STAGES = [
    { id: 1,  t0: 0.00, t1: 0.09, mode: 'car',   ar: '1. دخول جامعة الملك فهد بالسيارة', en: '1. Enter KFUPM by Car',
      desc_ar: 'تعبر سيارتك بوابة جامعة الملك فهد للبترول والمعادن الرئيسية.', desc_en: 'Drive beneath the iconic KFUPM university entrance gate.' },
    { id: 2,  t0: 0.09, t1: 0.21, mode: 'car',   ar: '2. القيادة إلى الموقف المخصص', en: '2. Drive to Assigned Parking',
      desc_ar: 'تتجه السيارة عبر الشوارع الداخلية نحو الموقف المخصص لك.', desc_en: 'Follow campus boulevards directly to your assigned parking facility.' },
    { id: 3,  t0: 0.21, t1: 0.26, mode: 'exit_car', ar: '3. النزول من السيارة', en: '3. Exit the Vehicle',
      desc_ar: 'يوقف الخريج سيارته ويترجل باتجاه ممر المشاة.', desc_en: 'Park safely and step out of the vehicle onto the pedestrian walkway.' },
    { id: 4,  t0: 0.26, t1: 0.34, mode: 'walk',  ar: '4. المشي إلى محطة الحافلة', en: '4. Walk to Bus Waiting Station',
      desc_ar: 'يسير الخريج على الرصيف نحو محطة الحافلة الترددية المكيفة.', desc_en: 'Walk along the sidewalk to the glass-enclosed shuttle shelter.' },
    { id: 5,  t0: 0.34, t1: 0.40, mode: 'wait',  ar: '5. انتظار الحافلة الترددية', en: '5. Wait for the Shuttle Bus',
      desc_ar: 'تصل الحافلة الترددية إلى المحطة وفق الجدول التشغيلي المحاكى.', desc_en: 'Wait inside the shelter as your KFUPM shuttle bus approaches.' },
    { id: 6,  t0: 0.40, t1: 0.44, mode: 'board', ar: '6. صعود الحافلة الترددية', en: '6. Board the Shuttle Bus',
      desc_ar: 'يصعد الخريج إلى الحافلة الترددية المتجهة إلى الاستاد.', desc_en: 'Board the KFUPM shuttle bus heading toward the graduation stadium.' },
    { id: 7,  t0: 0.44, t1: 0.58, mode: 'bus',   ar: '7. رحلة الحافلة نحو الاستاد', en: '7. Travel Toward the Stadium',
      desc_ar: 'تنطلق الحافلة عبر شارع الجامعة الرئيسي نحو نقطة نزول الاستاد.', desc_en: 'Ride along the campus boulevard toward Stadium East Drop-Off.' },
    { id: 8,  t0: 0.58, t1: 0.62, mode: 'exit_bus', ar: '8. النزول في محطة الاستاد', en: '8. Exit at Stadium Drop-Off',
      desc_ar: 'ينزل الخريج عند محطة الاستاد الشرقية أمام البوابة 3.', desc_en: 'Step off the shuttle at the Stadium East Bus Hub outside Gate 3.' },
    { id: 9,  t0: 0.62, t1: 0.68, mode: 'walk',  ar: '9. التوجه لنقطة التجمع', en: '9. Walk to Gathering Area',
      desc_ar: 'يتجه الخريج إلى نقطة التجمع والاصطفاف مع زملاء الكلية.', desc_en: 'Walk to the graduate gathering plaza to line up with your college.' },
    { id: 10, t0: 0.68, t1: 0.77, mode: 'walk',  ar: '10. الدخول عبر بوابة الاستاد 3', en: '10. Enter Through Stadium Gate 3',
      desc_ar: 'يعبر الخريج الممر المفتوح للبوابة الشرقية 3 إلى داخل الملعب.', desc_en: 'Walk through the open East Gate 3 passageway into the stadium interior.' },
    { id: 11, t0: 0.77, t1: 0.87, mode: 'seat',  ar: '11. الوصول لمقعد كليتك', en: '11. Find Your College Seating Block',
      desc_ar: 'يتجه الخريج إلى قطاع كليته المضيء ويجلس مواجهاً لمنصة KFUPath.', desc_en: 'Walk to your highlighted college seating block facing the KFUPath stage.' },
    { id: 12, t0: 0.87, t1: 1.00, mode: 'procession', ar: '12. مسيرة التخرج إلى المنصة', en: '12. Experience the Graduation Procession',
      desc_ar: 'تبدأ مسيرة التخرج الرسمية نحو منصة KFUPath لاستلام الشهادة والاحتفال!', desc_en: 'March in the official graduation procession to the KFUPath stage!' }
  ];

  // ==================== COLLISION BOXES FOR GEO-GUESSR EXPLORATION ====================
  // Prevents walking through solid buildings, mountain, or stadium walls, while keeping ALL 5 stadium gates OPEN!
  const SOLID_BOXES = [
    { minX: -120, maxX: -84, minZ: 35, maxZ: 67 },    // 4-Floor Parking Building
    { minX: 52,   maxX: 132, minZ: -122, maxZ: -38 }, // Dhahran Mountain
    { minX: -95,  maxX: -79, minZ: -95, maxZ: -79 }   // Water Tower base
  ];

  // Check if a ground-level player position (x, z) is allowed (respecting open stadium gates!)
  function isWalkablePosition(x, z) {
    // Campus bounds
    if (x < -140 || x > 140 || z < -135 || z > 125) return false;
    for (const b of SOLID_BOXES) {
      if (x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ) return false;
    }
    // Stadium elliptical wall ring check around center (0, -14): outer rx=56, rz=37; inner rx=34, rz=21
    const dx = x - 0;
    const dz = z - (-14);
    const rOuter = (dx * dx) / (55 * 55) + (dz * dz) / (36.5 * 36.5);
    const rInner = (dx * dx) / (34.5 * 34.5) + (dz * dz) / (21.5 * 21.5);
    if (rOuter < 1.0 && rInner > 1.0) {
      // Inside stadium wall/stands shell: ONLY allow through the 5 open modeled gates!
      const inGate1 = (x < -33 && x > -64 && Math.abs(z - (-14)) < 3.6);
      const inGate2 = (z < -30 && z > -58 && Math.abs(x - 12) < 3.6);
      const inGate3 = (x > 31  && x < 60  && Math.abs(z - (-14)) < 3.6);
      const inGate4 = (z > 3   && z < 30  && Math.abs(x - (-12)) < 3.6);
      const inGate5 = (z > 3   && z < 30  && Math.abs(x - 14) < 3.6);
      if (!(inGate1 || inGate2 || inGate3 || inGate4 || inGate5)) return false;
    }
    return true;
  }

  // ==================== SINGLETON SHARED ENGINE ====================
  class KFUPMCampusEngine {
    constructor() {
      this.initialized = false;
      this.loading = false;
      this.loaded = false;
      this.loadError = null;
      this.hostEl = null;
      this.renderer = null;
      this.scene = null;
      this.camera = null;
      this.glbRoot = null;
      this.mixer = null;
      this.clock = null;
      this.rafId = null;

      // Orbit / camera state
      this.camMode = 'orbit';
      this.manualControlsEnabled = true;
      this._pendingSim = null; // 'orbit' | 'topdown' | 'follow' | 'fpv-seat' | 'explore'
      this.orbitYaw = 0.62;
      this.orbitPitch = 0.54;
      this.orbitDist = 78;
      this.camTarget = null;
      this.desiredTarget = null;
      this.desiredCam = null;

      // Explore (GeoGuessr) state
      this.explorePos = null;
      this.exploreYaw = Math.PI * 0.5;
      this.explorePitch = 0.0;
      this.keys = {};
      this.touchMove = { fwd: 0, turn: 0 };

      // Interactive route & simulation state
      this.activeProfile = null;
      this.navGroup = null;
      this.activeCurve = null;
      this.chevrons = [];
      this.pulseRing = null;
      this.highlightMesh = null;
      this.carMesh = null;
      this.fleetInstanced = null;
      this.fleetData = [];
      this.simClockSec = 0;

      // Simulation playback state
      this.sim = {
        active: false,
        type: null, // 'parking-drive' | 'shuttle-ride' | 'gate-entry' | 'rehearsal' | 'find-seat' | 'procession' | 'full-journey'
        playing: false,
        t: 0,
        speed: 1.0,
        stageIdx: 0,
        onUpdate: null,
        onComplete: null,
        curves: null
      };

      // Rigged GLB references
      this.rig = {
        charRoot: null, charTorso: null, charHead: null,
        charArmL: null, charArmR: null, charLegL: null, charLegR: null,
        busRoot: null, busWheels: [],
        seatMeshes: {},
        origMats: new Map()
      };

      // Callbacks & UI hooks
      this.onSelectLandmark = null;
      this.onLoadProgress = null;
      this.onLoadComplete = null;
      this.onLoadFail = null;
      this.labelsContainer = null;
      this.pinEls = [];
      this.langFn = () => (document.documentElement.lang === 'en' ? 'en' : 'ar');
      this.walkPhase = 0;
      this.wheelAngle = 0;
    }

    setLangProvider(fn) { this.langFn = fn; }
    isAr() { return this.langFn() !== 'en'; }

    initCore() {
      if (this.initialized) return true;
      if (!global.THREE || !global.THREE.GLTFLoader) return false;
      try {
        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
      } catch (e) {
        this.loadError = e;
        return false;
      }
      this.renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x071a11);
      this.scene.fog = new THREE.FogExp2(0x071a11, 0.0022);

      this.camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.25, 650);
      this.camTarget = new THREE.Vector3(0, 2, -14);
      this.desiredTarget = new THREE.Vector3(0, 2, -14);
      this.desiredCam = new THREE.Vector3(54, 48, 42);
      this.camera.position.copy(this.desiredCam);
      this.explorePos = new THREE.Vector3(62.5, 1.7, -14.0);

      // Rich daylight/twilight KFUPM campus lighting
      this.scene.add(new THREE.HemisphereLight(0xeefcf4, 0x1a2e22, 0.95));
      const sun = new THREE.DirectionalLight(0xfff6e5, 1.35);
      sun.position.set(75, 110, 65);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.bias = -0.0006;
      sun.shadow.normalBias = 0.05;
      sun.shadow.camera.near = 10;
      sun.shadow.camera.far = 340;
      const d = 145;
      sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
      sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
      this.scene.add(sun);

      const stadiumFill = new THREE.PointLight(0xfff4d6, 1.1, 95);
      stadiumFill.position.set(0, 22, -14);
      this.scene.add(stadiumFill);

      // Runtime navigation route group (HIDDEN BY DEFAULT!)
      this.navGroup = new THREE.Group();
      this.navGroup.visible = false;
      this.scene.add(this.navGroup);

      // Pulsing destination marker ring
      this.pulseRing = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 2.5, 32),
        new THREE.MeshBasicMaterial({ color: 0xa3f038, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
      );
      this.pulseRing.rotation.x = -Math.PI / 2;
      this.pulseRing.visible = false;
      this.scene.add(this.pulseRing);

      // Selection highlight beacon ring
      this.highlightMesh = new THREE.Mesh(
        new THREE.RingGeometry(3.2, 4.4, 36),
        new THREE.MeshBasicMaterial({ color: 0xc0ff66, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      this.highlightMesh.rotation.x = -Math.PI / 2;
      this.highlightMesh.visible = false;
      this.scene.add(this.highlightMesh);

      // Stylized Graduate Car for University Entrance -> Parking animation
      this.carMesh = this._buildGraduateCar();
      this.carMesh.visible = false;
      this.scene.add(this.carMesh);

      // 54-Bus Shared-Clock Fleet via InstancedMesh (lightweight, smooth 60fps!)
      this._build54BusFleet();

      this.clock = new THREE.Clock();
      this._wireControls();
      this.initialized = true;
      this._startLoop();
      this.loadGLB();
      return true;
    }

    _buildGraduateCar() {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.72, 4.3),
        new THREE.MeshStandardMaterial({ color: 0x166534, metalness: 0.35, roughness: 0.3 })
      );
      body.position.y = 0.65;
      g.add(body);
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.58, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xd9f99d, metalness: 0.2, roughness: 0.2 })
      );
      cabin.position.set(0, 1.25, -0.2);
      g.add(cabin);
      const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.25, 12);
      wheelGeo.rotateZ(Math.PI / 2);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
      [[-0.98, 0.36, 1.3], [0.98, 0.36, 1.3], [-0.98, 0.36, -1.3], [0.98, 0.36, -1.3]].forEach(([x, y, z]) => {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(x, y, z);
        g.add(w);
      });
      return g;
    }

    _build54BusFleet() {
      // 54 buses running continuously on the campus boulevard ring using shared simulation clock
      const busGeo = new THREE.BoxGeometry(2.1, 1.9, 5.2);
      const busMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.15 });
      const inst = new THREE.InstancedMesh(busGeo, busMat, 54);
      inst.castShadow = false;
      inst.receiveShadow = true;

      // Campus perimeter boulevard loop (South -> East -> North -> West)
      this.fleetCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-72, 1.15, 36),
        new THREE.Vector3(0,   1.15, 36),
        new THREE.Vector3(66,  1.15, 36),
        new THREE.Vector3(66,  1.15, -14),
        new THREE.Vector3(66,  1.15, -64),
        new THREE.Vector3(0,   1.15, -64),
        new THREE.Vector3(-72, 1.15, -64),
        new THREE.Vector3(-72, 1.15, -14)
      ], true);

      const routeColors = [
        { id: 'BLUE',   count: 14, hex: 0x2563eb, name_ar: 'العوائل (الأزرق)', name_en: 'Guests Blue' },
        { id: 'GREEN',  count: 12, hex: 0x22c55e, name_ar: 'الطلاب (الأخضر)', name_en: 'Male Green' },
        { id: 'PINK',   count: 10, hex: 0xec4899, name_ar: 'الطالبات (الوردي)', name_en: 'Female Pink' },
        { id: 'ORANGE', count: 8,  hex: 0xf97316, name_ar: 'مواقف 303 (البرتقالي)', name_en: 'Lot 303 Orange' },
        { id: 'PURPLE', count: 6,  hex: 0x9333ea, name_ar: 'القنصلية (البنفسجي)', name_en: 'Consulate Purple' },
        { id: 'BROWN',  count: 4,  hex: 0xb45309, name_ar: 'الضيوف VIP (البني)', name_en: 'VIP Brown' }
      ];

      this.fleetData = [];
      let idx = 0;
      const col = new THREE.Color();
      for (const rt of routeColors) {
        col.setHex(rt.hex);
        for (let k = 0; k < rt.count && idx < 54; k++) {
          inst.setColorAt(idx, col);
          this.fleetData.push({
            busId: `${rt.id}-${String(k + 1).padStart(2, '0')}`,
            routeId: rt.id,
            colorHex: '#' + rt.hex.toString(16).padStart(6, '0'),
            name_ar: rt.name_ar,
            name_en: rt.name_en,
            offset: (idx / 54),
            speed: 0.011 + (idx % 3) * 0.0012
          });
          idx++;
        }
      }
      // V9 Req #20: Keep campus roads clean — do NOT render placeholder colored bus blocks on streets.
      // Preserve this.fleetData & shared simulation clock for Station 7 live schedules & future use.
      this.fleetInstanced = null;
    }

    getSimulatedBusSchedule(profile) {
      // Shared simulation clock -> deterministic live countdowns for Station 7
      const prefRoute = profile && profile.gender === 'female' ? 'PINK' : 'GREEN';
      const matching = this.fleetData.filter((b) => b.routeId === prefRoute || b.routeId === 'BLUE').slice(0, 6);
      const tNow = this.simClockSec;
      const list = matching.map((b) => {
        // Stadium East stop is roughly u = 0.38 along fleetCurve
        const u = (b.offset + tNow * b.speed) % 1.0;
        let distU = (0.38 - u + 1.0) % 1.0;
        const etaSec = Math.max(12, Math.round(distU / b.speed));
        return {
          busId: b.busId,
          routeId: b.routeId,
          color: b.colorHex,
          name_ar: b.name_ar,
          name_en: b.name_en,
          etaSec,
          etaMin: Math.max(1, Math.ceil(etaSec / 60)),
          pickup_ar: b.routeId === 'PINK' ? 'محطة 2 (المواقف P2)' : 'محطة 1 (مبنى 59)',
          pickup_en: b.routeId === 'PINK' ? 'Shelter 2 (Outdoor P2)' : 'Shelter 1 (4F Parking)',
          dropoff_ar: 'محطة الاستاد الشرقية (البوابة 3)',
          dropoff_en: 'Stadium East Hub (Gate 3)'
        };
      });
      list.sort((a, b) => a.etaSec - b.etaSec);
      return list;
    }

    loadGLB() {
      if (this.loading || this.loaded) return;
      this.loading = true;
      const loader = new THREE.GLTFLoader();
      loader.load(
        GLB_URL,
        (gltf) => {
          this.glbRoot = gltf.scene;
          this.glbRoot.traverse((obj) => {
            if (obj.name && obj.name.startsWith('NavRoute_')) {
              obj.visible = false; // Navigation paths hidden by default!
            }
            if (obj.isMesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
              // Index 24 college seating blocks for Station 9 highlighting & dimming
              if (obj.name && obj.name.startsWith('Seats_')) {
                this.rig.seatMeshes[obj.name] = obj;
                this.rig.origMats.set(obj.name, obj.material);
              }
            }
          });
          this.scene.add(this.glbRoot);

          // Setup AnimationMixer if GLB contains animation clips
          if (gltf.animations && gltf.animations.length > 0) {
            this.mixer = new THREE.AnimationMixer(this.glbRoot);
            gltf.animations.forEach((clip) => this.mixer.clipAction(clip).play());
          }

          // Bind character & shuttle bus nodes
          this.rig.charRoot  = this.glbRoot.getObjectByName('Graduate_Character');
          this.rig.charTorso = this.glbRoot.getObjectByName('Char_Torso');
          this.rig.charHead  = this.glbRoot.getObjectByName('Char_Head');
          this.rig.charArmL  = this.glbRoot.getObjectByName('Char_ArmL');
          this.rig.charArmR  = this.glbRoot.getObjectByName('Char_ArmR');
          this.rig.charLegL  = this.glbRoot.getObjectByName('Char_LegL');
          this.rig.charLegR  = this.glbRoot.getObjectByName('Char_LegR');
          this.rig.busRoot   = this.glbRoot.getObjectByName('Shuttle_Bus');
          this.rig.busWheels = ['Bus_Wheel_FL', 'Bus_Wheel_FR', 'Bus_Wheel_RL', 'Bus_Wheel_RR']
            .map((wn) => this.glbRoot.getObjectByName(wn)).filter(Boolean);

          this.loading = false;
          this.loaded = true;
          if (this.onLoadComplete) this.onLoadComplete();
          if (this._pendingSim) {
            const ps = this._pendingSim;
            this._pendingSim = null;
            this.startSimulation(ps.type, ps.profile, ps.callbacks);
          }
        },
        (xhr) => {
          const pct = xhr.total ? Math.min(100, Math.round((xhr.loaded / xhr.total) * 100)) : 50;
          if (this.onLoadProgress) this.onLoadProgress(pct);
        },
        (err) => {
          this.loading = false;
          this.loadError = err;
          console.error('KFUPath GLB load error:', err);
          if (this.onLoadFail) this.onLoadFail(err);
        }
      );
    }

    mountTo(containerEl, opts = {}) {
      if (!containerEl) return false;
      if (!this.initCore()) return false;
      this.stopSimulation();
      this._pendingSim = null;
      this.manualControlsEnabled = (opts.manualControls !== false);
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
        this._resizeObserver = null;
      }
      this.hostEl = containerEl;
      if (this.renderer.domElement.parentElement !== containerEl) {
        containerEl.innerHTML = '';
        containerEl.appendChild(this.renderer.domElement);
      }
      this.renderer.domElement.style.width = '100%';
      this.renderer.domElement.style.height = '100%';
      this.renderer.domElement.style.display = 'block';

      if (typeof ResizeObserver !== 'undefined') {
        this._resizeObserver = new ResizeObserver(() => this.resize());
        this._resizeObserver.observe(containerEl);
      }

      // Attach floating labels layer with optional station-specific filter
      this.labelsContainer = opts.labelsEl || null;
      this._rebuildLabels(opts.showLabels !== false, opts.visibleLandmarks || null);
      this.onSelectLandmark = opts.onSelectLandmark || null;
      this.onLoadProgress = opts.onLoadProgress || null;
      this.onLoadComplete = opts.onLoadComplete || null;
      this.onLoadFail = opts.onLoadFail || null;

      this.resize();
      requestAnimationFrame(() => this.resize());

      if (this.loaded && this.onLoadComplete) this.onLoadComplete();
      else if (this.loadError && this.onLoadFail) this.onLoadFail(this.loadError);

      return true;
    }

    resize() {
      if (!this.renderer || !this.hostEl) return;
      const w = Math.max(200, this.hostEl.clientWidth || global.innerWidth);
      const h = Math.max(200, this.hostEl.clientHeight || 420);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    _rebuildLabels(visible, allowedIds) {
      if (!this.labelsContainer) return;
      this.labelsContainer.innerHTML = '';
      this.pinEls = [];
      if (!visible) return;
      const keyIds = Array.isArray(allowedIds) && allowedIds.length ? allowedIds : [
        'univ-entrance-mountain', 'univ-entrance-parking', 'parking-4f', 'parking-outdoor',
        'bus-stop-stadium', 'gate-3', 'stadium-b36', 'water-tower'
      ];
      keyIds.forEach((id) => {
        const lm = LANDMARKS[id];
        if (!lm) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'map-3d-pin';
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.showLandmark(id);
        });
        this.labelsContainer.appendChild(btn);
        this.pinEls.push({ lm, el: btn, vec: new THREE.Vector3(lm.pos[0], lm.pos[1] + 2.5, lm.pos[2]) });
      });
    }

    // ==================== CAMERA ACTIONS ====================
    applyOrbitCam() {
      const cp = Math.max(0.14, Math.min(1.48, this.orbitPitch));
      this.desiredCam.set(
        this.desiredTarget.x + this.orbitDist * Math.cos(cp) * Math.sin(this.orbitYaw),
        this.desiredTarget.y + this.orbitDist * Math.sin(cp),
        this.desiredTarget.z + this.orbitDist * Math.cos(cp) * Math.cos(this.orbitYaw)
      );
    }

    flyTo(tx, ty, tz, cx, cy, cz, instant = false) {
      this.camMode = 'orbit';
      this.desiredTarget.set(tx, ty, tz);
      this.desiredCam.set(cx, cy, cz);
      if (instant && this.camera && this.camTarget) {
        this.camera.position.copy(this.desiredCam);
        this.camTarget.copy(this.desiredTarget);
        this.camera.lookAt(this.camTarget);
      }
      const dx = cx - tx, dy = cy - ty, dz = cz - tz;
      this.orbitDist = Math.max(8, Math.min(220, Math.hypot(dx, dy, dz)));
      this.orbitPitch = Math.asin(Math.max(-0.9, Math.min(0.96, dy / this.orbitDist)));
      this.orbitYaw = Math.atan2(dx, dz);
    }

    setTopDownView() {
      this.camMode = 'topdown';
      this.desiredTarget.set(0, 0, -10);
      this.desiredCam.set(0, 175, -9.5);
      this.orbitDist = 175;
      this.orbitPitch = 1.48;
    }

    setIsometricView() {
      this.camMode = 'orbit';
      this.flyTo(0, 2, -14, 78, 68, 68);
    }

    resetCamera() {
      this.setIsometricView();
    }

    zoom(delta) {
      if (this.camMode === 'explore') return;
      this.camMode = 'orbit';
      this.orbitDist = Math.max(8, Math.min(220, this.orbitDist + delta));
      this.applyOrbitCam();
    }

    // ==================== SHOW ME (HIGHLIGHT & FLY TO LANDMARK) ====================
    showLandmark(landmarkId, extraInfo) {
      const lm = LANDMARKS[landmarkId];
      if (!lm) return;
      this.resetSeatHighlight();
      const instant = !!(extraInfo && extraInfo.instant);
      this.flyTo(lm.pos[0], lm.pos[1] * 0.6, lm.pos[2], lm.cam[0], lm.cam[1], lm.cam[2], instant);
      if (this.highlightMesh) {
        this.highlightMesh.position.set(lm.pos[0], 0.42, lm.pos[2]);
        this.highlightMesh.visible = true;
      }
      if (this.onSelectLandmark) {
        this.onSelectLandmark({ ...lm, extra: extraInfo || null });
      }
    }

    inspectParkingFloor(floorNum) {
      const yLevels = { 1: 0.5, 2: 3.9, 3: 7.3, 4: 10.7 };
      const y = yLevels[floorNum] || 0.5;
      this.flyTo(-102, y, 51, -132, y + 12, 76);
      if (this.highlightMesh) {
        this.highlightMesh.position.set(-102, y + 0.25, 51);
        this.highlightMesh.visible = true;
      }
    }

    // ==================== SHOW PATH (LIME-GREEN ANIMATED ROUTE) ====================
    hidePath() {
      if (this.navGroup) {
        this.navGroup.visible = false;
        while (this.navGroup.children.length) {
          const ch = this.navGroup.children.pop();
          if (ch.geometry) ch.geometry.dispose();
        }
      }
      this.chevrons = [];
      this.activeCurve = null;
      if (this.pulseRing) this.pulseRing.visible = false;
    }

    showPath(routeKey, profile, opts = {}) {
      this.hidePath();
      const pts = getRouteWaypoints(routeKey, profile).map((p) => new THREE.Vector3(p[0], p[1], p[2]));
      if (pts.length < 2) return null;

      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.12);
      this.activeCurve = curve;

      // Crisp Lime-Green Navigation Tube + Soft Outer Glow
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 96, 0.42, 8, false),
        new THREE.MeshBasicMaterial({ color: 0xa3f038, transparent: true, opacity: 0.94 })
      );
      const glow = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 96, 0.82, 8, false),
        new THREE.MeshBasicMaterial({ color: 0xa3f038, transparent: true, opacity: 0.22 })
      );
      this.navGroup.add(tube, glow);

      // Animated Directional Arrows flowing along the route
      const arrowGeo = new THREE.ConeGeometry(0.68, 1.55, 4);
      arrowGeo.rotateX(Math.PI / 2);
      const arrowMat = new THREE.MeshBasicMaterial({ color: 0xeaffb0 });
      const count = Math.max(6, Math.min(22, Math.round(curve.getLength() / 12)));
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(arrowGeo, arrowMat);
        this.navGroup.add(m);
        this.chevrons.push({ mesh: m, curve, offset: i / count });
      }

      this.navGroup.visible = true;

      // Pulsing Destination Beacon
      const dest = pts[pts.length - 1];
      if (this.pulseRing) {
        this.pulseRing.position.set(dest.x, dest.y + 0.12, dest.z);
        this.pulseRing.visible = true;
      }

      // Frame the route smoothly unless suppressed
      if (!opts.keepCamera) {
        const mid = curve.getPointAt(0.5);
        const span = Math.max(32, curve.getLength() * 0.55);
        this.flyTo(mid.x, mid.y + 1, mid.z, mid.x + span * 0.65, Math.min(82, span * 0.62), mid.z + span * 0.65);
      }
      return curve;
    }

    // ==================== STATION 9: PERSONALIZED SEATING HIGHLIGHT ====================
    resetSeatHighlight() {
      Object.entries(this.rig.seatMeshes).forEach(([name, mesh]) => {
        const orig = this.rig.origMats.get(name);
        if (orig) mesh.material = orig;
      });
    }

    highlightGraduateCollegeSeats(profile, opts = {}) {
      const gender = (profile && profile.gender === 'female') ? 'female' : 'male';
      const colCode = (profile && profile.college_code && SEAT_BLOCKS[gender][profile.college_code]) ? profile.college_code : 'CCM';
      const seatInfo = SEAT_BLOCKS[gender][colCode];
      const targetSet = new Set(seatInfo.blocks);

      // Highlight the graduate's 2 college blocks & slightly dim unrelated blocks
      Object.entries(this.rig.seatMeshes).forEach(([name, mesh]) => {
        const orig = this.rig.origMats.get(name);
        if (!orig) return;
        if (targetSet.has(name)) {
          const hiMat = Array.isArray(orig) ? orig.map((m) => m.clone()) : orig.clone();
          const applyHi = (m) => {
            if (m.emissive) { const cHex = (global.getCollegeTheme ? global.getCollegeTheme(colCode).hex : '#A3F038'); m.emissive.set(cHex); m.emissiveIntensity = 0.65; }
            m.opacity = 1.0; m.transparent = false;
          };
          Array.isArray(hiMat) ? hiMat.forEach(applyHi) : applyHi(hiMat);
          mesh.material = hiMat;
        } else {
          const dimMat = Array.isArray(orig) ? orig.map((m) => m.clone()) : orig.clone();
          const applyDim = (m) => {
            m.transparent = true; m.opacity = 0.34;
          };
          Array.isArray(dimMat) ? dimMat.forEach(applyDim) : applyDim(dimMat);
          mesh.material = dimMat;
        }
      });

      // Pulsing beacon on the graduate's college block
      if (this.pulseRing) {
        this.pulseRing.position.set(seatInfo.center[0], 1.25, seatInfo.center[2]);
        this.pulseRing.visible = true;
      }

      if (opts.stageFirstPerson) {
        // First-person view from the college seating block facing KFUPath LED Stage (-23.02, 5.4, -14)
        this.camMode = 'fpv-seat';
        this.desiredCam.set(seatInfo.center[0] + 0.5, 2.2, seatInfo.center[2]);
        this.desiredTarget.set(-23.0, 4.6, -14.0);
      } else if (opts.aerialFirst) {
        // Begin aerial overview, then smoothly fly into the stadium
        this.flyTo(0, 2, -14, 34, 48, 22);
        setTimeout(() => {
          this.flyTo(seatInfo.center[0], 1.2, seatInfo.center[2], seatInfo.center[0] + 15, 13, seatInfo.center[2] + 14);
        }, 950);
      } else {
        this.flyTo(seatInfo.center[0], 1.2, seatInfo.center[2], seatInfo.center[0] + 15, 13, seatInfo.center[2] + 14);
      }
      return seatInfo;
    }

    // ==================== INTERACTIVE SIMULATIONS ====================
    startSimulation(type, profile, callbacks = {}) {
      if (!this.loaded) {
        this._pendingSim = { type, profile, callbacks };
        return;
      }
      this.activeProfile = profile;
      this.sim.active = true;
      this.sim.type = type;
      this.sim.playing = true;
      this.sim.t = 0;
      this.sim.stageIdx = 0;
      this.sim.onUpdate = callbacks.onUpdate || null;
      this.sim.onComplete = callbacks.onComplete || null;
      this.camMode = 'follow';
      this.resetSeatHighlight();

      if (type === 'full-journey') {
        const cDrive = new THREE.CatmullRomCurve3(getRouteWaypoints('parking-drive', profile).map((p) => new THREE.Vector3(...p)));
        const cWalkBus = new THREE.CatmullRomCurve3(getRouteWaypoints('parking-walk-to-bus', profile).map((p) => new THREE.Vector3(...p)));
        const cBus = new THREE.CatmullRomCurve3(getRouteWaypoints('shuttle-ride', profile).map((p) => new THREE.Vector3(...p)));
        const cGate = new THREE.CatmullRomCurve3(getRouteWaypoints('gate-entry', profile).map((p) => new THREE.Vector3(...p)));
        const cSeat = new THREE.CatmullRomCurve3(getRouteWaypoints('find-seat', profile).map((p) => new THREE.Vector3(...p)));
        const cProc = new THREE.CatmullRomCurve3(getRouteWaypoints('procession', profile).map((p) => new THREE.Vector3(...p)));
        this.sim.curves = { cDrive, cWalkBus, cBus, cGate, cSeat, cProc };
        this.showPath('parking-drive', profile, { keepCamera: true });
      } else {
        const curve = this.showPath(type, profile, { keepCamera: true });
        this.sim.curves = { main: curve };
        if (type === 'find-seat' || type === 'rehearsal') {
          this.highlightGraduateCollegeSeats(profile, { aerialFirst: false });
        }
      }
      this._applySimPose(0, 0);
    }

    togglePlay() {
      if (!this.sim.active) return false;
      if (this.sim.t >= 0.995) this.sim.t = 0;
      this.sim.playing = !this.sim.playing;
      return this.sim.playing;
    }

    restartSimulation() {
      if (!this.sim.active) return;
      this.sim.t = 0;
      this.sim.playing = true;
      this.camMode = 'follow';
    }

    setSpeed(spd) {
      this.sim.speed = spd;
    }

    skipJourneyStage() {
      if (!this.sim.active || this.sim.type !== 'full-journey') return;
      const next = Math.min(FULL_JOURNEY_STAGES.length - 1, this.sim.stageIdx + 1);
      this.sim.t = FULL_JOURNEY_STAGES[next].t0 + 0.002;
      this.sim.playing = true;
    }

    jumpToJourneyStage(idx) {
      if (!this.sim.active || this.sim.type !== 'full-journey') return;
      const st = FULL_JOURNEY_STAGES[idx];
      if (!st) return;
      this.sim.t = st.t0 + 0.002;
      this.sim.playing = true;
    }

    stopSimulation() {
      this.sim.active = false;
      this.sim.playing = false;
      if (this.carMesh) this.carMesh.visible = false;
      this.hidePath();
      this.camMode = 'orbit';
    }

    // ==================== GEO-GUESSR EXPLORATION MODE ====================
    enterExploreMode(startLandmarkId) {
      this.stopSimulation();
      const lm = LANDMARKS[startLandmarkId || 'bus-stop-stadium'] || LANDMARKS['bus-stop-stadium'];
      this.explorePos.set(lm.pos[0], 1.7, lm.pos[2]);
      // Face toward Stadium center (0, -14)
      this.exploreYaw = Math.atan2(0 - lm.pos[0], -14 - lm.pos[2]);
      this.explorePitch = 0.0;
      this.camMode = 'explore';
    }

    exitExploreMode() {
      this.camMode = 'orbit';
      this.setIsometricView();
    }

    teleportExplore(landmarkId) {
      const lm = LANDMARKS[landmarkId];
      if (!lm) return;
      const x = lm.pos[0], z = lm.pos[2];
      // Offset slightly onto sidewalk for buildings/parking
      const safeX = landmarkId === 'parking-4f' ? -80 : (landmarkId === 'water-tower' ? -72 : x);
      const safeZ = landmarkId === 'parking-4f' ? 46 : (landmarkId === 'water-tower' ? -72 : z);
      this.explorePos.set(safeX, 1.7, safeZ);
      this.exploreYaw = Math.atan2(0 - safeX, -14 - safeZ);
      this.explorePitch = 0.0;
      this.camMode = 'explore';
    }

    getExploreTelemetry() {
      return {
        x: this.explorePos ? this.explorePos.x : 0,
        z: this.explorePos ? this.explorePos.z : 0,
        yaw: this.exploreYaw
      };
    }

    // ==================== CHARACTER ANIMATION POSES ====================
    _setCharPose(mode, phase, nowSec) {
      const r = this.rig;
      if (!r.charTorso) return;
      if (mode === 'walk') {
        const sw = Math.sin(phase) * 0.65;
        if (r.charLegL) r.charLegL.rotation.x = sw;
        if (r.charLegR) r.charLegR.rotation.x = -sw;
        if (r.charArmL) r.charArmL.rotation.x = -sw * 0.8;
        if (r.charArmR) r.charArmR.rotation.x = sw * 0.8;
        r.charTorso.position.y = 0.84 + Math.abs(Math.cos(phase)) * 0.07;
        r.charTorso.rotation.x = 0.05;
      } else if (mode === 'sit') {
        if (r.charLegL) r.charLegL.rotation.x = -1.45;
        if (r.charLegR) r.charLegR.rotation.x = -1.45;
        if (r.charArmL) r.charArmL.rotation.x = -0.6;
        if (r.charArmR) r.charArmR.rotation.x = -0.6;
        r.charTorso.position.y = 0.52;
        if (r.charHead) r.charHead.rotation.y = Math.sin(nowSec * 1.4) * 0.14;
      } else if (mode === 'celebrate') {
        // Certificate presentation & celebratory arm raise on stage!
        if (r.charLegL) r.charLegL.rotation.x = 0;
        if (r.charLegR) r.charLegR.rotation.x = 0;
        if (r.charArmL) r.charArmL.rotation.x = -2.4 + Math.sin(nowSec * 6) * 0.25;
        if (r.charArmR) r.charArmR.rotation.x = -2.4 - Math.sin(nowSec * 6) * 0.25;
        r.charTorso.position.y = 0.86 + Math.abs(Math.sin(nowSec * 4)) * 0.05;
      } else {
        // Idle / waiting
        if (r.charLegL) r.charLegL.rotation.x = 0;
        if (r.charLegR) r.charLegR.rotation.x = 0;
        if (r.charArmL) r.charArmL.rotation.x = Math.sin(nowSec * 2) * 0.08;
        if (r.charArmR) r.charArmR.rotation.x = -Math.sin(nowSec * 2) * 0.08;
        r.charTorso.position.y = 0.84;
        if (r.charHead) r.charHead.rotation.y = Math.sin(nowSec * 1.2) * 0.22;
      }
    }

    _applySimPose(t, dt) {
      if (!this.loaded || !this.sim.active) return;
      const nowSec = performance.now() * 0.001;
      const tmpP = new THREE.Vector3();
      const tmpT = new THREE.Vector3();
      const charR = this.rig.charRoot;
      const busR = this.rig.busRoot;
      let focusP = new THREE.Vector3(0, 2, -14);
      let camOff = new THREE.Vector3(14, 12, 16);
      let stageInfo = null;

      if (this.sim.type === 'full-journey' && this.sim.curves) {
        const { cDrive, cWalkBus, cBus, cGate, cSeat, cProc } = this.sim.curves;
        const stIdx = FULL_JOURNEY_STAGES.findIndex((s) => t >= s.t0 && t <= s.t1);
        const idx = stIdx >= 0 ? stIdx : FULL_JOURNEY_STAGES.length - 1;
        this.sim.stageIdx = idx;
        stageInfo = FULL_JOURNEY_STAGES[idx];

        if (idx <= 1) {
          // Stages 1 & 2: Car enters KFUPM & drives to Parking
          const u = Math.min(1, t / 0.21);
          cDrive.getPointAt(u, tmpP); cDrive.getTangentAt(u, tmpT);
          this.carMesh.visible = true;
          this.carMesh.position.set(tmpP.x, 0.22, tmpP.z);
          this.carMesh.rotation.y = Math.atan2(tmpT.x, tmpT.z);
          if (charR) charR.visible = false;
          focusP.copy(this.carMesh.position);
          camOff.set(-tmpT.x * 16 + 8, 12, -tmpT.z * 16 + 8);
        } else if (idx === 2) {
          // Stage 3: Exit car
          cDrive.getPointAt(1, tmpP);
          this.carMesh.visible = true;
          this.carMesh.position.set(tmpP.x, 0.22, tmpP.z);
          if (charR) {
            charR.visible = true;
            charR.position.set(tmpP.x + 2.2, 0.22, tmpP.z);
            this._setCharPose('idle', 0, nowSec);
          }
          focusP.set(tmpP.x + 1, 1.8, tmpP.z);
          camOff.set(12, 9, 12);
        } else if (idx === 3) {
          // Stage 4: Walk to Bus Shelter
          const u = (t - 0.26) / 0.08;
          cWalkBus.getPointAt(Math.max(0, Math.min(1, u)), tmpP);
          cWalkBus.getTangentAt(Math.max(0, Math.min(1, u)), tmpT);
          if (charR) {
            charR.visible = true;
            charR.position.set(tmpP.x, 0.22, tmpP.z);
            charR.rotation.y = Math.atan2(tmpT.x, tmpT.z);
            this.walkPhase += dt * 11 * this.sim.speed;
            this._setCharPose('walk', this.walkPhase, nowSec);
          }
          focusP.copy(tmpP);
          camOff.set(11, 9, 12);
        } else if (idx === 4 || idx === 5) {
          // Stage 5 & 6: Wait & Board Shuttle Bus
          cWalkBus.getPointAt(1, tmpP);
          if (charR) {
            charR.visible = (idx === 4);
            charR.position.set(tmpP.x, 0.22, tmpP.z);
            this._setCharPose('idle', 0, nowSec);
          }
          cBus.getPointAt(0, tmpP); cBus.getTangentAt(0, tmpT);
          if (busR) {
            busR.position.set(tmpP.x, 0.22, tmpP.z);
            busR.rotation.y = Math.atan2(tmpT.x, tmpT.z);
          }
          focusP.copy(tmpP);
          camOff.set(14, 10, 14);
        } else if (idx === 6) {
          // Stage 7: Shuttle Bus travels to Stadium
          const u = (t - 0.44) / 0.14;
          cBus.getPointAt(Math.max(0, Math.min(1, u)), tmpP);
          cBus.getTangentAt(Math.max(0, Math.min(1, u)), tmpT);
          if (charR) charR.visible = false;
          if (busR) {
            busR.position.set(tmpP.x, 0.22, tmpP.z);
            busR.rotation.y = Math.atan2(tmpT.x, tmpT.z);
            this.wheelAngle += dt * 9 * this.sim.speed;
            this.rig.busWheels.forEach((w) => { w.rotation.x = this.wheelAngle; });
          }
          focusP.copy(tmpP);
          camOff.set(-tmpT.x * 18 + 10, 13, -tmpT.z * 18 + 10);
        } else if (idx === 7 || idx === 8 || idx === 9) {
          // Stages 8, 9, 10: Exit Bus -> Gathering -> Enter open Stadium Gate 3
          const u = Math.max(0, Math.min(1, (t - 0.58) / 0.19));
          cGate.getPointAt(u, tmpP); cGate.getTangentAt(u, tmpT);
          if (charR) {
            charR.visible = true;
            charR.position.set(tmpP.x, 0.22, tmpP.z);
            charR.rotation.y = Math.atan2(tmpT.x, tmpT.z);
            this.walkPhase += dt * 11 * this.sim.speed;
            this._setCharPose('walk', this.walkPhase, nowSec);
          }
          focusP.copy(tmpP);
          camOff.set(12, 8.5, 11);
        } else if (idx === 10) {
          // Stage 11: Walk to highlighted college seating block & sit
          const u = Math.max(0, Math.min(1, (t - 0.77) / 0.10));
          this.highlightGraduateCollegeSeats(this.activeProfile, { aerialFirst: false });
          cSeat.getPointAt(Math.min(1, u * 1.25), tmpP);
          cSeat.getTangentAt(Math.min(1, u * 1.25), tmpT);
          if (charR) {
            charR.visible = true;
            charR.position.set(tmpP.x, 0.35, tmpP.z);
            if (u < 0.78) {
              charR.rotation.y = Math.atan2(tmpT.x, tmpT.z);
              this.walkPhase += dt * 11 * this.sim.speed;
              this._setCharPose('walk', this.walkPhase, nowSec);
            } else {
              charR.rotation.y = -Math.PI / 2;
              this._setCharPose('sit', 0, nowSec);
            }
          }
          focusP.copy(tmpP);
          camOff.set(12, 9, 12);
        } else {
          // Stage 12: Graduation Procession to KFUPath Stage!
          const u = Math.max(0, Math.min(1, (t - 0.87) / 0.13));
          cProc.getPointAt(u, tmpP); cProc.getTangentAt(u, tmpT);
          if (charR) {
            charR.visible = true;
            charR.position.set(tmpP.x, tmpP.y, tmpP.z);
            if (u > 0.48 && u < 0.68) {
              charR.rotation.y = Math.PI / 2;
              this._setCharPose('celebrate', 0, nowSec);
            } else {
              charR.rotation.y = Math.atan2(tmpT.x, tmpT.z);
              this.walkPhase += dt * 11 * this.sim.speed;
              this._setCharPose('walk', this.walkPhase, nowSec);
            }
          }
          focusP.copy(tmpP);
          camOff.set(11, 7.5, 11);
        }
      } else if (this.sim.curves && this.sim.curves.main) {
        const c = this.sim.curves.main;
        const u = Math.max(0, Math.min(1, t));
        c.getPointAt(u, tmpP); c.getTangentAt(u, tmpT);

        if (this.sim.type === 'parking-drive') {
          this.carMesh.visible = true;
          const driveU = Math.min(1, u / 0.82);
          c.getPointAt(driveU, tmpP); c.getTangentAt(driveU, tmpT);
          this.carMesh.position.set(tmpP.x, 0.22, tmpP.z);
          this.carMesh.rotation.y = Math.atan2(tmpT.x, tmpT.z);
          if (charR) {
            if (u > 0.82) {
              charR.visible = true;
              charR.position.set(tmpP.x + 2.2, 0.22, tmpP.z + (u - 0.82) * 10);
              this.walkPhase += dt * 10 * this.sim.speed;
              this._setCharPose('walk', this.walkPhase, nowSec);
            } else {
              charR.visible = false;
            }
          }
          focusP.copy(tmpP);
          camOff.set(-tmpT.x * 16 + 8, 12, -tmpT.z * 16 + 8);
        } else if (this.sim.type === 'shuttle-ride') {
          this.carMesh.visible = false;
          if (busR) {
            busR.position.set(tmpP.x, 0.22, tmpP.z);
            busR.rotation.y = Math.atan2(tmpT.x, tmpT.z);
            this.wheelAngle += dt * 9 * this.sim.speed;
            this.rig.busWheels.forEach((w) => { w.rotation.x = this.wheelAngle; });
          }
          if (charR) {
            charR.visible = (u < 0.14 || u > 0.88);
            if (charR.visible) {
              charR.position.set(tmpP.x + 2.4, 0.22, tmpP.z);
              this._setCharPose(u < 0.14 ? 'idle' : 'walk', this.walkPhase, nowSec);
            }
          }
          focusP.copy(tmpP);
          camOff.set(16, 13, 16);
        } else {
          // Walking / Gate / Rehearsal / Seat / Procession
          this.carMesh.visible = false;
          if (charR) {
            charR.visible = true;
            charR.position.set(tmpP.x, tmpP.y, tmpP.z);
            if (this.sim.type === 'procession' && u > 0.48 && u < 0.68) {
              charR.rotation.y = Math.PI / 2;
              this._setCharPose('celebrate', 0, nowSec);
            } else if ((this.sim.type === 'find-seat' || this.sim.type === 'rehearsal') && u > 0.88) {
              charR.rotation.y = -Math.PI / 2;
              this._setCharPose('sit', 0, nowSec);
            } else {
              charR.rotation.y = Math.atan2(tmpT.x, tmpT.z);
              this.walkPhase += dt * 11 * this.sim.speed;
              this._setCharPose('walk', this.walkPhase, nowSec);
            }
          }
          focusP.copy(tmpP);
          camOff.set(11, 8.5, 11);
        }
      }

      if (this.camMode === 'follow') {
        this.desiredTarget.set(focusP.x, focusP.y + 1.4, focusP.z);
        this.desiredCam.set(focusP.x + camOff.x, Math.max(4.5, camOff.y), focusP.z + camOff.z);
      } else if (this.camMode === 'fpv-seat' && this.sim.type === 'procession' && charR) {
        // First-person procession view facing forward along procession
        this.desiredCam.set(charR.position.x, charR.position.y + 1.75, charR.position.z);
        this.desiredTarget.set(charR.position.x - 10, charR.position.y + 2.0, -14.0);
      }

      if (this.sim.onUpdate) {
        this.sim.onUpdate({ t, stageIdx: this.sim.stageIdx, stageInfo, playing: this.sim.playing });
      }
    }

    // ==================== INPUT CONTROLS (DESKTOP + MOBILE TOUCH + RAYCAST) ====================
    _wireControls() {
      const dom = this.renderer.domElement;
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let dragging = false, isPan = false, moved = 0, lastX = 0, lastY = 0, pinchDist = 0;

      dom.addEventListener('contextmenu', (e) => e.preventDefault());

      dom.addEventListener('pointerdown', (e) => {
        if (!this.manualControlsEnabled && this.camMode !== 'explore') return;
        if (e.pointerType === 'touch') return;
        dragging = true;
        isPan = (e.button === 2 || e.shiftKey);
        moved = 0;
        lastX = e.clientX; lastY = e.clientY;
      });

      global.addEventListener('pointermove', (e) => {
        if (!dragging || e.pointerType === 'touch') return;
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        lastX = e.clientX; lastY = e.clientY;
        moved += Math.hypot(dx, dy);

        if (this.camMode === 'explore') {
          this.exploreYaw -= dx * 0.0055;
          this.explorePitch = Math.max(-0.55, Math.min(0.65, this.explorePitch - dy * 0.0045));
          return;
        }
        if (isPan) {
          this.camMode = 'orbit';
          const panSpd = this.orbitDist * 0.0018;
          const right = new THREE.Vector3(Math.cos(this.orbitYaw), 0, -Math.sin(this.orbitYaw));
          const fwd = new THREE.Vector3(-Math.sin(this.orbitYaw), 0, -Math.cos(this.orbitYaw));
          this.desiredTarget.addScaledVector(right, -dx * panSpd);
          this.desiredTarget.addScaledVector(fwd, dy * panSpd);
          this.applyOrbitCam();
        } else {
          this.camMode = 'orbit';
          this.orbitYaw -= dx * 0.0075;
          this.orbitPitch = Math.max(0.14, Math.min(1.48, this.orbitPitch + dy * 0.0065));
          this.applyOrbitCam();
        }
      });

      global.addEventListener('pointerup', (e) => {
        if (!dragging) return;
        dragging = false;
        if (moved < 6 && this.glbRoot && this.camMode !== 'explore') {
          // Raycast click-to-select building/entrance/gate/parking!
          const rect = dom.getBoundingClientRect();
          if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
            pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            raycaster.setFromCamera(pointer, this.camera);
            const hits = raycaster.intersectObjects(this.glbRoot.children, true);
            if (hits.length > 0) {
              const hitPt = hits[0].point;
              let bestId = null, bestD = 26;
              for (const [id, lm] of Object.entries(LANDMARKS)) {
                const dist = Math.hypot(hitPt.x - lm.pos[0], hitPt.z - lm.pos[2]);
                if (dist < bestD) { bestD = dist; bestId = id; }
              }
              if (bestId) this.showLandmark(bestId);
            }
          }
        }
      });

      dom.addEventListener('wheel', (e) => {
        if (!this.manualControlsEnabled || this.camMode === 'explore') return;
        e.preventDefault();
        this.zoom(e.deltaY * 0.045);
      }, { passive: false });

      // Mobile Touch: 1-finger orbit/look, 2-finger pinch-zoom
      dom.addEventListener('touchstart', (e) => {
        if (!this.manualControlsEnabled && this.camMode !== 'explore') return;
        if (e.touches.length === 1) {
          dragging = true; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
        } else if (e.touches.length === 2) {
          dragging = false;
          pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        }
      }, { passive: true });

      dom.addEventListener('touchmove', (e) => {
        if (e.touches.length === 1 && dragging) {
          const dx = e.touches[0].clientX - lastX, dy = e.touches[0].clientY - lastY;
          lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
          if (this.camMode === 'explore') {
            this.exploreYaw -= dx * 0.006;
            this.explorePitch = Math.max(-0.55, Math.min(0.65, this.explorePitch - dy * 0.005));
          } else {
            this.camMode = 'orbit';
            this.orbitYaw -= dx * 0.008;
            this.orbitPitch = Math.max(0.16, Math.min(1.46, this.orbitPitch + dy * 0.007));
            this.applyOrbitCam();
          }
        } else if (e.touches.length === 2 && this.camMode !== 'explore') {
          const nd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          if (pinchDist > 0) this.zoom(-(nd - pinchDist) * 0.16);
          pinchDist = nd;
        }
      }, { passive: true });

      dom.addEventListener('touchend', () => { dragging = false; pinchDist = 0; });

      // Keyboard WASD / Arrows for GeoGuessr exploration
      global.addEventListener('keydown', (e) => {
        if (this.camMode !== 'explore') return;
        const k = e.key.toLowerCase();
        if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
          this.keys[k] = true;
          e.preventDefault();
        }
      });
      global.addEventListener('keyup', (e) => {
        this.keys[e.key.toLowerCase()] = false;
      });
      global.addEventListener('resize', () => this.resize());
    }

    // ==================== MAIN ANIMATION LOOP ====================
    _startLoop() {
      const dummy = new THREE.Object3D();
      const tmpP = new THREE.Vector3();
      const tmpT = new THREE.Vector3();

      const tick = () => {
        this.rafId = requestAnimationFrame(tick);
        const dt = Math.min(0.05, this.clock.getDelta());
        this.simClockSec += dt;
        const nowSec = performance.now() * 0.001;

        // Skip rendering if not attached to a visible DOM host
        if (!this.hostEl || this.hostEl.offsetParent === null) return;

        if (this.mixer) this.mixer.update(dt);

        // 1. Update 54-Bus Shared-Clock Fleet
        if (this.fleetInstanced && this.fleetCurve) {
          for (let i = 0; i < this.fleetData.length; i++) {
            const b = this.fleetData[i];
            const u = (b.offset + this.simClockSec * b.speed) % 1.0;
            this.fleetCurve.getPointAt(u, tmpP);
            this.fleetCurve.getTangentAt(u, tmpT);
            dummy.position.copy(tmpP);
            dummy.rotation.set(0, Math.atan2(tmpT.x, tmpT.z), 0);
            dummy.updateMatrix();
            this.fleetInstanced.setMatrixAt(i, dummy.matrix);
          }
          this.fleetInstanced.instanceMatrix.needsUpdate = true;
        }

        // 2. Animate Lime-Green Directional Chevrons & Pulsing Beacon
        if (this.navGroup && this.navGroup.visible) {
          for (const ch of this.chevrons) {
            const u = (ch.offset + nowSec * 0.24) % 1.0;
            ch.curve.getPointAt(u, tmpP);
            ch.curve.getTangentAt(u, tmpT);
            ch.mesh.position.set(tmpP.x, tmpP.y + 0.45, tmpP.z);
            ch.mesh.lookAt(tmpP.x + tmpT.x, tmpP.y + 0.45, tmpP.z + tmpT.z);
          }
        }
        if (this.pulseRing && this.pulseRing.visible) {
          const s = 1.0 + Math.sin(nowSec * 4.5) * 0.24;
          this.pulseRing.scale.set(s, s, 1);
        }
        if (this.highlightMesh && this.highlightMesh.visible) {
          const s = 1.0 + Math.sin(nowSec * 3.2) * 0.14;
          this.highlightMesh.scale.set(s, s, 1);
        }

        // 3. Advance Active Simulation
        if (this.sim.active) {
          if (this.sim.playing) {
            const rate = this.sim.type === 'full-journey' ? 0.016 : 0.055;
            this.sim.t += dt * rate * this.sim.speed;
            if (this.sim.t >= 1.0) {
              this.sim.t = 1.0;
              this.sim.playing = false;
              if (this.sim.onComplete) this.sim.onComplete();
            }
          }
          this._applySimPose(this.sim.t, dt);
        }

        // 4. Camera Update (GeoGuessr Explore vs Smooth Lerp)
        if (this.camMode === 'explore') {
          let fwdInput = this.touchMove.fwd;
          let turnInput = this.touchMove.turn;
          if (this.keys['w'] || this.keys['arrowup']) fwdInput += 1;
          if (this.keys['s'] || this.keys['arrowdown']) fwdInput -= 1;
          if (this.keys['a'] || this.keys['arrowleft']) turnInput += 1;
          if (this.keys['d'] || this.keys['arrowright']) turnInput -= 1;

          this.exploreYaw += turnInput * dt * 1.9;
          if (Math.abs(fwdInput) > 0.01) {
            const step = fwdInput * dt * 14.0;
            const nx = this.explorePos.x + Math.sin(this.exploreYaw) * step;
            const nz = this.explorePos.z + Math.cos(this.exploreYaw) * step;
            if (isWalkablePosition(nx, nz)) {
              this.explorePos.x = nx;
              this.explorePos.z = nz;
            }
          }
          this.camera.position.copy(this.explorePos);
          const lx = this.explorePos.x + Math.sin(this.exploreYaw) * Math.cos(this.explorePitch) * 10;
          const ly = this.explorePos.y + Math.sin(this.explorePitch) * 10;
          const lz = this.explorePos.z + Math.cos(this.exploreYaw) * Math.cos(this.explorePitch) * 10;
          this.camera.lookAt(lx, ly, lz);
        } else {
          this.camera.position.lerp(this.desiredCam, 0.09);
          this.camTarget.lerp(this.desiredTarget, 0.11);
          this.camera.lookAt(this.camTarget);
        }

        this.renderer.render(this.scene, this.camera);
        this._updateLabels();
      };
      tick();
    }

    _updateLabels() {
      if (!this.labelsContainer || !this.pinEls.length || !this.hostEl) return;
      if (this.camMode === 'explore' || this.sim.active) {
        this.pinEls.forEach((p) => { p.el.style.display = 'none'; });
        return;
      }
      const cw = this.hostEl.clientWidth || 600;
      const ch = this.hostEl.clientHeight || 400;
      const ar = this.isAr();
      const placed = [];
      for (const item of this.pinEls) {
        const p = item.vec.clone().project(this.camera);
        if (p.z > 1 || p.z < -1) { item.el.style.display = 'none'; continue; }
        const x = (p.x * 0.5 + 0.5) * cw;
        const y = (-p.y * 0.5 + 0.5) * ch;
        if (x < 56 || x > cw - 56 || y < 44 || y > ch - 54) {
          item.el.style.display = 'none';
          continue;
        }
        // Prevent overlapping HTML labels
        const overlaps = placed.some((b) => Math.abs(b.x - x) < 126 && Math.abs(b.y - y) < 30);
        if (overlaps) {
          item.el.style.display = 'none';
          continue;
        }
        placed.push({ x, y });
        item.el.style.display = 'inline-flex';
        item.el.style.left = x.toFixed(1) + 'px';
        item.el.style.top = y.toFixed(1) + 'px';
        item.el.textContent = ar ? item.lm.ar : item.lm.en;
      }
    }
  }

  global.KFUPM_LANDMARKS = LANDMARKS;
  global.KFUPM_SEAT_BLOCKS = SEAT_BLOCKS;
  global.KFUPM_FULL_JOURNEY_STAGES = FULL_JOURNEY_STAGES;
  global.kfupmEngine = new KFUPMCampusEngine();
  global.getGraduateParkingType = getGraduateParkingType;
})(window);

/* ==========================================================================
   KFUPath V12 — Shared Three.js 3D Campus, 54-Bus Intelligent Shuttle &
   Synchronized Cinematic Camera Engine
   Uses the completed Blender model: ./assets/kfupm_campus_map.glb
   Single shared WebGL renderer + lazy-loaded GLB reused across all stations,
   full-screen 12-stage journey, Guest Experience, and 3D Campus Map.
   ========================================================================== */
(function (global) {
  'use strict';

  const GLB_URL = './assets/kfupm_campus_map.glb?v=15.0';
  const GLB_CACHE_NAME = 'kfupath-glb-cache-v13';

  // Explicit Camera Controller States
  const CAM_STATE = {
    CINEMATIC_FOLLOW: 'cinematic-follow',
    FREE_EXPLORATION: 'free-exploration',
    DESTINATION_FOCUS: 'destination-focus',
    FPV_SEAT: 'fpv-seat',
    EXPLORE_WALK: 'explore-walk',
    BUS_TRACK: 'bus-track'
  };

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
      ar: 'محطة حافلات موقف 59', en: 'Parking 59 Shuttle Station',
      dest_ar: 'الاستاد الرياضي (البوابة 3)', dest_en: 'Graduation Stadium (East Hub)',
      info_ar: 'محطة انتظار مكيفة لنقل الخريجين والضيوف من مبنى المواقف 59 إلى الاستاد.',
      info_en: 'Glass-enclosed shuttle shelter serving Parking 59 toward the Stadium.'
    },
    'bus-stop-p2': {
      id: 'bus-stop-p2', category: 'bus_shelter',
      nodeName: 'BusStation_02_Parking2_Platform',
      pos: [76.2, 2.2, 37.0], cam: [94, 14, 54], pin: '',
      ar: 'محطة حافلات المواقف P2', en: 'Parking P2 Shuttle Station',
      dest_ar: 'الاستاد الرياضي (البوابة 3)', dest_en: 'Graduation Stadium (East Hub)',
      info_ar: 'محطة انتظار مكيفة تخدم المواقف الخارجية P2 باتجاه الاستاد.',
      info_en: 'Glass-enclosed shuttle shelter serving Outdoor Parking P2 toward the Stadium.'
    },
    'bus-stop-stadium': {
      id: 'bus-stop-stadium', category: 'bus_shelter',
      nodeName: 'BusStation_03_StadiumEast_Platform',
      pos: [62.5, 2.2, -14.0], cam: [84, 16, 4], pin: '',
      ar: 'محطة نزول الاستاد (البوابة 3)', en: 'Stadium East Shuttle Hub',
      dest_ar: 'العودة للمواقف 59 و P2', dest_en: 'Return to Parking 59 & P2',
      info_ar: 'نقطة النزول والركوب الرئيسية للحافلات الترددية أمام البوابة الشرقية للاستاد.',
      info_en: 'Main shuttle drop-off & return hub directly outside Stadium East Gate 3.'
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
      info_en: 'Iconic KFUPM landmark and post-ceremony meeting point.'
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
      nodeName: 'Building_54_RoofScreen',
      pos: [91, 6.0, -14], cam: [63, 15.5, -14], pin: '',
      ar: 'مبنى 54 — استلام الزي وتجمع الطلاب', en: 'Building 54 — Gown Collection & Male Gathering',
      info_ar: 'مبنى 54 (شرق الاستاد) لاستلام زي التخرج وتجمع الخريجين قبل التوجه للبوابة الشرقية 3.',
      info_en: 'Building 54 (East of Stadium) for graduation attire collection and male graduates gathering prior to East Gate 3.'
    },
    'b60': {
      id: 'b60', category: 'building',
      nodeName: 'Building_60_EntryCanopy',
      pos: [88, 5.0, 35.5], cam: [62, 14.5, 35.5], pin: '',
      ar: 'مبنى 60 — استلام الزي وتجمع الطالبات', en: 'Building 60 — Gown Collection & Female Gathering',
      info_ar: 'مبنى 60 (شرق الحرم) لاستلام زي التخرج وتجمع الخريجات قبل التوجه للبوابة الشرقية 3.',
      info_en: 'Building 60 (East Campus) for graduation attire collection and female graduates gathering prior to East Gate 3.'
    }
  };

  // ==================== CONFIGURABLE 54-BUS INTELLIGENT SHUTTLE SYSTEM ====================
  // All waypoints stay strictly on modeled asphalt boulevards (z=36, x=66, z=-64, x=-72)
  // and pull cleanly into the 3 modeled shelter bays without touching buildings/trees/mountain.
  const BUS_SIM_CONFIG = {
    totalBuses: 54,
    visibleBusLimit: 15, // Distributed realistic visible low-poly models (zero overlap)
    cruiseSpeedUnitsPerSec: 10.2, // World units/sec along boulevard
    approachSlowdownDist: 18.0,
    safeFollowingGap: 11.5, // Minimum bumper-to-bumper safe center spacing (bus length ~5.2u)
    slowdownGap: 19.0, // Begin decelerating when approaching a slower or stopped bus ahead
    queueStopGap: 10.5, // Stop cleanly behind an occupied station bay
    maxAccel: 5.5,
    maxDecel: 11.5,
    dwellMinSec: 15,
    dwellMaxSec: 28,
    minStationHeadwaySec: 85, // Realistic staggered headway (~1.5-2 min) so buses never bunch up
    stations: {
      'bus-stop-p4f': {
        id: 'bus-stop-p4f',
        name_ar: 'محطة حافلات موقف 59',
        name_en: 'Parking 59 Shuttle Station',
        dest_ar: 'الاستاد الرياضي (البوابة 3)',
        dest_en: 'Graduation Stadium',
        boardPos: [-74.0, 3.6, 44.9],
        boardRotY: Math.PI * 0.25,
        stopCoord: [-72, 0.22, 39.5],
        loopU: 0.0
      },
      'bus-stop-p2': {
        id: 'bus-stop-p2',
        name_ar: 'محطة حافلات المواقف P2',
        name_en: 'Parking P2 Shuttle Station',
        dest_ar: 'الاستاد الرياضي (البوابة 3)',
        dest_en: 'Graduation Stadium',
        boardPos: [76.2, 3.6, 37.0],
        boardRotY: -Math.PI * 0.5,
        stopCoord: [69.0, 0.22, 36.0],
        loopU: 0.28
      },
      'bus-stop-stadium': {
        id: 'bus-stop-stadium',
        name_ar: 'محطة الاستاد (البوابة 3)',
        name_en: 'Stadium East Shuttle Hub',
        dest_ar: 'موقف 59 والمواقف P2',
        dest_en: 'Parking 59 & P2',
        boardPos: [62.5, 3.6, -14.0],
        boardRotY: Math.PI * 0.5,
        stopCoord: [66.0, 0.22, -14.0],
        loopU: 0.42
      }
    },
    routes: [
      {
        id: 'BLUE',
        count: 18,
        laneOffset: 1.65,
        accentHex: '#2563EB',
        name_ar: 'خط الضيوف (موقف 59 ← الاستاد)',
        name_en: 'Guest Blue Line (P59 → Stadium)',
        dest_ar: 'الاستاد الرياضي',
        dest_en: 'Graduation Stadium',
        dwellSec: 18,
        speedFactor: 1.0,
        // Strictly on Boulevard_South (z=36), Boulevard_East (x=66), Boulevard_North (z=-64), Boulevard_West (x=-72)
        waypoints: [
          [-72, 0.22, 39.5], [-72, 0.22, 36], [-32, 0.22, 36], [18, 0.22, 36],
          [66, 0.22, 36], [66, 0.22, 12], [66, 0.22, -14], [66, 0.22, -40],
          [66, 0.22, -64], [18, 0.22, -64], [-32, 0.22, -64], [-72, 0.22, -64],
          [-72, 0.22, -14], [-72, 0.22, 16]
        ],
        stops: [
          { stationId: 'bus-stop-p4f', wpIdx: 0 },
          { stationId: 'bus-stop-stadium', wpIdx: 6 }
        ]
      },
      {
        id: 'GREEN',
        count: 18,
        laneOffset: -1.65,
        accentHex: '#16A34A',
        name_ar: 'خط الخريجين (موقف 59 ← الاستاد)',
        name_en: 'Graduate Green Line (P59 → Stadium)',
        dest_ar: 'الاستاد الرياضي',
        dest_en: 'Graduation Stadium',
        dwellSec: 16,
        speedFactor: 1.06,
        waypoints: [
          [-72, 0.22, 39.5], [-72, 0.22, 36], [-24, 0.22, 36], [28, 0.22, 36],
          [66, 0.22, 36], [66, 0.22, 10], [66, 0.22, -14], [66, 0.22, -42],
          [66, 0.22, -64], [14, 0.22, -64], [-38, 0.22, -64], [-72, 0.22, -64],
          [-72, 0.22, -10], [-72, 0.22, 18]
        ],
        stops: [
          { stationId: 'bus-stop-p4f', wpIdx: 0 },
          { stationId: 'bus-stop-stadium', wpIdx: 6 }
        ]
      },
      {
        id: 'PINK',
        count: 18,
        laneOffset: 0.0,
        accentHex: '#EC4899',
        name_ar: 'خط المواقف P2 (P2 ← الاستاد)',
        name_en: 'Parking P2 Line (P2 → Stadium)',
        dest_ar: 'الاستاد الرياضي',
        dest_en: 'Graduation Stadium',
        dwellSec: 20,
        speedFactor: 0.96,
        // Outer loop serving Outdoor P2 shelter + Stadium East + P59
        waypoints: [
          [69.0, 0.22, 36.0], [66, 0.22, 36], [66, 0.22, 12], [66, 0.22, -14],
          [66, 0.22, -42], [66, 0.22, -64], [10, 0.22, -64], [-40, 0.22, -64],
          [-72, 0.22, -64], [-72, 0.22, -14], [-72, 0.22, 36], [-20, 0.22, 36],
          [32, 0.22, 36]
        ],
        stops: [
          { stationId: 'bus-stop-p2', wpIdx: 0 },
          { stationId: 'bus-stop-stadium', wpIdx: 3 },
          { stationId: 'bus-stop-p4f', wpIdx: 10 }
        ]
      }
    ]
  };

  // Exact 24 Graduate Seating Block centers verified from kfupm_campus_map.glb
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

  function getGraduateParkingType(profile) {
    if (!profile) return 'parking-4f';
    const raw = `${profile.parking_lot || ''} ${profile.parking_ar || ''} ${profile.parking_en || ''} ${profile.gender || ''}`.toLowerCase();
    if (profile.gender === 'female' || raw.includes('p2') || raw.includes('outdoor') || raw.includes('المدارس') || raw.includes('900')) {
      return 'parking-outdoor';
    }
    return 'parking-4f';
  }

  function getRouteWaypoints(routeKey, profile) {
    const gender = (profile && profile.gender === 'female') ? 'female' : 'male';
    const colCode = (profile && profile.college_code && SEAT_BLOCKS[gender][profile.college_code]) ? profile.college_code : 'CCM';
    const seatInfo = SEAT_BLOCKS[gender][colCode];
    const parkType = getGraduateParkingType(profile);
    const isOutdoor = parkType === 'parking-outdoor';

    if (routeKey === 'parking-drive') {
      if (isOutdoor) {
        return [[97, 0.35, 118], [97, 0.35, 86], [97, 0.35, 64], [97, 0.35, 52], [93, 0.35, 47]];
      }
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
        return [[72, 0.35, 37], [66, 0.35, 36], [66, 0.35, 16], [66, 0.35, -4], [64.5, 0.35, -14]];
      }
      return [
        [-72, 0.35, 41], [-72, 0.35, 36], [-36, 0.35, 36], [10, 0.35, 36],
        [66, 0.35, 36], [66, 0.35, 10], [66, 0.35, -14], [64.5, 0.35, -14]
      ];
    }

    if (routeKey === 'gate-entry') {
      return [[62.5, 0.35, -14.0], [57.9, 0.35, -14.0], [46.0, 0.35, -14.0], [33.9, 0.35, -14.0], [22.0, 0.35, -14.0]];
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
    if (routeKey === 'guest-park-59') {
      return [[36, 0.35, -134], [36, 0.35, -108], [36, 0.35, -64], [-72, 0.35, -64], [-72, 0.35, 36], [-86, 0.35, 46], [-96, 0.35, 50]];
    }
    if (routeKey === 'guest-park-p2') {
      return [[97, 0.35, 118], [97, 0.35, 86], [97, 0.35, 64], [97, 0.35, 52], [93, 0.35, 47]];
    }
    if (routeKey === 'guest-park-pacc') {
      return [[97, 0.35, 118], [97, 0.35, 86], [66, 0.35, 36], [14, 0.35, 36], [-12, 0.35, 34]];
    }
    if (routeKey === 'guest-gate-1-fpv' || routeKey === 'guest-gate-1-tpv') {
      return [[-72, 0.35, -14], [-62, 0.35, -14], [-51, 0.35, -14], [-40, 0.35, -14], [-31, 0.35, -14]];
    }
    if (routeKey === 'guest-gate-2-fpv' || routeKey === 'guest-gate-2-tpv') {
      return [[12, 0.35, -66], [12, 0.35, -56], [12, 0.35, -45], [12, 0.35, -34], [12, 0.35, -24]];
    }
    if (routeKey === 'guest-gate-4-fpv' || routeKey === 'guest-gate-4-tpv' || routeKey === 'guest-accessible-cart') {
      return [[-12, 0.35, 38], [-12, 0.35, 28], [-12, 0.35, 17], [-12, 0.35, 6], [-12, 0.35, -3]];
    }
    if (routeKey === 'guest-meeting-walk') {
      return [[62.5, 0.35, -14], [62.5, 0.35, -48], [10, 0.35, -64], [-46, 0.35, -64], [-74, 0.35, -74]];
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
      const zSign = gender === 'female' ? -1 : 1;
      return [
        [seatInfo.center[0], 0.35, seatInfo.center[2]],
        [seatInfo.center[0], 0.35, -14.0],
        [-17.5, 0.35, -14.0],
        [-19.8, 0.35, -14.0 + zSign * 3.8],
        [-21.2, 0.85, -14.0],
        [-19.8, 0.35, -14.0 - zSign * 5.2],
        [-28.0, 0.35, -14.0 - zSign * 5.2],
        [-38.3, 0.35, -14.0]
      ];
    }
    return [[62.5, 0.35, -14.0], [33.9, 0.35, -14.0]];
  }

  // ==================== 12-STAGE FULL GRADUATION JOURNEY DEFINITION ====================
  const FULL_JOURNEY_STAGES = [
    { id: 1,  t0: 0.00, t1: 0.09, mode: 'car',   pathKey: 'parking-drive',
      ar: '1. دخول جامعة الملك فهد بالسيارة', en: '1. Enter KFUPM by Car',
      desc_ar: 'تعبر سيارتك بوابة جامعة الملك فهد للبترول والمعادن الرئيسية.', desc_en: 'Drive beneath the iconic KFUPM university entrance gate.' },
    { id: 2,  t0: 0.09, t1: 0.21, mode: 'car',   pathKey: 'parking-drive',
      ar: '2. القيادة إلى الموقف المخصص', en: '2. Drive to Assigned Parking',
      desc_ar: 'تتجه السيارة عبر الشوارع الداخلية نحو الموقف المخصص لك.', desc_en: 'Follow campus boulevards directly to your assigned parking facility.' },
    { id: 3,  t0: 0.21, t1: 0.26, mode: 'exit_car', pathKey: 'parking-walk-to-bus',
      ar: '3. النزول من السيارة', en: '3. Exit the Vehicle',
      desc_ar: 'يوقف الخريج سيارته ويترجل باتجاه ممر المشاة.', desc_en: 'Park safely and step out of the vehicle onto the pedestrian walkway.' },
    { id: 4,  t0: 0.26, t1: 0.34, mode: 'walk',  pathKey: 'parking-walk-to-bus',
      ar: '4. المشي إلى محطة الحافلة', en: '4. Walk to Bus Waiting Station',
      desc_ar: 'يسير الخريج على الرصيف نحو محطة الحافلة الترددية المكيفة.', desc_en: 'Walk along the sidewalk to the glass-enclosed shuttle shelter.' },
    { id: 5,  t0: 0.34, t1: 0.40, mode: 'wait',  pathKey: 'shuttle-ride',
      ar: '5. انتظار الحافلة الترددية', en: '5. Wait for the Shuttle Bus',
      desc_ar: 'تصل الحافلة الترددية إلى المحطة وفق الجدول التشغيلي المحاكى.', desc_en: 'Wait inside the shelter as your KFUPM shuttle bus approaches.' },
    { id: 6,  t0: 0.40, t1: 0.44, mode: 'board', pathKey: 'shuttle-ride',
      ar: '6. صعود الحافلة الترددية', en: '6. Board the Shuttle Bus',
      desc_ar: 'يصعد الخريج إلى الحافلة الترددية المتجهة إلى الاستاد.', desc_en: 'Board the KFUPM shuttle bus heading toward the graduation stadium.' },
    { id: 7,  t0: 0.44, t1: 0.58, mode: 'bus',   pathKey: 'shuttle-ride',
      ar: '7. رحلة الحافلة نحو الاستاد', en: '7. Travel Toward the Stadium',
      desc_ar: 'تنطلق الحافلة عبر شارع الجامعة الرئيسي نحو نقطة نزول الاستاد.', desc_en: 'Ride along the campus boulevard toward Stadium East Drop-Off.' },
    { id: 8,  t0: 0.58, t1: 0.62, mode: 'exit_bus', pathKey: 'gate-entry',
      ar: '8. النزول في محطة الاستاد', en: '8. Exit at Stadium Drop-Off',
      desc_ar: 'ينزل الخريج عند محطة الاستاد الشرقية أمام البوابة 3.', desc_en: 'Step off the shuttle at the Stadium East Bus Hub outside Gate 3.' },
    { id: 9,  t0: 0.62, t1: 0.68, mode: 'walk',  pathKey: 'gate-entry',
      ar: '9. التوجه لنقطة التجمع', en: '9. Walk to Gathering Area',
      desc_ar: 'يتجه الخريج إلى نقطة التجمع والاصطفاف مع زملاء الكلية.', desc_en: 'Walk to the graduate gathering plaza to line up with your college.' },
    { id: 10, t0: 0.68, t1: 0.77, mode: 'walk',  pathKey: 'gate-entry',
      ar: '10. الدخول عبر بوابة الاستاد 3', en: '10. Enter Through Stadium Gate 3',
      desc_ar: 'يعبر الخريج الممر المفتوح للبوابة الشرقية 3 إلى داخل الملعب.', desc_en: 'Walk through the open East Gate 3 passageway into the stadium interior.' },
    { id: 11, t0: 0.77, t1: 0.87, mode: 'seat',  pathKey: 'find-seat',
      ar: '11. الوصول لمقعد كليتك', en: '11. Find Your College Seating Block',
      desc_ar: 'يتجه الخريج إلى قطاع كليته المضيء ويجلس مواجهاً لمنصة KFUPath.', desc_en: 'Walk to your highlighted college seating block facing the KFUPath stage.' },
    { id: 12, t0: 0.87, t1: 1.00, mode: 'procession', pathKey: 'procession',
      ar: '12. مسيرة التخرج إلى المنصة', en: '12. Experience the Graduation Procession',
      desc_ar: 'تبدأ مسيرة التخرج الرسمية نحو منصة KFUPath للاحتفال بيومك!', desc_en: 'March in the official graduation procession toward the KFUPath stage!' }
  ];

  // ==================== COLLISION BOXES FOR GEO-GUESSR EXPLORATION ====================
  const SOLID_BOXES = [
    { minX: -120, maxX: -84, minZ: 35, maxZ: 67 },
    { minX: 52,   maxX: 132, minZ: -122, maxZ: -38 },
    { minX: -95,  maxX: -79, minZ: -95, maxZ: -79 }
  ];

  function isWalkablePosition(x, z) {
    if (x < -140 || x > 140 || z < -135 || z > 125) return false;
    for (const b of SOLID_BOXES) {
      if (x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ) return false;
    }
    const dx = x - 0, dz = z - (-14);
    const rOuter = (dx * dx) / (55 * 55) + (dz * dz) / (36.5 * 36.5);
    const rInner = (dx * dx) / (34.5 * 34.5) + (dz * dz) / (21.5 * 21.5);
    if (rOuter < 1.0 && rInner > 1.0) {
      const inGate1 = (x < -33 && x > -64 && Math.abs(z - (-14)) < 3.6);
      const inGate2 = (z < -30 && z > -58 && Math.abs(x - 12) < 3.6);
      const inGate3 = (x > 31  && x < 60  && Math.abs(z - (-14)) < 3.6);
      const inGate4 = (z > 3   && z < 30  && Math.abs(x - (-12)) < 3.6);
      const inGate5 = (z > 3   && z < 30  && Math.abs(x - 14) < 3.6);
      if (!(inGate1 || inGate2 || inGate3 || inGate4 || inGate5)) return false;
    }
    return true;
  }

  // ==================== SHARED POLYLINE DISTANCE HELPER ====================
  function buildRoutePolyline(waypoints) {
    const pts = waypoints.map((p) => ({ x: p[0], y: p[1], z: p[2] }));
    const segLens = [];
    const cumLens = [0];
    let total = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      segLens.push(len);
      total += len;
      cumLens.push(total);
    }
    return { pts, segLens, cumLens, total };
  }

  function samplePolyline(poly, dist) {
    const d = ((dist % poly.total) + poly.total) % poly.total;
    for (let i = 0; i < poly.segLens.length; i++) {
      if (d <= poly.cumLens[i + 1] || i === poly.segLens.length - 1) {
        const segLen = Math.max(0.001, poly.segLens[i]);
        const frac = (d - poly.cumLens[i]) / segLen;
        const a = poly.pts[i];
        const b = poly.pts[(i + 1) % poly.pts.length];
        return {
          x: a.x + (b.x - a.x) * frac,
          y: a.y + (b.y - a.y) * frac,
          z: a.z + (b.z - a.z) * frac,
          dx: (b.x - a.x) / segLen,
          dz: (b.z - a.z) / segLen
        };
      }
    }
    return { x: poly.pts[0].x, y: poly.pts[0].y, z: poly.pts[0].z, dx: 1, dz: 0 };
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

      // Explicit Camera Controller State
      this.camMode = CAM_STATE.FREE_EXPLORATION;
      this.manualControlsEnabled = true;
      this._pendingSim = null;
      this._pendingTimeouts = [];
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
      this.busTrackRing = null;
      this.carMesh = null;

      // 54-Bus Intelligent Shared-Clock Shuttle Fleet
      this.simClockSec = 0;
      this.busRoutes = {};
      this.fleetData = [];
      this.visibleBusModels = [];
      this.stationBoards = {};
      this.trackedBusId = null;
      this._lastBoardUpdateSec = -10;
      this._busSharedAssets = null;

      // Simulation playback state
      this.sim = {
        active: false,
        type: null,
        playing: false,
        t: 0,
        speed: 1.0,
        stageIdx: 0,
        lastPathStageIdx: -1,
        seatsHighlighted: false,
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
      this.onSelectBusStation = null;
      this.onBusTrackChange = null;
      this.onLoadProgress = null;
      this.onLoadComplete = null;
      this.onLoadFail = null;
      this.labelsContainer = null;
      this.pinEls = [];
      this.langFn = () => (document.documentElement.lang === 'en' ? 'en' : 'ar');
      this.walkPhase = 0;
      this.wheelAngle = 0;

      // Initialize the 54-bus logical simulation immediately so Guest & Graduate views
      // can read deterministic live countdowns even before Three.js/GLB loads!
      this._init54BusLogic();
      this._startLogicClock();
    }

    setLangProvider(fn) { this.langFn = fn; }
    isAr() { return this.langFn() !== 'en'; }

    // Pure-JS 1-second background heartbeat so the 54-bus simulation stays alive
    // even when WebGL is not yet initialized (e.g., Guest page before 3D launch)
    _startLogicClock() {
      if (this._logicTimer) return;
      let lastMs = Date.now();
      this._logicTimer = setInterval(() => {
        const now = Date.now();
        const dt = Math.min(1.5, (now - lastMs) / 1000);
        lastMs = now;
        if (!this.initialized || !this.hostEl || this.hostEl.offsetParent === null) {
          this.simClockSec += dt;
          this._step54BusLogic(dt);
        }
      }, 500);
    }

    _clearPendingTimeouts() {
      while (this._pendingTimeouts.length) {
        clearTimeout(this._pendingTimeouts.pop());
      }
    }

    // ==================== 54-BUS INTELLIGENT SIMULATION LOGIC (V15 TRAFFIC & QUEUE SOLVER) ====================
    _init54BusLogic() {
      this.busRoutes = {};
      this.fleetData = [];
      let busSeq = 1;

      for (const rCfg of BUS_SIM_CONFIG.routes) {
        const poly = buildRoutePolyline(rCfg.waypoints);
        const stopDists = rCfg.stops.map((st) => ({
          stationId: st.stationId,
          dist: poly.cumLens[st.wpIdx] || 0
        }));
        const routeObj = {
          ...rCfg,
          poly,
          stopDists
        };
        this.busRoutes[rCfg.id] = routeObj;

        // Evenly stagger all 18 buses per route (~26.4u apart) so buses NEVER start overlapped
        const count = rCfg.count;
        const speed = BUS_SIM_CONFIG.cruiseSpeedUnitsPerSec * rCfg.speedFactor;
        const totalCycleDist = poly.total;
        const routePhase = rCfg.id === 'BLUE' ? 0.03 : (rCfg.id === 'GREEN' ? 0.36 : 0.69);
        const headwaySec = BUS_SIM_CONFIG.minStationHeadwaySec + (rCfg.id === 'PINK' ? 18 : 0);
        for (let k = 0; k < count && busSeq <= BUS_SIM_CONFIG.totalBuses; k++) {
          const busId = `BUS ${String(busSeq).padStart(3, '0')}`;
          const startDist = (((k / count) + routePhase) % 1.0) * totalCycleDist;
          const scheduleSlotSec = k * headwaySec + (rCfg.id === 'GREEN' ? 28 : (rCfg.id === 'PINK' ? 52 : 8));
          const dwellSec = Math.max(
            BUS_SIM_CONFIG.dwellMinSec,
            Math.min(BUS_SIM_CONFIG.dwellMaxSec, rCfg.dwellSec + (k % 5) * 2)
          );
          const sample = samplePolyline(poly, startDist);
          const lane = rCfg.laneOffset || 0;
          const nx = -sample.dz;
          const nz = sample.dx;
          this.fleetData.push({
            index: busSeq - 1,
            busId,
            routeId: rCfg.id,
            laneOffset: lane,
            accentHex: rCfg.accentHex,
            routeNameAr: rCfg.name_ar,
            routeNameEn: rCfg.name_en,
            destAr: rCfg.dest_ar,
            destEn: rCfg.dest_en,
            dist: startDist,
            baseSpeed: speed,
            currentSpeed: speed,
            dwellSec,
            dwellRemaining: 0,
            queueDelaySec: 0,
            scheduleSlotSec,
            state: 'driving', // 'driving' | 'approaching' | 'waiting_in_queue' | 'boarding' | 'dropping_off' | 'departing'
            atStationId: null,
            lastDepartedStationId: null,
            nextStationId: stopDists[0].stationId,
            etaToNextSec: 30,
            doorsOpen: 0,
            x: sample.x + nx * lane,
            y: sample.y,
            z: sample.z + nz * lane,
            heading: Math.atan2(sample.dx, sample.dz),
            wheelAngle: 0,
            visibleModel: null
          });
          busSeq++;
        }
      }
      this._step54BusLogic(0.016);
    }

    _step54BusLogic(dt) {
      const slowDist = BUS_SIM_CONFIG.approachSlowdownDist;
      const safeGap = BUS_SIM_CONFIG.safeFollowingGap;
      const slowGap = BUS_SIM_CONFIG.slowdownGap;
      const queueGap = BUS_SIM_CONFIG.queueStopGap;
      const maxAccel = BUS_SIM_CONFIG.maxAccel;
      const maxDecel = BUS_SIM_CONFIG.maxDecel;

      for (let i = 0; i < this.fleetData.length; i++) {
        const b = this.fleetData[i];
        const rt = this.busRoutes[b.routeId];
        if (!rt) continue;
        const total = rt.poly.total;

        if (b.dwellRemaining > 0) {
          // Bus is stopped at station: Boarding / Dropping Off -> Departing
          b.dwellRemaining = Math.max(0, b.dwellRemaining - dt);
          b.currentSpeed = 0;
          b.queueDelaySec = 0;
          const elapsed = b.dwellSec - b.dwellRemaining;
          const isDropoff = b.atStationId === 'bus-stop-stadium';
          if (elapsed < 1.8) {
            b.state = 'approaching';
            b.doorsOpen = Math.min(1, elapsed / 1.4);
          } else if (b.dwellRemaining > 2.4) {
            b.state = isDropoff ? 'dropping_off' : 'boarding';
            b.doorsOpen = 1;
          } else {
            b.state = 'departing';
            b.doorsOpen = Math.max(0, b.dwellRemaining / 2.4);
          }
          if (b.dwellRemaining <= 0) {
            b.lastDepartedStationId = b.atStationId;
            b.atStationId = null;
            b.state = 'departing';
            b.doorsOpen = 0;
            b.dist = (b.dist + 2.2) % total;
          }
        } else {
          // 1. Find nearest upcoming stop along route
          let bestStop = rt.stopDists[0];
          let minAhead = total;
          for (const st of rt.stopDists) {
            const ahead = (st.dist - b.dist + total) % total;
            if (ahead > 0.5 && ahead < minAhead) {
              minAhead = ahead;
              bestStop = st;
            }
          }
          b.nextStationId = bestStop.stationId;

          // 2. Check station bay occupancy (single boarding bay per station)
          const occupier = this.fleetData.find((other) => other !== b && other.atStationId === bestStop.stationId);
          const stationOccupied = Boolean(occupier);

          // 3. Inter-bus spatial collision avoidance (same-route + shared-lane buses ahead)
          const hx = Math.sin(b.heading);
          const hz = Math.cos(b.heading);
          let nearestAheadGap = Infinity;
          let aheadBusSpeed = b.baseSpeed;
          let aheadBusWaitSec = 0;

          for (let j = 0; j < this.fleetData.length; j++) {
            if (j === i) continue;
            const o = this.fleetData[j];
            if (o.routeId === b.routeId) {
              const arcGap = (o.dist - b.dist + total) % total;
              if (arcGap > 0.1 && arcGap < slowGap && arcGap < nearestAheadGap) {
                nearestAheadGap = arcGap;
                aheadBusSpeed = o.currentSpeed;
                aheadBusWaitSec = o.dwellRemaining + (o.queueDelaySec || 0);
              }
            } else {
              const dx = o.x - b.x;
              const dz = o.z - b.z;
              const distSq = dx * dx + dz * dz;
              if (distSq < slowGap * slowGap) {
                const fwd = dx * hx + dz * hz;
                const lat = Math.abs(-dx * hz + dz * hx);
                const headingDot = hx * Math.sin(o.heading) + hz * Math.cos(o.heading);
                if (fwd > 0.2 && lat < 2.6 && headingDot > 0.65 && fwd < nearestAheadGap) {
                  nearestAheadGap = fwd;
                  aheadBusSpeed = o.currentSpeed;
                  aheadBusWaitSec = o.dwellRemaining + (o.queueDelaySec || 0);
                }
              }
            }
          }

          // 4. Compute target speed with smooth deceleration & queue stopping
          let targetSpeed = b.baseSpeed;
          let queued = false;
          b.queueDelaySec = 0;

          if (stationOccupied && minAhead <= queueGap) {
            targetSpeed = 0;
            queued = true;
            b.queueDelaySec = Math.ceil(occupier.dwellRemaining + 3);
          } else if (stationOccupied && minAhead < slowDist + queueGap) {
            const ratio = Math.max(0, (minAhead - queueGap) / slowDist);
            targetSpeed = Math.min(targetSpeed, b.baseSpeed * ratio);
            b.queueDelaySec = Math.ceil(occupier.dwellRemaining * 0.85);
          } else if (minAhead < slowDist) {
            targetSpeed = Math.min(targetSpeed, b.baseSpeed * Math.max(0.22, minAhead / slowDist));
          }

          if (nearestAheadGap <= safeGap) {
            targetSpeed = 0;
            queued = true;
            b.queueDelaySec = Math.max(b.queueDelaySec, Math.ceil(aheadBusWaitSec + 4));
          } else if (nearestAheadGap < slowGap) {
            const factor = (nearestAheadGap - safeGap) / (slowGap - safeGap);
            const matchSpd = aheadBusSpeed + (b.baseSpeed - aheadBusSpeed) * factor;
            targetSpeed = Math.min(targetSpeed, Math.max(0, matchSpd));
            if (aheadBusSpeed < 0.8) {
              b.queueDelaySec = Math.max(b.queueDelaySec, Math.ceil(aheadBusWaitSec * 0.7));
            }
          }

          // Smooth acceleration / deceleration
          if (targetSpeed < b.currentSpeed) {
            b.currentSpeed = Math.max(targetSpeed, b.currentSpeed - maxDecel * dt);
          } else {
            b.currentSpeed = Math.min(targetSpeed, b.currentSpeed + maxAccel * dt);
          }
          if (targetSpeed === 0 && b.currentSpeed < 0.15) b.currentSpeed = 0;

          // Update operational state
          if (queued || (b.currentSpeed < 0.25 && (stationOccupied || nearestAheadGap <= safeGap + 1.2))) {
            b.state = 'waiting_in_queue';
          } else if (minAhead < slowDist) {
            b.state = 'approaching';
          } else if (b.lastDepartedStationId && minAhead > total - 18) {
            b.state = 'departing';
          } else {
            b.state = 'driving';
          }

          const stepDist = b.currentSpeed * dt;

          if (minAhead <= stepDist + 0.9 && bestStop.stationId !== b.lastDepartedStationId && !stationOccupied) {
            b.dist = bestStop.dist;
            b.atStationId = bestStop.stationId;
            b.dwellRemaining = b.dwellSec;
            b.currentSpeed = 0;
            b.queueDelaySec = 0;
            b.state = bestStop.stationId === 'bus-stop-stadium' ? 'dropping_off' : 'boarding';
            b.doorsOpen = 0.25;
          } else if (stepDist > 0) {
            b.dist = (b.dist + stepDist) % total;
            if (minAhead > 10.0) b.lastDepartedStationId = null;
          }

          const s = samplePolyline(rt.poly, b.dist);
          const lane = b.laneOffset || 0;
          const curbBlend = minAhead < 14 ? Math.max(0, minAhead / 14) : 1.0;
          const effLane = lane * curbBlend;
          const nx = -s.dz;
          const nz = s.dx;
          b.x = s.x + nx * effLane;
          b.y = s.y;
          b.z = s.z + nz * effLane;

          // Smooth natural corner heading interpolation
          const targetHeading = Math.atan2(s.dx, s.dz);
          let dH = targetHeading - b.heading;
          while (dH > Math.PI) dH -= Math.PI * 2;
          while (dH < -Math.PI) dH += Math.PI * 2;
          b.heading += dH * Math.min(1, dt * 7.5);

          b.wheelAngle += stepDist * 1.4;
          b.etaToNextSec = Math.max(0, Math.round((minAhead / Math.max(2.5, b.baseSpeed)) + (b.queueDelaySec || 0)));
        }
      }
    }

    // Calculate deterministic live arrivals for any bus shelter synchronized with queue delays & dwell times
    getStationArrivals(stationId, limit = 3) {
      const stInfo = BUS_SIM_CONFIG.stations[stationId] || BUS_SIM_CONFIG.stations['bus-stop-p4f'];
      const results = [];
      const bayOccupier = this.fleetData.find((x) => x.atStationId === stInfo.id);
      const bayClearDelay = bayOccupier ? Math.ceil(bayOccupier.dwellRemaining + 4) : 0;

      for (const b of this.fleetData) {
        const rt = this.busRoutes[b.routeId];
        if (!rt) continue;
        const targetStop = rt.stopDists.find((s) => s.stationId === stInfo.id);
        if (!targetStop) continue;

        let etaSec = 0;
        let arrived = false;
        if (b.atStationId === stInfo.id) {
          etaSec = 0;
          arrived = true;
        } else {
          const total = rt.poly.total;
          const distAhead = (targetStop.dist - b.dist + total) % total;
          let interDwell = 0;
          for (const inter of rt.stopDists) {
            if (inter.stationId === stInfo.id) continue;
            const dInter = (inter.dist - b.dist + total) % total;
            if (dInter > 1.0 && dInter < distAhead) {
              interDwell += b.dwellSec;
            }
          }
          const rawEta = Math.round(b.dwellRemaining + (b.queueDelaySec || 0) + (distAhead / b.baseSpeed) + interDwell);
          etaSec = Math.max(bayClearDelay > 0 ? bayClearDelay : 2, rawEta);
        }

        results.push({
          busId: b.busId,
          routeId: b.routeId,
          accentHex: b.accentHex,
          routeNameAr: b.routeNameAr,
          routeNameEn: b.routeNameEn,
          destAr: stInfo.dest_ar,
          destEn: stInfo.dest_en,
          state: b.state,
          arrived,
          etaSec,
          dwellRemaining: Math.ceil(b.dwellRemaining)
        });
      }

      results.sort((a, b) => a.etaSec - b.etaSec);
      const cleaned = [];
      let arrivedShown = false;
      let lastEta = 0;
      for (const item of results) {
        if (item.arrived) {
          if (arrivedShown) continue;
          arrivedShown = true;
          cleaned.push(item);
          lastEta = 0;
        } else {
          const minGap = cleaned.length === 0 ? Math.max(18, bayClearDelay) : 32;
          const adjEta = Math.max(item.etaSec, lastEta + minGap);
          cleaned.push({ ...item, etaSec: adjEta, arrived: false });
          lastEta = adjEta;
        }
        if (cleaned.length >= limit) break;
      }
      return {
        stationId: stInfo.id,
        name_ar: stInfo.name_ar,
        name_en: stInfo.name_en,
        dest_ar: stInfo.dest_ar,
        dest_en: stInfo.dest_en,
        arrivals: cleaned,
        totalActiveFleet: this.fleetData.length,
        simulated: true
      };
    }

    getSimulatedBusSchedule(profile) {
      const stationId = getGraduateParkingType(profile) === 'parking-outdoor' ? 'bus-stop-p2' : 'bus-stop-p4f';
      const data = this.getStationArrivals(stationId, 6);
      return data.arrivals.map((a) => ({
        busId: a.busId,
        routeId: a.routeId,
        color: a.accentHex,
        name_ar: a.routeNameAr,
        name_en: a.routeNameEn,
        etaSec: a.etaSec,
        etaMin: Math.max(1, Math.ceil(a.etaSec / 60)),
        arrived: a.arrived,
        state: a.state,
        pickup_ar: data.name_ar,
        pickup_en: data.name_en,
        dropoff_ar: data.dest_ar,
        dropoff_en: data.dest_en
      }));
    }

    getAllBuses() { return this.fleetData; }
    getBusById(busId) { return this.fleetData.find((b) => b.busId === busId) || null; }

    // ==================== THREE.JS CORE INITIALIZATION ====================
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
      this.scene.fog = new THREE.FogExp2(0x071a11, 0.0020);

      this.camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.25, 650);
      this.camTarget = new THREE.Vector3(0, 2, -14);
      this.desiredTarget = new THREE.Vector3(0, 2, -14);
      this.desiredCam = new THREE.Vector3(54, 48, 42);
      this.camera.position.copy(this.desiredCam);
      this.explorePos = new THREE.Vector3(62.5, 1.7, -14.0);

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

      this.navGroup = new THREE.Group();
      this.navGroup.visible = false;
      this.scene.add(this.navGroup);

      this.pulseRing = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 2.5, 32),
        new THREE.MeshBasicMaterial({ color: 0xa3f038, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
      );
      this.pulseRing.rotation.x = -Math.PI / 2;
      this.pulseRing.visible = false;
      this.scene.add(this.pulseRing);

      this.highlightMesh = new THREE.Mesh(
        new THREE.RingGeometry(3.2, 4.4, 36),
        new THREE.MeshBasicMaterial({ color: 0xc0ff66, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      this.highlightMesh.rotation.x = -Math.PI / 2;
      this.highlightMesh.visible = false;
      this.scene.add(this.highlightMesh);

      this.busTrackRing = new THREE.Mesh(
        new THREE.RingGeometry(3.0, 3.85, 32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
      );
      this.busTrackRing.rotation.x = -Math.PI / 2;
      this.busTrackRing.visible = false;
      this.scene.add(this.busTrackRing);

      this.carMesh = this._buildGraduateCar();
      this.carMesh.visible = false;
      this.scene.add(this.carMesh);

      // Build realistic low-poly KFUPM shuttle bus models (shared geometry & materials) + 3D station boards
      this._buildRealisticShuttleModels();
      this._buildStationArrivalBoards();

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

    // Realistic Low-Poly KFUPM Shuttle Bus (shared geometries/materials for 60fps performance)
    _ensureBusSharedAssets() {
      if (this._busSharedAssets) return this._busSharedAssets;
      const wheelGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.30, 12);
      wheelGeo.rotateZ(Math.PI / 2);
      const hubGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.33, 8);
      hubGeo.rotateZ(Math.PI / 2);

      this._busSharedAssets = {
        lowerBodyGeo: new THREE.BoxGeometry(2.35, 1.15, 6.6),
        upperBodyGeo: new THREE.BoxGeometry(2.30, 1.10, 6.4),
        stripeGeo: new THREE.BoxGeometry(2.39, 0.32, 6.64),
        roofAcGeo: new THREE.BoxGeometry(1.45, 0.26, 2.6),
        sideWinGeo: new THREE.BoxGeometry(2.34, 0.72, 4.65),
        windshieldGeo: new THREE.BoxGeometry(2.12, 0.86, 0.12),
        doorGeo: new THREE.BoxGeometry(0.10, 1.62, 1.08),
        lightGeo: new THREE.BoxGeometry(0.38, 0.20, 0.10),
        signGeo: new THREE.PlaneGeometry(1.75, 0.36),
        roofNumGeo: new THREE.PlaneGeometry(1.85, 0.62),
        wheelGeo,
        hubGeo,
        whiteMat: new THREE.MeshStandardMaterial({ color: 0xf4f7f5, roughness: 0.35, metalness: 0.08 }),
        greenMat: new THREE.MeshStandardMaterial({ color: 0x0b6b3a, roughness: 0.38, metalness: 0.12 }),
        limeMat: new THREE.MeshStandardMaterial({ color: 0xa3f038, roughness: 0.35, metalness: 0.1 }),
        glassMat: new THREE.MeshStandardMaterial({ color: 0x0d1f2d, roughness: 0.12, metalness: 0.65 }),
        doorMat: new THREE.MeshStandardMaterial({ color: 0x164e34, roughness: 0.28, metalness: 0.3 }),
        tireMat: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 }),
        hubMat: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.6 }),
        headlightMat: new THREE.MeshBasicMaterial({ color: 0xfff7cc }),
        taillightMat: new THREE.MeshBasicMaterial({ color: 0xef4444 })
      };
      return this._busSharedAssets;
    }

    _makeBusIdTexture(busId, accentHex) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 64;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#062013';
      ctx.fillRect(0, 0, 256, 64);
      ctx.fillStyle = accentHex || '#A3F038';
      ctx.fillRect(0, 0, 20, 64);
      ctx.fillStyle = '#E8FFBE';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(busId, 138, 34);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    _createSingleBusMesh(busRecord) {
      const a = this._ensureBusSharedAssets();
      const g = new THREE.Group();
      g.userData.busId = busRecord.busId;

      const lower = new THREE.Mesh(a.lowerBodyGeo, a.whiteMat);
      lower.position.y = 0.96;
      lower.castShadow = true;
      lower.receiveShadow = true;
      g.add(lower);

      const upper = new THREE.Mesh(a.upperBodyGeo, a.whiteMat);
      upper.position.y = 2.02;
      upper.castShadow = true;
      g.add(upper);

      // KFUPM green livery stripe + lime trim
      const stripe = new THREE.Mesh(a.stripeGeo, a.greenMat);
      stripe.position.y = 1.24;
      g.add(stripe);

      // Tinted side windows & front/rear windshields
      const sideWin = new THREE.Mesh(a.sideWinGeo, a.glassMat);
      sideWin.position.set(0, 1.98, -0.35);
      g.add(sideWin);

      const frontWin = new THREE.Mesh(a.windshieldGeo, a.glassMat);
      frontWin.position.set(0, 1.95, 3.22);
      g.add(frontWin);

      const rearWin = new THREE.Mesh(a.windshieldGeo, a.glassMat);
      rearWin.position.set(0, 1.98, -3.22);
      g.add(rearWin);

      // Roof AC unit
      const ac = new THREE.Mesh(a.roofAcGeo, a.greenMat);
      ac.position.set(0, 2.68, -0.3);
      g.add(ac);

      // Sliding right-side passenger door (animates open when boarding!)
      const door = new THREE.Mesh(a.doorGeo, a.doorMat);
      door.position.set(1.18, 1.28, 2.05);
      g.add(door);

      // Headlights & Taillights
      [-0.78, 0.78].forEach((x) => {
        const hl = new THREE.Mesh(a.lightGeo, a.headlightMat);
        hl.position.set(x, 0.76, 3.31);
        g.add(hl);
        const tl = new THREE.Mesh(a.lightGeo, a.taillightMat);
        tl.position.set(x, 0.78, -3.31);
        g.add(tl);
      });

      // 4 Wheels + Hubs
      const wheels = [];
      [[-1.12, 0.46, 2.05], [1.12, 0.46, 2.05], [-1.12, 0.46, -2.05], [1.12, 0.46, -2.05]].forEach(([x, y, z]) => {
        const wg = new THREE.Group();
        wg.position.set(x, y, z);
        wg.add(new THREE.Mesh(a.wheelGeo, a.tireMat));
        wg.add(new THREE.Mesh(a.hubGeo, a.hubMat));
        g.add(wg);
        wheels.push(wg);
      });

      // Front LED destination plate & roof ID plate
      const idTex = this._makeBusIdTexture(busRecord.busId, busRecord.accentHex);
      const idMat = new THREE.MeshBasicMaterial({ map: idTex });
      const frontSign = new THREE.Mesh(a.signGeo, idMat);
      frontSign.position.set(0, 2.44, 3.24);
      g.add(frontSign);

      const roofSign = new THREE.Mesh(a.roofNumGeo, idMat);
      roofSign.rotation.x = -Math.PI / 2;
      roofSign.position.set(0, 2.83, 1.55);
      g.add(roofSign);

      return { group: g, door, wheels, idMat, idTex, boundBusId: busRecord.busId };
    }

    _buildRealisticShuttleModels() {
      this.fleetGroup = new THREE.Group();
      this.fleetGroup.name = 'KFUPath_54Bus_Fleet';
      this.scene.add(this.fleetGroup);

      // Distribute visible realistic low-poly models evenly across all 3 routes (15 buses total)
      const stride = Math.max(1, Math.floor(this.fleetData.length / BUS_SIM_CONFIG.visibleBusLimit));
      this.visibleBusModels = [];
      for (let i = 0; i < this.fleetData.length && this.visibleBusModels.length < BUS_SIM_CONFIG.visibleBusLimit; i += stride) {
        const rec = this.fleetData[i];
        const model = this._createSingleBusMesh(rec);
        this.fleetGroup.add(model.group);
        this.visibleBusModels.push({ busIndex: i, model });
      }
    }

    // 3D Digital Arrival Boards at the 3 modeled Bus Waiting Shelters
    _buildStationArrivalBoards() {
      this.stationBoards = {};
      const frameGeo = new THREE.BoxGeometry(3.4, 1.65, 0.16);
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x0a291a, roughness: 0.4, metalness: 0.35 });
      const poleGeo = new THREE.CylinderGeometry(0.11, 0.11, 3.6, 8);
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.5 });

      Object.values(BUS_SIM_CONFIG.stations).forEach((st) => {
        const canvas = document.createElement('canvas');
        canvas.width = 384; canvas.height = 192;
        const ctx = canvas.getContext('2d');
        const tex = new THREE.CanvasTexture(canvas);
        tex.encoding = THREE.sRGBEncoding;

        const grp = new THREE.Group();
        grp.position.set(st.boardPos[0], st.boardPos[1], st.boardPos[2]);
        grp.rotation.y = st.boardRotY;
        grp.userData.stationId = st.id;

        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(0, -1.8, 0);
        grp.add(pole);

        const frame = new THREE.Mesh(frameGeo, frameMat);
        grp.add(frame);

        const screenMat = new THREE.MeshBasicMaterial({ map: tex });
        const front = new THREE.Mesh(new THREE.PlaneGeometry(3.16, 1.44), screenMat);
        front.position.z = 0.09;
        grp.add(front);
        const back = new THREE.Mesh(new THREE.PlaneGeometry(3.16, 1.44), screenMat);
        back.rotation.y = Math.PI;
        back.position.z = -0.09;
        grp.add(back);

        this.scene.add(grp);
        this.stationBoards[st.id] = { grp, canvas, ctx, tex };
      });
      this._updateStationBoards();
      this._buildBuildingExteriorSigns();
    }

    // Large, clearly visible 3D exterior architectural signs for Building 54 and Building 60
    _buildBuildingExteriorSigns() {
      if (this._bldgSignsBuilt || !this.scene) return;
      this._bldgSignsBuilt = true;
      const specs = [
        { code: 'B54', subAr: 'مبنى 54 · استلام الزي والتجمع', subEn: 'BUILDING 54 · GOWN & GATHERING', pos: [79.2, 10.6, -14.0], rotY: -Math.PI * 0.5, id: 'b54' },
        { code: 'B60', subAr: 'مبنى 60 · استلام الزي والتجمع', subEn: 'BUILDING 60 · GOWN & GATHERING', pos: [78.4, 9.6, 35.5], rotY: -Math.PI * 0.5, id: 'b60' }
      ];
      specs.forEach((sp) => {
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#062112';
        ctx.fillRect(0, 0, 512, 256);
        ctx.strokeStyle = '#a3f038';
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, 496, 240);
        ctx.fillStyle = '#a3f038';
        ctx.font = '900 116px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sp.code, 256, 106);
        ctx.fillStyle = '#e8ffbe';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText(sp.subEn, 256, 202);

        const tex = new THREE.CanvasTexture(canvas);
        tex.encoding = THREE.sRGBEncoding;
        const grp = new THREE.Group();
        grp.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
        grp.rotation.y = sp.rotY;
        grp.userData.landmarkId = sp.id;

        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(8.6, 4.3, 0.36),
          new THREE.MeshStandardMaterial({ color: 0x0a2e1a, roughness: 0.35, metalness: 0.4 })
        );
        grp.add(frame);

        const faceMat = new THREE.MeshBasicMaterial({ map: tex });
        const front = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 3.95), faceMat);
        front.position.z = 0.2;
        grp.add(front);
        const back = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 3.95), faceMat);
        back.rotation.y = Math.PI;
        back.position.z = -0.2;
        grp.add(back);

        this.scene.add(grp);
      });
    }

    _updateStationBoards() {
      const ar = this.isAr();
      Object.entries(this.stationBoards).forEach(([stationId, b]) => {
        const info = this.getStationArrivals(stationId, 1);
        const next = info.arrivals[0];
        const ctx = b.ctx;
        ctx.fillStyle = '#04140c';
        ctx.fillRect(0, 0, 384, 192);
        ctx.strokeStyle = '#a3f038';
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, 376, 184);

        ctx.fillStyle = '#86efac';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ar ? info.name_ar : info.name_en, 192, 36);

        if (next) {
          ctx.fillStyle = '#a3f038';
          ctx.font = 'bold 46px sans-serif';
          ctx.fillText(next.busId, 192, 96);

          const m = Math.floor(next.etaSec / 60);
          const s = next.etaSec % 60;
          const etaStr = next.arrived
            ? (ar ? 'وصلت الحافلة' : 'BUS ARRIVED')
            : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
          ctx.fillStyle = next.arrived ? '#38bdf8' : '#ffffff';
          ctx.font = 'bold 34px sans-serif';
          ctx.fillText(etaStr, 192, 144);

          ctx.fillStyle = '#9ca3af';
          ctx.font = '16px sans-serif';
          ctx.fillText((ar ? 'إلى: ' : 'To: ') + (ar ? info.dest_ar : info.dest_en), 192, 175);
        }
        b.tex.needsUpdate = true;
      });
    }

    _syncVisibleBusModels() {
      // Ensure any tracked bus is always bound to a visible 3D bus mesh
      if (this.trackedBusId) {
        const trackedRec = this.getBusById(this.trackedBusId);
        if (trackedRec && !this.visibleBusModels.some((v) => v.busIndex === trackedRec.index)) {
          const slot = this.visibleBusModels[0];
          if (slot) {
            slot.busIndex = trackedRec.index;
            slot.model.group.userData.busId = trackedRec.busId;
            const newTex = this._makeBusIdTexture(trackedRec.busId, trackedRec.accentHex);
            if (slot.model.idTex) slot.model.idTex.dispose();
            slot.model.idTex = newTex;
            slot.model.idMat.map = newTex;
            slot.model.idMat.needsUpdate = true;
          }
        }
      }

      for (const slot of this.visibleBusModels) {
        const b = this.fleetData[slot.busIndex];
        if (!b) continue;
        slot.model.group.position.set(b.x, b.y, b.z);
        slot.model.group.rotation.y = b.heading;
        // Animate sliding passenger door when boarding
        slot.model.door.position.z = 2.05 - b.doorsOpen * 0.85;
        slot.model.door.position.x = 1.18 + b.doorsOpen * 0.08;
        for (const w of slot.model.wheels) {
          w.rotation.x = b.wheelAngle;
        }
      }
    }

    // ==================== TRACK SPECIFIC BUS ON 3D MAP ====================
    trackBus(busId) {
      const b = this.getBusById(busId);
      if (!b) return false;
      this.trackedBusId = b.busId;
      this.camMode = CAM_STATE.BUS_TRACK;
      this._syncVisibleBusModels();
      if (this.busTrackRing) {
        this.busTrackRing.position.set(b.x, 0.42, b.z);
        this.busTrackRing.visible = true;
      }
      if (this.onBusTrackChange) this.onBusTrackChange(b);
      return true;
    }

    stopTrackingBus() {
      this.trackedBusId = null;
      if (this.busTrackRing) this.busTrackRing.visible = false;
      if (this.camMode === CAM_STATE.BUS_TRACK) {
        this.camMode = CAM_STATE.FREE_EXPLORATION;
      }
      if (this.onBusTrackChange) this.onBusTrackChange(null);
    }

    // ==================== BACKGROUND GLB PRELOADER & VERSIONED CACHE ====================
    preloadGLBInBackground() {
      if (this.loaded || this._glbBufferPromise) return this._glbBufferPromise;
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (conn && (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g')) {
        return null;
      }
      this._glbBufferPromise = (async () => {
        try {
          if (typeof caches !== 'undefined') {
            const cache = await caches.open(GLB_CACHE_NAME);
            const cached = await cache.match(GLB_URL);
            if (cached) return await cached.arrayBuffer();
            const resp = await fetch(GLB_URL, { credentials: 'same-origin' });
            if (resp && resp.ok) {
              cache.put(GLB_URL, resp.clone()).catch(() => {});
              return await resp.arrayBuffer();
            }
          }
          const resp = await fetch(GLB_URL, { credentials: 'same-origin' });
          if (resp && resp.ok) return await resp.arrayBuffer();
        } catch (e) {
          this._glbBufferPromise = null;
        }
        return null;
      })();
      return this._glbBufferPromise;
    }

    // ==================== LOAD BLENDER GLB (REUSES PRELOADED BUFFER) ====================
    loadGLB() {
      if (this.loading || this.loaded) return;
      this.loading = true;
      const loader = new THREE.GLTFLoader();
      const onParsed = (gltf) => {
          this.glbRoot = gltf.scene;
          this.glbRoot.traverse((obj) => {
            if (obj.name && obj.name.startsWith('NavRoute_')) {
              obj.visible = false;
            }
            if (obj.isMesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
              if (obj.name && obj.name.startsWith('Seats_')) {
                this.rig.seatMeshes[obj.name] = obj;
                this.rig.origMats.set(obj.name, obj.material);
              }
            }
          });
          this.scene.add(this.glbRoot);

          if (gltf.animations && gltf.animations.length > 0) {
            this.mixer = new THREE.AnimationMixer(this.glbRoot);
            gltf.animations.forEach((clip) => this.mixer.clipAction(clip).play());
          }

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

      };
      const onErr = (err) => {
        this.loading = false;
        this.loadError = err;
        console.error('KFUPath GLB load error:', err);
        if (this.onLoadFail) this.onLoadFail(err);
      };
      const onProg = (xhr) => {
        const pct = xhr.total ? Math.min(100, Math.round((xhr.loaded / xhr.total) * 100)) : 50;
        if (this.onLoadProgress) this.onLoadProgress(pct);
      };
      if (this._glbBufferPromise) {
        this._glbBufferPromise.then((buf) => {
          if (buf && buf.byteLength > 1000) {
            if (this.onLoadProgress) this.onLoadProgress(96);
            loader.parse(buf, '', onParsed, onErr);
          } else {
            loader.load(GLB_URL, onParsed, onProg, onErr);
          }
        }).catch(() => loader.load(GLB_URL, onParsed, onProg, onErr));
      } else {
        loader.load(GLB_URL, onParsed, onProg, onErr);
      }
    }

    mountTo(containerEl, opts = {}) {
      if (!containerEl) return false;
      if (!this.initCore()) return false;
      this.stopSimulation();
      this.stopTrackingBus();
      this._pendingSim = null;
      this._clearPendingTimeouts();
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

      this.labelsContainer = opts.labelsEl || null;
      this._rebuildLabels(opts.showLabels !== false, opts.visibleLandmarks || null);
      this.onSelectLandmark = opts.onSelectLandmark || null;
      this.onSelectBusStation = opts.onSelectBusStation || null;
      this.onBusTrackChange = opts.onBusTrackChange || null;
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
        'bus-stop-p4f', 'bus-stop-p2', 'bus-stop-stadium', 'gate-3', 'stadium-b36', 'water-tower'
      ];
      keyIds.forEach((id) => {
        const lm = LANDMARKS[id];
        if (!lm) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'map-3d-pin' + (lm.category === 'bus_shelter' ? ' map-3d-pin-bus' : '');
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.camMode === CAM_STATE.CINEMATIC_FOLLOW) return;
          this.showLandmark(id);
        });
        this.labelsContainer.appendChild(btn);
        this.pinEls.push({ lm, el: btn, vec: new THREE.Vector3(lm.pos[0], lm.pos[1] + 2.6, lm.pos[2]) });
      });
    }

    // ==================== CAMERA CONTROLLER ACTIONS ====================
    isCinematicLocked() {
      return this.camMode === CAM_STATE.CINEMATIC_FOLLOW;
    }

    applyOrbitCam() {
      const cp = Math.max(0.14, Math.min(1.48, this.orbitPitch));
      this.desiredCam.set(
        this.desiredTarget.x + this.orbitDist * Math.cos(cp) * Math.sin(this.orbitYaw),
        this.desiredTarget.y + this.orbitDist * Math.sin(cp),
        this.desiredTarget.z + this.orbitDist * Math.cos(cp) * Math.cos(this.orbitYaw)
      );
    }

    flyTo(tx, ty, tz, cx, cy, cz, instant = false) {
      if (this.isCinematicLocked() || !this.desiredTarget || !this.desiredCam) return;
      this.stopTrackingBus();
      this.camMode = CAM_STATE.DESTINATION_FOCUS;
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
      if (this.isCinematicLocked()) return;
      this.stopTrackingBus();
      this.camMode = CAM_STATE.FREE_EXPLORATION;
      this.desiredTarget.set(0, 0, -10);
      this.desiredCam.set(0, 175, -9.5);
      this.orbitDist = 175;
      this.orbitPitch = 1.48;
    }

    setIsometricView() {
      if (this.isCinematicLocked()) return;
      this.stopTrackingBus();
      this.flyTo(0, 2, -14, 78, 68, 68);
      this.camMode = CAM_STATE.FREE_EXPLORATION;
    }

    resetCamera() {
      this.setIsometricView();
    }

    zoom(delta) {
      if (this.isCinematicLocked() || this.camMode === CAM_STATE.EXPLORE_WALK) return;
      if (this.camMode === CAM_STATE.BUS_TRACK) return;
      this.camMode = CAM_STATE.FREE_EXPLORATION;
      this.orbitDist = Math.max(8, Math.min(220, this.orbitDist + delta));
      this.applyOrbitCam();
    }

    // ==================== SHOW ME (HIGHLIGHT & FLY TO LANDMARK / BUS STATION) ====================
    showLandmark(landmarkId, extraInfo) {
      if (this.isCinematicLocked()) return;
      const lm = LANDMARKS[landmarkId];
      if (!lm) return;
      this.resetSeatHighlight();
      const instant = !!(extraInfo && extraInfo.instant);
      this.flyTo(lm.pos[0], lm.pos[1] * 0.6, lm.pos[2], lm.cam[0], lm.cam[1], lm.cam[2], instant);
      if (this.highlightMesh) {
        this.highlightMesh.position.set(lm.pos[0], 0.42, lm.pos[2]);
        this.highlightMesh.visible = true;
      }
      if (lm.category === 'bus_shelter' && this.onSelectBusStation) {
        this.onSelectBusStation(lm.id);
      }
      if (this.onSelectLandmark) {
        this.onSelectLandmark({ ...lm, extra: extraInfo || null });
      }
    }

    inspectParkingFloor(floorNum) {
      if (this.isCinematicLocked()) return;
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
      if (!global.THREE || !this.navGroup) return null;
      this.hidePath();
      const pts = getRouteWaypoints(routeKey, profile).map((p) => new THREE.Vector3(p[0], p[1], p[2]));
      if (pts.length < 2) return null;

      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.12);
      this.activeCurve = curve;

      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 96, 0.42, 8, false),
        new THREE.MeshBasicMaterial({ color: 0xa3f038, transparent: true, opacity: 0.94 })
      );
      const glow = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 96, 0.82, 8, false),
        new THREE.MeshBasicMaterial({ color: 0xa3f038, transparent: true, opacity: 0.22 })
      );
      this.navGroup.add(tube, glow);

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

      const dest = pts[pts.length - 1];
      if (this.pulseRing) {
        this.pulseRing.position.set(dest.x, dest.y + 0.12, dest.z);
        this.pulseRing.visible = true;
      }

      if (!opts.keepCamera && !this.isCinematicLocked()) {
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
          const applyDim = (m) => { m.transparent = true; m.opacity = 0.34; };
          Array.isArray(dimMat) ? dimMat.forEach(applyDim) : applyDim(dimMat);
          mesh.material = dimMat;
        }
      });

      if (this.pulseRing) {
        this.pulseRing.position.set(seatInfo.center[0], 1.25, seatInfo.center[2]);
        this.pulseRing.visible = true;
      }

      if (opts.keepCamera || this.isCinematicLocked()) {
        return seatInfo;
      }

      if (opts.stageFirstPerson) {
        this.camMode = CAM_STATE.FPV_SEAT;
        this.desiredCam.set(seatInfo.center[0] + 0.5, 2.2, seatInfo.center[2]);
        this.desiredTarget.set(-23.0, 4.6, -14.0);
      } else if (opts.aerialFirst) {
        this.flyTo(0, 2, -14, 34, 48, 22);
        const tid = setTimeout(() => {
          if (!this.isCinematicLocked()) {
            this.flyTo(seatInfo.center[0], 1.2, seatInfo.center[2], seatInfo.center[0] + 15, 13, seatInfo.center[2] + 14);
          }
        }, 950);
        this._pendingTimeouts.push(tid);
      } else {
        this.flyTo(seatInfo.center[0], 1.2, seatInfo.center[2], seatInfo.center[0] + 15, 13, seatInfo.center[2] + 14);
      }
      return seatInfo;
    }

    // Highlight Guest Spectator Stands & Cinematic Stadium Overview (for Guest Seating Experience)
    showGuestStadiumOverview() {
      if (this.isCinematicLocked()) return;
      this.resetSeatHighlight();
      // Gently dim center-field graduate seats so outer spectator stands stand out
      Object.entries(this.rig.seatMeshes).forEach(([name, mesh]) => {
        const orig = this.rig.origMats.get(name);
        if (!orig) return;
        const dimMat = Array.isArray(orig) ? orig.map((m) => m.clone()) : orig.clone();
        const applyDim = (m) => { m.transparent = true; m.opacity = 0.45; };
        Array.isArray(dimMat) ? dimMat.forEach(applyDim) : applyDim(dimMat);
        mesh.material = dimMat;
      });
      this.flyTo(0, 5, -14, 54, 40, 32);
    }

    _highlightGuestSpectatorStands() {
      this.resetSeatHighlight();
      Object.entries(this.rig.seatMeshes).forEach(([name, mesh]) => {
        const orig = this.rig.origMats.get(name);
        if (!orig) return;
        const dimMat = Array.isArray(orig) ? orig.map((m) => m.clone()) : orig.clone();
        const applyDim = (m) => { m.transparent = true; m.opacity = 0.22; };
        Array.isArray(dimMat) ? dimMat.forEach(applyDim) : applyDim(dimMat);
        mesh.material = dimMat;
      });
      if (this.pulseRing) {
        this.pulseRing.position.set(0, 5.4, -41.5);
        this.pulseRing.visible = true;
      }
    }

    focusGuestStandSection(sectionId) {
      this.stopSimulation();
      this._highlightGuestSpectatorStands();
      const views = {
        north: { cam: [4, 10.5, -39.5], tgt: [-22.5, 4.4, -14.0], ring: [4, 5.4, -41.5] },
        south: { cam: [4, 10.5, 11.5],  tgt: [-22.5, 4.4, -14.0], ring: [4, 5.4, 13.5] },
        west:  { cam: [-40, 11.5, -14], tgt: [0, 3.0, -14.0],     ring: [-42, 5.4, -14.0] }
      };
      const v = views[sectionId] || views.north;
      if (this.pulseRing) {
        this.pulseRing.position.set(v.ring[0], v.ring[1], v.ring[2]);
        this.pulseRing.visible = true;
      }
      this.flyTo(v.tgt[0], v.tgt[1], v.tgt[2], v.cam[0], v.cam[1], v.cam[2], false);
    }

    // ==================== SYNCHRONIZED CINEMATIC SIMULATIONS ====================
    startSimulation(type, profile, callbacks = {}) {
      if (!this.loaded) {
        this._pendingSim = { type, profile, callbacks };
        return;
      }
      this._clearPendingTimeouts();
      this.stopTrackingBus();
      this.activeProfile = profile;
      this.sim.active = true;
      this.sim.type = type;
      this.sim.playing = true;
      this.sim.t = 0;
      this.sim.stageIdx = 0;
      this.sim.lastPathStageIdx = -1;
      this.sim.seatsHighlighted = false;
      this.sim.onUpdate = callbacks.onUpdate || null;
      this.sim.onComplete = callbacks.onComplete || null;
      this.sim.autoLoop = Boolean(callbacks.autoLoop);
      this.sim.holdTimer = 0;

      // Exclusive Cinematic Follow control!
      this.camMode = CAM_STATE.CINEMATIC_FOLLOW;
      this.resetSeatHighlight();
      if (this.highlightMesh) this.highlightMesh.visible = false;

      if (type === 'full-journey') {
        const cDrive = new THREE.CatmullRomCurve3(getRouteWaypoints('parking-drive', profile).map((p) => new THREE.Vector3(...p)));
        const cWalkBus = new THREE.CatmullRomCurve3(getRouteWaypoints('parking-walk-to-bus', profile).map((p) => new THREE.Vector3(...p)));
        const cBus = new THREE.CatmullRomCurve3(getRouteWaypoints('shuttle-ride', profile).map((p) => new THREE.Vector3(...p)));
        const cGate = new THREE.CatmullRomCurve3(getRouteWaypoints('gate-entry', profile).map((p) => new THREE.Vector3(...p)));
        const cSeat = new THREE.CatmullRomCurve3(getRouteWaypoints('find-seat', profile).map((p) => new THREE.Vector3(...p)));
        const cProc = new THREE.CatmullRomCurve3(getRouteWaypoints('procession', profile).map((p) => new THREE.Vector3(...p)));
        this.sim.curves = { cDrive, cWalkBus, cBus, cGate, cSeat, cProc };
        this.showPath('parking-drive', profile, { keepCamera: true });
        this.sim.lastPathStageIdx = 0;
      } else if (type === 'guest-seating-cinematic') {
        this.hidePath();
        this.sim.curves = { seatingCinematic: true };
        this._highlightGuestSpectatorStands();
      } else {
        const curve = this.showPath(type, profile, { keepCamera: true });
        this.sim.curves = { main: curve };
        if (type === 'find-seat' || type === 'rehearsal') {
          this.highlightGraduateCollegeSeats(profile, { keepCamera: true });
          this.sim.seatsHighlighted = true;
        }
      }
      this._applySimPose(0, 0, { snapCamera: true });
    }

    togglePlay() {
      if (!this.sim.active) return false;
      if (this.sim.t >= 0.995) {
        this.sim.t = 0;
        this.sim.stageIdx = 0;
      }
      this.sim.playing = !this.sim.playing;
      this.camMode = CAM_STATE.CINEMATIC_FOLLOW;
      return this.sim.playing;
    }

    restartSimulation() {
      if (!this.sim.active) return;
      this._clearPendingTimeouts();
      this.camMode = CAM_STATE.CINEMATIC_FOLLOW;
      this.sim.playing = true;
      if (this.sim.type === 'full-journey') {
        this.jumpToJourneyStage(0, { forcePlay: true });
      } else {
        this.sim.t = 0;
        this._applySimPose(0, 0, { snapCamera: true });
      }
    }

    setSpeed(spd) {
      this.sim.speed = spd;
    }

    prevJourneyStage() {
      if (!this.sim.active || this.sim.type !== 'full-journey') return;
      const prev = Math.max(0, this.sim.stageIdx - 1);
      this.jumpToJourneyStage(prev);
    }

    skipJourneyStage() {
      if (!this.sim.active || this.sim.type !== 'full-journey') return;
      const next = Math.min(FULL_JOURNEY_STAGES.length - 1, this.sim.stageIdx + 1);
      this.jumpToJourneyStage(next);
    }

    // Complete Synchronized 12-Stage Transition (works in ANY order, preserves playback state)
    jumpToJourneyStage(idx, opts = {}) {
      if (!this.sim.active || this.sim.type !== 'full-journey') return;
      const clampedIdx = Math.max(0, Math.min(FULL_JOURNEY_STAGES.length - 1, Number(idx) || 0));
      const st = FULL_JOURNEY_STAGES[clampedIdx];
      if (!st) return;

      // 1. Cancel pending camera transitions & lock Cinematic Follow
      this._clearPendingTimeouts();
      this.stopTrackingBus();
      this.camMode = CAM_STATE.CINEMATIC_FOLLOW;

      // 2. Reset stage progress & respect current playback state
      this.sim.t = st.t0 + 0.002;
      this.sim.stageIdx = clampedIdx;
      if (opts.forcePlay) this.sim.playing = true;

      // 3. Synchronize nav path and seat highlight for the target stage
      if (st.pathKey) {
        this.showPath(st.pathKey, this.activeProfile, { keepCamera: true });
        this.sim.lastPathStageIdx = clampedIdx;
      }
      if (clampedIdx >= 10) {
        this.highlightGraduateCollegeSeats(this.activeProfile, { keepCamera: true });
        this.sim.seatsHighlighted = true;
      } else if (this.sim.seatsHighlighted) {
        this.resetSeatHighlight();
        this.sim.seatsHighlighted = false;
      }

      // 4. Immediately position subject + snap camera to exact starting viewpoint + fire UI update
      this._applySimPose(this.sim.t, 0, { snapCamera: true });
    }

    stopSimulation() {
      this._clearPendingTimeouts();
      this.sim.active = false;
      this.sim.playing = false;
      this.sim.lastPathStageIdx = -1;
      if (this.carMesh) this.carMesh.visible = false;
      this.hidePath();
      this.camMode = CAM_STATE.FREE_EXPLORATION;
    }

    // ==================== GEO-GUESSR EXPLORATION MODE ====================
    enterExploreMode(startLandmarkId) {
      this.stopSimulation();
      this.stopTrackingBus();
      const lm = LANDMARKS[startLandmarkId || 'bus-stop-stadium'] || LANDMARKS['bus-stop-stadium'];
      this.explorePos.set(lm.pos[0], 1.7, lm.pos[2]);
      this.exploreYaw = Math.atan2(0 - lm.pos[0], -14 - lm.pos[2]);
      this.explorePitch = 0.0;
      this.camMode = CAM_STATE.EXPLORE_WALK;
    }

    exitExploreMode() {
      this.camMode = CAM_STATE.FREE_EXPLORATION;
      this.setIsometricView();
    }

    teleportExplore(landmarkId) {
      const lm = LANDMARKS[landmarkId];
      if (!lm) return;
      const x = lm.pos[0], z = lm.pos[2];
      const safeX = landmarkId === 'parking-4f' ? -80 : (landmarkId === 'water-tower' ? -72 : x);
      const safeZ = landmarkId === 'parking-4f' ? 46 : (landmarkId === 'water-tower' ? -72 : z);
      this.explorePos.set(safeX, 1.7, safeZ);
      this.exploreYaw = Math.atan2(0 - safeX, -14 - safeZ);
      this.explorePitch = 0.0;
      this.camMode = CAM_STATE.EXPLORE_WALK;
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
        if (r.charLegL) r.charLegL.rotation.x = 0;
        if (r.charLegR) r.charLegR.rotation.x = 0;
        if (r.charArmL) r.charArmL.rotation.x = -2.4 + Math.sin(nowSec * 6) * 0.25;
        if (r.charArmR) r.charArmR.rotation.x = -2.4 - Math.sin(nowSec * 6) * 0.25;
        r.charTorso.position.y = 0.86 + Math.abs(Math.sin(nowSec * 4)) * 0.05;
      } else {
        if (r.charLegL) r.charLegL.rotation.x = 0;
        if (r.charLegR) r.charLegR.rotation.x = 0;
        if (r.charArmL) r.charArmL.rotation.x = Math.sin(nowSec * 2) * 0.08;
        if (r.charArmR) r.charArmR.rotation.x = -Math.sin(nowSec * 2) * 0.08;
        r.charTorso.position.y = 0.84;
        if (r.charHead) r.charHead.rotation.y = Math.sin(nowSec * 1.2) * 0.22;
      }
    }

    _applySimPose(t, dt, opts = {}) {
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

        // Update nav route once per stage transition
        if (this.sim.lastPathStageIdx !== idx && stageInfo && stageInfo.pathKey) {
          this.showPath(stageInfo.pathKey, this.activeProfile, { keepCamera: true });
          this.sim.lastPathStageIdx = idx;
        }

        if (idx <= 1) {
          const u = Math.min(1, t / 0.21);
          cDrive.getPointAt(u, tmpP); cDrive.getTangentAt(u, tmpT);
          this.carMesh.visible = true;
          this.carMesh.position.set(tmpP.x, 0.22, tmpP.z);
          this.carMesh.rotation.y = Math.atan2(tmpT.x, tmpT.z);
          if (charR) charR.visible = false;
          focusP.copy(this.carMesh.position);
          camOff.set(-tmpT.x * 16 + 8, 12, -tmpT.z * 16 + 8);
        } else if (idx === 2) {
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
          this.carMesh.visible = false;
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
          this.carMesh.visible = false;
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
          this.carMesh.visible = false;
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
          this.carMesh.visible = false;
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
          this.carMesh.visible = false;
          const u = Math.max(0, Math.min(1, (t - 0.77) / 0.10));
          if (!this.sim.seatsHighlighted) {
            this.highlightGraduateCollegeSeats(this.activeProfile, { keepCamera: true });
            this.sim.seatsHighlighted = true;
          }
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
          this.carMesh.visible = false;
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

        if (this.sim.type === 'parking-drive' || this.sim.type === 'guest-park-59' || this.sim.type === 'guest-park-p2' || this.sim.type === 'guest-park-pacc') {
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
          // V14 Req #3: TRUE THIRD-PERSON POV for ALL Graduate & Guest walking demonstrations!
          // Visible full character walking smoothly ahead while camera follows behind & slightly above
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
              this.walkPhase += dt * 10.5 * this.sim.speed;
              this._setCharPose('walk', this.walkPhase, nowSec);
            }
          }
          // Third-person over-the-shoulder chase camera behind character keeping destination visible ahead
          const lenT = Math.hypot(tmpT.x, tmpT.z) || 1;
          const nx = tmpT.x / lenT;
          const nz = tmpT.z / lenT;
          const chaseDist = 8.4;
          const chaseHeight = 4.6;
          this.desiredCam.set(tmpP.x - nx * chaseDist, tmpP.y + chaseHeight, tmpP.z - nz * chaseDist);
          this.desiredTarget.set(tmpP.x + nx * 9.5, tmpP.y + 1.85, tmpP.z + nz * 9.5);
          if (opts.snapCamera && this.camera && this.camTarget) {
            this.camera.position.copy(this.desiredCam);
            this.camTarget.copy(this.desiredTarget);
            this.camera.lookAt(this.camTarget);
          }
          if (this.sim.onUpdate) this.sim.onUpdate({ t, stageIdx: 0, stageInfo: null, playing: this.sim.playing });
          return;
        }
      }

      if (this.sim.type === 'guest-seating-cinematic') {
        this.carMesh.visible = false;
        if (charR) charR.visible = false;
        const u = Math.max(0, Math.min(1, t));
        if (u < 0.35) {
          const p = u / 0.35;
          this.desiredCam.set(54 - p * 20, 44 - p * 12, 34 - p * 24);
          this.desiredTarget.set(0, 4, -14);
        } else if (u < 0.70) {
          const p = (u - 0.35) / 0.35;
          this.desiredCam.set(34 - p * 30, 32 - p * 22, 10 - p * 46);
          this.desiredTarget.set(-6 * p, 4.5, -24 + p * 10);
        } else {
          const p = (u - 0.70) / 0.30;
          this.desiredCam.set(4 - p * 2, 9.2, -37.5);
          this.desiredTarget.set(-22.5, 4.4, -14.0);
        }
        if (opts.snapCamera && this.camera && this.camTarget) {
          this.camera.position.copy(this.desiredCam);
          this.camTarget.copy(this.desiredTarget);
          this.camera.lookAt(this.camTarget);
        }
        if (this.sim.onUpdate) this.sim.onUpdate({ t, stageIdx: 0, stageInfo: null, playing: this.sim.playing });
        return;
      }

      if (this.camMode === CAM_STATE.CINEMATIC_FOLLOW) {
        this.desiredTarget.set(focusP.x, focusP.y + 1.4, focusP.z);
        this.desiredCam.set(focusP.x + camOff.x, Math.max(4.5, camOff.y), focusP.z + camOff.z);
        if (opts.snapCamera && this.camera && this.camTarget) {
          this.camera.position.copy(this.desiredCam);
          this.camTarget.copy(this.desiredTarget);
          this.camera.lookAt(this.camTarget);
        }
      } else if (this.camMode === CAM_STATE.FPV_SEAT && this.sim.type === 'procession' && charR) {
        this.desiredCam.set(charR.position.x, charR.position.y + 1.75, charR.position.z);
        this.desiredTarget.set(charR.position.x - 10, charR.position.y + 2.0, -14.0);
      }

      if (this.sim.onUpdate) {
        this.sim.onUpdate({ t, stageIdx: this.sim.stageIdx, stageInfo, playing: this.sim.playing });
      }
    }

    // ==================== INPUT CONTROLS (STRICTLY LOCKED DURING CINEMATIC FOLLOW) ====================
    _wireControls() {
      const dom = this.renderer.domElement;
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let dragging = false, isPan = false, moved = 0, lastX = 0, lastY = 0, pinchDist = 0;

      dom.addEventListener('contextmenu', (e) => e.preventDefault());

      dom.addEventListener('pointerdown', (e) => {
        // Hard-lock: Cinematic Follow ignores ALL pointer/touch/click interactions on the 3D canvas!
        if (this.isCinematicLocked()) return;
        if (!this.manualControlsEnabled && this.camMode !== CAM_STATE.EXPLORE_WALK) return;
        if (e.pointerType === 'touch') return;
        dragging = true;
        isPan = (e.button === 2 || e.shiftKey);
        moved = 0;
        lastX = e.clientX; lastY = e.clientY;
      });

      global.addEventListener('pointermove', (e) => {
        if (!dragging || e.pointerType === 'touch') return;
        if (this.isCinematicLocked()) { dragging = false; return; }
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        lastX = e.clientX; lastY = e.clientY;
        moved += Math.hypot(dx, dy);

        if (this.camMode === CAM_STATE.EXPLORE_WALK) {
          this.exploreYaw -= dx * 0.0055;
          this.explorePitch = Math.max(-0.55, Math.min(0.65, this.explorePitch - dy * 0.0045));
          return;
        }
        if (moved > 4 && this.camMode === CAM_STATE.BUS_TRACK) {
          this.stopTrackingBus();
        }
        if (isPan) {
          this.camMode = CAM_STATE.FREE_EXPLORATION;
          const panSpd = this.orbitDist * 0.0018;
          const right = new THREE.Vector3(Math.cos(this.orbitYaw), 0, -Math.sin(this.orbitYaw));
          const fwd = new THREE.Vector3(-Math.sin(this.orbitYaw), 0, -Math.cos(this.orbitYaw));
          this.desiredTarget.addScaledVector(right, -dx * panSpd);
          this.desiredTarget.addScaledVector(fwd, dy * panSpd);
          this.applyOrbitCam();
        } else {
          this.camMode = CAM_STATE.FREE_EXPLORATION;
          this.orbitYaw -= dx * 0.0075;
          this.orbitPitch = Math.max(0.14, Math.min(1.48, this.orbitPitch + dy * 0.0065));
          this.applyOrbitCam();
        }
      });

      global.addEventListener('pointerup', (e) => {
        if (!dragging) return;
        dragging = false;
        if (this.isCinematicLocked()) return;
        if (moved < 6 && this.glbRoot && this.camMode !== CAM_STATE.EXPLORE_WALK) {
          const rect = dom.getBoundingClientRect();
          if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
            pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            raycaster.setFromCamera(pointer, this.camera);

            // 1. Check click on any visible shuttle bus first
            if (this.fleetGroup) {
              const busHits = raycaster.intersectObjects(this.fleetGroup.children, true);
              if (busHits.length > 0) {
                let obj = busHits[0].object;
                while (obj && !obj.userData.busId) obj = obj.parent;
                if (obj && obj.userData.busId) {
                  this.trackBus(obj.userData.busId);
                  return;
                }
              }
            }

            // 2. Check click on 3D bus station arrival boards
            const boardObjs = Object.values(this.stationBoards).map((b) => b.grp);
            if (boardObjs.length) {
              const boardHits = raycaster.intersectObjects(boardObjs, true);
              if (boardHits.length > 0) {
                let obj = boardHits[0].object;
                while (obj && !obj.userData.stationId) obj = obj.parent;
                if (obj && obj.userData.stationId) {
                  this.showLandmark(obj.userData.stationId);
                  return;
                }
              }
            }

            // 3. Check click on GLB landmarks (bus shelters prioritized within 14u)
            const hits = raycaster.intersectObjects(this.glbRoot.children, true);
            if (hits.length > 0) {
              const hitPt = hits[0].point;
              let bestBusId = null, bestBusD = 15;
              for (const sid of ['bus-stop-p4f', 'bus-stop-p2', 'bus-stop-stadium']) {
                const lm = LANDMARKS[sid];
                const dist = Math.hypot(hitPt.x - lm.pos[0], hitPt.z - lm.pos[2]);
                if (dist < bestBusD) { bestBusD = dist; bestBusId = sid; }
              }
              if (bestBusId) { this.showLandmark(bestBusId); return; }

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
        if (this.isCinematicLocked() || !this.manualControlsEnabled || this.camMode === CAM_STATE.EXPLORE_WALK) return;
        e.preventDefault();
        this.zoom(e.deltaY * 0.045);
      }, { passive: false });

      dom.addEventListener('touchstart', (e) => {
        if (this.isCinematicLocked()) return;
        if (!this.manualControlsEnabled && this.camMode !== CAM_STATE.EXPLORE_WALK) return;
        if (e.touches.length === 1) {
          dragging = true; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
        } else if (e.touches.length === 2) {
          dragging = false;
          pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        }
      }, { passive: true });

      dom.addEventListener('touchmove', (e) => {
        if (this.isCinematicLocked()) { dragging = false; return; }
        if (e.touches.length === 1 && dragging) {
          const dx = e.touches[0].clientX - lastX, dy = e.touches[0].clientY - lastY;
          lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
          if (this.camMode === CAM_STATE.EXPLORE_WALK) {
            this.exploreYaw -= dx * 0.006;
            this.explorePitch = Math.max(-0.55, Math.min(0.65, this.explorePitch - dy * 0.005));
          } else {
            if (this.camMode === CAM_STATE.BUS_TRACK) this.stopTrackingBus();
            this.camMode = CAM_STATE.FREE_EXPLORATION;
            this.orbitYaw -= dx * 0.008;
            this.orbitPitch = Math.max(0.16, Math.min(1.46, this.orbitPitch + dy * 0.007));
            this.applyOrbitCam();
          }
        } else if (e.touches.length === 2 && this.camMode !== CAM_STATE.EXPLORE_WALK) {
          const nd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          if (pinchDist > 0) this.zoom(-(nd - pinchDist) * 0.16);
          pinchDist = nd;
        }
      }, { passive: true });

      dom.addEventListener('touchend', () => { dragging = false; pinchDist = 0; });

      global.addEventListener('keydown', (e) => {
        if (this.camMode !== CAM_STATE.EXPLORE_WALK) return;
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

    // ==================== SINGLE UNIFIED ANIMATION LOOP ====================
    _startLoop() {
      const tmpP = new THREE.Vector3();
      const tmpT = new THREE.Vector3();

      const tick = () => {
        this.rafId = requestAnimationFrame(tick);
        const dt = Math.min(0.05, this.clock.getDelta());
        this.simClockSec += dt;
        const nowSec = performance.now() * 0.001;

        if (!this.hostEl || this.hostEl.offsetParent === null) return;

        if (this.mixer) this.mixer.update(dt);

        // 1. Update 54-Bus Intelligent Shared-Clock Fleet & Realistic 3D Models
        this._step54BusLogic(dt);
        this._syncVisibleBusModels();

        // Update 3D Digital Arrival Boards at shelters once per second
        if (this.simClockSec - this._lastBoardUpdateSec >= 1.0) {
          this._lastBoardUpdateSec = this.simClockSec;
          this._updateStationBoards();
        }

        // Update Bus Tracking Camera if actively tracking a bus
        if (this.camMode === CAM_STATE.BUS_TRACK && this.trackedBusId) {
          const tb = this.getBusById(this.trackedBusId);
          if (tb) {
            if (this.busTrackRing) {
              this.busTrackRing.position.set(tb.x, 0.42, tb.z);
              const bs = 1.0 + Math.sin(nowSec * 5.0) * 0.16;
              this.busTrackRing.scale.set(bs, bs, 1);
            }
            const sinH = Math.sin(tb.heading);
            const cosH = Math.cos(tb.heading);
            this.desiredTarget.set(tb.x, 1.8, tb.z);
            this.desiredCam.set(tb.x - sinH * 19 + 8, 13.5, tb.z - cosH * 19 + 8);
          }
        }

        // 2. Animate Lime-Green Directional Chevrons & Pulsing Beacons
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

        // 3. Advance Active Simulation (always enforces CINEMATIC_FOLLOW)
        if (this.sim.active) {
          if (this.sim.playing) {
            const rate = this.sim.type === 'full-journey' ? 0.016 : 0.055;
            this.sim.t += dt * rate * this.sim.speed;
            if (this.sim.t >= 1.0) {
              this.sim.t = 1.0;
              if (this.sim.autoLoop) {
                this.sim.holdTimer = (this.sim.holdTimer || 0) + dt;
                if (this.sim.holdTimer >= 2.4) {
                  this.sim.holdTimer = 0;
                  this.sim.t = 0;
                }
              } else {
                this.sim.playing = false;
                if (this.sim.onComplete) this.sim.onComplete();
              }
            }
          }
          this._applySimPose(this.sim.t, dt);
        }

        // 4. Camera Update
        if (this.camMode === CAM_STATE.EXPLORE_WALK) {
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
          const posAlpha = this.camMode === CAM_STATE.CINEMATIC_FOLLOW ? 0.11 : 0.09;
          const tgtAlpha = this.camMode === CAM_STATE.CINEMATIC_FOLLOW ? 0.14 : 0.11;
          this.camera.position.lerp(this.desiredCam, posAlpha);
          this.camTarget.lerp(this.desiredTarget, tgtAlpha);
          this.camera.lookAt(this.camTarget);
        }

        this.renderer.render(this.scene, this.camera);
        this._updateLabels();
      };
      tick();
    }

    _updateLabels() {
      if (!this.labelsContainer || !this.pinEls.length || !this.hostEl) return;
      if (this.camMode === CAM_STATE.EXPLORE_WALK || this.sim.active || this.isCinematicLocked()) {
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

  global.KFUPM_CAM_STATE = CAM_STATE;
  global.KFUPM_BUS_SIM_CONFIG = BUS_SIM_CONFIG;
  global.KFUPM_LANDMARKS = LANDMARKS;
  global.KFUPM_SEAT_BLOCKS = SEAT_BLOCKS;
  global.KFUPM_FULL_JOURNEY_STAGES = FULL_JOURNEY_STAGES;
  global.kfupmEngine = new KFUPMCampusEngine();
  global.getGraduateParkingType = getGraduateParkingType;
})(window);

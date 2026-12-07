// KFUPath v3.0 — Bilingual Internationalization (Arabic Default RTL / English LTR)
import { getLang, setLang } from './storage.js';

const DICT = {
  ar: {
    brand_title: 'KFUPath — رحلة التخرج الرقمية',
    skip_to_content: 'تخطّ إلى المحتوى الرئيسي',
    nav_home: 'الرئيسية',
    nav_graduate: 'رحلة الخريج',
    nav_guest: 'دليل الضيف',
    nav_map: 'الخريطة',
    nav_help: 'المساعدة',
    menu_label: 'فتح القائمة',

    // Landing
    hero_title: 'رحلتك، بكل وضوح',
    hero_subtitle: 'من أول خطوة إلى لحظة اللقاء',
    hero_cta: 'ابدأ رحلتك',
    hero_caption: 'مشهد توضيحي لبرج جامعة الملك فهد للبترول والمعادن',
    role_grad_title: 'أنا خريج',
    role_grad_desc: 'دليلك المتكامل لحضور حفل التخرج من التجهيز والاستلام وحتى مقعدك ومسيرة الشهادة.',
    role_grad_cta: 'ابدأ كخريج',
    role_guest_title: 'أنا ضيف',
    role_guest_desc: 'دليلك المباشر للوصول إلى موقفك وبوابة الإستاد ونقطة اللقاء بسهولة ووضوح دون تسجيل.',
    role_guest_cta: 'ابدأ كضيف',
    map_preview_label: 'تصور توضيحي',
    map_preview_open: 'افتح الخريطة التفاعلية الكاملة',
    map_zoom_in: 'تكبير الخريطة',
    map_zoom_out: 'تصغير الخريطة',
    map_reset: 'إعادة ضبط العرض',

    // Prototype & Demo Labels
    demo_badge: 'بيانات نموذج أولي لدفعة 57 (ليست بيانات تشغيلية مؤكدة)',
    fictional_badge: 'سجل خريج افتراضي تجريبي',
    simulated_badge: 'محاكاة حتمية محلية — ليست بيانات حية',
    reset_demo: 'إعادة ضبط العرض التجريبي',

    // Graduate Journey
    grad_page_title: 'رحلة الخريج — 11 محطة',
    select_profile: 'اختيار سجل الخريج الافتراضي',
    switch_profile: 'تبديل الخريج',
    search_profile_placeholder: 'ابحث بالاسم أو الرقم الجامعي الافتراضي...',
    filter_all_genders: 'كل الفئات',
    filter_male: 'خريجون',
    filter_female: 'خريجات',
    filter_all_colleges: 'كل الكليات (6)',
    filter_all_degrees: 'كل الدرجات',
    profiles_count: 'سجل متاح',
    countdown_title: 'العد التنازلي للحفل (بتوقيت الرياض)',
    countdown_days: 'يوم',
    countdown_hours: 'ساعة',
    countdown_mins: 'دقيقة',
    countdown_secs: 'ثانية',
    countdown_ceremony_day: 'اليوم هو يوم حفل التخرج!',
    countdown_after: 'انتهى موعد الحفل التجريبي — راجع محطة بعد الحفل',
    demo_clock_label: 'ساعة العرض التجريبي (توقيت الرياض):',
    reset_real_time: 'العودة للوقت الحقيقي',
    recommended_station: 'المحطة الموصى بها الآن',
    active_stations: 'المحطات النشطة حالياً',
    completed_count: 'مكتمل',
    mark_complete: 'تحديد المحطة كمكتملة',
    mark_incomplete: 'تراجع عن الإكمال',
    prev_station: 'المحطة السابقة',
    next_station: 'المحطة التالية',
    what_do: 'ماذا أفعل؟',
    where_go: 'أين أتوجه؟',
    when_time: 'متى الموعد؟',
    what_bring: 'ماذا أحضر؟',
    what_next: 'ما الخطوة التالية؟',
    more_details: 'تفاصيل إضافية وملاحظات الفئة والمصدر',
    grad_day_mode: 'وضع يوم التخرج (15 أبريل 2027)',
    grad_day_sub: 'عرض زمني مبسط مبني على الجدول الإرشادي — لا يمثل حالة تشغيلية حية.',
    grad_pass_title: 'بطاقة الخريج التوضيحية',
    grad_pass_disclaimer: 'بطاقة إرشادية للمعلومات فقط — ليست تصريح دخول رسمياً.',
    pass_gathering: 'نقطة التجمع',
    pass_entrance: 'بوابة الإستاد',
    pass_zone: 'قطاع الجلوس',
    pass_row_seat: 'الصف / المقعد',
    pass_march: 'ترتيب المسيرة',
    pass_guests: 'الحد الأقصى للضيوف',
    pass_gown: 'موعد الزي',
    pass_parking: 'الموقف المخصص',

    // Invitations
    invite_title: 'بطاقات إرشاد الضيوف (بحد أقصى ضيفين)',
    invite_cap_note: 'تم تطبيق توجيه المشرف الأخير: الحد الأقصى ضيفان فقط لكل خريج. هذه الروابط تفتح دليل الضيف بدون حساب ولا تُعد تذاكر دخول رسمية ولا تحتوي على رقمك الجامعي أو مقعدك.',
    invite_slot: 'الضيف',
    invite_name_placeholder: 'اسم الضيف (محلي واختياري)',
    invite_copy: 'نسخ رابط دليل الضيف',
    invite_share: 'مشاركة الرابط',
    invite_whatsapp: 'مشاركة عبر واتساب',
    meeting_point_title: 'نقطة اللقاء المتفق عليها بعد الحفل',
    meeting_point_save: 'حفظ نقطة اللقاء',
    meeting_point_custom: 'أو اكتب ملاحظة خاصة لنقطة اللقاء',

    // Stadium
    stadium_title: 'الإستاد الرياضي (مبنى 36) — الجلوس والمسيرة',
    stadium_2d: 'عرض 2D التخطيطي',
    stadium_3d: 'عرض 3D (Three.js)',
    stadium_play: 'تشغيل المسيرة',
    stadium_pause: 'إيقاف مؤقت',
    stadium_replay: 'إعادة المسيرة',
    stadium_rotate: 'تدوير 90°',
    stadium_reset: 'إعادة ضبط',
    stadium_approx_note: 'نموذج تمثيلي مطابق لتقسيم V5؛ الصف والمقعد يُعرضان كنص من سجلك دون تحديد كرسي فردي.',

    // Guest Radar
    radar_title: 'رادار الضيوف التمثيلي (Guest Radar)',
    radar_locked: 'الرادار مقفل حتى الإعلان الصريح لانتهاء الحفل (لا يُفتح بالوقت وحده).',
    radar_trigger_release: 'تفعيل محاكاة إعلان انتهاء الحفل',
    radar_stop_all: 'إيقاف المشاركة',
    radar_reset: 'إعادة ضبط الرادار',
    radar_viewpoint: 'منظور العرض:',
    radar_opt_in: 'موافقة المشاركة:',

    // My Moment
    moment_title: 'لحظتي — فيديو وبطاقة التخرج الشخصية',
    moment_msg_placeholder: 'رسالة قصيرة اختيارية (مثال: شكراً لعائلتي)',
    moment_portrait: 'إضافة صورة شخصية محلية اختيارية (لا تُرفع للإنترنت)',
    moment_play: 'تشغيل المعاينة',
    moment_pause: 'إيقاف مؤقت',
    moment_replay: 'إعادة العرض',
    moment_record: 'تسجيل وتنزيل الفيديو (WebM)',
    moment_card: 'تنزيل بطاقة التهنئة (PNG)',

    // Guest Guide
    guest_title: 'دليل الضيف — بدون تسجيل حساب',
    guest_subtitle: 'كل ما تحتاجه للوصول إلى الحرم الجامعي ومدرجات الإستاد واللقاء بالخريج بوضوح.',
    guest_arrival: 'توقيت الوصول',
    guest_parking: 'المواقف و ReturnPath',
    guest_shuttles: 'الحافلات الترددية',
    guest_entrances: 'بوابات الإستاد للضيوف',
    guest_seating: 'الجلوس في المدرجات',
    guest_accessibility: 'خدمات كبار السن وذوي الإعاقة',
    guest_meeting: 'اللقاء بالخريج بعد الحفل',
    returnpath_save: 'حفظ موقفي (ReturnPath)',
    returnpath_saved: 'موقفك المحفوظ حالياً:',
    open_on_map: 'افتح على الخريطة',

    // Map
    map_title: 'خريطة الحرم التفاعلية (2D / 3D)',
    map_search: 'ابحث عن مبنى، بوابة، موقف، أو محطة...',
    map_mode_2d: 'خريطة 2D',
    map_mode_3d: 'خريطة 3D (Three.js)',
    map_mode_explore: 'وضع الاستكشاف (أرضي)',
    map_low_quality: 'وضع الأداء الخفيف',
    map_jump_stadium: 'الانتقال لنموذج الإستاد',
    explore_label: 'إعادة بناء افتراضية — ليست Street View حقيقية',
    explore_exit: 'العودة للخريطة',
    gps_title: 'موقعي الحالي (اختياري)',
    gps_start: 'تحديد موقعي (GPS)',
    gps_stop: 'إيقاف التتبع',
    gps_virtual: 'استخدام موقع افتراضي على الخريطة',
    smartpark_title: 'SmartPark — محاكاة إشغال المواقف',
    shuttlesync_title: 'ShuttleSync — محاكاة 54 حافلة ترددية',
    sim_pause: 'إيقاف المحاكاة',
    sim_resume: 'استئناف المحاكاة',
    sim_reset: 'إعادة ضبط',

    // Help Drawer
    help_title: 'كيف يمكننا مساعدتك؟',
    help_subtitle: 'نحن هنا لمساعدتك في كل خطوة من رحلتك',
    help_ask_ai: 'اسأل المساعد الذكي',
    help_ai_disclaimer: 'بحث محلي مبني على المصادر والأسئلة الشائعة (ليس خدمة ذكاء اصطناعي حية)',
    help_counselor: 'تواصل مع المرشد',
    help_search_placeholder: 'اكتب سؤالك هنا (مثال: موقف، بوابة، كبار السن)...',
    help_quick_heading: 'أسئلة سريعة',
    help_open_station: 'انتقل للمحطة المرتبطة',
    help_close: 'إغلاق المساعدة',

    footer_note: 'KFUPath — نموذج هاكاثون حفل التخرج (دفعة 57) • يعمل محلياً بالكامل بدون حسابات أو قواعد بيانات خارجية.'
  },
  en: {
    brand_title: 'KFUPath — Digital Graduation Journey',
    skip_to_content: 'Skip to main content',
    nav_home: 'Home',
    nav_graduate: 'Graduate journey',
    nav_guest: 'Guest guide',
    nav_map: 'Map',
    nav_help: 'Help',
    menu_label: 'Toggle menu',

    // Landing
    hero_title: 'Your journey, made clear',
    hero_subtitle: 'From your first step to the moment you reunite',
    hero_cta: 'Start your journey',
    hero_caption: 'Illustrative scene of the KFUPM Water Tower',
    role_grad_title: 'I am a graduate',
    role_grad_desc: 'Your complete step-by-step graduation guide from eligibility and gown pickup to seating and certificate procession.',
    role_grad_cta: 'Start as graduate',
    role_guest_title: 'I am a guest',
    role_guest_desc: 'Your clear, account-free guide to campus parking, stadium gates, accessible services, and meeting your graduate.',
    role_guest_cta: 'Start as guest',
    map_preview_label: 'Illustrative preview',
    map_preview_open: 'Open full interactive map',
    map_zoom_in: 'Zoom in',
    map_zoom_out: 'Zoom out',
    map_reset: 'Reset view',

    // Prototype & Demo Labels
    demo_badge: 'Batch 57 prototype demo data (not confirmed operational directions)',
    fictional_badge: 'Fictional sample graduate record',
    simulated_badge: 'Local deterministic simulation — not live telemetry',
    reset_demo: 'Reset demo state',

    // Graduate Journey
    grad_page_title: 'Graduate Journey — 11 Stations',
    select_profile: 'Select fictional graduate profile',
    switch_profile: 'Switch graduate',
    search_profile_placeholder: 'Search by name or sample student ID...',
    filter_all_genders: 'All categories',
    filter_male: 'Male graduates',
    filter_female: 'Female graduates',
    filter_all_colleges: 'All colleges (6)',
    filter_all_degrees: 'All degrees',
    profiles_count: 'records available',
    countdown_title: 'Ceremony Countdown (Riyadh Time)',
    countdown_days: 'Days',
    countdown_hours: 'Hours',
    countdown_mins: 'Mins',
    countdown_secs: 'Secs',
    countdown_ceremony_day: 'Today is Graduation Day!',
    countdown_after: 'Demo ceremony time has passed — see After the Ceremony',
    demo_clock_label: 'Demo Date/Time (Asia/Riyadh):',
    reset_real_time: 'Reset to real Riyadh time',
    recommended_station: 'Recommended station now',
    active_stations: 'Currently active stations',
    completed_count: 'completed',
    mark_complete: 'Mark station complete',
    mark_incomplete: 'Undo completion',
    prev_station: 'Previous station',
    next_station: 'Next station',
    what_do: 'What do I do?',
    where_go: 'Where do I go?',
    when_time: 'When is it?',
    what_bring: 'What do I bring?',
    what_next: 'What comes next?',
    more_details: 'Additional details, category notes & source',
    grad_day_mode: 'Graduation Day Mode (Apr 15, 2027)',
    grad_day_sub: 'Schedule-driven chronological view — not live operational status.',
    grad_pass_title: 'Graduate Pass (Informational)',
    grad_pass_disclaimer: 'Informational summary only — not an official admission pass.',
    pass_gathering: 'Gathering point',
    pass_entrance: 'Stadium entrance',
    pass_zone: 'Seating zone',
    pass_row_seat: 'Row / Seat',
    pass_march: 'March order',
    pass_guests: 'Max guests',
    pass_gown: 'Gown appointment',
    pass_parking: 'Designated lot',

    // Invitations
    invite_title: 'Guest Guidance Slots (Maximum 2 Guests)',
    invite_cap_note: 'Latest instructor clarification enforced: maximum 2 guests per graduate. Links open the account-free Guest Guide, contain no student ID or seat data, and are not official admission tickets.',
    invite_slot: 'Guest',
    invite_name_placeholder: 'Optional local guest name',
    invite_copy: 'Copy Guest Guide link',
    invite_share: 'Share link',
    invite_whatsapp: 'Share via WhatsApp',
    meeting_point_title: 'Agreed Post-Ceremony Meeting Point',
    meeting_point_save: 'Save meeting point',
    meeting_point_custom: 'Or enter a private meeting note',

    // Stadium
    stadium_title: 'KFUPM Stadium (Building 36) — Seating & Procession',
    stadium_2d: '2D Schematic View',
    stadium_3d: '3D View (Three.js)',
    stadium_play: 'Play procession',
    stadium_pause: 'Pause',
    stadium_replay: 'Replay',
    stadium_rotate: 'Rotate 90°',
    stadium_reset: 'Reset view',
    stadium_approx_note: 'Approximate V5 schematic model; row and seat are shown as record text without individual chair geometry.',

    // Guest Radar
    radar_title: 'Simulated Guest Radar',
    radar_locked: 'Radar stays locked until explicit ceremony release (never unlocked by clock alone).',
    radar_trigger_release: 'Trigger simulated ceremony release',
    radar_stop_all: 'Stop sharing',
    radar_reset: 'Reset radar',
    radar_viewpoint: 'Viewpoint:',
    radar_opt_in: 'Sharing consent:',

    // My Moment
    moment_title: 'My Moment — Personalized Video & Celebration Card',
    moment_msg_placeholder: 'Optional short message (e.g., Thank you family)',
    moment_portrait: 'Optional local portrait photo (never uploaded)',
    moment_play: 'Play preview',
    moment_pause: 'Pause',
    moment_replay: 'Replay',
    moment_record: 'Record & download video (WebM)',
    moment_card: 'Download celebration card (PNG)',

    // Guest Guide
    guest_title: 'Guest Guide — No Account Required',
    guest_subtitle: 'Everything you need to arrive on campus, enter the stadium stands, and reunite with your graduate.',
    guest_arrival: 'Arrival Timing',
    guest_parking: 'Parking & ReturnPath',
    guest_shuttles: 'Shuttle Buses',
    guest_entrances: 'Guest Stadium Gates',
    guest_seating: 'Stand Seating',
    guest_accessibility: 'Elderly & Accessibility Services',
    guest_meeting: 'Meeting the Graduate',
    returnpath_save: 'Save my parking (ReturnPath)',
    returnpath_saved: 'Currently saved parking:',
    open_on_map: 'Open on map',

    // Map
    map_title: 'Interactive Campus Map (2D / 3D)',
    map_search: 'Search buildings, gates, parking, or stops...',
    map_mode_2d: '2D Map',
    map_mode_3d: '3D Map (Three.js)',
    map_mode_explore: 'Explore Mode (Ground)',
    map_low_quality: 'Low-quality mode',
    map_jump_stadium: 'Open Stadium model',
    explore_label: 'Virtual reconstruction — not real Street View',
    explore_exit: 'Return to map',
    gps_title: 'My Location (Opt-in)',
    gps_start: 'Locate me (GPS)',
    gps_stop: 'Stop tracking',
    gps_virtual: 'Use virtual map position',
    smartpark_title: 'SmartPark — Occupancy Simulation',
    shuttlesync_title: 'ShuttleSync — 54-Bus Fleet Simulation',
    sim_pause: 'Pause simulation',
    sim_resume: 'Resume simulation',
    sim_reset: 'Reset',

    // Help Drawer
    help_title: 'How can we help you?',
    help_subtitle: 'We are here to guide you at every step of your journey',
    help_ask_ai: 'Ask Smart Assistant',
    help_ai_disclaimer: 'Local source-based FAQ search (not a live AI service)',
    help_counselor: 'Contact Counselor',
    help_search_placeholder: 'Type your question (e.g., parking, gate, elderly)...',
    help_quick_heading: 'Quick questions',
    help_open_station: 'Go to related station',
    help_close: 'Close help',

    footer_note: 'KFUPath — Batch 57 Graduation Hackathon Prototype • Runs completely locally with no accounts or external database.'
  }
};

let currentLang = getLang();

export function getCurrentLang() {
  return currentLang;
}

export function t(key) {
  return (DICT[currentLang] && DICT[currentLang][key]) || DICT.ar[key] || key;
}

export function pick(obj, baseKey) {
  if (!obj) return '';
  const k = `${baseKey}_${currentLang}`;
  return obj[k] ?? obj[`${baseKey}_ar`] ?? obj[`${baseKey}_en`] ?? '';
}

export function applyDocumentLang(lang) {
  currentLang = lang === 'en' ? 'en' : 'ar';
  setLang(currentLang);
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    if (key) el.setAttribute('aria-label', t(key));
  });
  window.dispatchEvent(new CustomEvent('kfupath:langchange', { detail: { lang: currentLang } }));
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

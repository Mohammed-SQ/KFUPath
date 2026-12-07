// KFUPath v3.0 — Lightweight Account-Free Guest Guide Controller
import { loadAllData } from './data-service.js';
import { initAppShell, setFaqData, setHelpContext, showToast } from './app-shell.js';
import { getCurrentLang, t, escapeHtml } from './i18n.js';
import { iconSvg } from './icons.js';
import {
  getSavedParkingLot,
  setSavedParkingLot,
  getGuestMeeting,
  setGuestMeeting
} from './storage.js';
import { simulationEngine } from './simulation-engine.js';

let appData = null;

function sanitizeParam(val, maxLen = 80) {
  return String(val || '').replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function hydrateFromSafeUrl() {
  const params = new URLSearchParams(window.location.search);
  const allowedMeetings = new Set(['meeting-plaza', 'water-tower', 'gate-west-1']);
  const mp = params.get('meeting');
  const note = sanitizeParam(params.get('note'), 100);
  if (mp && allowedMeetings.has(mp)) {
    setGuestMeeting(mp, note);
  }
  return {
    guestName: sanitizeParam(params.get('guest'), 40)
  };
}

function renderGuestPage(urlInfo) {
  const isAr = getCurrentLang() === 'ar';
  const savedLotId = getSavedParkingLot();
  const meeting = getGuestMeeting();
  const host = document.getElementById('guest-content-host');
  const conflict = appData.config.overrides.guest_arrival_demo_assumption;

  const meetingLoc = appData.campus.locations.find((l) => l.id === meeting.meetingPoint) || {
    name_ar: 'ساحة اللقاء الرئيسية (شرق الإستاد)',
    name_en: 'Main Post-Ceremony Meeting Plaza'
  };

  const guestLots = appData.transport.parking_lots.filter((l) => ['guest', 'guest_overflow', 'accessible'].includes(l.category));

  host.innerHTML = `
    <section class="guest-hero-strip">
      <div>
        <span class="badge badge-lime" style="margin-bottom:8px;">
          ${urlInfo.guestName
            ? (isAr ? `مرحباً بك يا ${urlInfo.guestName} في دليل الضيف` : `Welcome, ${urlInfo.guestName}, to the Guest Guide`)
            : escapeHtml(t('guest_title'))}
        </span>
        <h1 style="margin:0 0 6px;font-size:var(--text-2xl);">${escapeHtml(t('guest_title'))}</h1>
        <p style="margin:0;color:var(--text-secondary);max-width:60ch;">${escapeHtml(t('guest_subtitle'))}</p>
      </div>
      <div class="guest-big-actions">
        <a class="btn btn-primary" href="map.html">${iconSvg('map', 'icon-sm')} ${escapeHtml(t('open_on_map'))}</a>
        <a class="btn btn-secondary" href="map.html#shuttlesync">${iconSvg('bus', 'icon-sm')} ${escapeHtml(t('guest_shuttles'))}</a>
      </div>
    </section>

    <div class="demo-banner" style="margin-bottom:20px;">
      <span>${escapeHtml(isAr ? appData.config.meta.disclaimer_ar : appData.config.meta.disclaimer_en)}</span>
    </div>

    <div class="guest-cards-grid">
      <!-- 1. Arrival Timing -->
      <article class="guest-card">
        <div>
          <div class="guest-card-head">
            <div class="guest-card-icon">${iconSvg('clock', 'icon-lg')}</div>
            <h2 style="margin:0;font-size:1.2rem;">${escapeHtml(t('guest_arrival'))}</h2>
          </div>
          <p style="margin:12px 0 8px;">
            ${isAr
              ? 'يبدأ الحفل الرسمي الخميس 15 أبريل 2027 الساعة 8:00 مساءً بتوقيت الرياض في الإستاد الرياضي (مبنى 36).'
              : 'The official ceremony starts Thursday, Apr 15, 2027 at 20:00 Riyadh time at the Stadium (Building 36).'}
          </p>
          <div class="badge badge-warning" style="white-space:normal;line-height:1.5;padding:8px 12px;">
            ${escapeHtml(isAr ? conflict.note_ar : conflict.note_en)}
          </div>
        </div>
      </article>

      <!-- 2. Designated Parking & ReturnPath -->
      <article class="guest-card">
        <div>
          <div class="guest-card-head">
            <div class="guest-card-icon">${iconSvg('parking', 'icon-lg')}</div>
            <h2 style="margin:0;font-size:1.2rem;">${escapeHtml(t('guest_parking'))}</h2>
          </div>
          <p style="margin:12px 0 10px;color:var(--text-secondary);">
            ${isAr
              ? 'اختر موقفك واحفظه محلياً لتعود إليه بسهولة بعد الحفل عبر ReturnPath:'
              : 'Select and save your parking lot locally for an easy post-ceremony ReturnPath:'}
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <select id="guest-lot-select" class="select" style="flex:1;min-width:190px;" aria-label="${escapeHtml(t('guest_parking'))}">
              ${guestLots.map((l) => `<option value="${l.id}" ${savedLotId === l.id ? 'selected' : ''}>${escapeHtml(isAr ? l.name_ar : l.name_en)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-primary btn-sm" id="guest-save-lot">${escapeHtml(t('returnpath_save'))}</button>
          </div>
          ${savedLotId ? `<span class="badge badge-success">${escapeHtml(t('returnpath_saved'))} ${escapeHtml(savedLotId.toUpperCase())}</span>` : ''}
        </div>
        <div class="guest-big-actions">
          <a class="btn btn-secondary btn-sm" href="map.html#smartpark">${iconSvg('mapPin', 'icon-sm')} ${isAr ? 'مواقف SmartPark والعودة للموقف' : 'SmartPark & ReturnPath Map'}</a>
        </div>
      </article>

      <!-- 3. Guest Stadium Entrances -->
      <article class="guest-card">
        <div>
          <div class="guest-card-head">
            <div class="guest-card-icon">${iconSvg('mapPin', 'icon-lg')}</div>
            <h2 style="margin:0;font-size:1.2rem;">${escapeHtml(t('guest_entrances'))}</h2>
          </div>
          <p style="margin:10px 0;font-size:0.86rem;color:var(--text-secondary);">
            ${isAr ? 'بوابات مشاة الإستاد (مبنى 36) مستقلة عن بوابات مركبات الجامعة:' : 'Building 36 pedestrian gates are distinct from university vehicle gates:'}
          </p>
          <div class="entrance-list">
            <div class="entrance-row"><strong>${isAr ? 'البوابة الغربية 1 (W1)' : 'West Gate 1 (W1)'}</strong><span class="badge badge-lime">${isAr ? 'ضيوف — فئة 1' : 'Guests — Cat 1'}</span></div>
            <div class="entrance-row"><strong>${isAr ? 'البوابة الشمالية 2 (N2)' : 'North Gate 2 (N2)'}</strong><span class="badge badge-info">${isAr ? 'ضيوف — فئة 2' : 'Guests — Cat 2'}</span></div>
            <div class="entrance-row"><strong>${isAr ? 'البوابة الجنوبية 4 (S4)' : 'South Gate 4 (S4)'}</strong><span class="badge badge-success">${isAr ? 'كبار السن وذوو الإعاقة' : 'Elderly & Accessible'}</span></div>
          </div>
        </div>
      </article>

      <!-- 4. Free Seating & Accessibility -->
      <article class="guest-card">
        <div>
          <div class="guest-card-head">
            <div class="guest-card-icon">${iconSvg('accessibility', 'icon-lg')}</div>
            <h2 style="margin:0;font-size:1.2rem;">${escapeHtml(t('guest_seating'))} & ${escapeHtml(t('guest_accessibility'))}</h2>
          </div>
          <p style="margin:12px 0 8px;">
            <strong>${isAr ? 'الجلوس الحر:' : 'Free Seating:'}</strong>
            ${isAr
              ? 'مدرجات الضيوف بنظام الجلوس الحر بدون حجز مقاعد فردية (توجيه مرفق خاضع للتأكيد الرسمي النهائي).'
              : 'Guest stands follow free seating with no seat booking or reservations (supplied guidance subject to final official confirmation).'}
          </p>
          <p style="margin:0;color:var(--text-secondary);">
            <strong>${isAr ? 'كبار السن وذوو الإعاقة:' : 'Accessibility:'}</strong>
            ${isAr
              ? 'موقف P-ACC قريب مباشرة من البوابة الجنوبية 4 الميسّرة مع عربات نقل ترددية (مسار R5).'
              : 'Lot P-ACC sits next to accessible South Gate 4 with dedicated golf-cart transfers (Route R5).'}
          </p>
        </div>
      </article>

      <!-- 5. Meeting the Graduate + Simulated Radar Link -->
      <article class="guest-card" style="grid-column:1 / -1;">
        <div class="guest-card-head">
          <div class="guest-card-icon">${iconSvg('users', 'icon-lg')}</div>
          <h2 style="margin:0;font-size:1.2rem;">${escapeHtml(t('guest_meeting'))}</h2>
        </div>
        <p style="margin:10px 0 6px;">
          <strong>${isAr ? 'نقطة اللقاء المتفق عليها:' : 'Agreed Meeting Point:'}</strong>
          <span style="color:var(--kfupm-lime-400);font-weight:700;">${escapeHtml(isAr ? meetingLoc.name_ar : meetingLoc.name_en)}</span>
          ${meeting.meetingNote ? ` — <span>${escapeHtml(meeting.meetingNote)}</span>` : ''}
        </p>
        <p style="margin:0;font-size:0.86rem;color:var(--text-secondary);">
          ${isAr
            ? 'انتظر إعلان انتهاء الحفل الرسمي قبل التوجه لنقطة اللقاء. لمشاهدة محاكاة رادار الضيوف التمثيلية، افتح الخريطة أو محطة بعد الحفل.'
            : 'Wait for the official ceremony release announcement before heading to the meeting point. To preview the simulated Guest Radar, open the map or After the Ceremony station.'}
        </p>
        <div class="guest-big-actions">
          <a class="btn btn-primary" href="map.html?focus=${encodeURIComponent(meeting.meetingPoint)}">${iconSvg('mapPin', 'icon-sm')} ${isAr ? 'عرض نقطة اللقاء على الخريطة' : 'Show Meeting Point on Map'}</a>
          <a class="btn btn-secondary" href="graduate.html?station=11">${iconSvg('radar', 'icon-sm')} ${isAr ? 'تجربة محاكاة رادار الضيوف' : 'Try Guest Radar Simulation'}</a>
        </div>
      </article>
    </div>
  `;

  document.getElementById('guest-save-lot').addEventListener('click', () => {
    const lotId = document.getElementById('guest-lot-select').value;
    setSavedParkingLot(lotId);
    renderGuestPage(urlInfo);
    showToast(isAr ? 'تم حفظ موقفك في ReturnPath' : 'Parking lot saved in ReturnPath');
  });
}

async function initGuestPage() {
  initAppShell({ activePage: 'guest' });
  setHelpContext('guest', null);
  const urlInfo = hydrateFromSafeUrl();
  try {
    appData = await loadAllData();
    setFaqData(appData.faq);
    simulationEngine.init(appData.transport, appData.campus);
    renderGuestPage(urlInfo);
    window.addEventListener('kfupath:langchange', () => renderGuestPage(urlInfo));
  } catch (err) {
    document.getElementById('guest-content-host').innerHTML = `<div class="error-card"><p>${escapeHtml(err.message)}</p></div>`;
  }
}

initGuestPage();

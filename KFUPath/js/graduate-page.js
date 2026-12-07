// KFUPath v3.0 — Graduate Journey Controller (All 11 Official Stations + Innovations)
import { loadAllData } from './data-service.js';
import { initAppShell, setFaqData, setHelpContext, showToast } from './app-shell.js';
import { getCurrentLang, t, escapeHtml } from './i18n.js';
import { iconSvg } from './icons.js';
import {
  getSelectedProfileId,
  setSelectedProfileId,
  getProfileData,
  updateProfileData,
  toggleStationComplete,
  getSavedParkingLot,
  setSavedParkingLot,
  resetDemoState
} from './storage.js';
import {
  getNow,
  isDemoTimeActive,
  setDemoTime,
  getRiyadhParts,
  getCountdown,
  isGraduationDay,
  evaluateJourneySchedule,
  getGradDayNextStepId
} from './time-service.js';
import { simulationEngine } from './simulation-engine.js';
import { StadiumVisualizer } from './stadium-viz.js';
import { MyMomentStudio } from './my-moment.js';

let appData = null;
let selectedProfile = null;
let activeStationId = 1;
let pickerOpen = false;
let stadiumViz = null;
let momentStudio = null;
let countdownTimer = null;
let unsubSim = null;

function readInitialStationFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const st = Number(params.get('station'));
  if (Number.isInteger(st) && st >= 1 && st <= 11) return st;
  return null;
}

function getActiveProfile() {
  const savedId = getSelectedProfileId();
  if (savedId) {
    const found = appData.graduates.find((g) => g.id === savedId);
    if (found) return found;
  }
  return appData.graduates[0];
}

function renderTopBars() {
  const lang = getCurrentLang();
  const isAr = lang === 'ar';
  const p = selectedProfile;
  const topHost = document.getElementById('journey-top-host');
  const now = getNow();
  const riyadh = getRiyadhParts(now);
  const demoActive = isDemoTimeActive();

  const initials = (isAr ? p.name_ar : p.name_en).split(' ').slice(0, 2).map((w) => w[0]).join('');

  topHost.innerHTML = `
    <div class="journey-top-bar">
      <div class="panel profile-summary-card">
        <div class="profile-identity">
          <div class="profile-avatar" aria-hidden="true">${escapeHtml(initials)}</div>
          <div>
            <span class="badge badge-warning" style="margin-bottom:4px;">${escapeHtml(t('fictional_badge'))} • ${escapeHtml(p.id)}</span>
            <h1 class="profile-name">${escapeHtml(isAr ? p.name_ar : p.name_en)}</h1>
            <p class="profile-meta">
              ${escapeHtml(isAr ? p.college_ar : p.college_en)} •
              ${escapeHtml(isAr ? p.degree_ar : p.degree_en)} (${escapeHtml(isAr ? p.major_ar : p.major_en)})
            </p>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" id="toggle-picker-btn">
            ${iconSvg('users', 'icon-sm')}
            <span>${escapeHtml(t('switch_profile'))} (${appData.rawGraduateCount})</span>
          </button>
          <button type="button" class="btn btn-ghost btn-sm" id="reset-demo-btn">
            ${iconSvg('replay', 'icon-sm')}
            <span>${escapeHtml(t('reset_demo'))}</span>
          </button>
        </div>
      </div>

      <div class="panel clock-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:0.9rem;display:flex;align-items:center;gap:6px;">
            ${iconSvg('clock', 'icon-sm')}
            <span>${escapeHtml(t('countdown_title'))}</span>
          </strong>
          <span class="badge ${demoActive ? 'badge-warning' : 'badge-info'}">${escapeHtml(riyadh.fullStr)}</span>
        </div>

        <div id="countdown-host"></div>

        <div class="demo-clock-controls">
          <label class="sr-only" for="demo-preset-select">${escapeHtml(t('demo_clock_label'))}</label>
          <select id="demo-preset-select" class="select">
            <option value="">${isAr ? '— اختر توقيتاً تجريبياً (توقيت الرياض) —' : '— Select Demo Date/Time (Riyadh) —'}</option>
            ${appData.config.demo_presets.map((pr) => `
              <option value="${escapeHtml(pr.iso)}" ${getDemoPresetMatch(pr.iso) ? 'selected' : ''}>
                ${escapeHtml(isAr ? pr.label_ar : pr.label_en)}
              </option>
            `).join('')}
          </select>
          <button type="button" class="btn btn-ghost btn-sm" id="reset-clock-btn">${escapeHtml(t('reset_real_time'))}</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('toggle-picker-btn').addEventListener('click', () => {
    pickerOpen = !pickerOpen;
    renderProfilePicker();
  });

  document.getElementById('reset-demo-btn').addEventListener('click', () => {
    resetDemoState();
    simulationEngine.resetAll();
    selectedProfile = appData.graduates[0];
    setSelectedProfileId(selectedProfile.id);
    activeStationId = 1;
    renderAll();
    showToast(isAr ? 'تمت إعادة ضبط جميع بيانات العرض التجريبي' : 'All demo state has been reset');
  });

  document.getElementById('demo-preset-select').addEventListener('change', (e) => {
    setDemoTime(e.target.value || null);
    const sched = evaluateJourneySchedule(appData.stations, getProfileData(selectedProfile.id).completedStations, getNow());
    activeStationId = sched.recommendedStation.id;
    renderAll();
  });

  document.getElementById('reset-clock-btn').addEventListener('click', () => {
    setDemoTime(null);
    renderAll();
  });

  updateCountdownDisplay();
}

function getDemoPresetMatch(iso) {
  return isDemoTimeActive() && getNow().getTime() === new Date(iso).getTime();
}

function updateCountdownDisplay() {
  const host = document.getElementById('countdown-host');
  if (!host || !appData) return;
  const cd = getCountdown(appData.config.ceremony.ceremony_start, appData.config.ceremony.ceremony_date, getNow());
  if (cd.clamped) {
    host.innerHTML = `
      <div class="badge ${cd.phase === 'ceremony_day' ? 'badge-lime' : 'badge-info'}" style="width:100%;justify-content:center;padding:10px;">
        ${escapeHtml(cd.phase === 'ceremony_day' ? t('countdown_ceremony_day') : t('countdown_after'))}
      </div>
    `;
    return;
  }
  host.innerHTML = `
    <div class="countdown-row">
      <div class="countdown-unit"><span class="countdown-num">${cd.days}</span><span class="countdown-lbl">${escapeHtml(t('countdown_days'))}</span></div>
      <div class="countdown-unit"><span class="countdown-num">${String(cd.hours).padStart(2, '0')}</span><span class="countdown-lbl">${escapeHtml(t('countdown_hours'))}</span></div>
      <div class="countdown-unit"><span class="countdown-num">${String(cd.minutes).padStart(2, '0')}</span><span class="countdown-lbl">${escapeHtml(t('countdown_mins'))}</span></div>
      <div class="countdown-unit"><span class="countdown-num">${String(cd.seconds).padStart(2, '0')}</span><span class="countdown-lbl">${escapeHtml(t('countdown_secs'))}</span></div>
    </div>
  `;
}

function renderProfilePicker() {
  const host = document.getElementById('profile-picker-host');
  if (!pickerOpen) {
    host.innerHTML = '';
    return;
  }
  const lang = getCurrentLang();
  const isAr = lang === 'ar';

  host.innerHTML = `
    <section class="panel profile-picker-panel" aria-label="${escapeHtml(t('select_profile'))}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
        <h2 style="margin:0;font-size:1.1rem;">${escapeHtml(t('select_profile'))} (${appData.rawGraduateCount} ${escapeHtml(t('profiles_count'))})</h2>
        <button type="button" class="btn btn-ghost btn-sm" id="close-picker-btn">${iconSvg('close', 'icon-sm')}</button>
      </div>

      <div class="profile-filters">
        <input type="search" id="prof-search" class="input" placeholder="${escapeHtml(t('search_profile_placeholder'))}">
        <select id="prof-gender" class="select" aria-label="Gender filter">
          <option value="">${escapeHtml(t('filter_all_genders'))}</option>
          <option value="male">${escapeHtml(t('filter_male'))}</option>
          <option value="female">${escapeHtml(t('filter_female'))}</option>
        </select>
        <select id="prof-college" class="select" aria-label="College filter">
          <option value="">${escapeHtml(t('filter_all_colleges'))}</option>
          ${appData.colleges.map((c) => `<option value="${c.code}">${c.code} — ${escapeHtml(isAr ? c.name_ar : c.name_en)}</option>`).join('')}
        </select>
        <select id="prof-degree" class="select" aria-label="Degree filter">
          <option value="">${escapeHtml(t('filter_all_degrees'))}</option>
          <option value="UG">${isAr ? 'بكالوريوس' : "Bachelor's"}</option>
          <option value="PG_MS">${isAr ? 'ماجستير' : "Master's"}</option>
          <option value="PG_PHD">${isAr ? 'دكتوراه' : 'PhD'}</option>
        </select>
      </div>

      <div class="profile-results-list" id="prof-results-list"></div>
    </section>
  `;

  document.getElementById('close-picker-btn').addEventListener('click', () => {
    pickerOpen = false;
    renderProfilePicker();
  });

  const paintList = () => {
    const q = document.getElementById('prof-search').value.trim().toLowerCase();
    const g = document.getElementById('prof-gender').value;
    const c = document.getElementById('prof-college').value;
    const d = document.getElementById('prof-degree').value;

    const filtered = appData.graduates.filter((rec) => {
      if (g && rec.gender !== g) return false;
      if (c && rec.college_code !== c) return false;
      if (d && rec.degree_code !== d) return false;
      if (q) {
        const hay = `${rec.id} ${rec.name_ar} ${rec.name_en} ${rec.college_code} ${rec.major_ar} ${rec.major_en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const list = document.getElementById('prof-results-list');
    list.innerHTML = filtered.slice(0, 80).map((rec) => `
      <button type="button" class="profile-option-btn ${rec.id === selectedProfile.id ? 'is-selected' : ''}" data-pick-prof="${rec.id}">
        <div style="display:flex;justify-content:space-between;gap:6px;width:100%;">
          <strong>${escapeHtml(isAr ? rec.name_ar : rec.name_en)}</strong>
          <span class="badge badge-lime">${rec.college_code}</span>
        </div>
        <span style="font-size:0.8rem;color:var(--text-secondary);">
          ${escapeHtml(rec.id)} • ${escapeHtml(isAr ? rec.degree_ar : rec.degree_en)} • ${rec.gender === 'female' ? (isAr ? 'خريجة' : 'Female') : (isAr ? 'خريج' : 'Male')}
        </span>
      </button>
    `).join('') || `<p style="color:var(--text-muted);">${isAr ? 'لا توجد سجلات مطابقة.' : 'No matching records.'}</p>`;

    list.querySelectorAll('[data-pick-prof]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = appData.graduates.find((x) => x.id === btn.dataset.pickProf);
        if (next) {
          selectedProfile = next;
          setSelectedProfileId(next.id);
          setHelpContext('graduate', next);
          pickerOpen = false;
          renderAll();
          showToast(isAr ? `تم اختيار السجل: ${next.name_ar}` : `Selected profile: ${next.name_en}`);
        }
      });
    });
  };

  ['prof-search', 'prof-gender', 'prof-college', 'prof-degree'].forEach((id) => {
    document.getElementById(id).addEventListener('input', paintList);
    document.getElementById(id).addEventListener('change', paintList);
  });
  paintList();
}

function renderGradDayBanner() {
  const host = document.getElementById('grad-day-host');
  const now = getNow();
  if (!isGraduationDay(appData.config.ceremony.ceremony_date, now)) {
    host.innerHTML = '';
    return;
  }
  const isAr = getCurrentLang() === 'ar';
  const nextId = getGradDayNextStepId(appData.config.graduation_day_timeline, now);

  host.innerHTML = `
    <section class="panel grad-day-panel" aria-label="${escapeHtml(t('grad_day_mode'))}">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
        <div>
          <span class="badge badge-lime">${escapeHtml(t('grad_day_mode'))}</span>
          <p style="margin:6px 0 0;font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(t('grad_day_sub'))}</p>
        </div>
        <a class="btn btn-primary btn-sm" href="map.html">${iconSvg('map', 'icon-sm')} ${escapeHtml(t('open_on_map'))}</a>
      </div>
      <div class="grad-day-timeline">
        ${appData.config.graduation_day_timeline.map((step) => `
          <div class="timeline-step ${step.id === nextId ? 'is-next' : ''}">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <strong style="color:var(--kfupm-lime-400);">${escapeHtml(step.time)}</strong>
              ${step.id === nextId ? `<span class="badge badge-lime">${isAr ? 'الخطوة التالية' : 'Next up'}</span>` : ''}
            </div>
            <strong style="font-size:0.9rem;">${escapeHtml(isAr ? step.title_ar : step.title_en)}</strong>
            <p style="margin:0;font-size:0.78rem;color:var(--text-secondary);">${escapeHtml(isAr ? step.desc_ar : step.desc_en)}</p>
            <button type="button" class="btn btn-ghost btn-sm" data-jump-station="${step.station_id}" style="margin-top:auto;">
              ${isAr ? `افتح محطة ${step.station_id}` : `Open Station ${step.station_id}`}
            </button>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  host.querySelectorAll('[data-jump-station]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeStationId = Number(btn.dataset.jumpStation);
      renderJourneyBody();
    });
  });
}

function renderJourneyBody() {
  if (stadiumViz) { stadiumViz.destroy(); stadiumViz = null; }
  if (momentStudio) { momentStudio.destroy(); momentStudio = null; }

  const isAr = getCurrentLang() === 'ar';
  const p = selectedProfile;
  const pData = getProfileData(p.id);
  const completedSet = new Set(pData.completedStations);
  const sched = evaluateJourneySchedule(appData.stations, pData.completedStations, getNow());
  const station = appData.stations.find((s) => s.id === activeStationId) || appData.stations[0];
  const stInfo = sched.byId[station.id];
  const isCompleted = completedSet.has(station.id);
  const pct = Math.round((completedSet.size / 11) * 100);

  // Progress & 11-station rail
  const progressHost = document.getElementById('journey-progress-host');
  progressHost.innerHTML = `
    <div class="progress-header">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <strong>${completedSet.size} / 11 ${escapeHtml(t('completed_count'))} (${pct}%)</strong>
        <button type="button" class="badge badge-info" id="jump-recommended-btn" style="cursor:pointer;">
          ${escapeHtml(t('recommended_station'))}: #${sched.recommendedStation.id} ${escapeHtml(isAr ? sched.recommendedStation.title_ar : sched.recommendedStation.title_en)}
        </button>
        ${sched.activeStations.length > 1 ? `
          <span class="badge badge-warning">
            ${escapeHtml(t('active_stations'))}: ${sched.activeStations.map((s) => `#${s.id}`).join(', ')}
          </span>
        ` : ''}
      </div>
      <span style="font-size:0.8rem;color:var(--text-muted);">
        ${isAr ? 'يمكنك تصفح جميع المحطات يدوياً في أي وقت' : 'All 11 stations remain manually browsable anytime'}
      </span>
    </div>

    <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
      <div class="progress-fill" style="width:${pct}%;"></div>
    </div>

    <nav class="station-rail" aria-label="11 Official Stations">
      ${appData.stations.map((st) => {
        const done = completedSet.has(st.id);
        const rec = sched.recommendedStation.id === st.id;
        const active = st.id === station.id;
        return `
          <button type="button" class="station-pill ${active ? 'is-active' : ''} ${done ? 'is-completed' : ''} ${rec ? 'is-recommended' : ''}" data-station-id="${st.id}" aria-current="${active ? 'step' : 'false'}">
            <span class="station-num">${done ? iconSvg('check', 'icon-sm') : st.id}</span>
            <span>${escapeHtml(isAr ? st.title_ar : st.title_en)}</span>
          </button>
        `;
      }).join('')}
    </nav>
  `;

  progressHost.querySelectorAll('[data-station-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeStationId = Number(btn.dataset.stationId);
      renderJourneyBody();
    });
  });

  document.getElementById('jump-recommended-btn')?.addEventListener('click', () => {
    activeStationId = sched.recommendedStation.id;
    renderJourneyBody();
  });

  // Personalization overlays per station
  let personalizedWhere = isAr ? station.where_ar : station.where_en;
  let personalizedWhen = isAr ? station.when_ar : station.when_en;

  if (station.id === 2 || station.id === 3) {
    personalizedWhen = `${p.gown_appointment_date} (${p.gown_appointment_slot}) — ${isAr ? 'بتوقيت الرياض' : 'Riyadh time'}`;
    personalizedWhere = isAr ? p.effective_gathering_ar : p.effective_gathering_en;
  } else if (station.id === 6) {
    const lot = appData.transport.parking_lots.find((l) => l.id === p.parking_lot);
    if (lot) personalizedWhere = isAr ? lot.name_ar : lot.name_en;
  } else if (station.id === 7) {
    const route = appData.transport.shuttle_routes.find((r) => r.id === p.shuttle_route);
    if (route) personalizedWhere = isAr ? route.name_ar : route.name_en;
  } else if (station.id === 8) {
    personalizedWhere = isAr
      ? `${p.effective_gathering_ar} ← البوابة الشرقية 3 للإستاد (مبنى 36)`
      : `${p.effective_gathering_en} → Stadium East Gate 3 (Building 36)`;
  } else if (station.id === 9) {
    personalizedWhere = isAr
      ? `الإستاد (مبنى 36) • قطاع ${p.seat_zone} • صف ${p.seat_row} • مقعد ${p.seat_number}`
      : `Stadium (Building 36) • Zone ${p.seat_zone} • Row ${p.seat_row} • Seat ${p.seat_number}`;
  } else if (station.id === 10) {
    personalizedWhere = isAr
      ? `المنصة الغربية (مبنى 36) • ترتيب المسيرة #${p.march_order}`
      : `West Stage (Building 36) • March Order #${p.march_order}`;
  }

  const genderNote = p.gender === 'female'
    ? (isAr ? station.gender_notes.female_ar : station.gender_notes.female_en)
    : (isAr ? station.gender_notes.male_ar : station.gender_notes.male_en);

  const bringItems = isAr ? station.bring_ar : station.bring_en;
  const steps = isAr ? station.steps_ar : station.steps_en;

  const windowBadgeText = stInfo.windowState === 'active'
    ? (isAr ? 'النافذة نشطة حالياً' : 'Window active now')
    : stInfo.windowState === 'past'
      ? (isAr ? 'مضى وقت النافذة' : 'Window elapsed')
      : (isAr ? 'محطة قادمة' : 'Upcoming window');

  const stationHost = document.getElementById('station-detail-host');
  stationHost.innerHTML = `
    <article class="panel" id="active-station-card">
      <div class="station-card-header">
        <div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span class="badge badge-lime">${isAr ? `المحطة ${station.id} من 11` : `Station ${station.id} of 11`}</span>
            <span class="badge ${stInfo.windowState === 'active' ? 'badge-success' : stInfo.windowState === 'past' ? 'badge-warning' : 'badge-info'}">${escapeHtml(windowBadgeText)}</span>
            ${isCompleted ? `<span class="badge badge-success">${iconSvg('checkCircle', 'icon-sm')} ${escapeHtml(t('completed_count'))}</span>` : ''}
          </div>
          <h2 class="station-title">${escapeHtml(isAr ? station.title_ar : station.title_en)}</h2>
        </div>

        <button type="button" class="btn ${isCompleted ? 'btn-ghost' : 'btn-primary'} btn-sm" id="toggle-complete-btn">
          ${iconSvg(isCompleted ? 'replay' : 'check', 'icon-sm')}
          <span>${escapeHtml(isCompleted ? t('mark_incomplete') : t('mark_complete'))}</span>
        </button>
      </div>

      <p style="margin:0 0 14px;font-size:1.02rem;color:var(--text-primary);">${escapeHtml(isAr ? station.summary_ar : station.summary_en)}</p>

      <div class="station-facts-grid">
        <div class="fact-tile">
          <div class="fact-tile-label">${iconSvg('mapPin', 'icon-sm')} ${escapeHtml(t('where_go'))}</div>
          <p class="fact-tile-value">${escapeHtml(personalizedWhere)}</p>
        </div>
        <div class="fact-tile">
          <div class="fact-tile-label">${iconSvg('calendar', 'icon-sm')} ${escapeHtml(t('when_time'))}</div>
          <p class="fact-tile-value">${escapeHtml(personalizedWhen)}</p>
        </div>
        <div class="fact-tile">
          <div class="fact-tile-label">${iconSvg('checkCircle', 'icon-sm')} ${escapeHtml(t('what_bring'))}</div>
          <p class="fact-tile-value">${escapeHtml(bringItems.join(' • '))}</p>
        </div>
        <div class="fact-tile">
          <div class="fact-tile-label">${iconSvg(isAr ? 'arrowLeft' : 'arrowRight', 'icon-sm')} ${escapeHtml(t('what_next'))}</div>
          <p class="fact-tile-value">${escapeHtml(isAr ? station.next_ar : station.next_en)}</p>
        </div>
      </div>

      <h3 style="margin:14px 0 8px;font-size:0.96rem;color:var(--kfupm-lime-400);">${escapeHtml(t('what_do'))}</h3>
      <ol class="station-steps">
        ${steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
      </ol>

      <details class="expandable-details">
        <summary>${escapeHtml(t('more_details'))}</summary>
        <p style="margin:8px 0 6px;font-size:0.88rem;color:var(--text-primary);">${escapeHtml(genderNote)}</p>
        ${p.gathering_fallback_applied && (station.id === 3 || station.id === 8) ? `
          <p class="badge badge-warning" style="margin:6px 0;">
            ${isAr ? 'ملاحظة محوّل البيانات: حقل نقطة التجمع فارغ في السجل الأصلي — تم تطبيق بديل الدليل الرسمي حسب الفئة.' : 'Adapter note: raw gathering_point was null — applied official guide gender fallback.'}
          </p>
        ` : ''}
        <p style="margin:6px 0 0;font-size:0.78rem;color:var(--text-muted);">${escapeHtml(station.source_ref)}</p>
      </details>

      <div id="station-interactive-host"></div>

      <div class="station-footer-nav">
        <button type="button" class="btn btn-ghost" id="prev-station-btn" ${station.id === 1 ? 'disabled' : ''}>
          ${iconSvg(isAr ? 'arrowRight' : 'arrowLeft', 'icon-sm')}
          <span>${escapeHtml(t('prev_station'))}</span>
        </button>
        <button type="button" class="btn btn-primary" id="next-station-btn" ${station.id === 11 ? 'disabled' : ''}>
          <span>${escapeHtml(t('next_station'))}</span>
          ${iconSvg(isAr ? 'arrowLeft' : 'arrowRight', 'icon-sm')}
        </button>
      </div>
    </article>
  `;

  document.getElementById('toggle-complete-btn').addEventListener('click', () => {
    const nowDone = toggleStationComplete(p.id, station.id);
    renderJourneyBody();
    showToast(nowDone
      ? (isAr ? `تم إكمال المحطة ${station.id} بنجاح` : `Station ${station.id} marked complete`)
      : (isAr ? `تم التراجع عن إكمال المحطة ${station.id}` : `Station ${station.id} completion undone`));
  });

  document.getElementById('prev-station-btn')?.addEventListener('click', () => {
    if (activeStationId > 1) { activeStationId -= 1; renderJourneyBody(); }
  });
  document.getElementById('next-station-btn')?.addEventListener('click', () => {
    if (activeStationId < 11) { activeStationId += 1; renderJourneyBody(); }
  });

  mountStationInteractiveModule(station.id);
  renderGraduatePassSidebar();
}

function mountStationInteractiveModule(stationId) {
  const host = document.getElementById('station-interactive-host');
  if (!host) return;
  const isAr = getCurrentLang() === 'ar';
  const p = selectedProfile;
  const pData = getProfileData(p.id);

  if (stationId === 4) {
    // Invitations: strict 2-guest max (or 1 if raw record has 1)
    const allowedSlots = p.effective_guest_slots;
    const capNotice = p.guest_cap_applied
      ? (isAr
        ? `ملاحظة تعارض البيانات: السجل الأصلي يحتوي على ${p._raw_guest_tickets} تذاكر، وتم تقليصها تلقائياً إلى ضيفين فقط وفق توجيه المشرف الأخير.`
        : `Data override note: raw record listed ${p._raw_guest_tickets} tickets; capped to 2 slots per latest instructor clarification.`)
      : (allowedSlots < 2
        ? (isAr ? `السجل الأصلي يمنح ضيفاً واحداً فقط (لم تتم زيادته تلقائياً).` : `Original record allows ${allowedSlots} guest (preserved without increase).`)
        : '');

    const meetingOptions = [
      { id: 'meeting-plaza', ar: 'ساحة اللقاء الرئيسية (شرق الإستاد)', en: 'Main Meeting Plaza (East of Stadium)' },
      { id: 'water-tower', ar: 'ساحة برج الجامعة', en: 'KFUPM Water Tower Plaza' },
      { id: 'gate-west-1', ar: 'محيط البوابة الغربية 1', en: 'West Gate 1 Area' }
    ];

    host.innerHTML = `
      <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border-subtle);">
        <h3 style="margin:0 0 8px;">${escapeHtml(t('invite_title'))}</h3>
        <p style="margin:0 0 10px;font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(t('invite_cap_note'))}</p>
        ${capNotice ? `<div class="demo-banner" style="margin-bottom:12px;">${escapeHtml(capNotice)}</div>` : ''}

        <div class="panel" style="margin-bottom:14px;">
          <strong style="display:block;margin-bottom:8px;">${escapeHtml(t('meeting_point_title'))}</strong>
          <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:center;" class="meeting-form-row">
            <select id="grad-meeting-select" class="select">
              ${meetingOptions.map((m) => `<option value="${m.id}" ${pData.meetingPoint === m.id ? 'selected' : ''}>${escapeHtml(isAr ? m.ar : m.en)}</option>`).join('')}
            </select>
            <input type="text" id="grad-meeting-note" class="input" maxlength="100" value="${escapeHtml(pData.meetingNote)}" placeholder="${escapeHtml(t('meeting_point_custom'))}">
            <button type="button" class="btn btn-secondary btn-sm" id="save-meeting-btn">${escapeHtml(t('meeting_point_save'))}</button>
          </div>
        </div>

        <div class="invite-slots-grid">
          ${Array.from({ length: allowedSlots }).map((_, idx) => {
            const slotVal = pData.guestSlots[idx]?.name || '';
            return `
              <div class="invite-slot-card">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong>${escapeHtml(t('invite_slot'))} #${idx + 1}</strong>
                  <span class="badge badge-lime">${isAr ? 'دليل بدون حساب' : 'Account-free guide'}</span>
                </div>
                <input type="text" class="input" data-guest-slot-name="${idx}" value="${escapeHtml(slotVal)}" placeholder="${escapeHtml(t('invite_name_placeholder'))}">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <button type="button" class="btn btn-primary btn-sm" data-copy-guest-link="${idx}">${iconSvg('copy', 'icon-sm')} ${escapeHtml(t('invite_copy'))}</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-share-guest-link="${idx}">${iconSvg('share', 'icon-sm')} ${escapeHtml(t('invite_share'))}</button>
                  <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener noreferrer" data-wa-guest-link="${idx}" href="#">${escapeHtml(t('invite_whatsapp'))}</a>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    const buildSafeGuestUrl = (slotIdx) => {
      // Security & Privacy: NEVER include student ID, seat, or sensitive personal data in guest URL
      const url = new URL('guest.html', window.location.href);
      const mp = document.getElementById('grad-meeting-select')?.value || pData.meetingPoint;
      const note = (document.getElementById('grad-meeting-note')?.value || '').trim();
      const guestName = (host.querySelector(`[data-guest-slot-name="${slotIdx}"]`)?.value || '').trim();
      url.searchParams.set('meeting', mp);
      if (note) url.searchParams.set('note', note.slice(0, 80));
      if (guestName) url.searchParams.set('guest', guestName.slice(0, 40));
      return url.toString();
    };

    const syncWaLinks = () => {
      host.querySelectorAll('[data-wa-guest-link]').forEach((a) => {
        const idx = Number(a.dataset.waGuestLink);
        const link = buildSafeGuestUrl(idx);
        const text = isAr
          ? `دليل الضيف لحفل تخرج جامعة الملك فهد (دفعة 57): ${link}`
          : `KFUPM Batch 57 Graduation Guest Guide: ${link}`;
        a.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
      });
    };

    host.querySelector('#save-meeting-btn').addEventListener('click', () => {
      const mp = document.getElementById('grad-meeting-select').value;
      const note = document.getElementById('grad-meeting-note').value.trim();
      updateProfileData(p.id, { meetingPoint: mp, meetingNote: note });
      simulationEngine.setRadarMeetingPoint(mp);
      syncWaLinks();
      showToast(isAr ? 'تم حفظ نقطة اللقاء بنجاح' : 'Meeting point saved');
    });

    host.querySelectorAll('[data-guest-slot-name]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const slots = Array.from({ length: allowedSlots }).map((_, i) => ({
          name: (host.querySelector(`[data-guest-slot-name="${i}"]`)?.value || '').trim()
        }));
        updateProfileData(p.id, { guestSlots: slots });
        syncWaLinks();
      });
    });

    host.querySelectorAll('[data-copy-guest-link]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const url = buildSafeGuestUrl(Number(btn.dataset.copyGuestLink));
        try {
          await navigator.clipboard.writeText(url);
          showToast(isAr ? 'تم نسخ رابط دليل الضيف' : 'Guest Guide link copied');
        } catch {
          showToast(url);
        }
      });
    });

    host.querySelectorAll('[data-share-guest-link]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const url = buildSafeGuestUrl(Number(btn.dataset.shareGuestLink));
        if (navigator.share) {
          try {
            await navigator.share({ title: 'KFUPath Guest Guide', url });
            return;
          } catch { /* fallback below */ }
        }
        try { await navigator.clipboard.writeText(url); } catch { /* ignore */ }
        showToast(isAr ? 'تم نسخ الرابط للمشاركة' : 'Link copied for sharing');
      });
    });

    syncWaLinks();
  } else if (stationId === 6) {
    const savedLot = getSavedParkingLot();
    host.innerHTML = `
      <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <button type="button" class="btn btn-primary btn-sm" id="grad-save-lot-btn">
          ${iconSvg('parking', 'icon-sm')}
          <span>${isAr ? `حفظ موقفي المخصص (${p.parking_lot.toUpperCase()}) في ReturnPath` : `Save my lot (${p.parking_lot.toUpperCase()}) in ReturnPath`}</span>
        </button>
        <a class="btn btn-secondary btn-sm" href="map.html#smartpark">
          ${iconSvg('map', 'icon-sm')}
          <span>${isAr ? 'فتح محاكاة SmartPark على الخريطة' : 'Open SmartPark on Campus Map'}</span>
        </a>
        ${savedLot ? `<span class="badge badge-success">${escapeHtml(t('returnpath_saved'))} ${escapeHtml(savedLot.toUpperCase())}</span>` : ''}
      </div>
    `;
    host.querySelector('#grad-save-lot-btn').addEventListener('click', () => {
      setSavedParkingLot(p.parking_lot);
      mountStationInteractiveModule(6);
      showToast(isAr ? 'تم حفظ موقفك محلياً في ReturnPath' : 'Parking lot saved locally in ReturnPath');
    });
  } else if (stationId === 7 || stationId === 8 || stationId === 5) {
    host.innerHTML = `
      <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px;">
        <a class="btn btn-primary btn-sm" href="map.html${stationId === 7 ? '#shuttlesync' : ''}">
          ${iconSvg(stationId === 7 ? 'bus' : 'map', 'icon-sm')}
          <span>${stationId === 7
            ? (isAr ? 'متابعة محاكاة 54 حافلة (ShuttleSync)' : 'Open 54-Bus ShuttleSync Simulation')
            : (isAr ? 'عرض المسار على خريطة الحرم 2D/3D' : 'View route on 2D/3D Campus Map')}</span>
        </a>
      </div>
    `;
  } else if (stationId === 9 || stationId === 10) {
    stadiumViz = new StadiumVisualizer(host, appData.stadium, p, { autoPlayProcession: stationId === 10 });
  } else if (stationId === 11) {
    host.innerHTML = `
      <div id="guest-radar-host" style="margin-top:18px;"></div>
      <div id="my-moment-host"></div>
    `;
    renderGuestRadarPanel(document.getElementById('guest-radar-host'));
    momentStudio = new MyMomentStudio(
      document.getElementById('my-moment-host'),
      p,
      appData.collegeMap[p.college_code]
    );
  }
}

function renderGuestRadarPanel(host) {
  if (!host) return;
  const isAr = getCurrentLang() === 'ar';
  const r = simulationEngine.radar;
  const p = selectedProfile;
  const pData = getProfileData(p.id);
  const allowedSlots = p.effective_guest_slots;
  const activeParticipants = r.participants.filter((pt) => pt.role === 'graduate' || pt.slot <= allowedSlots);
  const targetLoc = appData.campus.locations.find((l) => l.id === r.meetingPointId) || { x: 450, y: 415, name_ar: 'ساحة اللقاء الرئيسية', name_en: 'Main Meeting Plaza' };

  const visibleCount = activeParticipants.filter((pt) => pt.optIn).length;

  host.innerHTML = `
    <div class="panel" style="border-color:var(--border-strong);">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
        <h3 style="margin:0;display:flex;align-items:center;gap:8px;">
          ${iconSvg('radar')}
          <span>${escapeHtml(t('radar_title'))}</span>
        </h3>
        <span class="badge badge-warning">${escapeHtml(t('simulated_badge'))}</span>
      </div>

      ${!r.released ? `
        <div class="demo-banner" style="margin-bottom:12px;">
          <span>${escapeHtml(t('radar_locked'))}</span>
          <button type="button" class="btn btn-primary btn-sm" id="radar-release-btn">
            ${escapeHtml(t('radar_trigger_release'))}
          </button>
        </div>
      ` : `
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;">
          <span class="badge badge-success">${isAr ? 'تم تفعيل إطلاق الحفل التمثيلي' : 'Simulated ceremony release active'}</span>
          <span class="badge badge-info">${isAr ? 'نقطة اللقاء:' : 'Meeting point:'} ${escapeHtml(isAr ? targetLoc.name_ar : targetLoc.name_en)}</span>
          <button type="button" class="btn btn-ghost btn-sm" id="radar-pause-btn">${escapeHtml(r.paused ? t('sim_resume') : t('sim_pause'))}</button>
          <button type="button" class="btn btn-danger btn-sm" id="radar-stop-btn">${escapeHtml(t('radar_stop_all'))}</button>
          <button type="button" class="btn btn-ghost btn-sm" id="radar-reset-btn">${escapeHtml(t('radar_reset'))}</button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:10px;font-size:0.84rem;">
          <strong>${escapeHtml(t('radar_opt_in'))}</strong>
          ${activeParticipants.map((pt) => {
            const label = pt.role === 'graduate'
              ? (isAr ? 'الخريج' : 'Graduate')
              : `${escapeHtml(t('invite_slot'))} #${pt.slot}${pData.guestSlots[pt.slot - 1]?.name ? ` (${escapeHtml(pData.guestSlots[pt.slot - 1].name)})` : ''}`;
            return `
              <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                <input type="checkbox" data-radar-optin="${pt.id}" ${pt.optIn ? 'checked' : ''}>
                <span>${label}</span>
              </label>
            `;
          }).join('')}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;font-size:0.84rem;">
          <strong>${escapeHtml(t('radar_viewpoint'))}</strong>
          ${activeParticipants.map((pt) => `
            <button type="button" class="chip-btn" data-radar-vp="${pt.id}" aria-pressed="${r.viewpoint === pt.id}">
              ${pt.role === 'graduate' ? (isAr ? 'منظور الخريج' : 'Graduate view') : `${t('invite_slot')} #${pt.slot}`}
            </button>
          `).join('')}
          <span style="color:var(--text-muted);font-size:0.78rem;">
            (${isAr ? `يظهر حالياً ${visibleCount} مشاركاً موافقاً — بدون مزامنة بين الأجهزة أو إحداثيات GPS حقيقية` : `${visibleCount} opted-in participants visible — local demo only, no cross-device sync`})
          </span>
        </div>

        <div class="radar-stage">
          <svg viewBox="350 320 480 180" style="width:100%;height:100%;" role="img" aria-label="${escapeHtml(t('radar_title'))}">
            <circle cx="${targetLoc.x}" cy="${targetLoc.y}" r="58" fill="none" stroke="rgba(156,235,50,0.22)" stroke-dasharray="5 5"/>
            <circle cx="${targetLoc.x}" cy="${targetLoc.y}" r="28" fill="none" stroke="rgba(156,235,50,0.38)"/>
            <circle cx="${targetLoc.x}" cy="${targetLoc.y}" r="8" fill="#9CEB32"/>
            <text x="${targetLoc.x}" y="${targetLoc.y - 14}" text-anchor="middle" fill="#9CEB32" font-size="11" font-weight="700">
              ${escapeHtml(isAr ? 'نقطة اللقاء' : 'Meeting Point')}
            </text>
            ${activeParticipants.filter((pt) => pt.optIn).map((pt) => {
              const color = pt.role === 'graduate' ? '#38BDF8' : (pt.slot === 1 ? '#FBBF24' : '#EC4899');
              const lbl = pt.role === 'graduate' ? (isAr ? 'الخريج' : 'Grad') : `G${pt.slot}`;
              return `
                <g>
                  <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${r.viewpoint === pt.id ? 11 : 8}" fill="${color}" stroke="#FFFFFF" stroke-width="2"/>
                  <text x="${pt.x.toFixed(1)}" y="${(pt.y + 20).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="700">${lbl}</text>
                </g>
              `;
            }).join('')}
          </svg>
        </div>
      `}

      <p style="margin:6px 0 0;font-size:0.78rem;color:var(--text-muted);">
        ${isAr
          ? 'البديل الدائم: نقطة اللقاء المتفق عليها تبقى متاحة دائماً حتى بدون تفعيل الرادار. التشارك الحقيقي بين الأجهزة يتطلب خادماً مصادقاً وجلسات مؤقتة منتهية الصلاحية.'
          : 'Always-available fallback: your agreed meeting point works without Radar. Real cross-device sharing requires an authenticated backend with expiring sessions.'}
      </p>
    </div>
  `;

  host.querySelector('#radar-release-btn')?.addEventListener('click', () => {
    simulationEngine.setRadarMeetingPoint(pData.meetingPoint);
    simulationEngine.triggerCeremonyRelease();
    renderGuestRadarPanel(host);
  });
  host.querySelector('#radar-pause-btn')?.addEventListener('click', () => {
    simulationEngine.toggleRadarPause();
    renderGuestRadarPanel(host);
  });
  host.querySelector('#radar-stop-btn')?.addEventListener('click', () => {
    simulationEngine.stopRadarSharing();
    renderGuestRadarPanel(host);
  });
  host.querySelector('#radar-reset-btn')?.addEventListener('click', () => {
    simulationEngine.resetRadar();
    renderGuestRadarPanel(host);
  });
  host.querySelectorAll('[data-radar-optin]').forEach((cb) => {
    cb.addEventListener('change', () => {
      simulationEngine.setRadarOptIn(cb.dataset.radarOptin, cb.checked);
      renderGuestRadarPanel(host);
    });
  });
  host.querySelectorAll('[data-radar-vp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      simulationEngine.setRadarViewpoint(btn.dataset.radarVp);
      renderGuestRadarPanel(host);
    });
  });
}

function renderGraduatePassSidebar() {
  const host = document.getElementById('graduate-pass-host');
  if (!host) return;
  const isAr = getCurrentLang() === 'ar';
  const p = selectedProfile;
  const col = appData.collegeMap[p.college_code];

  host.innerHTML = `
    <aside class="grad-pass-card" aria-label="${escapeHtml(t('grad_pass_title'))}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <strong style="display:flex;align-items:center;gap:6px;">
          ${iconSvg('ticket', 'icon-sm')}
          <span>${escapeHtml(t('grad_pass_title'))}</span>
        </strong>
        <span class="badge" style="border-color:${col?.color || '#9CEB32'};color:#FFFFFF;">${escapeHtml(p.college_code)}</span>
      </div>

      <div>
        <div style="font-size:1.15rem;font-weight:800;">${escapeHtml(isAr ? p.name_ar : p.name_en)}</div>
        <div style="font-size:0.84rem;color:var(--text-secondary);">
          ${escapeHtml(isAr ? p.degree_ar : p.degree_en)} • ${escapeHtml(isAr ? p.college_ar : p.college_en)}
        </div>
      </div>

      <div class="pass-grid">
        <div class="pass-field">
          <span class="pass-field-label">${escapeHtml(t('pass_gathering'))}</span>
          <span class="pass-field-val">${escapeHtml(p.effective_gathering_building)}</span>
        </div>
        <div class="pass-field">
          <span class="pass-field-label">${escapeHtml(t('pass_entrance'))}</span>
          <span class="pass-field-val">${isAr ? 'الشرقية 3' : 'East Gate 3'}</span>
        </div>
        <div class="pass-field">
          <span class="pass-field-label">${escapeHtml(t('pass_zone'))}</span>
          <span class="pass-field-val">${escapeHtml(p.seat_zone)}</span>
        </div>
        <div class="pass-field">
          <span class="pass-field-label">${escapeHtml(t('pass_row_seat'))}</span>
          <span class="pass-field-val">${escapeHtml(p.seat_row)} / ${escapeHtml(p.seat_number)}</span>
        </div>
        <div class="pass-field">
          <span class="pass-field-label">${escapeHtml(t('pass_march'))}</span>
          <span class="pass-field-val">#${escapeHtml(p.march_order)}</span>
        </div>
        <div class="pass-field">
          <span class="pass-field-label">${escapeHtml(t('pass_guests'))}</span>
          <span class="pass-field-val">${escapeHtml(p.effective_guest_slots)}</span>
        </div>
        <div class="pass-field">
          <span class="pass-field-label">${escapeHtml(t('pass_gown'))}</span>
          <span class="pass-field-val">${escapeHtml(p.gown_appointment_date)}</span>
        </div>
        <div class="pass-field">
          <span class="pass-field-label">${escapeHtml(t('pass_parking'))}</span>
          <span class="pass-field-val">${escapeHtml(p.parking_lot.toUpperCase())}</span>
        </div>
      </div>

      <p style="margin:0;font-size:0.76rem;color:var(--text-muted);">${escapeHtml(t('grad_pass_disclaimer'))}</p>
    </aside>
  `;
}

function setupSafeMobileSwipe() {
  const host = document.getElementById('station-detail-host');
  let startX = 0; let startY = 0;
  host.addEventListener('touchstart', (e) => {
    if (e.target.closest('.stadium-viewport, .radar-stage, input, select, canvas')) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  host.addEventListener('touchend', (e) => {
    if (!startX) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    startX = 0;
    // Trigger only on intentional horizontal swipe that does not conflict with vertical scroll
    if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 1.8) {
      const isRtl = document.documentElement.dir === 'rtl';
      const goNext = isRtl ? dx > 0 : dx < 0;
      if (goNext && activeStationId < 11) { activeStationId += 1; renderJourneyBody(); }
      else if (!goNext && activeStationId > 1) { activeStationId -= 1; renderJourneyBody(); }
    }
  }, { passive: true });
}

function renderAll() {
  renderTopBars();
  renderProfilePicker();
  renderGradDayBanner();
  renderJourneyBody();
}

async function initGraduatePage() {
  initAppShell({ activePage: 'graduate' });
  try {
    appData = await loadAllData();
    setFaqData(appData.faq);
    simulationEngine.init(appData.transport, appData.campus);

    selectedProfile = getActiveProfile();
    setSelectedProfileId(selectedProfile.id);
    setHelpContext('graduate', selectedProfile);

    const urlStation = readInitialStationFromUrl();
    if (urlStation) {
      activeStationId = urlStation;
    } else {
      const sched = evaluateJourneySchedule(appData.stations, getProfileData(selectedProfile.id).completedStations, getNow());
      activeStationId = sched.recommendedStation.id;
    }

    renderAll();
    setupSafeMobileSwipe();

    countdownTimer = setInterval(updateCountdownDisplay, 1000);
    unsubSim = simulationEngine.subscribe(() => {
      if (activeStationId === 11 && simulationEngine.radar.released && !simulationEngine.radar.paused) {
        const host = document.getElementById('guest-radar-host');
        if (host) renderGuestRadarPanel(host);
      }
    });

    window.addEventListener('kfupath:langchange', () => renderAll());
  } catch (err) {
    const main = document.getElementById('main-content');
    main.innerHTML = `<div class="container"><div class="error-card"><h2>Data Load Error</h2><p>${escapeHtml(err.message)}</p></div></div>`;
  }
}

initGraduatePage();

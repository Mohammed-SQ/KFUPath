// KFUPath v3.0 — Asia/Riyadh Time, Countdown & Deterministic Station Recommendation Engine
import { getDemoNowIso, setDemoNowIso } from './storage.js';

const RIYADH_OFFSET_MS = 3 * 60 * 60 * 1000;

/**
 * Explicitly parse ISO timestamps (or date-only YYYY-MM-DD as Riyadh midnight +03:00).
 * Never relies on browser local timezone for date-only strings.
 */
export function parseRiyadhDate(isoString) {
  if (!isoString) return new Date();
  const str = String(isoString).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return new Date(`${str}T00:00:00+03:00`);
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(str)) {
    return new Date(`${str}+03:00`);
  }
  return new Date(str);
}

/**
 * Returns the active reference Date (either demo clock or real clock).
 */
export function getNow() {
  const demoIso = getDemoNowIso();
  if (demoIso) {
    const d = parseRiyadhDate(demoIso);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date();
}

export function isDemoTimeActive() {
  return Boolean(getDemoNowIso());
}

export function setDemoTime(isoOrNull) {
  setDemoNowIso(isoOrNull);
  window.dispatchEvent(new CustomEvent('kfupath:timechange'));
}

/**
 * Returns YYYY-MM-DD and HH:MM in Asia/Riyadh (+03:00) regardless of browser timezone.
 */
export function getRiyadhParts(date = getNow()) {
  const shifted = new Date(date.getTime() + RIYADH_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  const ss = String(shifted.getUTCSeconds()).padStart(2, '0');
  return {
    dateStr: `${y}-${m}-${d}`,
    timeStr: `${hh}:${mm}`,
    fullStr: `${y}-${m}-${d} ${hh}:${mm}:${ss} (+03:00)`,
    minutesOfDay: shifted.getUTCHours() * 60 + shifted.getUTCMinutes()
  };
}

export function getCountdown(ceremonyStartIso, ceremonyDateStr, now = getNow()) {
  const target = parseRiyadhDate(ceremonyStartIso);
  const diffMs = target.getTime() - now.getTime();
  const riyadhNow = getRiyadhParts(now);

  if (diffMs <= 0) {
    const isSameDay = riyadhNow.dateStr === ceremonyDateStr;
    return {
      clamped: true,
      phase: isSameDay ? 'ceremony_day' : 'after',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0
    };
  }

  const totalSec = Math.floor(diffMs / 1000);
  return {
    clamped: false,
    phase: riyadhNow.dateStr === ceremonyDateStr ? 'ceremony_day' : 'upcoming',
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60
  };
}

export function isGraduationDay(ceremonyDateStr, now = getNow()) {
  return getRiyadhParts(now).dateStr === ceremonyDateStr;
}

/**
 * Deterministic station recommendation engine:
 * - Before first station opens -> recommend Station 1
 * - Overlapping windows -> list all active stations, recommend earliest upcoming deadline among incomplete active stations (station id tie-breaker)
 * - Between windows (gap) -> recommend next upcoming station, also surface outstanding incomplete past stations
 * - After all windows close -> recommend Station 11 (after-ceremony) without auto-completing anything
 */
export function evaluateJourneySchedule(stations, completedIds = [], now = getNow()) {
  const nowMs = now.getTime();
  const completedSet = new Set(completedIds);

  const enriched = stations.map((st) => {
    const startMs = parseRiyadhDate(st.window_start).getTime();
    const endMs = parseRiyadhDate(st.window_end).getTime();
    let windowState = 'upcoming';
    if (nowMs >= startMs && nowMs <= endMs) windowState = 'active';
    else if (nowMs > endMs) windowState = 'past';
    return {
      station: st,
      startMs,
      endMs,
      windowState,
      isCompleted: completedSet.has(st.id)
    };
  });

  const active = enriched.filter((e) => e.windowState === 'active');
  const upcoming = enriched.filter((e) => e.windowState === 'upcoming');
  const overdueIncomplete = enriched.filter((e) => e.windowState === 'past' && !e.isCompleted);

  let mode = 'active';
  let recommended = null;

  if (upcoming.length === stations.length) {
    // Before first station opens
    mode = 'before_open';
    recommended = enriched[0].station;
  } else if (active.length > 0) {
    mode = active.length > 1 ? 'overlapping' : 'active';
    const incompleteActive = active.filter((e) => !e.isCompleted);
    const pool = incompleteActive.length > 0 ? incompleteActive : active;
    pool.sort((a, b) => (a.endMs - b.endMs) || (a.station.id - b.station.id));
    recommended = pool[0].station;
  } else if (upcoming.length > 0) {
    // Gap between windows
    mode = 'gap';
    upcoming.sort((a, b) => (a.startMs - b.startMs) || (a.station.id - b.station.id));
    recommended = upcoming[0].station;
  } else {
    // After all windows close
    mode = 'after_all';
    recommended = enriched[enriched.length - 1].station;
  }

  return {
    mode,
    recommendedStation: recommended,
    activeStations: active.map((e) => e.station),
    overdueStations: overdueIncomplete.map((e) => e.station),
    byId: Object.fromEntries(enriched.map((e) => [e.station.id, e]))
  };
}

export function getGradDayNextStepId(timeline, now = getNow()) {
  const { minutesOfDay } = getRiyadhParts(now);
  for (const step of timeline) {
    const [h, m] = step.time.split(':').map(Number);
    if (minutesOfDay <= h * 60 + m + 35) {
      return step.id;
    }
  }
  return timeline[timeline.length - 1]?.id || 'exit';
}

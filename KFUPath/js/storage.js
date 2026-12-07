// KFUPath v3.0 — Versioned Safe LocalStorage Adapter
// Handles unavailable or corrupt storage gracefully without storing GPS or real personal data.

const STORAGE_KEY = 'kfupath_v3_state';
const SCHEMA_VERSION = 3;

const DEFAULT_STATE = () => ({
  version: SCHEMA_VERSION,
  lang: 'ar',
  selectedProfileId: null,
  demoNowIso: null, // null = real Asia/Riyadh clock
  profileProgress: {}, // { [profileId]: { completedStations: [1,2], guestSlots: [{name:''},{name:''}], meetingPoint: 'meeting-plaza', meetingNote: '' } }
  savedParkingLotId: null,
  guestMeetingPoint: 'meeting-plaza',
  guestMeetingNote: ''
});

let memoryFallback = DEFAULT_STATE();

function readRaw() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return memoryFallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== SCHEMA_VERSION) {
      return DEFAULT_STATE();
    }
    memoryFallback = { ...DEFAULT_STATE(), ...parsed };
    return memoryFallback;
  } catch {
    return memoryFallback;
  }
}

function writeRaw(state) {
  memoryFallback = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function getState() {
  return readRaw();
}

export function getLang() {
  const s = readRaw();
  return s.lang === 'en' ? 'en' : 'ar';
}

export function setLang(lang) {
  const s = readRaw();
  s.lang = lang === 'en' ? 'en' : 'ar';
  writeRaw(s);
}

export function getSelectedProfileId() {
  return readRaw().selectedProfileId;
}

export function setSelectedProfileId(id) {
  const s = readRaw();
  s.selectedProfileId = id ? String(id) : null;
  writeRaw(s);
}

export function getDemoNowIso() {
  return readRaw().demoNowIso;
}

export function setDemoNowIso(isoOrNull) {
  const s = readRaw();
  s.demoNowIso = isoOrNull ? String(isoOrNull) : null;
  writeRaw(s);
}

export function getProfileData(profileId) {
  const s = readRaw();
  const base = {
    completedStations: [],
    guestSlots: [{ name: '' }, { name: '' }],
    meetingPoint: 'meeting-plaza',
    meetingNote: ''
  };
  if (!profileId || !s.profileProgress[profileId]) return base;
  const p = s.profileProgress[profileId];
  return {
    completedStations: Array.isArray(p.completedStations) ? p.completedStations : [],
    guestSlots: Array.isArray(p.guestSlots) ? p.guestSlots.slice(0, 2) : base.guestSlots,
    meetingPoint: p.meetingPoint || 'meeting-plaza',
    meetingNote: typeof p.meetingNote === 'string' ? p.meetingNote : ''
  };
}

export function updateProfileData(profileId, patch) {
  if (!profileId) return;
  const s = readRaw();
  const current = getProfileData(profileId);
  const next = { ...current, ...patch };
  // Enforce hard 2-guest maximum in storage as well
  if (Array.isArray(next.guestSlots)) {
    next.guestSlots = next.guestSlots.slice(0, 2);
  }
  s.profileProgress[profileId] = next;
  writeRaw(s);
}

export function toggleStationComplete(profileId, stationId) {
  const data = getProfileData(profileId);
  const set = new Set(data.completedStations);
  if (set.has(stationId)) {
    set.delete(stationId);
  } else {
    set.add(stationId);
  }
  updateProfileData(profileId, { completedStations: Array.from(set).sort((a, b) => a - b) });
  return set.has(stationId);
}

export function getSavedParkingLot() {
  return readRaw().savedParkingLotId;
}

export function setSavedParkingLot(lotId) {
  const s = readRaw();
  s.savedParkingLotId = lotId ? String(lotId) : null;
  writeRaw(s);
}

export function getGuestMeeting() {
  const s = readRaw();
  return {
    meetingPoint: s.guestMeetingPoint || 'meeting-plaza',
    meetingNote: s.guestMeetingNote || ''
  };
}

export function setGuestMeeting(meetingPoint, meetingNote = '') {
  const s = readRaw();
  s.guestMeetingPoint = meetingPoint || 'meeting-plaza';
  s.guestMeetingNote = String(meetingNote || '').slice(0, 140);
  writeRaw(s);
}

export function resetDemoState() {
  const lang = getLang();
  const fresh = DEFAULT_STATE();
  fresh.lang = lang;
  writeRaw(fresh);
  return fresh;
}

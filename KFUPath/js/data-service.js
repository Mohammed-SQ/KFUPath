// KFUPath v3.0 — Data Service & Explicit Demo Override Adapter
// Loads all JSON datasets via fetch, validates schemas & ID references,
// preserves original raw records unchanged, and applies documented overrides.

let cache = null;

async function fetchJson(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Failed to load ${path} (HTTP ${res.status})`);
  }
  return res.json();
}

function normalizeGraduate(raw, config) {
  const maxGuests = config?.overrides?.max_guest_slots ?? 2;
  const rawTickets = Number.isFinite(raw.guest_tickets) ? raw.guest_tickets : 2;
  // Cap > 2 down to 2, NEVER inflate values < 2
  const effectiveGuests = Math.min(Math.max(0, rawTickets), maxGuests);
  const wasGuestCapped = rawTickets > maxGuests;

  const genderKey = raw.gender === 'female' ? 'female' : 'male';
  const fallbackInfo = config?.overrides?.gathering_point_fallback?.[genderKey] || {
    building: genderKey === 'female' ? 'B60' : 'B54',
    ar: genderKey === 'female' ? 'مبنى 60' : 'مبنى 54',
    en: genderKey === 'female' ? 'Building 60' : 'Building 54'
  };

  const missingGathering = !raw.gathering_point;
  const effectiveGathering = missingGathering ? fallbackInfo.building : raw.gathering_point;

  return {
    ...raw,
    // Keep original raw values intact for auditability
    _raw_guest_tickets: rawTickets,
    _raw_gathering_point: raw.gathering_point,
    // Normalized runtime fields
    effective_guest_slots: effectiveGuests,
    guest_cap_applied: wasGuestCapped,
    effective_gathering_building: effectiveGathering,
    gathering_fallback_applied: missingGathering,
    effective_gathering_ar: effectiveGathering === 'B60' ? 'مبنى 60 (تجمع الخريجات)' : 'مبنى 54 (تجمع الخريجين)',
    effective_gathering_en: effectiveGathering === 'B60' ? 'Building 60 (Female Gathering)' : 'Building 54 (Male Gathering)'
  };
}

export async function loadAllData() {
  if (cache) return cache;

  const [
    config,
    stationsRaw,
    graduatesRaw,
    campus,
    stadium,
    transport,
    faq
  ] = await Promise.all([
    fetchJson('./data/demo_config.json'),
    fetchJson('./data/stations.json'),
    fetchJson('./data/mock_graduates.json'),
    fetchJson('./data/campus_locations.json'),
    fetchJson('./data/stadium_seating.json'),
    fetchJson('./data/transport_routes.json'),
    fetchJson('./data/faq_help.json')
  ]);

  // Schema & referential integrity validation
  if (!Array.isArray(stationsRaw?.stations) || stationsRaw.stations.length !== 11) {
    throw new Error('Invalid stations.json: expected exactly 11 official stations.');
  }
  if (!Array.isArray(graduatesRaw?.graduates) || graduatesRaw.graduates.length === 0) {
    throw new Error('Invalid mock_graduates.json: expected non-empty graduates array.');
  }
  if (!Array.isArray(campus?.locations) || campus.locations.length === 0) {
    throw new Error('Invalid campus_locations.json: missing locations.');
  }

  const totalFleet = (transport?.shuttle_routes || []).reduce((acc, r) => acc + (r.bus_count || 0), 0);
  if (totalFleet !== 54) {
    throw new Error(`Invalid transport_routes.json: expected 54 buses, got ${totalFleet}.`);
  }

  const locationIds = new Set(campus.locations.map((l) => l.id));
  for (const lot of transport.parking_lots || []) {
    if (!locationIds.has(lot.location_id)) {
      throw new Error(`Unresolved parking location_id: ${lot.location_id}`);
    }
  }

  const graduates = graduatesRaw.graduates.map((g) => normalizeGraduate(g, config));
  const colleges = stadium.colleges || [];
  const collegeMap = Object.fromEntries(colleges.map((c) => [c.code, c]));

  cache = {
    config,
    stations: stationsRaw.stations,
    graduates,
    rawGraduateCount: graduatesRaw.graduates.length,
    campus,
    stadium,
    colleges,
    collegeMap,
    transport,
    faq
  };
  return cache;
}

export function clearDataCache() {
  cache = null;
}

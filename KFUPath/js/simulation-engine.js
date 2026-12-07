// KFUPath v3.0 — Shared Deterministic Simulation Engine
// Single clock & animation loop driving:
// 1. SmartPark (bounded integer occupancy across designated lots)
// 2. ShuttleSync (EXACTLY 54 virtual buses with computed travel + dwell ETAs)
// 3. Guest Radar (explicit release trigger, max 2 guests, per-participant opt-in)

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dist2D(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

class SimulationEngine {
  constructor() {
    this.initialized = false;
    this.running = true;
    this.speed = 1; // 1x, 2x, 4x
    this.simSeconds = 0;
    this.lastFrameMs = null;
    this.rafId = null;
    this.listeners = new Set();

    this.transport = null;
    this.campus = null;

    // SmartPark state
    this.lots = [];
    this.lastLotTickSec = -10;

    // ShuttleSync 54-bus fleet state
    this.routes = [];
    this.buses = [];

    // Guest Radar state (strictly locked until explicit ceremony release)
    this.radar = {
      released: false,
      paused: false,
      viewpoint: 'graduate', // 'graduate' | 'guest1' | 'guest2'
      meetingPointId: 'meeting-plaza',
      elapsedSec: 0,
      participants: [
        { id: 'graduate', role: 'graduate', optIn: true, x: 785, y: 430, startX: 785, startY: 430 },
        { id: 'guest1', role: 'guest', slot: 1, optIn: false, x: 588, y: 430, startX: 588, startY: 430 },
        { id: 'guest2', role: 'guest', slot: 2, optIn: false, x: 690, y: 362, startX: 690, startY: 362 }
      ]
    };
  }

  init(transportData, campusData) {
    if (this.initialized) return;
    this.transport = transportData;
    this.campus = campusData;
    this.resetAll();
    this.initialized = true;
    this.startLoop();
  }

  resetAll() {
    const seed = this.transport?.meta?.simulation_seed || 20270415;
    this.rng = mulberry32(seed);
    this.simSeconds = 0;
    this.lastLotTickSec = -10;

    // 1. Initialize SmartPark lots
    this.lots = (this.transport?.parking_lots || []).map((lot) => {
      const occupied = Math.max(0, Math.min(lot.capacity, Math.round(lot.capacity * lot.initial_ratio)));
      return {
        ...lot,
        occupied,
        free: lot.capacity - occupied,
        ratio: occupied / lot.capacity,
        status: this._lotStatus(occupied / lot.capacity),
        updatedAtSec: 0
      };
    });

    // 2. Initialize ShuttleSync routes & EXACTLY 54 unique buses
    this.routes = (this.transport?.shuttle_routes || []).map((route) => {
      const stops = route.stops;
      const segments = [];
      let totalCycleSec = 0;
      for (let i = 0; i < stops.length; i++) {
        const from = stops[i];
        const to = stops[(i + 1) % stops.length];
        const length = dist2D(from, to);
        const travelSec = Math.max(8, length / (route.speed_units_per_sec || 30));
        const dwellSec = route.dwell_seconds || 18;
        segments.push({
          fromIndex: i,
          toIndex: (i + 1) % stops.length,
          from,
          to,
          length,
          travelSec,
          dwellSec,
          startCycleSec: totalCycleSec
        });
        totalCycleSec += dwellSec + travelSec;
      }
      return { ...route, segments, totalCycleSec };
    });

    this.buses = [];
    let busNumber = 1;
    for (const route of this.routes) {
      const count = route.bus_count || 0;
      for (let k = 0; k < count; k++) {
        const phaseOffset = (k / Math.max(1, count)) * route.totalCycleSec;
        const id = `BUS-${String(busNumber).padStart(2, '0')}`;
        busNumber += 1;
        this.buses.push({
          id,
          routeId: route.id,
          color: route.color,
          phaseOffset,
          x: route.stops[0].x,
          y: route.stops[0].y,
          headingRad: 0,
          state: 'moving', // 'dwelling' | 'moving'
          currentStopIndex: 0,
          nextStopIndex: 1 % route.stops.length,
          etaToNextStopSec: 0
        });
      }
    }

    this.updateBuses(0);
    this.resetRadar();
    this.notify();
  }

  _lotStatus(ratio) {
    if (ratio >= 0.9) return 'full';
    if (ratio >= 0.72) return 'busy';
    return 'available';
  }

  stepSmartPark(simSec) {
    if (simSec - this.lastLotTickSec < 3) return;
    this.lastLotTickSec = simSec;
    for (let i = 0; i < this.lots.length; i++) {
      const lot = this.lots[i];
      // Deterministic sinusoidal arrival/departure wave bounded cleanly to [0, capacity]
      const wave = Math.sin((simSec * 0.045) + i * 1.35) * 4.5 + Math.cos((simSec * 0.09) + i * 0.7) * 2.5;
      const delta = Math.round(wave);
      const nextOccupied = Math.max(0, Math.min(lot.capacity, lot.occupied + delta));
      lot.occupied = nextOccupied;
      lot.free = lot.capacity - nextOccupied;
      lot.ratio = nextOccupied / lot.capacity;
      lot.status = this._lotStatus(lot.ratio);
      lot.updatedAtSec = Math.floor(simSec);
    }
  }

  updateBuses(simSec) {
    const routeById = Object.fromEntries(this.routes.map((r) => [r.id, r]));
    for (const bus of this.buses) {
      const route = routeById[bus.routeId];
      if (!route || route.totalCycleSec <= 0) continue;
      const cyclePos = (simSec + bus.phaseOffset) % route.totalCycleSec;
      let activeSeg = route.segments[0];
      for (const seg of route.segments) {
        if (cyclePos >= seg.startCycleSec && cyclePos < seg.startCycleSec + seg.dwellSec + seg.travelSec) {
          activeSeg = seg;
          break;
        }
      }
      const localT = cyclePos - activeSeg.startCycleSec;
      if (localT < activeSeg.dwellSec) {
        bus.state = 'dwelling';
        bus.x = activeSeg.from.x;
        bus.y = activeSeg.from.y;
        bus.currentStopIndex = activeSeg.fromIndex;
        bus.nextStopIndex = activeSeg.toIndex;
        bus.etaToNextStopSec = Math.ceil((activeSeg.dwellSec - localT) + activeSeg.travelSec);
      } else {
        const moveT = (localT - activeSeg.dwellSec) / activeSeg.travelSec;
        bus.state = 'moving';
        bus.x = activeSeg.from.x + (activeSeg.to.x - activeSeg.from.x) * moveT;
        bus.y = activeSeg.from.y + (activeSeg.to.y - activeSeg.from.y) * moveT;
        bus.headingRad = Math.atan2(activeSeg.to.y - activeSeg.from.y, activeSeg.to.x - activeSeg.from.x);
        bus.currentStopIndex = activeSeg.fromIndex;
        bus.nextStopIndex = activeSeg.toIndex;
        bus.etaToNextStopSec = Math.max(1, Math.ceil(activeSeg.travelSec * (1 - moveT)));
      }
      bus._cyclePos = cyclePos;
    }
  }

  /**
   * Computes exact remaining simulated travel + dwell time from every bus on a route to a target stop.
   */
  getNextBusesForStop(routeId, stopId) {
    const route = this.routes.find((r) => r.id === routeId);
    if (!route) return [];
    const targetIdx = route.stops.findIndex((s) => s.id === stopId);
    if (targetIdx < 0) return [];
    const targetSeg = route.segments[targetIdx];
    const targetCycleArrival = targetSeg.startCycleSec;

    return this.buses
      .filter((b) => b.routeId === routeId)
      .map((b) => {
        let deltaSec = targetCycleArrival - (b._cyclePos || 0);
        if (deltaSec < 0) deltaSec += route.totalCycleSec;
        // If bus is currently dwelling at this stop, ETA is 0 (arrived)
        const atStop = b.state === 'dwelling' && b.currentStopIndex === targetIdx;
        return {
          busId: b.id,
          state: b.state,
          atStop,
          etaSec: atStop ? 0 : Math.ceil(deltaSec)
        };
      })
      .sort((a, b) => a.etaSec - b.etaSec);
  }

  // Guest Radar controls
  triggerCeremonyRelease() {
    this.radar.released = true;
    this.radar.paused = false;
    this.notify();
  }

  setRadarOptIn(participantId, optedIn) {
    const p = this.radar.participants.find((x) => x.id === participantId);
    if (p) {
      p.optIn = Boolean(optedIn);
      this.notify();
    }
  }

  setRadarViewpoint(viewpoint) {
    if (['graduate', 'guest1', 'guest2'].includes(viewpoint)) {
      this.radar.viewpoint = viewpoint;
      this.notify();
    }
  }

  setRadarMeetingPoint(locationId) {
    this.radar.meetingPointId = locationId || 'meeting-plaza';
    this.notify();
  }

  stopRadarSharing() {
    for (const p of this.radar.participants) {
      p.optIn = false;
    }
    this.radar.paused = true;
    this.notify();
  }

  toggleRadarPause() {
    this.radar.paused = !this.radar.paused;
    this.notify();
  }

  resetRadar() {
    this.radar.released = false;
    this.radar.paused = false;
    this.radar.elapsedSec = 0;
    this.radar.participants[0] = { id: 'graduate', role: 'graduate', optIn: true, x: 785, y: 430, startX: 785, startY: 430 };
    this.radar.participants[1] = { id: 'guest1', role: 'guest', slot: 1, optIn: false, x: 588, y: 430, startX: 588, startY: 430 };
    this.radar.participants[2] = { id: 'guest2', role: 'guest', slot: 2, optIn: false, x: 690, y: 362, startX: 690, startY: 362 };
    this.notify();
  }

  stepRadar(dtSec) {
    if (!this.radar.released || this.radar.paused) return;
    const targetLoc = (this.campus?.locations || []).find((l) => l.id === this.radar.meetingPointId) || { x: 450, y: 415 };
    this.radar.elapsedSec = (this.radar.elapsedSec + dtSec) % 90;
    const progress = Math.min(1, this.radar.elapsedSec / 65);

    for (let i = 0; i < this.radar.participants.length; i++) {
      const p = this.radar.participants[i];
      if (!p.optIn) continue;
      const offsetAngle = i * 2.1;
      const tx = targetLoc.x + Math.cos(offsetAngle) * 14;
      const ty = targetLoc.y + Math.sin(offsetAngle) * 14;
      p.x = p.startX + (tx - p.startX) * progress;
      p.y = p.startY + (ty - p.startY) * progress;
    }
  }

  setRunning(isRunning) {
    this.running = Boolean(isRunning);
    this.lastFrameMs = null;
    this.notify();
  }

  setSpeed(mult) {
    if ([1, 2, 4].includes(Number(mult))) {
      this.speed = Number(mult);
      this.notify();
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      try { fn(this); } catch { /* ignore subscriber error */ }
    }
  }

  startLoop() {
    if (this.rafId !== null) return;
    let lastEmit = 0;
    const tick = (nowMs) => {
      if (this.lastFrameMs === null) this.lastFrameMs = nowMs;
      const dtReal = Math.min(0.25, (nowMs - this.lastFrameMs) / 1000);
      this.lastFrameMs = nowMs;

      if (this.running && !document.hidden) {
        const dtSim = dtReal * this.speed;
        this.simSeconds += dtSim;
        this.stepSmartPark(this.simSeconds);
        this.updateBuses(this.simSeconds);
        this.stepRadar(dtSim);

        // Emit UI updates at ~8Hz for smooth performance & low CPU
        if (nowMs - lastEmit > 125) {
          lastEmit = nowMs;
          this.notify();
        }
      }
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }
}

export const simulationEngine = new SimulationEngine();

// Oasis Angler — game state and rules. Pure logic, no DOM: the browser loop
// and the headless tests drive the exact same functions.

import { SPECIES, SPOTS, TIMES, WEATHER, RODS, LURES, BAITS, QUESTS, BADGES, speciesById } from './data.js';

// Seeded RNG (mulberry32) so a daily seed replays the same day.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PHASE = {
  TITLE: 'title', IDLE: 'idle', CHARGING: 'charging', CASTING: 'casting',
  WAITING: 'waiting', BITE: 'bite', FIGHT: 'fight', LANDED: 'landed', SUMMARY: 'summary',
};

export function createState(seed = 1) {
  const rng = makeRng(seed);
  return {
    seed, rng, t: 0,
    phase: PHASE.TITLE, phaseT: 0,
    day: 1, clockMin: 6 * 60 + 30, // 06:30, +25 min per cast
    spot: 0, time: 1, weather: 1, // Palm Lagoon, Noon, sirocco breeze
    coins: 140, muted: false, shopOpen: false, shopSel: 0,
    rod: 0, lure: 0, bait: 1, baitStock: [10, 12, 0, 0],
    ownedRods: [true, false, false, false], ownedLures: [true, false, false, false],
    charge: 0, chargeDir: 1,
    bobber: { x: 0, y: 0, fromX: 0, fromY: 0, toX: 0, toY: 0, dist: 0 },
    wait: null, // { biteAt, nibbles: [times], nibbleIdx, dip }
    bite: null, // { fish, window, left }
    fight: null, // { fish, dist, stamina, tension, mode, modeT, pinT, slackT, surgeIn }
    landed: null, summary: null,
    log: [], // newest first: { id, kg, value, spot, time }
    stats: { caught: 0, rarePlus: 0, epicPlus: 0, legend: 0, kg: 0, value: 0, casts: 0, snapped: 0, escaped: 0 },
    dayStats: { caught: 0, kg: 0, value: 0 },
    questsDone: {}, badgesEarned: {},
    toast: null, // { text, until }
    splash: [], // { x, y, t, big }
    message: 'Hold SPACE to charge your cast',
  };
}

export const spotOf = (s) => SPOTS[s.spot];
export const timeOf = (s) => TIMES[s.time];
export const weatherOf = (s) => WEATHER[s.weather];
export const rodOf = (s) => RODS[s.rod];
export const lureOf = (s) => LURES[s.lure];
export const baitOf = (s) => BAITS[s.bait];

export function toast(s, text, secs = 2.6) { s.toast = { text, until: s.t + secs }; }

function setPhase(s, phase) { s.phase = phase; s.phaseT = 0; }

// ---- fish selection -------------------------------------------------------
const RARITY_W = [100, 42, 15, 4.2, 0.9];
export function pickFish(s) {
  const spot = spotOf(s);
  const rareMul = timeOf(s).rare * weatherOf(s).rare * lureOf(s).rare *
    (s.baitStock[s.bait] > 0 ? baitOf(s).rare : 1);
  let total = 0;
  const rows = SPECIES.map((sp) => {
    const w = (spot.weights[sp.id] ?? 0.6) * RARITY_W[sp.rarity] / 100 *
      (sp.rarity >= 2 ? rareMul : 1);
    total += w; return [sp, w];
  });
  let roll = s.rng() * total, sp = rows[0][0];
  for (const [cand, w] of rows) { roll -= w; if (roll <= 0) { sp = cand; break; } }
  // Size skews small; the top end is a story you tell at the bazaar.
  const u = Math.pow(s.rng(), 1.6);
  const kg = +(sp.kg[0] + (sp.kg[1] - sp.kg[0]) * u).toFixed(1);
  const value = Math.round(sp.base * (0.55 + kg / Math.max(1, sp.kg[1])) * (1 + sp.rarity * 0.12));
  return { id: sp.id, kg, value, strength: 0.55 + sp.rarity * 0.32 + kg / 14 };
}

// ---- catch bookkeeping (also used to stage screenshots through real rules) -
export function addCatch(s, fish) {
  const sp = speciesById(fish.id);
  const entry = { id: fish.id, kg: fish.kg, value: fish.value, spot: spotOf(s).name, time: timeOf(s).name };
  s.log.unshift(entry);
  s.stats.caught++; s.stats.kg = +(s.stats.kg + fish.kg).toFixed(1); s.stats.value += fish.value;
  if (sp.rarity >= 2) s.stats.rarePlus++;
  if (sp.rarity >= 3) s.stats.epicPlus++;
  if (sp.rarity >= 4) s.stats.legend++;
  s.dayStats.caught++; s.dayStats.kg = +(s.dayStats.kg + fish.kg).toFixed(1); s.dayStats.value += fish.value;
  for (const q of QUESTS) {
    if (!s.questsDone[q.id] && s.stats[q.metric] >= q.goal) {
      s.questsDone[q.id] = true; s.coins += q.reward;
      toast(s, `Quest complete: ${q.name}  +${q.reward} coins`, 3.4);
    }
  }
  for (const b of BADGES) if (!s.badgesEarned[b.id] && b.test(s)) s.badgesEarned[b.id] = true;
  return entry;
}

// ---- actions --------------------------------------------------------------
export function startGame(s) {
  if (s.phase === PHASE.TITLE) { setPhase(s, PHASE.IDLE); s.message = 'Hold SPACE to charge your cast'; }
}

export function pressAction(s) { // SPACE / mouse down
  if (s.shopOpen) return;
  if (s.phase === PHASE.TITLE) return startGame(s);
  if (s.phase === PHASE.LANDED) { setPhase(s, PHASE.IDLE); s.landed = null; s.message = 'Hold SPACE to cast again'; return; }
  if (s.phase === PHASE.SUMMARY) return nextDay(s);
  if (s.phase === PHASE.IDLE) { s.charge = 0; s.chargeDir = 1; setPhase(s, PHASE.CHARGING); }
  else if (s.phase === PHASE.WAITING) { // struck at a nibble — too eager
    s.message = 'Too eager — that was only a nibble!'; s.wait = null; setPhase(s, PHASE.IDLE);
  } else if (s.phase === PHASE.BITE) hookFish(s);
}

export function releaseAction(s) { // SPACE / mouse up
  if (s.phase === PHASE.CHARGING) castLine(s, Math.max(0.12, s.charge));
}

export function castLine(s, power) {
  const dist = 14 + power * 30; // metres
  s.bobber = {
    fromX: 348, fromY: 428, toX: 470 + power * 360, toY: 618 - power * 66,
    x: 348, y: 428, dist,
  };
  s.stats.casts++;
  s.clockMin += 25;
  if (s.baitStock[s.bait] > 0) s.baitStock[s.bait]--;
  if (s.rng() < 0.22) s.weather = Math.floor(s.rng() * WEATHER.length);
  setPhase(s, PHASE.CASTING);
  s.message = 'Cast away…';
  return dist;
}

function splash(s, x, y, big = false) { s.splash.push({ x, y, t: 0, big }); }

function beginWait(s) {
  const biteMul = timeOf(s).bite * weatherOf(s).bite;
  const biteAt = (2.2 + s.rng() * 4.5) / biteMul;
  const nibbles = [];
  const n = 1 + Math.floor(s.rng() * 3);
  for (let i = 0; i < n; i++) nibbles.push(0.7 + s.rng() * Math.max(0.5, biteAt - 1.1));
  nibbles.sort((a, b) => a - b);
  s.wait = { biteAt, nibbles, nibbleIdx: 0, dip: 0 };
  setPhase(s, PHASE.WAITING);
  s.message = 'Watch the bobber… nibbles lie, the plunge does not';
}

function beginBite(s) {
  const fish = pickFish(s);
  const window = 0.95 * lureOf(s).window;
  s.bite = { fish, window, left: window };
  setPhase(s, PHASE.BITE);
  splash(s, s.bobber.x, s.bobber.y, true);
  s.message = 'STRIKE! Press SPACE now!';
}

function hookFish(s) {
  const fish = s.bite.fish; s.bite = null; s.wait = null;
  s.fight = {
    fish, dist: s.bobber.dist, startDist: s.bobber.dist,
    stamina: 1, tension: 34, mode: 'calm', modeT: 0,
    surgeIn: 1.6 + s.rng() * 2.2, pinT: 0, slackT: 0, leapT: 0,
  };
  setPhase(s, PHASE.FIGHT);
  s.message = `Hooked — ${speciesById(fish.id).name}! Hold SPACE to reel`;
}

function loseFish(s, why) {
  if (why === 'snap') { s.stats.snapped++; s.message = 'The line snapped! Ease off when it surges'; }
  else { s.stats.escaped++; s.message = 'It shook free in the slack. Keep the line taut'; }
  s.fight = null; setPhase(s, PHASE.IDLE);
}

function landFish(s) {
  const fish = s.fight.fish; s.fight = null;
  addCatch(s, fish);
  s.landed = fish;
  splash(s, 430, 636, true);
  setPhase(s, PHASE.LANDED);
  s.message = 'Landed! Press SPACE to keep fishing';
}

export function setSpot(s, i) {
  if (s.phase !== PHASE.IDLE && s.phase !== PHASE.TITLE) return;
  s.spot = ((i % SPOTS.length) + SPOTS.length) % SPOTS.length;
  s.message = `${spotOf(s).name} — ${spotOf(s).tag}, ${spotOf(s).depth} deep`;
}
export function cycleTime(s) {
  if (s.phase !== PHASE.IDLE && s.phase !== PHASE.TITLE) return;
  s.time = (s.time + 1) % TIMES.length;
  s.message = `${timeOf(s).name} over the oasis`;
}
export function cycleBait(s) {
  for (let k = 1; k <= BAITS.length; k++) {
    const i = (s.bait + k) % BAITS.length;
    if (s.baitStock[i] > 0) { s.bait = i; break; }
  }
  s.message = `Bait: ${baitOf(s).name} ×${s.baitStock[s.bait]}`;
}

// ---- shop -----------------------------------------------------------------
export const SHOP_ROWS = [
  ...RODS.map((g, i) => ({ kind: 'rod', i, ...g })),
  ...LURES.map((g, i) => ({ kind: 'lure', i, ...g })),
  ...BAITS.map((g, i) => ({ kind: 'bait', i, ...g })),
];
export function shopRowState(s, row) {
  if (row.kind === 'rod') return s.rod === row.i ? 'equipped' : s.ownedRods[row.i] ? 'owned' : 'buy';
  if (row.kind === 'lure') return s.lure === row.i ? 'equipped' : s.ownedLures[row.i] ? 'owned' : 'buy';
  return s.bait === row.i ? 'equipped' : 'buy';
}
export function buyRow(s, idx) {
  const row = SHOP_ROWS[idx]; if (!row) return false;
  const st = shopRowState(s, row);
  if (row.kind === 'rod') {
    if (st === 'buy') { if (s.coins < row.price) { toast(s, 'Not enough coins'); return false; } s.coins -= row.price; s.ownedRods[row.i] = true; }
    s.rod = row.i;
  } else if (row.kind === 'lure') {
    if (st === 'buy') { if (s.coins < row.price) { toast(s, 'Not enough coins'); return false; } s.coins -= row.price; s.ownedLures[row.i] = true; }
    s.lure = row.i;
  } else {
    if (s.coins < row.price) { toast(s, 'Not enough coins'); return false; }
    s.coins -= row.price; s.baitStock[row.i] += 10; s.bait = row.i;
  }
  toast(s, `${row.name} ready`);
  return true;
}

// ---- day cycle ------------------------------------------------------------
export function endDay(s) {
  if (s.phase !== PHASE.IDLE && s.phase !== PHASE.LANDED) return;
  const sold = s.dayStats.value;
  s.coins += sold;
  s.summary = { day: s.day, ...s.dayStats, sold, coins: s.coins, best: s.log[0] ?? null };
  s.landed = null;
  setPhase(s, PHASE.SUMMARY);
}
export function nextDay(s) {
  s.day++; s.clockMin = 6 * 60 + 30;
  s.dayStats = { caught: 0, kg: 0, value: 0 };
  s.log = []; s.summary = null;
  s.weather = Math.floor(s.rng() * WEATHER.length);
  setPhase(s, PHASE.IDLE);
  s.message = `Day ${s.day} — the bazaar opens at dawn`;
}

// ---- per-frame update -----------------------------------------------------
export function update(s, dt, held) {
  s.t += dt; s.phaseT += dt;
  for (const sp of s.splash) sp.t += dt;
  s.splash = s.splash.filter((sp) => sp.t < 1.1);
  if (s.shopOpen) return;

  if (s.phase === PHASE.CHARGING) {
    s.charge += s.chargeDir * dt * 0.85;
    if (s.charge >= 1) { s.charge = 1; s.chargeDir = -1; }
    if (s.charge <= 0) { s.charge = 0; s.chargeDir = 1; }
  } else if (s.phase === PHASE.CASTING) {
    const k = Math.min(1, s.phaseT / 0.75), b = s.bobber;
    b.x = b.fromX + (b.toX - b.fromX) * k;
    b.y = b.fromY + (b.toY - b.fromY) * k - Math.sin(k * Math.PI) * 150;
    if (k >= 1) { splash(s, b.x, b.y); beginWait(s); }
  } else if (s.phase === PHASE.WAITING && s.wait) {
    const w = s.wait;
    w.dip = Math.max(0, w.dip - dt * 3);
    if (w.nibbleIdx < w.nibbles.length && s.phaseT >= w.nibbles[w.nibbleIdx]) {
      w.nibbleIdx++; w.dip = 1; splash(s, s.bobber.x, s.bobber.y);
    }
    if (s.phaseT >= w.biteAt) beginBite(s);
  } else if (s.phase === PHASE.BITE && s.bite) {
    s.bite.left -= dt;
    if (s.bite.left <= 0) {
      s.bite = null; s.stats.escaped++;
      s.message = 'Too slow — it spat the hook and vanished';
      setPhase(s, PHASE.IDLE);
    }
  } else if (s.phase === PHASE.FIGHT && s.fight) {
    updateFight(s, dt, held);
  }
}

function updateFight(s, dt, held) {
  const f = s.fight, rod = rodOf(s);
  f.modeT += dt; f.leapT += dt;
  // Surge cycle: calm → telegraph → surge → calm.
  if (f.mode === 'calm' && f.modeT >= f.surgeIn) { f.mode = 'warn'; f.modeT = 0; }
  else if (f.mode === 'warn' && f.modeT >= 0.65) { f.mode = 'surge'; f.modeT = 0; splash(s, fishX(s), 600, true); }
  else if (f.mode === 'surge' && f.modeT >= 1.25) {
    f.mode = 'calm'; f.modeT = 0; f.surgeIn = 1.8 + s.rng() * 2.4;
  }
  const surging = f.mode === 'surge';
  if (held) {
    const gain = (surging ? 46 : 17) * f.fish.strength / rod.forgive;
    f.tension += gain * dt;
    const pull = (surging ? 1.0 : 4.3) * rod.reel * (1.4 - f.stamina * 0.55);
    f.dist -= pull * dt;
    if (f.tension > 30 && f.tension < 82) f.stamina -= dt * 0.11 * (0.7 + f.fish.strength * 0.4);
  } else {
    f.tension -= 34 * dt;
    f.dist += (surging ? 2.0 : 0.5) * f.fish.strength * dt;
    f.stamina = Math.min(1, f.stamina + dt * 0.02);
  }
  f.tension = Math.max(0, Math.min(100, f.tension));
  f.stamina = Math.max(0.12, f.stamina);
  f.dist = Math.min(f.startDist + 6, f.dist);

  if (f.tension >= 97) { f.pinT += dt; if (f.pinT > 0.45) return loseFish(s, 'snap'); }
  else f.pinT = Math.max(0, f.pinT - dt * 2);
  if (f.tension <= 7) { f.slackT += dt; if (f.slackT > 1.3) return loseFish(s, 'slack'); }
  else f.slackT = Math.max(0, f.slackT - dt * 2);

  if (f.dist <= 2.2) return landFish(s);
}

// Where the hooked fish is drawn: distance maps onto the water, leaping in arcs.
export function fishX(s) {
  if (!s.fight) return s.bobber.x;
  const k = 1 - Math.max(0, s.fight.dist - 2) / Math.max(1, s.fight.startDist);
  return 452 + k * 0 + (1 - k) * 330; // 782 far → 452 at the dock
}
export function clockLabel(s) {
  const h = Math.floor(s.clockMin / 60) % 24, m = s.clockMin % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

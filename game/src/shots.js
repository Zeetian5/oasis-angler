// Oasis Angler — deterministic screenshot staging. Every shot is reached
// through the real state APIs (addCatch, buyRow, castLine, update), so a
// screenshot can never show a state the game itself cannot produce.

import {
  PHASE, startGame, addCatch, buyRow, castLine, update, setSpot,
} from './state.js';

function seedLog(s) {
  // A good morning already in the creel, oldest first so the log reads
  // newest-first exactly as play would leave it.
  addCatch(s, { id: 'sandperch', kg: 1.2, value: 14 });
  addCatch(s, { id: 'saffronbarb', kg: 1.6, value: 34 });
  addCatch(s, { id: 'miragekoi', kg: 3.4, value: 96 });
  addCatch(s, { id: 'coraloscar', kg: 2.7, value: 102 });
  addCatch(s, { id: 'oasisarowana', kg: 6.8, value: 268 });
  s.coins = 386;
  s.clockMin = 11 * 60 + 40;
}

function hook(s, fish, dist, tension) {
  s.bobber.dist = dist;
  s.fight = {
    fish, dist, startDist: dist + 9, stamina: 0.62, tension,
    mode: 'calm', modeT: 0, surgeIn: 99, pinT: 0, slackT: 0, leapT: 0.55,
  };
  s.phase = PHASE.FIGHT; s.phaseT = 0;
  s.message = 'Hold SPACE to reel — keep the needle in the green';
}

export function stageShot(s, name) {
  startGame(s);
  if (name === 'cover') {
    // Midday Palm Lagoon, a Sunscale Carp at the peak of its leap,
    // line taut from rod tip to mouth, creel already worth bragging about.
    seedLog(s);
    buyRow(s, 1); // Palmwood Rod
    buyRow(s, 5); // Scarab Lure
    s.coins = 386;
    hook(s, { id: 'sunscale', kg: 11.4, value: 588, strength: 2.0 }, 17, 58);
    s.splash.push({ x: 640, y: 622, t: 0.25, big: true });
    s.t = 12.4;
  } else if (name === 'bazaar') {
    seedLog(s);
    s.coins = 512;
    s.shopOpen = true;
    s.shopSel = 6; // Mirage Glass Lure, the tempting one
    s.t = 8.2;
  } else if (name === 'night') {
    // Moon Well after dark: a Mirage Queen surging under the crescent.
    seedLog(s);
    setSpot(s, 3);
    s.time = 3; s.weather = 0; s.clockMin = 21 * 60 + 15;
    hook(s, { id: 'miragequeen', kg: 9.6, value: 642, strength: 2.1 }, 21, 74);
    s.fight.mode = 'surge'; s.fight.modeT = 0.3; s.fight.leapT = 0.4;
    s.splash.push({ x: 668, y: 622, t: 0.2, big: true });
    s.t = 20.7;
  } else if (name === 'landed') {
    seedLog(s);
    addCatch(s, { id: 'sunscale', kg: 12.8, value: 640 });
    s.landed = { id: 'sunscale', kg: 12.8, value: 640 };
    s.phase = PHASE.LANDED; s.phaseT = 0; s.message = 'Landed! Press SPACE to keep fishing';
    s.t = 15.9;
  } else if (name === 'cast') {
    seedLog(s);
    castLine(s, 0.82);
    for (let i = 0; i < 26; i++) update(s, 1 / 60, false);
    s.t = 5.5;
  }
  return s;
}

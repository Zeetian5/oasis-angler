// Oasis Angler — keyboard and mouse. Maps devices onto state actions;
// holds are reported through a shared `held` flag the loop reads each frame.

import {
  PHASE, pressAction, releaseAction, setSpot, cycleTime, cycleBait,
  endDay, buyRow, startGame,
} from './state.js';
import { chipRects } from './panel.js';
import { shopRects } from './overlays.js';
import { sfx, setMuted, startAmbient } from './audio.js';

export function attachInput(canvas, s, held, toGame) {
  const phaseBefore = () => s.phase;
  function press() {
    startAmbient();
    const before = phaseBefore();
    pressAction(s);
    if (before === PHASE.BITE && s.phase === PHASE.FIGHT) sfx('hook');
    else if (before === PHASE.WAITING && s.phase === PHASE.IDLE) sfx('escape');
    else if (before === PHASE.LANDED) sfx('click');
  }
  function release() {
    const before = phaseBefore();
    releaseAction(s);
    if (before === PHASE.CHARGING && s.phase === PHASE.CASTING) sfx('cast');
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
    const k = e.key.toLowerCase();
    if (e.code === 'Space') { e.preventDefault(); held.down = true; if (!s.shopOpen) press(); }
    else if (k >= '1' && k <= '4' && !s.shopOpen) { setSpot(s, Number(k) - 1); sfx('click'); }
    else if (k === 't' && !s.shopOpen) { cycleTime(s); sfx('click'); }
    else if (k === 'b' && !s.shopOpen) { cycleBait(s); sfx('click'); }
    else if (k === 's' || (k === 'escape' && s.shopOpen)) {
      if (s.phase === PHASE.IDLE || s.shopOpen) { s.shopOpen = !s.shopOpen; sfx('click'); }
    } else if (k === 'm') { s.muted = !s.muted; setMuted(s.muted); }
    else if (k === 'enter') {
      if (s.shopOpen) { if (buyRow(s, s.shopSel)) sfx('coin'); }
      else if (s.phase === PHASE.TITLE) { startGame(s); startAmbient(); }
      else if (s.phase === PHASE.SUMMARY) press();
      else { const before = s.phase; endDay(s); if (s.phase !== before) sfx('coin'); }
    } else if (s.shopOpen && (k === 'arrowdown' || k === 'arrowup' || k === 'arrowleft' || k === 'arrowright')) {
      e.preventDefault();
      const d = k === 'arrowdown' ? 1 : k === 'arrowup' ? -1 : k === 'arrowright' ? 4 : -4;
      s.shopSel = ((s.shopSel + d) % 12 + 12) % 12;
      sfx('click');
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') { held.down = false; release(); }
  });

  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    startAmbient();
    if (s.shopOpen) {
      const rect = shopRects().find((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
      if (rect) { s.shopSel = rect.i; if (buyRow(s, rect.i)) sfx('coin'); }
      return;
    }
    const chip = chipRects().find((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
    if (chip && (s.phase === PHASE.IDLE || s.phase === PHASE.TITLE)) {
      if (chip.kind === 'spot') setSpot(s, chip.i);
      else { s.time = chip.i; }
      sfx('click');
      return;
    }
    held.down = true; press();
  });
  window.addEventListener('pointerup', () => {
    if (held.down) { held.down = false; release(); }
  });
}

// Oasis Angler — browser entry point. The only module that touches the DOM:
// canvas sizing, the frame loop, URL params (?seed=, ?shot=), and the
// screen-reader status line. All rules live in state.js, all drawing in
// render.js and friends, so both run headlessly in Node for tests/shots.

import { createState, update, PHASE } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';
import { W, H } from './art.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const today = new Date();
const dailySeed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
const seed = Number(params.get('seed')) || dailySeed;
const s = createState(seed);
const shot = params.get('shot');
if (shot) stageShot(s, shot);

const held = { down: false };
let view = { scale: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  view = { scale, ox: (canvas.width - W * scale) / 2, oy: (canvas.height - H * scale) / 2 };
}
window.addEventListener('resize', resize);
resize();

attachInput(canvas, s, held, (e) => {
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (canvas.width / rect.width);
  const py = (e.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
});

let last = performance.now(), lastPhase = s.phase, reelTick = 0, lastMessage = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(s, dt, held.down);
  else s.t += 0; // staged shots hold their pose

  // Sound cues on phase edges the input layer cannot see.
  if (s.phase !== lastPhase) {
    if (s.phase === PHASE.BITE) sfx('bite');
    else if (s.phase === PHASE.LANDED) sfx('landed');
    else if (s.phase === PHASE.WAITING && lastPhase === PHASE.CASTING) sfx('splash');
    else if (s.phase === PHASE.IDLE && lastPhase === PHASE.FIGHT) {
      sfx(s.message.includes('snapped') ? 'snap' : 'escape');
    }
    lastPhase = s.phase;
  }
  if (s.phase === PHASE.WAITING && s.wait && s.wait.dip > 0.92) sfx('nibble');
  if (s.phase === PHASE.FIGHT && s.fight) {
    if (s.fight.mode === 'surge' && s.fight.modeT < dt * 1.5) sfx('surge');
    if (held.down) { reelTick += dt; if (reelTick > 0.09) { reelTick = 0; sfx('reel'); } }
  }
  if (s.message !== lastMessage) { lastMessage = s.message; status.textContent = s.message; }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#06222c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  render(ctx, s);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Oasis Angler — the scene: a bright desert oasis lagoon at midday.
// Saturated turquoise water, golden dunes, palms, bazaar tents, carpets,
// clay jars and camels. Pure canvas drawing; render(ctx, state) needs no DOM.

import { PHASE, spotOf, timeOf, weatherOf, fishX } from './state.js';
import { speciesById } from './data.js';
import { drawFish, fishMouth } from './fish.js';

export const W = 1280, H = 800, BANNER_H = 60, SCENE_W = 896, PANEL_X = 896;
export const ROD_TIP = { x: 362, y: 418 };
const WATER_Y = 408;

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

function palm(ctx, x, y, h, lean, s, dark = false) {
  const topX = x + lean * h * 0.35, topY = y - h;
  ctx.strokeStyle = dark ? '#5a3d1e' : '#8a5a2b';
  ctx.lineWidth = h * 0.055; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * h * 0.1, y - h * 0.6, topX, topY); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,55,20,0.55)'; ctx.lineWidth = h * 0.018;
  for (let i = 1; i < 6; i++) {
    const k = i / 6, px = x + lean * h * 0.35 * k * k, py = y - h * k;
    ctx.beginPath(); ctx.moveTo(px - h * 0.035, py); ctx.lineTo(px + h * 0.035, py - h * 0.02); ctx.stroke();
  }
  // Dates cluster.
  ctx.fillStyle = '#e4572e';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(topX + (hash(x + i) - 0.5) * h * 0.16, topY + h * 0.05 + hash(i + y) * h * 0.09, h * 0.028, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fronds.
  const sway = Math.sin(s.t * 0.9 + x * 0.05) * 0.03;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.95 + sway;
    const len = h * (0.52 + hash(x * 3 + i) * 0.14);
    const ex = topX + Math.cos(a) * len, ey = topY + Math.sin(a) * len * 0.55 + len * 0.34;
    ctx.strokeStyle = i % 2 ? '#1d9e6b' : '#27b57a';
    ctx.lineWidth = h * 0.035;
    ctx.beginPath(); ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + Math.cos(a) * len * 0.6, topY + Math.sin(a) * len * 0.5 - len * 0.12, ex, ey);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(20,120,70,0.7)'; ctx.lineWidth = h * 0.014;
    for (let j = 1; j <= 4; j++) {
      const k = j / 5, px = topX + (ex - topX) * k, py = topY + (ey - topY) * k - Math.sin(k * Math.PI) * len * 0.1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + h * 0.05, py + h * 0.07); ctx.stroke();
    }
  }
}

function tent(ctx, x, y, w, h, c1, c2) {
  // Striped bazaar tent with scalloped awning and a finial.
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(x + w * 0.08, y - h * 0.52, w * 0.84, h * 0.52);
  ctx.fillStyle = 'rgba(40,20,8,0.85)';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.36, y); ctx.lineTo(x + w * 0.36, y - h * 0.34);
  ctx.quadraticCurveTo(x + w * 0.5, y - h * 0.5, x + w * 0.64, y - h * 0.34);
  ctx.lineTo(x + w * 0.64, y); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? c1 : c2;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y - h);
    ctx.lineTo(x + (w / 8) * i, y - h * 0.5);
    ctx.lineTo(x + (w / 8) * (i + 1), y - h * 0.5);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = c1;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.arc(x + (w / 8) * (i + 0.5), y - h * 0.5, w / 16, 0, Math.PI); ctx.fill();
  }
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y - h); ctx.lineTo(x + w / 2, y - h - 16); ctx.stroke();
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.arc(x + w / 2, y - h - 20, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - h - 16); ctx.lineTo(x + w / 2 + 22, y - h - 10); ctx.lineTo(x + w / 2, y - h - 4);
  ctx.fillStyle = c2; ctx.fill();
}

function jar(ctx, x, y, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - h * 0.16, y - h);
  ctx.quadraticCurveTo(x - h * 0.34, y - h * 0.62, x - h * 0.26, y - h * 0.22);
  ctx.quadraticCurveTo(x - h * 0.2, y, x, y);
  ctx.quadraticCurveTo(x + h * 0.2, y, x + h * 0.26, y - h * 0.22);
  ctx.quadraticCurveTo(x + h * 0.34, y - h * 0.62, x + h * 0.16, y - h);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x - h * 0.19, y - h - h * 0.07, h * 0.38, h * 0.08);
  ctx.fillStyle = 'rgba(255,235,200,0.75)';
  ctx.fillRect(x - h * 0.27, y - h * 0.58, h * 0.54, h * 0.07);
  ctx.fillRect(x - h * 0.24, y - h * 0.34, h * 0.48, h * 0.06);
}

function crate(ctx, x, y, w, fill) {
  ctx.fillStyle = '#a06a33'; ctx.fillRect(x, y - w * 0.72, w, w * 0.72);
  ctx.strokeStyle = '#6e451d'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y - w * 0.72 + 2, w - 4, w * 0.72 - 4);
  ctx.beginPath(); ctx.moveTo(x, y - w * 0.72); ctx.lineTo(x + w, y); ctx.moveTo(x + w, y - w * 0.72); ctx.lineTo(x, y); ctx.stroke();
  if (fill) {
    ctx.fillStyle = fill;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(x + w * (0.16 + i * 0.17), y - w * 0.74, w * 0.11, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function camel(ctx, x, y, scale, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  for (const [lx, bend] of [[-26, 4], [-16, -3], [20, 3], [30, -4]]) {
    ctx.beginPath(); ctx.moveTo(lx, -34); ctx.lineTo(lx + bend, -16); ctx.lineTo(lx + bend - 2, 0); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(0, -44, 38, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-12, -60, 15, 12, 0, 0, Math.PI * 2); ctx.fill(); // hump
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(32, -50); ctx.quadraticCurveTo(48, -66, 46, -84); ctx.stroke(); // neck
  ctx.beginPath(); ctx.ellipse(52, -86, 11, 6.5, 0.25, 0, Math.PI * 2); ctx.fill(); // head
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-37, -50); ctx.quadraticCurveTo(-46, -34, -43, -20); ctx.stroke(); // tail
  // Saddle blanket.
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-24, -66, 26, 18);
  ctx.fillStyle = '#ffd34d'; ctx.fillRect(-24, -52, 26, 4);
  ctx.fillStyle = '#7a1f14'; ctx.fillRect(-24, -66, 26, 4);
  ctx.restore();
}

function bunting(ctx, x0, y0, x1, y1, sag, s) {
  const cols = ['#e4572e', '#ffd34d', '#12b5a5', '#ff5c8a', '#57c8ff', '#ffb52e'];
  ctx.strokeStyle = 'rgba(90,55,20,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1); ctx.stroke();
  const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 34);
  for (let i = 1; i < n; i++) {
    const k = i / n;
    const px = (1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * ((x0 + x1) / 2) + k * k * x1;
    const py = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * (Math.max(y0, y1) + sag) + k * k * y1;
    const flutter = Math.sin(s.t * 3 + i * 1.7) * 2 * (0.4 + weatherOf(s).wind);
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.moveTo(px - 10, py); ctx.lineTo(px + 10, py); ctx.lineTo(px + flutter, py + 20);
    ctx.closePath(); ctx.fill();
  }
}

function sky(ctx, s) {
  const spot = spotOf(s), time = timeOf(s), night = time.id === 'night';
  const g = ctx.createLinearGradient(0, BANNER_H, 0, WATER_Y);
  if (night) { g.addColorStop(0, '#0d1b4c'); g.addColorStop(0.7, '#27407e'); g.addColorStop(1, '#3d5a99'); }
  else { g.addColorStop(0, spot.sky[0]); g.addColorStop(1, spot.sky[1]); }
  ctx.fillStyle = g; ctx.fillRect(0, BANNER_H, SCENE_W, WATER_Y - BANNER_H);

  if (night) {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 90; i++) {
      const x = hash(i * 3) * SCENE_W, y = BANNER_H + 8 + hash(i * 7) * 220;
      ctx.globalAlpha = 0.35 + hash(i) * 0.65;
      ctx.fillRect(x, y, hash(i * 11) > 0.85 ? 3 : 2, 2);
    }
    ctx.globalAlpha = 1;
    // Crescent moon.
    ctx.fillStyle = '#f7efc8';
    ctx.beginPath(); ctx.arc(828, 142, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16265c';
    ctx.beginPath(); ctx.arc(851, 130, 36, 0, Math.PI * 2); ctx.fill();
  } else {
    // Sun disc with rays, high and bold.
    const sx = 736, sy = time.sunY === 128 ? 152 : time.sunY;
    ctx.save(); ctx.translate(sx, sy);
    ctx.fillStyle = 'rgba(255,190,60,0.35)';
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.beginPath(); ctx.moveTo(52, -7); ctx.lineTo(86, 0); ctx.lineTo(52, 7); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = time.sun;
    ctx.beginPath(); ctx.arc(sx, sy, 50, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(sx - 14, sy - 14, 30, 0, Math.PI * 2); ctx.fill();
    // Stylised clouds.
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (const [cx, cy, cs] of [[150, 128, 1], [430, 104, 0.8], [590, 196, 0.65], [70, 220, 0.6]]) {
      const drift = ((s.t * 4 * (0.3 + weatherOf(s).wind) + cx) % (SCENE_W + 240)) - 120;
      ctx.beginPath();
      ctx.ellipse(drift, cy, 62 * cs, 20 * cs, 0, 0, Math.PI * 2);
      ctx.ellipse(drift + 38 * cs, cy + 6 * cs, 44 * cs, 16 * cs, 0, 0, Math.PI * 2);
      ctx.ellipse(drift - 40 * cs, cy + 8 * cs, 40 * cs, 14 * cs, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Birds.
  ctx.strokeStyle = night ? 'rgba(220,230,255,0.8)' : 'rgba(30,60,80,0.75)';
  ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = 120 + i * 150 + Math.sin(s.t * 0.4 + i) * 14, by = 120 + hash(i * 9) * 90;
    const flap = Math.sin(s.t * 6 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 6, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 6, bx + 13, by + flap); ctx.stroke();
  }
}

function dunesAndShore(ctx, s) {
  const spot = spotOf(s), night = timeOf(s).id === 'night';
  const layers = [
    { y: 268, c: night ? '#8a6a3a' : '#f7d774', amp: 46 },
    { y: 322, c: night ? '#a37c40' : spot.dune, amp: 40 },
    { y: 372, c: night ? '#b98d4a' : '#eaa93e', amp: 26 },
  ];
  for (const [li, L] of layers.entries()) {
    ctx.fillStyle = L.c;
    ctx.beginPath(); ctx.moveTo(0, WATER_Y + 6);
    for (let x = 0; x <= SCENE_W; x += 32) {
      const y = L.y + Math.sin(x * 0.006 + li * 2.1) * L.amp * 0.5 + Math.sin(x * 0.017 + li) * L.amp * 0.22;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(SCENE_W, WATER_Y + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(160,100,20,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= SCENE_W; x += 32) {
      const y = L.y + 16 + Math.sin(x * 0.006 + li * 2.1) * L.amp * 0.5;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Far-shore bazaar strip.
  ctx.fillStyle = night ? '#c49a58' : '#f6cf7d';
  ctx.fillRect(0, 388, SCENE_W, 26);
  tent(ctx, 452, 398, 150, 118, '#e4572e', '#fff3e0');
  tent(ctx, 640, 400, 118, 92, '#0e7c86', '#ffe9b8');
  tent(ctx, 30, 400, 108, 84, '#c0392b', '#ffd34d');
  palm(ctx, 428, 402, 190, -0.5, s);
  palm(ctx, 618, 404, 150, 0.45, s);
  palm(ctx, 792, 404, 210, -0.35, s);
  palm(ctx, 168, 404, 132, 0.4, s);
  camel(ctx, 700, 404, 0.62, night ? '#9a743f' : '#c98d4e');
  camel(ctx, 262, 402, 0.45, night ? '#8a6535' : '#b57e42');
  jar(ctx, 600, 406, 40, '#c25e3a'); jar(ctx, 626, 406, 30, '#a34a2e');
  crate(ctx, 756, 408, 44, '#ff8a3c'); crate(ctx, 140, 408, 38, '#e4572e');
  bunting(ctx, 428, 238, 618, 282, 44, s);
  bunting(ctx, 618, 282, 792, 222, 40, s);
}

function water(ctx, s) {
  const spot = spotOf(s), night = timeOf(s).id === 'night';
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  if (night) { g.addColorStop(0, '#0d5a75'); g.addColorStop(1, '#04283d'); }
  else { g.addColorStop(0, spot.water[0]); g.addColorStop(1, spot.water[1]); }
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, SCENE_W, H - WATER_Y);
  // Sun glitter path.
  ctx.fillStyle = night ? 'rgba(240,240,210,0.20)' : 'rgba(255,240,170,0.30)';
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 14 + hash(i * 13) * 330;
    const spread = 26 + (y - WATER_Y) * 0.42;
    const x = 736 + (hash(i * 17 + Math.floor(s.t * 2)) - 0.5) * 2 * spread;
    ctx.fillRect(x, y, 14 + hash(i) * 30, 3);
  }
  // Ripples.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const x = hash(i * 23) * SCENE_W, y = WATER_Y + 22 + hash(i * 29) * 350;
    const w = 16 + hash(i * 31) * 44 + Math.sin(s.t * 1.6 + i) * 4;
    ctx.globalAlpha = 0.25 + hash(i * 37) * 0.5;
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.16, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Palm reflections.
  ctx.strokeStyle = 'rgba(6,70,60,0.22)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const px of [428, 618, 792, 168]) {
    for (let i = 0; i < 7; i++) {
      const y = WATER_Y + 16 + i * 20;
      ctx.beginPath();
      ctx.moveTo(px - 26 + Math.sin(s.t * 2 + i + px) * 6, y);
      ctx.lineTo(px + 26 + Math.cos(s.t * 1.7 + i) * 6, y);
      ctx.stroke();
    }
  }
  // Lily pads with flowers, right foreground.
  for (const [lx, ly, lr] of [[812, 724, 40], [738, 762, 30], [852, 664, 26], [470, 772, 34]]) {
    ctx.fillStyle = '#1d9e6b';
    ctx.beginPath(); ctx.ellipse(lx, ly, lr, lr * 0.36, 0, 0.25, Math.PI * 2 - 0.25); ctx.lineTo(lx, ly); ctx.fill();
    ctx.fillStyle = '#ff8fb8';
    for (let p = 0; p < 5; p++) {
      ctx.beginPath();
      ctx.ellipse(lx + Math.cos(p * 1.26) * 7, ly - 4 + Math.sin(p * 1.26) * 3, 7, 4, p, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.arc(lx, ly - 4, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Reeds at both edges.
  for (const baseX of [14, 880]) {
    for (let i = 0; i < 9; i++) {
      const x = baseX + (hash(i + baseX) - 0.5) * 34, h = 90 + hash(i * 3 + baseX) * 90;
      const sway = Math.sin(s.t * 1.4 + i * 2 + baseX) * 7 * (0.4 + weatherOf(s).wind);
      ctx.strokeStyle = i % 2 ? '#178a5c' : '#22a86e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x, H);
      ctx.quadraticCurveTo(x + sway * 0.4, H - h * 0.6, x + sway, H - h); ctx.stroke();
      if (i % 3 === 0) {
        ctx.fillStyle = '#8a5a2b';
        ctx.beginPath(); ctx.ellipse(x + sway, H - h - 12, 6, 16, sway * 0.02, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // Submerged fish shadows cruising.
  for (let i = 0; i < 4; i++) {
    const sp = { shape: 'deep' };
    const x = ((s.t * (14 + i * 5) + i * 260) % (SCENE_W + 220)) - 110;
    const y = 540 + i * 58 + Math.sin(s.t + i * 2) * 10;
    ctx.save(); ctx.globalAlpha = 0.30;
    drawFish(ctx, { ...sp, body: '#04333d', belly: '#04333d', fin: '#04333d', mark: '#04333d', pattern: 'plain' },
      x, y, 92 + i * 14, { flip: i % 2 === 1, shadow: true });
    ctx.restore();
  }
}

function dockAndAngler(ctx, s) {
  // Striped shade canopy on poles behind the angler (fills the left sky).
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(52, 652); ctx.lineTo(52, 356); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(330, 652); ctx.lineTo(330, 392); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#0e7c86' : '#fff3e0';
    const x0 = 30 + i * 37;
    ctx.beginPath();
    ctx.moveTo(x0, 366 - i * 2); ctx.lineTo(x0 + 37, 364 - i * 2);
    ctx.lineTo(x0 + 30, 410 - i * 1); ctx.lineTo(x0 + 4, 412 - i * 1);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#e4572e';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.arc(48 + i * 37, 412 - i, 17, 0, Math.PI); ctx.fill();
  }
  bunting(ctx, 52, 372, 330, 404, 36, s);
  palm(ctx, 66, 660, 330, 0.55, s, true);

  // Wooden dock platform with a patterned carpet.
  ctx.fillStyle = 'rgba(4,40,50,0.35)';
  ctx.beginPath(); ctx.ellipse(200, 716, 215, 26, 0, 0, Math.PI * 2); ctx.fill();
  for (const px of [56, 180, 308, 384]) {
    ctx.fillStyle = '#6e451d'; ctx.fillRect(px, 668, 18, 92);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(px, 742, 18, 5);
  }
  ctx.fillStyle = '#a06a33'; ctx.fillRect(24, 646, 392, 26);
  ctx.strokeStyle = '#6e451d'; ctx.lineWidth = 2;
  for (let x = 24; x <= 416; x += 36) { ctx.beginPath(); ctx.moveTo(x, 646); ctx.lineTo(x, 672); ctx.stroke(); }
  ctx.fillStyle = '#c0392b'; ctx.fillRect(84, 634, 268, 16);
  ctx.fillStyle = '#ffd34d';
  for (let x = 96; x < 344; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 642); ctx.lineTo(x + 8, 636); ctx.lineTo(x + 16, 642); ctx.lineTo(x + 8, 648);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#7a1f14'; ctx.lineWidth = 3; ctx.strokeRect(84, 634, 268, 16);

  // Props: jars, crates of oranges, creel basket with fish tails.
  jar(ctx, 66, 648, 74, '#c25e3a'); jar(ctx, 104, 648, 52, '#0e7c86');
  crate(ctx, 336, 648, 62, '#ff8a3c'); crate(ctx, 346, 602, 48, '#ffd34d');
  ctx.fillStyle = '#b57e42';
  ctx.beginPath();
  ctx.moveTo(118, 648); ctx.lineTo(128, 596); ctx.lineTo(182, 596); ctx.lineTo(192, 648);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(122 + i * 2, 640 - i * 12); ctx.lineTo(188 - i * 2, 640 - i * 12); ctx.stroke(); }
  const tailSp = { shape: 'deep', pattern: 'bands', body: '#e8b04b', belly: '#f7e3ae', fin: '#c97e2c', mark: '#8a5a1d' };
  drawFish(ctx, tailSp, 146, 592, 56, { angle: -1.9 });
  drawFish(ctx, { ...tailSp, body: '#2fbfae', fin: '#1c8a7d', mark: '#eafff8', pattern: 'stripe' }, 172, 594, 48, { angle: -1.2 });

  // The angler, large and readable: turban, vest, sash, rod in both hands.
  const lean = s.phase === PHASE.CHARGING ? -s.charge * 0.1 :
    s.phase === PHASE.FIGHT ? 0.1 + Math.sin(s.t * 7) * 0.015 : 0.03;
  ctx.save(); ctx.translate(228, 640); ctx.rotate(lean);
  ctx.strokeStyle = '#274b73'; ctx.lineWidth = 21; ctx.lineCap = 'round'; // trousers
  ctx.beginPath(); ctx.moveTo(-6, -92); ctx.lineTo(-20, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -92); ctx.lineTo(34, -8); ctx.stroke();
  ctx.fillStyle = '#5a3d1e'; // boots
  ctx.beginPath(); ctx.ellipse(-16, -4, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(40, -4, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e3c2'; // robe
  ctx.beginPath();
  ctx.moveTo(-26, -96); ctx.quadraticCurveTo(-34, -168, -16, -196);
  ctx.lineTo(30, -196); ctx.quadraticCurveTo(40, -150, 32, -96);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0e7c86'; // vest
  ctx.beginPath();
  ctx.moveTo(-22, -196); ctx.lineTo(4, -196); ctx.lineTo(-2, -118); ctx.lineTo(-26, -118);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(30, -196); ctx.lineTo(12, -196); ctx.lineTo(8, -118); ctx.lineTo(32, -118);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd34d';
  ctx.fillRect(-26, -196, 58, 7); ctx.fillRect(-4, -196, 6, 78); ctx.fillRect(6, -196, 6, 78);
  ctx.fillStyle = '#e4572e'; ctx.fillRect(-28, -122, 64, 17); // sash
  ctx.fillStyle = '#ffd34d'; ctx.fillRect(-28, -122, 64, 4);
  // Head in profile, turban with jewel.
  ctx.fillStyle = '#c98a5a';
  ctx.beginPath(); ctx.arc(10, -222, 25, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(33, -216, 8, 6, 0.4, 0, Math.PI * 2); ctx.fill(); // nose
  ctx.fillStyle = '#3a2415'; // beard
  ctx.beginPath(); ctx.ellipse(22, -202, 15, 13, 0.3, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#14202a';
  ctx.beginPath(); ctx.arc(22, -228, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2415'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(14, -238); ctx.lineTo(30, -236); ctx.stroke();
  ctx.fillStyle = '#ff8a3c'; // turban
  ctx.beginPath(); ctx.ellipse(6, -246, 32, 20, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.ellipse(2, -256, 24, 14, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.arc(24, -248, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12b5a5';
  ctx.beginPath(); ctx.arc(24, -248, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Arms + rod (drawn unrotated so the tip is a fixed, known point).
  const bend = s.phase === PHASE.CHARGING ? -34 * s.charge :
    s.phase === PHASE.FIGHT ? 26 + s.fight.tension * 0.35 : 8;
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + (s.phase === PHASE.CHARGING ? -26 * s.charge : 0) };
  ctx.strokeStyle = '#c98a5a'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(246, 468); ctx.quadraticCurveTo(282, 500, 296, 532); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(252, 482); ctx.quadraticCurveTo(292, 492, 322, 500); ctx.stroke();
  ctx.strokeStyle = '#5a3d1e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(282, 548);
  ctx.quadraticCurveTo(330, 486 + bend * 0.4, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(322, 500);
  ctx.quadraticCurveTo(348, 458 + bend * 0.5, tip.x, tip.y); ctx.stroke();
  ctx.fillStyle = '#ffd34d'; // reel
  ctx.beginPath(); ctx.arc(312, 516, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d14';
  ctx.beginPath(); ctx.arc(312, 516, 5, 0, Math.PI * 2); ctx.fill();
  return tip;
}

function splashFx(ctx, s) {
  for (const sp of s.splash) {
    const k = sp.t / 1.1, R = (sp.big ? 74 : 40) * (0.3 + k);
    ctx.strokeStyle = `rgba(255,255,255,${0.85 * (1 - k)})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(sp.x, sp.y, R, R * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sp.x, sp.y, R * 0.62, R * 0.15, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `rgba(230,250,255,${0.9 * (1 - k)})`;
    for (let i = 0; i < (sp.big ? 16 : 8); i++) {
      const a = hash(i * 7 + sp.x) * Math.PI;
      const dx = Math.cos(a) * R * (0.4 + hash(i) * 0.7);
      const dy = -Math.sin(a) * (sp.big ? 64 : 34) * Math.sin(Math.min(1, k * 1.6) * Math.PI);
      ctx.beginPath(); ctx.arc(sp.x + dx, sp.y + dy, 3.4 - k * 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function bobberAt(ctx, x, y, dip = 0) {
  ctx.fillStyle = 'rgba(4,40,50,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 8, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y + dip * 12);
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff6e8';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,30,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#5a3d1e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -22); ctx.stroke();
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.arc(0, -24, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function lineTo(ctx, tip, x, y, taut) {
  ctx.strokeStyle = 'rgba(255,252,240,0.95)';
  ctx.lineWidth = taut ? 2.6 : 2;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  if (taut) ctx.lineTo(x, y);
  else ctx.quadraticCurveTo((tip.x + x) / 2, Math.max(tip.y, y) + 46, x, y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,60,70,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y + 2);
  if (taut) ctx.lineTo(x, y + 2);
  else ctx.quadraticCurveTo((tip.x + x) / 2, Math.max(tip.y, y) + 48, x, y + 2);
  ctx.stroke();
}

// Fight pose: the fish arcs out of the water on a leap cycle, otherwise it
// thrashes at the surface. Exported so shots can stage the peak of the arc.
export function fightPose(s) {
  const f = s.fight;
  const cycle = 2.6, ph = (f.leapT % cycle) / cycle;
  const x = fishX(s);
  if (ph < 0.42) {
    const k = ph / 0.42;
    return { x, y: 612 - Math.sin(k * Math.PI) * 152, angle: -0.95 + k * 1.7, airborne: true, k };
  }
  return { x, y: 620 + Math.sin(s.t * 9) * 5, angle: Math.sin(s.t * 9) * 0.16, airborne: false, k: 0 };
}

export function drawScene(ctx, s) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, BANNER_H, SCENE_W, H - BANNER_H); ctx.clip();
  sky(ctx, s);
  dunesAndShore(ctx, s);
  water(ctx, s);
  const tip = dockAndAngler(ctx, s);

  if (s.phase === PHASE.IDLE || s.phase === PHASE.TITLE || s.phase === PHASE.LANDED || s.phase === PHASE.SUMMARY) {
    const bx = 528, by = 646 + Math.sin(s.t * 1.8) * 4;
    lineTo(ctx, tip, bx, by - 22, false);
    bobberAt(ctx, bx, by);
  } else if (s.phase === PHASE.CHARGING) {
    lineTo(ctx, tip, tip.x - 26, tip.y + 58, false);
    bobberAt(ctx, tip.x - 26, tip.y + 70);
    // Target rings where a full-power cast lands.
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
    for (const r of [26, 48, 70]) {
      ctx.beginPath(); ctx.ellipse(470 + s.charge * 360, 618 - s.charge * 66, r, r * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (s.phase === PHASE.CASTING) {
    lineTo(ctx, tip, s.bobber.x, s.bobber.y - 20, false);
    bobberAt(ctx, s.bobber.x, s.bobber.y);
  } else if (s.phase === PHASE.WAITING) {
    const dip = s.wait ? s.wait.dip : 0;
    const by = s.bobber.y + Math.sin(s.t * 2.2) * 3;
    lineTo(ctx, tip, s.bobber.x, by - 22 + dip * 12, dip > 0.4);
    bobberAt(ctx, s.bobber.x, by, dip);
    if (dip > 0.55) {
      ctx.font = '900 30px "Noto Sans","DejaVu Sans",sans-serif';
      ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(10,50,60,0.8)'; ctx.lineWidth = 5;
      ctx.strokeText('…', s.bobber.x + 18, by - 34); ctx.fillText('…', s.bobber.x + 18, by - 34);
    }
  } else if (s.phase === PHASE.BITE) {
    const by = s.bobber.y + 16 + Math.sin(s.t * 26) * 3;
    lineTo(ctx, tip, s.bobber.x, by - 10, true);
    bobberAt(ctx, s.bobber.x, by, 1);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
    const pulse = 30 + Math.sin(s.t * 14) * 9;
    ctx.beginPath(); ctx.ellipse(s.bobber.x, s.bobber.y + 6, pulse, pulse * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '900 54px "Noto Sans","DejaVu Sans",sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#7a2d12'; ctx.lineWidth = 8;
    ctx.strokeText('!', s.bobber.x, by - 52); ctx.fillText('!', s.bobber.x, by - 52);
    ctx.textAlign = 'left';
  } else if (s.phase === PHASE.FIGHT && s.fight) {
    const pose = fightPose(s);
    const sp = speciesById(s.fight.fish.id);
    const len = 142 + Math.min(112, s.fight.fish.kg * 8.5);
    if (!pose.airborne) {
      ctx.save(); ctx.globalAlpha = 0.55;
      drawFish(ctx, sp, pose.x, pose.y + 16, len, { flip: true, angle: pose.angle, shadow: true });
      ctx.restore();
    }
    const mouth = fishMouth(pose.x, pose.y, len, { flip: true, angle: pose.angle });
    lineTo(ctx, tip, mouth.x, mouth.y, true);
    drawFish(ctx, sp, pose.x, pose.y, len, { flip: true, angle: pose.angle, bend: Math.sin(s.t * 10) * 0.05 });
    // Spray trailing the leap.
    if (pose.airborne) {
      ctx.fillStyle = 'rgba(235,252,255,0.9)';
      for (let i = 0; i < 22; i++) {
        const k = hash(i * 7), a = hash(i * 13) * Math.PI;
        ctx.beginPath();
        ctx.arc(pose.x + (k - 0.5) * len * 1.15, pose.y + Math.sin(a) * 66 + 18, 2 + hash(i) * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(pose.x, 622, 84, 19, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(pose.x, 622, 52, 12, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  splashFx(ctx, s);
  // Time-of-day tint over the whole scene.
  ctx.fillStyle = timeOf(s).tint;
  ctx.fillRect(0, BANNER_H, SCENE_W, H - BANNER_H);
  ctx.restore();
}

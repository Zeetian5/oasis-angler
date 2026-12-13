// Oasis Angler — overlays: message bar, charge meter, tension plate,
// hooked banner, landed card, bazaar shop, title and day summary.

import { PHASE, SHOP_ROWS, shopRowState, spotOf, timeOf } from './state.js';
import { RARITY, speciesById } from './data.js';
import { drawFish } from './fish.js';
import { rr, SCENE_W, BANNER_H } from './art.js';
import { FONT } from './panel.js';

const GOLD = '#ffd34d', CREAM = '#fff6e8';

function plate(ctx, x, y, w, h, fill = 'rgba(8,42,54,0.94)') {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,211,77,0.7)'; ctx.lineWidth = 2.5; rr(ctx, x, y, w, h, 14); ctx.stroke();
}
function centre(ctx, text, x, y, size, color = CREAM, weight = 900) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = 'center';
  ctx.fillText(text, x, y); ctx.textAlign = 'left';
}

export function drawMessageBar(ctx, s) {
  if (s.phase === PHASE.TITLE || s.phase === PHASE.SUMMARY || s.phase === PHASE.FIGHT || s.phase === PHASE.BITE || s.phase === PHASE.LANDED || s.shopOpen) return;
  const text = s.toast && s.t < s.toast.until ? s.toast.text : s.message;
  ctx.font = `900 21px ${FONT}`;
  const w = Math.min(SCENE_W - 48, ctx.measureText(text).width + 44);
  const x = (SCENE_W - w) / 2, y = BANNER_H + 14;
  plate(ctx, x, y, w, 40, 'rgba(8,42,54,0.88)');
  centre(ctx, text, SCENE_W / 2, y + 27, 21);
}

export function drawCharge(ctx, s) {
  if (s.phase !== PHASE.CHARGING) return;
  const x = 248, y = 716, w = 400, h = 30;
  plate(ctx, x - 14, y - 40, w + 28, 92);
  centre(ctx, 'CAST POWER — release SPACE to throw', x + w / 2, y - 14, 17, GOLD);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#12b5a5'); g.addColorStop(0.6, '#ffd34d'); g.addColorStop(1, '#e4572e');
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; rr(ctx, x, y, w, h, 9); ctx.fill();
  ctx.fillStyle = g; rr(ctx, x, y, Math.max(12, w * s.charge), h, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 9); ctx.stroke();
  centre(ctx, `${Math.round(14 + s.charge * 30)} m`, x + w / 2, y + 22, 18, '#14323e');
}

export function drawFightPlate(ctx, s) {
  if (s.phase !== PHASE.FIGHT || !s.fight) return;
  const f = s.fight, sp = speciesById(f.fish.id);
  // Hooked banner across the scene top.
  const bw = 560, bx = (SCENE_W - bw) / 2, by = BANNER_H + 62;
  ctx.fillStyle = '#c0392b'; rr(ctx, bx, by, bw, 52, 12); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; rr(ctx, bx, by, bw, 52, 12); ctx.stroke();
  ctx.fillStyle = GOLD;
  for (const x of [bx + 22, bx + bw - 22]) {
    ctx.beginPath();
    ctx.moveTo(x, by + 8); ctx.lineTo(x + 8, by + 16); ctx.lineTo(x, by + 24); ctx.lineTo(x - 8, by + 16);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, by + 30); ctx.lineTo(x + 8, by + 38); ctx.lineTo(x, by + 46); ctx.lineTo(x - 8, by + 38);
    ctx.closePath(); ctx.fill();
  }
  centre(ctx, `HOOKED — ${sp.name.toUpperCase()}!  ${f.fish.kg.toFixed(1)} kg`, SCENE_W / 2, by + 36, 27, '#fff6e8');

  // Tension plate: needle, green zone, distance and stamina bars.
  const x = 148, y = 668, w = 600, h = 116;
  plate(ctx, x, y, w, h);
  const warn = f.mode === 'warn', surge = f.mode === 'surge';
  centre(ctx, surge ? 'IT SURGES — EASE OFF!' : warn ? 'It gathers itself…' : 'Hold SPACE to reel — keep the needle in the green',
    x + w / 2, y + 28, 20, surge ? '#ff8a5c' : warn ? GOLD : CREAM);
  const gx = x + 34, gw = w - 68, gy = y + 42;
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, gx, gy, gw, 22, 8); ctx.fill();
  ctx.fillStyle = '#2ecc71'; rr(ctx, gx + gw * 0.30, gy, gw * 0.52, 22, 8); ctx.fill();
  ctx.fillStyle = '#e4572e'; rr(ctx, gx + gw * 0.88, gy, gw * 0.12, 22, 8); ctx.fill();
  ctx.fillStyle = '#57c8ff'; rr(ctx, gx, gy, gw * 0.07, 22, 8); ctx.fill();
  const nx = gx + gw * (f.tension / 100);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#14323e'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(nx, gy - 7); ctx.lineTo(nx + 9, gy + 11); ctx.lineTo(nx, gy + 29); ctx.lineTo(nx - 9, gy + 11);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.font = `800 13px ${FONT}`; ctx.fillStyle = '#a8c8c0';
  ctx.fillText('SLACK', gx, gy + 40);
  ctx.textAlign = 'right'; ctx.fillText('SNAP', gx + gw, gy + 40); ctx.textAlign = 'left';
  // Distance + stamina.
  const by2 = y + 88;
  ctx.font = `900 15px ${FONT}`; ctx.fillStyle = CREAM;
  ctx.fillText(`Distance ${Math.max(0, f.dist).toFixed(0)} m`, gx, by2 + 14);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, gx + 128, by2, 150, 14, 7); ctx.fill();
  ctx.fillStyle = '#57c8ff';
  rr(ctx, gx + 128, by2, Math.max(8, 150 * (1 - f.dist / (f.startDist + 6))), 14, 7); ctx.fill();
  ctx.fillStyle = CREAM; ctx.fillText('Stamina', gx + 300, by2 + 14);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, gx + 378, by2, 150, 14, 7); ctx.fill();
  ctx.fillStyle = f.stamina > 0.4 ? '#7fe0a8' : '#ffb52e';
  rr(ctx, gx + 378, by2, Math.max(8, 150 * f.stamina), 14, 7); ctx.fill();
}

export function drawBitePrompt(ctx, s) {
  if (s.phase !== PHASE.BITE || !s.bite) return;
  const k = Math.max(0, s.bite.left / s.bite.window);
  centre(ctx, 'STRIKE!', SCENE_W / 2, 240, 64, GOLD);
  ctx.strokeStyle = '#7a2d12'; ctx.lineWidth = 2;
  const x = SCENE_W / 2 - 130, w = 260;
  ctx.fillStyle = 'rgba(8,42,54,0.85)'; rr(ctx, x - 6, 258, w + 12, 26, 10); ctx.fill();
  ctx.fillStyle = k > 0.35 ? '#2ecc71' : '#e4572e';
  rr(ctx, x, 264, Math.max(10, w * k), 14, 7); ctx.fill();
}

export function drawLanded(ctx, s) {
  if (s.phase !== PHASE.LANDED || !s.landed) return;
  const sp = speciesById(s.landed.id), r = RARITY[sp.rarity];
  const x = 218, y = 208, w = 460, h = 330;
  // Warm amber veil, kept light so the oasis stays saturated behind the card.
  ctx.fillStyle = 'rgba(64,36,10,0.18)'; ctx.fillRect(0, BANNER_H, SCENE_W, 740);
  plate(ctx, x, y, w, h, 'rgba(10,48,60,0.97)');
  ctx.fillStyle = r.color; rr(ctx, x, y, w, 54, 14); ctx.fill();
  ctx.fillRect(x, y + 40, w, 14);
  centre(ctx, sp.rarity >= 4 ? 'LEGEND LANDED!' : 'LANDED!', x + w / 2, y + 38, 30, '#14323e');
  drawFish(ctx, sp, x + w / 2, y + 148, 300, { angle: -0.06 });
  centre(ctx, sp.name, x + w / 2, y + 238, 34);
  centre(ctx, `${'★'.repeat(r.stars)}  ${r.name}`, x + w / 2, y + 266, 19, r.color);
  centre(ctx, `${s.landed.kg.toFixed(1)} kg  ·  worth ${s.landed.value} ◉  ·  counted in the log`, x + w / 2, y + 296, 18, GOLD);
  centre(ctx, 'SPACE to keep fishing · Enter to sell up', x + w / 2, y + 322, 15, '#a8c8c0', 700);
}

// Shop geometry shared with input: three columns, four rows each.
export function shopRects() {
  const rects = [], x0 = 108, y0 = 196, cw = 228, ch = 124, gap = 14;
  for (let i = 0; i < 12; i++) {
    const col = Math.floor(i / 4), row = i % 4;
    rects.push({ i, x: x0 + col * (cw + gap), y: y0 + row * (ch + 12), w: cw, h: ch });
  }
  return rects;
}
const COL_TITLES = ['RODS', 'LURES', 'BAITS (packs of 10)'];

export function drawShop(ctx, s) {
  if (!s.shopOpen) return;
  ctx.fillStyle = 'rgba(4,26,34,0.62)'; ctx.fillRect(0, BANNER_H, SCENE_W, 740);
  plate(ctx, 84, 92, 728, 668, 'rgba(10,48,60,0.98)');
  centre(ctx, 'THE BAZAAR', SCENE_W / 2, 140, 38, GOLD);
  centre(ctx, `You carry ${s.coins} ◉ · click a card or use ↑↓ + Enter · S / Esc to leave`, SCENE_W / 2, 168, 16, '#a8c8c0', 700);
  COL_TITLES.forEach((t, c) => centre(ctx, t, 108 + c * 242 + 114, 190, 16, '#7fe0a8'));
  for (const rect of shopRects()) {
    const row = SHOP_ROWS[rect.i], st = shopRowState(s, row), sel = s.shopSel === rect.i;
    ctx.fillStyle = st === 'equipped' ? 'rgba(255,181,46,0.22)' : 'rgba(16,64,76,0.95)';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
    ctx.strokeStyle = sel ? '#fff' : st === 'equipped' ? GOLD : 'rgba(255,211,77,0.35)';
    ctx.lineWidth = sel ? 3.5 : 2; rr(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.stroke();
    ctx.font = `900 17px ${FONT}`; ctx.fillStyle = CREAM;
    ctx.fillText(row.name, rect.x + 14, rect.y + 27);
    ctx.font = `700 13.5px ${FONT}`; ctx.fillStyle = '#a8c8c0';
    // Description owns two lines (baselines +50/+67); the stat line is
    // anchored at h-36, so wrapped text can never reach it.
    const lines = [];
    let line = '';
    for (const word of row.desc.split(' ')) {
      if (line && ctx.measureText(`${line} ${word}`).width > rect.w - 28) { lines.push(line); line = word; }
      else line = line ? `${line} ${word}` : word;
    }
    if (line) lines.push(line);
    if (lines.length > 2) lines[1] = `${lines.slice(1).join(' ').slice(0, 24)}…`;
    lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, rect.x + 14, rect.y + 50 + i * 17));
    const stat = row.kind === 'rod' ? `reel ×${row.reel} · drag ×${row.forgive}`
      : row.kind === 'lure' ? `strike window ×${row.window} · rare ×${row.rare}`
      : `rare odds ×${row.rare}`;
    ctx.font = `800 13px ${FONT}`; ctx.fillStyle = '#7fe0a8';
    ctx.fillText(stat, rect.x + 14, rect.y + rect.h - 36);
    const tag = st === 'equipped' ? (row.kind === 'bait' ? `IN USE ×${s.baitStock[row.i]}` : 'EQUIPPED')
      : st === 'owned' ? 'OWNED — equip' : `${row.price} ◉`;
    ctx.font = `900 16px ${FONT}`;
    ctx.fillStyle = st === 'buy' && s.coins < row.price ? '#ff8a5c' : GOLD;
    ctx.fillText(tag, rect.x + 14, rect.y + rect.h - 14);
    if (row.kind === 'bait' && st !== 'equipped') {
      ctx.textAlign = 'right'; ctx.fillStyle = '#a8c8c0'; ctx.font = `700 13px ${FONT}`;
      ctx.fillText(`stock ×${s.baitStock[row.i]}`, rect.x + rect.w - 14, rect.y + rect.h - 14);
      ctx.textAlign = 'left';
    }
  }
}

export function drawTitle(ctx, s) {
  if (s.phase !== PHASE.TITLE) return;
  ctx.fillStyle = 'rgba(4,26,34,0.38)'; ctx.fillRect(0, BANNER_H, SCENE_W, 740);
  const x = 168, y = 150, w = 560, h = 430;
  plate(ctx, x, y, w, h, 'rgba(10,48,60,0.96)');
  centre(ctx, 'OASIS ANGLER', x + w / 2, y + 74, 54, GOLD);
  centre(ctx, 'Cast the mirage. Land the legend. Sell at the bazaar.', x + w / 2, y + 108, 18, CREAM, 700);
  const sp = speciesById('sunscale');
  drawFish(ctx, sp, x + w / 2, y + 188, 320, { angle: -0.05 });
  const lines = [
    'Hold SPACE to charge, release to cast.',
    'Nibbles lie — strike only on the plunge.',
    'Reel in the green; ease off when it surges.',
    'Four spots, four times of day, sixteen species,',
    'one Sunscale Carp worth a fortune.',
  ];
  lines.forEach((ln, i) => centre(ctx, ln, x + w / 2, y + 272 + i * 27, 18, i === 4 ? GOLD : CREAM, 700));
  const pulse = 0.75 + Math.sin(s.t * 4) * 0.25;
  ctx.globalAlpha = pulse;
  centre(ctx, 'Press SPACE to fish', x + w / 2, y + h - 24, 24, '#7fe0a8');
  ctx.globalAlpha = 1;
}

export function drawSummary(ctx, s) {
  if (s.phase !== PHASE.SUMMARY || !s.summary) return;
  const m = s.summary;
  ctx.fillStyle = 'rgba(4,26,34,0.55)'; ctx.fillRect(0, BANNER_H, SCENE_W, 740);
  const x = 198, y = 168, w = 500, h = 420;
  plate(ctx, x, y, w, h, 'rgba(10,48,60,0.97)');
  centre(ctx, `DAY ${m.day} AT THE BAZAAR`, x + w / 2, y + 58, 32, GOLD);
  centre(ctx, 'The merchants weigh your creel…', x + w / 2, y + 90, 16, '#a8c8c0', 700);
  const rows = [
    ['Fish sold', `${m.caught}`],
    ['Total weight', `${m.kg.toFixed(1)} kg`],
    ['Coins earned', `+${m.sold} ◉`],
    ['Purse now', `${m.coins} ◉`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 140 + i * 44;
    ctx.font = `700 19px ${FONT}`; ctx.fillStyle = '#a8c8c0';
    ctx.fillText(k, x + 56, ry);
    ctx.font = `900 22px ${FONT}`; ctx.fillStyle = CREAM; ctx.textAlign = 'right';
    ctx.fillText(v, x + w - 56, ry); ctx.textAlign = 'left';
  });
  if (m.best) {
    const sp = speciesById(m.best.id);
    drawFish(ctx, sp, x + w / 2, y + 348, 190);
    centre(ctx, `Last landed: ${sp.name}, ${m.best.kg.toFixed(1)} kg`, x + w / 2, y + 392, 16, GOLD, 800);
  }
  centre(ctx, 'SPACE for a new dawn', x + w / 2, y + h - 18, 19, '#7fe0a8');
}

export function drawSpotCard(ctx, s) {
  if (s.phase !== 'idle' || s.shopOpen) return;
  const sp = spotOf(s);
  plate(ctx, 24, BANNER_H + 64, 252, 64, 'rgba(8,42,54,0.82)');
  ctx.font = `900 19px ${FONT}`; ctx.fillStyle = GOLD;
  ctx.fillText(sp.name, 40, BANNER_H + 92);
  ctx.font = `700 14px ${FONT}`; ctx.fillStyle = CREAM;
  ctx.fillText(`${sp.tag} · ${sp.depth} · ${timeOf(s).name}`, 40, BANNER_H + 114);
}

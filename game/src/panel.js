// Oasis Angler — top banner and the dense stacked side panel:
// catch log, totals, tackle, spot/time chips, quests, badges, controls.
// Deep teal-indigo plates with gold trim; readable at thumbnail size.

import { RARITY, SPOTS, TIMES, QUESTS, BADGES, speciesById } from './data.js';
import { spotOf, timeOf, weatherOf, rodOf, lureOf, baitOf, clockLabel } from './state.js';
import { drawFish } from './fish.js';
import { rr, W, H, BANNER_H, PANEL_X } from './art.js';

export const FONT = '"Noto Sans","DejaVu Sans",sans-serif';
const GOLD = '#ffd34d', CREAM = '#fff6e8', MUTED = '#a8c8c0';

function plate(ctx, x, y, w, h, fill = 'rgba(10,44,54,0.92)') {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,211,77,0.55)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 12); ctx.stroke();
}
function label(ctx, text, x, y, size = 13, color = GOLD, align = 'left') {
  ctx.font = `900 ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = align;
  ctx.fillText(text, x, y); ctx.textAlign = 'left';
}
function pill(ctx, x, y, text, fill, color = '#14323e') {
  ctx.font = `900 17px ${FONT}`;
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = fill; rr(ctx, x, y, w, 32, 16); ctx.fill();
  ctx.fillStyle = color; ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 22); ctx.textAlign = 'left';
  return w;
}

export function drawBanner(ctx, s) {
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#0b3542'); g.addColorStop(0.55, '#0e4a56'); g.addColorStop(1, '#0b3542');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, BANNER_H);
  ctx.fillStyle = GOLD; ctx.fillRect(0, BANNER_H - 4, W, 4);
  // Sun medallion + title.
  ctx.fillStyle = '#ffb52e';
  ctx.beginPath(); ctx.arc(34, 29, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(34 + Math.cos(a) * 23, 29 + Math.sin(a) * 23);
    ctx.lineTo(34 + Math.cos(a) * 29, 29 + Math.sin(a) * 29); ctx.stroke();
  }
  ctx.font = `900 36px ${FONT}`;
  ctx.fillStyle = CREAM;
  ctx.fillText('OASIS ANGLER', 70, 41);
  let x = 356;
  x += pill(ctx, x, 14, `Day ${s.day} · ${clockLabel(s)}`, '#123f4d', CREAM) + 8;
  x += pill(ctx, x, 14, `${spotOf(s).name} · ${timeOf(s).name}`, '#123f4d', CREAM) + 8;
  x += pill(ctx, x, 14, `${s.dayStats.caught} caught · ${s.dayStats.kg.toFixed(1)} kg`, '#57c8ff') + 8;
  pill(ctx, x, 14, `◉ ${s.coins} coins`, GOLD);
}

function stars(ctx, rarity, x, y) {
  ctx.font = `900 14px ${FONT}`;
  ctx.fillStyle = RARITY[rarity].color;
  ctx.fillText('★'.repeat(RARITY[rarity].stars), x, y);
}

export function chipRects() {
  const px = PANEL_X + 30, rects = [];
  for (let i = 0; i < 4; i++) rects.push({ kind: 'spot', i, x: px + (i % 2) * 176, y: 446 + Math.floor(i / 2) * 34, w: 168, h: 30 });
  for (let i = 0; i < 4; i++) rects.push({ kind: 'time', i, x: px + i * 88, y: 518, w: 82, h: 28 });
  return rects;
}

export function drawPanel(ctx, s) {
  const x = PANEL_X, w = W - PANEL_X;
  const g = ctx.createLinearGradient(x, BANNER_H, x, H);
  g.addColorStop(0, '#0d3d4a'); g.addColorStop(1, '#082a36');
  ctx.fillStyle = g; ctx.fillRect(x, BANNER_H, w, H - BANNER_H);
  ctx.fillStyle = GOLD; ctx.fillRect(x, BANNER_H, 4, H - BANNER_H);
  ctx.fillStyle = '#e4572e';
  for (let y = BANNER_H + 22; y < H - 10; y += 34) {
    ctx.beginPath();
    ctx.moveTo(x + 12, y - 8); ctx.lineTo(x + 20, y); ctx.lineTo(x + 12, y + 8); ctx.lineTo(x + 4, y);
    ctx.closePath(); ctx.fill();
  }
  const px = x + 30, pw = w - 44;

  // Catch log (fixed geometry so input chip rects never drift).
  label(ctx, 'CATCH LOG', px, 92, 17);
  label(ctx, `day value ${s.dayStats.value} ◉`, px + pw, 92, 15, '#7fe0a8', 'right');
  if (s.log.length === 0) {
    plate(ctx, px, 102, pw, 196);
    ctx.font = `700 17px ${FONT}`; ctx.fillStyle = MUTED; ctx.textAlign = 'center';
    ctx.fillText('Nothing yet —', px + pw / 2, 188);
    ctx.fillText('the bazaar is waiting', px + pw / 2, 214);
    ctx.textAlign = 'left';
  } else {
    s.log.slice(0, 4).forEach((entry, i) => {
      const y = 102 + i * 52, sp = speciesById(entry.id);
      plate(ctx, px, y, pw, 46, 'rgba(16,64,76,0.95)');
      ctx.fillStyle = RARITY[sp.rarity].color; ctx.fillRect(px, y + 5, 5, 36);
      drawFish(ctx, sp, px + 46, y + 23, 68);
      ctx.font = `900 18px ${FONT}`; ctx.fillStyle = CREAM;
      ctx.fillText(sp.name, px + 90, y + 21);
      stars(ctx, sp.rarity, px + 90, y + 39);
      ctx.font = `700 13px ${FONT}`; ctx.fillStyle = MUTED;
      ctx.fillText(RARITY[sp.rarity].name, px + 90 + RARITY[sp.rarity].stars * 15 + 6, y + 39);
      ctx.font = `900 19px ${FONT}`; ctx.fillStyle = CREAM; ctx.textAlign = 'right';
      ctx.fillText(`${entry.kg.toFixed(1)} kg`, px + pw - 12, y + 21);
      ctx.font = `900 16px ${FONT}`; ctx.fillStyle = GOLD;
      ctx.fillText(`${entry.value} ◉`, px + pw - 12, y + 40);
      ctx.textAlign = 'left';
    });
  }
  // Totals row.
  plate(ctx, px, 314, pw, 38, 'rgba(255,181,46,0.16)');
  ctx.font = `900 16.5px ${FONT}`; ctx.fillStyle = CREAM; ctx.textAlign = 'center';
  const more = s.log.length > 4 ? ` (+${s.log.length - 4} more)` : '';
  ctx.fillText(`${s.dayStats.caught} fish${more} · ${s.dayStats.kg.toFixed(1)} kg · sells ${s.dayStats.value} ◉`, px + pw / 2, 338);
  ctx.textAlign = 'left';

  // Tackle block.
  plate(ctx, px, 360, pw, 70);
  label(ctx, 'TACKLE', px + 12, 380, 13);
  label(ctx, 'S — bazaar shop', px + pw - 12, 380, 13, '#7fe0a8', 'right');
  ctx.font = `800 16px ${FONT}`; ctx.fillStyle = CREAM;
  ctx.fillText(`Rod   ${rodOf(s).name.replace(/ Rod$/, '')}`, px + 12, 402);
  ctx.fillText(`Lure  ${lureOf(s).name.replace(/ Lure$/, '')}`, px + 12, 422);
  ctx.textAlign = 'right';
  ctx.fillText(`${baitOf(s).name} ×${s.baitStock[s.bait]}`, px + pw - 12, 402);
  ctx.font = `700 13px ${FONT}`; ctx.fillStyle = MUTED;
  ctx.fillText(`${weatherOf(s).name} · B bait`, px + pw - 12, 422);
  ctx.textAlign = 'left';

  // Spot + time chips (clickable; chipRects() mirrors this geometry).
  label(ctx, 'SPOT  (1–4)', px, 444, 13);
  label(ctx, 'TIME  (T) — tap a chip', px + 176, 444, 13);
  SPOTS.forEach((sp, i) => {
    const cx = px + (i % 2) * 176, cy = 446 + Math.floor(i / 2) * 34, on = s.spot === i;
    ctx.fillStyle = on ? '#ffb52e' : 'rgba(16,64,76,0.95)';
    rr(ctx, cx, cy, 168, 30, 9); ctx.fill();
    if (!on) { ctx.strokeStyle = 'rgba(255,211,77,0.4)'; ctx.lineWidth = 1.5; rr(ctx, cx, cy, 168, 30, 9); ctx.stroke(); }
    ctx.font = `900 15px ${FONT}`; ctx.fillStyle = on ? '#14323e' : CREAM; ctx.textAlign = 'center';
    ctx.fillText(`${i + 1} ${sp.name}`, cx + 84, cy + 20); ctx.textAlign = 'left';
  });
  TIMES.forEach((tm, i) => {
    const cx = px + i * 88, on = s.time === i;
    ctx.fillStyle = on ? '#12b5a5' : 'rgba(16,64,76,0.95)';
    rr(ctx, cx, 518, 82, 28, 9); ctx.fill();
    if (!on) { ctx.strokeStyle = 'rgba(255,211,77,0.4)'; ctx.lineWidth = 1.5; rr(ctx, cx, 518, 82, 28, 9); ctx.stroke(); }
    ctx.font = `900 15px ${FONT}`; ctx.fillStyle = on ? '#062a30' : CREAM; ctx.textAlign = 'center';
    ctx.fillText(tm.name, cx + 41, 537); ctx.textAlign = 'left';
  });

  // Quests: unfinished first.
  label(ctx, 'QUESTS', px, 566, 13);
  const ordered = [...QUESTS].sort((a, b) => (s.questsDone[a.id] ? 1 : 0) - (s.questsDone[b.id] ? 1 : 0));
  ordered.slice(0, 3).forEach((q, i) => {
    const y = 574 + i * 31, done = !!s.questsDone[q.id];
    const cur = Math.min(q.goal, s.stats[q.metric]);
    ctx.font = `800 15px ${FONT}`; ctx.fillStyle = done ? '#7fe0a8' : CREAM;
    ctx.fillText(`${done ? '✓' : '·'} ${q.name}`, px, y + 13);
    ctx.textAlign = 'right'; ctx.fillStyle = GOLD;
    ctx.fillText(done ? `+${q.reward} ◉ paid` : `${cur}/${q.goal} ${q.unit} · +${q.reward} ◉`, px + pw, y + 13);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, px, y + 18, pw, 8, 4); ctx.fill();
    ctx.fillStyle = done ? '#7fe0a8' : '#ffb52e';
    rr(ctx, px, y + 18, Math.max(8, pw * (cur / q.goal)), 8, 4); ctx.fill();
  });

  // Badges row.
  label(ctx, 'BADGES', px, 684, 13);
  BADGES.forEach((b, i) => {
    const cx = px + i * 58, on = !!s.badgesEarned[b.id];
    ctx.fillStyle = on ? '#ffb52e' : 'rgba(16,64,76,0.95)';
    ctx.beginPath(); ctx.arc(cx + 24, 710, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = on ? GOLD : 'rgba(255,211,77,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx + 24, 710, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.font = `900 18px ${FONT}`; ctx.fillStyle = on ? '#14323e' : '#5f7f78'; ctx.textAlign = 'center';
    ctx.fillText(b.icon, cx + 24, 717);
    ctx.font = `700 9.5px ${FONT}`; ctx.fillStyle = on ? CREAM : MUTED;
    const words = b.name.split(' ');
    ctx.fillText(words[0], cx + 24, 742);
    if (words[1]) ctx.fillText(words.slice(1).join(' '), cx + 24, 752);
    ctx.textAlign = 'left';
  });

  // Controls footer.
  plate(ctx, px, 758, pw, 34, 'rgba(6,32,40,0.95)');
  ctx.font = `700 12.5px ${FONT}`; ctx.fillStyle = MUTED; ctx.textAlign = 'center';
  ctx.fillText('SPACE cast/strike/reel · S shop · Enter sell up · M mute', px + pw / 2, 779);
  ctx.textAlign = 'left';
}

// Oasis Angler — parametric fish. One body plan, sixteen silhouettes:
// shape sets proportions, pattern sets markings, palette does the rest.
// Drawn facing right, centred on (x, y); len is nose-to-tail pixels.

const SHAPES = {
  deep: { h: 0.42, nose: 0.30, tail: 0.30, finY: 0.30 },
  slim: { h: 0.30, nose: 0.36, tail: 0.30, finY: 0.22 },
  long: { h: 0.27, nose: 0.44, tail: 0.30, finY: 0.20 },
  round: { h: 0.52, nose: 0.24, tail: 0.26, finY: 0.36 },
  cat: { h: 0.36, nose: 0.34, tail: 0.30, finY: 0.26 },
  eel: { h: 0.20, nose: 0.30, tail: 0.22, finY: 0.14 },
};

function bodyPath(ctx, L, H, sh) {
  const noseX = L * 0.5, tailX = -L * (0.5 - sh.tail);
  ctx.beginPath();
  ctx.moveTo(noseX, 0);
  ctx.bezierCurveTo(L * sh.nose, -H * 0.62, -L * 0.08, -H * 0.55, tailX, -H * 0.16);
  ctx.lineTo(tailX, H * 0.16);
  ctx.bezierCurveTo(-L * 0.08, H * 0.58, L * sh.nose, H * 0.60, noseX, 0);
  ctx.closePath();
}

export function drawFish(ctx, sp, x, y, len, opts = {}) {
  const { flip = false, angle = 0, bend = 0, shadow = false } = opts;
  const sh = SHAPES[sp.shape] ?? SHAPES.deep;
  const L = len, H = len * sh.h;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  ctx.rotate(bend);

  if (shadow) { ctx.fillStyle = 'rgba(4,40,50,0.35)'; bodyPath(ctx, L, H, sh); ctx.fill(); ctx.restore(); return; }

  // Tail fin (forked), behind the body.
  const tx = -L * (0.5 - sh.tail);
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(tx + L * 0.02, 0);
  ctx.lineTo(-L * 0.5, -H * 0.44);
  ctx.quadraticCurveTo(-L * 0.3, 0, -L * 0.5, H * 0.44);
  ctx.closePath(); ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(L * 0.12, -H * 0.38);
  ctx.quadraticCurveTo(-L * 0.04, -H * (0.38 + sh.finY * 0.72), -L * 0.22, -H * 0.3);
  ctx.quadraticCurveTo(-L * 0.04, -H * 0.35, L * 0.12, -H * 0.38);
  ctx.fill();

  // Body with a lit back fading to a pale belly.
  const grad = ctx.createLinearGradient(0, -H * 0.6, 0, H * 0.6);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.55, sp.body); grad.addColorStop(1, sp.belly);
  bodyPath(ctx, L, H, sh);
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = Math.max(1.5, L * 0.012);
  ctx.strokeStyle = 'rgba(20,30,30,0.45)'; ctx.stroke();

  // Markings, clipped to the body.
  ctx.save(); bodyPath(ctx, L, H, sh); ctx.clip();
  ctx.fillStyle = sp.mark; ctx.strokeStyle = sp.mark;
  if (sp.pattern === 'bands') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) {
      const bx = L * (0.22 - i * 0.15);
      ctx.beginPath();
      ctx.moveTo(bx, -H * 0.6); ctx.quadraticCurveTo(bx - L * 0.05, 0, bx, H * 0.6);
      ctx.lineTo(bx - L * 0.07, H * 0.6); ctx.quadraticCurveTo(bx - L * 0.12, 0, bx - L * 0.07, -H * 0.6);
      ctx.fill();
    }
  } else if (sp.pattern === 'stripe') {
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-L * 0.5, -H * 0.09, L, H * 0.18);
  } else if (sp.pattern === 'spots') {
    ctx.globalAlpha = 0.6;
    const pts = [[0.24, -0.2], [0.05, 0.12], [-0.12, -0.24], [-0.26, 0.05], [0.14, 0.28], [-0.05, -0.05], [0.34, 0.1]];
    for (const [px, py] of pts) {
      ctx.beginPath(); ctx.arc(px * L, py * H, L * 0.045, 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.globalAlpha = 0.4; ctx.lineWidth = Math.max(1.2, L * 0.01);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      ctx.beginPath();
      ctx.arc(L * (0.3 - c * 0.11) + (r % 2) * L * 0.05, H * (-0.2 + r * 0.28), L * 0.07, 1.1 * Math.PI, 1.9 * Math.PI);
      ctx.stroke();
    }
  } else if (sp.pattern === 'saddle') {
    ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.ellipse(L * 0.02, -H * 0.28, L * 0.2, H * 0.34, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-L * 0.3, H * 0.1, L * 0.11, H * 0.26, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(L * 0.36, H * 0.18, L * 0.09, H * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Sheen along the back.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(L * 0.05, -H * 0.34, L * 0.3, H * 0.13, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.18, H * 0.12);
  ctx.quadraticCurveTo(L * 0.04, H * 0.42, -L * 0.05, H * 0.3);
  ctx.quadraticCurveTo(L * 0.06, H * 0.16, L * 0.18, H * 0.12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,30,0.5)';
  ctx.lineWidth = Math.max(1.5, L * 0.012);
  ctx.beginPath(); ctx.arc(L * 0.3, 0, H * 0.42, -1.1, 1.1); ctx.stroke();
  const eyeR = Math.max(2.2, L * 0.035);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.37, -H * 0.14, eyeR * 1.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202a';
  ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.14, eyeR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.39, -H * 0.18, eyeR * 0.38, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,30,0.65)';
  ctx.beginPath(); ctx.arc(L * 0.47, H * 0.05, L * 0.035, 0.4, 2.4); ctx.stroke();

  if (sp.shape === 'cat') { // whiskers
    ctx.strokeStyle = sp.mark; ctx.lineWidth = Math.max(1.4, L * 0.01);
    for (const sgn of [-1, 1]) for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(L * 0.46, H * 0.06 * sgn);
      ctx.quadraticCurveTo(L * 0.62, H * (0.16 + i * 0.14) * sgn, L * 0.7, H * (0.3 + i * 0.2) * sgn);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Mouth point in world space for a fish drawn with the same transform —
// the line must end exactly here, not near it.
export function fishMouth(x, y, len, opts = {}) {
  const { flip = false, angle = 0 } = opts;
  const mx = len * 0.5 * (flip ? -1 : 1);
  const c = Math.cos(angle), s = Math.sin(angle);
  return { x: x + mx * c, y: y + mx * s };
}

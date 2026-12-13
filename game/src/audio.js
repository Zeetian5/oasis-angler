// Oasis Angler — WebAudio synth: lapping water, splashes, reel clicks, chimes.
// Everything is generated; no audio files. Safe to import in Node (no-ops).

let ctx = null, master = null, muted = false, ambientStarted = false;

function ensure() {
  if (typeof window === 'undefined' || muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.5;
}

function noiseBurst(dur, freq, gain, type = 'bandpass') {
  const ac = ensure(); if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = type; filter.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(master); src.start();
}

function tone(freq, dur, gain, type = 'sine', slideTo = null, delay = 0) {
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master); osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function startAmbient() {
  const ac = ensure(); if (!ac || ambientStarted) return;
  ambientStarted = true;
  const len = ac.sampleRate * 3;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { // brownish noise, softened
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 520;
  const g = ac.createGain(); g.gain.value = 0.16;
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.14;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 0.07;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start(); lfo.start();
}

export function sfx(name) {
  if (muted) return;
  switch (name) {
    case 'cast': noiseBurst(0.35, 900, 0.25); tone(520, 0.3, 0.06, 'sine', 980); break;
    case 'splash': noiseBurst(0.4, 700, 0.4); break;
    case 'nibble': tone(880, 0.09, 0.1, 'sine', 660); break;
    case 'bite': tone(1180, 0.16, 0.22, 'triangle', 1560); noiseBurst(0.3, 1100, 0.35); break;
    case 'hook': tone(660, 0.2, 0.2, 'triangle', 990); break;
    case 'reel': noiseBurst(0.05, 2400, 0.08, 'highpass'); break;
    case 'surge': tone(180, 0.5, 0.18, 'sawtooth', 120); noiseBurst(0.5, 500, 0.3); break;
    case 'snap': tone(1400, 0.25, 0.25, 'square', 300); break;
    case 'escape': tone(700, 0.4, 0.14, 'sine', 350); break;
    case 'landed':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 0.16, 'triangle', null, i * 0.1));
      noiseBurst(0.45, 800, 0.3); break;
    case 'coin': tone(1568, 0.12, 0.14, 'square'); tone(2093, 0.2, 0.12, 'square', null, 0.07); break;
    case 'quest': [784, 988, 1175].forEach((f, i) => tone(f, 0.3, 0.15, 'triangle', null, i * 0.09)); break;
    case 'click': tone(740, 0.06, 0.08, 'triangle'); break;
    default: break;
  }
}

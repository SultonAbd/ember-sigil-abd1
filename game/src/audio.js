// Synthesised WebAudio: no audio files, everything is oscillators and filtered
// noise. A slow minor pad under the vault, card whooshes, bell tolls for the Saint.
// M toggles mute; the context only starts after the first user gesture.

let ctx = null;
let master = null;
let muted = false;
let padNodes = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startPad();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export const isMuted = () => muted;

function startPad() {
  // D minor add9, very quiet, slow breathing filter — the vault hums.
  const notes = [73.42, 110, 146.83, 220, 329.63];
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 520; filter.Q.value = 0.6;
  const gain = ctx.createGain(); gain.gain.value = 0.035;
  filter.connect(gain); gain.connect(master);
  const oscs = notes.map((f, i) => {
    const o = ctx.createOscillator();
    o.type = i < 2 ? 'sine' : 'triangle';
    o.frequency.value = f;
    o.detune.value = (i - 2) * 4;
    o.connect(filter); o.start();
    return o;
  });
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 180;
  lfo.connect(lfoGain); lfoGain.connect(filter.frequency); lfo.start();
  padNodes = { oscs, lfo };
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.05);
}

function noise(dur, vol = 0.2, freq = 1200, delay = 0, type = 'bandpass') {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = 0.9;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t);
}

export const sfx = {
  hover: () => tone(880, 0.05, 'sine', 0.03),
  select: () => { tone(660, 0.09, 'triangle', 0.08); noise(0.12, 0.05, 2400); },
  playCard: () => { noise(0.22, 0.16, 1800); tone(520, 0.16, 'triangle', 0.07, 880); },
  hit: () => { noise(0.16, 0.28, 700, 0, 'lowpass'); tone(150, 0.2, 'sine', 0.3, 60); },
  bigHit: () => { noise(0.35, 0.36, 500, 0, 'lowpass'); tone(110, 0.45, 'sine', 0.4, 42); tone(1244, 0.5, 'sine', 0.08); },
  block: () => { tone(340, 0.14, 'square', 0.06, 260); noise(0.1, 0.1, 3000); },
  burn: () => noise(0.4, 0.14, 900),
  heal: () => { tone(523, 0.3, 'sine', 0.1); tone(784, 0.4, 'sine', 0.09, null, 0.1); },
  coin: () => { tone(1568, 0.12, 'sine', 0.1); tone(2093, 0.22, 'sine', 0.09, null, 0.07); },
  hurt: () => { tone(220, 0.25, 'sawtooth', 0.12, 110); noise(0.2, 0.18, 600, 0, 'lowpass'); },
  death: () => { tone(392, 0.7, 'triangle', 0.16, 98); noise(0.7, 0.12, 400, 0, 'lowpass'); },
  bell: () => { tone(587, 1.4, 'sine', 0.16); tone(880, 1.1, 'sine', 0.07); tone(1175, 0.8, 'sine', 0.05); },
  turn: () => tone(440, 0.1, 'triangle', 0.06, 554),
  mapStep: () => { noise(0.14, 0.08, 500, 0, 'lowpass'); tone(330, 0.12, 'triangle', 0.06); },
  reward: () => [523, 659, 784].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, null, i * 0.09)),
  win: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.7, 'triangle', 0.13, null, i * 0.14)),
  lose: () => [330, 262, 196, 131].forEach((f, i) => tone(f, 0.8, 'triangle', 0.13, null, i * 0.2)),
  error: () => tone(180, 0.16, 'square', 0.07, 140),
};

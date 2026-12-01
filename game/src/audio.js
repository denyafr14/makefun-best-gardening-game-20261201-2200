// EMBERLEAF sounds: every effect is synthesised with WebAudio, so the game
// ships no audio files. The context is created on the first user gesture
// (browsers refuse sound before one); every call is safe before that.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** Call from a click or key press; a no-op when sound is off or unavailable. */
export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  } catch {
    ctx = null;
  }
}

function tone(freq, dur, type, gain, when = 0, slideTo = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain, freq, when = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  plant() { tone(520, 0.09, 'sine', 0.12); tone(780, 0.1, 'sine', 0.08, 0.05); },
  water() { noise(0.35, 0.16, 900); tone(300, 0.2, 'sine', 0.05, 0, 180); },
  harvest() { tone(660, 0.1, 'triangle', 0.14); tone(880, 0.14, 'triangle', 0.14, 0.07); tone(1320, 0.16, 'triangle', 0.1, 0.14); },
  coin() { tone(990, 0.08, 'square', 0.06); tone(1480, 0.12, 'square', 0.05, 0.06); },
  buy() { tone(440, 0.08, 'triangle', 0.1); tone(587, 0.1, 'triangle', 0.1, 0.06); },
  weed() { tone(220, 0.08, 'sawtooth', 0.08, 0, 90); },
  pest() { tone(1200, 0.06, 'square', 0.06, 0, 500); tone(900, 0.06, 'square', 0.05, 0.05, 1400); },
  error() { tone(160, 0.14, 'sawtooth', 0.08); },
  refill() { noise(0.3, 0.12, 600); tone(392, 0.12, 'sine', 0.08, 0.1); },
  dayEnd() { tone(523, 0.12, 'triangle', 0.1); tone(659, 0.12, 'triangle', 0.1, 0.1); tone(784, 0.2, 'triangle', 0.1, 0.2); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.12)); },
  lose() { [392, 370, 349, 311].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, i * 0.16)); },
  click() { tone(700, 0.05, 'sine', 0.06); },
};

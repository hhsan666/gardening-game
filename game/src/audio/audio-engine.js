// One AudioContext, made on the first key or click (browsers start sound only after a gesture),
// with a master volume. Every sound is synthesised: nothing is loaded.
export function createAudio() {
  const audio = { ctx: null, master: null, muted: false };
  audio.start = () => {
    if (audio.ctx) { if (audio.ctx.state === 'suspended') audio.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0.5;
    audio.master.connect(audio.ctx.destination);
    audio.noise = makeNoise(audio.ctx);
  };
  audio.toggleMute = () => {
    audio.muted = !audio.muted;
    if (audio.master) audio.master.gain.value = audio.muted ? 0 : 0.5;
  };
  return audio;
}

function makeNoise(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 12345;
  for (let i = 0; i < data.length; i += 1) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[i] = (seed / 0x7fffffff) * 2 - 1;
  }
  return buf;
}

/** A short tone with an attack/decay envelope. */
export function tone(audio, freq, dur, { type = 'sine', gain = 0.2, delay = 0, slide = 0 } = {}) {
  if (!audio.ctx) return;
  const c = audio.ctx;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.linearRampToValueAtTime(freq + slide, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g);
  g.connect(audio.master);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

/** A burst of filtered noise (water, rustle, soil). */
export function hiss(audio, dur, { freq = 2000, q = 0.8, gain = 0.15, delay = 0, type = 'bandpass' } = {}) {
  if (!audio.ctx) return;
  const c = audio.ctx;
  const t0 = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = audio.noise;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f);
  f.connect(g);
  g.connect(audio.master);
  src.start(t0, Math.random() * 0.5);
  src.stop(t0 + dur + 0.05);
}

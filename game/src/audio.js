// audio.js — tiny WebAudio synth: cast whoosh, plop, bite ding, reel clicks,
// catch fanfare, coin chime. No audio files, created on first user gesture.

let ac = null;
let muted = false;

export function ensureAudio() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; }
  }
  if (ac && ac.state === "suspended") ac.resume();
  return ac;
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = "sine", vol = 0.16, slideTo = null, delay = 0) {
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.28, 0.20, 1400); tone(520, 0.22, "sine", 0.05, 980); },
  plop() { tone(300, 0.16, "sine", 0.22, 90); noiseBurst(0.12, 0.14, 700); },
  nibble() { tone(880, 0.07, "triangle", 0.10); },
  bite() { tone(1320, 0.12, "square", 0.10); tone(1760, 0.18, "square", 0.10, null, 0.09); },
  hook() { noiseBurst(0.15, 0.22, 900); tone(220, 0.2, "sawtooth", 0.08, 440); },
  reelTick() { tone(1900, 0.03, "square", 0.045); },
  surge() { tone(160, 0.35, "sawtooth", 0.10, 90); noiseBurst(0.3, 0.12, 500); },
  snap() { noiseBurst(0.08, 0.3, 2600); tone(900, 0.25, "sawtooth", 0.10, 140, 0.03); },
  caught() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", 0.18, null, i * 0.09)); },
  coin() { tone(1568, 0.09, "square", 0.09); tone(2093, 0.16, "square", 0.09, null, 0.07); },
  buy() { tone(784, 0.1, "triangle", 0.14); tone(1175, 0.18, "triangle", 0.14, null, 0.08); },
  denied() { tone(196, 0.18, "square", 0.10); tone(147, 0.22, "square", 0.10, null, 0.12); },
  dayEnd() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.3, "triangle", 0.14, null, i * 0.13)); },
};

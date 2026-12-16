// Synthesizes the whole soundtrack from code (no samples, no downloads, no licences):
//   public/audio/music.wav         — 120 BPM bed that follows src/timing.json section by section
//   public/audio/sfx/*.wav         — impact, whoosh, swish, slice, pop, pop_lo, click, click_hi, shimmer
// Run: node tools/build-audio.mjs   (re-run whenever timing.json changes)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const timing = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "timing.json"), "utf8"));
const SR = 48000;
const BEAT = 60 / timing.bpm;
const STEP = BEAT / 4;

// ── tiny DSP kit ───────────────────────────────────────────
let seed = 1414;
const rnd = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
const buf = (sec) => [new Float32Array(Math.max(1, Math.round(sec * SR))), new Float32Array(Math.max(1, Math.round(sec * SR)))];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

function biquad(x, type, fc, q = 0.707) {
  const w = (2 * Math.PI * Math.min(fc, SR * 0.45)) / SR;
  const cs = Math.cos(w);
  const al = Math.sin(w) / (2 * q);
  let b0, b1, b2;
  if (type === "lp") [b0, b1, b2] = [(1 - cs) / 2, 1 - cs, (1 - cs) / 2];
  else if (type === "hp") [b0, b1, b2] = [(1 + cs) / 2, -(1 + cs), (1 + cs) / 2];
  else [b0, b1, b2] = [al, 0, -al]; // band-pass
  const a0 = 1 + al;
  const a1 = -2 * cs;
  const a2 = 1 - al;
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
const filt = (st, type, fc, q) => [biquad(st[0], type, fc, q), biquad(st[1], type, fc, q)];
/** band-pass sweep: fc follows fcAt(t 0..1), processed in short blocks */
function sweep(x, fcAt, q = 1.2, type = "bp") {
  const out = new Float32Array(x.length);
  const B = 512;
  for (let s = 0; s < x.length; s += B) {
    const seg = x.subarray(Math.max(0, s - 256), Math.min(x.length, s + B));
    const y = biquad(seg, type, fcAt(s / x.length), q);
    const off = s - Math.max(0, s - 256);
    for (let i = 0; i < Math.min(B, x.length - s); i++) out[s + i] = y[off + i];
  }
  return out;
}
const noise = (n) => Float32Array.from({ length: n }, gauss);
const mono2 = (m, pan = 0) => [m.map((v) => v * Math.sqrt(0.5 * (1 - pan)) * 1.414), m.map((v) => v * Math.sqrt(0.5 * (1 + pan)) * 1.414)];
function add(mix, t, clip, g = 1) {
  const i0 = Math.round(t * SR);
  for (let c = 0; c < 2; c++) {
    const dst = mix[c];
    const src = clip[c];
    for (let i = 0; i < src.length; i++) {
      const j = i0 + i;
      if (j >= 0 && j < dst.length) dst[j] += src[i] * g;
    }
  }
}

// ── instruments ────────────────────────────────────────────
function kick(dur = 0.38, punch = 1) {
  const n = Math.round(dur * SR);
  const m = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (44 + 140 * Math.exp(-t * 34))) / SR;
    const body = Math.sin(ph) * Math.exp(-t * 8.5);
    const click = Math.sin(2 * Math.PI * 1200 * t) * Math.exp(-t * 260) * 0.3 * punch;
    m[i] = Math.tanh((body + click) * 1.6) * 0.85;
  }
  return [m, m.slice()];
}
function boom(dur = 1.4) {
  const n = Math.round(dur * SR);
  const nz = biquad(noise(n), "lp", 900);
  const m = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (34 + 70 * Math.exp(-t * 9))) / SR;
    m[i] = Math.tanh((Math.sin(ph) * Math.exp(-t * 2.6) + nz[i] * Math.exp(-t * 7) * 0.5) * 1.8) * 0.8;
  }
  return [m, m.slice()];
}
function burst(dur = 0.25, fc = 3000) {
  const n = Math.round(dur * SR);
  const st = filt([noise(n), noise(n)], "hp", fc);
  for (const ch of st) for (let i = 0; i < n; i++) ch[i] *= Math.exp((-i / SR) * 18) * 0.5;
  return st;
}
function hat(dur = 0.05, bright = 1) {
  const n = Math.round(dur * SR);
  const st = filt([noise(n), noise(n)], "hp", 7500 * bright);
  for (const ch of st) for (let i = 0; i < n; i++) { const t = i / SR; ch[i] *= Math.exp(-t * 70) * Math.min(1, t / 0.001) * 0.35; }
  return st;
}
function clap() {
  const n = Math.round(0.2 * SR);
  const st = filt(filt([noise(n), noise(n)], "hp", 1200), "lp", 6500);
  for (const ch of st)
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      let e = Math.exp(-t * 18) * 0.4;
      for (const o of [0, 0.009, 0.018]) if (t >= o) e += Math.exp(-(t - o) * 60);
      ch[i] *= e * 0.45;
    }
  return st;
}
function bass(m, dur, cut = 700) {
  const n = Math.round(dur * SR);
  const f = hz(m);
  let x = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const saw = 2 * ((f * t) % 1) - 1;
    x[i] = Math.tanh((saw * 0.5 + Math.sin(2 * Math.PI * f * t) * 0.8) * 1.6);
  }
  x = biquad(x, "lp", cut);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] *= Math.min(1, t / 0.006) * Math.min(1, (dur - t) / 0.02) * 0.6; }
  return [x, x.slice()];
}
function pluck(m, dur = 0.5, pan = 0, bright = 1) {
  const n = Math.round(dur * SR);
  const f = hz(m);
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    x[i] =
      (Math.sin(2 * Math.PI * f * t) +
        0.35 * bright * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 12) +
        0.12 * bright * Math.sin(6 * Math.PI * f * t) * Math.exp(-t * 22)) *
      Math.exp(-t * 6) * Math.min(1, t / 0.003) * 0.5;
  }
  return mono2(x, pan);
}
function pad(notes, dur, cut = 1600) {
  const n = Math.round(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  notes.forEach((m, k) => {
    const f = hz(m);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      L[i] += (2 * ((f * 0.997 * t + k * 0.13) % 1) - 1) * 0.18;
      R[i] += (2 * ((f * 1.003 * t + k * 0.29) % 1) - 1) * 0.18;
    }
  });
  const st = filt([L, R], "lp", cut);
  for (const ch of st) for (let i = 0; i < n; i++) { const t = i / SR; ch[i] *= Math.min(1, t / 0.08) * Math.max(0, Math.min(1, (dur - t) / 1.6)); }
  return st;
}
function riser(dur, f0 = 300, f1 = 6000) {
  const n = Math.round(dur * SR);
  const st = [sweep(noise(n), (u) => f0 * (f1 / f0) ** u, 0.9), sweep(noise(n), (u) => f0 * (f1 / f0) ** u, 0.9)];
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    ph += (2 * Math.PI * 220 * (1 + 3 * u * u)) / SR;
    const e = u ** 2.2;
    st[0][i] = (st[0][i] * 0.55 + Math.sin(ph) * 0.25) * e;
    st[1][i] = (st[1][i] * 0.55 + Math.sin(ph) * 0.25) * e;
  }
  return st;
}

// ── sfx kit ────────────────────────────────────────────────
function whoosh(dur = 0.6, f0 = 250, f1 = 4500) {
  const n = Math.round(dur * SR);
  const st = [sweep(noise(n), (u) => f0 * (f1 / f0) ** Math.sin(u * Math.PI), 1.4), sweep(noise(n), (u) => f0 * (f1 / f0) ** Math.sin(u * Math.PI), 1.4)];
  for (let c = 0; c < 2; c++)
    for (let i = 0; i < n; i++) {
      const u = i / n;
      st[c][i] *= Math.sin(Math.PI * u) ** 1.5 * (c === 0 ? 1 - u * 0.5 : 0.5 + u * 0.5) * 1.4;
    }
  return st;
}
function tone(f0, f1, dur, decay, gain = 0.8) {
  const n = Math.round(dur * SR);
  const m = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (f1 + (f0 - f1) * Math.exp(-t * 40))) / SR;
    m[i] = Math.sin(ph) * Math.exp(-t * decay) * Math.min(1, t / 0.001) * gain;
  }
  return [m, m.slice()];
}
function sumClips(...clips) {
  const n = Math.max(...clips.map((c) => c[0].length));
  const out = [new Float32Array(n), new Float32Array(n)];
  for (const c of clips) add(out, 0, c, 1);
  return out;
}
function shimmer(dur = 1.4) {
  const n = Math.round(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  [2093, 2637, 3136, 3951, 5274].forEach((f, k) => {
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const e = Math.exp(-t * (2.2 + k * 0.4)) * Math.min(1, t / (0.01 + k * 0.03)) * (0.6 + 0.4 * Math.sin(2 * Math.PI * (6 + k) * t));
      const v = Math.sin(2 * Math.PI * f * t) * e * 0.12;
      if (k % 2) L[i] += v; else R[i] += v;
      (k % 2 ? R : L)[i] += v * 0.4;
    }
  });
  return [L, R];
}

const SFX = {
  impact: () => sumClips(kick(0.4, 1.4), boom(0.9), burst(0.3, 1800)),
  whoosh: () => whoosh(0.6),
  swish: () => whoosh(0.32, 900, 7000),
  slice: () => sumClips(whoosh(0.18, 2500, 11000), tone(3200, 2800, 0.25, 22, 0.25)),
  pop: () => tone(900, 380, 0.12, 30, 0.7),
  pop_lo: () => tone(520, 170, 0.16, 24, 0.85),
  click: () => sumClips(tone(2200, 2000, 0.03, 160, 0.35), hat(0.02, 0.5)),
  click_hi: () => sumClips(tone(3400, 3000, 0.05, 110, 0.5), hat(0.03, 0.7)),
  shimmer: () => shimmer(1.4),
};

// ── wav writer ─────────────────────────────────────────────
function writeWav(file, st, peak = 0.9) {
  const n = st[0].length;
  let mx = 1e-9;
  for (const ch of st) for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(ch[i]));
  const g = peak / mx;
  const data = Buffer.alloc(44 + n * 4);
  data.write("RIFF", 0); data.writeUInt32LE(36 + n * 4, 4); data.write("WAVE", 8); data.write("fmt ", 12);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22); data.writeUInt32LE(SR, 24);
  data.writeUInt32LE(SR * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34); data.write("data", 36); data.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++)
    for (let c = 0; c < 2; c++) data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(st[c][i] * g * 32767))), 44 + i * 4 + c * 2);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}

// ── music, following the scene map ─────────────────────────
const order = ["hook", "problem", "prompt", "results", "product", "end"];
const sec = {};
let acc = 0;
for (const k of order) { sec[k] = { at: acc * BEAT, len: timing.beats[k] * BEAT }; acc += timing.beats[k]; }
const DUR = acc * BEAT;
const drums = buf(DUR), low = buf(DUR), music = buf(DUR), fx = buf(DUR);
const ROOTN = 33;
const AM = [57, 60, 64, 67, 71];
const FM = [53, 57, 60, 64, 67];

// hook: a hit on every beat
{
  const { at, len } = sec.hook;
  const n = Math.round(len / BEAT);
  for (let i = 0; i < n; i++) {
    const t = at + i * BEAT;
    add(drums, t, kick(0.38, 1.3), 1);
    add(low, t, boom(0.5), 0.55);
    add(fx, t, burst(0.22, 2500), 0.55);
    add(music, t, pluck(AM[[0, 2, 1, 4][i % 4]] + 12, 0.45, i % 2 ? 0.3 : -0.3), 0.35);
  }
  add(fx, at + len - BEAT / 2, riser(BEAT / 2, 800, 8000), 0.4);
}
// problem: stutter
{
  const { at, len } = sec.problem;
  for (let s = 0; s < Math.round(len / STEP); s++) {
    const t = at + s * STEP;
    add(drums, t, hat(0.04, 1.1), s % 2 ? 0.3 : 0.5);
    if (s % 4 === 0) add(drums, t, kick(), 0.85);
    if (s % 2 === 0) add(low, t, bass(ROOTN + (s % 8 === 4 ? 12 : 0), STEP * 1.6, 900), 0.7);
  }
  add(drums, at + len / 2, clap(), 0.9);
  add(low, at + len / 2, boom(0.7), 0.6);
}
// prompt: tension → riser → "done" stab
{
  const { at, len } = sec.prompt;
  const stab = at + len * 0.68 + 28 / timing.fps;
  for (let s = 0; s < Math.round((stab - at) / STEP); s++) {
    const t = at + s * STEP;
    if (s % 2) add(drums, t, hat(0.03, 1.3), 0.22);
    if (s % 4 === 0) add(low, t, bass(ROOTN, STEP * 3, 260 + s * 18), 0.55);
    if (s % 8 === 0) add(music, t, pluck(FM[Math.floor(s / 8) % 5] + 12, 0.6, 0.25, 0.6), 0.25);
  }
  add(fx, stab - 1.1, riser(1.1), 0.75);
  add(drums, stab, kick(0.38, 1.4), 1);
  add(fx, stab, burst(0.3, 1800), 0.6);
  AM.forEach((m, k) => add(music, stab + k * 0.01, pluck(m + 12, 0.45, (k - 2) * 0.2), 0.3));
}
// results: full groove, stop the last half-beat, reverse swell into the product
{
  const { at, len } = sec.results;
  const steps = Math.round((len - BEAT / 2) / STEP);
  for (let s = 0; s < steps; s++) {
    const t = at + s * STEP;
    const b = s % 16;
    if (s % 4 === 0) add(drums, t, kick(), 0.95);
    if (b === 4 || b === 12) add(drums, t, clap(), 0.7);
    add(drums, t + (s % 2 ? 0.008 : 0), hat(s % 4 === 2 ? 0.05 : 0.035), s % 4 === 2 ? 0.42 : 0.2);
    if ([0, 3, 6, 8, 10, 14].includes(b)) add(low, t, bass(ROOTN + ([6, 14].includes(b) ? 12 : 0) + (s >= 16 ? -4 : 0), STEP * 1.5, 1100), 0.65);
    if ([0, 3, 6, 10, 12].includes(b)) add(music, t, pluck((s < 16 ? AM : FM)[[0, 2, 4, 3, 1][Math.floor(s / 2) % 5]] + 12, 0.4, s % 2 ? 0.35 : -0.35), 0.3);
  }
  add(music, at, pad(AM.slice(0, 4), len * 0.6, 1400), 0.55);
  add(music, at + len * 0.6, pad(FM.slice(0, 4), len * 0.35, 1400), 0.55);
  add(fx, at + len - BEAT, riser(BEAT, 200, 9000), 0.5);
}
// product: heavy hits every half beat, big ones on the two cards
{
  const { at, len } = sec.product;
  const n = Math.round(len / (BEAT / 2));
  for (let i = 0; i < n; i++) {
    const t = at + i * (BEAT / 2);
    const big = i === 0 || i === Math.floor(n / 2);
    add(drums, t, kick(0.38, big ? 1.3 : 1), big ? 1 : 0.8);
    if (big) { add(low, t, boom(0.7), 0.7); add(fx, t, burst(0.3, 2000), 0.6); }
    add(low, t, bass(ROOTN + [0, 0, 12, 0, 7, 12][i % 6], 0.22, 1400), 0.6);
  }
  for (let s = 0; s < Math.round(len / STEP); s++) add(drums, at + s * STEP, hat(0.03, 1.2), 0.3);
  add(fx, at + len - 0.4, riser(0.4, 600, 9000), 0.5);
}
// end: impact + warm resolve
{
  const { at, len } = sec.end;
  add(drums, at, kick(0.4, 1.5), 1);
  add(low, at, boom(2.4), 0.85);
  add(fx, at, burst(0.5, 1500), 0.55);
  add(music, at, pad([45, 57, 60, 64, 67, 71], len, 1800), 0.7);
  [57, 60, 64, 67, 71, 76].forEach((m, k) => add(music, at + 0.02 + k * 0.035, pluck(m + 12, 1.6, (k - 2.5) * 0.18, 0.9), 0.3));
  const steps = Math.round((len - 0.4) / STEP);
  for (let s = 0; s < steps; s += 2) add(drums, at + BEAT / 2 + s * STEP, hat(0.04), 0.18 * (1 - s / steps));
  add(drums, at + 0.62, clap(), 0.5);
}

// ping-pong delay + gentle low-pass on the melodic bus
{
  const d = Math.round(BEAT * 0.75 * SR);
  const [L, R] = music;
  for (let i = L.length - 1; i >= d; i--) { L[i] += R[i - d] * 0.28; R[i] += L[i - d] * 0.28; }
  music[0] = biquad(L, "lp", 6500);
  music[1] = biquad(R, "lp", 6500);
}
const mix = buf(DUR);
for (let c = 0; c < 2; c++)
  for (let i = 0; i < mix[c].length; i++) {
    const t = i / SR;
    const v = drums[c][i] * 0.75 + low[c][i] * 0.8 + music[c][i] * 0.9 + fx[c][i] * 0.6;
    mix[c][i] = (Math.tanh(v * 1.3) / Math.tanh(1.3)) * Math.max(0, Math.min(1, (DUR - 0.05 - t) / 0.5));
  }
writeWav(path.join(ROOT, "public", "audio", "music.wav"), mix, 0.9);
for (const [name, fn] of Object.entries(SFX)) writeWav(path.join(ROOT, "public", "audio", "sfx", `${name}.wav`), fn(), 0.95);
console.log(`audio ready: music ${DUR.toFixed(2)}s @ ${timing.bpm} BPM + ${Object.keys(SFX).length} sfx`);

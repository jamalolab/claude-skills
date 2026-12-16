// Master audio mix: places VO segments and SFX on their frames, adds music, ducks it under the VO.
//
//   node scripts/mix.mjs --vo vo/take.mp3 --music music/track.mp3
//   node scripts/mix.mjs --vo vo/take.mp3 --placeholder-beat     (rough beat for drafts only)
//
// SFX come from public/sfx/<name>.wav. Output: public/mix.wav. Set brand.assets.audio to "mix.wav".
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { die, ffmpeg, parseArgs, readTimeline, ROOT } from "./lib.mjs";

const SR = 48000;
const LEVELS = { vo: 1.0, sfx: 0.55, music: 0.42, duck: 0.55 };

const args = parseArgs();
const T = readTimeline();
const fr = (f) => f / T.fps;
const totalSamples = Math.floor(fr(T.total) * SR);
const N = totalSamples + SR;

/** Decodes any audio file to mono-summed stereo pairs in two Float32Arrays. */
function load(path) {
  const raw = ffmpeg(["-i", path, "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"]);
  const all = new Float32Array(raw.buffer, raw.byteOffset, Math.floor(raw.length / 4));
  const L = new Float32Array(all.length / 2);
  const R = new Float32Array(all.length / 2);
  for (let i = 0; i < L.length; i++) { L[i] = all[2 * i]; R[i] = all[2 * i + 1]; }
  return [L, R];
}
const track = () => [new Float32Array(N), new Float32Array(N)];
const peak = ([L, R]) => { let m = 0; for (let i = 0; i < L.length; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i])); return m; };
const scale = (x, g) => { for (const c of x) for (let i = 0; i < c.length; i++) c[i] *= g; };
const normalize = (x, to = 1) => { const p = peak(x); if (p > 0) scale(x, to / p); };

function put(buf, x, t, g = 1) {
  const at = Math.floor(t * SR);
  const skip = Math.max(0, -at);
  const n = Math.min(x[0].length - skip, buf[0].length - Math.max(at, 0));
  for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) buf[c][Math.max(at, 0) + i] += x[c][skip + i] * g;
}

function fade(x, inSamples, outSamples) {
  for (const c of x) {
    for (let i = 0; i < Math.min(inSamples, c.length); i++) c[i] *= i / inSamples;
    for (let i = 0; i < Math.min(outSamples, c.length); i++) c[c.length - 1 - i] *= i / outSamples;
  }
}

/* ---------- voice ---------- */
const vo = track();
if (args.vo) {
  const path = join(ROOT, args.vo);
  if (!existsSync(path)) die(`VO file not found: ${args.vo}`);
  const src = load(path);
  for (const [seg, frame] of T.vo) {
    const [a, b] = T.voSeg[seg];
    const start = Math.floor(Math.max(a - 0.03, 0) * SR);
    const end = Math.min(Math.floor((b + 0.12) * SR), src[0].length);
    const piece = [src[0].slice(start, end), src[1].slice(start, end)];
    fade(piece, Math.floor(0.01 * SR), Math.floor(0.04 * SR));
    put(vo, piece, fr(frame));
  }
  normalize(vo, 0.95);
} else {
  console.warn("No --vo given: mixing without voice.");
}

/* ---------- sound effects ---------- */
const sfx = track();
const cache = new Map();
const missing = new Set();
for (const [frame, name, gain] of T.sfx) {
  const p = join(ROOT, "public", "sfx", `${name}.wav`);
  if (!existsSync(p)) { missing.add(name); continue; }
  if (!cache.has(name)) { const x = load(p); normalize(x); cache.set(name, x); }
  put(sfx, cache.get(name), fr(frame), gain);
}
if (missing.size) console.warn(`Missing SFX (skipped): ${[...missing].join(", ")}. Expected in public/sfx/<name>.wav`);

/* ---------- music ---------- */
let music = track();
if (args.music) {
  const path = join(ROOT, args.music);
  if (!existsSync(path)) die(`Music file not found: ${args.music}`);
  const m = load(path);
  normalize(m);
  put(music, m, fr(T.beat.start));
  const stop = Math.floor(fr(T.beat.stop) * SR);
  const fadeLen = Math.floor(0.6 * SR);
  for (const c of music) {
    for (let i = 0; i < N; i++) if (i >= stop) c[i] = 0; else if (i > stop - fadeLen) c[i] *= (stop - i) / fadeLen;
    for (let i = Math.floor(fr(T.beat.breakAt[0]) * SR); i < Math.floor(fr(T.beat.breakAt[1]) * SR); i++) c[i] = 0;
  }
} else if (args["placeholder-beat"]) {
  music = placeholderBeat();
  console.warn("Using the synthesized placeholder beat. Replace it with a licensed track before delivery.");
} else {
  console.warn("No --music given: mixing without music.");
}

/* Placeholder trap beat on 16th notes. Good enough to judge timing, not to publish. */
function placeholderBeat() {
  const out = new Float32Array(N);
  const spb = 60 / T.beat.bpm;
  const t0 = fr(T.beat.start);
  const tEnd = fr(T.beat.stop);
  const [br0, br1] = T.beat.breakAt.map(fr);
  const env = (t, a, d) => Math.min(t / a, 1) * Math.exp(-t / d);
  let seed = 3;
  const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 2147483648 - 1; };
  const add = (t, x, g = 1) => { const j = Math.floor(t * SR); for (let i = 0; i < x.length && j + i < N; i++) out[j + i] += x[i] * g; };
  const synth = (dur, fn) => { const n = Math.floor(dur * SR); const x = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; x[i] = fn(t, (f) => (ph += (2 * Math.PI * f) / SR)); } return x; };
  const kick = synth(0.45, (t, adv) => { const p = adv(45 + 110 * Math.exp(-t / 0.04)); return Math.sin(p) * env(t, 0.002, 0.18) + Math.tanh(3 * Math.sin(p)) * env(t, 0.001, 0.03) * 0.3; });
  const bass = (f, dur) => synth(dur, (t, adv) => Math.tanh(1.8 * Math.sin(adv(f * (1 + 0.6 * Math.exp(-t / 0.03))))) * env(t, 0.003, dur * 0.6) * 0.55);
  const noise = (dur, a, d, g) => { let prev = 0; return synth(dur, (t) => { const w = rand(); const hp = w - prev; prev = w; return hp * env(t, a, d) * g; }); };
  const clap = noise(0.25, 0.0005, 0.09, 0.4);
  const snare = noise(0.22, 0.001, 0.06, 0.3);
  const hat = noise(0.08, 0.0005, 0.025, 0.14);
  const notes = [43.65, 43.65, 51.91, 38.89];
  const step = spb / 4;
  for (let i = 0, t = t0; t < tEnd; i++, t += step) {
    if (t >= br0 && t < br1) continue;
    const bar = Math.floor(i / 16);
    const s = i % 16;
    if (s === 0 || s === 10 || (s === 7 && bar % 2)) { add(t, kick); add(t, bass(notes[bar % 4], spb * 1.6)); }
    if (s === 4 || s === 12) { add(t, clap); add(t, snare); }
    const roll = bar % 2 === 1 && s >= 12;
    if (roll) for (let r = 0; r < 3; r++) add(t + (r * step) / 3, hat, 0.8);
    else if (s % 2 === 0) add(t, hat);
  }
  // low swell under the intro, before the drop
  for (let i = 0; i < Math.floor(t0 * SR); i++) { const t = i / SR; out[i] += Math.sin(2 * Math.PI * 87.3 * t) * 0.12 * (t / t0) ** 2; }
  for (let i = 0; i < N; i++) out[i] = Math.tanh(out[i] * 1.2);
  const stop = Math.floor(tEnd * SR);
  const fadeLen = Math.floor(0.6 * SR);
  for (let i = stop - fadeLen; i < stop && i < N; i++) out[i] *= (stop - i) / fadeLen;
  return [out, out.slice()];
}

/* ---------- sidechain the music under the voice, then sum ---------- */
const win = Math.floor(0.08 * SR);
const master = new Float32Array(totalSamples * 2);
let acc = 0;
const absAt = (i) => (i >= 0 && i < N ? Math.abs(vo[0][i]) : 0);
for (let i = 0; i < totalSamples; i++) {
  acc += absAt(i + win / 2) - absAt(i - win / 2);
  const duck = 1 - LEVELS.duck * Math.min(Math.max(acc / win / 0.05, 0), 1);
  for (let c = 0; c < 2; c++) master[2 * i + c] = vo[c][i] * LEVELS.vo + sfx[c][i] * LEVELS.sfx + music[c][i] * LEVELS.music * duck;
}
let p = 0;
for (let i = 0; i < master.length; i++) p = Math.max(p, Math.abs(master[i]));
if (p === 0) die("The mix is silent. Provide --vo, --music, --placeholder-beat or files in public/sfx.");
for (let i = 0; i < master.length; i++) master[i] *= 0.95 / p;

mkdirSync(join(ROOT, "public"), { recursive: true });
ffmpeg(["-y", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "-", join(ROOT, "public", "mix.wav")], Buffer.from(master.buffer));
console.log(`Wrote public/mix.wav (${(totalSamples / SR).toFixed(2)}s). Set brand.assets.audio to "mix.wav", render, then run loudnorm on the mp4.`);

// Original synthesised music bed (royalty-free, generated on your machine).
// node tools/music.mjs [timing/music.json]  ->  public/audio/bed.wav
// music.json: { "duration": 60, "bpm": 100, "sections": [[0, 8, 2], [8, 40, 3], [40, 60, 1]] }
// energy per section: 1 = pad only, 2 = pulse, 2.5 = pulse + hats, 3 = full beat
import fs from "fs";
const cfgPath = process.argv[2] || "timing/music.json";
const cfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, "utf8")) : {};
const SR = 44100, DUR = cfg.duration ?? 60, N = Math.floor(SR * DUR);
const L = new Float32Array(N), R = new Float32Array(N);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const BPM = cfg.bpm ?? 100, BEAT = 60 / BPM;

// section energy: 0 none, 1 drone, 2 pulse, 3 full
const sections = cfg.sections ?? [[0, 2, 1], [2, DUR * 0.3, 2], [DUR * 0.3, DUR * 0.9, 3], [DUR * 0.9, DUR, 1]];
const energyAt = (t) => { for (const [a, b, e] of sections) if (t >= a && t < b) return e; return 0; };

function add(buf, start, arr, gain = 1) { const s = Math.floor(start * SR); for (let i = 0; i < arr.length && s + i < N; i++) if (s + i >= 0) buf[s + i] += arr[i] * gain; }
function kick() { const d = Math.floor(0.42 * SR), o = new Float32Array(d); let ph = 0; for (let i = 0; i < d; i++) { const t = i / SR; const f = 45 + 110 * Math.exp(-t * 28); ph += 2 * Math.PI * f / SR; o[i] = Math.sin(ph) * Math.exp(-t * 7.5) * 0.95 + (i < 200 ? rnd() * 0.25 * (1 - i / 200) : 0); } return o; }
function hat(len = 0.045) { const d = Math.floor(len * SR), o = new Float32Array(d); let p = 0; for (let i = 0; i < d; i++) { const n = rnd(); const hp = n - p; p = n; o[i] = hp * Math.exp(-i / d * 5) * 0.35; } return o; }
function clap() { const d = Math.floor(0.18 * SR), o = new Float32Array(d); let y = 0; for (let i = 0; i < d; i++) { const t = i / SR; y += 0.35 * (rnd() - y); const env = (t < 0.01 ? 1 : 0) + (t > 0.012 && t < 0.02 ? 0.8 : 0) + Math.exp(-t * 22); o[i] = (rnd() - y) * env * 0.25; } return o; }
function bass(f, len) { const d = Math.floor(len * SR), o = new Float32Array(d); let ph = 0, y = 0; for (let i = 0; i < d; i++) { const t = i / SR; ph += f / SR; const saw = 2 * (ph % 1) - 1; y += 0.06 * (saw - y); o[i] = (y * 1.6 + Math.sin(2 * Math.PI * f * t) * 0.6) * Math.min(1, t * 80) * Math.exp(-t * 3) * 0.55; } return o; }

const K = kick(), H = hat(), OH = hat(0.16), CL = clap();
const roots = [55, 55, 43.65, 49]; // A A F G (Hz)
for (let b = 0; b * BEAT < DUR; b++) {
  const t = b * BEAT; const e = energyAt(t); const bar = Math.floor(b / 4); const root = roots[bar % 4];
  if (e >= 2 && (e >= 3 || b % 2 === 0)) { add(L, t, K, 0.8); add(R, t, K, 0.8); }
  if (e >= 2.5) { add(L, t + BEAT / 2, H, 0.6); add(R, t + BEAT / 2, H, 0.45); }
  if (e >= 3) { add(L, t + BEAT / 4, H, 0.25); add(R, t + BEAT * 3 / 4, H, 0.3); if (b % 2 === 1) { add(L, t, CL, 0.7); add(R, t, CL, 0.7); } }
  if (e >= 2) { const bs = bass(root, BEAT * 0.45); add(L, t + BEAT / 2, bs, 0.5); add(R, t + BEAT / 2, bs, 0.5); }
  if (e >= 3 && b % 8 === 7) { add(L, t + BEAT / 2, OH, 0.5); add(R, t + BEAT / 2, OH, 0.5); }
}
// drone pad throughout
for (let i = 0; i < N; i++) {
  const t = i / SR; const e = energyAt(t);
  const bar = Math.floor(t / (BEAT * 4)); const root = roots[bar % 4] * 2;
  const trem = 0.6 + 0.4 * Math.sin(2 * Math.PI * 0.25 * t);
  const g = (e >= 1 ? 0.05 : 0) * trem * Math.min(1, t / 0.8) * Math.min(1, (DUR - t) / 2);
  const v = Math.sin(2 * Math.PI * root * t) + 0.5 * Math.sin(2 * Math.PI * root * 1.5 * t + 0.3) + 0.3 * Math.sin(2 * Math.PI * root * 2.01 * t);
  L[i] += v * g; R[i] += (Math.sin(2 * Math.PI * root * 1.003 * t) + 0.5 * Math.sin(2 * Math.PI * root * 1.5 * 1.002 * t)) * g;
}
// normalise
let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
const out = Buffer.alloc(44 + N * 4);
out.write("RIFF", 0); out.writeUInt32LE(36 + N * 4, 4); out.write("WAVEfmt ", 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22);
out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write("data", 36); out.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { out.writeInt16LE(Math.round((L[i] / pk) * 0.89 * 32767), 44 + i * 4); out.writeInt16LE(Math.round((R[i] / pk) * 0.89 * 32767), 46 + i * 4); }
fs.mkdirSync("public/audio", { recursive: true });
fs.writeFileSync("public/audio/bed.wav", out);
console.log("bed ok");

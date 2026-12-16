// Catches timing mistakes before a long render. Exits with code 1 if any error is found.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { readTimeline, ROOT } from "./lib.mjs";

const T = readTimeline();
const ORDER = ["intro", "title", "deal1", "deal2", "deal3", "collage", "rider", "door", "end"];
const VALID = ["none", "slash", "shatter", "whip", "flashzoom", "speedlines", "maskwipe", "bands"];
const errors = [];
const warnings = [];

for (const k of ORDER) {
  const s = T.scenes[k];
  if (!s) { errors.push(`Scene "${k}" is missing.`); continue; }
  if (s[1] <= s[0]) errors.push(`Scene "${k}" ends before it starts.`);
}
for (let i = 0; i < ORDER.length - 1; i++) {
  const a = ORDER[i];
  const b = ORDER[i + 1];
  if (!T.scenes[a] || !T.scenes[b]) continue;
  const overlap = T.scenes[a][1] - T.scenes[b][0];
  const t = T.transitions[a] ?? "none";
  if (!VALID.includes(t)) errors.push(`Transition "${t}" on "${a}" is not one of: ${VALID.join(", ")}.`);
  if (overlap <= 0) errors.push(`"${a}" and "${b}" do not overlap: a black gap will show at frame ${T.scenes[a][1]}.`);
  if (["slash", "shatter", "whip"].includes(t) && overlap < 6) warnings.push(`"${a}" uses ${t} with only ${overlap} frames of overlap.`);
}
if (T.scenes.end && T.scenes.end[1] !== T.total) errors.push(`"end" stops at ${T.scenes.end[1]} but total is ${T.total}.`);
if (T.scenes.intro && T.scenes.intro[1] / T.fps > 3.5) warnings.push(`Intro runs ${(T.scenes.intro[1] / T.fps).toFixed(1)}s. Keep it near 3s.`);

const inside = (label, frame, scene) => {
  const s = T.scenes[scene];
  if (s && (frame < s[0] || frame >= s[1])) errors.push(`${label} (frame ${frame}) is outside "${scene}" (${s[0]} to ${s[1]}).`);
};
T.hits.titleWords.forEach((f, i) => inside(`Title word ${i + 1}`, f, "title"));
inside("Logo hit", T.hits.logo, "title");
T.hits.priceLand.forEach((f, i) => inside(`Price land ${i + 1}`, f, `deal${i + 1}`));
inside("Collage hit", T.hits.collage, "collage");
inside("Rider keyword", T.hits.riderKey, "rider");
inside("Sub keyword", T.hits.subKey, "door");
inside("CTA", T.hits.cta, "end");

if (T.timer[0] >= T.timer[1] || T.timer[1] >= T.timer[2]) errors.push("Timer must be [start, stop, hide] in increasing order.");

let lastEnd = -1;
for (const [seg, frame] of T.vo) {
  const s = T.voSeg[seg];
  if (!s) { errors.push(`vo refers to segment ${seg}, but voSeg has ${T.voSeg.length} entries.`); continue; }
  if (frame < lastEnd) warnings.push(`VO segment ${seg} starts at frame ${frame} while the previous line is still playing (until ${Math.ceil(lastEnd)}).`);
  lastEnd = frame + (s[1] - s[0]) * T.fps;
  if (lastEnd > T.total) errors.push(`VO segment ${seg} runs past the end of the ad.`);
}

const names = new Set(T.sfx.map(([, n]) => n));
for (const [f, n, g] of T.sfx) {
  if (f < 0 || f >= T.total) errors.push(`SFX "${n}" at frame ${f} is outside the ad.`);
  if (g <= 0 || g > 1) warnings.push(`SFX "${n}" at frame ${f} has unusual gain ${g}.`);
}
const absent = [...names].filter((n) => !existsSync(join(ROOT, "public", "sfx", `${n}.wav`)));
if (absent.length) warnings.push(`SFX files not in public/sfx yet: ${absent.join(", ")}.`);

warnings.forEach((w) => console.log(`warning  ${w}`));
errors.forEach((e) => console.log(`ERROR    ${e}`));
console.log(`${errors.length} errors, ${warnings.length} warnings. ${T.total} frames, ${(T.total / T.fps).toFixed(1)}s.`);
process.exit(errors.length ? 1 : 0);

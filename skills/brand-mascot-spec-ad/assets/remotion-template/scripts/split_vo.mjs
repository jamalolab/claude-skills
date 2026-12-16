// Finds the spoken segments in a VO take and writes them to timeline.json as voSeg.
//
//   node scripts/split_vo.mjs vo/take.mp3            print only
//   node scripts/split_vo.mjs vo/take.mp3 --write    also update src/timeline.json
//
// Tune with --noise -38 (dB) and --gap 0.25 (seconds) if lines merge or split wrongly.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { die, parseArgs, ROOT } from "./lib.mjs";

const args = parseArgs();
const file = args._[0];
if (!file) die("Usage: node scripts/split_vo.mjs <audio file> [--write] [--noise -38] [--gap 0.25]");

const noise = args.noise ?? "-38";
const gap = args.gap ?? "0.25";
const r = spawnSync("ffmpeg", ["-hide_banner", "-i", join(ROOT, file), "-af", `silencedetect=n=${noise}dB:d=${gap}`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 2 ** 28 });
if (r.error) die("ffmpeg was not found. Install it and make sure it is on PATH.");
if (r.status !== 0) die(r.stderr.trim().split("\n").pop());

const log = r.stderr;
const dur = /Duration: (\d+):(\d+):([\d.]+)/.exec(log);
if (!dur) die("Could not read the audio duration.");
const total = +dur[1] * 3600 + +dur[2] * 60 + +dur[3];
const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);

const segs = [];
let cursor = 0;
for (let i = 0; i < starts.length; i++) {
  if (starts[i] > cursor + 0.05) segs.push([+cursor.toFixed(2), +starts[i].toFixed(2)]);
  cursor = ends[i] ?? total;
}
if (total > cursor + 0.05) segs.push([+cursor.toFixed(2), +total.toFixed(2)]);

segs.forEach(([a, b], i) => console.log(`${String(i).padStart(2)}  ${a.toFixed(2)}s to ${b.toFixed(2)}s  (${(b - a).toFixed(2)}s)`));

if (args.write) {
  const p = join(ROOT, "src", "timeline.json");
  const T = JSON.parse(readFileSync(p, "utf8"));
  T.voSeg = segs;
  writeFileSync(p, JSON.stringify(T, null, 2) + "\n");
  console.log(`Wrote ${segs.length} segments to src/timeline.json. Now set the start frame of each one in "vo".`);
}

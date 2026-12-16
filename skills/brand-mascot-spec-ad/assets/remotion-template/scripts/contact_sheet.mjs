// Turns a video into one review image, for reference analysis and for the final check before delivery.
//
//   node scripts/contact_sheet.mjs out/ad.mp4              out/sheet.jpg at 3 frames per second
//   node scripts/contact_sheet.mjs reference.mp4 --fps 8 --cuts
//
// --cuts also lists detected cut times, which shows the pacing of a reference ad.
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { die, ffmpeg, parseArgs, ROOT } from "./lib.mjs";

const args = parseArgs();
const file = args._[0];
if (!file) die("Usage: node scripts/contact_sheet.mjs <video> [--fps 3] [--cols 6] [--out out/sheet.jpg] [--cuts]");

const fps = args.fps ?? 3;
const cols = Number(args.cols ?? 6);
const out = join(ROOT, args.out ?? "out/sheet.jpg");
mkdirSync(join(ROOT, "out"), { recursive: true });

const src = join(ROOT, file);
const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], { encoding: "utf8" });
if (probe.error) die("ffprobe was not found. It ships with ffmpeg.");
const duration = parseFloat(probe.stdout);
if (!duration) die(`Could not read ${file}.`);
const rows = Math.ceil((duration * Number(fps)) / cols);

ffmpeg(["-y", "-i", src, "-vf", `fps=${fps},scale=320:-1,tile=${cols}x${rows}`, "-frames:v", "1", "-q:v", "4", out]);
console.log(`Wrote ${args.out ?? "out/sheet.jpg"} (${cols}x${rows}, ${duration.toFixed(2)}s)`);

if (args.cuts) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", src, "-vf", "select='gt(scene,0.18)',showinfo", "-an", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 2 ** 28 });
  const times = [...r.stderr.matchAll(/pts_time:([\d.]+)/g)].map((m) => +m[1]);
  console.log(`${times.length} cuts: ${times.map((t) => t.toFixed(2)).join(", ")}`);
  if (times.length) console.log(`Average shot: ${(duration / (times.length + 1)).toFixed(2)}s`);
}

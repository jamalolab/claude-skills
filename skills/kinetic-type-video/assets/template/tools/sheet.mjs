// Frames for visual QA. Always look at these before delivering.
//   node tools/sheet.mjs out/landscape.mp4 [seconds between frames, default 1]
// With a system ffmpeg: one contact sheet at out/<name>_sheet.png
// Without one: separate frames in out/<name>_frames/
import fs from "fs";
import path from "path";
import { durationOf, ffmpeg, hasSystemFfmpeg } from "./ff.mjs";

const [input, stepArg = "1"] = process.argv.slice(2);
if (!input || !fs.existsSync(input)) {
  console.error("Usage: node tools/sheet.mjs <video.mp4> [seconds between frames]");
  process.exit(1);
}
const step = Number(stepArg);
const name = path.basename(input, path.extname(input));
const dir = path.dirname(input);
const quiet = ["-y", "-hide_banner", "-loglevel", "error"];

const count = Math.ceil(durationOf(input) / step);

if (hasSystemFfmpeg()) {
  const cols = 6;
  const rows = Math.ceil(count / cols);
  const out = path.join(dir, `${name}_sheet.png`);
  ffmpeg([...quiet, "-i", input, "-vf", `fps=1/${step},scale=384:-1,tile=${cols}x${rows}`, "-frames:v", "1", out]);
  console.log(`Saved ${out} (${count} frames, ${step} s apart, left to right, top to bottom)`);
} else {
  const outDir = path.join(dir, `${name}_frames`);
  fs.mkdirSync(outDir, { recursive: true });
  for (let i = 0; i < count; i++) {
    const t = (i * step).toFixed(2);
    ffmpeg([...quiet, "-ss", t, "-i", input, "-frames:v", "1", path.join(outDir, `t${t.padStart(6, "0")}.png`)]);
  }
  console.log(`Saved ${count} frames in ${outDir}. Install ffmpeg to get a single contact sheet.`);
}

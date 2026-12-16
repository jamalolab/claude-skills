// Loudness-normalise for social (-14 LUFS) and trim to the exact length. Video is copied, not re-encoded.
//   node tools/finish.mjs out/landscape_raw.mp4 out/ad_16x9.mp4
// Uses Remotion's bundled ffmpeg, so no system ffmpeg is needed.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.log("usage: node tools/finish.mjs <raw.mp4> <final.mp4>");
  process.exit(1);
}
const timing = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src", "timing.json"), "utf8"));
const seconds = Object.values(timing.beats).reduce((a, b) => a + b, 0) * (60 / timing.bpm);
const q = (s) => `"${String(s).replace(/"/g, '\\"')}"`;
const args = ["-v", "error", "-y", "-i", q(input), "-t", seconds, "-c:v", "copy", "-af", q("loudnorm=I=-14:TP=-1:LRA=11"), "-ar", "48000", "-c:a", "aac", "-b:a", "256k", q(output)];
execSync(`npx remotion ffmpeg ${args.join(" ")}`, { stdio: "inherit" });
console.log("final:", output, `(${seconds}s)`);

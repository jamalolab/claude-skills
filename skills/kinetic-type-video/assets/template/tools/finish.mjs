// Final loudness pass for social platforms (-14 LUFS). Copies the video stream untouched.
//   node tools/finish.mjs out/landscape.mp4 MyVideo_16x9.mp4
import fs from "fs";
import { ffmpeg } from "./ff.mjs";

const [input, output] = process.argv.slice(2);
if (!input || !output || !fs.existsSync(input)) {
  console.error("Usage: node tools/finish.mjs <rendered.mp4> <final.mp4>");
  process.exit(1);
}
ffmpeg(["-y", "-hide_banner", "-loglevel", "error", "-i", input, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", output]);
console.log("Saved", output);

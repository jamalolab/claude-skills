// Prints where speech resumes after each pause. Use it to correct sentence starts:
// Whisper often places the first word after a pause too early.
//   node tools/silences.mjs public/audio/vo.mp3 [noise dB, default -38] [min seconds, default 0.12]
import { ffmpeg } from "./ff.mjs";

const [input = "public/audio/vo.mp3", noise = "-38", d = "0.12"] = process.argv.slice(2);
const r = ffmpeg(["-hide_banner", "-i", input, "-af", `silencedetect=noise=${noise}dB:d=${d}`, "-f", "null", "-"], { capture: true });
const ends = [...r.stderr.matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)];
if (!ends.length) console.log("No pauses found. Try a higher noise value such as -30.");
for (const m of ends) console.log(`speech resumes at ${Number(m[1]).toFixed(2)} s (after ${Number(m[2]).toFixed(2)} s pause)`);

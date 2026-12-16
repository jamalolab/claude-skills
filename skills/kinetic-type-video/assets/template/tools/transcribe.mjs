// Word-level timing from the voice file. Runs locally, no audio leaves the machine.
//   npm run whisper:install      (once, adds the optional speech-recognition library)
//   node tools/transcribe.mjs public/audio/vo.mp3 [--model Xenova/whisper-base.en] [--language arabic]
// Output: timing/words.json  ->  [{ "text": " hello", "timestamp": [0.12, 0.48] }, ...]
// Models are cached in ~/.cache/kinetic-type-video (override with KINETIC_MODEL_CACHE) so every
// project reuses them. For languages other than English use Xenova/whisper-base with --language.
import fs from "fs";
import os from "os";
import path from "path";
import { ffmpeg } from "./ff.mjs";

const argv = process.argv.slice(2);
const opt = (name, def) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : def;
};
const input = argv[0] && !argv[0].startsWith("--") ? argv[0] : "public/audio/vo.mp3";
const model = opt("--model", "Xenova/whisper-base.en");
const language = opt("--language");
if (!fs.existsSync(input)) {
  console.error(`Audio file not found: ${input}`);
  process.exit(1);
}

let tf;
try {
  tf = await import("@huggingface/transformers");
} catch {
  console.error("Speech recognition library missing. Run: npm run whisper:install");
  process.exit(1);
}
tf.env.cacheDir = process.env.KINETIC_MODEL_CACHE || path.join(os.homedir(), ".cache", "kinetic-type-video");

fs.mkdirSync("timing", { recursive: true });
const wav = path.join("timing", "voice16k.wav");
ffmpeg(["-y", "-hide_banner", "-loglevel", "error", "-i", input, "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav]);
const buf = fs.readFileSync(wav);
let at = 12; // walk the RIFF chunks to the PCM data
while (buf.toString("latin1", at, at + 4) !== "data") at += 8 + buf.readUInt32LE(at + 4);
const samples = Math.floor(Math.min(buf.readUInt32LE(at + 4), buf.length - at - 8) / 2);
const audio = new Float32Array(samples);
for (let i = 0; i < samples; i++) audio[i] = buf.readInt16LE(at + 8 + i * 2) / 32768;

console.log(`Loading ${model} (first run downloads it)...`);
const asr = await tf.pipeline("automatic-speech-recognition", model, { dtype: "fp32" });
const out = await asr(audio, { return_timestamps: "word", chunk_length_s: 30, stride_length_s: 5, ...(language ? { language, task: "transcribe" } : {}) });
fs.writeFileSync("timing/words.json", JSON.stringify(out.chunks, null, 1));
fs.unlinkSync(wav);
console.log(out.chunks.map((c) => `${c.timestamp[0].toFixed(2)} ${c.text.trim()}`).join("\n"));
console.log("\nSaved timing/words.json. Audio length:", (audio.length / 16000).toFixed(2), "s");

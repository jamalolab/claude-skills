import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const ROOT = process.cwd();
export const readTimeline = () => JSON.parse(readFileSync(join(ROOT, "src", "timeline.json"), "utf8"));

/** Runs ffmpeg and returns stdout as a Buffer. Exits with a clear message if ffmpeg is missing or fails. */
export function ffmpeg(args, input) {
  const r = spawnSync("ffmpeg", ["-v", "error", ...args], { input, maxBuffer: 2 ** 31 - 1 });
  if (r.error) die("ffmpeg was not found. Install it and make sure it is on PATH.");
  if (r.status !== 0) die(`ffmpeg failed: ${r.stderr.toString().trim()}`);
  return r.stdout;
}

export function die(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

/** Tiny flag parser: --name value and bare --flag. Everything else is positional. */
export function parseArgs(argv = process.argv.slice(2)) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) { out._.push(argv[i]); continue; }
    const key = argv[i].slice(2);
    if (argv[i + 1] === undefined || argv[i + 1].startsWith("--")) out[key] = true;
    else out[key] = argv[++i];
  }
  return out;
}

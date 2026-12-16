// Runs ffmpeg. Prefers a system install, falls back to the copy that ships with Remotion.
// Remotion's copy handles audio conversion and loudness, but has no tile/scale filters.
import { spawnSync } from "child_process";

let system;
export const hasSystemFfmpeg = () => (system ??= spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0);

export const ffmpeg = (args, { capture = false, allowFail = false } = {}) => {
  const stdio = capture ? ["ignore", "pipe", "pipe"] : "inherit";
  const options = { stdio, encoding: "utf8", maxBuffer: 1 << 28 };
  const r = hasSystemFfmpeg()
    ? spawnSync("ffmpeg", args, options)
    : spawnSync(`npx remotion ffmpeg ${args.map((a) => `"${a}"`).join(" ")}`, { ...options, shell: true });
  if (r.status !== 0 && !allowFail) {
    if (capture) console.error(r.stderr);
    throw new Error(`ffmpeg failed (exit ${r.status})`);
  }
  return r;
};

/** Video or audio length in seconds */
export const durationOf = (file) => {
  const r = ffmpeg(["-hide_banner", "-i", file], { capture: true, allowFail: true });
  const m = (r.stderr || "").match(/Duration: (\d+):(\d+):([\d.]+)/);
  if (!m) throw new Error(`Could not read the duration of ${file}`);
  return +m[1] * 3600 + +m[2] * 60 + +m[3];
};

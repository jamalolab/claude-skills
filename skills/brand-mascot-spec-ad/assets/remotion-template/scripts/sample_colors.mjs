// Reads the dominant colours from a logo so the palette comes from the file, not from memory.
//
//   node scripts/sample_colors.mjs public/img/logo.png
import { join } from "node:path";
import { die, ffmpeg, parseArgs, ROOT } from "./lib.mjs";

const file = parseArgs()._[0];
if (!file) die("Usage: node scripts/sample_colors.mjs <image>");

const SIZE = 200;
const raw = ffmpeg(["-i", join(ROOT, file), "-vf", `scale=${SIZE}:${SIZE}:flags=neighbor`, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgba", "-"]);

// Near-identical shades share a bucket so antialiased edges do not split a colour.
// Each bucket reports the exact shade it saw most often, never a rounded value.
const buckets = new Map();
let visible = 0;
for (let i = 0; i < raw.length; i += 4) {
  if (raw[i + 3] < 200) continue;
  visible++;
  const r = raw[i], g = raw[i + 1], b = raw[i + 2];
  const id = (r >> 3) * 1024 + (g >> 3) * 32 + (b >> 3);
  const bucket = buckets.get(id) ?? { n: 0, shades: new Map() };
  bucket.n++;
  const hex = "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
  bucket.shades.set(hex, (bucket.shades.get(hex) ?? 0) + 1);
  buckets.set(id, bucket);
}
if (!visible) die("No visible pixels found.");

[...buckets.values()].sort((a, b) => b.n - a.n).slice(0, 8).forEach(({ n, shades }) => {
  const exact = [...shades.entries()].sort((a, b) => b[1] - a[1])[0][0];
  console.log(`${exact}  ${((n / visible) * 100).toFixed(1).padStart(5)}%`);
});

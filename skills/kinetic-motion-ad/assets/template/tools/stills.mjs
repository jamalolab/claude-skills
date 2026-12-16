// Review stills + one contact sheet, no external tools needed.
//   node tools/stills.mjs Landscape            → 20 frames spread over the ad
//   node tools/stills.mjs Vertical 30 200 400  → chosen frames
// Output: out/sheet-<comp>.png (open it and LOOK), single frames in public/_review/<comp>/
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [comp = "Landscape", ...rest] = process.argv.slice(2);
const root = process.cwd();
const rel = `_review/${comp}`;
const dir = path.join(root, "public", rel);
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

let serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: comp });
const n = composition.durationInFrames;
const frames = rest.length ? rest.map(Number) : Array.from({ length: 20 }, (_, i) => Math.round(((i + 0.5) / 20) * (n - 1)));

for (let i = 0; i < frames.length; i++) {
  await renderStill({
    composition,
    serveUrl,
    frame: frames[i],
    output: path.join(dir, `t${String(i + 1).padStart(2, "0")}.png`),
    timeoutInMilliseconds: 120000,
  });
  console.log("still", frames[i]);
}

// re-bundle so the new PNGs are served, then tile them with the Sheet composition
serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const landscape = composition.width > composition.height;
const inputProps = { dir: rel, frames, cols: landscape ? 4 : 7, w: landscape ? 480 : 270, h: landscape ? 270 : 480 };
const sheet = await selectComposition({ serveUrl, id: "Sheet", inputProps });
fs.mkdirSync(path.join(root, "out"), { recursive: true });
await renderStill({ composition: sheet, serveUrl, frame: 0, inputProps, output: path.join(root, "out", `sheet-${comp}.png`) });
console.log(`sheet: out/sheet-${comp}.png  (frames: ${frames.join(", ")})`);

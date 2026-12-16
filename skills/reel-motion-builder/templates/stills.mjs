import { bundle } from '@remotion/bundler';
import { selectComposition, renderStill } from '@remotion/renderer';
import path from 'path';
// Optional: BROWSER=/path/to/headless_shell node stills.mjs
const B = process.env.BROWSER || undefined;
const times = process.argv.slice(2).map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const comp = await selectComposition({ serveUrl, id: 'Reel', browserExecutable: B });
for (const t of times) {
  await renderStill({ composition: comp, serveUrl, frame: Math.round(t * 30), output: `stills/t${String(t.toFixed(2)).padStart(5,'0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 80, browserExecutable: B, scale: 0.5 });
}
console.log('ok');

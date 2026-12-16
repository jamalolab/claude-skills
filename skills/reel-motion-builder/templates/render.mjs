import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';
import path from 'path';
// Optional: BROWSER=/path/to/headless_shell node render.mjs
const B = process.env.BROWSER || undefined;
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const comp = await selectComposition({ serveUrl, id: 'Reel', browserExecutable: B });
let last = -1;
await renderMedia({ composition: comp, serveUrl, codec: 'h264', crf: 17, outputLocation: 'out/reel_raw.mp4', browserExecutable: B, concurrency: 2, audioCodec: 'aac',
  onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log('progress', p * 10, '%'); } } });
console.log('done');

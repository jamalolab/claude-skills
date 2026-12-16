# Troubleshooting

**`delayRender ... was not cleared` / timeouts on render**
The machine is slow for the number of parallel tabs. Add `--concurrency=1` (or 2) to the render command; `--timeout=120000` is already set. Stills use one tab and rarely time out.

**`Unexpected token '﻿'` / cosmiconfig error when starting Remotion**
`package.json` or `tsconfig.json` was saved with a UTF-8 BOM (Windows PowerShell `Set-Content -Encoding utf8` and some editors do this). Re-save without BOM, e.g.:
`node -e "const f='package.json';const fs=require('fs');fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))"`

**Arabic shows in a fallback font, or letters are disconnected**
- Fonts load from `@fontsource/*` imports at the top of `src/Main.tsx`; check `npm install` finished.
- Never add `letterSpacing` to Arabic text.
- `SCRIPT.dir` must be `"rtl"` for Arabic.

**A card is black / video doesn't show**
Path is relative to `public/` (`"work/clip.mp4"`, not `"public/work/clip.mp4"`). `from` must be shorter than the clip. Use H.264 mp4; convert other codecs first: `npx remotion ffmpeg -i in.mov -c:v libx264 -crf 18 -pix_fmt yuv420p public/work/clip.mp4`.

**Text touches the edges in 9:16**
Shorten the copy. All user text goes through `fitSize`, but very long single words become small and lose the style; one short word per beat is the rule.

**Accent screen text hard to read**
`C.onAccent` switches between black and white at luminance 0.35. For a borderline accent, move the accent a bit brighter or darker in `BRAND.accent`.

**Audio missing in the render**
Run `npm run audio` before rendering (it writes `public/audio/`). If `timing.json` changed, run it again so the music length matches.

**Windows paths with spaces or Arabic folder names**
Supported. The tools quote arguments for `npx` on Windows. If a shell command fails, run it from inside the project folder with relative paths.

**Remotion can't download Chrome (offline / sandbox)**
Pass a local Chromium: `npx remotion render ... --browser-executable="C:\Path\to\chrome.exe"`. If it errors with "Old Headless mode has been removed", use a `chrome-headless-shell` build instead.

**Stale output after a fix**
Stills are rebuilt from scratch every run. For renders, Remotion overwrites `out/*_raw.mp4`; `finish.mjs` overwrites its output (`-y`).

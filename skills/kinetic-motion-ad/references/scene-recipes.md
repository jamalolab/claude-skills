# Scene recipes: changing structure

## How timing works
- `src/timing.json`: `fps` 60, `bpm` 120, `beats` per scene. `theme.ts` turns this into `SCENES = { hook: {from, dur}, ... }` and `TOTAL`.
- Every scene receives `dur` (frames) and times itself proportionally, so changing a scene's beats stretches it without editing code.
- `tools/build-audio.mjs` reads the same file, so music follows automatically. Re-run `npm run audio` after any change.
- SFX cues in `src/Main.tsx → cues()` are also relative to `SCENES`.

## Common changes

**More or fewer hook words**: edit `SCRIPT.hook` and set `beats.hook` to the same count. Tones cycle best as dark → accent → paper → dark…; the last word can take `dot: true`.

**Longer ad (e.g. 20 s = 40 beats)**: give the extra beats to `results` (more time to see the work) and `end` (more time to read the CTA). Keep `hook` at 1 beat per word and `product` at 3–4.

**Shorter ad (e.g. 10 s = 20 beats)**: `hook 4, problem 0 → remove, prompt 4, results 5, product 2, end 5`. To remove a scene, delete its `<Sequence>` in `Main.tsx`, its entry in `timing.json` and in the `order` arrays of `theme.ts` and `tools/build-audio.mjs`, and its cues.

**Different number of cards**: `Results.tsx` lays out up to 4 (row in 16:9, 2×2 in 9:16). For 3, the row still works; in 9:16 the last one sits alone, so centre it by adjusting `cardPos`. `ENTER` holds each card's entry frame: keep a 6–8 frame stagger.

**No prompt scene (not an AI product)**: replace `Prompt` with a second hook-style beat sequence (copy `Hook.tsx`) carrying the benefit, or extend `results`.

**Different product screen**: `Product` takes a Latin title (caps) and a "+ benefit" line. For an Arabic title, set `font={F.hero}` and drop the negative letter-spacing on that `Smash`.

## Building blocks (`src/components/Kinetic.tsx`)
- `Smash` — the word slam. Props: `text`, `at`, `exitAt`, `from`/`to` (`left|right|up|down`), `dist`, `size`, `color`, `font`, `weight`, `stretch`, `ca`, `ghosts`, `letterSpacing`, `style`.
- `Punch` — wraps children, camera punch on each frame in `hits`.
- `Flip` — full-screen tone background (`dark|accent|paper`). `inkOn(tone)` gives the right text colour.
- `Flash` — short white/accent flash + glitch bars at the frames in `at`.
- `Dust`, `Horizon`, `Finish` — depth and finishing layers.
- `Cursor`, `Spark` — UI cursor with press state; four-point spark glyph in the accent.
- `fitSize(text, W, base, k, margin)` in `theme.ts` — largest size up to `base` that keeps `text` inside the frame width. Use it for any user-supplied text.

Layout helper: `useLayout()` → `{ W, H, V, cx, cy }`; `V` is true for 9:16. Every scene branches on `V` for positions, so new elements must too.

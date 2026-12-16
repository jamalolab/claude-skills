---
name: kinetic-motion-ad
description: Makes a 14-second Katana-style kinetic typography ad (one huge word per beat, full-screen colour flips, smear motion blur, camera punches, a typed prompt box with a click into an accent iris, 3D-tilted work cards, a product reveal and a CTA end card) in the user's own brand colours, Arabic (RTL) or English (LTR), rendered with Remotion to MP4 in 16:9 and 9:16 with a synthesized 120 BPM soundtrack and SFX. Use this skill whenever the user wants a fast kinetic motion ad, promo, teaser or Reel for a product, app, service, skill or personal brand, says things like إعلان موشن سريع، فيديو كاينتك، إعلان 15 ثانية، ريل موشن لمنتجي، بستايل كاتانا، Katana style, kinetic type ad, "comment MOTION" CTA video, or wants to recreate a word-per-beat motion ad with their own copy, logo and colours, even if they don't name the style.
---

# Kinetic Motion Ad (Katana style)

A ready Remotion template for a 14-second kinetic ad: 28 beats at 120 BPM, six scenes, two formats. You mostly **fill in copy and brand**, generate audio, check stills and render. The template already has the motion craft built in (smear blur, stretch snap, punch-in, chromatic split, glitch bars, grain, vignette), so the result looks designed rather than generic.

Template by **jamalo_lab**. Free to use for your own and client work.

## What the ad does (beat map)

| Scene | Beats | What happens |
|---|---|---|
| hook | 4 | One huge word per beat, each on a new full-screen colour (dark → accent → paper → dark). Last word gets an accent dot. |
| problem | 3 | "The old way" line over a fake editing timeline, an accent slash cuts the panel, second line smashes in. |
| prompt | 6 | A chat prompt box types the request, a highlight pill lands on the key phrase, the cursor clicks send, an accent iris fills the screen with one word ("Done."). |
| results | 6 | Header + four cards (video, image or drawn mock) slam in on a 3D tilt, a badge pops, everything whips up and out. |
| product | 3 | Product name huge on the accent screen with a marquee behind, then "+ benefit" on the paper screen. |
| end | 6 | Logo, handle, CTA word + accent pill, sub line, fade. |

Everything the user changes lives in two files: `src/script.ts` (brand + copy + cards) and `src/timing.json` (beats per scene).

## Workflow

### 1. Intake: get these from the user (ask once, in one message)

- **Brand**: handle (e.g. `nova_studio`), the ONE accent colour (hex), background dark (default `#121212`), light "paper" colour, logo as a transparent PNG (optional; without it a letter mark is drawn).
- **Language**: Arabic (`rtl`) or English (`ltr`).
- **Copy**: 4 hook words, the two "problem" lines, the prompt sentence + the highlighted phrase, the big "done" word, results header + 2 badge items, product title (Latin caps work best), the "+ benefit" line, CTA word + pill word + sub line.
- **Media for the 4 cards** (optional): vertical mp4 clips or images of their work. No media is fine: branded mock screens are drawn.
- **Format**: 16:9, 9:16, or both (default both).

If the user gives only a product and a goal, write the copy yourself in their language and show it to them before rendering. Copy rules that make this style work:
- Hook words: **one word each**, 3–8 characters. Short words get huge; long words shrink to fit and lose punch.
- Problem lines: 2–3 words each, end with a full stop.
- Prompt sentence: under ~45 characters total including the highlight.
- CTA: a verb + one keyword people comment (e.g. علّق + موشن, Comment + MOTION).
- Arabic: use colloquial if the user's audience is colloquial; keep the shadda/diacritics they use.

### 2. Set up the project

Copy `assets/template/` from this skill to a new folder (no spaces problem, but avoid putting it inside the skill folder), then:

```bash
npm install
```

Needs Node 18+. Remotion downloads its own headless Chrome on the first render. Fonts come from npm (`@fontsource`: Alexandria, Almarai, Space Grotesk, JetBrains Mono), so nothing is fetched at render time.

### 3. Fill in the ad

- Edit `src/script.ts` (`BRAND` and `SCRIPT`). Keep `dir` matching the language. The template ships with Arabic copy; `assets/examples/script.en.ts` is a complete English (LTR) version with a logo, a video card and an image card. Copy it over `src/script.ts` as a starting point for English ads.
- Put card media in `public/work/` and logo in `public/logo/`, then reference them as `"work/clip.mp4"`, `"logo/logo.png"`. For a video, `from` is the second to start from: pick a moment where the UI is moving.
- Only touch `src/timing.json` if the user wants a different length. Total beats × 0.5 s = length. `beats.hook` should equal the number of hook words.
- Colours: every colour in the ad is derived from `BRAND` in `src/theme.ts` (deep/lift shades, glow, readable text on the accent). Don't hard-code colours in scenes.

### 4. Generate the soundtrack

```bash
npm run audio
```

Writes `public/audio/music.wav` (a 120 BPM bed that follows the scene map: hits on every hook word, stutter under the problem, riser into the "done" stab, groove under the cards, heavy hits on the product, warm resolve on the end card) and the SFX kit in `public/audio/sfx/`. All synthesized, no downloads or licences. Re-run after changing `timing.json`. SFX cues are placed automatically in `src/Main.tsx` relative to the scenes.

### 5. Check stills before rendering (don't skip)

```bash
node tools/stills.mjs Landscape
node tools/stills.mjs Vertical
```

Each makes a contact sheet `out/sheet-<Comp>.png` (20 frames across the ad, frame numbers in the corner). **Open the sheet and look at it.** For specific frames: `node tools/stills.mjs Vertical 60 330 470`.

What to look for, in order of how often it goes wrong:
1. A word touching or cut by the frame edge (mostly 9:16 with long words). Shorten the word, or lower its size cap in the scene.
2. Text unreadable on the accent screen (accent too close to the text colour; `onAccent` picks black or white by luminance, but mid-tone accents can be borderline). Nudge the accent brighter or darker.
3. In 9:16, important text in the top ~220 px or bottom ~350 px (Instagram/TikTok UI covers it).
4. Arabic letters breaking apart or showing a fallback font: check `dir` and that fonts loaded (see troubleshooting).
5. A card with a black/empty video: wrong path or `from` beyond the clip length.

Fix → re-run stills → look again. Then render.

### 6. Render and finish

```bash
npm run render:landscape      # → out/landscape_raw.mp4  (1920×1080, 60 fps)
npm run render:vertical       # → out/vertical_raw.mp4   (1080×1920, 60 fps)
node tools/finish.mjs out/landscape_raw.mp4 out/ad_16x9.mp4
node tools/finish.mjs out/vertical_raw.mp4 out/ad_9x16.mp4
```

`finish.mjs` normalises loudness to -14 LUFS (social standard) and trims to the exact length with Remotion's bundled ffmpeg, so no system ffmpeg is needed. Hand the user the two `out/ad_*.mp4` files.

On a weak laptop add `--concurrency=1` to the render command (see troubleshooting).

## Changing the style beyond copy

- Read `references/style-guide.md` before changing motion, colour or type: it lists the rules that make this look like Katana and not like a template (one hero colour, one word per beat, every move blurred along its path, hits on the grid).
- Read `references/scene-recipes.md` to add, remove or reorder scenes, change the number of hook words or cards, or make a longer cut (e.g. 20 s or 30 s).
- Read `references/troubleshooting.md` when something fails (fonts, timeouts, Windows paths, BOM in package.json, black video cards).

## Files

```
assets/template/
├── src/script.ts        ← brand + copy + cards (edit this)
├── src/timing.json      ← beats per scene (fps 60, 120 BPM)
├── src/theme.ts         colours derived from BRAND, fonts, easings, scene map, fitSize()
├── src/components/Kinetic.tsx   Smash (word slam with smear/stretch), Punch, Flip, Flash, Dust, Finish, Horizon, Cursor, Spark
├── src/scenes/          Hook, Problem, Prompt, Results, ProductEnd (Product + EndCard)
├── src/Main.tsx         scene sequence, fonts, music + SFX cues
├── src/Root.tsx         compositions: Landscape, Vertical (+ Sheet, a review helper)
├── tools/build-audio.mjs  synthesized music + SFX (pure Node)
├── tools/stills.mjs       review stills + contact sheet
└── tools/finish.mjs       loudness + trim
```

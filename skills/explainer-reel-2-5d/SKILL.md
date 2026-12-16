---
name: explainer-reel-2-5d
description: Turn a voiceover + script/storyboard into a 2.5D vertical explainer reel (cartoon cut-outs, After Effects 3D camera with depth of field, word-by-word glowing captions with per-word sound effects), built as an editable After Effects project. Use for any topic, Arabic or English.
---

# 2.5D Explainer Reel → After Effects

Builds a finished 9:16 explainer reel from **any idea**:
- flat cartoon cut-outs (character + props) on themed gradient backgrounds
- every scene is a **3D precomp**: camera push-ins and trucks, **real depth of field** and rack focus, out-of-focus foreground props, motion blur
- transitions: **whip-pan** (motion blur + directional blur + light streak), **zoom-through**, **shrink + smoke mood flip**, **blur dissolve**
- captions **word by word, synced to the voiceover**, soft glow; big keyword hits with impact, flash and camera shake
- **one sound effect per caption word**, whooshes on every move, impacts, risers, shimmers, pops (all synthesized, no licensing issues)
- result: an editable `.aep` + `build.jsx` + `assets/`, rendered to an H.264 mp4 by After Effects

Everything is driven by one `plan.json`. The scripts live in this skill's `scripts/` folder; copy them into the working folder first. Talk to the user in their language, short and direct.

## Requirements
- **After Effects 2022 or newer** on the user's computer. For Arabic captions: Edit → Preferences → Type → **South Asian and Middle Eastern** text engine (restart AE).
- Caption font installed on that computer. Default **Almarai** (in `assets_fonts/`, OFL licence: free to use and ship). Any installed font works: put its PostScript name in `plan.font` / `plan.fontBig`.
- Workspace: python3 with numpy, opencv-python, pillow, scipy, playwright (`pip install` what's missing; `playwright install chromium` if needed), ffmpeg, node.

## Phase 0 — Inputs
Required: **voiceover** (mp3/wav) + **script or storyboard** (scenes, VO lines, optional on-screen text).
Optional: a **reference reel** to match, a **colour theme** (`classic` blue/red · `royal` purple/gold · `ember` teal/orange · or the user's brand colours), a **font**.
Don't ask up front. Start Phases 1–2 immediately; in the first reply send the asset list (Phase 3) and, in one line, the theme options (default `classic`).

## Phase 1 — Analyze the reference (if given)
```bash
R=ref.mp4; mkdir -p ref
ffmpeg -v error -i $R -vf "fps=2,scale=240:-1,tile=8x4" ref/sheet_%02d.png                    # read every sheet
ffmpeg -i $R -vf "select='gt(scene,0.2)',showinfo" -vsync vfr -f null - 2>&1 | grep -o "pts_time:[0-9.]*"   # hard cuts
ffmpeg -v error -i $R -vn -ac 1 -ar 22050 ref.wav && ffmpeg -v error -i ref.wav -lavfi "showspectrumpic=s=1400x400:scale=log" ref_spec.png  # vertical lines = SFX
ffmpeg -v error -ss <t> -t 1.2 -i $R -vf "fps=10,scale=180:-1,tile=12x1" ref/trans.png        # each transition up close
```
Note for yourself: camera move per shot, transition types and lengths, caption rhythm, keyword moments, SFX density. To match a font, render candidate Google Fonts next to a crop of the reference text.

## Phase 2 — Word timings (no transcription service needed)
1. `python3 captions.py vo.wav x` prints speech chunks between pauses. Pauses ≥0.25 s = phrase breaks; 0.08–0.2 s = commas / ellipses inside a phrase.
2. Map chunks to the script lines in order (compare chunk lengths with phrase lengths if the VO deviates).
3. Write `phrases.json`: one entry per **caption layer** (what is on screen at once; 2–3 lines max; ≤ ~22 chars/line at 80 px, ≤ 11 chars/line at 112–140 px; break lines by meaning). Then `python3 captions.py vo.wav phrases.json --build caps.json`. Word times are spread by word length inside each part (±0.1 s).
If a word-level transcript with timestamps is available (e.g. the user's speech-to-text export), use it instead.

## Phase 3 — Ask for the assets (first reply)
The look depends on **separate cut-outs**, not finished scenes (parallax + DOF need layers). Send one grouped list:
- the character in each pose the story needs (thinking, stressed, confident, pointing…), **plain white background**, full body, ≥2048 px, consistent style (give them the style: flat cartoon, thick outlines, simple shading; faceless works great)
- scenes that are hard to fake as layers (sitting at a desk, a group) as **9:16 on white**
- every prop **alone** on white
- clear file names (`pose_thinking.png`, `prop_phone.png`, `scene_office.png`)
- what you make yourself: backgrounds, smoke, glowing emblem, icon badges, all text, all sound.
While they generate: Phase 2, the plan (Phase 5), the audio. If they want to see timing early, render a quick HTML/Playwright draft with placeholders.

## Phase 4 — Prepare assets
```bash
mkdir -p proj/assets
for f in uploads/*.png; do python3 scripts/cutout.py "$f" proj/assets/<name>.png; done   # white bg -> alpha, 2x, cropped
python3 scripts/gfx.py proj/assets classic        # or royal | ember | path/to/theme.json
cp assets_fonts/Almarai-*.ttf proj/assets/         # if using Almarai
```
Custom theme: `{"main":["#light","#mid","#dark","#glow"],"alt":[same for the tension mood],"accent":"#hex","badgeFill":"#hex","glow":[0.4,0.6]}`. Keep backgrounds dark enough for white text.
Check every cut-out on a dark contact sheet. Known misses: white floor under desks / between chair legs (removed when enclosed and pure white; shaded white shoes are kept), white sticker outlines (eroded). Fix before building.
`gfx.py` makes badges for: wallet cpu gpu ram ssd check x clock star money chart user heart bolt phone home idea target. Add an SVG stroke path to `ICONS` for anything else.

## Phase 5 — Write `plan.json`
One plan drives the AE engine **and** the audio. See `examples/example_plan.json` (a complete 37 s reel).
- Top level: `title`, `dur`, `fps`, `font`, `fontBig` (optional, for big captions/keywords), `fontSym` (fallback for symbols like ≠), `theme` (`{"accent":"#hex"}`), `scenes`, `caps`, `keywords`, `smoke`, `flashes`, `sfx`, `endFade` [t, opacity%].
- Canvas 1080×1920. Each scene camera rests at `[540,960,-2000]`, zoom 2000. **+z = further away.**
- **Screen** placement: `{"a":"pose_x","sx":540,"sy":1250,"z":0,"h":1500}` = position and height as seen from the resting camera.
- **World** placement: `{"a":"scene_office","world":[x,y,z],"wh":1380}` for long camera trucks (scenes ~1500 px apart in x, z varied ±100–220).
- Depth: character z 0; background props +300…+900; foreground props −250…−1150 (they go big and soft = parallax). Put something in the foreground in most shots.
- Layer options: `rot`, `pop` (scale-in with overshoot at t), `popDur`, `out`/`outDur`, `drift` (seed), `driftAmp`, `bob`, `posKeys` [[t,[dx,dy,dz]]] (relative), `rotKeys`, `opKeys`.
- Scene: `bg` (`bg_main` calm / `bg_alt` tension), `aperture`, `tin`, `tout`, `enter`, `exit`, `cam`, `focus`, `shake`, `emblem`.
- Camera: `"cam":{"x":[[t,v]],"y":[[t,v]],"z":[[t,v]]}` in **absolute video time** (all precomps are full length). Push-in z −2000→−1700; truck = x; dramatic push z −1450.
- **Focus**: `"focus":[[t,z]]` = depth of the sharp plane. Rack focus = two keys 0.6–0.8 s apart.
- **Aperture must be big**: 120–180 calm, 220–300 detail, 350 rack focus. Below ~100 the blur is invisible.
- Transitions: `"enter":{"type":"cut|whip|zoom|blurin","t","d","dist"}`, `"exit":{"type":"none|whip|zoomthrough|shrink|blurout","t","d"}`. A whip exit pairs with the next scene's whip enter (same t/d, 0.32–0.38 s). Overlap neighbours' `tin/tout` by the transition.
- Hit = scene `"shake":[t]` + `"flashes":[[t,amp,width]]` + `impact` sfx at the same t. Mood flip = `shrink` exit + `"smoke":[{"t0","t1","from":"smoke_alt","to":"smoke_main"}]` + a `riser` 0.85 s before.
- `"emblem":{"t","y","glyph":"?"}` = glowing accent ring with a glyph (question beat, logo beat).
- Captions (`caps` from Phase 2): `y` (block top), `size` (80 normal, 112–140 big), `out` (exit time). **Head clearance:** screen y = `960 + (Yworld - camY) * 2000 / (z - camZ)`, with `Yworld = 960 + (sy-960)*(2000+z)/2000`. Captions end ~60 px above the head at every camera key (push-ins raise heads).
- `keywords`: graphic pop-in words `{text,size,x,y,tin,tout,s0,accent,sym}`, one layer per word; for RTL put the first word on the right.
- `sfx` types: `whoosh` (every whip, 0.08 s early), `whoosh_short` (camera trucks), `whoosh_soft` (rack focus, dissolves), `whoosh_long` (final pull-back), `impact`, `riser`, `shimmer` (reveals, `f` = pitch), `pop` (badges), `drone` (outro bed). Word pops come automatically from `caps`.

## Phase 6 — Build and check
```bash
python3 scripts/audio.py plan.json vo.mp3 proj/assets                # vo.wav, sfx_words.wav, sfx_fx.wav
python3 scripts/make_build.py plan.json scripts/engine.jsx proj/build.jsx
node -e "new Function(require('fs').readFileSync('proj/build.jsx','utf8').replace(/^﻿/,''))"   # syntax
node scripts/mock_ae.js proj/build.jsx                               # fake-AE dry run: only FONT NOT FOUND lines expected
cp scripts/qa_frames.jsx scripts/render.jsx proj/
```
If you edit the engine: ExtendScript is ES3 (`var` only, no arrow functions / let / const / forEach); address properties by matchName.

## Phase 7 — Run in After Effects
**A. You can reach the user's computer** (file bridge + computer use):
1. Copy `proj/` to a folder on their computer (e.g. Desktop/<Title>_AE).
2. Open After Effects; close the Home screen (Esc). **File → Scripts → Run Script File…**, type the absolute path of `build.jsx`, Enter. Take a screenshot first, and click in the coordinate frame the screenshot reports.
3. The engine closes the open project without saving, builds everything, saves `<Title>.aep`, queues an H.264 render, and writes `build_log.txt`; it must say `OK — no errors`. `FONT NOT FOUND` means the font isn't installed: ask the user to install it (double-click the .ttf → Install) and restart AE.
4. **QA:** write `qa_times.txt` (comma-separated: mid-shot of every scene, every transition, every keyword), run `qa_frames.jsx` (full-quality stills incl. DOF and motion blur into `qa/`), pull the PNGs back, make one contact sheet and read it. The AE viewer preview is not reliable for judging DOF.
5. Fix the plan → rebuild → re-QA. Typical fixes: caption over a head, white leftovers in cut-outs, a whip landing on the wrong word, DOF too weak.
6. Run `render.jsx` (renders the queue, writes `render_log.txt`). Bring the mp4 back and send it.

**B. No access to their computer:** zip `proj/`, send it, and give these steps: install the font → AE Preferences → Type → South Asian and Middle Eastern (Arabic only) → File → Scripts → Run Script File → `build.jsx` → check `build_log.txt` → File → Scripts → Run Script File → `render.jsx`. Ask for a screenshot of any error.

## Gotchas (all hit in production)
- DOF invisible = aperture too small, not a broken camera. If unsure, save one frame at apertures 85/250/500 and compare.
- Vignette/grain sit **below** the captions or white text turns grey (the engine handles this).
- Never `alert()` in a build script you drive by automation: it blocks. The engine logs to a file instead.
- `instanceof CameraLayer` can throw in recent AE scripting; use `typeName` / layer names.
- The AE file dialog remembers the last folder; always type the absolute path.
- With the Middle Eastern engine, word reveal follows reading order (right→left) automatically.
- Captions are 2D layers in MAIN; to retime one, edit the `T=[…]` array in its Expression Selector.

## Deliver
Send the mp4. Then 2–3 lines: where the project is, what's editable (plan.json → rebuild, or tweak directly in AE), anything still placeholder.

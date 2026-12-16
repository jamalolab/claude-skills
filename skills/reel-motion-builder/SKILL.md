---
name: reel-motion-builder
description: Turn any idea + script + voiceover into a finished branded 9:16 motion reel for any brand (Remotion, retention psychology, Magnific SFX, safe-zone layout).
---

# Reel Motion Builder

The user (short-form video editor / agency, often Arabic content) gives an **idea + script** (usually a .txt) and normally a **voiceover file** (mp3/wav). Produce a finished 1080x1920 MP4 motion-graphics reel synced to the VO, with UI sound effects, in **the brand of that project**. Work end to end; only ask when something essential is missing. Reply in the user's language (Levantine Arabic if they write Arabic), short.

Bundled files (next to this SKILL.md):
- `templates/src/Reel.tsx`, `Root.tsx`, `index.ts`: a complete working Remotion reel with 18 reusable scene patterns, built on a sample script. Copy it, keep the helpers and layout primitives, and rewrite the scenes, timings and copy for the new script.
- `templates/src/brand.ts`: the only place brand values live (name, primary, secondary, ink, muted, font, logo, mark).
- `templates/src/fonts.ts`: loads the brand font (default Cairo via @fontsource).
- `templates/mix.py`: VO + SFX mixer (`python3 mix.py vo.mp3 <sfx_dir> <end_seconds>`; reads `cues.json`; expects `sfx_<name>.mp3`; writes `public/mix.wav`).
- `templates/cues.json`: example SFX cue list.
- `templates/stills.mjs`: review stills (`node stills.mjs 0.8 4.3 ...`). `templates/render.mjs`: full render.

## 0. Inputs
- **Script**: read the attached file. Each `..` = a pause / cut point.
- **Voiceover**: attached audio. If none, ask once whether to generate one with Magnific `audio_tts`; otherwise time beats at ~2.6 words/sec.
- **Brand kit** (logo, colors, font, brand name). Look in what the user attached or said in this conversation. If something is missing, ask once (one AskUserQuestion) for the logo file + colors + font. If only a logo is given: sample its colors (PIL) for primary/secondary, use a dark tone from the logo or `#111827` as ink, and a font that supports the script's language (Cairo for Arabic, Inter/Manrope for Latin-only) and say which you chose. Never reuse another client's brand.
  - Logo on white → cut alpha from distance-to-white, unpremultiply, crop to bbox (PIL/numpy). Keep a full logo (`logo.png`) and a symbol/mark (`mark.png`; if there is no separate mark, crop it from the logo or use the full logo small).
  - Fill `src/brand.ts` and `src/fonts.ts`.
- **References** (videos/images): contact sheet with ffmpeg (`fps=1/3,scale=240:-1,tile=8x2`) and borrow the motion language (cards, highlight bars, glowing icons, phone frames, icon+word reveals). Background stays light/white with soft glows of the brand colors unless the brand or references clearly call for dark.
- Static mockups only if the user asks for designs first. Default = straight to video.

## 1. Retention psychology (apply to every script)
Map every beat to a psychological job, then an animation:
- **0-3 s hook needs a visual jolt** (freeze, slam-in, scratch SFX). A command hook → the screen literally obeys.
- **Change something every 2-3 s** on the VO pauses.
- **Curiosity gaps are withheld visually** (a glowing "?" / VS card) until the payoff line.
- **Show the misconception or pain before breaking it** (desaturate to grey, boring UI), then **snap to full brand color** on the twist / brand line. Use that color snap only once.
- **The pitch / brand reveal is the biggest churn point** → hardest pattern interrupt (flash + bass impact + logo build, sting under 0.5 s).
- **Numbers and claims get isolated and animated**, never plain speech.
- **Lists become icon reveals / checklists** (one item per spoken word).
- **Rule of three / equivalence** → rows that fill on each repeated word.
- **"If you are X / if you are Y"** → self-segmentation (fork road, each branch lights up for its audience).
- **Mid-video re-hook** (a new question around 40-60% of runtime).
- **The most quotable line gets the most minimal treatment** (clean screen, words fade in).
- **CTA shows the exact action** (comment box typing the keyword, send tap, arrow down) + the reward visual + an end card with the logo and the CTA.

Build a beat table: time | line | psychological job | animation (share it if the user wants it).

## 2. VO timing
1. `ffmpeg -i vo.mp3 -af silencedetect=noise=-30dB:d=0.09 -f null -` → speech segments.
2. If a speech-to-text model is unavailable, align phrases by character count over speech time and snap each start to the nearest pause by hand:
```python
# segs=[(start,end),...] speech segments; phr=[phrases split on .. ! ?]
tot=sum(b-a for a,b in segs); L=[len(p.replace(' ','')) for p in phr]; T=sum(L)
def at(frac):
    t=frac*tot
    for a,b in segs:
        if t<=b-a: return a+t
        t-=b-a
    return segs[-1][1]
c=0
for p,l in zip(phr,L): print(f"{at(c/T):5.1f}-{at((c+l)/T):5.1f} {p}"); c+=l
```
3. Scene windows = [phrase start, next scene start). END = VO length + ~0.6 s; set `END` in Reel.tsx.

## 3. Layout system (non-negotiable: no overlaps, modest text)
1080x1920, 30 fps. Fixed zones in every scene:
- Brand mark: top ~210, width ~100, centered (hidden during the brand reveal and end card; greyscale in grey scenes).
- **VISUAL zone**: x 120-960, y 340-1080.
- **TEXT zone**: x 90-990, y 1120-1480. Kicker 50-64 px (700-800, muted) + headline 84-130 px (900). Max 3 lines.
- Nothing important below y 1500 (caption/username) or in the right 120 px between y 1000-1700 (like/comment icons).
- **Every text line is its own block with `white-space: nowrap`.** Never let a line wrap; split long lines yourself. Width check: chars × 0.55 × fontSize < 840 (Arabic heavy weights).
- Highlight words: `display:inline-block; padding:0 .28em; border-radius:.28em; line-height:1.3` in primary (ink text), secondary (white text) or grey in grey scenes. Check contrast; if primary is dark use white text on it.
- Text never sits on visuals; visuals never enter the text zone. Several spoken sub-parts in the text zone → crossfade, never stack.
- Badges may overlap the corner of their own card, never text.
- Background (base color, dot grid, drifting radial-gradient blobs in brand colors) is full-bleed; all content stays inside Vis/Txt.

## 4. Assets with Magnific
- SFX via `audio_sfx_generate` (1-2 s each, promptInfluence 0.6): fast airy whoosh, soft bubbly UI pop, vinyl record scratch stop, deep bass impact (2 s), smartphone notification ding, phone keyboard typing, short riser, crisp click. `creations_wait`. Save as `sfx_<name>.mp3`.
- Images that add punch, matched to the script (a real person in the scene, a 3D clay icon on white for a concept, a product shot). `images_generate` mode auto; 16:9 for cards, 1:1 for tiles.
- **If the sandbox cannot download from the Magnific CDN (proxy 403)**, route through the user's computer: ask once, `device_request_folder_access` for `~/Downloads`, open the first result URL in the built-in browser (`Claude_Browser__navigate`; `request_access` for the CDN host when asked, again before each JS call if needed), then in `javascript_tool` fetch each result path on that origin → blob → `<a download="name">` click (700 ms apart). Then `device_list_dir` + `device_stage_files` → `/mnt/user-data/uploads/Downloads/`. Running locally: download directly.
- Check each SFX with `volumedetect`; a silent one gets synthesized (mix.py already synthesizes `click`).

## 5. Build in Remotion
Setup: `npm i remotion@4 @remotion/cli@4 @remotion/renderer@4 @remotion/bundler@4 react@18.3.1 react-dom@18.3.1 @fontsource/cairo@5.1.0` (+ the brand's @fontsource font if different); copy `templates/src/*` → `src/`, `templates/*.mjs`, `mix.py`, `cues.json` → project root; logo, mark, images, `mix.wav` → `public/`.
Everything is driven by absolute time `t = useCurrentFrame()/FPS`; one `<Audio src={staticFile('mix.wav')}/>`.
Helpers already in the template: `eo`, `eio`, `sp` (spring), `Pop` (spring scale-in), `Up` (slide up + fade), `Side` (slide from side), `Scene` (time window + entrance + slow push-in), `Vis`, `Txt`, `T` (one nowrap line), `HL` (highlight word), `Live` (red LIVE badge), `Chip`, `al(hex, alpha)`.
- **Never use CSS `filter: blur` on large layers** (4x slower renders); glows are `radial-gradient(closest-side, c, c8C 45%, c00)`.
- Icons: inline stroke SVG. No emoji.
- Drawn lines: SVG `pathLength={1}`, `strokeDasharray="1 1"`, `strokeDashoffset={1-progress}`.
- Typing reveal: stepped `clipPath: inset(...)` (RTL reveals from the right).

Scene pattern library (implemented in the template; choose per beat, adapt copy and icons):
1. Hook: pulsing rings + slam-in icon circle, word slams from 1.5x with a short shake.
2. Choice / VS: two cards slide in from opposite sides on each word, VS circle pops between.
3. Open loop: two mini cards + glowing "?" circle with rotating dashed ring; highlight bar grows behind the key word.
4. Misconception (grey world): dull UI card (greyscale image, stuck progress bar).
5. Frustration: rotating loading ring, floating «z z z».
6. Isolation: 3x3 dashed seats, one solid user, vignette.
7. Brand snap: flash + impact, rings expand, white disc, logo scales in from blur, kicker + three brand color bars.
8. Stamp reveal: image card, grey shards fly out, badge stamps from 2.6x with a bass hit.
9. Progress: person card + stair bars rising one per beat.
10. Interaction: chat card (bubble + typing dots) then a dark code/app card with lines wiping in.
11. Reward: phone frame with checklist rows + notification sliding down (ding).
12. Equivalence / comparison: compact table card, one row per repeated word, "=" pops each time.
13. Morph: old icon → arrow → 3D image tile with corner badge + location chip.
14. Fork road (self-segmentation): roads draw, tags at branch ends, each branch lights while the other dims; condition chips in the text zone crossfade to the headline; badge or map pin lands on the chosen branch.
15. Quote: clean screen, symbol settles (elastic), lines fade up from blur, underline grows.
16. Undecided: big "?" bouncing with two icons orbiting.
17. CTA: comments sheet slides up, keyword types into the input, send taps; big keyword in the text zone.
18. Reward + end card: winding path vs straight glowing line to a flag, then end card: white disc + big logo + CTA pill.

## 6. Audio mix
- `cues.json` = `{t, n, v}` list: whoosh at every scene cut (t-0.08, .4), pop on reveals (.3-.45), click on highlights / "=", typing on code / keyword, ding on notifications, riser 0.7 s before the brand snap, impact on brand snap / stamp / end logo, scratch at 0 for a stop hook.
- `mix.py` normalizes SFX, places them at `min(v,0.45)*0.5` (keeps the opening and impacts from being too loud), ducks them up to 35% under the voice, fades out.
- After render: `ffmpeg -i out/reel_raw.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart final.mp4` → -14 LUFS.

## 7. Render and review
- Remotion needs a headless shell: locally let Remotion download it; in a cloud sandbox with Playwright browsers use `/opt/pw-browsers/chromium_headless_shell-*/chrome-linux/headless_shell` as `browserExecutable` (pass it as BROWSER=... node stills.mjs).
- Stills first (`node stills.mjs ...`, one late moment per scene) + ffmpeg `tile` contact sheet. Check: no text over text or visuals, no line near the edges, nothing in the bottom/right UI zones, Arabic shaping correct, brand colors readable. Fix and re-check.
- Full render: `node render.mjs` (h264, crf 17, concurrency 2) in the background with progress logs, then loudnorm.
- Never `pkill -f` with a pattern that matches your own shell command.

## 8. Deliver
- Send the MP4 to the user (and save it to their Downloads when their computer is linked).
- Short reply: scene/psychology highlights, generated assets used, audio level, and an invitation for timestamped changes.

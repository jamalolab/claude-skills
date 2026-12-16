# Style guide: what makes it look like Katana

Read this before changing motion, colour or type. These rules are why the template looks designed; breaking one usually makes the ad look like a generic template.

## Rhythm
- **Everything lands on the grid.** 120 BPM at 60 fps = 30 frames per beat (`BEAT`, `b(n)` in `theme.ts`). Word hits, colour flips, card slams and SFX sit on beats or half-beats. Off-grid hits feel sloppy even if the viewer can't say why.
- **One idea per beat.** One word, one flip, one card. If two things land on the same frame, one of them is noise.
- **Hit → short hold → next hit.** Words arrive in ~6 frames (fast, blurred), hold readable for most of the beat, leave in ~4 frames. The hold is what makes the word readable; don't eat it with long entrances.
- **Something changes at least every beat in the hook, at least every 1.5 s elsewhere.**

## Colour
- **One hero colour: the accent.** It owns full-screen flips, the highlight pill, the slash, the iris, the CTA pill and small dots. Nothing else gets a saturated colour.
- Three screen tones only: `dark` (BRAND.bg), `accent`, `paper`. Flip between them hard (one frame), never crossfade.
- Text on accent uses `C.onAccent` (picked by luminance). On paper use `C.ink`. On dark use white.
- Pick accents with enough punch on both dark and paper: neon green, orange-red, electric blue, hot pink, acid yellow work. Muddy mid-tones (dusty teal, beige) don't.

## Type
- Hero words: Alexandria 900 (Arabic + Latin), as big as the frame allows (`fitSize`). Tight letter-spacing on Latin caps (-0.04em).
- Supporting text: Almarai (Arabic) or Space Grotesk (Latin). UI details: JetBrains Mono, small.
- Only the hero word is huge. Supporting text stays small so the scale contrast reads.
- Arabic: never letter-space Arabic (it breaks the joins). Keep `direction: rtl` on Arabic lines.

## Motion
- **Smear, don't fade.** Moving words are drawn as ghost copies along their motion path (`Smash` → `ghosts`) plus directional blur. A plain opacity fade is the #1 tell of a cheap template.
- **Stretch and snap.** Words arrive stretched along their direction (`stretch`) and snap to normal on landing.
- **Camera punch on hits** (`Punch`): a small scale bump + jitter on the landing frame. Keep `amount` at 0.02–0.07.
- **Chromatic split** only on landings over dark backgrounds (`ca`), 2–4 frames.
- **Flash + glitch bars on cuts** (`Flash`), very short.
- Exits are faster than entrances and finish ≥2 frames before the scene ends.
- Idle things breathe (cards bob, logo pulses, dust drifts), so no frame is ever fully still.

## Finish layer (always on)
`Finish` = colour grade + scanlines + grain + vignette over everything. `Dust` and `Horizon` (a soft accent glow at the bottom) add depth on dark scenes. Don't remove them; they're what stops flat colour from looking like a slide.

## Sound
- Music is built on the same grid: hook hits, stutter, riser into the "done" stab, groove under the cards, heavy product hits, warm resolve.
- Each SFX lands ~2 frames **before** its visual (the brain perceives sound slightly early as in sync).
- Final loudness -14 LUFS (`tools/finish.mjs`).

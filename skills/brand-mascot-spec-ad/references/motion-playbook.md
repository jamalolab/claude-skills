# Stages 5 and 6: Motion playbook

All timings are from a finished ad at 30 fps and are already in `src/timeline.json`. Use them as a tested base, then fit them to your voice take.

## Pacing

| Scene | Frames | Length | What happens |
|---|---|---|---|
| Intro | 0 to 96 | 3.2s | Gesture, flash, fast action, landing with shake, slow-motion hold |
| Title | 86 to 192 | 3.5s | Three punch words (98, 114, 134), logo hit (158) |
| Deal 1 | 180 to 262 | 2.7s | Price lands 52 frames in |
| Deal 2 | 254 to 322 | 2.3s | Price lands 38 frames in |
| Deal 3 | 314 to 412 | 3.3s | "?" until the answer, lands 56 frames in |
| Collage | 402 to 478 | 2.5s | Everything together, headline hit at 440 |
| Rider | 472 to 574 | 3.4s | Main promise, timer enlarges |
| Door | 564 to 650 | 2.9s | Timer stops, second promise |
| End | 644 to 780 | 4.5s | Pose, logo, promise, CTA, credit |

Three principles in those numbers:

1. **Deal 2 is shorter than Deal 1.** Once the viewer knows the pattern, the ad can speed up. Then Deal 3 is longest because it holds the joke.
2. **The intro is about 3 seconds.** A longer character showcase is the most common reason this style feels slow. Show the mascot's attitude and move on.
3. **Something changes on every beat.** If nothing has moved or landed for about a second, the ad sags. Check for this when scrubbing.

## Retiming to your voice

1. Run `split_vo.mjs --write`.
2. Put each VO line at the start of its scene (`vo`).
3. Move the hits so they land on the stress word of the line: `priceLand`, `riderKey`, `subKey`, `cta`, `priceHiddenUntil`.
4. Stretch or shrink the scene spans. Keep each overlap unchanged, and move all later scenes and `total` by the same amount.
5. Move the matching entries in `sfx`, then run `npm run check`.

A common mistake is moving a scene and forgetting its sound effects. Keep them together.

## Choosing transitions

Set one per scene in `transitions`, naming how that scene leaves. Each one needs the outgoing and incoming scenes to overlap.

| Name | Overlap | Feels like | Good for |
|---|---|---|---|
| `slash` | 8 to 10 | Sharp and aggressive | Out of the intro. The cut line is drawn first |
| `shatter` | 10 to 12 | A big moment breaks | Once, right after the logo hit |
| `speedlines` | 6 to 10 | Fast and light | Repeated beats such as deal to deal |
| `whip` | 8 to 10 | Camera motion | Between footage shots |
| `flashzoom` | 6 | An energy burst | Into a very different look |
| `maskwipe` | 6 | The mascot takes over | Chapter changes, twice at most |
| `bands` | 6 to 10 | Graphic and clean | Into the end card |

Rules of thumb: use each big transition only once or twice, and reuse a small one for repeated beats so the repetition feels deliberate. Avoid plain cuts and fades between main scenes, since they make this style look unfinished. Match each transition with a sound in `sfx`, usually `whoosh` or `slash`.

The face on `maskwipe` is set in `brand.mascotFace`. Match the color and the eyes to your mascot, and choose `ears`. Replace the SVG in `MaskWipe` if your mascot has a very different head.

## Layout habits that prevent problems

- **Badges go beside the product, never over the copy.** The badge sits on the outer side of the product.
- **Text goes opposite the subject in footage.** Look at the actual frame, then set `side`.
- **Stack earliest scene on top.** The exit reveals the next scene underneath. `Ad.tsx` already does this, so keep that order if you add a scene.
- **Keep the punch word short.** At 230 px, about 8 Arabic characters fit comfortably. For long words, pass a smaller `size`.
- **Motion blur only on moving frames.** Blurring whole scenes multiplies render time.

## Sound map

Think of three layers:

- **Lead-ins** come before the visual: `riser`, `whoosh`. Start them a few frames early, so they peak on the hit.
- **Hits** happen on the frame: `impact`, `ching`, `slash`.
- **Sweeteners** come just after: `pop` 3 or 4 frames after a price lands, which makes the hit feel larger.

The riser with no music right before the rider, followed by `impact` and `moto`, is the biggest audio moment in the ad. If you only perfect one moment, make it that one.

## Changing the brand's look

- **Colors:** set the palette in `brand.config.ts`. `primaryDeep` should be dark enough for white text. `accent` needs strong contrast with `primary`, because text in the accent boxes uses `primary`.
- **Type:** change the font in `theme.ts`. Heavy weights are essential for punch words. For Arabic, pick a family with true Arabic weights rather than one synthesized from a Latin font.
- **Direction:** `direction: "ltr"` flips the card and end-card layouts and uses English copy. Review the stills, since words have different lengths.

## Other industries

The engine fits any offer-driven brand. Replace the deal card's job and keep the rhythm.

| Industry | Deal card becomes | Countdown becomes |
|---|---|---|
| Food delivery | Meal with its real price | Minutes to the door |
| Ride hailing | Route with a fare | Minutes to pickup |
| Fintech | Fee or rate you can source | Seconds to send, if published |
| E-commerce | Product with sale price | Days to delivery, or set `timer.enabled` to false |
| Telecom | Plan with data and price | Remove, or use activation time |

Without a time promise, set `timer.enabled` to `false`, and write the door scene's copy around your second promise.

## 9:16 versions

The template is built for 16:9. For vertical delivery, set the composition to 1080x1920 in `src/index.ts`, then rework the fixed positions in `scenes.tsx`: stack product above copy, and reduce the type sizes. Plan for this as a separate pass rather than a resize, and generate the footage shots vertically as well.

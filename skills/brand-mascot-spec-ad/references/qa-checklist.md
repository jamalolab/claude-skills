# Stage 7: QA checklist

Report results to the user honestly, including anything you could not check.

## Before a full render

- [ ] `npm run check` shows 0 errors
- [ ] Stills reviewed at each word hit, price land and transition midpoint
- [ ] Every entry in `brand.config.ts` has been replaced. Search for "BRAND", "YOUR NAME" and "منتج تجريبي"

Useful stills on the default timeline:

| Frame | Check |
|---|---|
| 62 | Landing and shake |
| 134, 158 | Boxed word, logo hit |
| 232, 292, 370 | Each price landed, badge clear of the copy |
| 340 | "?" visible, price hidden |
| 440 | Headline clear of the products |
| 262, 322, 412 | Speed-lines cover the cut with no flash of the wrong scene |
| 478, 650 | Mask wipe fills the screen edge to edge |
| 519 | Keyword away from the subject |
| 590, 615 | Timer stopped, second promise visible |
| 720 | End card complete, credit line readable |

## Facts

- [ ] Every price and promise matches the fact sheet and has a source
- [ ] Discount percentages match the prices
- [ ] Spoken numbers match the numbers on screen
- [ ] The brand name is spelled correctly everywhere, including the voice
- [ ] `specLine` is present on an unofficial ad, with the right names

## Picture

- [ ] Character looks the same in all shots
- [ ] Logos in footage are sharp and correctly spelled
- [ ] No text collides with other text, products or logos
- [ ] Arabic letters connect properly and punctuation sits on the correct side
- [ ] No black frames between scenes
- [ ] Contact sheet of the final file reviewed

## Sound

- [ ] Each VO line starts on its scene, with no lines overlapping
- [ ] Price sounds land with the price, not after it
- [ ] Voice stays clear over the music on phone speakers
- [ ] Music is licensed, and the placeholder beat is gone
- [ ] Final loudness normalized to about -14 LUFS

## Export

- [ ] 1920x1080, 30 fps, H.264, AAC
- [ ] Plays from start to finish outside the editor
- [ ] Ad length matches the plan

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Black flash between scenes | Scenes do not overlap | Extend the outgoing scene. `npm run check` flags this |
| Wrong scene visible during a transition | The overlap between the two scenes is too short for the movement | Overlays are centered on the outgoing scene's last frame. Extend that scene's span, and keep the next scene's start |
| A sound plays before or after the hit | SFX not moved with the scene, or leading silence in the file | Update `sfx`, and trim the file |
| Word appears in the wrong place or is cut off | Text too long for the size | Shorten it, or pass a smaller `size` |
| Arabic letters look disconnected | Font lacks Arabic glyphs | Use a family with Arabic support and load the `arabic` subset in `theme.ts` |
| Fonts differ between runs or fail to load | No network during render | Google Fonts load online. Stay connected, or host the font in `public/` |
| Asset error on render | Wrong path in `brand.config.ts` | Paths are relative to `public/`, with no leading slash. File names are case sensitive on some systems |
| Video clip shows the wrong moment | `from` is in frames at 30 fps, and the source has another rate | Convert the clip to 30 fps, or recalculate `from` |
| Colors look wrong or the build breaks | A color is not 6-digit hex | Template adds transparency by appending hex digits, so use forms like `#123C9C` |
| Render is very slow | Too many motion-blur frames | Keep blur on moving frames only. Test at `--scale=0.5` |
| Lines merge when splitting the VO | Silences are too short | Add `[pause]` tags to the script, or use `--gap 0.15` |
| Mix is silent | Nothing supplied to the mixer | Provide `--vo` and `--music`, or add files to `public/sfx` |
| Audio missing from the render | `brand.assets.audio` still null | Set it to `"mix.wav"` |

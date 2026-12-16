# Checks and fixes

## Check before delivering

Look at frames from the actual MP4, in both versions, at every beat:

- [ ] No word touches or crosses the frame edge
- [ ] Every spoken word appears, in order, spelled as in the script
- [ ] Names are correct
- [ ] Text does not sit on a face or on a busy part of an image
- [ ] No text in the same colour as what is behind it, particularly over `Starburst`, `Wipe` and photos
- [ ] Outlined words are thick enough to read
- [ ] Vertical: no important content in the top 150 px or bottom 170 px
- [ ] Media matches what the script is saying at that moment
- [ ] The end card holds for at least 1.5 s
- [ ] Render length matches the voice

Spot-check sync at frames just after a word's `t`. The word should have started and be mostly settled.

## Problems

| Symptom | Cause and fix |
|---|---|
| Word cut off at the edge | Lower `size`, or raise `font.charWidth` in the config |
| Row too wide in landscape | Lower sizes, or use two lines with `Center` |
| Word out of sync at sentence starts | Whisper placed it early. Use the `npm run silences` time |
| Render fails: `404` for a file | Name in `public/` differs from the code, or `audio.voice` / `audio.bed` / `SFX` points to a missing file |
| "Font failed to load" | Run `npm run fonts`, or fix the path in `config.font` |
| Font looks narrow or thin | The font lacks a width axis or that weight. Set `displayStretch`, `displayWeight` and `display.weight` to what the file has |
| Render timeout | Add `--timeout=120000`. Large images and clips are the usual cause, so resize them first |
| Render slow or machine struggling | Lower with `--concurrency=4` |
| Clip stutters or turns black | Re-encode to H.264 at 30 fps with `ffmpeg -i in.mp4 -an -r 30 -c:v libx264 -pix_fmt yuv420p out.mp4` |
| `npm run sheet` makes separate frames | No system ffmpeg, so the fallback is used. Fine for checking; install ffmpeg for one sheet |
| `silenceremove` or `tile` filter not found | Remotion's ffmpeg is reduced. Install a full ffmpeg |
| `Speech recognition library missing` | Run `npm run whisper:install` again. It must be repeated after a fresh `npm install` |
| Install warns about install scripts | Newer npm versions list packages with install scripts. The tested install rendered correctly with the warning |
| `remotion` errors after updating | Remotion packages must share one exact version. The template pins them |

## Testing a change quickly

- One frame: `npx remotion still src/index.ts KineticVertical out/test.png --frame=120 --overwrite`
- Draft speed: add `--scale=0.5` to a render
- Live editing: `npm run preview`
- Type check: `npm run typecheck`

# Sound

The aim is that a viewer feels the cuts without noticing the effects. If an effect sounds like an effect, it is too loud.

## Music bed

`tools/music.mjs` generates an original bed on the user's machine (kick, hats, bass, pad), so there is nothing to license. Shape it to the script in `timing/music.json`:

```json
{ "duration": 60, "bpm": 100, "sections": [[0, 8, 1], [8, 40, 3], [40, 54, 2.5], [54, 60, 1]] }
```

Each section is `[start, end, energy]`: 1 = pad only, 2 = pulse, 2.5 = pulse and hats, 3 = full beat. Match energy to the voice sections and drop it under sincere lines.

Then `npm run music` and set `audio.bed: "audio/bed.wav"` in the config. Default volume is 0.32. The user can supply their own licensed track at the same path instead.

## Effects

No effects are included. Three ways to get them, in order of quality:

1. **An ElevenLabs tool, if the user has one connected.** Ask first, because it spends credits. Use the text-to-sound model and generate one file each.
2. **The ElevenLabs website or another sound-effects source.** Give the user the list below and ask them to save the files to `public/sfx/`.
3. **No effects.** Voice and bed alone work fine, and an empty `SFX` list renders normally.

Prompts that work:

| File | Prompt |
|---|---|
| `whoosh` | soft cinematic whoosh, short, clean, no reverb tail |
| `swish` | fast subtle air swish for a text transition, very short |
| `reverse` | reverse whoosh building into a cut, one second |
| `impact` | deep sub bass impact, soft and tight, cinematic |
| `click` | clean UI click, soft, minimal |
| `pop` | soft bubble pop, short, gentle |
| `riser` | tension riser, one second, smooth, ending abruptly |
| `shimmer` | magical sparkle shimmer, airy, short |

Convert to WAV with those exact names.

### Clean them

Trim leading silence and even out peaks (not for `riser` or `reverse`, which should start quiet):

```bash
ffmpeg -i in.mp3 -af "silenceremove=start_periods=1:start_threshold=-45dB,alimiter=limit=0.7" public/sfx/name.wav
```

Do not add `afade=t=out:st=0`: it fades from the first sample and mutes the whole file. Filters beyond loudness may need a full ffmpeg install.

## The cue list

`src/sound.ts` holds `[start second, file name, volume]`.

| Moment | Effect | Volume |
|---|---|---|
| Ordinary cut | `swish` or `whoosh` | 0.10 to 0.16 |
| Pop-in, tile | `pop` or `click` | 0.12 to 0.16 |
| Medium hit | `impact` | 0.18 to 0.22 |
| The 4 or 5 biggest moments | `impact` | 0.28 to 0.34 |
| Sparkles | `shimmer` | 0.16 to 0.20 |
| Before a big cut | `riser` or `reverse` | 0.14 to 0.16 |

- Effects start 0.06 s early automatically, so the transient lands with the word.
- A `riser` or `reverse` starts about one second before its cut and ends on it.
- Not every word gets an effect. Leave gaps. About one per second is plenty.
- A hard impact on every beat is the classic mistake.

## Final loudness

`npm run finish` normalises to -14 LUFS for social platforms and leaves the video stream untouched. You cannot hear the result, so ask the user to listen, particularly to the balance between voice and effects.

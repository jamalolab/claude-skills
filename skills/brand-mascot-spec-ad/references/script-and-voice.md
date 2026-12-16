# Stage 4: Script, voice and sound

## The structure

Each line matches one scene, and the template's timeline already has a slot for each.

| Line | Scene | Job | Example shape |
|---|---|---|---|
| 1 | Title | Announce | "This week's offers are here!" |
| 2 | Deal 1 | Name and price | "<Product> for <price>!" |
| 3 | Deal 2 | Faster | "<Product>, <price>!" |
| 4 | Deal 3, setup | Create a question | "And <product>?" |
| 5 | Deal 3, payoff | The biggest number | "Only <price>!" |
| 6 | Collage | Widen from one offer to all | "Stronger offers every week!" |
| 7 | Rider | The main promise | "Your order arrives in 20 minutes!" |
| 8 | Door | The second promise | "And delivery is free, for a limited time!" |
| 9 | End | The action | "<Brand>. Download the app now!" |

Why it works: line 2 sets a pattern, line 3 speeds it up, and lines 4 and 5 break it with a question. That one pause is the most memorable moment of the ad, so the "?" stays on screen until the voice answers it. Set the frame in `priceHiddenUntil`.

## Word budget

The template holds a voice window of about 20 seconds, with sound and visuals carrying the intro and the end. Aim for **30 to 40 spoken words**. If you are over budget, cut words. Do not ask the voice to speak faster, because a rushed read stops sounding like an ad.

## Writing for the voice

- Use the dialect of the market. A Gulf offer read in a neutral news accent loses its energy.
- Write prices as spoken words, so the voice model cannot misread digits.
- Use the words the brand itself uses, from your fact sheet.
- Cut every line to its stress word, and put that word last. It is the word that lands on the hit.
- Read it out loud with a timer before generating anything.

### Spoken prices by dialect

Have a native speaker check the final script. These are starting points.

| Number | Gulf | Levantine | Egyptian |
|---|---|---|---|
| 11 | إحدعش | إحدعش | حداشر |
| 17 | سبعطعش | سبعتعش | سبعتاشر |
| 20 | عشرين | عشرين | عشرين |

Drop the decimals in speech when you can. The card shows "17.48", while the voice says the rounded number with "only" or "for". Make sure this stays honest: never say a lower number than the card shows.

### Full example (fictional brand and products)

With emotion tags for a voice model that supports them:

```text
[excited] [shouting] عروض الأسبوع… وصلت! [pause]
[excited] سائل الغسيل… بسبعطعش ريال! [pause]
منظف الحمام… بإحدعش! [pause]
[playful] والجبنة؟ [short pause] [excited] بأربعة ريال بس! [pause]
كل أسبوع… عروض أقوى! [pause]
[confident] وطلبك يوصلك… في عشرين دقيقة بس! [pause]
[excited] والتوصيل مجاني… لفترة محدودة! [pause]
[confident] براند… حمّل التطبيق الحين!
```

English version of the same shape:

```text
[excited] This week's deals… are here! [pause]
[excited] Laundry liquid… just seventeen! [pause]
Bathroom cleaner… eleven! [pause]
[playful] And the cheese? [short pause] [excited] Only four! [pause]
Every week… bigger deals! [pause]
[confident] And your order arrives… in twenty minutes! [pause]
[excited] With free delivery… for a limited time! [pause]
[confident] Brand… get the app now!
```

The `[pause]` tags matter: they create the silences that `split_vo.mjs` uses to cut the lines apart.

## Choosing a voice

Test two or three voices on line 5 only, since that is the hardest line, before generating the whole script. Choose a voice that:

- belongs to the right dialect, confirmed by listening rather than by the label
- has natural energy at high intensity without shouting artifacts
- holds its pitch at the end of a phrase

Use a licensed voice from your voice tool's library, under terms that allow this use. Do not clone a real person without their permission.

## Splitting the take

```bash
node scripts/split_vo.mjs vo/take.mp3 --write
```

The output should show one segment per script line. If lines merge, lower the gap with `--gap 0.15`. If breaths create extra segments, try `--noise -32`. Then set the frames in `vo`, where each entry is `[segment index, start frame]`.

## Sound effects

One sound per prompt, one short take each. Prompts that work:

| File | Prompt |
|---|---|
| `whoosh` | fast cinematic whoosh |
| `slash` | katana slash, sharp metallic |
| `impact` | deep cinematic impact, short tail |
| `shatter` | glass shatter, short |
| `pop` | bubble pop, bright |
| `ching` | cash register ching |
| `tick` | fast digital counter ticks |
| `riser` | short tension riser |
| `moto` | motorcycle passing fast |
| `shimmer` | sparkle shimmer |
| `zip` | cartoon zip |

Avoid synthesized placeholders in the final version: they sound cheap, and that is the first thing a viewer notices.

Trim the silence at the start of each file, or every hit lands late:

```bash
ffmpeg -i in.wav -af silenceremove=start_periods=1:start_threshold=-40dB public/sfx/whoosh.wav
```

## Music

Use a licensed track at 120 to 130 BPM with a clear kick. Generated voice tools and sound-effect tools usually cannot make it. `mix.mjs --placeholder-beat` builds a rough beat so you can judge timing in drafts. Replace it before delivery, and remember the mixer mutes the music during `beat.breakAt`. That silence under the riser makes the next hit feel bigger.

## Mix levels

`scripts/mix.mjs` starts with voice 1.0, effects 0.55, music 0.42, and ducks music by 55 percent under the voice. If the voice is hard to hear, lower the music before you raise anything else. Listen on phone speakers as well as headphones, since that is how most people will hear it.

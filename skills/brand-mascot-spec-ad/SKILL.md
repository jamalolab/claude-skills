---
name: brand-mascot-spec-ad
description: "Build a premium 16:9 mascot ad (about 26 seconds) for a real or fictional brand: a mascot derived from the logo, an AI intro shot, kinetic one-word-per-beat type, product deal cards with live price drops, a countdown motif, voiceover, frame-timed sound effects and designed transitions, rendered with Remotion. Use whenever the user wants a spec ad, a portfolio ad, a mascot or character ad, a delivery or grocery app promo, or a fast retail offer video, in Arabic or English, even if they only name a brand and say 'make an ad for it'."
---

# Brand Mascot Spec Ad

Takes a brand from research to a finished MP4. The result is a fast offer-style ad: mascot intro, punch words, three deal cards, a delivery or time promise, and a clear end card.

Reply in the user's language. Be direct and critical: if a shot, line or transition is weak, say so and propose the fix.

## Files in this skill

| Path | Use it for |
|---|---|
| `references/brand-brief.md` | Stage 1: research, fact sheet, go or no-go |
| `references/prompts.md` | Stages 2 and 3: every image and video prompt, and how to fix bad generations |
| `references/script-and-voice.md` | Stage 4: script formula, word budget, spoken prices, voice choice |
| `references/motion-playbook.md` | Stages 5 and 6: pacing data, transition choice, retiming, sound map, other industries |
| `references/qa-checklist.md` | Stage 7: pre-delivery checks and a troubleshooting table |
| `assets/remotion-template/` | The working project. Runs with labelled placeholders before any asset exists |

Read each reference when its stage starts, not all at once.

## Non-negotiable rules

1. **Verified claims only.** Every price, promise and offer needs a source the user can open: the brand's site, app or official posts. If it cannot be sourced, it does not go in the ad. Never invent an offer.
2. **The mascot comes from the logo.** Colors, eye style and signature gesture come from the brand. Reject any design that resembles a known character, and regenerate.
3. **Unofficial work is labelled.** Unless the brand commissioned or approved the ad in writing, the end card keeps `specLine`: "Spec ad concept by <creator>: not an official <brand> advertisement". Ask the user for the credit name. Never make up a name.
4. **Spec ads are for portfolios.** Do not present one as real advertising, do not run it as paid media, and do not imply endorsement. Trademarks belong to their owners. If the user wants to publish commercially, tell them they need the brand's permission. This is general guidance, not legal advice.
5. **Ask before spending.** Image, video and voice generation use the user's paid credits. State what you are about to generate and wait for a yes.
6. **The user signs in themselves.** Never enter or ask for passwords or API keys. If a tool needs a login, the user does it.

## Approval gates

Stop and get a clear yes at each gate. Reworking later stages is what wastes credits.

| Gate | User approves |
|---|---|
| A, after stage 1 | Brand, fact sheet with sources, offers |
| B, after stage 2 | Mascot design, before any pose or video |
| C, after stage 4 | Script and voice, before final mix |
| D, before stage 6 full render | Stills from the assembled ad |

## Stage 1: Research and brief

Follow `references/brand-brief.md` and fill in its fact sheet. Pick the market where the brand actually operates. Extract the palette from the logo file instead of guessing:

```bash
node scripts/sample_colors.mjs public/img/logo.png
```

If the user has a reference ad, analyze its pacing first:

```bash
node scripts/contact_sheet.mjs reference.mp4 --fps 8 --cuts
```

**Gate A.**

## Stage 2: Mascot and poses

Use the prompt templates in `references/prompts.md`.
1. Generate a character sheet.
2. Run the logo-tie pass. Prefer matte, simple surfaces: fur and fine detail flicker in AI video.
3. **Gate B.** Crop the chosen version and attach it to every later prompt as the reference image.
4. Generate the poses on a flat grey background: logo gesture, jump, landing, sprint, holding the bag, end-card lean.
5. Remove backgrounds with any tool the user prefers. Crop to the subject.

## Stage 3: AI shots

The intro is the logo's signature gesture, turned into action. Optional real-world shots: a rider at night, and a doorstep handover.

For any fast action, use a video mode that takes **both a start frame and an end frame**. A start frame alone lets the model drift to a different character mid-action. This is the most common and most expensive mistake.

The prompts were built with Nano Banana and Google Flow. Any image and video models that accept reference images and start and end frames will work. Check the current cost with the user first.

## Stage 4: Script, voice and sound

Follow `references/script-and-voice.md`. Keep it to short lines, about 30 to 40 spoken words for the 20-second voice window, with prices written as spoken words in the target dialect. **Gate C.**

Split the take into lines and write the result to the timeline:

```bash
node scripts/split_vo.mjs vo/take.mp3 --write
```

Then set each line's start frame in `vo` inside `src/timeline.json`.

Sound effects go in `public/sfx/` under the names listed in `public/README.txt`. Generate one sound per prompt, and trim leading silence or every hit lands late. Music must be licensed, 120 to 130 BPM, trap or hip-hop energy.

## Stage 5: Assemble in Remotion

Copy `assets/remotion-template/` to a new project folder, then:

```bash
npm install
npm run preview
```

The ad plays immediately with placeholders. Then replace content in this order:

1. `src/brand.config.ts`: colors, assets, deals, all copy, timer, `specLine`, `direction`. This is the only file a normal project needs to touch.
2. `src/timeline.json`: hits and scene spans, to match the real voice take. Transitions are also chosen here, per scene: `slash`, `shatter`, `whip`, `flashzoom`, `speedlines`, `maskwipe`, `bands` or `none`.
3. `src/scenes.tsx` and `src/transitions.tsx`: only if the concept needs a new scene.

After each timeline edit:

```bash
npm run check
```

Read `references/motion-playbook.md` before changing timing. Adjacent scenes must overlap, because the outgoing scene exits over exactly that overlap.

## Stage 6: Mix and render

```bash
node scripts/mix.mjs --vo vo/take.mp3 --music music/track.mp3
```

Use `--placeholder-beat` instead of `--music` for drafts only. Set `brand.assets.audio` to `"mix.wav"`.

Check stills at key frames before committing to a full render. **Gate D.**

```bash
npx remotion still src/index.ts BrandMascotAd out/f232.png --frame=232
npm run render
ffmpeg -i out/ad.mp4 -af loudnorm=I=-14:TP=-1:LRA=11 -c:v copy -c:a aac -b:a 192k out/final.mp4
```

The render takes minutes, so run it in the background when your environment allows that.

## Stage 7: Verify, then deliver

Run the whole of `references/qa-checklist.md`. At minimum, inspect a contact sheet of the final file, because this is where overlapping text and bad cuts show up:

```bash
node scripts/contact_sheet.mjs out/final.mp4 --fps 3
```

Fix what you find and render again. Report what you checked and anything still unverified, such as audio you could not listen to.

## Requirements to state up front

- Node.js and ffmpeg on the user's machine.
- Paid access to an image and video generator and a voice tool. Credits are not included.
- Remotion is free for individuals and for-profit companies with up to 3 employees. Larger companies need a Remotion company license: see remotion.dev/license.

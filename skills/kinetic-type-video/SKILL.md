---
name: kinetic-type-video
description: Produces a kinetic typography video from a script to finished MP4 in 16:9 and 9:16, where every spoken word lands on screen in sync with the voice, using Remotion, an emotion-tagged voiceover, word-level timing, sound effects and a music bed, in the user's own brand colours and fonts. Use this skill whenever the user wants a kinetic type or motion typography video, a personal intro, brand manifesto, showreel opener, product promo or "who we are" video driven by big animated words, wants words on screen timed to a voiceover, wants to recreate a text-driven motion style from a reference, or asks to write a voiceover with emotion tags and build a video from it, even if they only paste a script and a reference clip.
---

# Kinetic Type Video

Output: a video where each spoken word appears at the moment it is said, in short scenes of 0.7 to 2 seconds with hard cuts and motion blur. Two files: 1920x1080 and 1080x1920.

Reply in the user's language. Work stage by stage, and stop where a stage says to stop, because the user supplies files between stages. Skip stages they have already done, such as a voice file they already have.

Paths below are relative to this skill's folder unless they start with `public/`, `src/`, `tools/`, `timing/` or `out/`, which are inside the video project.

## Before starting

Collect these. Ask only for what is missing, all at once:
- the script, or the topic to write one from
- brand colours as hex values, and brand name with a short tagline. Do this first: colours changed after the render mean a full re-render.
- a font, if they have one. The default is Archivo Wide Black, the heavy wide look this style depends on.
- real media for the video: portrait, photos, short clips. Real clips look far better than stills, so ask for them.
- a reference video, if they have one

If the script is not in a Latin-script language, read the language limits in `references/design-system.md` and tell the user before going further.

## 1. Voiceover

Read `references/voiceover.md`. Turn the script into a paste-ready text with emotion tags, a section and mood table, and voice settings. Keep the user's words: add tags and pacing, and ask before rewriting a line.

Then **stop** and ask for the audio file. A user who has an ElevenLabs tool connected can have you generate it; check with them first, because it spends their credits.

## 2. Create the project

```bash
node <skill folder>/scripts/new-project.mjs <project folder>
```
```bash
npm install
```

Run install inside the project. If the user has an earlier project from this skill, you can copy its `node_modules` instead of downloading again. Put the voice at `public/audio/vo.mp3`.

## 3. Word timing

```bash
npm run whisper:install
```
```bash
npm run transcribe -- public/audio/vo.mp3
```
```bash
npm run silences -- public/audio/vo.mp3
```

This writes `timing/words.json`. The first run downloads a speech model of about 280 MB, which later projects reuse. If the user already has a local whisper install with word timestamps, use it and save the same format.

Correct the result before using it:
- Whisper often places the first word after a pause too early. The `silences` output shows where speech really resumes. Trust it for sentence starts.
- Fix misheard names and terms against the script. The script is the source of truth for spelling.
- For languages other than English add `--model Xenova/whisper-base --language <name>`.

Without a voice file, for a music-only video, write the timing by hand from the music's beat.

## 4. Look

If there is a reference, build a contact sheet and study it for type, entrances and props:
```bash
ffmpeg -i ref.mp4 -vf "fps=1/2,scale=384:-1,tile=6x6" -frames:v 1 sheet.png
```
Take the motion language from the reference, never its branding, footage or text. The user's colours always win over the reference's.

Edit `src/config.ts`: brand, colours, font, `video.duration` (last word + about 1.5 s), `audio.voice`. Read `references/design-system.md` for the colour logic and custom fonts.

## 5. Media

Copy media to `public/media/`. Trim clips to about 2.5 s at 30 fps without sound first. Look at every file before placing it, because file names lie.

## 6. Build scenes

Read `references/scene-recipes.md`, then rewrite `src/Scenes.tsx`, replacing the demo:
- One `Beat` per script line or phrase. Each beat's `to` equals the next beat's `from`.
- Every `t` comes straight from `timing/words.json`, in absolute seconds. Every spoken word appears, in spoken order.
- Rotate backgrounds `dark` / `accent` / `light` for rhythm, and vary entrances. Vary sizes hard: one huge word beats three medium ones.
- Every absolute position needs both layouts: `V ? vertical : landscape`.

Check quickly with stills before a full render:
```bash
npx remotion still src/index.ts KineticLandscape out/test.png --frame=120 --overwrite
```

Show a draft to the user before investing in sound.

## 7. Sound

Read `references/sound.md`. Generate the music bed with `npm run music`, source the effects, list cues in `src/sound.ts`, and set `audio.bed` in the config. Sound must sit under the voice. Effects that are too loud are the most common way this style goes wrong.

## 8. Render and verify

Run both in the background; each takes a few minutes.
```bash
npm run render:land
```
```bash
npm run render:vert
```

**Look at the result before delivering.** Build sheets and read them:
```bash
npm run sheet -- out/landscape.mp4
```
```bash
npm run sheet -- out/vertical.mp4
```

Go through the checklist in `references/troubleshooting.md`. Fix, re-render, and look again. Then finish the loudness and name the files:
```bash
npm run finish -- out/landscape.mp4 <Name>_16x9.mp4
```
```bash
npm run finish -- out/vertical.mp4 <Name>_9x16.mp4
```

Tell the user plainly what you checked by eye and what you could not check, since you cannot hear the mix. Ask them to listen to it.

## Licensing to mention

On first use, tell the user once: Remotion has its own licence, free for individuals and small teams and paid for larger companies. They should check it at remotion.dev/license. Media, voices and music they add remain their responsibility. Details are in `THIRD_PARTY_NOTICES.md`.

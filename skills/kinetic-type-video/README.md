# Kinetic Type Video

A skill for Claude Code that takes a script to a finished kinetic typography video: big animated words that land in sync with a voiceover, in your brand colours, in 16:9 and 9:16.

## What you get

- A guided workflow: voiceover script with emotion tags, word timing, scene building, sound, render, visual checks
- A video engine you set up with one file for colours, fonts and brand
- 7 word entrances and 15+ animated elements, with automatic layouts for both formats
- Automatic readability: text stays legible on any palette
- A generator for original, royalty-free music beds
- Local word timing, so your voice file stays on your machine

## What you need

- **Claude Code** with a plan that can run it
- **Node.js 18 or newer**, with **about 1 GB of free disk space** per project, plus about 280 MB once for the speech model
- A **voice file**. Any source works; the skill writes the text in the format ElevenLabs v3 uses
- Optional: an **ElevenLabs** account for sound effects, and **ffmpeg** for contact sheets

Tested on Windows 11 with Node 24 and npm 11. Written to work on macOS and Linux, but not tested there yet.

## Install

Unzip so that this folder sits at:

| System | Path |
|---|---|
| Windows | `C:\Users\<you>\.claude\skills\kinetic-type-video\` |
| macOS / Linux | `~/.claude/skills/kinetic-type-video/` |

`SKILL.md` must be directly inside that folder. Then start a new Claude Code session.

## Use it

Tell Claude what you want, in your own language:

> Make me a kinetic typography intro video. Here is my script: ... My brand colours are #101820 and #FF4D00.

Claude writes the voiceover text and asks for the audio. Generate it, give Claude the file, and it continues to the finished videos. Rendering takes a few minutes per format. Claude can check frames by eye but cannot hear, so listen to the mix yourself before publishing.

Try it without a script first: ask Claude to "create a kinetic type project and render the demo with my colours".

## Limits of this version

- **Latin-script languages only.** Arabic, Hebrew and other connected or right-to-left scripts are not supported. Other alphabets need your own font and are untested.
- Sound effects are not included. See `references/sound.md` for how to get them, or go without.
- This is a template and workflow rather than a one-click tool. Quality depends on your script, voice and media.

## Licences you are responsible for

**Remotion, the video engine, is not included in this package and is not free for everyone.** It is installed from npm on your machine under its own licence. At the time of writing it is free for individuals, non-profits and companies of up to 3 people; larger companies need a paid licence from Remotion. Client work can count too. Check the current terms at https://remotion.dev/license before using this commercially.

You also need rights to the voices, media, fonts and music you add, and your voice provider's plan must allow commercial use. See `THIRD_PARTY_NOTICES.md`.

## Support

Open an issue at https://github.com/jamalolab/claude-skills/issues.

Include your operating system, Node version (`node -v`), and the full error text.

## Licence

MIT, see `LICENSE.txt`. Third-party software and fonts keep their own licences.

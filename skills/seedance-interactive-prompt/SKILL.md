---
name: seedance-interactive-prompt
description: >
  Interactive Seedance 2.0 prompt builder. Use whenever the user gives a short, one-line video/shot idea (e.g. "car racing shot by fpv drone", "a football player scoring a goal", "a content creator entering his room and writing a script") and wants it turned into a full cinematic Seedance prompt. Trigger on phrases like "prompt for Seedance", "write a Seedance prompt", "build a shot", "make a scene where...", "turn this into a prompt", or any bare video-idea sentence with no camera/lighting/format detail. ALWAYS ask tappable multiple-choice clarifying questions via the ask_user_input_v0 tool FIRST — never generate the prompt straight off the short idea. Ask in batches of up to 3 questions, using options tailored to the specific subject (not generic placeholders), until tone, format, lighting, camera movement, shot size, action/moment focus, speed, and audio are all resolved. Only then output the final structured Seedance prompt in a single code block.
---

# Seedance Interactive Prompt Builder

Turn a short, one-line video idea into a fully directed, professional Seedance 2.0 prompt — by first interviewing the user with tappable multiple-choice questions, then assembling a structured block-format prompt.

**Output: always a single standalone prompt in a code block, after elicitation is complete.**

---

## WORKFLOW

1. **Read the short idea.** Identify the subject, action, and setting, plus anything already specified (e.g. "FPV drone" already answers camera type; an `@image` reference already answers appearance).
2. **Elicit the missing details** using `ask_user_input_v0` (see ELICITATION below) — never skip this step, even if the idea sounds simple.
3. **Write the prompt** using the BLOCK STRUCTURE below, folding every answer into the block it belongs in.
4. **Tag assets** if the user supplied `@image`/`@video`/`@audio` references.

---

## ELICITATION (do this before writing anything)

Never build the prompt straight off a short idea — the model fills any unstated gap on its own, usually not the way intended. Always close the gaps in conversation first, using `ask_user_input_v0`'s tappable multiple-choice questions, not open-ended text questions.

**Core categories to resolve** (skip any the user's short prompt already answered):
- **Tone** — Cinematic, commercial/ad, sports broadcast/documentary, slow-motion dramatic, raw/handheld — tailor the exact wording to the subject.
- **Shot count / format** — One continuous shot, 2–3 cuts, timed multishot with hard cuts.
- **Timing / lighting** — Morning (soft light), afternoon (hard sun), golden hour, night — worded for the scene's setting.
- **Camera movement** — 3–4 concrete options specific to the action. Examples:
  - Vehicle/chase subject: "fast chase alongside," "diving/swooping through obstacles," "orbiting," "low racing-line."
  - A person: "tracking behind as they enter/move," "push-in close-up," "handheld dynamic," "static wide."
  - Sports action: "low tracking alongside run-up," "orbit around the key action," "push-in close-up," "handheld dynamic."
- **Shot size / FOV** — Wide/establishing vs. medium vs. close-up/detail-on-action, worded for the scene.
- **Moment / action focus** — Which beats are covered, e.g. "just the key action" vs. "full sequence including aftermath/celebration/etc."
- **Speed / timing of action** — Real-time throughout vs. slow-motion on one specific beat (name the beat as an option, e.g. "slow-motion on the kick," "slow-motion on ball flight into net").
- **Audio** — Ambient only, background music, specific diegetic sound, or no audio notes needed.

**Mechanics:**
- `ask_user_input_v0` caps at 3 questions per call. First batch: the 3–4 most scene-defining categories (usually tone, setting/location if unclear, camera movement, and format). Second batch (if needed): remaining categories (moment focus, speed, shot size, audio).
- Each question needs 2–4 short, mutually exclusive, single_select options written specifically for this shot's subject matter — never generic or copy-pasted from a different scene type.
- Do not re-ask anything already answered by the user's original prompt or by an explicit instruction earlier in the conversation.
- After the second batch, if the shot is now fully specified, go straight to writing the prompt. Only ask a third round for a genuinely load-bearing gap (e.g. unresolved `@image`/`@video` asset tags, or the user explicitly asking for more questions).
- If the user asks for a specific number of questions or another round, follow that instruction over the default batch sizes.

---

## ASSET TAGGING

Reference image (`@tag`) sets **appearance and identity**. Text sets **what happens** and locks critical details. Both are required when references exist.

- If the user specifies tags as `@tag_name`, use those.
- If no tags are specified, name them by load order of supplied assets: `@image1 @image2 ...`, `@video1 @video2 ...`, `@audio1 @audio2 ...`.
- Keep the character/object description minimal in the prompt text — long appearance text conflicts with the image reference and degrades it. State small critical details (logos, text, exact color) in words even if visible on the reference, since the model can drop them.
- Never place an `@tag` in a shot where that object/character is not present — the model will try to force it into frame.

---

## PROMPT STRUCTURE

Write blocks in this order — context and references first, then space and timing, then action and physics, then descriptive-style blocks in their home positions, then a technical-style suffix at the end. Use only the blocks the shot needs; drop the rest.

```
SCENE CONTEXT
[1–2 sentences: what happens, where, when. Geo-positions of characters.]

ACTIVE REFERENCES
[@tag + minimal anchor of critical details + "100% matches the reference." Omit if no assets.]

LOCATION MAP
[Foreground / midground / background, where the camera is, where light comes from, movement paths. Naturalistic color can live here.]

FIRST FRAME / BLOCKING
[Who/what is where in the first frame: positions, orientation, gaze. Composition rule for this scene.]

FORMAT MODE
[Single continuous shot — "one continuous shot, the camera does not cut on its own."
 OR sequence of cuts, no timecodes — "CUT 1 … CUT 2 … CUT 3."
 OR timed multishot — explicit HARD CUTs at stated seconds.]

OPTICS
[Shot size + FOV in degrees (use the anchor table below) + lens/optical character. For multishot: "no drift mid-segment" per segment.]

CAMERA
[Operator behavior: height, distance, movement, focus, motivation for every move. Place this block 3rd among the core layers — moved to the end, FOV gets ignored; moved to the front, it conflicts with identity.]

ACTION
[Events at the precision the shot needs, in km/h for speed. Camera motion and subject motion stated separately.]

PERFORMANCE        (when acting/emotion matters)
[Muscle-level emotion, eye-line, catch-lights, breath, pore-level detail — never labels like "he is sad."]

PHYSICS
[Mass, inertia, contact shadows, fluids, particles, deformation — stated physically, e.g. "fabric ripples," "net billows."]

LIGHTING
[Source, direction, exposure, white balance in Kelvin (3200K/4000K/5600K/8500K), fixed for the scene — priority block.]

COLOR GRADE        (only when the grade is strong/stylized; otherwise fold into LOCATION/LIGHTING)
[Palette as material + light beam + compositional role, never a flat list of colors.]

WARDROBE           (when costume matters)
[Material + condition, scene-logical.]

AUDIO
[Only the needed sound / line / music note, or omit the block entirely if "no audio notes needed."]

STYLE              (technical-style suffix)
[Overall look in words: photoreal, grain character, format — no director or equipment names.]

OUTPUT SETTINGS    (when format must be pinned)
[Resolution (e.g. 4K), real-time vs. slow-motion per segment, anamorphic if relevant.]

POSITIVE LOCKS
[Short fixers against likely failures, stated positively, restating critical continuity once: identity/appearance, prop/location consistency, cut count, lighting/time-of-day staying constant.]
```

---

## OPTICS — FOV ANCHOR TABLE

Use only these discrete degree values in the prompt text (never mm, never arbitrary numbers):

| FOV | Purpose | When |
|-----|---------|------|
| 180° | spherical distortion | POV, dream-state |
| 107° | architectural ultra-wide | huge interiors, epic establish |
| 84° | wide | establish, group blocking, intimate wide on a close face |
| 63° | observational | wide observation, medium chase framing |
| 47° | neutral human perspective | universal establish, medium shots |
| 29° | portrait compression | medium-isolate, dialogue bust |
| 18° | natural portrait | close-portrait, identity-preserving |
| 12° | tele-detail | hands, objects, detail-on-wide |
| 8° | extreme compression | observation, broadcast, sports-from-a-distance |

---

## PROMPTING RULES

- **Positive phrasing only.** Describe what should happen, never what to avoid. ❌ "does not fall backward" → ✅ "stays upright, feet planted."
- **Speeds in km/h.** ❌ "fast/slow" → ✅ "moves at 40 km/h," "camera pans at 5 km/h."
- **Atmosphere in percent/meters.** ❌ "light fog" → ✅ "fog density 40%," "haze visible at 15 meters depth."
- **Scale via human-height comparison.** ❌ "huge" → ✅ "stands as tall as four humans stacked head to toe."
- **Left/right is from the camera's point of view.**
- **Environment interaction stated physically.** Rain runs down hair, wind moves fabric, suspension dips under load.
- **Emotion through muscle movement, not labels.** ❌ "he is angry" → ✅ "knuckles whiten on the wheel, jaw sets."
- **White balance in Kelvin**, fixed within a scene, matched to the mood.
- **No director names, no signature-work references, no camera/lens/equipment model names** — describe the look, not the gear.
- **Color** tied to material + light beam + compositional role, never a flat list ("red car, blue sky").
- **Background stated in layers**: foreground / midground / background, described separately.
- **English prompts only.**

---

## CONTEXT ISOLATION

Each generation is a blank slate with no memory of previous shots — a prompt is a sealed, single-shot document. Do not carry in scene numbers, script headings, summaries of prior scenes, unused tags/characters, or "as above / continues" phrasing.

---

## CHECKLIST (before delivering each prompt)

- Did elicitation happen first, via `ask_user_input_v0`, with options tailored to this specific subject?
- All blocks present in order, only the ones this shot needs?
- `@tag`s named correctly and only placed in shots where that subject is present?
- Everything phrased positively, no "does not X"?
- Speeds in km/h, atmosphere in %/meters, scale via human-height comparison?
- FOV pulled from the anchor table, not arbitrary degrees or mm?
- CAMERA block placed 3rd among the core layers?
- White balance stated in Kelvin?
- Color described as material + light + role, not a flat list?
- Emotion shown through muscle movement, never labels?
- POSITIVE LOCKS restate the shot's critical continuity once, at the end?

# Stages 2 and 3: Image and video prompts

Replace everything in angle brackets. Attach the chosen character image to every prompt after the first two.

## 1. Character sheet

```text
3D character design sheet of an athletic anthropomorphic <animal or figure> delivery hero, premium stylized 3D (high-end animated feature meets sportswear commercial), lean sporty build, confident smirk, slightly mischievous, <primary brand color> sports jacket, sneakers, crossbody bag, turnaround showing front, 3/4, side and back views, plain grey seamless background, even studio lighting, not a children's toy
```

Generate a few options. Choose by silhouette and attitude, not by surface detail, because the next pass replaces the detail.

## 2. Logo-tie pass

This pass makes it the brand's character rather than a generic one. Attach the logo and the chosen sheet.

```text
Edit this character so it clearly belongs to the attached logo. Head: pure <logo main color> matte vinyl with simple clean surfaces. Eyes: <eye style from the logo, for example solid glossy black with simple lids, no iris, no lashes, no eyebrows>. Use <secondary brand color> on the pants and bag. Keep the same proportions and the same pose. Must NOT resemble any existing animated character or franchise mascot. No fur, no fine texture.
```

**Why matte and simple:** simple surfaces hold steady in AI video, and fur flickers from frame to frame.

**Reject and redo if** it looks like a character you could name, if it gets makeup, eyeliner or expressive brows, or if it reads as cute rather than the attitude you chose.

Crop the winning version into one image. This is the character reference for everything that follows.

## 3. Poses

Use this template and change only the pose line. The flat background and missing floor shadow make cutouts clean.

```text
Same exact character as the reference image, same outfit, same colors, same proportions. <POSE>. Full body in frame with space around it, flat solid grey #8C8C8C background, no floor, no shadow on the ground, even soft studio light, premium stylized 3D.
```

| File | Pose line |
|---|---|
| Logo gesture | `performing the signature gesture of the logo: <describe it>` |
| Jump | `mid-air hop, knees up, full of energy` |
| Landing | `landing crouch, one hand touching the ground, looking up at camera` |
| `sprint.png` | `full sprint seen from the side, leaning forward, running toward the left of frame` |
| Watch | `checking a wristwatch, then a confident glance at camera` |
| `bag.png` | `holding up a branded bag in one hand, winking` |
| `lean.png` | `relaxed lean with arms crossed, standing as if against a wall, confident` |

Generate the sprint in both directions if the layout may flip for an LTR ad. Before accepting each pose, compare the jacket details, eye shape and body proportions with the reference.

## 4. Intro shot

Recompose both frames on a solid brand-color background first. Then use start and end frames:

- **Start frame:** the logo gesture pose.
- **End frame:** the landing pose.

```text
The same character performs one fast athletic move from the first frame to the last frame: <describe the move, for example releases from the top of frame, flips once in the air and lands in a crouch>. Camera locked. Solid <brand color> background. Clean, weighty motion with a hard landing. The character keeps the same design throughout. No extra characters, no text, no background changes.
```

Generate at 16:9. You only need about 3 seconds of the result, because the edit speeds it up and picks the best parts.

## 5. Real-world shots (optional)

Edit the brand logo into the first frame first. Asking a video model to invent a logo gives you a misspelled one.

**Rider at night**
```text
Cinematic night shot, a delivery rider in a <brand color> jacket on a motorcycle with a branded delivery box, riding through <city of the target market>, skyline lights behind, shallow depth of field, tracking camera moving with the rider, realistic, the logo on the box stays sharp and unchanged. Natural motion. No text overlays.
```

**Doorstep handover**
```text
Close shot at a home entrance at dusk, warm light from the doorway, a hand in a <brand color> sleeve passes a branded bag full of groceries to a customer's hand, slow natural motion, realistic, shallow depth of field, the logo on the bag stays sharp and unchanged. No faces, no text overlays.
```

Showing hands only avoids uncanny faces and keeps the shot usable. Dress and setting should fit the target market.

**Leave room for text:** keep the subject to one side of the frame. The template places the keyword on the opposite side and darkens that side.

## When a generation goes wrong

| Problem | Cause | Fix |
|---|---|---|
| Character changes mid-action | Start frame only | Use start and end frames, both with the same character on the same background |
| Face flickers or melts | Too much surface detail | Go back to the matte version, and simplify the outfit |
| Logo is misspelled or warps | The model is inventing it | Put the real logo in the first frame by image edit, and keep it large and flat on the surface |
| Extra limbs during fast moves | The move is too complex | Describe one move only, shorten the distance, and cut around the bad frames in the edit |
| Background drifts | Too many instructions | Use "camera locked" and a solid background, and composite the background in Remotion if needed |
| Pose drifts from the reference | Reference was not attached | Attach the cropped character image every time, and start the prompt with "same exact character" |
| Cutout has dirty edges | Background was busy or shadowed | Regenerate on flat grey with no floor shadow, then cut out again |

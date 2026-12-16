# Script formula: 8 beats, 35–45 s

| # | Beat | Scene module | Job | Typical length |
|---|---|---|---|---|
| 1 | Hook | `status` | Call out the viewer + name the pain in one line | 0–5 s |
| 2 | NPC | `npc` | "You're a background character in your market" | 3–4 s |
| 3 | Stakes | `countdown` | The audience decides in N seconds, then SKIPPED | 4 s |
| 4 | Solution | `quest` | 3–5 concrete steps, each one checked and rewarded with XP | 6–8 s |
| 5 | Objection kill | `gear` | "No camera / no studio / no big budget" stamped ✗ | 4 s |
| 6 | Twist | `twist` + `crisis` | "Wait… this whole reel was made the same way." The proof is the reel itself | 4–5 s |
| 7 | Your turn | `yourturn` | Hand the controller to the viewer | 3–5 s |
| 8 | CTA | `follow` + `levelup` | DM keyword, button click, LEVEL UP | 4–5 s |

## Writing rules
- 12–15 short lines. One idea per line, with a natural pause between lines (this makes the timing detection reliable).
- Write in the user's spoken dialect, not formal language, unless the brand is formal.
- Hook: name the audience in the first 3 words. A niche hook ("Restaurant owner?") beats a broad one ("Business owner?").
- Keep the twist honest. Only claim what was actually done: if the voice is a clone, don't claim "I recorded this".
- No fabricated metrics anywhere on screen.
- CTA: one keyword to DM. Transliterate it into the script's alphabet for RTL languages.

## Eleven v3 audio tags (one per phrase at most)
`[curious] [skeptical] [sighs] [deadpan] [serious] [fast] [confident] [excited] [playful] [laughs] [confused] [whispers] [mischievously] [pause]`
Generate the whole script as ONE take, Stability "Natural", then pick the best of 2–3 takes.

## Expression map (config `expr`)
- N neutral (the default; lip-flap runs only here)
- S shocked: on the pain line and on the SKIPPED moment
- W wink: on "the solution?", mischievous lines and the CTA
- Q confused: from the twist "wait…" until the crisis is skipped
- C celebrate: on a laugh line and on LEVEL UP

## Example (Syrian Arabic, business owners): the one in reel_config.example.json
```
[curious] إنتَ صاحب مصلحة؟
[pause] [skeptical] ولسّا عم تنزّل صورة المنتج… متل ما هي؟
[sighs] يعني مصلحتك… [deadpan] كومبارس بالسوق.
[serious] الزبون اليوم بيقرّر بتلات ثواني… [fast] إذا بيكمّل، أو بيقلب.
[confident] الحل؟ [pause] أربع مهمات.
[excited] هوك بيوقّفه. [pause] عرض واضح. [pause] قصة بتعلق براسه. [pause] وزر بيخليه يحكيك.
[playful] بلا تصوير… بلا ستوديو… [laughs] وبلا ميزانية شركات.
[pause] [confused] بس دقيقة…
[whispers] هاد الفيديو كلّه… أنا عملته بنفس الطريقة.
[pause] [mischievously] يعني إذا شخصية بيكسل قدرت توقّفك هلّق…
[confident] تخيّل شو بتعمل لمصلحتك.
[excited] ابعتلي "ليفل أب" عالخاص… [laughs] ومنبلّش.
```

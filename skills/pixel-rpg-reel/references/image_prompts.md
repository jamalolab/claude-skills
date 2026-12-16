# Character image prompts

All of them: solid flat #00FF00 background, square 1:1, chest-up. Generate #1 from the user's photo. Generate #2–#8 **with #1 attached as the reference image**. Images #1–#4 must keep the exact framing, size and position, because they swap in place.
Adapt the clothing line to the user (e.g. "black cap and black t-shirt", "hijab", "suit").

1. **01_neutral**
`Detailed 16-bit pixel art portrait of the person in the reference photo, keep their exact face shape, hairstyle, facial hair, skin tone and glasses if any. Chest-up, front facing, centered, neutral calm expression, mouth closed. Retro JRPG character portrait style, crisp visible pixel grid, limited palette, soft cel shading, thick 2-pixel white outline around the whole silhouette. Wearing [OUTFIT]. Solid flat pure green background #00FF00, no gradients, no text, no shadows on background. Square 1:1.`
2. **02_talk**
`Same character as the reference image, identical pixel art style, framing, size and position. Only change: mouth open mid-speech, as if saying "ah". Everything else identical. Solid green #00FF00 background.`
3. **03_wink**
`Same character as the reference image, identical pixel art style, framing and position. Expression: confident smirk, winking with left eye. Solid green #00FF00 background.`
4. **04_shocked**
`Same character as the reference image, identical style, framing and position. Expression: shocked, eyebrows raised high, eyes wide, small open mouth. Solid green #00FF00 background.`
5. **05_confused**
`Same character as the reference image, identical pixel art style. Pose: one hand scratching the top of the head, confused expression, comically huge round cartoon eyes with tiny pupils, one eyebrow raised. Solid green #00FF00 background.`
6. **06_celebrate**
`Same character as the reference image, identical pixel art style. Pose: both hands raised open on each side of the face celebrating, big laughing smile, eyes squeezed shut with joy. Solid green #00FF00 background.`
7. **07_portrait** (optional; the build crops the portrait from the CHAR comp)
`Same character, identical style, tight head-and-shoulders crop, friendly neutral expression. Solid green #00FF00 background. Square.`
8. **08_prop**: the audience's "place", which the NPC scene shows ×3. Pick one that matches the niche: shop, restaurant, clinic, office, laptop, phone.
`16-bit pixel art small [shop storefront / restaurant / clinic / office desk], front view, dull grey colors, slightly sad and plain, a tiny "NPC" tag sign, matching retro JRPG style, thick 2-pixel white outline. Solid green #00FF00 background. Square.`

QA: after keying, check `_keycheck.png`. #1 and #2 laid on top of each other should differ only in the mouth.

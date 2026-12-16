---
name: brand-guidelines
description: Applies the user's own brand identity (colors, fonts, tone of voice, visual rules) to anything Claude makes. Use when the user says "use my brand", "on-brand", "match my colors", "our brand guidelines", "brand kit", "in our style", or asks for a design, slide, post, script, ad, landing page or document that should look and sound like their brand. Also use when the user wants to set up or update their brand kit. Do NOT use for brands the user does not own or represent.
---

# Brand guidelines

This skill holds one brand kit and applies it to everything Claude produces, so the user never has to explain their brand again.

## First run: fill the kit

If the "Brand kit" section below still contains `[fill in]` placeholders, ask the user for the missing parts before producing anything. Ask in one short message, in the user's language, and accept partial answers:

1. Brand name and what it sells, in one line
2. Colors: primary, secondary, background, text (hex codes, or a logo/screenshot to extract them from)
3. Fonts: headings and body (Arabic and Latin if the brand uses both)
4. Tone of voice: 3 adjectives, plus words or phrases the brand always or never uses
5. Audience: who the content speaks to

If the user shares a logo, screenshot or existing design, pull the colors and font style from it and confirm them with the user.

Then show the completed kit back in the same format as below and tell the user to paste it into this file (replacing the placeholders) and re-upload the skill, so the kit is saved for every future chat.

## Brand kit

- **Brand:** [fill in]
- **Audience:** [fill in]
- **Primary color:** [fill in]
- **Secondary / accent color:** [fill in]
- **Background:** [fill in]
- **Text color:** [fill in]
- **Heading font:** [fill in]
- **Body font:** [fill in]
- **Tone of voice:** [fill in]
- **Always say / never say:** [fill in]
- **Visual rules:** [fill in, e.g. rounded vs sharp corners, photo style, use of icons]

## Applying the kit

- **Visual work** (designs, slides, web pages, social posts): use only the kit colors. Give the primary color one clear job (CTA, key number or highlight) instead of spreading it everywhere. Use the kit fonts; if a font is unavailable, pick the closest available family and say which one was substituted.
- **Writing** (scripts, captions, ads, emails): match the tone of voice and respect the always/never list. Write in the audience's language and dialect when the kit specifies one.
- **Ads and video planning:** describe scenes, on-screen text and color moments in brand terms, so an editor can execute them without guessing.
- If a request conflicts with the kit (for example a color the kit doesn't include), follow the user's explicit request and mention the deviation in one line.

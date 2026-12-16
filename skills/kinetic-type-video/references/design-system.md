# Design system

## Colours

`src/config.ts` takes six hex values. Everything else, including gradients and glows, derives from them.

| Key | Role |
|---|---|
| `bg` | main dark background |
| `accent` | signature colour, also used as a full background |
| `light` | light background and light text |
| `ink` | dark text on light surfaces |
| `panel` | tiles, UI elements, inactive bars |
| `dim` | muted elements |

Only ask for what the user's brand has. If it has one colour, use it as `accent`, then pick a near-black `bg` and `ink` and an off-white `light`.

A brand with a light primary look still needs a dark `bg`, since the `dark` beats use it. If the brand has no dark at all, use a very dark tint of the accent. You can also just use `light` and `accent` beats and skip `dark`.

### Readability is calculated

Ask for a role and `resolveColor()` in `kit.tsx` picks a readable treatment by measuring contrast. Always pass `C.accent` or `C.light` as the `color`, and do not hard-code hex values in scenes.

| Requested | On | Result |
|---|---|---|
| accent | light bg | accent text if contrast is at least 3:1, otherwise a highlight box |
| accent | dark bg | accent if contrast is at least 3:1, otherwise light text |
| accent | accent bg | `onAccent`, the better of ink and light |
| light | accent bg | light text if that is `onAccent`, otherwise a thick outline |
| light | light bg | ink |

Use `dimmed(bg, alpha)` for faded carry-over words. Text sitting directly on an accent-coloured shape, such as a `Starburst`, should use `C.onAccent`.

Tested palettes: yellow on near-black, orange on navy-black, dark navy accent on dark bg, and pale grey accent nearly equal to `light`. Check the sheets anyway, particularly with a mid-tone accent.

## Backgrounds

`Beat bg="dark" | "accent" | "light"`. Avoid more than three beats in a row on one background. Use `accent` for big moments, and save a run of `dark` for scenes with media.

## Fonts

The default look is Archivo at width 125% and weight 900, which is where the wide, heavy feel comes from. JetBrains Mono handles small labels. Both are SIL OFL and copy into `public/fonts` on install.

To use a brand font, put the file in `public/fonts/` and edit `config.font`:

```ts
display: { file: "fonts/MyFont.woff2", weight: "400 900", stretch: "100%" }, // variable font
// static font: weight: "800", stretch: "100%"
displayWeight: 800,
displayStretch: 100,
charWidth: 0.7,
```

`charWidth` is the average letter width in em and drives the auto-fit. Start around 0.6 for normal fonts and 0.75 for wide ones. Raise it if words touch the frame edge, and lower it if words look too small.

Confirm the user's font licence allows video use. Heavy, wide or condensed faces fit this style, and thin or script faces do not.

## Word entrances

| Variant | Motion | Good for |
|---|---|---|
| `slam` | scale down with blur | big single hits (default) |
| `slide` | from left with skew | lists, labels, names |
| `rise` / `drop` | masked vertical reveal | small connector words |
| `stretch` | horizontal squash | energy words |
| `pop` | spring | playful moments, numbers |
| `type` | letter by letter | setups before a big word |

Add `dot` for the accent period on a closing word and `outline` for outlined numerals.

## Language limits

Version 1 is built and tested for Latin-script languages.

- **Arabic, Hebrew and other right-to-left or connected scripts:** do not use this version as is. `type` slices words letter by letter, which breaks letter joining. `letterSpacing` and `slide` directions assume left-to-right. Archivo has no Arabic glyphs. Tell the user before starting.
- **Cyrillic, Greek, Vietnamese, CJK:** the default fonts here contain the Latin subset only. A custom font with those glyphs is needed, and this has not been tested.
- **Accented Latin:** common Western European accents are in the Latin subset. Letters such as Ő or Ł may fall back to another font, so check on the sheet or use `archivo-latin-ext-wdth-normal.woff2` from the same package.
- **Case:** set `font.uppercase: false` for languages or brands where capitals change meaning.

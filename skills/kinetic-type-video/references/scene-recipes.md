# Scene recipes

`src/Scenes.tsx` ships with a working demo of most elements. Read it first, then replace it.

## Timing model

- `Word`, `Mono` and props take `t` in **absolute** seconds, straight from `timing/words.json`.
- A word placed in a later beat with an earlier `t` renders already settled. That is how dimmed carry-over words work.
- `Beat from to`: make `to` equal the next beat's `from` for hard cuts. The last 5 frames blur out unless `noExit`. `push` sets camera drift (default 0.05).
- The last beat ends at `config.video.duration` and takes `noExit`.

## Layout

```tsx
const V = useV();                       // true in the vertical version
<Center gap={10}> ... </Center>         // centred stack
<Center align="flex-start" style={{ paddingRight: 800 }} vTop={300}> ... </Center>
                                        // left column in landscape, near the top in vertical
<Row gap={40}> ... </Row>               // same line in landscape, wraps and centres in vertical
```

Frames: landscape 1920x1080, vertical 1080x1920. Absolute props need both values: `x={V ? 540 : 1400}`.

In vertical, the usual layout is text at y 300 to 600 and media at y 1100 to 1450. Keep important content clear of the bottom 170 px and top 150 px, where platform UI sits.

`useSize` limits a single word to the safe width. It does not know about a `Row`, so long rows rely on wrapping in vertical and need checking by eye in landscape.

## Elements

**Type**
- `Word { t, text, v, color, size, dot, outline, stretch, weight }`
- `Mono { t, size, color, style }` small uppercase label with children

**Media** (files in `public/media/`)
- `Photo { src, t, w, h, x, y, rot, from, radius }` from: right, left, up, down, zoom
- `Clip { src, t, w, h, x, y, rot, from, radius }` muted video
- `Avatar { t, x, y, h, src, aspect, silhouette, circle, grayscale }` a transparent PNG cut-out; default src `portrait.png`, aspect is width/height
- `FilmStrip { t, imgs, y }` scrolling strip

**Graphics**
- `BigGlyph { t, ch, x, y, size, color, rot, outline }` giant rotated character
- `Timeline { t, kfStart }` editor panel with keyframes popping in
- `Player { t, expandAt }` video window, can expand to full frame
- `UiMock { t }` phone interface
- `ToolTile { t, label, name, x, y, size, gray, fallAt, idx }` icon tile, can fall away. Use letters rather than other companies' logos.
- `Sparkle { t, x, y, size, color }`, `Starburst { t, x, y, size, color }`
- `Grid { t, color }`, `Timecode { t, color }`, `Wipe { t, color }`
- `Brackets { t, color, w, h, cx, cy }` viewfinder corners, `Glow { t, x, y, grow }`

## Patterns that work

**Question hook:** dark beat with a huge question word, then a light beat with `Avatar silhouette` and `BigGlyph ch="?"`.

**Identity reveal:** dark beat with `Avatar circle` on one side and the name in `slide`, last name in accent.

**Stacking list:** each item gets a beat on a new background, with earlier items carried over small and `dimmed`.
```tsx
<Beat from={9.75} to={10.8} bg="accent">
  <Center gap={16}>
    <Word t={9} text="FIRST ITEM" size={70} color={dimmed("accent")} />
    <Word t={9.8} text="SECOND ITEM" size={118} v="slide" />
  </Center>
</Beat>
```

**Count then punch:** an outlined numeral with `pop`, the noun in `slide`, then a full-accent beat with one giant word.

**Numbered sections:** `Mono` "01 / 05", label in `slide` on one side, real `Clip` on the other, and a segmented progress bar. Vertical puts the label on top and media below.

**Build and collapse:** `ToolTile`s pop on each spoken name. In the next beat they appear `gray`, then `fallAt` makes them drop, setting up the counterpoint line.

**Word that does what it says:** TIMING with `Timecode`, DESIGN with `Grid`, TRANSITION with `Wipe`, DETAIL with `Brackets`, MOTION with echo copies, BUILD with `FilmStrip`.

**Riser into a name:** a reverse whoosh ending exactly on the cut, a full-accent beat, and `slam`.

**End card:** the demo's `EndCard` is ready to reuse: brand name in `rise`, a line drawing across, tagline in `Mono`.

## Avoid

- Three medium words on screen. One big, one small reads better.
- A beat under 0.5 s unless it is one short word.
- Text over a busy image.
- Placing the same entrance four times in a row.
- Fake results, logos or client names in UI mockups.

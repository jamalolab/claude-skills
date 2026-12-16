// The one file to edit for a new video: brand, colours, fonts, length and audio.
// Scenes live in Scenes.tsx. Everything else adapts on its own.

export const config = {
  brand: {
    name: "YOUR BRAND",
    tagline: "Your words · Your voice · Your colours",
  },

  /** Exact hex values (#RRGGBB). Readability on every background is calculated from these. */
  colors: {
    bg: "#111318", // main dark background
    accent: "#FFD400", // the signature colour
    light: "#F7F5EF", // light background and light text
    ink: "#111318", // dark text on light surfaces
    panel: "#2A2D34", // UI elements, tiles, inactive bars
    dim: "#6F727A", // muted elements
  },

  font: {
    /** Display face. Files live in public/. Archivo and JetBrains Mono are copied there on install. */
    display: { file: "fonts/archivo-wide.woff2", weight: "100 900", stretch: "62% 125%" },
    mono: { file: "fonts/jetbrains-mono-latin-500-normal.woff2", weight: "500" },
    displayWeight: 900,
    /** font-stretch %. Use 100 for fonts that have no width axis. */
    displayStretch: 125,
    /** Average character width in em, used to keep words inside the frame. 1.0 suits Archivo at 125%. */
    charWidth: 1.0,
    uppercase: true,
  },

  video: {
    /** Total length in seconds: last voice word + about 1.5 s for the end card. */
    duration: 26,
    fps: 30,
  },

  audio: {
    /** Paths inside public/, or null when the file does not exist yet. */
    voice: null as string | null, // e.g. "audio/vo.mp3"
    bed: null as string | null, // e.g. "audio/bed.wav" (npm run music)
    bedVolume: 0.32,
    /** Folder inside public/ holding the sound effects listed in sound.ts. */
    sfxDir: "sfx",
  },
};

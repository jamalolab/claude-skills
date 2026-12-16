import { Easing, useVideoConfig } from "remotion";
import timing from "./timing.json";
import { BRAND } from "./script";

// ── colour helpers ──────────────────────────────────────────
const hex = (h: string) => {
  const s = h.replace("#", "");
  const n = parseInt(s.length === 3 ? s.split("").map((c) => c + c).join("") : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (rgb: number[]) =>
  "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a: string, b: string, t: number) => {
  const x = hex(a);
  const y = hex(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
};
export const rgba = (h: string, a: number) => `rgba(${hex(h).join(",")},${a})`;
const lum = (h: string) => {
  const [r, g, b] = hex(h).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// ── palette (derived from BRAND, never hard-code colours in scenes) ──
export const C = {
  bg: BRAND.bg,
  bgDeep: mix(BRAND.bg, "#000000", 0.4),
  bgLift: mix(BRAND.bg, "#FFFFFF", 0.07),
  panel: mix(BRAND.bg, "#FFFFFF", 0.1),
  surface: mix(BRAND.bg, "#FFFFFF", 0.04),
  border: "rgba(255,255,255,0.10)",
  borderStrong: "rgba(255,255,255,0.20)",
  accent: BRAND.accent,
  accentBright: mix(BRAND.accent, "#FFFFFF", 0.3),
  accentDeep: mix(BRAND.accent, "#000000", 0.17),
  accentGlow: rgba(BRAND.accent, 0.45),
  // text that sits ON the accent colour (dark ink for light accents, white for dark ones)
  onAccent: lum(BRAND.accent) > 0.35 ? BRAND.bg : "#FFFFFF",
  paper: BRAND.paper,
  white: "#FFFFFF",
  muted: "#9A9AA2",
  dim: "#5C5C64",
  ink: BRAND.bg,
} as const;

export const F = {
  hero: "Alexandria", // heavy display, Arabic + Latin
  ar: "Almarai", // Arabic UI / body
  lat: "Space Grotesk", // Latin display
  mono: "JetBrains Mono",
} as const;

// ── timing (120 BPM grid; all scene timings are in beats in timing.json) ──
export const FPS = timing.fps;
export const BEAT = Math.round((FPS * 60) / timing.bpm); // frames per beat
export const b = (beats: number) => Math.round(beats * BEAT);

const order = ["hook", "problem", "prompt", "results", "product", "end"] as const;
export type SceneKey = (typeof order)[number];
export const SCENES = (() => {
  let at = 0;
  const out = {} as Record<SceneKey, { from: number; dur: number }>;
  for (const k of order) {
    const dur = b(timing.beats[k]);
    out[k] = { from: at, dur };
    at += dur;
  }
  return out;
})();
export const TOTAL = SCENES.end.from + SCENES.end.dur;

export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  outExpo: Easing.bezier(0.05, 0.9, 0.1, 1),
  inOut: Easing.bezier(0.76, 0, 0.24, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.45, 0.64, 1),
} as const;

export const SPR = {
  impact: { damping: 13, stiffness: 300, mass: 0.6 },
  snappy: { damping: 18, stiffness: 240, mass: 0.7 },
  smooth: { damping: 22, stiffness: 160, mass: 0.9 },
} as const;

export const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/** Layout info: V = vertical 9:16. */
export const useLayout = () => {
  const { width: W, height: H } = useVideoConfig();
  return { W, H, V: H > W, cx: W / 2, cy: H / 2 };
};

/**
 * Font size that keeps a line inside `margin` of the frame width.
 * k = average glyph width in em (Alexandria Black ≈ 0.72, Almarai ≈ 0.5, Space Grotesk caps ≈ 0.66).
 */
export const fitSize = (text: string, W: number, base: number, k = 0.72, margin = 0.84) =>
  Math.min(base, (W * margin) / Math.max(1, text.length * k));

/** Scene props: every scene gets its own length in frames. */
export type SceneProps = { dur: number };

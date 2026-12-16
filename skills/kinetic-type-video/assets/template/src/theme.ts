import { Easing } from "remotion";
import { config } from "./config";

// ---------- colour maths ----------
const rgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`config.ts: colours must be #RRGGBB, got "${hex}"`);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const toHex = (c: number[]) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
/** mix a hex colour towards another: amount 0 = a, 1 = b */
export const mix = (a: string, b: string, amount: number) => {
  const x = rgb(a), y = rgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * amount));
};
export const fade = (hex: string, alpha: number) => `rgba(${rgb(hex).join(",")},${alpha})`;
const lum = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** WCAG contrast ratio between two hex colours (1 to 21) */
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// ---------- theme derived from config ----------
const c = config.colors;
const lightOnAccent = contrast(c.light, c.accent) > contrast(c.ink, c.accent);
export const theme = {
  colors: {
    ...c,
    accentDeep: mix(c.accent, "#000000", 0.2),
    // a dark accent carries light text, so its centre glow stays subtle
    accentLight: mix(c.accent, "#FFFFFF", lightOnAccent ? 0.12 : 0.45),
    lightHi: mix(c.light, "#FFFFFF", 0.6),
    lightLo: mix(c.light, "#000000", 0.12),
    bgHi: mix(c.bg, c.accent, 0.1),
    bgLo: mix(c.bg, "#000000", 0.4),
    /** whichever of ink/light reads best on the accent colour */
    onAccent: lightOnAccent ? c.light : c.ink,
  },
  glow: rgb(c.accent).join(","),
  font: { wide: "KineticDisplay", mono: "KineticMono" },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 10, stiffness: 170, mass: 0.7 },
  },
  fps: config.video.fps,
  total: config.video.duration,
};

export type BgKind = "dark" | "accent" | "light";
export const fg = (bg: BgKind) => (bg === "dark" ? theme.colors.light : bg === "accent" ? theme.colors.onAccent : theme.colors.ink);

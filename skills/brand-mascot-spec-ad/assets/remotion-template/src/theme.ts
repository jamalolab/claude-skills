import { Easing } from "remotion";
import { loadFont } from "@remotion/google-fonts/Alexandria";
import { brand } from "./brand.config";

// Swap this import and call to change the typeface. Pick a family with Arabic
// coverage for Arabic ads.
const { fontFamily } = loadFont("normal", { weights: ["600", "700", "800", "900"], subsets: ["arabic", "latin"] });

const c = brand.colors;

export const isRTL = brand.direction === "rtl";

export const theme = {
  colors: {
    primary: c.primary,
    deep: c.primaryDeep,
    mid: c.primaryMid,
    accent: c.accent,
    white: c.white,
    red: c.red,
    dim: "rgba(255,255,255,0.62)",
    glow: `${c.accent}73`,
  },
  font: fontFamily,
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 10, stiffness: 170, mass: 0.7 },
    punch: { damping: 11, stiffness: 220, mass: 0.6 },
  },
};

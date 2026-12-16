import React, { createContext, useContext } from "react";
import {
  AbsoluteFill, Img, interpolate, OffthreadVideo, random, Sequence, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { config } from "./config";
import { BgKind, contrast, fade, fg, theme } from "./theme";

const C = theme.colors;
const G = theme.glow;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- orientation ----------
export const VCtx = createContext(false);
export const useV = () => useContext(VCtx);
/** pick landscape / vertical value */
export const useLV = () => {
  const v = useV();
  return <T,>(l: T, vv: T) => (v ? vv : l);
};

// ---------- beat context: words use ABSOLUTE seconds ----------
type BeatInfo = { start: number; end: number; bg: BgKind };
const BeatCtx = createContext<BeatInfo>({ start: 0, end: 1, bg: "dark" });
export const useBeat = () => useContext(BeatCtx);

export const useLocal = (at: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBeat();
  return frame - (at - b.start) * fps;
};

/**
 * Brand-safe colour resolution. Any palette stays readable because the choice is
 * measured (WCAG contrast), not hard-coded:
 *  - accent on light bg  -> plain accent if readable, otherwise a highlight box
 *  - light on accent bg  -> plain light if readable, otherwise an outline
 *  - accent on dark bg   -> accent if readable, otherwise light
 * Literal colours (e.g. dimmed rgba carry-over words) pass through untouched.
 */
type Resolved = { color: string; box?: string; outline?: string };
export const resolveColor = (requested: string | undefined, bg: BgKind): Resolved => {
  const base = fg(bg);
  if (!requested) return { color: base };
  if (requested === C.accent) {
    if (bg === "light") return contrast(C.accent, C.light) >= 3 ? { color: C.accent } : { color: C.onAccent, box: C.accent };
    if (bg === "accent") return { color: C.onAccent };
    return { color: contrast(C.accent, C.bg) >= 3 ? C.accent : C.light };
  }
  if (requested === C.light) {
    if (bg === "accent") return C.onAccent === C.light ? { color: C.light } : { color: "transparent", outline: C.onAccent };
    if (bg === "light") return { color: C.ink };
  }
  return { color: requested };
};

// ---------- backgrounds ----------
const Particles: React.FC<{ color: string; n?: number; seed: string }> = ({ color, n = 34, seed }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      {new Array(n).fill(0).map((_, i) => {
        const x = random(seed + "x" + i) * width;
        const y0 = random(seed + "y" + i) * height;
        const s = 2 + random(seed + "s" + i) * 5;
        const sp = 0.2 + random(seed + "v" + i) * 0.6;
        const y = (y0 - frame * sp + height + 120) % (height + 120) - 60;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame / 20 + i));
        const blur = random(seed + "b" + i) > 0.6 ? 3 : 0;
        return (
          <div key={i} style={{
            position: "absolute", left: x, top: y, width: s, height: s, borderRadius: 99,
            background: color, opacity: 0.4 * tw, filter: `blur(${blur}px)`,
            boxShadow: `0 0 ${s * 3}px ${color}`,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

export const Bg: React.FC<{ kind: BgKind }> = ({ kind }) => {
  const frame = useCurrentFrame();
  const { start } = useBeat();
  const drift = Math.sin((frame + start * 30) / 50) * 40;
  if (kind === "accent")
    return <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${50 + drift / 20}% 45%, ${C.accentLight} 0%, ${C.accent} 42%, ${C.accentDeep} 100%)` }} />;
  if (kind === "light")
    return <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${C.lightHi} 0%, ${C.light} 55%, ${C.lightLo} 100%)` }} />;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${48 + drift / 15}% 55%, ${C.bgHi} 0%, ${C.bg} 55%, ${C.bgLo} 100%)` }}>
      <Particles color={C.accent} seed={"p" + Math.round(start)} />
    </AbsoluteFill>
  );
};

export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const seed = Math.floor(frame / 2) % 12;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.2 }}>
      <svg width={width} height={height}>
        <filter id={"g" + seed}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={width} height={height} filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.26) 100%)" }} />
);

// ---------- Beat ----------
export const Beat: React.FC<{ from: number; to: number; bg: BgKind; children: React.ReactNode; push?: number; noExit?: boolean }> = ({ from, to, bg, children, push = 0.05, noExit }) => {
  const { fps } = useVideoConfig();
  const dur = Math.max(1, Math.round((to - from) * fps));
  return (
    <Sequence from={Math.round(from * fps)} durationInFrames={dur} layout="none">
      <BeatCtx.Provider value={{ start: from, end: to, bg }}>
        <BeatBody dur={dur} bg={bg} push={push} noExit={noExit}>{children}</BeatBody>
      </BeatCtx.Provider>
    </Sequence>
  );
};

const BeatBody: React.FC<{ dur: number; bg: BgKind; push: number; noExit?: boolean; children: React.ReactNode }> = ({ dur, bg, push, noExit, children }) => {
  const frame = useCurrentFrame();
  const camIn = interpolate(frame, [0, dur], [1, 1 + push], { ...clamp, easing: theme.ease.inOut });
  const ex = noExit ? 0 : interpolate(frame, [dur - 5, dur], [0, 1], { ...clamp, easing: theme.ease.in });
  const shake = interpolate(frame, [0, 6], [1, 0], clamp);
  const sx = Math.sin(frame * 2.3) * 6 * shake;
  const sy = Math.cos(frame * 1.9) * 4 * shake;
  return (
    <AbsoluteFill>
      <Bg kind={bg} />
      <AbsoluteFill style={{
        color: fg(bg),
        transform: `translate(${sx}px, ${sy}px) scale(${camIn * (1 + ex * 0.18)})`,
        filter: ex > 0 ? `blur(${ex * 14}px)` : undefined,
        opacity: 1 - ex * 0.3,
      }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Typography ----------
export type Variant = "slam" | "slide" | "rise" | "stretch" | "type" | "pop" | "drop";

/** Auto-fit: a single word never exceeds the safe width (1640px landscape, 940px vertical). */
export const useSize = (size: number, text: string) => {
  const v = useV();
  const safe = v ? 940 : 1640;
  return Math.min(size, safe / (Math.max(1, text.length) * config.font.charWidth));
};

/** Dimmed carry-over text that stays readable on the current background: color={dimmed(bg)} */
export const dimmed = (bg: BgKind, alpha = 0.45) => fade(fg(bg), alpha);

export const Word: React.FC<{
  t: number; text: string; v?: Variant; color?: string; size?: number;
  outline?: boolean; stretch?: number; weight?: number; style?: React.CSSProperties; dot?: boolean;
}> = ({ t, text, v = "slam", color, size: size0 = 160, outline, stretch = config.font.displayStretch, weight = config.font.displayWeight, style, dot }) => {
  const local = useLocal(t);
  const { fps } = useVideoConfig();
  const { bg } = useBeat();
  const size = useSize(size0, text);
  const visible = local >= 0;
  const e = interpolate(local, [0, 9], [0, 1], { ...clamp, easing: theme.ease.out });
  const sp = spring({ frame: Math.max(0, local), fps, config: theme.spring.snappy });
  let transform = "";
  let blur = 0;
  let opacity = visible ? Math.min(1, local / 2 + 0.4) : 0;
  let shown = text;
  switch (v) {
    case "slam": transform = `scale(${1.55 - 0.55 * e})`; blur = (1 - e) * 18; break;
    case "slide": transform = `translateX(${(1 - e) * -320}px) skewX(${(1 - e) * -18}deg)`; blur = (1 - e) * 16; break;
    case "rise": transform = `translateY(${(1 - e) * 105}%)`; blur = (1 - e) * 6; break;
    case "drop": transform = `translateY(${(1 - e) * -90}%)`; blur = (1 - e) * 10; break;
    case "stretch": transform = `scaleX(${2.6 - 1.6 * e}) scaleY(${0.55 + 0.45 * e})`; blur = (1 - e) * 14; break;
    case "pop": transform = `scale(${sp})`; break;
    case "type": shown = text.slice(0, Math.max(0, Math.floor(local / 1.3) + 1)); opacity = visible ? 1 : 0; break;
  }
  const rc = resolveColor(color, bg);
  const strokeCol = outline ? (rc.outline ?? rc.color) : rc.outline;
  const txt: React.CSSProperties = {
    fontFamily: theme.font.wide, fontWeight: weight, fontStretch: `${stretch}%`, fontSize: size,
    lineHeight: 0.92, letterSpacing: "-0.02em", textTransform: config.font.uppercase ? "uppercase" : "none", whiteSpace: "pre",
    color: outline || rc.outline ? "transparent" : rc.color,
    WebkitTextStroke: strokeCol ? `${Math.max(3, rc.outline ? size / 26 : size / 60)}px ${strokeCol}` : undefined,
  };
  const boxStyle: React.CSSProperties = rc.box ? { background: rc.box, padding: `${size * 0.06}px ${size * 0.1}px ${size * 0.02}px`, borderRadius: size * 0.06 } : {};
  const inner = (
    <span style={{
      display: "inline-block", transform, filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      opacity, transformOrigin: "50% 60%", ...txt, ...boxStyle,
    }}>
      {v === "type" ? <span>{shown}<span style={{ visibility: "hidden" }}>{text.slice(shown.length)}</span></span> : text}
      {dot ? <Dot t={t + 0.12} size={size} /> : null}
    </span>
  );
  return (
    <span style={{ display: "inline-block", overflow: v === "rise" || v === "drop" ? "hidden" : "visible", verticalAlign: "bottom", ...style }}>
      {inner}
    </span>
  );
};

export const Dot: React.FC<{ t: number; size: number }> = ({ t, size }) => {
  const local = useLocal(t);
  const { fps } = useVideoConfig();
  const { bg } = useBeat();
  const s = spring({ frame: Math.max(0, local), fps, config: theme.spring.bouncy });
  const d = size * 0.2;
  const col = bg === "accent" ? C.onAccent : bg === "light" ? (contrast(C.accent, C.light) >= 3 ? C.accent : C.ink) : contrast(C.accent, C.bg) >= 3 ? C.accent : C.light;
  return (
    <span style={{
      display: "inline-block", width: d, height: d, borderRadius: d, background: col,
      marginLeft: size * 0.04, transform: `scale(${local < 0 ? 0 : s})`, verticalAlign: "baseline",
      boxShadow: bg === "dark" ? `0 0 ${d}px rgba(${G},0.5)` : "none",
    }} />
  );
};

export const Row: React.FC<{ gap?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ gap = 36, children, style }) => {
  const v = useV();
  return (
    <div style={{
      display: "flex", gap: v ? Math.round(gap * 0.6) : gap, alignItems: "flex-end",
      ...(v ? { flexWrap: "wrap", justifyContent: "center", rowGap: 6 } : {}), ...style,
      ...(v ? { justifyContent: "center" } : {}),
    }}>{children}</div>
  );
};

export const Center: React.FC<{ children: React.ReactNode; gap?: number; align?: "center" | "flex-start" | "flex-end"; style?: React.CSSProperties; vTop?: number }> = ({ children, gap = 10, align = "center", style, vTop }) => {
  const v = useV();
  const vs: React.CSSProperties = v
    ? { ...style, alignItems: "center", textAlign: "center", paddingLeft: 60, paddingRight: 60, ...(vTop !== undefined ? { justifyContent: "flex-start", paddingTop: vTop } : {}) }
    : { padding: "0 140px", alignItems: align, ...style };
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap, ...vs }}>
      {children}
    </AbsoluteFill>
  );
};

export const Mono: React.FC<{ children: React.ReactNode; t: number; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, t, size = 30, color, style }) => {
  const local = useLocal(t);
  const { bg } = useBeat();
  const e = interpolate(local, [0, 10], [0, 1], { ...clamp, easing: theme.ease.out });
  const rc = resolveColor(color, bg);
  return (
    <div style={{
      fontFamily: theme.font.mono, fontSize: size, letterSpacing: "0.12em", textTransform: "uppercase",
      color: rc.outline ? rc.outline : rc.color, opacity: e, transform: `translateY(${(1 - e) * 20}px)`, ...style,
    }}>{children}</div>
  );
};

// ---------- media ----------
export const Photo: React.FC<{ src: string; t: number; w: number; h: number; x: number; y: number; rot?: number; from?: "right" | "left" | "up" | "down" | "zoom"; radius?: number; style?: React.CSSProperties }> = ({ src, t, w, h, x, y, rot = 0, from = "right", radius = 22, style }) => {
  const local = useLocal(t);
  const { fps } = useVideoConfig();
  const sp = spring({ frame: Math.max(0, local), fps, config: theme.spring.smooth });
  const e = interpolate(local, [0, 12], [0, 1], { ...clamp, easing: theme.ease.out });
  const off = (1 - sp);
  const tx = from === "right" ? off * 700 : from === "left" ? off * -700 : 0;
  const ty = from === "up" ? off * -600 : from === "down" ? off * 600 : 0;
  const sc = from === "zoom" ? 0.6 + 0.4 * sp : 1;
  const kb = interpolate(local, [0, 90], [1.12, 1.0], { ...clamp, easing: theme.ease.inOut });
  const idle = Math.sin(local / 18) * 0.8;
  if (local < 0) return null;
  return (
    <div style={{
      position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: radius, overflow: "hidden",
      transform: `translate(${tx}px, ${ty}px) rotate(${rot * sp + idle}deg) scale(${sc})`,
      filter: e < 1 ? `blur(${(1 - e) * 12}px)` : undefined, opacity: Math.min(1, e * 1.6),
      boxShadow: "0 40px 80px rgba(0,0,0,0.55)", ...style,
    }}>
      <Img src={staticFile("media/" + src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})` }} />
    </div>
  );
};

/** framed video clip (muted) with spring entrance */
export const Clip: React.FC<{ src: string; t: number; w: number; h: number; x: number; y: number; rot?: number; from?: "right" | "left" | "up" | "down" | "zoom"; radius?: number }> = ({ src, t, w, h, x, y, rot = 0, from = "right", radius = 22 }) => {
  const local = useLocal(t);
  const { fps } = useVideoConfig();
  const sp = spring({ frame: Math.max(0, local), fps, config: theme.spring.smooth });
  const e = interpolate(local, [0, 12], [0, 1], { ...clamp, easing: theme.ease.out });
  const off = 1 - sp;
  const tx = from === "right" ? off * 800 : from === "left" ? off * -800 : 0;
  const ty = from === "up" ? off * -700 : from === "down" ? off * 700 : 0;
  const sc = from === "zoom" ? 0.6 + 0.4 * sp : 1;
  if (local < 0) return null;
  return (
    <div style={{
      position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: radius, overflow: "hidden",
      transform: `translate(${tx}px, ${ty}px) rotate(${rot * sp + Math.sin(local / 18) * 0.6}deg) scale(${sc})`,
      filter: e < 1 ? `blur(${(1 - e) * 12}px)` : undefined, opacity: Math.min(1, e * 1.6),
      boxShadow: `0 40px 90px rgba(0,0,0,0.6), 0 0 0 2px rgba(${G},0.35)`,
    }}>
      <OffthreadVideo src={staticFile("media/" + src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

export { clamp, C, G };

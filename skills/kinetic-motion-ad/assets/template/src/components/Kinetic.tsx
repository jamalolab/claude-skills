import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { C, E, F, clamp, rgba, useLayout } from "../theme";
import type { Tone } from "../script";

type Dir = "left" | "right" | "up" | "down";
const vec = (d: Dir): [number, number] =>
  d === "left" ? [-1, 0] : d === "right" ? [1, 0] : d === "up" ? [0, -1] : [0, 1];

/**
 * Smash word: arrives with a directional smear (ghost copies sampled along the motion path
 * = real motion blur), a horizontal stretch that snaps to 1, then leaves faster than it came.
 */
export const Smash: React.FC<{
  text: React.ReactNode;
  at: number;
  exitAt?: number;
  from?: Dir;
  to?: Dir;
  dist?: number;
  inDur?: number;
  outDur?: number;
  size: number;
  color?: string;
  font?: string;
  weight?: number;
  stretch?: number;
  ca?: boolean; // chromatic split on landing (dark backgrounds only)
  ghosts?: number;
  letterSpacing?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  at,
  exitAt,
  from = "right",
  to = "left",
  dist = 900,
  inDur = 10,
  outDur = 7,
  size,
  color = C.white,
  font = F.hero,
  weight = 900,
  stretch = 0.45,
  ca = false,
  ghosts = 6,
  letterSpacing = "-0.01em",
  style,
}) => {
  const frame = useCurrentFrame();
  if (frame < at - 1) return null;
  if (exitAt !== undefined && frame > exitAt + outDur + 1) return null;

  const [ix, iy] = vec(from);
  const [ox, oy] = vec(to);

  const state = (f: number) => {
    const p = interpolate(f, [at, at + inDur], [0, 1], { ...clamp, easing: E.outExpo });
    const q =
      exitAt === undefined ? 0 : interpolate(f, [exitAt, exitAt + outDur], [0, 1], { ...clamp, easing: E.in });
    const x = ix * dist * (1 - p) + ox * dist * 1.4 * q;
    const y = iy * dist * (1 - p) + oy * dist * 1.4 * q;
    const sx = 1 + stretch * (1 - p) * (iy === 0 ? 1 : 0.2) + stretch * 1.3 * q * (oy === 0 ? 1 : 0.2);
    const sy = 1 + (iy !== 0 ? 0.35 * (1 - p) : 0) + (oy !== 0 ? 0.45 * q : 0);
    return { x, y, sx, sy, p, q };
  };

  const s = state(frame);
  const landed = frame - (at + inDur);
  const caAmt = ca ? interpolate(landed, [0, 10], [14, 0], { ...clamp, easing: E.out }) : 0;
  const mainOpacity = interpolate(frame, [at - 1, at + 2], [0, 1], clamp) * (1 - s.q * 0.6);

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    fontFamily: font,
    fontWeight: weight,
    fontSize: size,
    lineHeight: 1.1,
    color,
    whiteSpace: "nowrap",
    letterSpacing,
    ...style,
  };

  const moving = Math.abs(1 - s.p) + s.q;
  const layers: React.ReactNode[] = [];
  if (moving > 0.01) {
    for (let k = ghosts; k >= 1; k--) {
      const g = state(frame - k * 0.7);
      layers.push(
        <div
          key={k}
          style={{
            ...baseStyle,
            opacity: mainOpacity * 0.32 * (1 - k / (ghosts + 1)),
            transform: `translate(-50%,-50%) translate(${g.x}px, ${g.y}px) scale(${g.sx}, ${g.sy})`,
            filter: `blur(${2 + k * 1.2}px)`,
          }}
        >
          {text}
        </div>
      );
    }
  }

  return (
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0 }}>
      {layers}
      <div
        style={{
          ...baseStyle,
          opacity: mainOpacity,
          transform: `translate(-50%,-50%) translate(${s.x}px, ${s.y}px) scale(${s.sx}, ${s.sy})`,
          filter: moving > 0.15 ? `blur(${Math.min(10, moving * 10).toFixed(1)}px)` : undefined,
          textShadow:
            caAmt > 0.3 ? `${-caAmt}px 0 0 ${rgba(C.accent, 0.75)}, ${caAmt}px 0 0 rgba(255,255,255,0.45)` : style?.textShadow,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Camera punch: scale kick + short jitter at every hit frame. */
export const Punch: React.FC<{ hits: number[]; amount?: number; children: React.ReactNode }> = ({
  hits,
  amount = 0.07,
  children,
}) => {
  const frame = useCurrentFrame();
  let sc = 1;
  let jx = 0;
  let jy = 0;
  for (const h of hits) {
    const l = frame - h;
    if (l >= 0 && l < 14) {
      sc += interpolate(l, [0, 14], [amount, 0], { ...clamp, easing: E.out });
      const j = interpolate(l, [0, 8], [9, 0], clamp);
      jx += (random(`jx${h}-${frame}`) - 0.5) * j;
      jy += (random(`jy${h}-${frame}`) - 0.5) * j;
    }
  }
  return <AbsoluteFill style={{ transform: `translate(${jx}px, ${jy}px) scale(${sc})` }}>{children}</AbsoluteFill>;
};

/** Full-screen colour flip. Never flat: soft radial lift. */
export const Flip: React.FC<{ tone: Tone }> = ({ tone }) => {
  const bg =
    tone === "accent"
      ? `radial-gradient(ellipse 80% 75% at 50% 45%, ${C.accentBright} 0%, ${C.accent} 55%, ${C.accentDeep} 100%)`
      : tone === "paper"
      ? `radial-gradient(ellipse 80% 75% at 50% 45%, #FFFFFF 0%, ${C.paper} 60%, #DADAD4 100%)`
      : `radial-gradient(ellipse 80% 70% at 50% 45%, ${C.bgLift} 0%, ${C.bg} 60%, ${C.bgDeep} 100%)`;
  return <AbsoluteFill style={{ background: bg }} />;
};

/** Text colour that reads on a given tone. */
export const inkOn = (tone: Tone) => (tone === "dark" ? C.white : tone === "accent" ? C.onAccent : C.ink);

/** Short flash on cuts (only after its frame — never before). */
export const Flash: React.FC<{ at: number[]; color?: string; max?: number }> = ({ at, color = "#FFFFFF", max = 0.55 }) => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const a of at) {
    if (frame < a) continue;
    o = Math.max(o, interpolate(frame - a, [0, 1, 5], [max, max * 0.6, 0], clamp));
  }
  if (o <= 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: color, opacity: o, mixBlendMode: "screen" }} />;
};

/** Drifting dust / bokeh for dark scenes. */
export const Dust: React.FC<{ count?: number; seed?: string; opacity?: number }> = ({ count = 36, seed = "d", opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { W, H } = useLayout();
  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const x0 = random(`${seed}x${i}`) * W;
        const y0 = random(`${seed}y${i}`) * H;
        const z = 0.3 + random(`${seed}z${i}`) * 0.7;
        const sp = 0.25 + z * 0.6;
        const x = (x0 + frame * sp * 0.6) % (W + 60);
        const y = y0 - frame * sp * 0.35 + Math.sin(frame / 40 + i) * 6;
        const acc = random(`${seed}c${i}`) > 0.55;
        const sz = 2 + z * 5;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / (18 + i) + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: ((y % (H + 20)) + H + 20) % (H + 20),
              width: sz,
              height: sz,
              borderRadius: "50%",
              backgroundColor: acc ? C.accent : "#FFFFFF",
              opacity: (acc ? 0.55 : 0.28) * tw * z,
              filter: `blur(${(1 - z) * 3 + 0.5}px)`,
              boxShadow: acc ? `0 0 ${sz * 3}px ${C.accent}` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Top layers: grade, scanlines, grain, vignette. */
export const Finish: React.FC = () => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 2);
  const grain = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E")`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.16) 0%, transparent 24%, transparent 76%, rgba(0,0,0,0.2) 100%)" }} />
      <AbsoluteFill
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.06) 0px, rgba(0,0,0,0.06) 1px, transparent 1px, transparent 4px)",
          opacity: 0.5,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: grain,
          backgroundSize: "220px 220px",
          backgroundPosition: `${(step * 37) % 220}px ${(step * 53) % 220}px`,
          opacity: 0.07,
          mixBlendMode: "overlay",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.38) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Accent horizon glow + faint dot grid for dark UI scenes. */
export const Horizon: React.FC<{ energy?: number }> = ({ energy = 0.4 }) => {
  const frame = useCurrentFrame();
  const { V } = useLayout();
  const t = frame / 60;
  const br = 1 + Math.sin(t * 1.3) * 0.05;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: (V ? 1400 : 1500) * br,
          height: (V ? 900 : 620) * br,
          left: (V ? -160 : 210) + Math.sin(t * 0.6) * 90,
          bottom: V ? -420 : -360,
          borderRadius: "50%",
          background: `radial-gradient(ellipse at center, ${rgba(C.accent, energy)} 0%, ${rgba(C.accentDeep, energy * 0.35)} 42%, transparent 72%)`,
          filter: "blur(90px)",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 70%, rgba(0,0,0,0.5) 0%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 70%, rgba(0,0,0,0.5) 0%, transparent 80%)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Arrow pointer cursor. */
export const Cursor: React.FC<{ x: number; y: number; press?: number; opacity?: number }> = ({ x, y, press = 0, opacity = 1 }) =>
  opacity <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity,
        transform: `scale(${1 - press * 0.16})`,
        transformOrigin: "0 0",
        filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.6))",
        zIndex: 50,
      }}
    >
      <svg width="44" height="54" viewBox="0 0 22 27">
        <path d="M2 1.5 L2 22 L7.4 17 L11 25 L14.6 23.4 L11.1 15.6 L18.6 15.6 Z" fill="#FFFFFF" stroke="#121212" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );

/** 10-ray spark glyph (drawn, never an emoji). */
export const Spark: React.FC<{ size: number; color?: string; rot?: number }> = ({ size, color = C.accent, rot = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" style={{ transform: `rotate(${rot}deg)` }}>
    {Array.from({ length: 10 }).map((_, i) => (
      <rect key={i} x="36.5" y="5" width="7" height="27" rx="3.5" fill={color} transform={`rotate(${i * 36} 40 40)`} />
    ))}
  </svg>
);

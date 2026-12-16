import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { brand } from "./brand.config";
import { theme } from "./theme";
import { BrandBg, clamp } from "./components";

const C = theme.colors;
const E = theme.ease;

export const lerp = (f: number, a: number, b: number, from: number, to: number, ease: (n: number) => number = E.out) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });

export type InT = "none" | "zoom" | "whip" | "rise";
export type OutT = "none" | "slash" | "shatter" | "whip" | "flashzoom";

const SHARDS = [
  "0% 0%, 38% 0%, 30% 42%, 0% 55%", "38% 0%, 70% 0%, 52% 38%, 30% 42%", "70% 0%, 100% 0%, 100% 34%, 52% 38%",
  "0% 55%, 30% 42%, 46% 70%, 22% 100%, 0% 100%", "30% 42%, 52% 38%, 66% 62%, 46% 70%", "52% 38%, 100% 34%, 100% 66%, 66% 62%",
  "46% 70%, 66% 62%, 74% 100%, 22% 100%", "66% 62%, 100% 66%, 100% 100%, 74% 100%",
];
const SHARD_DIR: [number, number, number][] = [[-1, -1, -20], [0, -1.2, 14], [1, -1, 24], [-1.2, 0.2, -16], [0, 0, 8], [1.2, 0, -22], [-0.4, 1.2, 18], [1, 1, -12]];

/** Wraps a scene with its in and out movement. Blur runs only on moving frames to keep renders fast. */
export const Shell: React.FC<{ inT?: InT; inLen?: number; outT?: OutT; outLen?: number; children: React.ReactNode; slashAngle?: number }> = ({ inT = "none", inLen = 10, outT = "none", outLen = 12, children, slashAngle = -18 }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D, width: W, height: H } = useVideoConfig();
  const pi = interpolate(f, [0, inLen], [0, 1], clamp);
  const po = outLen > 0 ? interpolate(f, [D - outLen, D], [0, 1], clamp) : 0;
  const inMove = inT !== "none" && f < inLen;
  const outMove = outT !== "none" && outLen > 0 && f >= D - outLen;
  let style: React.CSSProperties = {};
  if (inMove) {
    const e = E.out(pi);
    if (inT === "zoom") style = { transform: `scale(${1.35 - 0.35 * e})`, filter: `blur(${(1 - e) * 16}px)` };
    if (inT === "whip") style = { transform: `translateX(${(1 - e) * W}px)` };
    if (inT === "rise") style = { transform: `translateY(${(1 - e) * 140}px) scale(${1.08 - 0.08 * e})`, opacity: e };
  }
  if (outMove) {
    const e = E.in(po);
    if (outT === "whip") style = { ...style, transform: `translateX(${-e * W}px)` };
    if (outT === "flashzoom") style = { ...style, transform: `scale(${1 + e * 0.5})`, filter: `blur(${e * 10}px)` };
  }
  let body: React.ReactNode = <AbsoluteFill style={style}>{children}</AbsoluteFill>;

  if (outT === "slash" && outMove) {
    const e = E.in(po);
    const a = (slashAngle * Math.PI) / 180;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    const d = e * 520;
    const k = Math.tan(a) * 0.5 * (W / H);
    const upper = `polygon(0% 0%, 100% 0%, 100% ${(0.5 - k) * 100}%, 0% ${(0.5 + k) * 100}%)`;
    const lower = `polygon(0% ${(0.5 + k) * 100}%, 100% ${(0.5 - k) * 100}%, 100% 100%, 0% 100%)`;
    body = (
      <AbsoluteFill>
        <AbsoluteFill style={{ clipPath: upper, transform: `translate(${-nx * d - e * 160}px, ${-ny * d}px) rotate(${-e * 4}deg)` }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ clipPath: lower, transform: `translate(${nx * d + e * 160}px, ${ny * d}px) rotate(${e * 4}deg)` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (outT === "shatter" && outMove) {
    const e = E.in(po);
    body = (
      <AbsoluteFill>
        {SHARDS.map((poly, i) => {
          const [dx, dy, r] = SHARD_DIR[i];
          return (
            <AbsoluteFill key={i} style={{ clipPath: `polygon(${poly})`, transformOrigin: "50% 50%", transform: `translate(${dx * e * 900}px, ${dy * e * 700}px) rotate(${r * e}deg) scale(${1 + e * 0.6})`, opacity: 1 - e * 0.6 }}>
              {children}
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
    );
  }
  const blur = (inMove && inT === "whip") || (outMove && (outT === "whip" || outT === "slash" || outT === "shatter"));
  return blur ? <CameraMotionBlur shutterAngle={240} samples={7}>{body}</CameraMotionBlur> : <>{body}</>;
};

export const SlashLine: React.FC<{ angle?: number; at: number; color?: string; offY?: number; w?: number }> = ({ angle = -18, at, color = C.accent, offY = 0, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const draw = lerp(f, at, at + 5, 0, 1);
  const fade = lerp(f, at + 6, at + 14, 1, 0, E.in);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
      <div style={{ position: "absolute", left: -200, top: 540 + offY - w / 2, width: 2320 * draw, height: w, borderRadius: w, background: `linear-gradient(90deg, transparent, ${color} 30%, #fff 80%, #fff)`, transform: `rotate(${angle}deg)`, transformOrigin: "200px 50%", boxShadow: `0 0 40px ${color}, 0 0 90px ${color}` }} />
    </AbsoluteFill>
  );
};

export const Flash: React.FC<{ at: number; len?: number; color?: string; peak?: number }> = ({ at, len = 8, color = "#fff", peak = 1 }) => {
  const f = useCurrentFrame();
  const o = f < at ? 0 : interpolate(f, [at, at + 2, at + len], [0, peak, 0], clamp);
  return <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: "none" }} />;
};

export const Rings: React.FC<{ at: number; color?: string; x?: string; y?: string; size?: number }> = ({ at, color = C.accent, x = "50%", y = "50%", size = 900 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[0, 5, 10].map((d, i) => {
        if (f < at + d) return null;
        const p = lerp(f, at + d, at + d + 26, 0, 1);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: size * p, height: size * p, marginLeft: (-size * p) / 2, marginTop: (-size * p) / 2, borderRadius: "50%", border: `${5 - i}px solid ${color}`, opacity: (1 - p) * 0.9 }} />;
      })}
    </AbsoluteFill>
  );
};

export const Shake: React.FC<{ at: number; amp?: number; children: React.ReactNode }> = ({ at, amp = 16, children }) => {
  const k = useCurrentFrame() - at;
  const s = k >= 0 && k < 10 ? (10 - k) / 10 : 0;
  return <AbsoluteFill style={{ transform: `translate(${Math.sin(k * 3.1) * amp * s}px, ${Math.cos(k * 2.3) * amp * s}px)` }}>{children}</AbsoluteFill>;
};

/* ---------- full-screen overlays. `at` is the absolute cut frame they must hide. ---------- */

/** Skewed colour bands sweep across and hide the cut. */
export const Bands: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const cols = [C.accent, "#ffffff", C.primary, C.accent];
  const start = at - 8;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {cols.map((c, i) => {
        const p = lerp(f, start + i * 1.5, start + 12 + i * 1.5, 0, 1, E.inOut);
        if (p <= 0 || p >= 1) return null;
        const x = interpolate(p, [0, 1], [2400, -3000]);
        return <div key={i} style={{ position: "absolute", left: x, top: -400 + i * 40, width: 1500, height: 1900, background: c, transform: "skewX(-24deg)", boxShadow: "0 0 60px rgba(0,0,0,0.25)" }} />;
      })}
    </AbsoluteFill>
  );
};

/** A brand-coloured panel with streaks whips across. The sprint pose crosses it if provided. */
export const SpeedLines: React.FC<{ at: number; len?: number }> = ({ at, len = 9 }) => {
  const f = useCurrentFrame();
  const { width: W } = useVideoConfig();
  if (f < at - len || f > at + len) return null;
  const inP = lerp(f, at - len, at - 1, 0, 1);
  const outP = lerp(f, at + 1, at + len, 0, 1, E.in);
  const x = (1 - inP) * W * 1.25 - outP * W * 1.25;
  const run = interpolate(f, [at - len, at + len], [W + 300, -700], clamp);
  const streaks = [
    [90, 380, 0.9], [230, 620, 0.5], [340, 260, 0.8], [470, 760, 0.45], [600, 300, 0.9], [720, 540, 0.5], [860, 420, 0.8], [980, 240, 0.45],
  ];
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>
        <div style={{ position: "absolute", left: -260, top: -40, width: W + 520, height: 1160, transform: "skewX(-20deg)", overflow: "hidden", borderLeft: `26px solid ${C.accent}`, borderRight: `26px solid ${C.accent}` }}>
          <div style={{ position: "absolute", inset: 0, transform: "skewX(20deg) scale(1.3)" }}><BrandBg /></div>
        </div>
        {streaks.map(([top, w, o], i) => (
          <div key={i} style={{ position: "absolute", top, left: ((i * 431 + (f - at) * -130) % 2400) + 500, width: w, height: i % 2 ? 4 : 7, borderRadius: 7, background: i % 3 ? C.white : C.accent, opacity: o }} />
        ))}
      </AbsoluteFill>
      {brand.assets.sprint && <Img src={staticFile(brand.assets.sprint)} style={{ position: "absolute", top: 180, left: run, height: 760 }} />}
    </AbsoluteFill>
  );
};

/** The mascot's face rushes up to fill the screen, hides the cut, then leaves upward. */
export const MaskWipe: React.FC<{ at: number; len?: number }> = ({ at, len = 12 }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  if (f < at - len || f > at + len) return null;
  const m = brand.mascotFace;
  const grow = lerp(f, at - len, at - 1, 0.04, 1, Easing.bezier(0.5, 0, 0.1, 1));
  const leave = lerp(f, at + 3, at + len, 0, 1, E.in);
  const D = 3000; // head diameter once it fills a 1920x1080 frame
  const ty = (1 - grow) * H * 0.9 - leave * (D + H);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: W / 2 - D / 2, top: H / 2 - D / 2, width: D, height: D, transform: `translateY(${ty}px) scale(${grow})` }}>
        <svg viewBox="0 0 1000 1000" width={D} height={D} style={{ overflow: "visible" }}>
          {m.ears === "long" && (
            <g fill={m.color}>
              <rect x="285" y="-500" width="130" height="640" rx="65" transform="rotate(-8 350 140)" />
              <rect x="585" y="-500" width="130" height="640" rx="65" transform="rotate(8 650 140)" />
            </g>
          )}
          {m.ears === "round" && (
            <g fill={m.color}>
              <circle cx="190" cy="120" r="130" />
              <circle cx="810" cy="120" r="130" />
            </g>
          )}
          <circle cx="500" cy="500" r="480" fill={m.color} stroke={m.ring} strokeWidth="10" />
          <g fill={m.features}>
            <path d="M395 455 q-52 -22 -96 2 q10 56 52 54 q34 -2 44 -56z" />
            <path d="M605 455 q52 -22 96 2 q-10 56 -52 54 q-34 -2 -44 -56z" />
            <path d="M484 535 h32 l-16 20z" />
          </g>
          <path d="M455 585 q45 28 90 -4" fill="none" stroke={m.features} strokeWidth="7" strokeLinecap="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

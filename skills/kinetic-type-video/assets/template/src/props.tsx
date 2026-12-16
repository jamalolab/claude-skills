// Graphic props used inside beats (all timings in ABSOLUTE seconds)
import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useVideoConfig } from "remotion";
import { C, clamp, G, useBeat, useLocal, useV } from "./kit";
import { contrast, theme } from "./theme";

const sp = (local: number, fps: number, cfg: keyof typeof theme.spring = "snappy") =>
  spring({ frame: Math.max(0, local), fps, config: theme.spring[cfg] });

export const Avatar: React.FC<{ t: number; x: number; y: number; h: number; silhouette?: boolean; circle?: boolean; src?: string; aspect?: number; grayscale?: boolean }> = ({ t, x, y, h, silhouette, circle, src = "portrait.png", aspect = 0.735, grayscale = true }) => {
  const local = useLocal(t);
  const { fps } = useVideoConfig();
  const s = sp(local, fps, "smooth");
  const cs = sp(local - 3, fps, "bouncy");
  const w = h * aspect;
  const breathe = Math.sin(local / 22) * 6;
  if (local < 0) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h }}>
      {circle ? (
        <div style={{
          position: "absolute", left: w / 2 - h * 0.42, top: h * 0.12, width: h * 0.84, height: h * 0.84, borderRadius: "50%",
          background: C.accent, transform: `scale(${cs})`, boxShadow: `0 0 120px rgba(${G},0.4)`,
        }} />
      ) : null}
      <Img src={staticFile("media/" + src)} style={{
        position: "absolute", width: "100%", height: "100%", objectFit: "contain",
        transform: `translateY(${(1 - s) * 140 + breathe}px) scale(${0.9 + 0.1 * s})`,
        filter: silhouette ? "brightness(0)" : grayscale ? "grayscale(1) contrast(1.25) brightness(1.05)" : undefined,
        opacity: Math.min(1, s * 1.5),
      }} />
    </div>
  );
};

export const BigGlyph: React.FC<{ t: number; ch: string; x: number; y: number; size: number; color?: string; rot?: number; outline?: boolean }> = ({ t, ch, x, y, size, color = C.accent, rot = 12, outline }) => {
  const local = useLocal(t);
  const { fps } = useVideoConfig();
  const { bg } = useBeat();
  const s = sp(local, fps, "bouncy");
  if (local < 0) return null;
  const wob = Math.sin(local / 10) * 3;
  const light = bg === "light" && contrast(color, C.light) < 3;
  return (
    <div style={{
      position: "absolute", left: x, top: y, fontFamily: theme.font.wide, fontWeight: 900, fontStretch: "100%",
      fontSize: size, lineHeight: 1, color: outline ? "transparent" : color,
      WebkitTextStroke: outline ? `6px ${color}` : light ? `10px ${C.ink}` : undefined, paintOrder: "stroke fill",
      transform: `translate(-50%,-50%) scale(${s}) rotate(${rot * s + wob}deg)`,
    }}>{ch}</div>
  );
};

/** After-Effects-like timeline panel with keyframes popping in */
export const Timeline: React.FC<{ t: number; kfStart: number }> = ({ t, kfStart }) => {
  const local = useLocal(t);
  const kl = useLocal(kfStart);
  const { fps } = useVideoConfig();
  const s = sp(local, fps, "smooth");
  const rows = ["Text", "Shape Layer 1", "Shape Layer 2", "Camera", "Null 1"];
  const head = interpolate(kl, [0, 40], [0.05, 0.92], { ...clamp, easing: theme.ease.inOut });
  const v = useV();
  return (
    <div style={{
      position: "absolute", left: v ? 540 - 560 : 960 - 560, top: v ? 1000 : 560, width: 1120, height: 380, borderRadius: 18,
      background: C.light, boxShadow: "0 50px 100px rgba(0,0,0,0.6)", padding: "26px 30px",
      transform: `translateY(${(1 - s) * 500}px) rotateX(${(1 - s) * 30}deg) scale(${v ? 0.86 : 1})`, opacity: s, fontFamily: theme.font.mono, color: C.ink,
    }}>
      <div style={{ fontSize: 20, marginBottom: 18, opacity: 0.7, letterSpacing: "0.1em" }}>■ COMP 1 · 0;00;15;22</div>
      {rows.map((r, i) => (
        <div key={r} style={{ display: "flex", alignItems: "center", height: 58, borderTop: "1px solid rgba(0,0,0,0.12)" }}>
          <div style={{ width: 250, fontSize: 19 }}>● {r}</div>
          <div style={{ position: "relative", flex: 1, height: 14, background: "rgba(0,0,0,0.08)", borderRadius: 7 }}>
            {i % 2 === 1 ? <div style={{ position: "absolute", left: "18%", width: "45%", height: 14, background: C.accent, borderRadius: 7, opacity: 0.85 }} /> : null}
            {new Array(5).fill(0).map((_, k) => {
              const at = (i * 5 + k) * 1.1;
              const ks = sp(kl - at, fps, "bouncy");
              const px = 6 + k * 21 + random("kf" + i + k) * 10;
              return (
                <div key={k} style={{
                  position: "absolute", left: `${px}%`, top: -4, width: 22, height: 22, background: k % 3 === 0 ? C.accent : C.ink,
                  transform: `rotate(45deg) scale(${kl - at < 0 ? 0 : ks})`,
                }} />
              );
            })}
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 30 + 250 + (1120 - 60 - 250) * head, top: 60, width: 3, height: 300, background: C.accent }} />
    </div>
  );
};

/** video-player window with a play button */
export const Player: React.FC<{ t: number; expandAt?: number }> = ({ t, expandAt }) => {
  const local = useLocal(t);
  const el = useLocal(expandAt ?? 9999);
  const { fps } = useVideoConfig();
  const s = sp(local, fps, "smooth");
  const ex = interpolate(el, [0, 10], [0, 1], { ...clamp, easing: theme.ease.in });
  const v = useV();
  const w = v ? 860 + ex * 1400 : 760 + ex * 1400, h = v ? 490 + ex * 1600 : 430 + ex * 800;
  const cx = v ? 540 : 1350 - ex * 390, cy = v ? 1350 - ex * 400 : 560 - ex * 20;
  const ps = sp(local - 6, fps, "bouncy");
  if (local < 0) return null;
  return (
    <div style={{
      position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: 26 * (1 - ex),
      border: `3px solid rgba(255,255,255,0.35)`, background: `rgba(${G},0.06)`, backdropFilter: "blur(4px)",
      transform: `scale(${0.7 + 0.3 * s}) rotate(${(1 - s) * -6}deg)`, opacity: s,
    }}>
      <div style={{
        position: "absolute", left: "50%", top: "50%", width: 0, height: 0, transform: `translate(-30%,-50%) scale(${ps})`,
        borderLeft: "110px solid " + C.accent, borderTop: "66px solid transparent", borderBottom: "66px solid transparent",
      }} />
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 28, height: 6, background: "rgba(255,255,255,0.25)", borderRadius: 3 }}>
        <div style={{ width: `${interpolate(local, [0, 30], [0, 35], clamp)}%`, height: 6, background: C.accent, borderRadius: 3 }} />
      </div>
    </div>
  );
};

/** coded phone UI to illustrate "UI animation" */
export const UiMock: React.FC<{ t: number }> = ({ t }) => {
  const local = useLocal(t);
  const { fps } = useVideoConfig();
  const s = sp(local, fps, "smooth");
  const on = local > 14;
  const tog = sp(local - 14, fps, "bouncy");
  const ring = interpolate(local, [6, 36], [0, 0.78], { ...clamp, easing: theme.ease.out });
  const v = useV();
  if (local < 0) return null;
  return (
    <div style={{
      position: "absolute", left: v ? 325 : 1290, top: v ? 860 : 110, width: 430, height: 860, borderRadius: 56, background: C.bg,
      border: `3px solid ${C.panel}`, boxShadow: "0 60px 120px rgba(0,0,0,0.7)", padding: 34,
      transform: `translateY(${(1 - s) * 700}px) rotate(${(1 - s) * 10 + Math.sin(local / 20)}deg)`,
      fontFamily: theme.font.mono, color: C.light,
    }}>
      <div style={{ fontSize: 18, opacity: 0.6, letterSpacing: "0.1em" }}>DASHBOARD</div>
      <svg width="360" height="300" style={{ marginTop: 20 }}>
        <circle cx="180" cy="150" r="110" stroke={C.panel} strokeWidth="26" fill="none" />
        <circle cx="180" cy="150" r="110" stroke={C.accent} strokeWidth="26" fill="none" strokeLinecap="round"
          strokeDasharray={`${2 * Math.PI * 110 * ring} 999`} transform="rotate(-90 180 150)" />
        <text x="180" y="168" textAnchor="middle" fill={C.light} fontSize="52" fontFamily={theme.font.wide} fontWeight="900">{Math.round(ring * 100)}%</text>
      </svg>
      {[0, 1, 2].map((i) => {
        const bs = sp(local - 8 - i * 4, fps, "snappy");
        return (
          <div key={i} style={{ height: 58, marginTop: 18, borderRadius: 16, background: C.panel, display: "flex", alignItems: "center", padding: "0 18px", transform: `translateX(${(1 - bs) * 300}px)`, opacity: bs }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: i === 0 ? C.accent : C.dim }} />
            <div style={{ marginLeft: 16, height: 10, width: 120 + i * 40, borderRadius: 5, background: C.dim }} />
          </div>
        );
      })}
      <div style={{ marginTop: 28, width: 120, height: 62, borderRadius: 40, background: on ? C.accent : C.dim, position: "relative" }}>
        <div style={{ position: "absolute", top: 7, left: 8 + 56 * (on ? tog : 0), width: 48, height: 48, borderRadius: 30, background: C.light }} />
      </div>
    </div>
  );
};

export const ToolTile: React.FC<{ t: number; label: string; name: string; x: number; y: number; size?: number; gray?: boolean; fallAt?: number; idx?: number }> = ({ t, label, name, x, y, size = 250, gray, fallAt, idx = 0 }) => {
  const local = useLocal(t);
  const fl = useLocal(fallAt ?? 9999);
  const { fps } = useVideoConfig();
  const s = sp(local, fps, "bouncy");
  const fall = fl > 0 ? fl : 0;
  const fy = fall * fall * 2.2;
  const fr = fall * (idx % 2 ? 3 : -3);
  if (local < 0) return null;
  return (
    <div style={{
      position: "absolute", left: x - size / 2, top: y - size / 2, width: size, transform: `translateY(${fy + Math.sin(local / 15 + idx) * 6}px) rotate(${fr}deg) scale(${s})`,
      textAlign: "center",
    }}>
      <div style={{
        width: size, height: size, borderRadius: size * 0.22, background: gray ? C.panel : C.panel,
        border: `4px solid ${gray ? C.dim : C.accent}`, display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: gray ? "none" : `0 0 60px rgba(${G},0.35)`,
      }}>
        <span style={{ fontFamily: theme.font.wide, fontWeight: 800, fontStretch: "100%", fontSize: size * 0.42, color: gray ? C.dim : C.light }}>{label}</span>
      </div>
      <div style={{ marginTop: 22, fontFamily: theme.font.mono, fontSize: 26, letterSpacing: "0.1em", color: gray ? C.dim : C.light, textTransform: "uppercase" }}>{name}</div>
    </div>
  );
};

export const Sparkle: React.FC<{ t: number; x: number; y: number; size: number; color?: string }> = ({ t, x, y, size, color = C.accent }) => {
  const local = useLocal(t);
  const { fps } = useVideoConfig();
  const s = sp(local, fps, "bouncy");
  if (local < 0) return null;
  const pulse = 1 + Math.sin(local / 5) * 0.08;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${s * pulse}) rotate(${local * 2}deg)`, filter: `drop-shadow(0 0 20px ${color})` }}>
      <path d="M0,-50 C6,-8 8,-6 50,0 C8,6 6,8 0,50 C-6,8 -8,6 -50,0 C-8,-6 -6,-8 0,-50Z" fill={color} />
    </svg>
  );
};

export const Starburst: React.FC<{ t: number; x: number; y: number; size: number; color: string }> = ({ t, x, y, size, color }) => {
  const local = useLocal(t);
  const { fps } = useVideoConfig();
  const s = sp(local, fps, "bouncy");
  const n = 18;
  const pts = new Array(n * 2).fill(0).map((_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? 50 : 30 + random("sb" + i) * 8;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(" ");
  if (local < 0) return null;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${s}) rotate(${local * 0.8}deg)` }}>
      <polygon points={pts} fill={color} />
    </svg>
  );
};

export const Grid: React.FC<{ t: number; color: string }> = ({ t, color }) => {
  const local = useLocal(t);
  return (
    <AbsoluteFill>
      {new Array(12).fill(0).map((_, i) => {
        const e = interpolate(local, [i * 1.2, i * 1.2 + 14], [0, 1], { ...clamp, easing: theme.ease.out });
        const vertical = i < 7;
        const pos = vertical ? `${8 + i * 14}%` : `${13 + (i - 7) * 18.5}%`;
        return (
          <div key={i} style={{
            position: "absolute", background: color, opacity: 0.18,
            left: vertical ? pos : 0, top: vertical ? 0 : pos, width: vertical ? 2 : `${e * 100}%`, height: vertical ? `${e * 100}%` : 2,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

export const Timecode: React.FC<{ t: number; color: string }> = ({ t, color }) => {
  const local = useLocal(t);
  const f = Math.max(0, Math.floor(local));
  const tc = `00:00:${String((Math.floor(t) + Math.floor((f + 20) / 30)) % 60).padStart(2, "0")}:${String((f + 20) % 30).padStart(2, "0")}`;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: useV() ? 1180 : 760, textAlign: "center", fontFamily: theme.font.mono, fontSize: 64, letterSpacing: "0.12em", color, opacity: local < 0 ? 0 : 1 }}>{tc}</div>
  );
};

export const FilmStrip: React.FC<{ t: number; imgs: string[]; y: number }> = ({ t, imgs, y }) => {
  const local = useLocal(t);
  const e = interpolate(local, [0, 12], [0, 1], { ...clamp, easing: theme.ease.out });
  const x = -local * 9 + (1 - e) * 900;
  return (
    <div style={{ position: "absolute", left: 0, top: y, height: 300, width: 4000, display: "flex", gap: 24, transform: `translateX(${x}px)`, opacity: e }}>
      {[...imgs, ...imgs].map((s, i) => (
        <div key={i} style={{ width: 400, height: 300, borderRadius: 10, overflow: "hidden", border: `6px solid ${C.panel}`, flexShrink: 0 }}>
          <Img src={staticFile("media/" + s)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ))}
    </div>
  );
};

export const Wipe: React.FC<{ t: number; color: string }> = ({ t, color }) => {
  const local = useLocal(t);
  const e = interpolate(local, [0, 16], [0, 1], { ...clamp, easing: theme.ease.inOut });
  return <div style={{ position: "absolute", left: `${-40 + e * 160}%`, top: -200, width: "35%", height: 2400, background: color, transform: "skewX(-18deg)", opacity: 0.9 }} />;
};

export const Brackets: React.FC<{ t: number; color: string; w: number; h: number; cx?: number; cy?: number }> = ({ t, color, w, h, cx = 960, cy = 540 }) => {
  const local = useLocal(t);
  const e = interpolate(local, [0, 14], [0, 1], { ...clamp, easing: theme.ease.out });
  const W = w * (1.6 - 0.6 * e), H = h * (1.6 - 0.6 * e);
  const L = 70;
  const corner = (sx: number, sy: number) => (
    <div style={{
      position: "absolute", left: cx + sx * W / 2 - (sx > 0 ? L : 0), top: cy + sy * H / 2 - (sy > 0 ? L : 0), width: L, height: L,
      borderLeft: sx < 0 ? `5px solid ${color}` : undefined, borderRight: sx > 0 ? `5px solid ${color}` : undefined,
      borderTop: sy < 0 ? `5px solid ${color}` : undefined, borderBottom: sy > 0 ? `5px solid ${color}` : undefined,
    }} />
  );
  if (local < 0) return null;
  return (
    <AbsoluteFill style={{ opacity: e }}>
      {corner(-1, -1)}{corner(1, -1)}{corner(-1, 1)}{corner(1, 1)}
      <div style={{ position: "absolute", left: cx - 1, top: cy - 30, width: 2, height: 60, background: color }} />
      <div style={{ position: "absolute", left: cx - 30, top: cy - 1, width: 60, height: 2, background: color }} />
    </AbsoluteFill>
  );
};

export const Glow: React.FC<{ t: number; x: number; y: number; grow?: number }> = ({ t, x, y, grow = 0 }) => {
  const local = useLocal(t);
  const { fps } = useVideoConfig();
  const s = sp(local, fps, "bouncy");
  if (local < 0) return null;
  const r = 30 + grow;
  return (
    <>
      <div style={{ position: "absolute", left: x - 160, top: y - 160, width: 320, height: 320, borderRadius: "50%", border: `2px solid rgba(${G},${0.5 * s})`, transform: `scale(${s * (1 + Math.sin(local / 8) * 0.04)})` }} />
      <div style={{ position: "absolute", left: x - r / 2, top: y - r / 2, width: r, height: r, borderRadius: "50%", background: C.accent, boxShadow: `0 0 60px 20px rgba(${G},0.6)`, transform: `scale(${s})` }} />
    </>
  );
};

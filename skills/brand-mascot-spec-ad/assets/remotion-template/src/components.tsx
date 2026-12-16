import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { brand } from "./brand.config";
import { isRTL, theme } from "./theme";

const C = theme.colors;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const BrandBg: React.FC = () => {
  const f = useCurrentFrame();
  const d1 = Math.sin(f / 50) * 60;
  const d2 = Math.cos(f / 65) * 50;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${C.mid} 0%, ${C.primary} 45%, ${C.deep} 100%)` }}>
      <div style={{ position: "absolute", width: 1300, height: 1300, borderRadius: "50%", top: -600, left: -350 + d1, filter: "blur(80px)", background: `radial-gradient(circle, ${C.accent}22, transparent 62%)` }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, borderRadius: "50%", bottom: -520, right: -300 - d2, filter: "blur(90px)", background: `radial-gradient(circle, ${C.accent}18, transparent 65%)` }} />
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ o?: number }> = ({ o = 0.05 }) => {
  const f = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: noise, backgroundSize: "220px", backgroundPosition: `${(f * 7) % 220}px ${(f * 13) % 220}px`, opacity: o, mixBlendMode: "overlay" }} />;
};

export const Vignette: React.FC<{ o?: number }> = ({ o = 0.25 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,${o}) 100%)` }} />
);

export const Txt: React.FC<{ children: React.ReactNode; size: number; color?: string; weight?: number; style?: React.CSSProperties }> = ({ children, size, color = C.white, weight = 800, style }) => (
  <div style={{ fontFamily: theme.font, fontSize: size, fontWeight: weight, color, direction: brand.direction, lineHeight: 1.15, whiteSpace: "nowrap", ...style }}>{children}</div>
);

/** Dashed box that stands in for any asset that is still null. */
export const Placeholder: React.FC<{ label: string; style?: React.CSSProperties }> = ({ label, style }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 18, border: `4px dashed ${C.accent}`, borderRadius: 28, background: `${C.deep}CC`, color: C.white, fontFamily: theme.font, fontWeight: 700, fontSize: 30, direction: "ltr", ...style }}>
    {label}
  </div>
);

export const Picture: React.FC<{ src: string | null; label: string; h: number; w?: number; style?: React.CSSProperties }> = ({ src, label, h, w, style }) =>
  src ? (
    <Img src={staticFile(src)} style={{ height: h, objectFit: "contain", ...style }} />
  ) : (
    <Placeholder label={label} style={{ height: h, width: w ?? h * 0.62, ...style }} />
  );

export const Clip: React.FC<{ src: string | null; label: string; from: number; rate?: number; zoom?: [number, number]; style?: React.CSSProperties }> = ({ src, label, from, rate = 1, zoom = [1, 1], style }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = interpolate(f, [0, durationInFrames], zoom, clamp);
  if (!src) {
    return (
      <AbsoluteFill>
        <BrandBg />
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <Placeholder label={`${label} (video clip)`} style={{ width: 900, height: 420, fontSize: 40, transform: `scale(${s})` }} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo muted src={staticFile(src)} startFrom={Math.round(from)} playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s})`, ...style }} />
    </AbsoluteFill>
  );
};

export const Mark: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) =>
  brand.assets.mark ? (
    <Img src={staticFile(brand.assets.mark)} style={{ width: size, height: size, ...style }} />
  ) : (
    <div style={{ width: size, height: size, borderRadius: "50%", background: C.accent, display: "flex", alignItems: "center", justifyContent: "center", color: C.deep, fontFamily: theme.font, fontWeight: 900, fontSize: size * 0.56, ...style }}>
      {brand.name.charAt(0)}
    </div>
  );

export const Wordmark: React.FC<{ h: number; style?: React.CSSProperties }> = ({ h, style }) =>
  brand.assets.wordmark ? (
    <Img src={staticFile(brand.assets.wordmark)} style={{ height: h, ...style }} />
  ) : (
    <div style={{ fontFamily: theme.font, fontWeight: 900, fontSize: h * 0.82, lineHeight: 1.15, color: C.white, whiteSpace: "nowrap", direction: "ltr", ...style }}>{brand.name}</div>
  );

export const Price: React.FC<{ value: string; size: number; color?: string }> = ({ value, size, color = C.accent }) => {
  const [a, b] = value.split(".");
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, fontFamily: theme.font, color, fontWeight: 900, direction: "ltr" }}>
      <span style={{ fontSize: size, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{a}</span>
      <span style={{ fontSize: size * 0.42, lineHeight: 1.2, marginTop: size * 0.04, fontVariantNumeric: "tabular-nums" }}>{b}</span>
      <span style={{ fontSize: size * 0.26, fontWeight: 600, alignSelf: "flex-end", marginBottom: size * 0.1, color: C.white, opacity: 0.85 }}>{brand.currency}</span>
    </div>
  );
};

export const fmtTime = (secLeft: number) => {
  const s = Math.max(0, Math.round(secLeft));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/** Sides flip with text direction so the copy always reads away from the mascot. */
export const copySide = (px: number) => (isRTL ? { right: px } : { left: px });
export const artSide = (px: number) => (isRTL ? { left: px } : { right: px });

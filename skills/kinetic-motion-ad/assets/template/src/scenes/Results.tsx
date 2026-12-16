import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, E, F, SPR, SceneProps, clamp, rgba, useLayout } from "../theme";
import { Card, SCRIPT } from "../script";
import { Dust, Flash, Flip, Horizon, Punch, Spark } from "../components/Kinetic";

/** Branded stand-in screen when a card has no media. */
const MockScreen: React.FC<{ title: string; i: number }> = ({ title, i }) => {
  const frame = useCurrentFrame();
  const bars = [0.8, 0.55, 0.7, 0.4];
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 90% 70% at ${30 + i * 15}% 20%, ${rgba(C.accent, 0.35)} 0%, ${C.surface} 60%, ${C.bgDeep} 100%)`,
        padding: 26,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <div style={{ height: 10, width: 60, borderRadius: 5, backgroundColor: "rgba(255,255,255,0.25)", alignSelf: "center" }} />
      <div
        style={{
          marginTop: 40,
          fontFamily: F.hero,
          fontWeight: 900,
          fontSize: 54,
          color: C.white,
          lineHeight: 1,
          transform: `translateY(${Math.sin(frame / 20 + i) * 4}px)`,
        }}
      >
        {title}
      </div>
      {bars.map((w, k) => (
        <div
          key={k}
          style={{
            height: 14,
            borderRadius: 7,
            width: `${w * (0.85 + 0.15 * Math.sin(frame / 25 + k + i))}%`,
            backgroundColor: k === 0 ? C.accent : "rgba(255,255,255,0.14)",
          }}
        />
      ))}
      <div
        style={{
          marginTop: "auto",
          height: 150,
          borderRadius: 18,
          background: `linear-gradient(135deg, ${rgba(C.accent, 0.5)}, rgba(255,255,255,0.04))`,
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      />
    </AbsoluteFill>
  );
};

const Media: React.FC<{ card: Card; at: number; i: number }> = ({ card, at, i }) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  if (card.video)
    return (
      <Sequence from={at} layout="none">
        <OffthreadVideo src={staticFile(card.video)} startFrom={Math.round((card.from ?? 0) * fps)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>
    );
  if (card.image)
    return (
      <Img
        src={staticFile(card.image)}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + (frame / 180) * 0.08})` }}
      />
    );
  return <MockScreen title={card.mock ?? card.tag} i={i} />;
};

// Header + 4 cards slam in (row in 16:9, 2×2 grid in 9:16) + badge, then whip out.
export const Results: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { V, W } = useLayout();
  const R = SCRIPT.results;
  const rtl = SCRIPT.dir === "rtl";
  const t = frame / fps;

  const ENTER = [1, 8, 15, 22];
  const BADGE_AT = Math.round(dur * 0.47);
  const EXIT = dur - 16;

  const cw = V ? 320 : 292;
  const ch = V ? 569 : 520;
  const gap = V ? 34 : 40;
  const cards = R.cards.slice(0, 4);
  const rowW = cards.length * cw + (cards.length - 1) * gap;
  const HEAD_TOP = V ? 270 : 92;
  const BADGE_TOP = V ? 1575 : 920;
  // reading order: first card on the reading-start side
  const cardPos = (i: number) => {
    if (V) {
      const first = i % 2 === 0;
      const rightSide = rtl ? first : !first;
      return { left: rightSide ? W / 2 + gap / 2 : W / 2 - gap / 2 - cw, top: 370 + Math.floor(i / 2) * (ch + gap) };
    }
    const k = rtl ? i : cards.length - 1 - i;
    return { left: (W + rowW) / 2 - (k + 1) * cw - k * gap, top: 300 };
  };

  const rotX = interpolate(frame, [0, dur - 20], [16, 5], { ...clamp, easing: E.inOut });
  const rotY = interpolate(frame, [0, dur - 20], [-12, 7], { ...clamp, easing: E.inOut });
  const push = interpolate(frame, [BADGE_AT - 10, dur - 20], [1, V ? 1.04 : 1.07], { ...clamp, easing: E.inOut });
  const exitY = interpolate(frame, [EXIT, dur - 1], [0, V ? -2000 : -1300], { ...clamp, easing: E.in });
  const exitBlur = interpolate(frame, [EXIT, dur - 1], [0, 26], { ...clamp, easing: E.in });
  const words = R.header.split(" ");

  return (
    <AbsoluteFill>
      <Flip tone="dark" />
      <Horizon energy={0.5} />
      <Dust seed="rs" count={32} />
      <AbsoluteFill style={{ transform: `translateY(${exitY}px)`, filter: exitBlur > 0.3 ? `blur(${exitBlur}px)` : undefined }}>
        <Punch hits={ENTER.map((e) => e + 6)} amount={0.018}>
          <div style={{ position: "absolute", top: HEAD_TOP, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, direction: SCRIPT.dir }}>
            <div style={{ opacity: interpolate(frame, [0, 8], [0, 1], clamp), transform: `scale(${interpolate(frame, [0, 12], [0.4, 1], { ...clamp, easing: E.back })})` }}>
              <Spark size={44} rot={frame * 2.5} />
            </div>
            {words.map((w, i) => {
              const p = spring({ frame: frame - 2 - i * 3, fps, config: SPR.snappy });
              const bl = interpolate(frame - 2 - i * 3, [0, 10], [10, 0], { ...clamp, easing: E.out });
              return (
                <span
                  key={i}
                  style={{
                    fontFamily: rtl ? F.ar : F.lat,
                    fontWeight: rtl ? 800 : 700,
                    fontSize: 58,
                    color: C.white,
                    opacity: p,
                    transform: `translateY(${interpolate(p, [0, 1], [26, 0])}px)`,
                    filter: bl > 0.3 ? `blur(${bl}px)` : undefined,
                    display: "inline-block",
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>

          <AbsoluteFill style={{ perspective: 1800 }}>
            <AbsoluteFill style={{ transform: `scale(${push}) rotateX(${rotX}deg) rotateY(${rotY}deg)`, transformOrigin: "50% 58%", transformStyle: "preserve-3d" }}>
              {cards.map((card, i) => {
                const at = ENTER[i];
                const p = spring({ frame: frame - at, fps, config: SPR.impact });
                const bl = interpolate(frame - at, [0, 9], [16, 0], { ...clamp, easing: E.out });
                const { left, top } = cardPos(i);
                const bob = Math.sin(t * 1.6 + i * 1.3) * 6;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left,
                      top,
                      width: cw,
                      height: ch,
                      borderRadius: 22,
                      overflow: "hidden",
                      backgroundColor: C.surface,
                      border: `1px solid ${C.borderStrong}`,
                      boxShadow: "0 40px 90px rgba(0,0,0,0.7)",
                      opacity: interpolate(frame - at, [0, 4], [0, 1], clamp),
                      transform: `translateY(${interpolate(p, [0, 1], [V ? 1300 : 760, 0]) + bob}px) rotate(${interpolate(p, [0, 1], [i % 2 ? 9 : -9, 0])}deg) scale(${interpolate(p, [0, 1], [0.8, 1])})`,
                      filter: bl > 0.3 ? `blur(${bl}px)` : undefined,
                    }}
                  >
                    <Media card={card} at={at} i={i} />
                    <div style={{ position: "absolute", inset: 0, borderRadius: 22, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2)" }} />
                    <div
                      style={{
                        position: "absolute",
                        left: 14,
                        bottom: 14,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "6px 12px",
                        borderRadius: 99,
                        backgroundColor: rgba(C.bg, 0.8),
                        border: "1px solid rgba(255,255,255,0.16)",
                        fontFamily: F.mono,
                        fontSize: 15,
                        color: C.white,
                      }}
                    >
                      <span style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.accent }} />
                      {card.tag}
                    </div>
                  </div>
                );
              })}
            </AbsoluteFill>
          </AbsoluteFill>

          {frame >= BADGE_AT &&
            (() => {
              const p = spring({ frame: frame - BADGE_AT, fps, config: SPR.snappy });
              return (
                <div style={{ position: "absolute", left: 0, right: 0, top: BADGE_TOP, display: "flex", justifyContent: "center" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      direction: SCRIPT.dir,
                      padding: "14px 30px",
                      borderRadius: 99,
                      backgroundColor: "rgba(255,255,255,0.06)",
                      border: `1px solid ${C.borderStrong}`,
                      fontFamily: rtl ? F.ar : F.lat,
                      fontWeight: 700,
                      fontSize: 34,
                      color: C.white,
                      opacity: p,
                      transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px) scale(${interpolate(p, [0, 1], [0.9, 1])})`,
                    }}
                  >
                    <span style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: C.accent, boxShadow: `0 0 18px ${C.accent}` }} />
                    {R.badge[0]}
                    <span style={{ color: C.dim }}>·</span>
                    {R.badge[1]}
                  </div>
                </div>
              );
            })()}
        </Punch>
      </AbsoluteFill>
      <Flash at={[0]} color={C.accent} max={0.4} />
    </AbsoluteFill>
  );
};

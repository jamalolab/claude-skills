import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, E, F, SPR, SceneProps, clamp, fitSize, useLayout } from "../theme";
import { SCRIPT } from "../script";
import { Cursor, Dust, Flip, Horizon, Punch, Smash, Spark } from "../components/Kinetic";

// Typing the request → cursor clicks send → accent iris → big "done" word.
export const Prompt: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { V, W, H } = useLayout();
  const P = SCRIPT.prompt;
  const rtl = SCRIPT.dir === "rtl";

  const TYPE_START = Math.round(dur * 0.1);
  const TYPE_END = Math.round(dur * 0.53);
  const CLICK = Math.round(dur * 0.68);
  const IRIS = CLICK + 6;

  const CW = V ? 980 : 1180;
  const CH = V ? 250 : 230;
  const CX = (W - CW) / 2;
  const CY = V ? 820 : 470;
  const SEND = { x: CX + CW - 64, y: CY + CH - 56 };
  const full = P.text + P.highlight;
  const textSize = Math.min(V ? 42 : 48, (CW - 130) / Math.max(1, full.length * 0.5));

  const pCard = spring({ frame, fps, config: SPR.smooth });
  const cardBlur = interpolate(frame, [0, 14], [14, 0], { ...clamp, easing: E.out });

  const total = full.length;
  const typed = Math.round(interpolate(frame, [TYPE_START, TYPE_END], [0, total], { ...clamp, easing: E.inOut }));
  const a = P.text.slice(0, Math.min(typed, P.text.length));
  const bTxt = typed > P.text.length ? P.highlight.slice(0, typed - P.text.length) : "";
  const pill = interpolate(frame, [TYPE_END + 4, TYPE_END + 14], [0, 1], { ...clamp, easing: E.out });
  const caretOn = Math.floor(frame / 16) % 2 === 0 || (frame > TYPE_START && frame < TYPE_END);
  const ready = typed >= total;

  const cp = interpolate(frame, [CLICK - 52, CLICK - 4], [0, 1], { ...clamp, easing: E.inOut });
  const cx = interpolate(cp, [0, 1], [W - 220, SEND.x - 6]);
  const cy = interpolate(cp, [0, 1], [H - 70 - (V ? 300 : 0), SEND.y - 4]) - Math.sin(cp * Math.PI) * 60;
  const press = interpolate(frame, [CLICK - 2, CLICK, CLICK + 6], [0, 1, 0], clamp);
  const cursorO = interpolate(frame, [CLICK - 56, CLICK - 48], [0, 1], clamp) * interpolate(frame, [IRIS + 2, IRIS + 6], [1, 0], clamp);

  const push = interpolate(frame, [0, CLICK], [1, 1.07], { ...clamp, easing: E.inOut });
  const dive = interpolate(frame, [CLICK + 2, IRIS + 22], [1, 2.6], { ...clamp, easing: E.in });
  const iris = interpolate(frame, [IRIS, IRIS + 22], [0, 2400], { ...clamp, easing: E.in });
  const btnPulse = 1 + interpolate(frame, [CLICK, CLICK + 4, CLICK + 14], [0, 0.22, 0], clamp);
  const ring = interpolate(frame, [CLICK, CLICK + 20], [0, 1], { ...clamp, easing: E.out });

  return (
    <AbsoluteFill>
      <Flip tone="dark" />
      <Horizon energy={0.42} />
      <Dust seed="pr" count={26} opacity={0.8} />
      <Punch hits={[CLICK]} amount={0.03}>
        <AbsoluteFill style={{ transform: `scale(${push * dive})`, transformOrigin: `${SEND.x}px ${SEND.y}px` }}>
          {/* eyebrow */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: CY - 108,
              display: "flex",
              justifyContent: "center",
              opacity: interpolate(frame, [6, 16], [0, 1], clamp),
              transform: `translateY(${interpolate(frame, [6, 18], [24, 0], { ...clamp, easing: E.out })}px)`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "10px 22px",
                borderRadius: 99,
                border: `1px solid ${C.borderStrong}`,
                backgroundColor: "rgba(255,255,255,0.05)",
                fontFamily: F.mono,
                fontSize: 22,
                color: "#E6E6EA",
                letterSpacing: "0.04em",
              }}
            >
              <Spark size={26} rot={frame * 3} />
              {P.label}
            </div>
          </div>

          {/* prompt card */}
          <div
            style={{
              position: "absolute",
              left: CX,
              top: CY,
              width: CW,
              height: CH,
              borderRadius: 28,
              backgroundColor: C.surface,
              border: `1px solid ${C.borderStrong}`,
              boxShadow: "0 50px 110px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.12)",
              opacity: pCard,
              transform: `translateY(${interpolate(pCard, [0, 1], [70, 0])}px) scale(${interpolate(pCard, [0, 1], [0.88, 1])})`,
              filter: cardBlur > 0.3 ? `blur(${cardBlur}px)` : undefined,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 40,
                left: 44,
                right: 44,
                direction: SCRIPT.dir,
                fontFamily: rtl ? F.ar : F.lat,
                fontWeight: 700,
                fontSize: textSize,
                color: C.white,
                display: "flex",
                alignItems: "center",
                whiteSpace: "pre",
              }}
            >
              {typed === 0 ? (
                <span style={{ color: C.dim, fontWeight: 400 }}>{P.placeholder}</span>
              ) : (
                <>
                  <span>{a}</span>
                  {bTxt && (
                    <span style={{ position: "relative", display: "inline-block", padding: "0 10px" }}>
                      <span
                        style={{
                          position: "absolute",
                          inset: "-6px 0",
                          borderRadius: 12,
                          backgroundColor: C.accent,
                          transform: `scaleX(${pill})`,
                          transformOrigin: rtl ? "right center" : "left center",
                          boxShadow: pill > 0.5 ? `0 0 30px ${C.accentGlow}` : undefined,
                        }}
                      />
                      <span style={{ position: "relative", color: pill > 0.5 ? C.onAccent : C.white }}>{bTxt}</span>
                    </span>
                  )}
                </>
              )}
              {caretOn && <span style={{ display: "inline-block", width: 4, height: textSize * 1.1, backgroundColor: C.accent, margin: "0 6px" }} />}
            </div>

            <div
              style={{
                position: "absolute",
                left: 40,
                right: 32,
                bottom: 26,
                height: 60,
                display: "flex",
                alignItems: "center",
                gap: 22,
                fontFamily: F.mono,
                fontSize: 22,
                color: C.muted,
              }}
            >
              <span style={{ fontSize: 40, color: "#CFCFD4", lineHeight: 1 }}>+</span>
              <span style={{ padding: "6px 14px", borderRadius: 10, border: `1px solid ${C.border}` }}>{P.chip}</span>
              <span style={{ marginLeft: "auto" }}>{P.model} ⌄</span>
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: ready ? C.accent : C.panel,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${btnPulse})`,
                  boxShadow: ready ? `0 0 34px ${C.accentGlow}` : undefined,
                }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24">
                  <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" stroke={ready ? C.onAccent : C.muted} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          {ring > 0 && ring < 1 && (
            <div
              style={{
                position: "absolute",
                left: SEND.x - 60,
                top: SEND.y - 60,
                width: 120,
                height: 120,
                borderRadius: 60,
                border: `3px solid ${C.accent}`,
                transform: `scale(${0.6 + ring * 1.6})`,
                opacity: 1 - ring,
              }}
            />
          )}
          <Cursor x={cx} y={cy} press={press} opacity={cursorO} />
        </AbsoluteFill>
      </Punch>

      {iris > 0 && (
        <div
          style={{
            position: "absolute",
            left: SEND.x - iris,
            top: SEND.y - iris,
            width: iris * 2,
            height: iris * 2,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${C.accentBright} 0%, ${C.accent} 60%, ${C.accentDeep} 100%)`,
          }}
        />
      )}
      {frame >= IRIS + 20 && (
        <AbsoluteFill>
          <Flip tone="accent" />
          <Smash text={P.done} at={IRIS + 22} exitAt={dur - 8} from="down" to="up" dist={600} size={fitSize(P.done, W, 300)} color={C.onAccent} style={{ direction: SCRIPT.dir }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

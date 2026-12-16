import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, E, F, SPR, SceneProps, clamp, fitSize, rgba, useLayout } from "../theme";
import { BRAND, SCRIPT } from "../script";
import { Dust, Flash, Flip, Horizon, Punch, Smash } from "../components/Kinetic";

/** Marquee rows of outlined text. */
const Strip: React.FC<{ text: string; color: string }> = ({ text, color }) => {
  const frame = useCurrentFrame();
  const { V } = useLayout();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {[-1, 1].map((dir, r) => (
        <div
          key={r}
          style={{
            position: "absolute",
            top: r === 0 ? (V ? 300 : 70) : V ? 1460 : 860,
            left: 0,
            whiteSpace: "nowrap",
            fontFamily: F.lat,
            fontWeight: 700,
            fontSize: 150,
            color: "transparent",
            WebkitTextStroke: `2px ${color}`,
            opacity: 0.28,
            transform: `translateX(${-800 + dir * frame * 14}px)`,
            direction: "ltr",
          }}
        >
          {Array.from({ length: 6 }).map(() => text + "   ").join("")}
        </div>
      ))}
    </AbsoluteFill>
  );
};

// Product name (accent screen) → "+ skill/benefit" (paper screen).
export const Product: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { V, W } = useLayout();
  const P = SCRIPT.product;
  const SWAP = Math.round(dur / 2);
  const onAccent = frame < SWAP;
  const by = interpolate(frame, [SWAP + 12, SWAP + 22], [0, 1], { ...clamp, easing: E.out });
  const byExit = interpolate(frame, [dur - 8, dur - 2], [1, 0], clamp);

  // Title: one line in 16:9, split into two lines in 9:16
  const words = P.title.split(" ");
  const twoLines = V && words.length > 1;
  const longest = twoLines ? Math.max(...words.map((w) => w.length)) : P.title.length;
  const titleSize = fitSize("x".repeat(longest), W, V ? 230 : 236, 0.66, 0.88);
  const plusSize = fitSize(P.plus + (V ? "" : "++"), W, V ? 150 : 210, 0.66);

  return (
    <AbsoluteFill>
      <Flip tone={onAccent ? "accent" : "paper"} />
      <Strip text={onAccent ? P.title : P.strip} color={onAccent ? C.onAccent : C.ink} />
      <Punch hits={[4, SWAP + 4]} amount={0.07}>
        <Smash
          text={
            twoLines ? (
              <span style={{ display: "block", textAlign: "center", lineHeight: 0.92 }}>
                {words[0]}
                <br />
                {words.slice(1).join(" ")}
              </span>
            ) : (
              P.title
            )
          }
          at={0}
          exitAt={SWAP - 6}
          from="left"
          to="right"
          size={titleSize}
          color={C.onAccent}
          font={F.lat}
          weight={700}
          letterSpacing="-0.045em"
          stretch={0.8}
        />
        <Smash
          text={
            <span style={{ display: "inline-flex", flexDirection: V ? "column" : "row", alignItems: "center", gap: V ? 30 : 40, direction: SCRIPT.dir }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 170,
                  height: 170,
                  borderRadius: 85,
                  backgroundColor: C.ink,
                  color: C.accent,
                  fontFamily: F.lat,
                  fontSize: 150,
                  lineHeight: 1,
                  paddingBottom: 14,
                  boxSizing: "border-box",
                }}
              >
                +
              </span>
              {P.plus}
            </span>
          }
          at={SWAP}
          exitAt={dur - 7}
          from="down"
          to="up"
          dist={700}
          size={plusSize}
          color={C.ink}
        />
        {frame >= SWAP + 12 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: V ? 1180 : 700,
              textAlign: "center",
              fontFamily: F.mono,
              fontSize: 30,
              letterSpacing: "0.18em",
              color: C.ink,
              opacity: by * byExit * 0.75,
              transform: `translateY(${(1 - by) * 24}px)`,
            }}
          >
            {P.by}
          </div>
        )}
      </Punch>
      <Flash at={[0, SWAP]} max={0.4} />
    </AbsoluteFill>
  );
};

/** Handle with the "_" (if any) in the accent colour. */
const Handle: React.FC = () => {
  const parts = BRAND.handle.split("_");
  return (
    <>
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span style={{ color: C.accent }}>_</span>}
          {p}
        </React.Fragment>
      ))}
    </>
  );
};

/** Logo: the brand PNG if given, otherwise a text mark from the handle's first letter. */
const Logo: React.FC = () =>
  BRAND.logo ? (
    <Img src={staticFile(BRAND.logo)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
  ) : (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 44,
        backgroundColor: C.accent,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: F.lat,
        fontWeight: 700,
        fontSize: 120,
        color: C.onAccent,
      }}
    >
      {BRAND.handle.replace(/[^A-Za-z0-9]/g, "").slice(0, 1).toUpperCase() || "★"}
    </div>
  );

// Logo → handle → CTA (word + accent pill) → sub line → fade.
export const EndCard: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { V, cx, W } = useLayout();
  const T = SCRIPT.end;
  const t = frame / fps;
  const dy = V ? 420 : 0;
  const logoW = BRAND.logo ? 240 : 172;
  const logoH = 172;

  const pLogo = spring({ frame: frame - 2, fps, config: SPR.impact });
  const logoBlur = interpolate(frame, [2, 16], [24, 0], { ...clamp, easing: E.out });
  const breathe = 1 + Math.sin(t * 2.2) * 0.012;
  const pWord = spring({ frame: frame - 14, fps, config: SPR.smooth });
  const pCta = spring({ frame: frame - 30, fps, config: SPR.snappy });
  const pPill = spring({ frame: frame - 38, fps, config: SPR.impact });
  const pSub = spring({ frame: frame - 54, fps, config: SPR.smooth });
  const glow = 0.5 + 0.5 * Math.sin(t * 4);
  const out = interpolate(frame, [dur - 12, dur - 3], [1, 0], { ...clamp, easing: E.in });
  const outBlur = interpolate(frame, [dur - 12, dur - 3], [0, 14], { ...clamp, easing: E.in });
  // CTA row = word + gap + padded pill; keep it inside the frame
  const ctaSize = fitSize(T.cta + T.ctaPill + "+++", W, 150, 0.66, 0.86);

  return (
    <AbsoluteFill>
      <Flip tone="dark" />
      <Horizon energy={0.55} />
      <Dust seed="end" count={40} />
      <Punch hits={[4, 40]} amount={0.035}>
        <AbsoluteFill style={{ opacity: out, filter: outBlur > 0.3 ? `blur(${outBlur}px)` : undefined }}>
          <div
            style={{
              position: "absolute",
              left: cx - logoW / 2,
              top: 150 + dy,
              width: logoW,
              height: logoH,
              opacity: pLogo,
              transform: `scale(${interpolate(pLogo, [0, 1], [0.35, 1]) * breathe}) rotate(${interpolate(pLogo, [0, 1], [-10, 0])}deg)`,
              filter: `blur(${logoBlur}px) drop-shadow(0 0 ${30 + glow * 20}px ${rgba(C.accent, 0.45)})`,
            }}
          >
            <Logo />
          </div>

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 362 + dy,
              textAlign: "center",
              fontFamily: F.lat,
              fontWeight: 700,
              fontSize: 64,
              letterSpacing: "-0.02em",
              color: C.white,
              opacity: pWord,
              transform: `translateY(${interpolate(pWord, [0, 1], [30, 0])}px)`,
              filter: pWord < 0.95 ? `blur(${(1 - pWord) * 10}px)` : undefined,
            }}
          >
            <Handle />
          </div>

          <div style={{ position: "absolute", left: 0, right: 0, top: 520 + dy, display: "flex", justifyContent: "center", alignItems: "center", gap: 34, direction: SCRIPT.dir }}>
            <span
              style={{
                fontFamily: F.hero,
                fontWeight: 900,
                fontSize: ctaSize,
                lineHeight: 1.15,
                color: C.white,
                opacity: pCta,
                transform: `translateX(${interpolate(pCta, [0, 1], [SCRIPT.dir === "rtl" ? 120 : -120, 0])}px) scaleX(${interpolate(pCta, [0, 1], [1.4, 1])})`,
                filter: pCta < 0.95 ? `blur(${(1 - pCta) * 14}px)` : undefined,
                display: "inline-block",
              }}
            >
              {T.cta}
            </span>
            <span
              style={{
                display: "inline-block",
                padding: "4px 46px 22px",
                borderRadius: 40,
                backgroundColor: C.accent,
                fontFamily: F.hero,
                fontWeight: 900,
                fontSize: ctaSize,
                lineHeight: 1.15,
                color: C.onAccent,
                opacity: frame >= 38 ? 1 : 0,
                transform: `scale(${pPill}) rotate(${interpolate(pPill, [0, 1], [-6, -2])}deg)`,
                boxShadow: `0 0 ${50 + glow * 40}px ${rgba(C.accent, 0.35 + glow * 0.2)}`,
              }}
            >
              {T.ctaPill}
            </span>
          </div>

          <div
            style={{
              position: "absolute",
              left: 40,
              right: 40,
              top: 790 + dy,
              textAlign: "center",
              direction: SCRIPT.dir,
              fontFamily: SCRIPT.dir === "rtl" ? F.ar : F.lat,
              fontWeight: 700,
              fontSize: 44,
              color: "#C9C9CF",
              opacity: pSub,
              transform: `translateY(${interpolate(pSub, [0, 1], [30, 0])}px)`,
            }}
          >
            {T.sub}
          </div>
        </AbsoluteFill>
      </Punch>
      <Flash at={[0]} max={0.45} />
    </AbsoluteFill>
  );
};

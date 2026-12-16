import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, E, F, SPR, SceneProps, clamp, fitSize, useLayout } from "../theme";
import { SCRIPT } from "../script";
import { Dust, Flash, Flip, Punch, Smash } from "../components/Kinetic";

// A generic editing-timeline panel — "the old way" that gets cut.
const TRACKS = [
  { name: "Text", bars: [[0.06, 0.34]], keys: [0.06, 0.2, 0.34], hero: false },
  { name: "Shape 1", bars: [[0.16, 0.7]], keys: [0.16, 0.38, 0.52, 0.7], hero: true },
  { name: "Shape 2", bars: [[0.3, 0.62]], keys: [0.3, 0.46, 0.62], hero: false },
  { name: "Camera", bars: [[0.02, 0.96]], keys: [0.02, 0.5, 0.96], hero: false },
  { name: "Null 1", bars: [[0.44, 0.88]], keys: [0.44, 0.66, 0.88], hero: false },
];
const GREYS = ["#6B6B73", "#8A8A92", "#4A4A52", "#5E5E66"];

const Diamond: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = "#EDEDED" }) => (
  <div style={{ width: size, height: size, backgroundColor: color, transform: "rotate(45deg)", borderRadius: 2, boxShadow: `0 0 0 2px ${C.bg}` }} />
);

const PanelBody: React.FC<{ frame: number; cut: number }> = ({ frame, cut }) => {
  const playhead = interpolate(frame, [0, cut], [0.08, 0.62], { ...clamp, easing: E.inOut });
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          height: 54,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "0 26px",
          borderBottom: `1px solid ${C.border}`,
          fontFamily: F.mono,
          fontSize: 20,
          color: C.muted,
          direction: "ltr",
        }}
      >
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: C.dim }} />
        ))}
        <span style={{ marginLeft: 12, color: "#D8D8DC" }}>Timeline</span>
        <span style={{ marginLeft: "auto" }}>
          0:00:0{Math.min(9, Math.floor(frame / 6))}:{String((frame * 2) % 60).padStart(2, "0")}
        </span>
      </div>
      {TRACKS.map((t, i) => (
        <div key={t.name} style={{ position: "absolute", top: 74 + i * 58, left: 0, right: 0, height: 58, display: "flex", alignItems: "center", direction: "ltr" }}>
          <div style={{ width: 210, paddingLeft: 30, fontFamily: F.mono, fontSize: 19, color: "#BDBDC4" }}>▪ {t.name}</div>
          <div style={{ position: "relative", flex: 1, height: 58, marginRight: 30 }}>
            <div style={{ position: "absolute", top: 27, left: 0, right: 0, height: 3, backgroundColor: "rgba(255,255,255,0.06)" }} />
            {t.bars.map(([a, z], k) => (
              <div
                key={k}
                style={{
                  position: "absolute",
                  top: 18,
                  height: 22,
                  left: `${a * 100}%`,
                  width: `${(z - a) * 100}%`,
                  borderRadius: 6,
                  backgroundColor: t.hero ? C.accent : GREYS[i % GREYS.length],
                  opacity: t.hero ? 0.9 : 0.75,
                }}
              />
            ))}
            {t.keys.map((k, j) => (
              <div key={j} style={{ position: "absolute", top: 21, left: `calc(${k * 100}% - 8px)` }}>
                <Diamond />
              </div>
            ))}
          </div>
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          top: 54,
          bottom: 0,
          left: `calc(210px + (100% - 240px) * ${playhead})`,
          width: 3,
          backgroundColor: "#FFFFFF",
          boxShadow: "0 0 14px rgba(255,255,255,0.6)",
        }}
      />
    </div>
  );
};

// "the old way" line → accent slash cuts the timeline → second line.
export const Problem: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { V, cx, W: FW } = useLayout();
  const CUT = Math.round(dur / 2);
  const rtl = { direction: SCRIPT.dir } as React.CSSProperties;

  const pIn = spring({ frame, fps, config: SPR.snappy });
  const split = interpolate(frame, [CUT + 2, CUT + 20], [0, 1], { ...clamp, easing: E.out });
  const panelOpacity = interpolate(frame, [CUT + 4, CUT + 22], [1, 0], clamp);

  const W = V ? 960 : 1320;
  const H = 400;
  const PT = V ? 1000 : 520;
  const panelStyle = (half: "top" | "bottom"): React.CSSProperties => ({
    position: "absolute",
    left: cx - W / 2,
    top: PT,
    width: W,
    height: H,
    borderRadius: 24,
    backgroundColor: C.surface,
    border: `1px solid ${C.borderStrong}`,
    boxShadow: "0 50px 100px rgba(0,0,0,0.7)",
    overflow: "hidden",
    clipPath: half === "top" ? "polygon(0 0, 100% 0, 100% 38%, 0 62%)" : "polygon(0 62%, 100% 38%, 100% 100%, 0 100%)",
    transform:
      half === "top"
        ? `translate(${-split * 260}px, ${-split * 220}px) rotate(${-split * 7}deg)`
        : `translate(${split * 260}px, ${split * 260}px) rotate(${split * 6}deg)`,
    opacity: panelOpacity,
  });

  const slashX = interpolate(frame, [CUT - 4, CUT + 5], [-2600, 2600], { ...clamp, easing: E.inOut });

  return (
    <AbsoluteFill>
      <Flip tone="dark" />
      <Dust seed="tl" count={30} />
      <Punch hits={[4, CUT + 1]} amount={0.05}>
        <AbsoluteFill style={{ perspective: 1400, transform: `translateY(${interpolate(pIn, [0, 1], [520, 0])}px)` }}>
          <AbsoluteFill style={{ transform: `rotateX(${interpolate(pIn, [0, 1], [38, 16])}deg)`, transformOrigin: "50% 80%" }}>
            {(["top", "bottom"] as const).map((h) => (
              <div key={h} style={panelStyle(h)}>
                <PanelBody frame={frame} cut={CUT} />
              </div>
            ))}
          </AbsoluteFill>
        </AbsoluteFill>

        {frame > CUT &&
          Array.from({ length: 14 }).map((_, i) => {
            const a = random(`ka${i}`) * Math.PI * 2;
            const d = interpolate(frame, [CUT, CUT + 30], [0, 500 + random(`kd${i}`) * 700], { ...clamp, easing: E.out });
            const o = interpolate(frame, [CUT, CUT + 6, CUT + 30], [0, 1, 0], clamp);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: cx + Math.cos(a) * d,
                  top: PT + 180 + Math.sin(a) * d * (V ? 1 : 0.6),
                  opacity: o,
                  transform: `scale(${1 + random(`ks${i}`) * 1.6}) rotate(${frame * 6 + i * 30}deg)`,
                }}
              >
                <Diamond size={18} color={i % 3 === 0 ? C.accent : "#EDEDED"} />
              </div>
            );
          })}

        <div
          style={{
            position: "absolute",
            left: cx - 1400 + slashX,
            top: PT + 170,
            width: 2800,
            height: 34,
            backgroundColor: C.accent,
            transform: "rotate(-11deg)",
            boxShadow: `0 0 60px ${C.accent}, 0 0 140px ${C.accentGlow}`,
            filter: "blur(1px)",
          }}
        />

        <AbsoluteFill style={{ transform: `translateY(${V ? -420 : -250}px)` }}>
          <Smash text={SCRIPT.problem.first} at={3} exitAt={CUT - 3} from="right" to="up" dist={800} size={fitSize(SCRIPT.problem.first, FW, V ? 150 : 168, 0.66)} ca style={rtl} />
        </AbsoluteFill>
        <AbsoluteFill style={{ transform: `translateY(${V ? -150 : -60}px)` }}>
          <Smash text={SCRIPT.problem.second} at={CUT + 1} exitAt={dur - 10} from="left" to="left" size={fitSize(SCRIPT.problem.second, FW, V ? 170 : 230, 0.66)} ca style={rtl} />
        </AbsoluteFill>
      </Punch>
      <Flash at={[CUT + 1]} color={C.accent} max={0.3} />
    </AbsoluteFill>
  );
};

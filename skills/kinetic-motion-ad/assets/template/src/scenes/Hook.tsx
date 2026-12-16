import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { C, E, F, SceneProps, clamp, fitSize, useLayout } from "../theme";
import { SCRIPT, Tone } from "../script";
import { Dust, Flash, Flip, Punch, Smash, inkOn } from "../components/Kinetic";

const Dot: React.FC = () => (
  <span
    style={{
      display: "inline-block",
      width: "0.2em",
      height: "0.2em",
      borderRadius: "50%",
      backgroundColor: C.accent,
      margin: "0 0.06em",
      boxShadow: `0 0 40px ${C.accentGlow}`,
    }}
  />
);

/** Outline echoes behind a word (stroke ghosts). */
const Echo: React.FC<{ text: string; at: number; until: number; color: string; size: number }> = ({ text, at, until, color, size }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > until) return null;
  const p = interpolate(frame, [at, at + 16], [0, 1], { ...clamp, easing: E.out });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", direction: SCRIPT.dir }}>
      {[1.55, 1.28].map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            fontFamily: F.hero,
            fontWeight: 900,
            fontSize: size,
            color: "transparent",
            WebkitTextStroke: `2px ${color}`,
            opacity: (0.22 - i * 0.06) * p,
            transform: `scale(${s * (0.9 + 0.1 * p)}) translateX(${(1 - p) * (i ? -120 : 120)}px)`,
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </div>
      ))}
    </AbsoluteFill>
  );
};

const DIRS: ["left" | "right" | "up" | "down", "left" | "right" | "up" | "down"][] = [
  ["right", "left"],
  ["left", "right"],
  ["down", "up"],
  ["right", "left"],
];


// One word per beat, one colour flip per word.
export const Hook: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { W, H } = useLayout();
  const words = SCRIPT.hook;
  const per = Math.floor(dur / words.length);
  const idx = Math.min(words.length - 1, Math.floor(frame / per));
  const tone: Tone = words[idx].tone;

  return (
    <AbsoluteFill>
      <Flip tone={tone} />
      {tone === "dark" && <Dust seed="hook" count={28} opacity={0.8} />}
      <Punch hits={words.map((_, i) => i * per + 6)} amount={0.06}>
        {words.map((w, i) => {
          const at = i * per;
          const ink = inkOn(w.tone);
          const size = fitSize(w.text + (w.dot ? "." : ""), W, 330);
          const [from, to] = DIRS[i % DIRS.length];
          const echo = w.tone === "accent" ? C.onAccent : w.dot ? C.accent : null;
          return (
            <React.Fragment key={i}>
              {echo && <Echo text={w.text} at={at} until={at + per - 1} color={echo} size={size * 0.9} />}
              <Smash
                text={
                  w.dot ? (
                    <span>
                      {w.text}
                      <Dot />
                    </span>
                  ) : (
                    w.text
                  )
                }
                at={at}
                exitAt={i === words.length - 1 ? dur - 7 : at + per - 5}
                from={from}
                to={to}
                dist={from === "down" ? 700 : 900}
                size={size}
                color={ink}
                stretch={w.tone === "accent" ? 0.9 : 0.45}
                ca={w.tone === "dark"}
                style={{ direction: SCRIPT.dir }}
              />
            </React.Fragment>
          );
        })}
      </Punch>
      <Flash at={words.slice(1).map((_, i) => (i + 1) * per)} max={0.35} />
      {words.slice(1).map((_, i) => {
        const c = (i + 1) * per - 1;
        return frame >= c && frame < c + 3 ? (
          <AbsoluteFill key={c}>
            {Array.from({ length: 5 }).map((__, k) => (
              <div
                key={k}
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: random(`g${c}${k}${frame}`) * H,
                  height: 6 + random(`h${c}${k}`) * 26,
                  backgroundColor: k % 2 ? C.accent : "#FFFFFF",
                  opacity: 0.5,
                  transform: `translateX(${(random(`x${c}${k}${frame}`) - 0.5) * 300}px)`,
                }}
              />
            ))}
          </AbsoluteFill>
        ) : null;
      })}
    </AbsoluteFill>
  );
};

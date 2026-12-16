import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/alexandria/700.css";
import "@fontsource/alexandria/900.css";
import "@fontsource/almarai/400.css";
import "@fontsource/almarai/700.css";
import "@fontsource/almarai/800.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/jetbrains-mono/500.css";
import { BEAT, C, F, SCENES, TOTAL } from "./theme";
import { SCRIPT } from "./script";
import { Finish } from "./components/Kinetic";
import { Hook } from "./scenes/Hook";
import { Problem } from "./scenes/Problem";
import { Prompt } from "./scenes/Prompt";
import { Results } from "./scenes/Results";
import { EndCard, Product } from "./scenes/ProductEnd";

// Fonts come from npm (@fontsource) so nothing is downloaded at render time.
// Wait until the Arabic + Latin glyphs are really loaded before the first frame.
const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const sample = "عربي Abc 123";
    Promise.all([
      document.fonts.load(`900 80px "${F.hero}"`, sample),
      document.fonts.load(`700 80px "${F.hero}"`, sample),
      document.fonts.load(`800 40px "${F.ar}"`, sample),
      document.fonts.load(`700 40px "${F.ar}"`, sample),
      document.fonts.load(`400 40px "${F.ar}"`, sample),
      document.fonts.load(`700 40px "${F.lat}"`, sample),
      document.fonts.load(`500 40px "${F.lat}"`, sample),
      document.fonts.load(`500 20px "${F.mono}"`, sample),
    ])
      .then(() => continueRender(h))
      .catch((e) => {
        console.error(e);
        continueRender(h);
      });
  }, [h]);
};

// SFX cues: [frame, file, volume]. Each lands ~2 frames before its visual.
const cues = (): [number, string, number][] => {
  const s = SCENES;
  const out: [number, string, number][] = [];
  const hookPer = Math.floor(s.hook.dur / SCRIPT.hook.length);
  SCRIPT.hook.forEach((_, i) => out.push([s.hook.from + i * hookPer, i % 3 === 0 ? "impact" : "swish", 0.42]));
  const cut = s.problem.from + Math.round(s.problem.dur / 2);
  out.push([s.problem.from, "whoosh", 0.35], [cut - 4, "slice", 0.5], [cut + 1, "impact", 0.4]);
  const p = s.prompt;
  out.push([p.from + 2, "pop", 0.35]);
  const t0 = p.from + Math.round(p.dur * 0.1);
  const t1 = p.from + Math.round(p.dur * 0.53);
  for (let f = t0 + 6; f < t1; f += 12) out.push([f, "click", 0.15]);
  const click = p.from + Math.round(p.dur * 0.68);
  out.push([t1 + 4, "pop", 0.3], [click, "click_hi", 0.5], [click + 6, "whoosh", 0.4], [click + 28, "impact", 0.4]);
  const r = s.results;
  out.push([r.from - 3, "whoosh", 0.35]);
  [1, 8, 15, 22].forEach((e) => out.push([r.from + e, "pop_lo", 0.35]));
  out.push([r.from + Math.round(r.dur * 0.47), "pop", 0.3], [r.from + r.dur - 16, "whoosh", 0.4]);
  const pr = s.product;
  out.push([pr.from, "impact", 0.5], [pr.from + Math.round(pr.dur / 2), "impact", 0.5], [pr.from + pr.dur - 8, "swish", 0.35]);
  const e = s.end;
  out.push([e.from, "impact", 0.5], [e.from + 3, "shimmer", 0.35], [e.from + 36, "pop", 0.35], [e.from + 54, "shimmer", 0.25]);
  return out;
};

export const Main: React.FC = () => {
  useFonts();
  const S = SCENES;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Sequence from={S.hook.from} durationInFrames={S.hook.dur}>
        <Hook dur={S.hook.dur} />
      </Sequence>
      <Sequence from={S.problem.from} durationInFrames={S.problem.dur}>
        <Problem dur={S.problem.dur} />
      </Sequence>
      <Sequence from={S.prompt.from} durationInFrames={S.prompt.dur}>
        <Prompt dur={S.prompt.dur} />
      </Sequence>
      <Sequence from={S.results.from} durationInFrames={S.results.dur}>
        <Results dur={S.results.dur} />
      </Sequence>
      <Sequence from={S.product.from} durationInFrames={S.product.dur}>
        <Product dur={S.product.dur} />
      </Sequence>
      <Sequence from={S.end.from} durationInFrames={S.end.dur}>
        <EndCard dur={S.end.dur} />
      </Sequence>
      <Finish />

      <Audio src={staticFile("audio/music.wav")} volume={0.85} />
      {cues().map(([f, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, f - 2)} durationInFrames={BEAT * 3} layout="none">
          <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export { TOTAL };

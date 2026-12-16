import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, interpolate, Sequence, staticFile } from "remotion";
import { config } from "./config";
import { C, clamp, Grain, VCtx, Vignette } from "./kit";
import { Scenes } from "./Scenes";
import { SFX } from "./sound";
import { theme } from "./theme";

const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const f = config.font;
    const display = new FontFace(theme.font.wide, `url(${staticFile(f.display.file)})`, { weight: f.display.weight, stretch: f.display.stretch });
    const mono = new FontFace(theme.font.mono, `url(${staticFile(f.mono.file)})`, { weight: f.mono.weight });
    Promise.all([display.load(), mono.load()])
      .then((fs) => {
        fs.forEach((x) => document.fonts.add(x));
        continueRender(h);
      })
      .catch((e) => cancelRender(new Error(`Font failed to load. Check config.font paths and run "npm run fonts". ${e}`)));
  }, [h]);
};

const SoundLayer: React.FC = () => {
  const { voice, bed, bedVolume, sfxDir } = config.audio;
  const end = Math.round(theme.total * theme.fps);
  return (
    <>
      {voice ? <Audio src={staticFile(voice)} /> : null}
      {bed ? <Audio src={staticFile(bed)} volume={(f) => interpolate(f, [0, 20, end - 45, end], [0, bedVolume, bedVolume, 0], clamp)} /> : null}
      {SFX.map(([t, name, volume], i) => (
        <Sequence key={i} from={Math.max(0, Math.round((t - 0.06) * theme.fps))} layout="none">
          <Audio src={staticFile(`${sfxDir}/${name}.wav`)} volume={volume} />
        </Sequence>
      ))}
    </>
  );
};

export const Main: React.FC<{ vertical?: boolean }> = ({ vertical = false }) => {
  useFonts();
  return (
    <VCtx.Provider value={vertical}>
      <AbsoluteFill style={{ background: C.bg }}>
        <Scenes />
        <Grain />
        <Vignette />
        <SoundLayer />
      </AbsoluteFill>
    </VCtx.Provider>
  );
};

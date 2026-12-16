import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import TL from "./timeline.json";
import { brand } from "./brand.config";
import { Grain, Vignette } from "./components";
import { Bands, InT, MaskWipe, OutT, Shell, SpeedLines } from "./transitions";
import { Collage, DealCard, Door, End, Intro, Rider, Timer, Title } from "./scenes";

type Key = keyof typeof TL.scenes;
const ORDER: Key[] = ["intro", "title", "deal1", "deal2", "deal3", "collage", "rider", "door", "end"];
const OVERLAYS = ["speedlines", "maskwipe", "bands"];

const outOf = (k: Key): string => (TL.transitions as Record<string, string>)[k] ?? "none";
const shellOut = (k: Key): OutT => (OVERLAYS.includes(outOf(k)) ? "none" : (outOf(k) as OutT));

/** The entrance is chosen from how the previous scene left, so one edit in timeline.json is enough. */
const inFor = (k: Key): InT => {
  const i = ORDER.indexOf(k);
  if (i === 0) return "none";
  const prev = outOf(ORDER[i - 1]);
  if (prev === "slash") return "rise";
  if (prev === "shatter" || prev === "flashzoom") return "zoom";
  if (prev === "whip") return "whip";
  return "none";
};

/** The scene leaves over exactly its overlap with the next scene. */
const overlap = (k: Key) => {
  const i = ORDER.indexOf(k);
  if (i === ORDER.length - 1) return 0;
  return TL.scenes[k][1] - TL.scenes[ORDER[i + 1]][0];
};

const Scene: React.FC<{ k: Key; children: React.ReactNode }> = ({ k, children }) => {
  const [a, b] = TL.scenes[k];
  return (
    <Sequence from={a} durationInFrames={b - a}>
      <Shell inT={inFor(k)} inLen={8} outT={shellOut(k)} outLen={overlap(k)}>{children}</Shell>
    </Sequence>
  );
};

const isCut = (k: Key) => outOf(k) === "slash" || outOf(k) === "shatter";

export const Ad: React.FC = () => {
  const start = (k: Key) => TL.scenes[k][0];
  const hide = TL.priceHiddenUntil;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* Earliest scene stays on top so its exit reveals the next scene underneath. */}
      <Scene k="end"><End /></Scene>
      <Scene k="door"><Door /></Scene>
      <Scene k="rider"><Rider /></Scene>
      <Scene k="collage"><Collage flash={outOf("collage") === "flashzoom"} /></Scene>
      <Scene k="deal3"><DealCard i={2} land={TL.hits.priceLand[2] - start("deal3")} hidePriceUntil={hide[2] === null ? undefined : hide[2] - start("deal3")} cutLine={isCut("deal3")} /></Scene>
      <Scene k="deal2"><DealCard i={1} land={TL.hits.priceLand[1] - start("deal2")} hidePriceUntil={hide[1] === null ? undefined : hide[1] - start("deal2")} cutLine={isCut("deal2")} /></Scene>
      <Scene k="deal1"><DealCard i={0} land={TL.hits.priceLand[0] - start("deal1")} hidePriceUntil={hide[0] === null ? undefined : hide[0] - start("deal1")} cutLine={isCut("deal1")} /></Scene>
      <Scene k="title"><Title cutLine={isCut("title")} /></Scene>
      <Scene k="intro"><Intro claws={isCut("intro")} /></Scene>
      <Timer />
      {ORDER.slice(0, -1).map((k) => {
        const cut = TL.scenes[k][1];
        const t = outOf(k);
        if (t === "speedlines") return <SpeedLines key={k} at={cut} />;
        if (t === "maskwipe") return <MaskWipe key={k} at={cut} />;
        if (t === "bands") return <Bands key={k} at={cut} />;
        return null;
      })}
      <Grain />
      <Vignette />
      {brand.assets.audio && <Audio src={staticFile(brand.assets.audio)} />}
    </AbsoluteFill>
  );
};

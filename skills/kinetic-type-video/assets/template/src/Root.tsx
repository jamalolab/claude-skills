import React from "react";
import { Composition } from "remotion";
import { Main } from "./Main";
import { theme } from "./theme";

const dur = Math.round(theme.total * theme.fps);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="KineticLandscape" component={Main} durationInFrames={dur} fps={theme.fps} width={1920} height={1080} defaultProps={{ vertical: false }} />
    <Composition id="KineticVertical" component={Main} durationInFrames={dur} fps={theme.fps} width={1080} height={1920} defaultProps={{ vertical: true }} />
  </>
);

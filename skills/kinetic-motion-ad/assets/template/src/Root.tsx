import React from "react";
import { Composition } from "remotion";
import { Main } from "./Main";
import { Sheet, SheetProps, sheetSize } from "./Sheet";
import { FPS, TOTAL } from "./theme";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Landscape" component={Main} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
    <Composition id="Vertical" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    {/* review helper used by tools/stills.mjs */}
    <Composition
      id="Sheet"
      component={Sheet}
      durationInFrames={1}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{ dir: "", frames: [] as number[], cols: 4, w: 480, h: 270 } as SheetProps}
      calculateMetadata={({ props }) => sheetSize(props)}
    />
  </>
);

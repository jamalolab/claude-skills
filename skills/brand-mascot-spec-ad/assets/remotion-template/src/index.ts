import React from "react";
import { Composition, registerRoot } from "remotion";
import TL from "./timeline.json";
import { Ad } from "./Ad";

const Root = () =>
  React.createElement(Composition, {
    id: "BrandMascotAd",
    component: Ad,
    durationInFrames: TL.total,
    fps: TL.fps,
    width: 1920,
    height: 1080,
  });

registerRoot(Root);

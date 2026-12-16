import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

// Review helper (not part of the ad): tiles review stills into one image.
export type SheetProps = { dir: string; frames: number[]; cols: number; w: number; h: number };

export const Sheet: React.FC<SheetProps> = ({ dir, frames, cols, w, h }) => (
  <AbsoluteFill style={{ backgroundColor: "#000", display: "flex", flexWrap: "wrap", flexDirection: "row", alignContent: "flex-start" }}>
    {frames.map((f, i) => (
      <div key={i} style={{ position: "relative", width: w, height: h }}>
        <Img src={staticFile(`${dir}/t${String(i + 1).padStart(2, "0")}.png`)} style={{ width: w, height: h, objectFit: "cover" }} />
        <div style={{ position: "absolute", left: 6, top: 4, color: "#FF00FF", font: "bold 16px monospace" }}>{f}</div>
      </div>
    ))}
  </AbsoluteFill>
);

export const sheetSize = (p: SheetProps) => ({ width: p.cols * p.w, height: Math.ceil(p.frames.length / p.cols) * p.h });

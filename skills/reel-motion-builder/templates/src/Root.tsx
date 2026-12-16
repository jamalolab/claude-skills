import React from 'react';
import { Composition } from 'remotion';
import { Reel, FPS, END } from './Reel';

export const RemotionRoot: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={Math.round(END * FPS)} fps={FPS} width={1080} height={1920} />
);

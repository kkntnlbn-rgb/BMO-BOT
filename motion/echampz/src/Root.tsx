import React from 'react';
import {Composition} from 'remotion';
import {DURATION, FPS, Film, H, W} from './Film';

export const Root: React.FC = () => (
  <Composition id="EChampz" component={Film} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={W} height={H} />
);

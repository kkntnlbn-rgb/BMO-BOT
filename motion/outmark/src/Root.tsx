import React from 'react';
import {Composition} from 'remotion';
import {DURATION, FPS, Film, H, W} from './Film';
import {DURATION as Y_DURATION, Year} from './Year';

export const Root: React.FC = () => (
  <>
    <Composition id="Outmark" component={Film} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="Outmark2026" component={Year} durationInFrames={Math.round(Y_DURATION * FPS)} fps={FPS} width={W} height={H} />
  </>
);

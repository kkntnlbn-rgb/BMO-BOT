import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {Bg} from './fx';
import {S1Open, S2Delay, S3Listen, S4Offer, S5Budget, S6Seven, S7Places, S8Phone, S9End} from './scenes';
import {H, Offset, W, loadFonts, panEase, sec} from './theme';
import {B, DURATION} from './timing';

loadFonts();

type Dir = 'left' | 'right' | 'up' | 'down';
const T = 0.6; // LOH camera-pan hand-off
const DIRS: Dir[] = ['up', 'left', 'up', 'left', 'up', 'right', 'up', 'left'];
const SCENES = [S1Open, S2Delay, S3Listen, S4Offer, S5Budget, S6Seven, S7Places, S8Phone, S9End];
export const TOTAL = sec(DURATION);

const vec = (d: Dir): [number, number] => (d === 'left' ? [-W, 0] : d === 'right' ? [W, 0] : d === 'up' ? [0, -H * 0.8] : [0, H * 0.8]);

const Pan: React.FC<{inDir?: Dir; outDir?: Dir; len: number; children: React.ReactNode}> = ({inDir, outDir, len, children}) => {
  const f = useCurrentFrame();
  const Tf = sec(T);
  const e = inDir ? interpolate(f, [0, Tf], [0, 1], {extrapolateRight: 'clamp', easing: panEase}) : 1;
  const x = outDir ? interpolate(f, [len - Tf, len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: panEase}) : 0;
  const [ix, iy] = inDir ? vec(inDir) : [0, 0];
  const [ox, oy] = outDir ? vec(outDir) : [0, 0];
  const op = interpolate(e, [0, 0.45], [0, 1], {extrapolateRight: 'clamp'}) * (1 - interpolate(x, [0.55, 1], [0, 1], {extrapolateLeft: 'clamp'}));
  return <AbsoluteFill style={{transform: `translate(${-ix * (1 - e) + ox * x}px, ${-iy * (1 - e) + oy * x}px)`, opacity: op}}>{children}</AbsoluteFill>;
};

export const Main: React.FC<{blur: number}> = ({blur}) => (
  <AbsoluteFill style={{background: '#F58220'}}>
    <Bg />
    <CameraMotionBlur samples={blur} shutterAngle={blur > 1 ? 200 : 0}>
      <AbsoluteFill>
        {SCENES.map((Scene, i) => {
          const start = i === 0 ? 0 : B[i] - T / 2;
          const end = i === SCENES.length - 1 ? B[i + 1] : B[i + 1] + T / 2;
          const len = sec(end) - sec(start);
          return (
            <Sequence key={i} from={sec(start)} durationInFrames={len}>
              <Pan inDir={i > 0 ? DIRS[i - 1] : undefined} outDir={DIRS[i]} len={len}>
                <Offset.Provider value={start}>
                  <Scene />
                </Offset.Provider>
              </Pan>
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </CameraMotionBlur>
    {/* voice-over only (no SFX, no reaction audio) */}
    <Audio src={staticFile('media/vo.mp3')} />
  </AbsoluteFill>
);

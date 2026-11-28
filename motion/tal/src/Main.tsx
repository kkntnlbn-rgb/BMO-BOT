import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {Bg} from './fx';
import {S1Open, S2Delay, S3Listen, S4Offer, S5Budget, S6Seven, S7Places, S8Phone, S9End} from './scenes';
import {H, Offset, W, loadFonts, panEase, sec} from './theme';
import {B, DURATION, P, V} from './timing';

loadFonts();

type Dir = 'left' | 'right' | 'up' | 'down';
const T = 0.6; // LOH camera-pan hand-off
const DIRS: Dir[] = ['up', 'left', 'up', 'left', 'up', 'right', 'up', 'left'];
const SCENES = [S1Open, S2Delay, S3Listen, S4Offer, S5Budget, S6Seven, S7Places, S8Phone, S9End];
export const TOTAL = sec(DURATION);

/** caption line starts (every Cap/Words block in scenes.tsx) */
const CLICKS = [
  0.05, V.kub[0], V.q1[0], V.q2[0], V.q3[0], V.listen[0], V.listen[0] + 1.35, V.set[0], V.price[0], V.over[0], V.free[0],
  V.budget[0], V.solved[0], V.install[0], V.bigger[0], V.seven[0], V.places[0], V.options[0], V.zain[0], V.phone[0],
  V.noCar[0], V.site[0], V.button[0], V.wa[0], V.sales[0], V.rest[0], V.winter[0], V.brand[0], V.end[0],
];
/** finger taps on the phone (lighter click) */
const TAPS = [P.tapMenu, P.tapProducts, P.tapCard, P.tapOrder, P.tapSend];
/** every icon / 3D object pop */
const POPS = [
  1.45 + 0.8, 1.75 + 0.8, // furniture cards land
  V.q1[0] - 0.1, // calendar
  ...[0, 1, 2, 3].map((i) => V.q2[0] + 0.25 + i * 0.15), // «!» coins
  V.q3[0] + 0.55, // تأجـــل box
  V.set[0] - 0.1, // Kuwaiti set card
  V.price[0] + 0.2, // price tag
  V.free[0] - 0.45, // truck
  ...[0, 1, 2].map((i) => V.budget[0] + 0.2 + i * 0.15), // coins
  ...[0, 1, 2].map((i) => V.solved[0] + 0.2 + i * 0.12), // coins flip to ✓
  V.install[0] + 0.55, // التقسيط pill
  V.seven[0] - 0.2, // 7-seat card
  ...Array.from({length: 7}, (_, i) => V.seven[0] + 1.0 + i * 0.16), // 7 chairs
  34.55, 35.65, 36.95, // حوش / استراحة / مزرعة keys
  P.rise, // phone
  ...[0.1, 1.55, 3.0].map((d) => V.noCar[0] + d), // errands
  V.rest[0] - 0.15, V.rest[0] + 0.7, // truck + ✓
  B[8] + 0.1, // winter card
  V.brand[0] - 0.15, // logo
  V.end[0] + 0.35, // غيـــر box
];
/** camera pans + the two reaction drops */
const WHOOSH = [...B.slice(1, -1).map((b) => b - 0.4), 1.15, B[3] - 0.6];

const Sfx: React.FC<{at: number; src: string; vol: number; len?: number}> = ({at, src, vol, len = 1}) => (
  <Sequence from={Math.max(0, sec(at))} durationInFrames={sec(len)}>
    <Audio src={staticFile(src)} volume={vol} />
  </Sequence>
);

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
    <Audio src={staticFile('media/vo.mp3')} />

    {/* ── soft SFX (client-supplied): click on every caption line, pop on every icon, whoosh on every pan ── */}
    {CLICKS.map((t, i) => (
      <Sfx key={'c' + i} at={t} src="sfx/click.wav" vol={0.14} len={0.3} />
    ))}
    {TAPS.map((t, i) => (
      <Sfx key={'t' + i} at={t} src="sfx/click.wav" vol={0.1} len={0.3} />
    ))}
    {POPS.map((t, i) => (
      <Sfx key={'p' + i} at={t} src="sfx/pop.wav" vol={0.16} len={0.35} />
    ))}
    {WHOOSH.map((t, i) => (
      <Sfx key={'w' + i} at={t} src="sfx/whoosh.wav" vol={0.13} len={1.8} />
    ))}
  </AbsoluteFill>
);

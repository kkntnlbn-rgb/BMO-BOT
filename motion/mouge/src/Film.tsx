import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';

/* ───────── Mouge brand (guidelines PDF) ───────── */
const C = {red: '#68100F', beige: '#D6C8BD', paper: '#DDD1C6', black: '#220D0C', brown: '#834D43'};
const AR = 'Panorama Naskh';
const EN = 'Amiri';
loadFont({family: AR, url: staticFile('fonts/PanoramaNaskh-Regular.otf')});
loadFont({family: EN, url: staticFile('fonts/Amiri-Regular.ttf'), weight: '400'});
loadFont({family: EN, url: staticFile('fonts/Amiri-Bold.ttf'), weight: '700'});

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 50;
const sec = (s: number) => Math.round(s * FPS);
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
/** paper / stop-motion feel: quantise motion time to 12fps */
const q12 = (t: number) => Math.floor(t * 12) / 12;

const VO_AT = 1.0; // voice-over starts after a 1s seal intro
const REACT_AT = 41.6; // closing reaction (with its own sound)
const REACT_LEN = 7.13;

/* ───────── voice-over windows (pauses measured in vo.wav) → captions ───────── */
const WIN: [number, number, string][] = [
  [1.28, 2.02, 'تخيل شخص،'],
  [2.37, 4.09, 'وين ما يروح يلفت الأنظار،'],
  [4.56, 6.52, 'مو بصوته، ولا بشكله،'],
  [6.87, 7.74, 'السر كله'],
  [8.13, 9.25, 'كان في ريحته.'],
  [9.77, 10.86, 'الكل صار يسأله:'],
  [11.38, 12.28, 'إيش سر عطرك؟'],
  [12.63, 13.42, 'وإيش نوعه؟'],
  [13.88, 14.48, 'ومن هنا'],
  [14.9, 16.62, 'قرر ينقل هالحضور'],
  [16.92, 18.5, 'ويكشف سره للناس،'],
  [18.79, 19.52, 'ويأسس براند'],
  [19.78, 20.98, '«موج»،'],
  [21.28, 22.99, 'براند كل عطر فيه'],
  [23.34, 25.2, 'يفرض حضوره بطريقته،'],
  [25.56, 26.71, 'ويترك أثر'],
  [27.04, 28.39, 'مو سهل ينسى.'],
  [29.03, 30.57, 'اختار عطرك من موج،'],
  [30.9, 32.39, 'واترك أثرك'],
  [32.79, 33.93, 'يبقى وين ما تروح.'],
];
type Word = {w: string; t: number};
const words = (i: number): Word[] => {
  const [a, b, s] = WIN[i];
  const ws = s.split(' ');
  const tot = ws.reduce((n, w) => n + w.length, 0);
  let acc = 0;
  return ws.map((w) => {
    const t = VO_AT + a + ((b - a) * acc) / tot;
    acc += w.length;
    return {w, t};
  });
};
/** Siyaq layout: a small context line over a big line; the group hard-cuts to the next */
const GROUPS: {small: number[]; big: number[]; hl?: string[]}[] = [
  {small: [0], big: [1], hl: ['الأنظار،']},
  {small: [2], big: [3, 4], hl: ['ريحته.']},
  {small: [5], big: [6, 7], hl: ['عطرك؟']},
  {small: [8], big: [9], hl: ['هالحضور']},
  {small: [10], big: [11, 12], hl: ['«موج»،']},
  {small: [13], big: [14], hl: ['حضوره']},
  {small: [15], big: [16], hl: ['ينسى.']},
  {small: [17], big: [18, 19], hl: ['أثرك']},
];
const gStart = (g: number) => (g === 0 ? 0 : words(GROUPS[g].small[0])[0].t - 0.05);
const gEnd = (g: number) => (g < GROUPS.length - 1 ? gStart(g + 1) : VO_AT + 34.3);

/* ───────── paper ground ───────── */
const Paper: React.FC<{color?: string}> = ({color = C.paper}) => (
  <AbsoluteFill style={{background: color}}>
    <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: 0.55}}>
      <filter id="fib">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed={7} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.48  0 0 0 0 0.42  0 0 0 0.22 0" />
      </filter>
      <rect width={W} height={H} filter="url(#fib)" />
    </svg>
    <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: 0.35}}>
      <filter id="blot">
        <feTurbulence type="fractalNoise" baseFrequency="0.0035" numOctaves="3" seed={3} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0.6 -0.15" />
      </filter>
      <rect width={W} height={H} filter="url(#blot)" />
    </svg>
    {/* a soft fold line across the sheet */}
    <div style={{position: 'absolute', left: -100, top: 1180, width: W + 200, height: 3, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.35), rgba(0,0,0,.06), transparent)', transform: 'rotate(-14deg)'}} />
  </AbsoluteFill>
);

/* ───────── fixed frame chrome (logo top-right, series name top-left) ───────── */
const Chrome: React.FC<{light?: boolean}> = ({light}) => (
  <>
    <Img src={staticFile(`brand/wordmark-${light ? 'beige' : 'red'}.png`)} style={{position: 'absolute', right: 64, top: 92, width: 150}} />
    <div dir="rtl" style={{position: 'absolute', left: 64, top: 104, fontFamily: AR, fontSize: 40, color: light ? C.beige : C.black, opacity: 0.85}}>
      حكاية عطر
    </div>
  </>
);

/* ───────── screen-door mesh + archive grade on raw footage ───────── */
const Mesh: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      backgroundImage:
        'repeating-linear-gradient(0deg, rgba(20,8,6,.16) 0px, rgba(20,8,6,.16) 1.2px, transparent 1.2px, transparent 7px), repeating-linear-gradient(90deg, rgba(20,8,6,.14) 0px, rgba(20,8,6,.14) 1.2px, transparent 1.2px, transparent 7px)',
      mixBlendMode: 'multiply',
    }}
  />
);
const Clip: React.FC<{src: 'A' | 'B'; at: number; len: number; from: number; bw?: boolean}> = ({src, at, len, from, bw}) => (
  <Sequence from={sec(at)} durationInFrames={sec(len) + 1} layout="none">
    <AbsoluteFill style={{filter: bw ? 'grayscale(1) contrast(1.15) brightness(.95)' : 'saturate(.95) contrast(1.04)'}}>
      <OffthreadVideo src={staticFile(`media/raw${src}.mp4`)} startFrom={sec(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  </Sequence>
);
/** the Siyaq card: rounded window in the middle; shots hard-cut inside it */
const CARD = {x: 60, y: 660, w: 960, h: 1180};
const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 34, overflow: 'hidden', background: C.black, boxShadow: '0 24px 50px rgba(34,13,12,.22)', ...style}}>
    {children}
    <Mesh />
  </div>
);

/* ───────── captions: words pop in exactly when spoken (no tween), group hard-cuts ───────── */
const Line: React.FC<{t: number; ws: Word[]; size: number; bold?: boolean; hl?: string[]; color?: string}> = ({t, ws, size, bold, hl = [], color = C.black}) => (
  <div dir="rtl" style={{display: 'flex', flexWrap: 'wrap', columnGap: size * 0.24, rowGap: size * 0.05, justifyContent: 'flex-start', fontFamily: AR, fontSize: size, lineHeight: 1.25, color}}>
    {ws.map((x, i) => {
      const isHl = hl.includes(x.w);
      return (
        <span
          key={i}
          style={{
            visibility: t >= x.t ? 'visible' : 'hidden',
            WebkitTextStroke: bold ? `${size * 0.022}px currentColor` : undefined,
            background: isHl ? C.red : undefined,
            color: isHl ? C.beige : undefined,
            padding: isHl ? '0 14px 6px' : undefined,
            borderRadius: isHl ? 6 : undefined,
          }}
        >
          {x.w}
        </span>
      );
    })}
  </div>
);
const Captions: React.FC<{light?: boolean}> = ({light}) => {
  const t = useT();
  const g = GROUPS.findIndex((_, i) => t >= gStart(i) && t < gEnd(i));
  if (g < 0 || t < VO_AT + 1.2) return null;
  const G = GROUPS[g];
  const sm = G.small.flatMap(words);
  const bg = G.big.flatMap(words);
  const col = light ? C.beige : C.black;
  return (
    <div style={{position: 'absolute', right: 64, left: 64, top: 236}}>
      <Line t={t} ws={sm} size={58} color={col} />
      <div style={{height: 8}} />
      <Line t={t} ws={bg} size={96} bold hl={G.hl} color={col} />
    </div>
  );
};

/* ───────── paper-motion pieces (stop-motion, 12fps) ───────── */
const Strip: React.FC<{t: number; at: number; color: string; x: number; w: number; dir?: 1 | -1}> = ({t, at, color, x, w, dir = 1}) => {
  const k = p(q12(t), at, 0.5, inOut);
  return <div style={{position: 'absolute', top: 0, bottom: 0, left: x, width: w, background: color, transform: `translateX(${(1 - k) * dir * 1200}px)`, boxShadow: '-6px 0 14px rgba(0,0,0,.18)'}} />;
};
const QBubble: React.FC<{t: number; at: number; x: number; y: number; r: number; text: string}> = ({t, at, x, y, r, text}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const jit = (random('qb' + x + Math.floor(tq * 12)) - 0.5) * 2.4;
  return (
    <div dir="rtl" style={{position: 'absolute', left: x, top: y, transform: `rotate(${r + jit}deg) scale(${tq < at + 1 / 12 ? 1.08 : 1})`, background: C.beige, color: C.red, fontFamily: AR, fontSize: 64, padding: '8px 34px 20px', borderRadius: 26, boxShadow: '0 10px 18px rgba(34,13,12,.28)', border: `3px solid ${C.red}`}}>
      {text}
    </div>
  );
};
const Seal: React.FC<{t: number; at: number; size: number; color?: 'red' | 'beige' | 'black'}> = ({t, at, size, color = 'red'}) => {
  const k = p(t, at, 0.7, Easing.bezier(0.34, 1.4, 0.64, 1));
  return (
    <Img
      src={staticFile(`brand/mark-${color}.png`)}
      style={{width: size, height: size, opacity: Math.min(1, k * 2), transform: `scale(${1.6 - 0.6 * k}) rotate(${(1 - k) * -120 + (t - at) * 6}deg)`}}
    />
  );
};

/* ───────── shots inside the card (hard cuts on the voice) ───────── */
// [start, length, source, sourceFrom, bw?]
const SHOTS: [number, number, 'A' | 'B', number, boolean?][] = [
  [2.15, 1.75, 'B', 7.2], // تخيل شخص — a room he walks into
  [3.9, 1.6, 'B', 22.8], // يلفت الأنظار — hand lifts the bottle
  [5.5, 2.25, 'B', 5.8, true], // مو بصوته ولا بشكله — archive, in black & white
  [7.75, 1.4, 'A', 16.2], // السر كله
  [9.15, 1.55, 'A', 15.1], // كان في ريحته — the spray
  // 10.7–15.4 questions scene (paper bubbles over the card)
  [10.7, 2.2, 'A', 12.9],
  [12.9, 2.5, 'A', 8.8],
  [15.4, 2.3, 'A', 1.5], // قرر ينقل هالحضور — the box opens
  [17.7, 2.0, 'A', 5.6], // ويكشف سره للناس
  // 19.7–22.2 «موج» strips + wordmark
  // 22.2–26.5 three labels scene
  [26.5, 1.5, 'B', 26.0], // ويترك أثر
  [28.0, 1.9, 'B', 30.6], // مو سهل ينسى
  [29.9, 1.7, 'A', 10.8], // اختار عطرك من موج
  [31.6, 1.6, 'B', 17.3], // واترك أثرك
  [33.2, 2.0, 'A', 20.7], // يبقى وين ما تروح
];

const Story: React.FC = () => {
  const t = useT();
  const inQ = t >= 10.7 && t < 15.4;
  const inBrand = t >= 19.7 && t < 22.2;
  const inLabels = t >= 22.2 && t < 26.5;
  const labels = ['amara', 'veldor', 'noctava'];
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      {!inBrand && !inLabels && t < 35.2 && t >= 2.15 && (
        <Card>
          {SHOTS.map(([a, l, s, f, bw], i) => (
            <Clip key={i} src={s} at={a} len={l} from={f} bw={bw} />
          ))}
        </Card>
      )}
      {inQ && (
        <>
          <QBubble t={t} at={11.4} x={120} y={760} r={-6} text="إيش سر عطرك؟" />
          <QBubble t={t} at={11.9} x={500} y={1080} r={5} text="وش اسمه؟" />
          <QBubble t={t} at={12.65} x={160} y={1440} r={4} text="وإيش نوعه؟" />
          <QBubble t={t} at={13.2} x={560} y={1640} r={-5} text="من وين؟" />
        </>
      )}
      {inBrand && (
        <AbsoluteFill>
          <Strip t={t} at={19.7} color={C.black} x={0} w={W / 3 + 20} />
          <Strip t={t} at={19.82} color={C.brown} x={W / 3} w={W / 3 + 20} />
          <Strip t={t} at={19.94} color={C.red} x={(2 * W) / 3} w={W / 3 + 20} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center', opacity: q12(t) >= 20.4 ? 1 : 0}}>
            <Img src={staticFile('brand/logo-beige.png')} style={{width: 620, transform: `scale(${1 + (t - 20.4) * 0.02})`}} />
          </div>
          <Chrome light />
        </AbsoluteFill>
      )}
      {inLabels && (
        <AbsoluteFill>
          {labels.map((n, i) => {
            const at = [22.25, 23.3, 24.35][i];
            const tq = q12(t);
            if (tq < at) return null;
            const land = Math.min(1, (tq - at) / 0.25);
            const pos = [
              {x: 520, y: 700, r: 6},
              {x: 60, y: 980, r: -5},
              {x: 470, y: 1300, r: 3},
            ][i];
            return (
              <div key={n} style={{position: 'absolute', left: pos.x, top: pos.y + (1 - land) * -260, transform: `rotate(${pos.r}deg) scale(${1.15 - 0.15 * land})`, filter: 'drop-shadow(0 18px 22px rgba(34,13,12,.35))'}}>
                <Img src={staticFile(`brand/label-${n}.png`)} style={{width: 560}} />
              </div>
            );
          })}
        </AbsoluteFill>
      )}
      {!inBrand && <Captions />}
      {inBrand && <Captions light />}
    </AbsoluteFill>
  );
};

/* ───────── intro seal, end card, reaction, final stamp ───────── */
const Intro: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      <div style={{position: 'absolute', left: W / 2 - 170, top: H / 2 - 260}}>
        <Seal t={t} at={0.1} size={340} />
      </div>
    </AbsoluteFill>
  );
};
const EndCard: React.FC = () => {
  const t = useT() + 35.2;
  const k = p(t, 35.3, 0.8);
  return (
    <AbsoluteFill>
      <Paper color={C.red} />
      {/* brand waves */}
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.18}}>
        {Array.from({length: 9}, (_, i) => (
          <path key={i} d={`M -40 ${300 + i * 170} q 60 -40 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0`} fill="none" stroke={C.beige} strokeWidth={10} transform={`translate(${((q12(t) * 40) % 240) - 120} 0)`} />
        ))}
      </svg>
      <div style={{position: 'absolute', left: W / 2 - 160, top: 420}}>
        <Seal t={t} at={35.3} size={320} color="beige" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>
        <Img src={staticFile('brand/logo-beige.png')} style={{width: 520}} />
      </div>
      <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 1580, textAlign: 'center', fontFamily: AR, fontSize: 68, color: C.beige, visibility: t >= 36.4 ? 'visible' : 'hidden'}}>
        عبق يمتد أثره
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1700, textAlign: 'center', fontFamily: EN, fontSize: 40, color: C.beige, opacity: 0.85, visibility: t >= 37.0 ? 'visible' : 'hidden'}}>
        www.mouge-sa.com
      </div>
      <Chrome light />
    </AbsoluteFill>
  );
};
const ReactionScene: React.FC = () => {
  const t = useT();
  const k = p(q12(t), 0, 0.5, inOut);
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      <div style={{position: 'absolute', right: 64, left: 64, top: 236}}>
        <Line t={t} ws={[{w: 'وهذا', t: 0.2}, {w: 'الأثر', t: 0.45}]} size={58} />
        <div style={{height: 8}} />
        <Line t={t} ws={[{w: 'لما', t: 0.75}, {w: 'تهدي', t: 0.95}, {w: 'عطر', t: 1.2}, {w: 'من', t: 1.4}, {w: 'موج', t: 1.55}]} size={96} bold hl={['موج']} />
      </div>
      <div style={{position: 'absolute', left: CARD.x, top: CARD.y + (1 - k) * 1300, width: CARD.w, height: CARD.h, borderRadius: 34, overflow: 'hidden', background: C.black, transform: `rotate(${(1 - k) * 6}deg)`}}>
        <OffthreadVideo src={staticFile('media/reaction.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <Mesh />
      </div>
    </AbsoluteFill>
  );
};
const Final: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Paper color={C.red} />
      <div style={{position: 'absolute', left: W / 2 - 170, top: H / 2 - 300}}>
        <Seal t={t} at={0} size={340} color="beige" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: H / 2 + 120, display: 'flex', justifyContent: 'center', visibility: t > 0.4 ? 'visible' : 'hidden'}}>
        <Img src={staticFile('brand/wordmark-beige.png')} style={{width: 420}} />
      </div>
    </AbsoluteFill>
  );
};

/** hand-pulled paper wipe between big sections (Siyaq strip transition) */
const Wipe: React.FC<{at: number; color: string}> = ({at, color}) => {
  const t = useT();
  const k = interpolate(q12(t), [at - 0.35, at, at + 0.35], [-1, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (k <= -1 || k >= 1) return null;
  return <AbsoluteFill style={{background: color, transform: `translateX(${k * -1100}px)`, boxShadow: '0 0 40px rgba(0,0,0,.3)'}} />;
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.paper}}>
    <Sequence durationInFrames={sec(2.2)}>
      <Intro />
    </Sequence>
    <Sequence from={sec(2.15)} durationInFrames={sec(35.2 - 2.15)}>
      <StoryFrom offset={2.15} />
    </Sequence>
    <Sequence from={sec(35.2)} durationInFrames={sec(REACT_AT - 35.2)}>
      <EndCard />
    </Sequence>
    <Sequence from={sec(REACT_AT)} durationInFrames={sec(REACT_LEN)}>
      <ReactionScene />
    </Sequence>
    <Sequence from={sec(REACT_AT + REACT_LEN)}>
      <Final />
    </Sequence>
    <Wipe at={2.15} color={C.red} />
    <Wipe at={35.2} color={C.brown} />
    <Wipe at={REACT_AT} color={C.black} />
    <Wipe at={REACT_AT + REACT_LEN} color={C.red} />

    <Sequence from={sec(VO_AT)}>
      <Audio src={staticFile('media/vo.wav')} />
    </Sequence>
    <Sequence from={sec(REACT_AT)} durationInFrames={sec(REACT_LEN)}>
      <Audio src={staticFile('media/reaction.mp4')} volume={0.9} />
    </Sequence>
  </AbsoluteFill>
);

/** Story uses absolute time; re-base it inside its Sequence */
const OffsetCtx = React.createContext(0);
const StoryFrom: React.FC<{offset: number}> = ({offset}) => (
  <OffsetCtx.Provider value={offset}>
    <StoryAbs />
  </OffsetCtx.Provider>
);
const StoryAbs: React.FC = () => {
  const off = React.useContext(OffsetCtx);
  return (
    <Sequence from={-sec(off)} layout="none">
      <Story />
    </Sequence>
  );
};

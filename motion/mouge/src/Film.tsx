import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Bottle, Cross, Eyes, FILL, INK, Ink, Man, Scent} from './Drawings';
import {C, Panel, applyCfg, cfg, hexA} from './config';

/* ───────── Mouge brand (guidelines PDF) ───────── */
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
const q12 = (t: number) => Math.floor(t * cfg.stopMotionFps) / cfg.stopMotionFps;

const VO_AT = 1.0; // voice-over starts after a 1s seal intro
/** the film opens straight into the story: global time = story clock − SHIFT */
const SHIFT = 2.0;
const STORY_END = 35.2; // story clock
const REACT_AT = STORY_END - SHIFT; // reaction right after the story, before the closing (with its own sound)
const END_AT = REACT_AT + 7.13;
const FINAL_AT = 47.6;
const REACT_LEN = 7.13;

/* ───────── voice-over windows (pauses measured in vo.wav) → captions ───────── */
const WIN = (i: number): [number, number, string] => {
  const l = cfg.lines[i];
  return [l.start, l.end, l.text.trim()];
};
type Word = {w: string; t: number};
const words = (i: number): Word[] => {
  const [a, b, s] = WIN(i);
  const ws = s.split(/\s+/).filter(Boolean);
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
const hlOf = (g: number) => cfg.groups[g].highlight.split(/[,،\s]+/).filter(Boolean);
const gStart = (g: number) => (g === 0 ? 0 : words(GROUPS[g].small[0])[0].t - 0.05);
const gEnd = (g: number) => (g < GROUPS.length - 1 ? gStart(g + 1) : VO_AT + 34.3);

/* ───────── paper ground ───────── */
const Paper: React.FC<{color?: string}> = ({color = C.paper}) => (
  <AbsoluteFill style={{background: color}}>
    <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: cfg.paperGrain}}>
      <filter id="fib">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed={7} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.48  0 0 0 0 0.42  0 0 0 0.22 0" />
      </filter>
      <rect width={W} height={H} filter="url(#fib)" />
    </svg>
    <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: cfg.paperGrain * 0.64}}>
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
    {cfg.showWordmark && <Img src={staticFile(`brand/wordmark-${light ? 'beige' : 'red'}.png`)} style={{position: 'absolute', right: 64, top: 92, width: 150}} />}
    <div dir="rtl" style={{position: 'absolute', left: 64, top: 104, fontFamily: AR, fontSize: 40, color: light ? C.beige : C.black, opacity: 0.85}}>
      {cfg.seriesName}
    </div>
  </>
);

/* ───────── screen-door mesh + archive grade on raw footage ───────── */
const Mesh: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      opacity: cfg.meshOpacity,
      backgroundImage: `repeating-linear-gradient(0deg, rgba(20,8,6,.16) 0px, rgba(20,8,6,.16) 1.2px, transparent 1.2px, transparent ${cfg.meshSize}px), repeating-linear-gradient(90deg, rgba(20,8,6,.14) 0px, rgba(20,8,6,.14) 1.2px, transparent 1.2px, transparent ${cfg.meshSize}px)`,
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
const CARD = {x: 60, y: 720, w: 960, h: 1120};
const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 34, overflow: 'hidden', background: C.black, boxShadow: '0 24px 50px rgba(34,13,12,.22)', ...style}}>
    {children}
    <Mesh />
  </div>
);

/* ───────── captions: Siyaq rows — a translucent brand band sweeps in, words ease in softly ───────── */
const norm = (w: string) => w.replace(/[«»،,.؟?:!؛"']/g, '');
type Row = {ws: Word[]; size: number; bold?: boolean; instant?: boolean};
const rowAt = (r: Row) => r.ws[0].t - 0.16;
const BandRow: React.FC<{t: number; r: Row; hl?: string[]; color: string; band?: string; accent: string}> = ({t, r, hl = [], color, band, accent}) => {
  const kb = p(t, rowAt(r), 0.38, Easing.bezier(0.22, 1, 0.36, 1));
  const {size} = r;
  return (
    <div style={{position: 'relative', padding: `${size * 0.02}px ${size * 0.16}px ${size * 0.1}px`}}>
      {band && <div style={{position: 'absolute', inset: 0, background: band, borderRadius: 4, transform: `scaleX(${kb})`, transformOrigin: '100% 50%'}} />}
      <div dir="rtl" style={{position: 'relative', display: 'flex', columnGap: size * 0.24, fontFamily: AR, fontSize: size, lineHeight: 1.22, color, whiteSpace: 'nowrap'}}>
        {r.ws.map((x, i) => {
          const k = r.instant ? (t >= x.t ? 1 : 0) : p(t, x.t - 0.08, cfg.wordDuration, Easing.bezier(0.16, 1, 0.3, 1));
          return (
            <span
              key={i}
              style={{
                opacity: k,
                filter: k < 1 && cfg.wordBlur > 0 ? `blur(${(1 - k) * cfg.wordBlur}px)` : undefined,
                transform: `translateY(${(1 - k) * cfg.wordRise}px)`,
                display: 'inline-block',
                WebkitTextStroke: r.bold && cfg.boldness > 0 ? `${size * cfg.boldness}px currentColor` : undefined,
                color: hl.map(norm).includes(norm(x.w)) ? accent : undefined,
              }}
            >
              {x.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
/** a block of rows that leaves softly (fade + lift + blur) at `out` */
const Block: React.FC<{t: number; rows: Row[]; out?: number; hl?: string[]; light?: boolean; banded?: boolean}> = ({t, rows, out = 999, hl, light, banded}) => {
  const ko = p(t, out - 0.34, 0.34, inOut);
  if (ko >= 1) return null;
  return (
    <div style={{position: 'absolute', right: cfg.captionRight, left: 40, top: cfg.captionTop, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, opacity: 1 - ko, transform: `translateY(${ko * -26}px)`, filter: ko > 0 ? `blur(${ko * 7}px)` : undefined}}>
      {rows.map((r, i) => (
        <BandRow key={i} t={t} r={r} hl={hl} color={light ? C.beige : C.black} band={banded ? (light ? hexA(C.beige, 0.26) : hexA(cfg.bandColor, cfg.bandOpacity)) : undefined} accent={light ? C.beige : C.red} />
      ))}
    </div>
  );
};
/** each group (scene) eases up from below with blur, or just appears on the word — set in the control panel */
const groupRows = (g: number): Row[] => {
  const instant = cfg.groups[g].motion !== 'ناعم من تحت';
  return [
    ...GROUPS[g].small.map((i) => ({ws: words(i), size: cfg.smallSize, instant})),
    ...GROUPS[g].big.map((i) => ({ws: words(i), size: cfg.bigSize, bold: true, instant})),
  ];
};
/** every caption row start (story clock) — one soft click each */
const rowTimes = () => GROUPS.flatMap((_, g) => groupRows(g).map(rowAt));
const Captions: React.FC<{light?: boolean}> = ({light}) => {
  const t = useT();
  const g = GROUPS.findIndex((_, i) => t >= gStart(i) && t < gEnd(i));
  if (g < 0 || t < VO_AT + 1.1) return null;
  return <Block t={t} rows={groupRows(g)} out={cfg.groups[g].softExit && g < GROUPS.length - 1 ? gEnd(g) : undefined} hl={hlOf(g)} light={light} banded={cfg.groups[g].band} />;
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
  [9.15, 1.55, 'A', 15.1], // كان في ريحته — the real spray after the drawing
  // 10.7–15.4 questions scene (paper bubbles over the card)
  [10.7, 2.2, 'A', 12.9],
  [12.9, 2.5, 'A', 8.8],
  [15.4, 2.3, 'A', 1.5], // قرر ينقل هالحضور — the box opens
  [17.7, 2.0, 'A', 5.6], // ويكشف سره للناس
  // 19.7–22.2 «موج» strips + wordmark
  // 22.2–26.5 three labels scene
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
  const inDraw = (t < 9.15) || (t >= 26.5 && t < 29.9);
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      {!inBrand && !inLabels && !inDraw && t < STORY_END && (
        <Card>
          {SHOTS.map(([a, l, s, f, bw], i) => (
            <Clip key={i} src={s} at={a} len={l} from={f} bw={bw} />
          ))}
        </Card>
      )}
      {inDraw && <DrawScenes t={t} />}
      {inQ && (
        <>
          <QBubble t={t} at={11.4} x={120} y={760} r={-6} text={cfg.questions[0]} />
          <QBubble t={t} at={11.9} x={500} y={1080} r={5} text={cfg.questions[1]} />
          <QBubble t={t} at={12.65} x={160} y={1440} r={4} text={cfg.questions[2]} />
          <QBubble t={t} at={13.2} x={560} y={1640} r={-5} text={cfg.questions[3]} />
        </>
      )}
      {inBrand && <BrandScene t={t} />}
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

/* ───────── «موج» reveal: torn crimson sheet, drawn waves, the seal stamps on the word ───────── */
const TORN = (() => {
  let d = `M0 ${H + 40} L0 70`;
  for (let x = 0; x <= W; x += 36) d += ` L${x} ${70 + (random('torn' + x) - 0.5) * 46}`;
  return d + ` L${W} ${H + 40} Z`;
})();
const BrandScene: React.FC<{t: number}> = ({t}) => {
  const tq = q12(t);
  const rise = p(tq, 19.7, 0.45, Easing.bezier(0.2, 1.2, 0.4, 1));
  const stamp = p(t, 20.75, 0.32, Easing.bezier(0.34, 1.7, 0.64, 1));
  const hit = t >= 20.75 && t < 20.92 ? 1 : 0;
  const push = 1 + Math.max(0, t - 19.7) * 0.025;
  const word = p(t, 21.0, 0.45, ease);
  return (
    <AbsoluteFill style={{transform: `scale(${push}) translateY(${hit * 6}px)`}}>
      {/* torn crimson sheet slides up over the paper */}
      <svg width={W} height={H + 80} style={{position: 'absolute', left: 0, top: (1 - rise) * (H + 140) - 40, transform: `rotate(${(1 - rise) * -4}deg)`, filter: 'drop-shadow(0 -14px 24px rgba(34,13,12,.3))'}}>
        <path d={TORN} fill={C.red} />
        <path d={TORN} fill="none" stroke={C.beige} strokeOpacity={0.35} strokeWidth={3} />
      </svg>
      {/* brand waves drawn by hand across the sheet */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: rise}}>
        {Array.from({length: 6}, (_, i) => {
          const y = 1480 + i * 72;
          const d = `M -60 ${y} q 70 -46 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0`;
          return (
            <g key={i} transform={`translate(${Math.sin(tq * 2 + i) * 14} 0)`}>
              <Ink t={t} at={19.95 + i * 0.07} dur={0.55} w={i % 2 ? 6 : 10} color={i % 3 === 1 ? C.brown : C.beige} d={d} />
            </g>
          );
        })}
      </svg>
      {/* ink burst when the seal lands */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const r1 = 250, r2 = 330 + (i % 2) * 40;
          return <Ink key={i} t={t} at={20.8} dur={0.25} w={7} color={C.beige} d={`M${540 + Math.cos(a) * r1} ${1010 + Math.sin(a) * r1} L${540 + Math.cos(a) * r2} ${1010 + Math.sin(a) * r2}`} />;
        })}
      </svg>
      {/* the seal stamps down exactly on «موج» */}
      {t >= 20.75 && (
        <div style={{position: 'absolute', left: 540 - 200, top: 1010 - 200, width: 400, height: 400, transform: `scale(${2.2 - 1.2 * stamp}) rotate(${(1 - stamp) * -50}deg)`, opacity: Math.min(1, stamp * 3), filter: `drop-shadow(0 ${16 * stamp}px 20px rgba(0,0,0,.35))`}}>
          <Img src={staticFile('brand/mark-beige.png')} style={{width: '100%', height: '100%'}} />
        </div>
      )}
      {/* wordmark unmasks from the right under the seal */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1290, display: 'flex', justifyContent: 'center', clipPath: `inset(-10% 0 -10% ${(1 - word) * 100}%)`, transform: `translateY(${(1 - word) * 20}px)`}}>
        <Img src={staticFile('brand/wordmark-beige.png')} style={{width: 420}} />
      </div>
      <Chrome light />
    </AbsoluteFill>
  );
};

/* ───────── hand-drawn scenes (replace part of the raw footage) ───────── */
const Disc: React.FC<{t: number; at: number; color: string; cx: number; cy: number; r: number}> = ({t, at, color, cx, cy, r}) => {
  const k = p(q12(t), at, 0.35, Easing.bezier(0.34, 1.4, 0.64, 1));
  return <circle cx={cx} cy={cy} r={r * k} fill={color} />;
};
const Label: React.FC<{t: number; at: number; x: number; y: number; text: string; arrow?: string}> = ({t, at, x, y, text, arrow}) => (
  <>
    {q12(t) >= at && (
      <text x={x} y={y} fontFamily={AR} fontSize={78} fill={INK} textAnchor="middle" style={{WebkitTextStroke: '1.6px ' + INK}}>
        {text}
      </text>
    )}
    {arrow && <Ink t={t} at={at + 0.1} dur={0.35} w={7} d={arrow} />}
  </>
);
const DrawScenes: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    {t < 5.5 && (
      // تخيل شخص، وين ما يروح يلفت الأنظار
      <g>
        <Disc t={t} at={1.9} color={C.red} cx={540} cy={1240} r={360} />
        <g transform="translate(300 900) scale(1.2)">
          <Man t={t} at={1.95} look={Math.sin(t * 2)} />
        </g>
        <Eyes t={t} at={3.6} x={150} y={820} s={1.1} />
        <Eyes t={t} at={3.85} x={930} y={900} s={0.9} />
        <Eyes t={t} at={4.1} x={120} y={1560} s={0.8} />
        <Eyes t={t} at={4.3} x={950} y={1520} s={1.0} />
        <Ink t={t} at={3.7} dur={0.3} w={5} d="M190 860 L300 980" />
        <Ink t={t} at={3.95} dur={0.3} w={5} d="M895 940 L790 1030" />
        <Label t={t} at={2.6} x={830} y={760} text="هو" arrow="M820 790 Q800 860 730 900" />
      </g>
    )}
    {t >= 5.5 && t < 7.75 && (
      // مو بصوته، ولا بشكله
      <g>
        <Disc t={t} at={5.5} color={C.brown} cx={300} cy={1120} r={210} />
        <Disc t={t} at={6.3} color="#B98C82" cx={780} cy={1420} r={210} />
        {/* voice: mouth + sound waves */}
        <g transform="translate(300 1120)">
          <Ink t={t} at={5.6} d="M-70 0 Q0 60 70 0 Q0 -30 -70 0 Z" fill={FILL} w={8} />
          <Ink t={t} at={5.8} d="M100 -50 Q130 0 100 50" w={8} />
          <Ink t={t} at={5.9} d="M135 -80 Q180 0 135 80" w={8} />
        </g>
        <Cross t={t} at={6.0} x={300} y={1120} s={1.6} />
        {/* looks: face outline */}
        <g transform="translate(780 1420)">
          <Ink t={t} at={6.4} d="M-80 -20 Q-80 -120 0 -120 Q80 -120 80 -20 Q80 110 0 112 Q-80 110 -80 -20 Z" fill={FILL} w={8} />
          <Ink t={t} at={6.6} d="M-34 -20 l0.1 0 M34 -20 l0.1 0" w={14} dur={0.1} />
          <Ink t={t} at={6.7} d="M-30 50 Q0 70 30 50" w={7} dur={0.2} />
        </g>
        <Cross t={t} at={6.95} x={780} y={1420} s={1.6} />
      </g>
    )}
    {t >= 7.75 && t < 9.15 && (
      // السر كله كان في ريحته
      <g>
        <Disc t={t} at={7.75} color={C.red} cx={540} cy={1260} r={360} />
        <g transform="translate(300 940) scale(1.2)">
          <Man t={t} at={7.8} />
        </g>
        <Scent t={t} at={8.2} x={310} y={1080} color={C.beige} />
        <Scent t={t} at={8.35} x={800} y={1080} color={C.beige} />
        <Label t={t} at={8.5} x={230} y={760} text="السر" arrow="M260 790 Q300 860 340 930" />
      </g>
    )}
    {t >= 26.5 && t < 29.9 && (
      // ويترك أثر مو سهل ينسى — a trail of scent marks wherever he walked
      <g>
        <Ink t={t} at={26.55} dur={1.4} w={8} color={C.brown} d="M120 1760 C 300 1600, 160 1420, 420 1320 S 760 1180, 640 980 S 820 760, 960 720" />
        {[{x: 160, y: 1700, a: 26.9}, {x: 400, y: 1330, a: 27.3}, {x: 660, y: 1040, a: 27.7}, {x: 930, y: 730, a: 28.1}].map((s2, i) => (
          <g key={i} transform={`translate(${s2.x} ${s2.y})`}>
            {q12(t) >= s2.a && <circle r={62} fill={C.red} />}
            {q12(t) >= s2.a && <Scent t={t} at={s2.a + 0.1} x={0} y={-30} color={C.beige} n={2} />}
          </g>
        ))}
        <g transform="translate(700 1360) scale(1.25)">
          <Bottle t={t} at={26.7} />
        </g>
      </g>
    )}
  </svg>
);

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
  const t = useT() + END_AT;
  const k = p(t, END_AT + 0.1, 0.8);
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
        <Seal t={t} at={END_AT + 0.1} size={320} color="beige" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>
        <Img src={staticFile('brand/logo-beige.png')} style={{width: 520}} />
      </div>
      <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 1580, textAlign: 'center', fontFamily: AR, fontSize: 68, color: C.beige, visibility: t >= END_AT + 1.2 ? 'visible' : 'hidden'}}>
        {cfg.tagline}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1700, textAlign: 'center', fontFamily: EN, fontSize: 40, color: C.beige, opacity: 0.85, visibility: t >= END_AT + 1.8 ? 'visible' : 'hidden'}}>
        {cfg.website}
      </div>
      <Chrome light />
    </AbsoluteFill>
  );
};
/** reaction captions: words spread evenly from 0.35s */
const reactRows = (): Row[] => {
  const sm = cfg.reactSmall.split(/\s+/).filter(Boolean);
  const bg = cfg.reactBig.split(/\s+/).filter(Boolean);
  const t0 = 0.35, step = 0.2;
  return [
    {ws: sm.map((w, i) => ({w, t: t0 + i * 0.25})), size: cfg.smallSize},
    {ws: bg.map((w, i) => ({w, t: t0 + sm.length * 0.25 + 0.1 + i * step})), size: cfg.bigSize, bold: true},
  ].filter((r) => r.ws.length > 0);
};
const ReactionScene: React.FC = () => {
  const t = useT();
  const k = p(q12(t), 0, 0.5, inOut);
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      <Block t={t} rows={reactRows()} hl={cfg.reactHighlight.split(/[,،\s]+/).filter(Boolean)} />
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

export const Film: React.FC<Panel> = (props) => {
  applyCfg(props);
  return (
  <AbsoluteFill style={{background: C.paper}}>
    <Sequence durationInFrames={sec(REACT_AT)}>
      <StoryFrom offset={SHIFT} />
    </Sequence>
    <Sequence from={sec(REACT_AT)} durationInFrames={sec(REACT_LEN)}>
      <ReactionScene />
    </Sequence>
    <Sequence from={sec(END_AT)} durationInFrames={sec(FINAL_AT - END_AT)}>
      <EndCard />
    </Sequence>
    <Sequence from={sec(FINAL_AT)}>
      <Final />
    </Sequence>
    <Wipe at={REACT_AT} color={C.black} />
    <Wipe at={END_AT} color={C.brown} />
    <Wipe at={FINAL_AT} color={C.red} />

    {/* voice-over: file second 0 sits at story clock VO_AT */}
    <Audio src={staticFile('media/vo.wav')} startFrom={sec(SHIFT - VO_AT)} volume={cfg.voVolume} />
    <Sequence from={sec(REACT_AT)} durationInFrames={sec(REACT_LEN)}>
      <Audio src={staticFile('media/reaction.mp4')} volume={cfg.reactionVolume} />
    </Sequence>
    {/* a very soft click on every caption row */}
    {cfg.clickOn && [...rowTimes().map((x) => x - SHIFT).filter((x) => x >= 0 && x < REACT_AT), ...reactRows().map((r) => REACT_AT + rowAt(r))].map((x, i) => (
      <Sequence key={i} from={sec(x)} durationInFrames={sec(0.3)}>
        <Audio src={staticFile('sfx/click.wav')} volume={cfg.clickVolume} />
      </Sequence>
    ))}
  </AbsoluteFill>
  );
};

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

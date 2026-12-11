import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, interpolateColors, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Boil, FILL, INK, Ink} from './Drawings';
import {C, Panel, applyCfg, cfg, hexA} from './config';

/* ───────── Meraki Events — seasonal theming, in the Mouge / Siyaq paper style ───────── */
const AR = 'Panorama Naskh';
const EN = 'Amiri';
loadFont({family: AR, url: staticFile('fonts/PanoramaNaskh-Regular.otf')});
loadFont({family: EN, url: staticFile('fonts/Amiri-Regular.ttf'), weight: '400'});
loadFont({family: EN, url: staticFile('fonts/Amiri-Bold.ttf'), weight: '700'});

export const W = 1080;
export const H = 1920;
export const FPS = 30;
/** story clock = real clock (the voice keeps its natural pace; only the long pauses are tightened) */
export const F = 1.3 / 1.15; // story clock was built on the 1.3× voice; the voice is now 1.15× (slower), every scene stretches by F
export const DURATION = Math.round(23.0 * F * 10) / 10;
const sec = (s: number) => Math.round(s * FPS);
const useT = () => useCurrentFrame() / useVideoConfig().fps;
/** story clock (scene timings below are written on it) */
const useST = () => useT() / F;
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
/** paper / stop-motion feel: quantise motion time to 12fps */
const q12 = (t: number) => Math.floor(t * cfg.stopMotionFps) / cfg.stopMotionFps;

const VO_AT = 0; // the voice starts on frame 0 (silences trimmed, 1.3× like the brief asks — every word kept)
const SHIFT = 0;
const WARM_AT = 8.32; // the half-second pause — cold → warm
const BRAND_AT = 10.25; // «في ميراكي ايفنت» — torn green sheet + the crest stamps on «ميراكي»
const BRAND_END = 11.3;
const END_AT = 19.95; // «ارتاحوا…» — logo + username + WhatsApp (3 s)

/* ───────── voice-over windows (pauses measured in vo.wav) → captions ───────── */
const WIN = (i: number): [number, number, string] => {
  const l = cfg.lines[i];
  return [l.start / F, l.end / F, l.text.trim()]; // panel times are real seconds
};
type Word = {w: string; t: number};
/** words timed across the window by length; «|» in the text breaks the row */
const words = (i: number): Word[] => {
  const [a, b, s] = WIN(i);
  const ws = s.split(/\s+/).filter(Boolean);
  const tot = ws.reduce((n, w) => n + (w === '|' ? 0 : w.length), 0);
  let acc = 0;
  return ws.map((w) => {
    const t = VO_AT + a + ((b - a) * acc) / tot;
    if (w !== '|') acc += w.length;
    return {w, t};
  });
};
const splitRows = (ws: Word[]): Word[][] => {
  const out: Word[][] = [[]];
  ws.forEach((x) => (x.w === '|' ? out.push([]) : out[out.length - 1].push(x)));
  return out.filter((r) => r.length > 0);
};
/** Siyaq layout: a small context line over a big line; the group hard-cuts to the next */
const GROUPS: {small: number[]; big: number[]}[] = [
  {small: [0], big: [1]},
  {small: [2], big: [3, 4, 5]},
  {small: [6], big: [7]},
  {small: [], big: [8]},
  {small: [], big: [9]},
  {small: [10], big: [11]},
  {small: [12], big: [13]},
  {small: [], big: [14]},
  {small: [], big: [15]},
  {small: [16], big: [17]},
];
const wordAt = (i: number, k: number) => words(i).filter((x) => x.w !== '|')[k].t;
const hlOf = (g: number) => cfg.groups[g].highlight.split(/[,،\s]+/).filter(Boolean);
const firstLine = (g: number) => (GROUPS[g].small.length ? GROUPS[g].small[0] : GROUPS[g].big[0]);
const gStart = (g: number) => (g === 0 ? 0 : words(firstLine(g))[0].t - 0.2);
const gEnd = (g: number) => (g < GROUPS.length - 1 ? gStart(g + 1) : DURATION);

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
const Clip: React.FC<{src: string; at: number; len: number; from: number; bw?: boolean}> = ({src, at, len, from, bw}) => (
  <Sequence from={sec(at * F)} durationInFrames={sec(len * F) + 1} layout="none">
    <AbsoluteFill style={{filter: bw ? 'grayscale(1) contrast(1.15) brightness(.95)' : 'saturate(.95) contrast(1.04)'}}>
      <OffthreadVideo src={staticFile(`media/${src}.mp4`)} startFrom={sec(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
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
/** shrink a row's font so it always fits on one line (measured with the real font) */
let measureCtx: CanvasRenderingContext2D | null = null;
const fitSize = (r: Row) => {
  if (typeof document === 'undefined') return r.size;
  measureCtx = measureCtx ?? document.createElement('canvas').getContext('2d');
  if (!measureCtx) return r.size;
  measureCtx.font = `${r.size}px "${AR}"`;
  const gap = r.size * 0.24 * (r.ws.length - 1);
  const w = r.ws.reduce((n, x) => n + measureCtx!.measureText(x.w).width, 0) + gap + r.size * 0.32 + (r.bold ? r.size * cfg.boldness * 2 * r.ws.length : 0);
  const avail = W - cfg.captionRight - 40 - 8;
  return w > avail ? Math.floor(r.size * (avail / w)) : r.size;
};
const BandRow: React.FC<{t: number; r: Row; hl?: string[]; color: string; band?: string; accent: string}> = ({t, r, hl = [], color, band, accent}) => {
  const kb = t >= rowAt(r) ? 1 : 0; // the band just appears with its row (no sweep)
  const size = fitSize(r);
  return (
    <div style={{position: 'relative', maxWidth: '100%', padding: `${size * 0.02}px ${size * 0.16}px ${size * 0.1}px`}}>
      {band && <div style={{position: 'absolute', inset: 0, background: band, borderRadius: 4, transform: `scaleX(${kb})`, transformOrigin: '100% 50%'}} />}
      <div dir="rtl" style={{position: 'relative', display: 'flex', flexWrap: 'wrap', columnGap: size * 0.24, fontFamily: AR, fontSize: size, lineHeight: 1.22, color, whiteSpace: 'nowrap'}}>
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
        <BandRow key={i} t={t} r={r} hl={hl} color={light ? C.beige : C.black} band={banded ? (light ? hexA(C.beige, 0.26) : hexA(cfg.bandColor, cfg.bandOpacity)) : undefined} accent={light ? cfg.gold : cfg.gold} />
      ))}
    </div>
  );
};
/** each group (scene) eases up from below with blur, or just appears on the word — set in the control panel */
const groupRows = (g: number): Row[] => {
  const instant = cfg.groups[g].motion !== 'ناعم من تحت';
  return [
    ...GROUPS[g].small.flatMap((i) => splitRows(words(i)).map((ws) => ({ws, size: cfg.smallSize, instant}))),
    ...GROUPS[g].big.flatMap((i) => splitRows(words(i)).map((ws) => ({ws, size: cfg.bigSize, bold: true, instant}))),
  ];
};
/** every caption row start (story clock) — one soft click each */
const rowTimes = () => GROUPS.flatMap((_, g) => groupRows(g).map(rowAt));
const Captions: React.FC<{light?: boolean}> = ({light}) => {
  const t = useST();
  const g = GROUPS.findIndex((_, i) => t >= gStart(i) && t < gEnd(i));
  if (g < 0) return null;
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

/* ───────── shots inside the card (hard cuts on the voice) — only the two reactions ───────── */
// [start, length, source, sourceFrom]
const SHOTS: [number, number, string, number][] = [
  [1.45, 0.8, 'react1', 0.4], // وين تروحون؟ — the thinking reaction (muted)
  [6.5, 1.82, 'react2', 0.2], // أكيد بتقولون: «خلنا نروح مكان ثاني!» — the wide-eyed reaction (muted)
  [17.5, 1.1, 'setup', 0.3], // نزيّن ونجهّز مساحتكم — a real Meraki setup: the food table
  [18.6, 1.35, 'setup', 3.9], // بأجواء احتفالية — the full table with the arch
];
const inCard = (t: number) => SHOTS.some(([a, l]) => t >= a && t < a + l);
const inBrand = (t: number) => t >= BRAND_AT && t < BRAND_END;
/** paper: normal → cold grey-blue on «the plain shop» → warm after the pause */
const paperAt = (t: number) => interpolateColors(t, [3.5, 3.9, WARM_AT, WARM_AT + 0.5], [C.paper, cfg.cold, cfg.cold, cfg.warm]);

const Story: React.FC = () => {
  const t = useST();
  const brand = inBrand(t);
  const card = inCard(t);
  const end = t >= END_AT;
  return (
    <AbsoluteFill>
      <Paper color={paperAt(t)} />
      <Chrome />
      {card && !end && (
        <Card>
          {SHOTS.map(([a, l, s2, f], i) => (
            <Clip key={i} src={s2} at={a} len={l} from={f} bw={s2 === 'react1'} />
          ))}
        </Card>
      )}
      {!card && !brand && !end && <DrawScenes t={t} />}
      {brand && <BrandScene t={t} />}
      {end && <EndCard t={t} />}
      <Captions light={brand || end} />
    </AbsoluteFill>
  );
};

/* ───────── «ميراكي» reveal: torn green sheet, drawn waves, the seal stamps on the word ───────── */
const TORN = (() => {
  let d = `M0 ${H + 40} L0 70`;
  for (let x = 0; x <= W; x += 36) d += ` L${x} ${70 + (random('torn' + x) - 0.5) * 46}`;
  return d + ` L${W} ${H + 40} Z`;
})();
const BrandScene: React.FC<{t: number}> = ({t}) => {
  const A = BRAND_AT;
  const tq = q12(t);
  const rise = p(tq, A, 0.45, Easing.bezier(0.2, 1.2, 0.4, 1));
  const stamp = p(t, A + 0.32, 0.32, Easing.bezier(0.34, 1.7, 0.64, 1));
  const hit = t >= A + 0.32 && t < A + 0.49 ? 1 : 0;
  const push = 1 + Math.max(0, t - A) * 0.025;
  const word = p(t, A + 0.55, 0.45, ease);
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
              <Ink t={t} at={A + 0.12 + i * 0.06} dur={0.55} w={i % 2 ? 6 : 10} color={i % 3 === 1 ? C.brown : C.beige} d={d} />
            </g>
          );
        })}
      </svg>
      {/* ink burst when the seal lands */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const r1 = 250, r2 = 330 + (i % 2) * 40;
          return <Ink key={i} t={t} at={A + 0.36} dur={0.25} w={7} color={C.beige} d={`M${540 + Math.cos(a) * r1} ${1010 + Math.sin(a) * r1} L${540 + Math.cos(a) * r2} ${1010 + Math.sin(a) * r2}`} />;
        })}
      </svg>
      {/* the seal stamps down exactly on «موج» */}
      {t >= A + 0.32 && (
        <div style={{position: 'absolute', left: 540 - 200, top: 1010 - 200, width: 400, height: 400, transform: `scale(${2.2 - 1.2 * stamp}) rotate(${(1 - stamp) * -50}deg)`, opacity: Math.min(1, stamp * 3), filter: `drop-shadow(0 ${16 * stamp}px 20px rgba(0,0,0,.35))`}}>
          <Img src={staticFile('brand/mark-beige.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
        </div>
      )}
      {/* wordmark unmasks from the right under the seal */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1290, display: 'flex', justifyContent: 'center', clipPath: `inset(-10% 0 -10% ${(1 - word) * 100}%)`, transform: `translateY(${(1 - word) * 20}px)`}}>
        <Img src={staticFile('brand/text-beige.png')} style={{width: 420}} />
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
/* ───────── line icons (ink outline, flat fill) in a ~200px box around 0,0 ───────── */
const Crescent: React.FC<{t: number; at: number}> = ({t, at}) => (
  <g>
    <Ink t={t} at={at} d="M40 -90 A95 95 0 1 0 40 90 A78 78 0 1 1 40 -90 Z" fill={cfg.gold} w={9} />
    <Ink t={t} at={at + 0.15} d="M70 -20 l8 18 l20 2 l-15 13 l5 20 l-18 -11 l-18 11 l5 -20 l-15 -13 l20 -2 Z" fill={cfg.gold} w={6} />
  </g>
);
const Flag: React.FC<{t: number; at: number}> = ({t, at}) => (
  <g>
    <Ink t={t} at={at} d="M-90 -100 L-90 115" w={14} />
    <Ink t={t} at={at + 0.1} d="M-84 -94 Q0 -120 96 -94 L96 30 Q0 4 -84 30 Z" fill="#1E7A46" w={9} />
    <Ink t={t} at={at + 0.3} d="M-50 -50 q15 -14 30 0 t30 0 t30 0" w={7} color="#fff" />
    <Ink t={t} at={at + 0.35} d="M-48 -8 L52 -8 M38 -16 L52 -8 L38 0" w={7} color="#fff" />
  </g>
);
const Snowflake: React.FC<{t: number; at: number; c?: string}> = ({t, at, c = '#E3EEF5'}) => (
  <g>
    {[0, 60, 120].map((a, i) => (
      <g key={a} transform={`rotate(${a})`}>
        <Ink t={t} at={at + i * 0.06} d="M0 -95 L0 95 M0 -60 L-24 -82 M0 -60 L24 -82 M0 60 L-24 82 M0 60 L24 82" w={20} />
        <Ink t={t} at={at + i * 0.06 + 0.05} d="M0 -95 L0 95 M0 -60 L-24 -82 M0 -60 L24 -82 M0 60 L-24 82 M0 60 L24 82" w={9} color={c} />
      </g>
    ))}
  </g>
);
const Lantern: React.FC<{t: number; at: number}> = ({t, at}) => (
  <g>
    <Ink t={t} at={at} d="M0 -124 L0 -94" w={8} />
    <Ink t={t} at={at + 0.05} d="M-40 -92 L40 -92 L52 -66 L-52 -66 Z" fill={cfg.gold} w={8} />
    <Ink t={t} at={at + 0.1} d="M-52 -66 Q-74 0 -40 60 L40 60 Q74 0 52 -66 Z" fill="#FFD27A" w={8} />
    <Ink t={t} at={at + 0.25} d="M-20 -60 Q-30 0 -16 54 M20 -60 Q30 0 16 54" w={6} color={C.red} />
    <Ink t={t} at={at + 0.2} d="M-40 60 L40 60 L28 86 L-28 86 Z" fill={cfg.gold} w={8} />
  </g>
);
const Star: React.FC<{t: number; at: number; r?: number}> = ({t, at, r = 60}) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)} `;
  }
  return <Ink t={t} at={at} d={d + 'Z'} fill={cfg.gold} w={7} />;
};
const Balloon: React.FC<{t: number; at: number; c: string}> = ({t, at, c}) => (
  <g>
    <Ink t={t} at={at + 0.15} d="M0 54 Q-12 100 6 150" w={5} />
    <Ink t={t} at={at} d="M0 -56 C 50 -56 52 20 0 54 C -52 20 -50 -56 0 -56 Z" fill={c} w={7} />
  </g>
);
const Cup: React.FC<{t: number; at: number}> = ({t, at}) => (
  <g>
    <Ink t={t} at={at} d="M-100 70 Q0 100 100 70 Q0 44 -100 70 Z" fill={FILL} w={8} />
    <Ink t={t} at={at + 0.08} d="M-70 -20 L70 -20 Q66 60 0 64 Q-66 60 -70 -20 Z" fill="#fff" w={8} />
    <Ink t={t} at={at + 0.15} d="M68 0 Q110 0 100 30 Q92 50 60 44" w={8} />
    <Ink t={t} at={at + 0.2} d="M-30 -45 q-14 -20 0 -40 M10 -45 q-14 -20 0 -40" w={8} color={C.brown} />
  </g>
);
const Plate: React.FC<{t: number; at: number}> = ({t, at}) => (
  <g>
    <Ink t={t} at={at} d="M0 -80 A80 80 0 1 1 -0.1 -80 Z" fill="#fff" w={8} />
    <Ink t={t} at={at + 0.1} d="M0 -52 A52 52 0 1 1 -0.1 -52 Z" w={6} color={C.brown} />
    <Ink t={t} at={at + 0.15} d="M-110 -70 L-110 80 M-124 -70 L-124 -30 Q-110 -14 -96 -30 L-96 -70" w={8} />
    <Ink t={t} at={at + 0.2} d="M110 80 L110 -70 Q130 -40 110 0" w={8} />
  </g>
);
const Scissors: React.FC<{t: number; at: number}> = ({t, at}) => (
  <g>
    <Ink t={t} at={at} d="M-20 -10 L70 -90 M20 -10 L-70 -90" w={14} />
    <Ink t={t} at={at + 0.1} d="M-38 14 A34 34 0 1 1 -38.1 14 Z M38 14 A34 34 0 1 1 37.9 14 Z" w={12} />
  </g>
);

/* ───────── the shop, drawn in ink (cold greys or warm brand colours) ───────── */
const AWN_Y = 1040;
const scallops = (x0: number, x1: number, y: number, n: number) => {
  const w = (x1 - x0) / n;
  let d = `M${x0} ${y}`;
  for (let i = 0; i < n; i++) d += ` q ${w / 2} ${w * 0.55} ${w} 0`;
  return d + ' Z';
};
const ShopInk: React.FC<{t: number; at: number; warm: boolean}> = ({t, at, warm}) => {
  const wall = warm ? '#EBDCC0' : '#B9C1C8';
  const sA = warm ? C.red : '#7D8894';
  const sB = warm ? C.beige : '#CBD1D6';
  const win = warm ? '#FFD98A' : '#8D99A5';
  const door = warm ? C.red : '#5F6B77';
  const tq = q12(t);
  const n = 8;
  const sw = 840 / n;
  return (
    <Boil t={t} seed={warm ? 'shopW' : 'shopC'}>
      <Ink t={t} at={at} d="M60 1700 L1020 1700" w={10} />
      <Ink t={t} at={at} dur={0.4} d="M150 1700 L150 820 L930 820 L930 1700" fill={wall} w={9} />
      {tq >= at + 0.15 && (
        <g>
          {Array.from({length: n}, (_, i) => (
            <rect key={i} x={120 + i * sw} y={AWN_Y} width={sw} height={110} fill={i % 2 ? sB : sA} />
          ))}
          <path d={scallops(120, 960, AWN_Y + 110, n)} fill={sA} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={120} y={AWN_Y} width={840} height={110} fill="none" stroke={INK} strokeWidth={8} />
        </g>
      )}
      <Ink t={t} at={at + 0.1} d="M330 890 L750 890 L750 1000 L330 1000 Z" fill={warm ? C.red : '#6B7682'} w={8} />
      {!warm && tq >= at + 0.3 && (
        <text x={540} y={968} fontFamily={AR} fontSize={66} fill="#D3D9DE" textAnchor="middle">
          محل
        </text>
      )}
      <Ink t={t} at={at + 0.25} d="M200 1230 L530 1230 L530 1560 L200 1560 Z" fill={win} w={10} />
      <Ink t={t} at={at + 0.35} d="M365 1230 L365 1560 M200 1395 L530 1395" w={7} />
      <Ink t={t} at={at + 0.3} d="M610 1700 L610 1220 L870 1220 L870 1700" fill={door} w={10} />
      <Ink t={t} at={at + 0.4} d="M640 1260 L840 1260 L840 1450 L640 1450 Z" fill={win} w={7} />
      {tq >= at + 0.45 && <circle cx={835} cy={1490} r={13} fill={warm ? cfg.gold : '#CBD1D6'} stroke={INK} strokeWidth={4} />}
    </Boil>
  );
};
const Bulbs: React.FC<{t: number; at: number}> = ({t, at}) => {
  const tq = q12(t);
  if (tq < at) return null;
  return (
    <g>
      <Ink t={t} at={at} dur={0.3} d={`M120 ${AWN_Y + 150} Q540 ${AWN_Y + 270} 960 ${AWN_Y + 150}`} w={5} />
      {Array.from({length: 13}, (_, i) => {
        const u = i / 12;
        const x = 120 + u * 840;
        const y = AWN_Y + 150 + 240 * u * (1 - u) * 0.5 * 2 * 0.5 * 2;
        if (tq < at + 0.15 + i * 0.02) return null;
        const on = Math.floor(tq * 4 + i) % 3 !== 0;
        return (
          <g key={i}>
            {on && <circle cx={x} cy={y + 16} r={28} fill="#FFD98A" opacity={0.4} />}
            <circle cx={x} cy={y + 16} r={12} fill={on ? '#FFE3A1' : cfg.gold} stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};
const Bunting: React.FC<{t: number; at: number; colors: string[]; y?: number}> = ({t, at, colors, y = 830}) => {
  const tq = q12(t);
  if (tq < at) return null;
  return (
    <g>
      <Ink t={t} at={at} dur={0.3} d={`M150 ${y} Q540 ${y + 90} 930 ${y}`} w={5} />
      {Array.from({length: 11}, (_, i) => {
        const u = (i + 0.5) / 11;
        const x = 150 + u * 780;
        const yy = y + 90 * 2 * u * (1 - u);
        if (tq < at + 0.1 + i * 0.025) return null;
        return <path key={i} d={`M${x - 30} ${yy} L${x + 30} ${yy} L${x} ${yy + 64} Z`} fill={colors[i % colors.length]} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
      })}
    </g>
  );
};
/** a stop-motion «stamp» pop for a whole group */
const Pop: React.FC<{t: number; at: number; x: number; y: number; s?: number; r?: number; children: React.ReactNode}> = ({t, at, x, y, s = 1, r = 0, children}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const k = tq < at + 1 / 12 ? 1.15 : 1;
  const jit = (random('pop' + x + y + Math.floor(tq * 12)) - 0.5) * 2;
  return <g transform={`translate(${x} ${y}) rotate(${r + jit}) scale(${s * k})`}>{children}</g>;
};
const Sparkles: React.FC<{t: number; at: number; n?: number}> = ({t, at, n = 10}) => {
  const tq = q12(t);
  if (tq < at) return null;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        if (Math.floor(tq * 6 + i) % 3 === 0) return null;
        const x = 120 + random('spx' + i) * 840, y = 760 + random('spy' + i) * 900;
        return <path key={i} transform={`translate(${x} ${y}) scale(${0.6 + random('sps' + i) * 0.6})`} d="M0 -34 Q5 -5 34 0 Q5 5 0 34 Q-5 5 -34 0 Q-5 -5 0 -34 Z" fill={cfg.gold} stroke={INK} strokeWidth={4} />;
      })}
    </g>
  );
};

const seasonAt = () => [0, 1, 2, 3].map((k) => wordAt(13, k) - 0.05);
const WARM_DONE = () => WIN(14)[0] - 0.1;

const DrawScenes: React.FC<{t: number}> = ({t}) => {
  const s = seasonAt();
  const tq = q12(t);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <g transform="translate(540 1260) scale(1.2) translate(-540 -1260)">
        {t < 1.45 && (
          // في اليوم الوطني أو الأعياد — the four seasons are already stamped on frame 0
          <g>
            <Disc t={t} at={-0.4} color={C.red} cx={355} cy={1060} r={165} />
            <Disc t={t} at={-0.32} color={C.brown} cx={725} cy={1060} r={165} />
            <Disc t={t} at={-0.24} color={cfg.gold} cx={355} cy={1430} r={165} />
            <Disc t={t} at={-0.16} color={C.red} cx={725} cy={1430} r={165} />
            <g transform="translate(355 1060) scale(0.95)"><Crescent t={t} at={-1.1} /></g>
            <g transform="translate(725 1060) scale(0.9)"><Flag t={t} at={-1.1} /></g>
            <g transform="translate(355 1430) scale(0.95)"><Snowflake t={t} at={-1.1} /></g>
            <g transform="translate(725 1440) scale(1)"><Lantern t={t} at={-1.1} /></g>
            <Sparkles t={t} at={0.2} n={8} />
          </g>
        )}
        {t >= 2.25 && t < 3.72 && (
          // قهوة؟ مطعم؟ صالون؟ — three paper tags stamp on the words
          <g>
            {[
              {x: 820, at: wordAt(3, 0) - 0.05, label: 'قهوة', el: (a: number) => <Cup t={t} at={a} />, r: 4},
              {x: 540, at: wordAt(4, 0) - 0.05, label: 'مطعم', el: (a: number) => <Plate t={t} at={a} />, r: -3},
              {x: 260, at: wordAt(5, 0) - 0.05, label: 'صالون', el: (a: number) => <Scissors t={t} at={a} />, r: 5},
            ].map((c, i) => (
              <Pop key={i} t={t} at={c.at} x={c.x} y={1260} r={c.r}>
                <rect x={-130} y={-190} width={260} height={360} rx={26} fill={i === 1 ? C.beige : '#F4EEE3'} stroke={INK} strokeWidth={8} />
                <g transform="translate(0 -40) scale(0.85)">{c.el(c.at - 0.5)}</g>
                <text x={0} y={130} fontFamily={AR} fontSize={64} fill={INK} textAnchor="middle">{c.label}</text>
              </Pop>
            ))}
          </g>
        )}
        {t >= 3.72 && t < 6.5 && (
          // طيب لما توصلون… وما لقيتوا المحل محتفل معاكم؟ — a plain grey shop, a grey cloud, a flat face
          <g>
            <ShopInk t={t} at={3.75} warm={false} />
            <g transform={`translate(${290 + Math.sin(tq * 0.8) * 26} 690)`}>
              <Ink t={t} at={4.3} d="M-120 40 Q-130 -20 -70 -30 Q-50 -90 10 -70 Q60 -100 90 -40 Q140 -30 130 40 Z" fill="#AEB7BF" w={7} />
              {tq >= 4.5 && [-70, -10, 50].map((x, i) => <path key={i} d={`M${x} ${70 + ((tq * 300 + i * 40) % 90)} l-6 18`} stroke="#6B7682" strokeWidth={6} strokeLinecap="round" />)}
            </g>
            <Pop t={t} at={wordAt(7, 3) - 0.05} x={820} y={700}>
              <path d="M-20 100 L-50 160 L20 104 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <circle r={115} fill="#fff" stroke={INK} strokeWidth={8} />
              <circle r={82} fill="#F0CF78" stroke={INK} strokeWidth={6} />
              <circle cx={-28} cy={-16} r={10} fill={INK} />
              <circle cx={28} cy={-16} r={10} fill={INK} />
              <path d="M-34 32 L34 32" stroke={INK} strokeWidth={9} strokeLinecap="round" />
            </Pop>
          </g>
        )}
        {t >= WARM_AT && t < BRAND_AT && (
          // ولا يهمكم يا أصحاب المحلات! — the same shop, now warm; the lights come on
          <g>
            <ShopInk t={t} at={WARM_AT} warm />
            <Bulbs t={t} at={WIN(9)[0] + 0.1} />
            <Sparkles t={t} at={WIN(9)[0] + 0.5} />
          </g>
        )}
        {t >= BRAND_END && t < s[0] && (
          // نقدم لكم السيزونال ثيمينق… يعني الزينة الموسمية — a season wheel turning in 90° steps
          (() => {
            const step = Math.max(0, Math.floor((tq - BRAND_END - 0.6) / 0.55));
            const rot = -step * 90;
            const A = BRAND_END;
            return (
              <g>
                <Disc t={t} at={A} color={C.red} cx={540} cy={1250} r={420} />
                <g transform={`translate(540 1250) rotate(${rot})`}>
                  <Ink t={t} at={A + 0.15} d="M0 -400 L0 400 M-400 0 L400 0" w={8} color={C.beige} />
                  <g transform="translate(-200 -200) scale(0.8)"><Crescent t={t} at={A - 0.4} /></g>
                  <g transform="translate(200 -200) scale(0.75)"><Flag t={t} at={A - 0.35} /></g>
                  <g transform="translate(-200 200) scale(0.8)"><Snowflake t={t} at={A - 0.3} /></g>
                  <g transform="translate(200 210) scale(0.8)"><Lantern t={t} at={A - 0.25} /></g>
                </g>
                {tq >= A + 0.3 && <circle cx={540} cy={1250} r={110} fill={C.beige} stroke={INK} strokeWidth={8} />}
                {tq >= A + 0.35 && <image href={staticFile('brand/mark-red.png')} x={540 - 62} y={1250 - 86} width={124} height={172} />}
                <Label t={t} at={WIN(12)[0] + 0.6} x={540} y={1790} text="الزينة الموسمية" />
              </g>
            );
          })()
        )}
        {t >= s[0] && t < WARM_DONE() && (
          // شتوية، رمضان، عيد، يوم وطني — one big disc per season, swapped on each word
          (() => {
            const i = s.findIndex((x, k) => t >= x && (k === 3 || t < s[k + 1]));
            const a = s[i];
            const discs = [C.brown, C.red, cfg.gold, C.red];
            const label = ['شتوية', 'رمضان', 'عيد', 'يوم وطني'][i];
            return (
              <g key={i}>
                <Disc t={t} at={a} color={discs[i]} cx={540} cy={1240} r={400} />
                {i === 0 && (
                  <g>
                    <g transform="translate(540 1200) scale(1.6)"><Snowflake t={t} at={a - 0.5} /></g>
                    {tq >= a + 0.2 && [0, 1, 2, 3, 4, 5].map((k) => <g key={k} transform={`translate(${300 + k * 95} ${920 + ((tq - a) * 220 + k * 90) % 560}) scale(0.18)`}><Snowflake t={t} at={-1} c="#fff" /></g>)}
                  </g>
                )}
                {i === 1 && (
                  <g>
                    <g transform="translate(420 1120) scale(1.25)"><Crescent t={t} at={a - 0.6} /></g>
                    <Ink t={t} at={a - 0.5} d="M700 840 L700 1080" w={6} color={C.beige} />
                    <g transform="translate(700 1200) scale(1.1)"><Lantern t={t} at={a - 0.5} /></g>
                  </g>
                )}
                {i === 2 && (
                  <g>
                    <g transform="translate(400 1130) rotate(-10)"><Balloon t={t} at={a - 0.6} c={C.beige} /></g>
                    <g transform="translate(540 1060)"><Balloon t={t} at={a - 0.6} c={C.brown} /></g>
                    <g transform="translate(680 1130) rotate(10)"><Balloon t={t} at={a - 0.6} c="#E9A0A0" /></g>
                    <g transform="translate(540 1390)"><Star t={t} at={a - 0.5} r={80} /></g>
                  </g>
                )}
                {i === 3 && <g transform="translate(550 1200) scale(1.4)"><Flag t={t} at={a - 0.6} /></g>}
                {tq >= a + 0.1 && (
                  <text x={540} y={1580} fontFamily={AR} fontSize={84} fill={i === 2 ? INK : C.beige} textAnchor="middle">
                    {label}
                  </text>
                )}
              </g>
            );
          })()
        )}
        {t >= WARM_DONE() && (
          // تلقونا جاهزين! نزيّن ونجهّز مساحتكم بأجواء احتفالية — the shop, fully dressed
          (() => {
            const A = WARM_DONE();
            return (
              <g>
                <ShopInk t={t} at={A - 1} warm />
                {tq >= A && <image href={staticFile('brand/wordmark-beige.png')} x={540 - 190} y={945 - 55} width={380} height={110} />}
                <Bunting t={t} at={A + 0.05} y={760} colors={['#1E7A46', C.beige, cfg.gold, C.brown]} />
                <Bulbs t={t} at={A + 0.1} />
                {[{x: 230, l: 70}, {x: 540, l: 130}, {x: 850, l: 70}].map((ln, k) => (
                  <g key={k} transform={`translate(${ln.x} ${AWN_Y + 110}) rotate(${Math.sin(tq * 2.4 + k) * 5})`}>
                    <Ink t={t} at={A + 0.2 + k * 0.05} d={`M0 0 L0 ${ln.l}`} w={5} />
                    <g transform={`translate(0 ${ln.l + 65}) scale(0.55)`}><Lantern t={t} at={A + 0.25 + k * 0.05} /></g>
                  </g>
                ))}
                <g transform="translate(560 1270) scale(0.75)"><Balloon t={t} at={A + 0.4} c={C.brown} /></g>
                <g transform="translate(910 1250) scale(0.75)"><Balloon t={t} at={A + 0.45} c={cfg.gold} /></g>
                <g transform="translate(140 700) scale(0.6)"><Crescent t={t} at={A + 0.5} /></g>
                <g transform="translate(940 700) scale(0.5)"><Star t={t} at={A + 0.55} /></g>
                <Sparkles t={t} at={A + 0.3} n={12} />
              </g>
            );
          })()
        )}
      </g>
    </svg>
  );
};

/* ───────── end card: crest, wordmark, username + WhatsApp ───────── */
const EndCard: React.FC<{t: number}> = ({t}) => {
  const A = END_AT;
  const k = p(t, A + 0.15, 0.6, Easing.bezier(0.34, 1.4, 0.64, 1));
  const w = p(t, A + 0.5, 0.5);
  const tq = q12(t);
  const chip = (at: number, icon: React.ReactNode, text: string, y: number) =>
    tq >= at && (
      <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${tq < at + 1 / 12 ? 1.1 : 1}) rotate(${(random('ch' + y + Math.floor(tq * 12)) - 0.5) * 1.2}deg)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, background: C.beige, borderRadius: 26, padding: '14px 40px 14px 22px', border: `4px solid ${C.brown}`, boxShadow: '0 10px 18px rgba(0,0,0,.25)'}}>
          {icon}
          <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: 54, color: C.red, direction: 'ltr'}}>{text}</div>
        </div>
      </div>
    );
  return (
    <AbsoluteFill>
      <Paper color={C.red} />
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.16}}>
        {Array.from({length: 9}, (_, i) => (
          <path key={i} d={`M -40 ${300 + i * 170} q 60 -40 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0`} fill="none" stroke={C.beige} strokeWidth={8} transform={`translate(${((tq * 40) % 240) - 120} 0)`} />
        ))}
      </svg>
      <div style={{position: 'absolute', left: 540 - 150, top: 480, width: 300, height: 414, opacity: Math.min(1, k * 2), transform: `scale(${1.6 - 0.6 * k}) rotate(${(1 - k) * -60 + (t - A) * 3}deg)`}}>
        <Img src={staticFile('brand/mark-beige.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 930, display: 'flex', justifyContent: 'center', clipPath: `inset(-10% 0 -10% ${(1 - w) * 100}%)`}}>
        <Img src={staticFile('brand/text-beige.png')} style={{width: 480}} />
      </div>
      <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 1190, textAlign: 'center', fontFamily: AR, fontSize: 62, color: C.beige, visibility: t >= A + 0.8 ? 'visible' : 'hidden'}}>
        {cfg.tagline}
      </div>
      {chip(A + 0.95, <svg width={60} height={60} viewBox="0 0 64 64"><rect x={4} y={4} width={56} height={56} rx={16} fill={C.red} /><circle cx={32} cy={32} r={12} fill="none" stroke={C.beige} strokeWidth={6} /><circle cx={46} cy={18} r={4} fill={C.beige} /></svg>, cfg.user, 1310)}
      {chip(A + 1.15, <svg width={60} height={60} viewBox="0 0 64 64"><circle cx={32} cy={32} r={30} fill="#25A35A" /><path d="M22 18 Q18 20 19 27 Q22 38 32 45 Q40 50 45 46 L47 42 L40 37 L36 40 Q30 37 26 30 L29 26 L25 18 Z" fill="#fff" /></svg>, cfg.phone, 1440)}
      <Chrome light />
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
      <StoryFrom offset={SHIFT} />
      <Wipe at={(WARM_AT + 0.25) * F} color={C.brown} />
      <Wipe at={END_AT * F} color={C.red} />

      <Audio src={staticFile('media/vo.wav')} volume={cfg.voVolume} />
      {/* a very soft click on every caption row */}
      {cfg.clickOn &&
        rowTimes()
          .map((x) => x * F)
          .filter((x) => x >= 0 && x < DURATION - 0.3)
          .map((x, i) => (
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

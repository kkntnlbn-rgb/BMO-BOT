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
/** story clock = real clock (the voice keeps its natural pace; only the long pauses are tightened) */
export const F = 1;
export const DURATION = Math.round((47.7 * F + 3.5) * 10) / 10;
const sec = (s: number) => Math.round(s * FPS);
const useT = () => useCurrentFrame() / useVideoConfig().fps;
/** story clock (scene timings below are written on it) */
const useST = () => useT() / F;
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
/** paper / stop-motion feel: quantise motion time to 12fps */
const q12 = (t: number) => Math.floor(t * cfg.stopMotionFps) / cfg.stopMotionFps;

const VO_AT = 0; // the voice starts on frame 0 — straight in (pauses tightened, natural tempo, every word kept)
const SHIFT = 0;
const BRAND_AT = 44.55; // «اختار موج» — torn sheet + seal lands on «موج»
const BRAND_END = 45.6;
const END_AT = 47.7;
const END_REAL = END_AT * F;
const FINAL_AT = END_REAL + 2.1;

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
  {small: [2], big: [3]},
  {small: [], big: [4]},
  {small: [5], big: [6]},
  {small: [7], big: [8]},
  {small: [9], big: [10]},
  {small: [11], big: [12]},
  {small: [], big: [13]},
  {small: [14], big: [15]},
  {small: [16], big: [17, 18]},
  {small: [19], big: [20]},
  {small: [21], big: [22, 23]},
];
const hlOf = (g: number) => cfg.groups[g].highlight.split(/[,،\s]+/).filter(Boolean);
const firstLine = (g: number) => (GROUPS[g].small.length ? GROUPS[g].small[0] : GROUPS[g].big[0]);
const gStart = (g: number) => (g === 0 ? 0 : words(firstLine(g))[0].t - 0.2);
const gEnd = (g: number) => (g < GROUPS.length - 1 ? gStart(g + 1) : END_AT);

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
  const kb = p(t, rowAt(r), 0.38, Easing.bezier(0.22, 1, 0.36, 1));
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
        <BandRow key={i} t={t} r={r} hl={hl} color={light ? C.beige : C.black} band={banded ? (light ? hexA(C.beige, 0.26) : hexA(cfg.bandColor, cfg.bandOpacity)) : undefined} accent={light ? C.beige : C.red} />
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

/* ───────── shots inside the card (hard cuts on the voice) ───────── */
// [start, length, source, sourceFrom]
const SHOTS: [number, number, string, number][] = [
  [8.6, 1.6, 'react2', 0.2], // قيمة الذهب — the wide-eyed reaction (muted)
  [27.8, 1.6, 'react1', 0.4], // وهنا السر — the thinking reaction (muted)
  [45.6, 1.0, 'box', 6.2], // right after «اختار موج» — the pair
  [46.6, 1.1, 'box', 19.6], // وأنت متطمن — both bottles in hand
];
/** brand photos inside the card, each with a slow push-in: [start, length, file, zoom origin] */
const PHOTOS: [number, number, string, string][] = [
  [10.2, 0.9, 'ambergris.jpg', '45% 55%'], // العنبر — raw ambergris on the shore
  [11.1, 1.5, 'ambergris-close.jpg', '50% 50%'], // العنبر الحقيقي — close on the stone
];
const Photo: React.FC<{t: number; at: number; len: number; src: string; origin: string}> = ({t, at, len, src, origin}) => {
  if (t < at || t >= at + len) return null;
  const k = (t - at) / len;
  return (
    <AbsoluteFill>
      <Img src={staticFile(`photos/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 + k * 0.08})`, transformOrigin: origin}} />
    </AbsoluteFill>
  );
};
const OPEN_END = 3.95;
const inDraw = (t: number) =>
  (t >= OPEN_END && t < 8.6) || (t >= 12.6 && t < 27.8) || (t >= 29.4 && t < BRAND_AT);
const inBrand = (t: number) => t >= BRAND_AT && t < BRAND_END;

/** opening: frame 0 is a macro on the amber stones in the Veldor photo; it pulls back and settles into the Siyaq card */
const Opening: React.FC<{t: number}> = ({t}) => {
  const k = p(t, 0.25, 0.85, Easing.bezier(0.7, 0, 0.2, 1));
  const z = interpolate(t, [0, OPEN_END], [3.1, 1.06], {extrapolateRight: 'clamp', easing: Easing.bezier(0.3, 0, 0.2, 1)});
  const zk = (z - 1.06) / (3.1 - 1.06);
  const L = interpolate(k, [0, 1], [0, CARD.x]);
  const T = interpolate(k, [0, 1], [0, CARD.y]);
  const Wd = interpolate(k, [0, 1], [W, CARD.w]);
  const Ht = interpolate(k, [0, 1], [H, CARD.h]);
  // a warm ink ring pulses around the amber on the first beat
  const ring = p(t, 0.05, 0.7, ease);
  return (
    <div style={{position: 'absolute', left: L, top: T, width: Wd, height: Ht, borderRadius: 34 * k, overflow: 'hidden', background: C.black, boxShadow: `0 24px 50px rgba(34,13,12,${0.22 * k})`}}>
      <Img src={staticFile('photos/veldor-notes.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${-20 * zk}%, ${-24 * zk}%) scale(${z})`, transformOrigin: '70% 74%'}} />
      {ring < 1 && (
        <div style={{position: 'absolute', left: '50%', top: '50%', width: 300 + ring * 700, height: 300 + ring * 700, marginLeft: -(150 + ring * 350), marginTop: -(150 + ring * 350), borderRadius: '50%', border: `6px solid ${C.beige}`, opacity: 1 - ring}} />
      )}
      <Mesh />
    </div>
  );
};

const Story: React.FC = () => {
  const t = useST();
  const draw = inDraw(t);
  const brand = inBrand(t);
  const open = t < OPEN_END;
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      {open && <Opening t={t} />}
      {!open && !draw && !brand && t < END_AT && (
        <Card>
          {SHOTS.map(([a, l, s2, f], i) => (
            <Clip key={i} src={s2} at={a} len={l} from={f} />
          ))}
          {PHOTOS.map(([a, l, src, o], i) => (
            <Photo key={'p' + i} t={t} at={a} len={l} src={src} origin={o} />
          ))}
        </Card>
      )}
      {draw && <DrawScenes t={t} />}
      {brand && <BrandScene t={t} />}
      {(!open || t > 0.5) && <Captions light={brand} />}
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
const AMBER = '#C9812A';
const GOLD = '#E2B64A';
const SKIN = '#E3C3A6';
/** a raw amber lump with facets */
const Amber: React.FC<{t: number; at: number; s?: number}> = ({t, at, s = 1}) => (
  <g transform={`scale(${s})`}>
    <Ink t={t} at={at} d="M-95 25 L-75 -50 L-15 -85 L60 -62 L100 0 L72 62 L-22 78 Z" fill={AMBER} w={8} />
    <Ink t={t} at={at + 0.15} d="M-75 -50 L-20 -5 L60 -62 M-20 -5 L-22 78 M-20 -5 L100 0" w={5} color="#7A4512" />
    {q12(t) >= at + 0.3 && <path d="M-50 -40 L-20 -60 L-30 -30 Z" fill="#F6D9A0" />}
  </g>
);
/** a fingerprint: open loops drawn one after another */
const FP = Array.from({length: 9}, (_, i) => {
  const rx = 34 + i * 30, ry = 46 + i * 36;
  const a0 = Math.PI * (0.62 - i * 0.012), a1 = Math.PI * (2.38 + (i % 3) * 0.03);
  let d = '';
  for (let k = 0; k <= 48; k++) {
    const a = a0 + ((a1 - a0) * k) / 48;
    const w = 1 + Math.sin(a * 3 + i) * 0.03;
    d += `${k ? 'L' : 'M'}${(Math.cos(a) * rx * w).toFixed(1)} ${(Math.sin(a) * ry * w).toFixed(1)} `;
  }
  return d;
});
/** a footprint (sole + toes) */
const Foot: React.FC<{x: number; y: number; r: number; flip?: boolean}> = ({x, y, r, flip}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -1.5 : 1.5} 1.5)`}>
    <path d="M0 -70 Q38 -70 36 -10 Q34 40 18 70 Q0 92 -16 70 Q-30 40 -32 -10 Q-34 -70 0 -70 Z" fill={INK} />
    {[[-26, -92, 13], [-2, -104, 11], [18, -100, 10], [34, -88, 9], [44, -70, 8]].map(([cx, cy, rr], i) => (
      <circle key={i} cx={cx} cy={cy} r={rr} fill={INK} />
    ))}
  </g>
);
const DrawScenes: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <g transform="translate(540 1260) scale(1.2) translate(-540 -1260)">
    {t < 6.5 && (
      // يطلعونه من قاع البحر — a sperm whale glides across the sea sheet and drops the amber lump;
      // it settles on the sea floor, then rises up and out with bubbles
      (() => {
        const tq = q12(t);
        const up = p(tq, 3.95, 0.3, Easing.bezier(0.2, 1.2, 0.4, 1));
        const wx = 1300 - ((tq - 3.95) / 2.4) * 1750;
        const wy = 1230 + Math.sin(tq * 3.2) * 16;
        const flap = Math.sin(tq * 7) * 12;
        const DROP = 4.7, LX = 760;
        const fall = p(tq, DROP, 0.5, Easing.bezier(0.5, 0, 0.8, 0.7));
        const rise = p(tq, 5.4, 1.0, Easing.bezier(0.3, 0, 0.3, 1));
        const ay = 1330 + fall * 230 - rise * 500;
        return (
          <g>
            <g transform={`translate(0 ${(1 - up) * 900})`}>
              <path d="M40 960 L180 945 L320 968 L470 940 L620 962 L760 944 L900 966 L1040 950 L1050 1700 L30 1710 Z" fill={C.brown} />
              {[0, 1].map((i) => (
                <path key={i} d={`M60 ${1010 + i * 60} q 60 -34 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0`} fill="none" stroke={C.beige} strokeWidth={7} strokeLinecap="round" opacity={0.75} transform={`translate(${Math.sin(tq * 3 + i) * 16} 0)`} />
              ))}
              {/* sea floor + weed */}
              <path d="M40 1610 Q240 1560 420 1600 T800 1590 T1050 1600 L1050 1700 L30 1710 Z" fill="#5E3029" />
              <Ink t={t} at={4.1} d="M170 1590 q -30 -60 0 -110 t 0 -100 M230 1590 q 26 -50 0 -90" w={8} color={C.beige} />
              <Ink t={t} at={4.2} d="M880 1590 q 30 -60 0 -110 t 0 -90 M830 1595 q -24 -40 0 -80" w={8} color={C.beige} />
            </g>
            {/* the sperm whale: blunt square head, long body, fluke — swimming right to left */}
            <svg x={40} y={940} width={1010} height={770} viewBox="40 940 1010 770" overflow="hidden">
              {tq >= 4.1 && (
                <g transform={`translate(${wx} ${wy}) scale(0.95)`}>
                  <g transform={`rotate(${flap} 330 -10)`}>
                    <path d="M325 -18 Q370 -40 400 -95 Q405 -40 440 -8 Q405 18 400 75 Q372 22 325 6 Z" fill="#4A5A63" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                  </g>
                  <path d="M-330 -55 Q-332 -128 -250 -132 L40 -118 Q200 -100 300 -40 L338 -12 L300 14 Q160 78 -40 86 L-262 86 Q-332 82 -330 20 Z" fill="#4A5A63" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
                  <path d="M-322 52 Q-230 70 -120 58" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
                  <path d="M-250 -132 Q-120 -150 30 -120" fill="none" stroke="#7D8E97" strokeWidth={10} strokeLinecap="round" />
                  <circle cx={-205} cy={-12} r={11} fill={INK} />
                  <path d="M-60 70 Q-20 130 40 120 Q10 96 -10 72" fill="#4A5A63" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                </g>
              )}
            </svg>
            {/* the amber lump: dropped by the whale, rests on the floor, then rises */}
            {tq >= DROP && (
              <g transform={`translate(${LX} ${ay}) rotate(${fall * 30 + Math.sin(tq * 4) * 4 * rise})`}>
                {tq >= 5.3 && <circle r={110 + Math.sin(tq * 8) * 8} fill={AMBER} opacity={0.3} />}
                <Amber t={t} at={DROP - 0.6} s={1.05} />
              </g>
            )}
            {[{x: -70, a: 5.5}, {x: 60, a: 5.7}, {x: -20, a: 5.9}, {x: 40, a: 6.1}].map((b, i) => {
              if (tq < b.a) return null;
              const y = ay + 60 - (tq - b.a) * 520;
              return <circle key={i} cx={LX + b.x + Math.sin(tq * 6 + i) * 10} cy={y} r={14 + (i % 2) * 8} fill="none" stroke={C.beige} strokeWidth={6} />;
            })}
            <Label t={t} at={4.3} x={540} y={1800} text="حوت العنبر" />
          </g>
        );
      })()
    )}
    {t >= 6.5 && t < 8.6 && (
      // وقيمته تتجاوز أحياناً قيمة الذهب — gold ingot vs amber; the amber's plinth rises higher
      (() => {
        const tq = q12(t);
        const grow = p(tq, 7.35, 0.6, Easing.bezier(0.3, 1.5, 0.5, 1));
        const hA = 170 + grow * 240;
        return (
          <g>
            <Disc t={t} at={6.5} color={C.red} cx={540} cy={1260} r={400} />
            {/* gold side (left) */}
            <rect x={250} y={1450} width={220} height={170} fill={FILL} stroke={INK} strokeWidth={8} opacity={tq >= 6.6 ? 1 : 0} />
            <g transform="translate(360 1410)">
              <Ink t={t} at={6.65} d="M-110 40 L-75 -30 L75 -30 L110 40 Z" fill={GOLD} w={8} />
              <Ink t={t} at={6.8} d="M-75 -30 L-55 -55 L55 -55 L75 -30" fill="#F1D27A" w={7} />
            </g>
            {tq >= 6.9 && <text x={360} y={1575} fontFamily={AR} fontSize={64} fill={INK} textAnchor="middle">ذهب</text>}
            {/* amber side (right) */}
            {tq >= 6.95 && <rect x={610} y={1620 - hA} width={220} height={hA} fill={FILL} stroke={INK} strokeWidth={8} />}
            <g transform={`translate(720 ${1620 - hA - 70})`}>
              <Amber t={t} at={7.0} s={0.95} />
            </g>
            {tq >= 7.1 && <text x={720} y={1590} fontFamily={AR} fontSize={64} fill={INK} textAnchor="middle">عنبر</text>}
            <Ink t={t} at={7.9} dur={0.3} d="M875 1400 L875 1080 M825 1140 L875 1080 L925 1140" w={14} color={C.beige} />
          </g>
        );
      })()
    )}
    {t >= 12.6 && t < 14.0 && (
      // مو بس ريحة فخمة — the amber lump breathes out scent; a «+» promises more
      <g>
        <Disc t={t} at={12.6} color={C.red} cx={540} cy={1260} r={400} />
        <g transform="translate(540 1420)">
          <Amber t={t} at={12.65} s={1.5} />
        </g>
        <Scent t={t} at={12.8} x={540} y={1280} color={C.beige} n={3} />
        <Ink t={t} at={13.4} dur={0.2} w={16} color={C.beige} d="M820 960 L820 1080 M760 1020 L880 1020" />
      </g>
    )}
    {t >= 14.0 && t < 18.85 && (
      // له قدرة غريبة إنه يندمج مع جلد الإنسان — the drop melts into the arm, then a lens shows how:
      // body heat rises, the amber sinks through the skin layers and the scent radiates back out
      (() => {
        const tq = q12(t);
        const fall = p(tq, 15.5, 0.35, Easing.bezier(0.5, 0, 0.9, 0.6));
        const melt = p(tq, 15.85, 0.6, ease);
        const dy = 1020 + Math.sin(tq * 3) * 18 * (1 - fall) + fall * 300;
        const lens = p(tq, 16.45, 0.3, Easing.bezier(0.34, 1.5, 0.64, 1));
        const LX = 540, LY = 1000, LR = 220;
        const parts = [[430, 905], [480, 965], [530, 1045], [585, 930], [635, 1000], [505, 1110], [605, 1080]];
        return (
          <g>
            <defs>
              <clipPath id="skinLens"><circle cx={LX} cy={LY} r={LR} /></clipPath>
            </defs>
            {/* forearm across the sheet */}
            <Ink t={t} at={14.05} dur={0.5} d="M-120 1330 Q540 1290 1200 1350 L1200 1560 Q540 1500 -120 1540 Z" fill={SKIN} w={9} />
            <Ink t={t} at={14.4} d="M300 1440 Q420 1420 520 1450 M640 1430 Q740 1415 830 1445" w={4} color="#A77D62" />
            {/* warm patch where it soaked in */}
            {melt > 0 && <ellipse cx={540} cy={1325} rx={60 + melt * 120} ry={14 + melt * 30} fill={AMBER} opacity={0.45 * Math.min(1, melt * 2)} />}
            {[0, 1, 2].map((i) => {
              const k = p(tq, 15.85 + i * 0.2, 0.55, ease);
              if (k <= 0 || k >= 1) return null;
              return <ellipse key={i} cx={540} cy={1325} rx={40 + k * 300} ry={10 + k * 70} fill="none" stroke={AMBER} strokeWidth={8} opacity={1 - k} />;
            })}
            {/* the drop */}
            {tq >= 14.2 && melt < 1 && (
              <g transform={`translate(540 ${dy - 40 * (1 - melt)}) scale(${1.5 * (1 - melt)}, ${1.5 * Math.max(0, 1 - melt * 1.2)})`}>
                <path d="M0 -90 Q50 -15 50 25 A50 50 0 1 1 -50 25 Q-50 -15 0 -90 Z" fill={AMBER} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-22 10 Q-26 -10 -12 -28" stroke="#F6D9A0" strokeWidth={8} fill="none" strokeLinecap="round" />
              </g>
            )}
            {/* sparkles: the strange power */}
            {tq >= 14.5 && tq < 15.6 &&
              [{x: 400, y: 930, s: 1}, {x: 690, y: 980, s: 0.8}, {x: 430, y: 1150, s: 0.7}, {x: 660, y: 1170, s: 1.1}].map((sp, i) => {
                const on = Math.floor(tq * 6 + i) % 3 !== 0;
                return on ? <path key={i} transform={`translate(${sp.x} ${sp.y}) scale(${sp.s})`} d="M0 -40 Q6 -6 40 0 Q6 6 0 40 Q-6 6 -40 0 Q-6 -6 0 -40 Z" fill={GOLD} stroke={INK} strokeWidth={4} /> : null;
              })}
            {/* the lens: a close-up of the skin where the drop went in */}
            {lens > 0 && (
              <g>
                <path d={`M${540 - 46} 1318 L${LX - LR * 0.55} ${LY + LR * 0.83} M${540 + 46} 1318 L${LX + LR * 0.55} ${LY + LR * 0.83}`} stroke={INK} strokeWidth={6} strokeDasharray="14 12" opacity={Math.min(1, lens)} />
                <circle cx={540} cy={1325} r={50} fill="none" stroke={INK} strokeWidth={7} />
                <g transform={`translate(${LX} ${LY}) scale(${lens}) translate(${-LX} ${-LY})`}>
                  <g clipPath="url(#skinLens)">
                    <rect x={LX - LR} y={LY - LR} width={LR * 2} height={LR * 2} fill="#F4EEE6" />
                    <path d={`M${LX - LR} 840 Q${LX - 110} 822 ${LX} 840 T${LX + LR} 840 L${LX + LR} 900 L${LX - LR} 900 Z`} fill={SKIN} />
                    <rect x={LX - LR} y={898} width={LR * 2} height={110} fill="#E8B49A" />
                    <rect x={LX - LR} y={1006} width={LR * 2} height={240} fill="#D98E7A" />
                    <path d={`M${LX - LR} 900 Q${LX - 110} 885 ${LX} 900 T${LX + LR} 900 M${LX - LR} 1008 Q${LX - 110} 994 ${LX} 1008 T${LX + LR} 1008`} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
                    {/* amber glaze on the surface */}
                    <path d={`M${LX - LR} 840 Q${LX - 110} 822 ${LX} 840 T${LX + LR} 840`} fill="none" stroke={AMBER} strokeWidth={14} opacity={1 - p(tq, 16.7, 1.2)} />
                    {/* body heat rising from below */}
                    {tq >= 16.85 && [0, 1, 2].map((i) => {
                      const y = 1230 - (((tq - 16.85) * 300 + i * 110) % 380);
                      return <path key={i} d={`M${445 + i * 95} ${y} q 18 -20 0 -40 t 0 -40 t 0 -40`} fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={0.85} />;
                    })}
                    {/* amber sinking through the layers */}
                    {parts.map(([x, d], i) => {
                      const k = p(tq, 16.7 + i * 0.09, 1.0, ease);
                      if (k <= 0) return null;
                      const y = 838 + (d - 838) * k;
                      return (
                        <g key={i}>
                          <circle cx={x} cy={y} r={24 + k * 22} fill={AMBER} opacity={0.3} />
                          <circle cx={x} cy={y} r={11 + k * 5} fill={AMBER} stroke={INK} strokeWidth={4} />
                        </g>
                      );
                    })}
                  </g>
                  <circle cx={LX} cy={LY} r={LR} fill="none" stroke={INK} strokeWidth={12} />
                  {/* the lens handle */}
                  <path d={`M${LX + LR * 0.72} ${LY - LR * 0.72} L${LX + LR * 1.1} ${LY - LR * 1.1}`} stroke={INK} strokeWidth={26} strokeLinecap="round" />
                </g>
              </g>
            )}
            {/* the scent radiates back out of the skin on both sides */}
            <Scent t={t} at={17.7} x={210} y={1300} color={GOLD} n={2} />
            <Scent t={t} at={17.85} x={890} y={1320} color={GOLD} n={2} />
            <Label t={t} at={17.15} x={540} y={1700} text="حرارة جسمك" />
          </g>
        );
      })()
    )}
    {t >= 18.85 && t < 23.0 && (
      // ويصنع بصمة عطرية خاصة فيك أنت لحالك — a fingerprint drawn loop by loop
      <g>
        <Disc t={t} at={18.85} color={C.red} cx={540} cy={1250} r={420} />
        <g transform="translate(540 1240) rotate(-8)">
          {FP.map((d, i) => (
            <Ink key={i} t={t} at={19.0 + i * 0.16} dur={0.4} w={11} color={C.beige} d={d} />
          ))}
          <Ink t={t} at={20.5} dur={0.3} w={11} color={C.beige} d="M-8 -20 Q4 0 -4 24" />
        </g>
        {q12(t) >= 21.85 && (
          <g transform={`rotate(-6 540 1760)`}>
            <rect x={420} y={1690} width={240} height={110} rx={14} fill={C.beige} stroke={INK} strokeWidth={6} />
            <text x={540} y={1775} fontFamily={AR} fontSize={70} fill={C.red} textAnchor="middle">أنت</text>
          </g>
        )}
      </g>
    )}
    {t >= 23.0 && t < 27.8 && (
      // ويبقى ثابت وثقيل أيام طويلة بدون ما يتغير — a calendar flips day after day; the stamp «ثابت» lands
      (() => {
        const tq = q12(t);
        const day = Math.max(1, Math.min(14, 1 + Math.floor((tq - 23.5) / 0.22)));
        const flipping = tq >= 23.5 && tq < 26.1;
        const fk = flipping ? ((tq - 23.5) % 0.22) / 0.22 : 0;
        const stamp = p(t, 26.1, 0.3, Easing.bezier(0.34, 1.7, 0.64, 1));
        return (
          <g>
            <g transform="translate(540 1280)">
              <Ink t={t} at={23.05} d="M-280 -260 L280 -260 L280 300 L-280 300 Z" fill={FILL} w={10} />
              {q12(t) >= 23.2 && <rect x={-280} y={-260} width={560} height={130} fill={C.red} stroke={INK} strokeWidth={10} />}
              {q12(t) >= 23.25 && [-150, 150].map((x) => <rect key={x} x={x - 14} y={-300} width={28} height={80} rx={12} fill={INK} />)}
              {q12(t) >= 23.3 && <text x={0} y={-168} fontFamily={AR} fontSize={64} fill={C.beige} textAnchor="middle">يوم</text>}
              {q12(t) >= 23.35 && <text x={0} y={190} fontFamily={EN} fontWeight={700} fontSize={300} fill={INK} textAnchor="middle">{day}</text>}
              {/* the old page tearing up and away */}
              {flipping && <path d={`M-280 -130 L280 -130 L280 ${300 - fk * 430} L-280 ${300 - fk * 380} Z`} fill="#F4EEE6" stroke={INK} strokeWidth={6} opacity={1 - fk * 0.5} />}
            </g>
            {stamp > 0 && (
              <g transform={`translate(560 1600) rotate(-10) scale(${2 - stamp})`} opacity={Math.min(1, stamp * 3)}>
                <rect x={-210} y={-85} width={420} height={150} rx={18} fill={C.paper} stroke={C.red} strokeWidth={12} />
                <text x={0} y={35} fontFamily={AR} fontSize={110} fill={C.red} textAnchor="middle">ثابت</text>
              </g>
            )}
          </g>
        );
      })()
    )}
    {t >= 29.4 && t < 32.15 && (
      // الحضور الحقيقي ما يحتاج صخب — a loud megaphone, crossed out
      (() => {
        const tq = q12(t);
        return (
          <g>
            <Disc t={t} at={29.4} color={C.brown} cx={540} cy={1260} r={400} />
            <g transform={`translate(480 1260) rotate(${-8 + Math.sin(tq * 20) * (tq < 30.7 ? 2.5 : 0)})`}>
              <Ink t={t} at={29.5} d="M-200 -50 L60 -160 L60 160 L-200 50 Z" fill={FILL} w={9} />
              <Ink t={t} at={29.6} d="M-260 -50 L-200 -50 L-200 50 L-260 50 Z" fill={C.red} w={8} />
              <Ink t={t} at={29.7} d="M-150 40 L-130 150 L-80 150 L-100 30" fill={FILL} w={8} />
              {[0, 1, 2].map((i) => (
                <Ink key={i} t={t} at={29.85 + i * 0.12} dur={0.25} w={10} color={C.beige} d={`M${110 + i * 60} ${-90 - i * 30} Q${150 + i * 70} 0 ${110 + i * 60} ${90 + i * 30}`} />
              ))}
            </g>
            <Cross t={t} at={30.85} x={540} y={1260} s={2.6} />
          </g>
        );
      })()
    )}
    {t >= 32.15 && t < 33.5 && (
      // يحتاج عمق — a plumb line drops below the waves down to the amber
      (() => {
        const tq = q12(t);
        return (
          <g>
            <Disc t={t} at={32.15} color={C.brown} cx={540} cy={1260} r={410} />
            <Ink t={t} at={32.2} dur={0.35} w={10} color={C.beige} d="M190 1000 q 45 -30 90 0 t 90 0 t 90 0 t 90 0 t 90 0 t 90 0 t 90 0 t 90 0" />
            <Ink t={t} at={32.3} dur={0.45} w={7} color={C.beige} d="M540 1000 L540 1490" />
            {[1100, 1200, 1300, 1400].map((y, i) => (
              <Ink key={y} t={t} at={32.45 + i * 0.08} dur={0.15} w={7} color={C.beige} d={`M510 ${y} L570 ${y}`} />
            ))}
            {tq >= 32.75 && <circle cx={540} cy={1560} r={110 + Math.sin(tq * 8) * 6} fill={AMBER} opacity={0.35} />}
            <g transform="translate(540 1560)">
              <Amber t={t} at={32.5} s={0.85} />
            </g>
            <Ink t={t} at={32.6} dur={0.35} w={9} color={C.beige} d="M790 1040 L790 1520 M760 1070 L790 1040 L820 1070 M760 1490 L790 1520 L820 1490" />
          </g>
        );
      })()
    )}
    {t >= 33.5 && t < 35.5 && (
      // وخطوات واثقة — confident footsteps print one by one up the page
      (() => {
        const tq = q12(t);
        const steps = [{x: 440, y: 1700, r: -6}, {x: 650, y: 1510, r: 4, f: true}, {x: 440, y: 1320, r: -4}, {x: 650, y: 1130, r: 6, f: true}, {x: 440, y: 940, r: -5}];
        return (
          <g>
            {steps.map((s2, i) => (tq >= 33.55 + i * 0.3 ? <Foot key={i} x={s2.x} y={s2.y} r={s2.r} flip={s2.f} /> : null))}
          </g>
        );
      })()
    )}
    {t >= 35.5 && t < 37.7 && (
      // وعطر يترك أثر — a drawn bottle; its scent trail curls away across the page and stays
      (() => {
        const tq = q12(t);
        return (
          <g>
            <Disc t={t} at={35.5} color={C.brown} cx={540} cy={1260} r={410} />
            <g transform="translate(330 1480) scale(0.85) translate(-200 -215)">
              <Bottle t={t} at={35.0} />
            </g>
            <Ink t={t} at={35.8} dur={0.8} w={12} color={C.beige} d="M320 1330 C 360 1150 520 1260 560 1120 S 760 980 800 1060 S 760 1250 860 1240" />
            <Ink t={t} at={35.95} dur={0.8} w={6} color={GOLD} d="M300 1340 C 330 1200 470 1300 520 1170 S 720 1040 760 1110" />
            <Scent t={t} at={36.3} x={560} y={1090} color={C.beige} n={2} />
            <Scent t={t} at={36.45} x={830} y={1210} color={GOLD} n={2} />
            {tq >= 36.6 && [0, 1, 2].map((i) => (
              <circle key={i} cx={720 + i * 55} cy={1420 - i * 30} r={10 + (i % 2) * 6} fill={C.beige} opacity={0.85} />
            ))}
            <Label t={t} at={36.6} x={540} y={1780} text="أثر" />
          </g>
        );
      })()
    )}
    {t >= 37.7 && t < 40.1 && (
      // اقتنِ العطر اللي يعكس هويتك — an oval mirror; the bottle shows in it
      (() => {
        const tq = q12(t);
        return (
          <g>
            <Disc t={t} at={37.7} color={C.red} cx={540} cy={1250} r={410} />
            <Ink t={t} at={37.8} d="M540 940 A230 300 0 1 1 539.9 940 Z" fill="#E9E4DE" w={14} color={GOLD} />
            <Ink t={t} at={37.95} d="M540 1540 L540 1640 M440 1650 L640 1650" w={14} color={GOLD} />
            <g transform="translate(540 1240) scale(1.4) translate(-200 -215)">
              <Bottle t={t} at={38.2} />
            </g>
            {tq >= 38.7 && [0, 1].map((i) => <path key={i} d={`M${400 + i * 40} ${1060 + i * 10} L${460 + i * 40} ${1000 + i * 10}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />)}
            <Label t={t} at={39.35} x={540} y={1800} text="هويتك" />
          </g>
        );
      })()
    )}
    {t >= 40.1 && t < 41.4 && (
      // وما يتنازل — a line that drops is crossed out: no compromise
      <g>
        <Disc t={t} at={40.1} color={C.red} cx={540} cy={1250} r={410} />
        <Ink t={t} at={40.15} dur={0.3} w={8} color={C.beige} d="M260 1500 L820 1500 M260 1500 L260 980" />
        <Ink t={t} at={40.25} dur={0.4} w={14} color={GOLD} d="M300 1060 L430 1120 L540 1240 L650 1310 L780 1440" />
        <Ink t={t} at={40.5} dur={0.15} w={14} color={GOLD} d="M720 1450 L790 1450 L790 1380" />
        <Ink t={t} at={40.75} dur={0.2} w={34} color={C.beige} d="M400 1110 L680 1390" />
        <Ink t={t} at={40.87} dur={0.2} w={34} color={C.beige} d="M680 1110 L400 1390" />
      </g>
    )}
    {t >= 41.4 && t < 42.7 && (
      // الجودة والثبات — a rosette for quality, then the «ثابت» stamp
      (() => {
        const tq = q12(t);
        const stamp = p(t, 41.75, 0.3, Easing.bezier(0.34, 1.7, 0.64, 1));
        const R = Array.from({length: 24}, (_, i) => {
          const a = (i / 24) * Math.PI * 2, rr = i % 2 ? 175 : 205;
          return `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
        }).join(' ') + ' Z';
        return (
          <g>
            <Disc t={t} at={41.4} color={C.red} cx={540} cy={1240} r={410} />
            <g transform="translate(540 1150)">
              <Ink t={t} at={41.45} d="M-90 120 L-150 420 L-90 380 L-50 440 L10 150 M90 120 L150 420 L90 380 L50 440 L-10 150" fill={C.brown} w={8} />
              <Ink t={t} at={41.5} d={R} fill={GOLD} w={8} />
              {tq >= 41.6 && <circle r={135} fill="#F3D98A" stroke={INK} strokeWidth={6} />}
              {tq >= 41.65 && <text y={30} fontFamily={AR} fontSize={92} fill={C.red} textAnchor="middle">جودة</text>}
            </g>
            {stamp > 0 && (
              <g transform={`translate(560 1640) rotate(-10) scale(${2 - stamp})`} opacity={Math.min(1, stamp * 3)}>
                <rect x={-210} y={-85} width={420} height={150} rx={18} fill={C.paper} stroke={C.red} strokeWidth={12} />
                <text x={0} y={35} fontFamily={AR} fontSize={110} fill={C.red} textAnchor="middle">ثابت</text>
              </g>
            )}
          </g>
        );
      })()
    )}
    {t >= BRAND_END && t < END_AT && (
      // وأنت متطمن — the storyteller at ease, a seal of approval beside him
      <g>
        <Disc t={t} at={BRAND_END} color={C.brown} cx={540} cy={1260} r={410} />
        <g transform="translate(500 1300) scale(1.25) translate(-200 -240)">
          <Man t={t} at={BRAND_END - 0.9} />
        </g>
        <g transform="translate(790 1010)">
          <Ink t={t} at={46.2} dur={0.3} d="M0 -105 A105 105 0 1 1 -0.1 -105 Z" fill={GOLD} w={9} />
          <Ink t={t} at={46.45} dur={0.25} w={18} color={C.red} d="M-50 0 L-12 40 L55 -40" />
        </g>
        <Scent t={t} at={46.7} x={250} y={1250} color={C.beige} n={2} />
      </g>
    )}
    {t >= 42.7 && t < BRAND_AT && (
      // أو لا تدور.. — a magnifying glass hunts around, then gets crossed out
      (() => {
        const tq = q12(t);
        const a = tq * 4;
        const x = 540 + Math.cos(a) * 120 * (tq < 43.4 ? 1 : 0.2);
        const y = 1240 + Math.sin(a) * 90 * (tq < 43.4 ? 1 : 0.2);
        return (
          <g>
            {tq >= 42.7 && <path d="M150 990 L930 970 L950 1250 L925 1600 L160 1615 L135 1300 Z" fill={C.brown} transform={`translate(0 ${(1 - Math.min(1, (tq - 42.7) / 0.25)) * 300})`} />}
            <g transform={`translate(${x} ${y})`}>
              <Ink t={t} at={42.8} d="M0 -150 A150 150 0 1 1 -0.1 -150 Z" fill="#E9E4DE" w={16} color={C.beige} />
              <Ink t={t} at={42.95} d="M106 106 L250 250" w={34} color={C.beige} />
            </g>
            <Cross t={t} at={43.45} x={540} y={1240} s={2.2} />
          </g>
        );
      })()
    )}
    </g>
  </svg>
);

/* ───────── intro seal, end card, reaction, final stamp ───────── */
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
      <Sequence durationInFrames={sec(END_REAL)}>
        <StoryFrom offset={SHIFT} />
      </Sequence>
      <Sequence from={sec(END_REAL)} durationInFrames={sec(FINAL_AT - END_REAL)}>
        <EndCard />
      </Sequence>
      <Sequence from={sec(FINAL_AT)}>
        <Final />
      </Sequence>
      <Wipe at={END_REAL} color={C.brown} />
      <Wipe at={FINAL_AT} color={C.red} />

      <Audio src={staticFile('media/vo.wav')} volume={cfg.voVolume} />
      {/* a very soft click on every caption row */}
      {cfg.clickOn &&
        rowTimes()
          .map((x) => x * F)
          .filter((x) => x >= 0 && x < END_REAL)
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

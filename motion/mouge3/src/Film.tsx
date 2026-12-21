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
/** story clock runs on the 1.26× edit; the voice is now 1.18×, so every scene stretches by F */
export const F = 1.26 / 1.18;
export const DURATION = Math.round((48.5 * F + 3.5) * 10) / 10;
const sec = (s: number) => Math.round(s * FPS);
const useT = () => useCurrentFrame() / useVideoConfig().fps;
/** story clock (scene timings below are written on it) */
const useST = () => useT() / F;
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
/** paper / stop-motion feel: quantise motion time to 12fps */
const q12 = (t: number) => Math.floor(t * cfg.stopMotionFps) / cfg.stopMotionFps;

const VO_AT = 0; // the voice starts on frame 0 — straight in (pauses tightened, 1.26× tempo, every word kept)
const SHIFT = 0;
const BRAND_AT = 40.95; // «وفي موج» — torn sheet + seal
const BRAND_END = 41.9;
const END_AT = 48.5;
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
  {small: [0], big: [1, 2]},
  {small: [3], big: [4, 5, 6]},
  {small: [7], big: [8, 9]},
  {small: [10], big: [11]},
  {small: [12, 13], big: [14]},
  {small: [15], big: [16, 17]},
  {small: [18], big: [19, 20]},
  {small: [21], big: [22, 23]},
  {small: [24], big: [25, 26]},
  {small: [27], big: [28, 29]},
  {small: [], big: [30]},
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
const Clip: React.FC<{src: Src; at: number; len: number; from: number; bw?: boolean}> = ({src, at, len, from, bw}) => (
  <Sequence from={sec(at * F)} durationInFrames={sec(len * F) + 1} layout="none">
    <AbsoluteFill style={{filter: bw ? 'grayscale(1) contrast(1.15) brightness(.95)' : 'saturate(.95) contrast(1.04)'}}>
      <OffthreadVideo src={staticFile(`media/raw${src}.mp4`)} startFrom={sec(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  </Sequence>
);
type Src = 'A' | 'B' | 'C' | 'D' | 'M';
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
const SHOTS: [number, number, Src, number][] = [
  [12.45, 2.25, 'M', 4.0], // مو بس كذا، ذائقة العميل الخليجي — a man in thobe, Veldor in hand
  [14.7, 1.5, 'C', 6.0], // هي المعيار الأصعب — Amara in her hand
  [30.35, 1.7, 'M', 8.7], // يعتمد على فوحان طاغي — his spray
  [39.4, 1.55, 'M', 6.0], // شي مميز وفارق — Noctava in his hand
  [41.9, 1.3, 'D', 20.3], // العطور تصنع بمعايير — her bottles by the lamp
  [43.2, 1.3, 'C', 25.0], // وجودة — the pair in the box
  [44.5, 1.5, 'A', 1.6], // عشان يليق بذوقك — the box opens
  [46.0, 2.5, 'M', 11.0], // اطلب عطر يليق فيك من موج — both bottles in his hands
];
/** brand photos inside the card, each with a slow push-in: [start, length, file, zoom origin] */
const PHOTOS: [number, number, string, string][] = [
  [16.2, 3.6, 'veldor-notes.jpg', '48% 60%'], // فخامة أكبر دور العطور العالمية
  [37.2, 2.2, 'noctava.jpg', '60% 62%'], // وأكيد ذائقتنا تستاهل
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
const OPEN_END = 3.45;
const REACT_AT = 28.2;
const REACT_END = 30.35;
const inDraw = (t: number) => (t >= OPEN_END && t < 12.45) || (t >= 19.8 && t < 28.2) || (t >= 32.05 && t < 37.2);
const inBrand = (t: number) => t >= BRAND_AT && t < BRAND_END;

/** opening: the Gulf crowd fills the whole frame on frame 0, then folds back into the Siyaq card */
const Opening: React.FC<{t: number}> = ({t}) => {
  const k = p(t, 0.15, 0.75, Easing.bezier(0.7, 0, 0.2, 1));
  const L = interpolate(k, [0, 1], [0, CARD.x]);
  const T = interpolate(k, [0, 1], [0, CARD.y]);
  const Wd = interpolate(k, [0, 1], [W, CARD.w]);
  const Ht = interpolate(k, [0, 1], [H, CARD.h]);
  return (
    <div style={{position: 'absolute', left: L, top: T, width: Wd, height: Ht, borderRadius: 34 * k, overflow: 'hidden', background: C.black, boxShadow: `0 24px 50px rgba(34,13,12,${0.22 * k})`, transform: `rotate(${Math.sin(k * Math.PI) * -2}deg)`}}>
      <OffthreadVideo src={staticFile('media/crowd.mp4')} startFrom={sec(0.4)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <Mesh />
    </div>
  );
};

const Story: React.FC = () => {
  const t = useST();
  const draw = inDraw(t);
  const brand = inBrand(t);
  const open = t < OPEN_END;
  const react = t >= REACT_AT && t < REACT_END;
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      {open && <Opening t={t} />}
      {react && (
        // أما العطر السعودي والخليجي عموماً — a Gulf guy drowning himself in perfume (whole frame, no zoom)
        <Card style={{top: CARD.y + (CARD.h - 887) / 2, height: 887}}>
          <Sequence from={sec(REACT_AT * F)} layout="none">
            <AbsoluteFill>
              <OffthreadVideo src={staticFile('media/reactS.mp4')} startFrom={sec(0.9)} muted style={{width: '100%', height: '100%', objectFit: 'contain'}} />
            </AbsoluteFill>
          </Sequence>
        </Card>
      )}
      {!open && !draw && !brand && !react && t < END_AT && (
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
/** stress zig-zags around a head */
const Zig: React.FC<{t: number; at: number; x: number; y: number; r: number}> = ({t, at, x, y, r}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <Ink t={t} at={at} dur={0.2} w={9} color={C.red} d="M0 0 L22 -18 L10 -26 L34 -46" />
  </g>
);
/** a slim classic bottle (light, thin) */
const Slim: React.FC<{t: number; at: number; x: number; y: number; h?: number}> = ({t, at, x, y, h = 300}) => (
  <g transform={`translate(${x} ${y})`}>
    <Ink t={t} at={at} d={`M-14 ${-h - 60} L14 ${-h - 60} L14 ${-h - 10} L-14 ${-h - 10} Z`} fill="#BDB6AD" w={6} />
    <Ink t={t} at={at + 0.1} d={`M-50 ${-h} Q-50 ${-h - 12} -36 ${-h - 12} L36 ${-h - 12} Q50 ${-h - 12} 50 ${-h} L50 0 L-50 0 Z`} fill="#F4F1EC" w={6} />
  </g>
);
const Gauge: React.FC<{t: number; at: number; label: string}> = ({t, at, label}) => (
  <g>
    <g transform="translate(540 1380)">
      <Ink t={t} at={at} dur={0.3} d="M-280 0 A280 280 0 0 1 280 0" fill="none" w={14} color={C.beige} />
      {[...Array(7)].map((_, i) => {
        const a = Math.PI - (i / 6) * Math.PI;
        return <Ink key={i} t={t} at={at + 0.05 + i * 0.02} w={8} color={C.beige} dur={0.08} d={`M${Math.cos(a) * 240} ${-Math.sin(a) * 240} L${Math.cos(a) * 280} ${-Math.sin(a) * 280}`} />;
      })}
      {q12(t) >= at + 0.15 && (() => {
        const k = Math.min(1, (q12(t) - at - 0.15) / 0.35);
        const a = Math.PI - (0.1 + 0.88 * Easing.bezier(0.2, 1.6, 0.5, 1)(k)) * Math.PI;
        return (
          <g>
            <line x1={0} y1={0} x2={Math.cos(a) * 230} y2={-Math.sin(a) * 230} stroke={C.beige} strokeWidth={16} strokeLinecap="round" />
            <circle r={28} fill={C.beige} />
          </g>
        );
      })()}
    </g>
    {q12(t) >= at + 0.3 && <text x={540} y={1530} fontFamily={AR} fontSize={70} fill={C.beige} textAnchor="middle">{label}</text>}
  </g>
);
const DrawScenes: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <g transform="translate(540 1260) scale(1.2) translate(-540 -1260)">
    {t < 6.45 && (
      // وتعتبر الأثقل والأفخم بين باقي الدول — a balance: the Gulf bottle outweighs the rest
      (() => {
        const tilt = 12 * p(q12(t), 4.4, 0.5, Easing.bezier(0.3, 1.5, 0.5, 1));
        const rad = (tilt * Math.PI) / 180;
        const lx = 540 - Math.cos(rad) * 250, ly = 1040 + Math.sin(rad) * 250;
        const rx = 540 + Math.cos(rad) * 250, ry = 1040 - Math.sin(rad) * 250;
        return (
          <g>
            <Ink t={t} at={3.5} d="M540 1040 L540 1560 M420 1560 L660 1560" w={12} color={INK} />
            <Ink t={t} at={3.55} d="M510 1040 L540 990 L570 1040" w={9} color={INK} />
            {q12(t) >= 3.6 && <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={INK} strokeWidth={12} strokeLinecap="round" />}
            {q12(t) >= 3.7 && (
              <g>
                {/* left pan (heavy, Gulf) */}
                <path d={`M${lx} ${ly} L${lx - 110} ${ly + 200} M${lx} ${ly} L${lx + 110} ${ly + 200} M${lx - 140} ${ly + 200} Q${lx} ${ly + 280} ${lx + 140} ${ly + 200} Z`} stroke={INK} strokeWidth={8} fill={C.red} fillOpacity={0.18} />
                <path d={`M${rx} ${ry} L${rx - 110} ${ry + 200} M${rx} ${ry} L${rx + 110} ${ry + 200} M${rx - 140} ${ry + 200} Q${rx} ${ry + 280} ${rx + 140} ${ry + 200} Z`} stroke={INK} strokeWidth={8} fill={C.red} fillOpacity={0.18} />
                <g transform={`translate(${lx - 100} ${ly + 30}) scale(0.5)`}>
                  <Bottle t={t} at={3.8} />
                </g>
                <g transform={`translate(${rx} ${ry + 200})`}>
                  <Slim t={t} at={3.9} x={-40} y={0} h={110} />
                  <Slim t={t} at={4.0} x={40} y={0} h={90} />
                </g>
              </g>
            )}
            <Label t={t} at={4.9} x={300} y={1420} text="الأثقل" />
            {q12(t) >= 5.5 && <text x={rx} y={ry + 330} fontFamily={AR} fontSize={56} fill={INK} textAnchor="middle">باقي الدول</text>}
          </g>
        );
      })()
    )}
    {t >= 6.45 && t < 8.0 && (
      // الحقيقة اللي ما يعرفها الكثير — a sealed envelope opens
      <g>
        <Disc t={t} at={6.45} color={C.brown} cx={540} cy={1250} r={370} />
        <g transform="translate(540 1280)">
          <Ink t={t} at={6.5} d="M-260 -120 L260 -120 L260 190 L-260 190 Z" fill={FILL} w={9} />
          <Ink t={t} at={6.6} d="M-260 190 L0 20 L260 190" w={7} />
          <Ink t={t} at={6.7} d={q12(t) >= 7.0 ? 'M-260 -120 L0 -300 L260 -120' : 'M-260 -120 L0 50 L260 -120'} w={8} fill={FILL} />
          {q12(t) >= 7.05 && (() => {
            const k = Math.min(1, (q12(t) - 7.05) / 0.3);
            return (
              <g transform={`translate(0 ${-k * 170})`}>
                <rect x={-190} y={-170} width={380} height={240} fill="#F1E8DE" stroke={INK} strokeWidth={7} />
                <text x={0} y={-60} fontFamily={AR} fontSize={70} fill={C.red} textAnchor="middle">الحقيقة</text>
              </g>
            );
          })()}
          {q12(t) >= 7.05 && <path d="M-260 -120 L-260 190 L260 190 L260 -120 L0 50 Z" fill={FILL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />}
        </g>
      </g>
    )}
    {t >= 8.0 && t < 12.45 && (
      // إن دول الخليج هي أكبر مستهلك وأقوى سوق عطور في العالم — bars grow, the Gulf bar wins, a crown lands
      <g>
        <Ink t={t} at={8.05} d="M240 1560 L840 1560" w={10} color={INK} />
        {[{x: 290, h: 220, c: C.brown, a: 9.2}, {x: 420, h: 300, c: '#B98C82', a: 9.3}, {x: 550, h: 540, c: C.red, a: 9.2}, {x: 680, h: 260, c: C.brown, a: 9.35}].map((b, i) => {
          const k = p(q12(t), b.a, 0.55, Easing.bezier(0.3, 1.3, 0.5, 1));
          return <rect key={i} x={b.x} y={1560 - b.h * k} width={100} height={b.h * k} fill={b.c} stroke={INK} strokeWidth={6} />;
        })}
        {q12(t) >= 9.7 && <text x={600} y={1625} fontFamily={AR} fontSize={52} fill={C.red} textAnchor="middle">الخليج</text>}
        {q12(t) >= 10.7 && (() => {
          const k = Math.min(1, (q12(t) - 10.7) / 0.25);
          return (
            <g transform={`translate(600 ${960 - (1 - k) * 220})`}>
              <path d="M-70 0 L-80 -80 L-40 -40 L0 -100 L40 -40 L80 -80 L70 0 Z" fill="#E2B64A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            </g>
          );
        })()}
      </g>
    )}
    {t >= 19.8 && t < 21.9 && (
      // الفرق الحقيقي مو بس بالمصدر — a globe with a source pin, crossed out
      <g>
        <Disc t={t} at={19.8} color={C.brown} cx={540} cy={1250} r={380} />
        <g transform="translate(540 1260)">
          <Ink t={t} at={19.85} d="M0 -260 A260 260 0 1 1 -0.1 -260 Z" fill="#E9DFD3" w={9} />
          <Ink t={t} at={20.0} d="M-260 0 L260 0 M0 -260 Q-140 0 0 260 M0 -260 Q140 0 0 260" w={6} />
          <Ink t={t} at={20.1} d="M-230 -120 Q0 -80 230 -120 M-230 120 Q0 80 230 120" w={5} />
          <Ink t={t} at={20.3} d="M80 -60 Q80 -150 150 -150 Q220 -150 220 -60 Q220 0 150 70 Q80 0 80 -60 Z" fill={C.red} w={7} />
          {q12(t) >= 20.45 && <circle cx={150} cy={-70} r={24} fill={C.beige} />}
        </g>
        <Label t={t} at={20.5} x={250} y={880} text="المصدر" arrow="M300 900 Q470 900 640 1040" />
        <Cross t={t} at={21.1} x={690} y={1190} s={1.3} />
      </g>
    )}
    {t >= 21.9 && t < 24.6 && (
      // العطور العالمية والكلاسيكية — a row of slim, light classic bottles
      <g>
        {q12(t) >= 21.9 && <path d="M150 1010 L930 990 L945 1250 L925 1590 L160 1605 L140 1300 Z" fill={C.red} transform={`rotate(${-2 + Math.min(1, (q12(t) - 21.9) / 0.25) * 0} 540 1300) translate(0 ${(1 - Math.min(1, (q12(t) - 21.9) / 0.25)) * 300})`} />}
        <Ink t={t} at={21.95} d="M180 1520 L900 1520" w={10} color={C.beige} />
        <Slim t={t} at={22.05} x={330} y={1520} h={330} />
        <Slim t={t} at={22.2} x={540} y={1520} h={400} />
        <Slim t={t} at={22.35} x={750} y={1520} h={300} />
        <Label t={t} at={22.9} x={540} y={960} text="كلاسيكي" />
      </g>
    )}
    {t >= 24.6 && t < 28.2 && (
      // غالباً تعتمد على خفة النوتات عشان تناسب كل الأذواق — a feather drifts, light notes float
      <g>
        {(() => {
          const tq = q12(t);
          const y = 1000 + Math.min(1, Math.max(0, tq - 24.7) / 3.3) * 360;
          const x = 540 + Math.sin(tq * 2.2) * 120;
          const r = Math.sin(tq * 2.2 + 1) * 22;
          return (
            <g transform={`translate(${x} ${y}) rotate(${r - 30})`}>
              <Ink t={t} at={24.7} d="M0 160 L0 -170" w={6} />
              <Ink t={t} at={24.8} d="M0 -170 Q90 -120 80 20 Q60 120 0 150 Q-60 120 -80 20 Q-90 -120 0 -170 Z" fill="#F4F1EC" w={6} />
              <Ink t={t} at={24.95} d="M0 -100 L50 -70 M0 -40 L60 -10 M0 20 L50 50 M0 -100 L-50 -70 M0 -40 L-60 -10 M0 20 L-50 50" w={4} />
            </g>
          );
        })()}
        {[{x: 260, y: 1050, a: 25.3}, {x: 820, y: 980, a: 25.6}, {x: 300, y: 1450, a: 26.0}, {x: 800, y: 1420, a: 26.4}].map((n, i) => {
          const tq = q12(t);
          if (tq < n.a) return null;
          const fy = -(tq - n.a) * 70;
          return (
            <g key={i} transform={`translate(${n.x} ${n.y + fy})`} opacity={0.9}>
              <ellipse cx={0} cy={0} rx={20} ry={15} fill={C.red} transform="rotate(-20)" />
              <path d="M18 -4 L18 -70 Q40 -60 46 -40" stroke={C.red} strokeWidth={7} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
        <Label t={t} at={25.5} x={540} y={830} text="خفيف" />
      </g>
    )}
    {t >= 32.05 && t < 33.2 && (
      // وتركيز عالي — the gauge slams to the top
      <g>
        <Disc t={t} at={32.0} color={C.red} cx={540} cy={1270} r={380} />
        <Gauge t={t} at={32.1} label="تركيز عالي" />
      </g>
    )}
    {t >= 33.2 && t < 37.2 && (
      // ومزيج يدمج أصالة الشرق مع دقة الفخامة — incense burner + diamond pour into one bottle
      <g>
        {/* mabkhara (the East) */}
        <g transform="translate(270 1120)">
          <Ink t={t} at={33.3} d="M-90 0 L90 0 L60 110 L-60 110 Z" fill="#B07A3E" w={8} />
          <Ink t={t} at={33.4} d="M-60 110 L-80 200 L80 200 L60 110" fill="#8A5A2B" w={8} />
          <Ink t={t} at={33.5} d="M-90 0 Q0 -60 90 0" fill="#B07A3E" w={7} />
          <Scent t={t} at={33.7} x={0} y={-40} color={C.brown} n={2} />
          {q12(t) >= 34.4 && <text x={0} y={290} fontFamily={AR} fontSize={52} fill={INK} textAnchor="middle">أصالة الشرق</text>}
        </g>
        {/* diamond (precision of luxury) */}
        <g transform="translate(810 1150)">
          <Ink t={t} at={35.9} d="M-110 -40 L-60 -100 L60 -100 L110 -40 L0 110 Z" fill="#E8F0F4" w={8} />
          <Ink t={t} at={36.05} d="M-110 -40 L110 -40 M-60 -100 L-30 -40 L0 110 L30 -40 L60 -100" w={5} />
          {q12(t) >= 36.2 && <text x={0} y={260} fontFamily={AR} fontSize={52} fill={INK} textAnchor="middle">دقة الفخامة</text>}
        </g>
        <Ink t={t} at={34.0} d="M540 1060 L540 1220 M460 1140 L620 1140" w={12} color={C.red} />
      </g>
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

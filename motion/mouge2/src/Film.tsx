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

const VO_AT = 0; // the voice starts on frame 0 — straight in
const SHIFT = 0;
const BRAND_AT = 31.0; // «وفي موج» — torn sheet + seal
const BRAND_END = 32.3;
const REACT_AT = 32.3; // muted reaction inside the card
const REACT_END = 36.8; // ~4.5s: only the part where he holds the bottle and points
const REACT_FROM = 0.5; // seconds into the reaction clip (the handshake)
const END_AT = 44.6;
const FINAL_AT = 48.4;

/* ───────── voice-over windows (pauses measured in vo.wav) → captions ───────── */
const WIN = (i: number): [number, number, string] => {
  const l = cfg.lines[i];
  return [l.start, l.end, l.text.trim()];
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
  {small: [4], big: [5, 6]},
  {small: [7], big: [8]},
  {small: [9], big: [10]},
  {small: [11], big: [12, 13]},
  {small: [14], big: [15]},
  {small: [16], big: [17, 18]},
  {small: [], big: [19]},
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
  const t = useT();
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
const SHOTS: [number, number, 'A' | 'B', number][] = [
  [6.6, 1.95, 'A', 15.0], // مو لأن العطر قوي — the spray
  [41.2, 3.5, 'A', 1.6], // اطلب عطرك الحين من موج — one uncut take: the box opens
];
/** brand photos inside the card, each with a slow push-in: [start, length, file, zoom origin] */
const PHOTOS: [number, number, string, string][] = [
  [29.0, 2.0, 'noctava.jpg', '60% 62%'], // ولا تتساهل بجودته أبد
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
const inDraw = (t: number) => (t >= 0 && t < 6.6) || (t >= 8.55 && t < 17.25) || (t >= 25.0 && t < 29.0) || (t >= 36.8 && t < 41.2);
const inNotes = (t: number) => t >= 17.25 && t < 25.0;
const inBrand = (t: number) => t >= BRAND_AT && t < BRAND_END;

const Story: React.FC = () => {
  const t = useT();
  const draw = inDraw(t);
  const notes = inNotes(t);
  const brand = inBrand(t);
  const react = t >= REACT_AT && t < REACT_END;
  const kr = p(q12(t), REACT_AT, 0.5, inOut);
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      {!draw && !notes && !brand && !react && t < END_AT && (
        <Card>
          {SHOTS.map(([a, l, s2, f], i) => (
            <Clip key={i} src={s2} at={a} len={l} from={f} />
          ))}
          {PHOTOS.map(([a, l, src, o], i) => (
            <Photo key={'p' + i} t={t} at={a} len={l} src={src} origin={o} />
          ))}
        </Card>
      )}
      {react && (
        <Card style={{top: CARD.y + (CARD.h - 540) / 2 + (1 - kr) * 1300, height: 540, transform: `rotate(${(1 - kr) * 6}deg)`}}>
          <Sequence from={sec(REACT_AT)} layout="none">
            <AbsoluteFill>
              {/* the whole frame, no zoom */}
              <OffthreadVideo src={staticFile('media/reaction2.mp4')} startFrom={sec(REACT_FROM)} muted style={{width: '100%', height: '100%', objectFit: 'contain'}} />
            </AbsoluteFill>
          </Sequence>
        </Card>
      )}
      {draw && <DrawScenes t={t} />}
      {notes && <Notes t={t} />}
      {brand && <BrandScene t={t} />}
      <Captions light={brand} />
    </AbsoluteFill>
  );
};

/* ───────── the three tips as hand-made paper notes that drop in, each ticked ───────── */
const NOTE_ICONS: Record<string, (t: number, at: number) => React.ReactNode> = {
  // wash the spot with cold water: tap + falling drops + wrist
  wash: (t, at) => (
    <g>
      <Ink t={t} at={at} d="M120 70 L230 70 Q260 70 260 100 L260 130" w={9} />
      <Ink t={t} at={at + 0.1} d="M100 50 L140 50 L140 90 L100 90 Z" fill={FILL} w={7} />
      {[0, 1, 2].map((i) => (
        <Ink key={i} t={t} at={at + 0.3 + i * 0.12} d={`M${246 + i * 16} ${160 + i * 34} q -10 16 0 24 q 10 -8 0 -24 Z`} fill="#6FA8C9" color="#2F5D78" w={5} dur={0.2} />
      ))}
      <Ink t={t} at={at + 0.45} d="M60 300 Q200 250 330 300 L330 340 Q200 300 60 340 Z" fill={FILL} w={7} />
    </g>
  ),
  // step outside: an open door with fresh air curls
  air: (t, at) => (
    <g>
      <Ink t={t} at={at} d="M90 340 L90 60 L230 60 L230 340" w={8} />
      <Ink t={t} at={at + 0.15} d="M90 60 L160 90 L160 360 L90 340 Z" fill={FILL} w={7} />
      {[0, 1, 2].map((i) => (
        <Ink key={i} t={t} at={at + 0.35 + i * 0.12} color="#6FA8C9" w={8} d={`M200 ${130 + i * 70} q 40 -26 80 0 t 70 -6`} />
      ))}
    </g>
  ),
  // take a deep breath: nose + air flowing in
  breath: (t, at) => (
    <g>
      <Ink t={t} at={at} d="M200 50 Q190 170 140 230 Q120 262 160 270 Q180 300 200 276 Q220 300 240 270 Q280 262 260 230 Q210 170 200 50 Z" fill={FILL} w={8} />
      <Ink t={t} at={at + 0.3} color="#6FA8C9" w={8} d="M40 320 Q110 300 160 282" />
      <Ink t={t} at={at + 0.4} color="#6FA8C9" w={8} d="M360 320 Q290 300 240 282" />
    </g>
  ),
};
const NOTES: {at: number; icon: string; text: string; x: number; y: number; r: number}[] = [
  {at: 18.7, icon: 'wash', text: 'موية باردة', x: 560, y: 760, r: 5},
  {at: 21.45, icon: 'air', text: 'مكان مفتوح', x: 80, y: 1040, r: -6},
  {at: 23.35, icon: 'breath', text: 'نفس عميق', x: 520, y: 1360, r: 3},
];
const Notes: React.FC<{t: number}> = ({t}) => {
  const tq = q12(t);
  return (
    <AbsoluteFill>
      {NOTES.map((n, i) => {
        if (tq < n.at) return null;
        const land = Math.min(1, (tq - n.at) / 0.25);
        const jit = (random('nt' + i + Math.floor(tq * 12)) - 0.5) * 1.6;
        return (
          <div key={i} style={{position: 'absolute', left: n.x, top: n.y + (1 - land) * -280, width: 440, height: 500, transform: `rotate(${n.r + jit}deg) scale(${1.15 - 0.15 * land})`, background: '#F1E8DE', borderRadius: 10, boxShadow: '0 18px 26px rgba(34,13,12,.28)', border: `3px solid ${C.black}`}}>
            <div style={{position: 'absolute', left: 160, top: -18, width: 120, height: 36, background: 'rgba(214,200,189,.85)', transform: 'rotate(-3deg)'}} />
            <svg width={440} height={400} viewBox="0 0 400 400" style={{position: 'absolute', left: 0, top: 10}}>
              {NOTE_ICONS[n.icon](t, n.at + 0.15)}
            </svg>
            <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center', fontFamily: AR, fontSize: 62, color: C.black, WebkitTextStroke: `1.4px ${C.black}`}}>
              {n.text}
            </div>
            <svg width={130} height={130} viewBox="0 0 100 100" style={{position: 'absolute', right: -30, top: -40}}>
              <Ink t={t} at={n.at + 0.9} d="M18 52 L42 76 L86 22" color={C.red} w={14} dur={0.25} />
            </svg>
          </div>
        );
      })}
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
const Sparkles2: React.FC<{t: number; at: number}> = ({t, at}) => {
  const tq = q12(t);
  if (tq < at) return null;
  return (
    <g>
      {[[300, 960], [780, 980], [540, 900], [260, 1180], [820, 1200]].map(([x, y], i) =>
        Math.floor(tq * 6 + i) % 3 === 0 ? null : <path key={i} transform={`translate(${x} ${y})`} d="M0 -30 Q4 -4 30 0 Q4 4 0 30 Q-4 4 -30 0 Q-4 -4 0 -30 Z" fill={C.beige} />,
      )}
    </g>
  );
};
const DrawScenes: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    {t < 4.4 && (
      // تدري ليش بعض العطور أول ما ترشها تسبب لك صداع
      <g>
        <Disc t={t} at={-0.1} color={C.red} cx={540} cy={1260} r={370} />
        <g transform="translate(300 920) scale(1.2)">
          <Man t={t} at={0} look={-0.6} />
        </g>
        {/* a cheap bottle sprays a heavy cloud at him */}
        <g transform="translate(40 1180) scale(0.7)">
          <Bottle t={t} at={1.0} />
        </g>
        {[0, 1, 2].map((i) => (
          <Ink key={i} t={t} at={1.6 + i * 0.12} dur={0.4} w={10} color={C.brown} d={`M${250 + i * 10} ${1200 - i * 40} q 60 -40 120 0 t 120 -10`} />
        ))}
        {t >= 3.05 && (
          <g>
            <Zig t={t} at={3.05} x={330} y={960} r={-30} />
            <Zig t={t} at={3.15} x={720} y={940} r={20} />
            <Zig t={t} at={3.25} x={290} y={1080} r={-60} />
            <Zig t={t} at={3.35} x={770} y={1070} r={50} />
          </g>
        )}
        <Label t={t} at={3.2} x={860} y={800} text="صداع!" arrow="M840 830 Q800 880 760 930" />
      </g>
    )}
    {t >= 4.4 && t < 6.6 && (
      // أو تكتم لك الجيوب الأنفية
      <g>
        <Disc t={t} at={4.4} color={C.brown} cx={540} cy={1250} r={360} />
        <g transform="translate(340 950)">
          <Ink t={t} at={4.5} d="M200 50 Q190 210 120 290 Q92 330 150 342 Q176 380 200 350 Q224 380 250 342 Q308 330 280 290 Q210 210 200 50 Z" fill={FILL} w={9} />
        </g>
        <Ink t={t} at={4.9} color={C.beige} w={10} d="M180 1360 Q300 1330 420 1300" />
        <Ink t={t} at={5.0} color={C.beige} w={10} d="M900 1360 Q780 1330 660 1300" />
        <Cross t={t} at={5.4} x={540} y={1290} s={1.7} />
        <Label t={t} at={5.2} x={250} y={880} text="مكتومة" arrow="M290 900 Q360 950 440 1020" />
      </g>
    )}
    {t >= 8.55 && t < 11.0 && (
      // لكن لأن بعض العطور التجارية — a shelf of mass-made bottles, price-tagged
      <g>
        <Disc t={t} at={8.55} color={C.red} cx={540} cy={1260} r={380} />
        <Ink t={t} at={8.6} d="M120 1480 L960 1480" w={12} />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${200 + i * 240} 1180)`}>
            <Ink t={t} at={8.7 + i * 0.15} d="M30 0 L90 0 L90 40 L30 40 Z" fill="#9A9A9A" w={6} />
            <Ink t={t} at={8.8 + i * 0.15} d="M0 50 L120 50 L120 300 L0 300 Z" fill="#E4E0DA" w={7} />
            <Ink t={t} at={9.0 + i * 0.15} d="M20 120 L100 120 L100 220 L20 220 Z" fill="#BDB6AD" w={5} />
          </g>
        ))}
        <g transform="translate(700 1000) rotate(12)">
          <Ink t={t} at={9.9} d="M-40 -150 L-40 -40" w={5} />
          <Ink t={t} at={9.95} d="M-110 -40 L30 -40 L60 0 L30 40 L-110 40 Z" fill={C.beige} w={7} />
          {q12(t) >= 10.15 && (
            <text x={-40} y={18} fontFamily={AR} fontSize={52} fill={INK} textAnchor="middle">تجاري</text>
          )}
        </g>
      </g>
    )}
    {t >= 11.0 && t < 13.1 && (
      // تعتمد على زيوت رخيصة — a murky oil drop
      <g>
        <Disc t={t} at={11.0} color={C.brown} cx={540} cy={1250} r={370} />
        <g transform="translate(540 1270)">
          <Ink t={t} at={11.1} d="M0 -300 Q-200 -40 -180 80 Q-160 220 0 230 Q160 220 180 80 Q200 -40 0 -300 Z" fill="#6E5A2A" w={10} />
          <Ink t={t} at={11.5} d="M-90 60 Q-80 140 -10 160" w={10} color="#C9B27A" />
          {[0, 1].map((i) => (
            <Ink key={i} t={t} at={11.7 + i * 0.15} d={`M${-260 + i * 520} ${-40 + i * 60} q -22 34 0 52 q 22 -18 0 -52 Z`} fill="#6E5A2A" w={6} dur={0.2} />
          ))}
        </g>
        <Label t={t} at={12.0} x={820} y={830} text="رخيص" arrow="M800 860 Q740 920 680 990" />
      </g>
    )}
    {t >= 13.1 && t < 15.15 && (
      // ترفع الثبات بسرعة — a gauge that slams to the top
      <g>
        <Disc t={t} at={13.1} color={C.red} cx={540} cy={1270} r={380} />
        <g transform="translate(540 1380)">
          <Ink t={t} at={13.2} d="M-280 0 A280 280 0 0 1 280 0" fill="none" w={14} color={C.beige} />
          {[...Array(7)].map((_, i) => {
            const a = Math.PI - (i / 6) * Math.PI;
            return <Ink key={i} t={t} at={13.3 + i * 0.04} w={8} color={C.beige} dur={0.1} d={`M${Math.cos(a) * 240} ${-Math.sin(a) * 240} L${Math.cos(a) * 280} ${-Math.sin(a) * 280}`} />;
          })}
          {q12(t) >= 13.5 && (() => {
            const k = Math.min(1, (q12(t) - 13.5) / 0.5);
            const a = Math.PI - (0.1 + 0.88 * Easing.bezier(0.2, 1.6, 0.5, 1)(k)) * Math.PI;
            return (
              <g>
                <line x1={0} y1={0} x2={Math.cos(a) * 230} y2={-Math.sin(a) * 230} stroke={C.beige} strokeWidth={16} strokeLinecap="round" />
                <circle r={28} fill={C.beige} />
              </g>
            );
          })()}
        </g>
        {q12(t) >= 13.8 && (
          <text x={540} y={1530} fontFamily={AR} fontSize={70} fill={C.beige} textAnchor="middle">ثبات بسرعة</text>
        )}
      </g>
    )}
    {t >= 15.15 && t < 17.25 && (
      // وتثقل على حواسك — a heavy dark cloud presses down on him
      <g>
        <Disc t={t} at={15.15} color={C.brown} cx={540} cy={1300} r={360} />
        <g transform="translate(300 980) scale(1.2)">
          <Man t={t} at={15.2} />
        </g>
        {q12(t) >= 15.6 && (() => {
          const k = Math.min(1, (q12(t) - 15.6) / 0.35);
          const y = -200 + k * 330;
          return (
            <g transform={`translate(540 ${y})`}>
              <path d="M-260 760 Q-300 660 -200 640 Q-190 560 -90 580 Q-40 500 50 560 Q140 520 180 610 Q290 610 270 720 Q300 790 200 790 L-200 790 Q-290 800 -260 760 Z" fill="#3A2A28" stroke={INK} strokeWidth={8} />
              <text x={0} y={720} fontFamily={AR} fontSize={70} fill={C.beige} textAnchor="middle">ثقيل</text>
            </g>
          );
        })()}
        <Zig t={t} at={16.1} x={300} y={1110} r={-50} />
        <Zig t={t} at={16.2} x={780} y={1110} r={50} />
      </g>
    )}
    {t >= 25.0 && t < 27.2 && (
      // واختار دايم — one good bottle picked out of a grey row
      <g>
        <Disc t={t} at={25.0} color={C.red} cx={540} cy={1270} r={380} />
        <Ink t={t} at={25.05} d="M160 1500 L920 1500" w={12} color={C.beige} />
        {[0, 1, 3].map((i) => (
          <g key={i} transform={`translate(${190 + i * 190} 1250)`}>
            <Ink t={t} at={25.1 + i * 0.06} d="M30 0 L70 0 L70 30 L30 30 Z" fill="#9A9A9A" w={5} />
            <Ink t={t} at={25.15 + i * 0.06} d="M0 36 L100 36 L100 250 L0 250 Z" fill="#CFCAC2" w={6} />
          </g>
        ))}
        {(() => {
          const k = p(q12(t), 25.6, 0.4, Easing.bezier(0.3, 1.4, 0.5, 1));
          return (
            <g transform={`translate(0 ${-k * 170})`}>
              <g transform="translate(270 1212) scale(0.8)">
                <Bottle t={t} at={25.2} />
              </g>
            </g>
          );
        })()}
        <Sparkles2 t={t} at={26.0} />
      </g>
    )}
    {t >= 27.2 && t < 29.0 && (
      // عطر يحترم حواسك — a calm nose, soft swirls, a small heart
      <g>
        <Disc t={t} at={27.2} color={C.brown} cx={540} cy={1260} r={370} />
        <g transform="translate(340 950)">
          <Ink t={t} at={27.25} d="M200 50 Q190 210 120 290 Q92 330 150 342 Q176 380 200 350 Q224 380 250 342 Q308 330 280 290 Q210 210 200 50 Z" fill={FILL} w={9} />
        </g>
        <Ink t={t} at={27.5} color={C.beige} w={10} d="M160 1420 Q260 1380 330 1330 q 40 -30 90 -20" />
        <Ink t={t} at={27.6} color={C.beige} w={10} d="M920 1420 Q820 1380 750 1330 q -40 -30 -90 -20" />
        <g transform="translate(540 1520)">
          <Ink t={t} at={27.9} d="M0 40 C -70 -10 -60 -70 -20 -70 C 0 -70 0 -50 0 -40 C 0 -50 0 -70 20 -70 C 60 -70 70 -10 0 40 Z" fill={C.beige} w={6} />
        </g>
        <Label t={t} at={27.8} x={540} y={830} text="مرتاحة" />
      </g>
    )}
    {t >= 36.8 && t < 39.0 && (
      // يعطيك فوحان وثبات عالي — a bottle breathing out soft swirls
      <g>
        <Disc t={t} at={36.8} color={C.brown} cx={540} cy={1270} r={380} />
        <g transform="translate(300 1020) scale(1.2)">
          <Bottle t={t} at={36.85} />
        </g>
        <Scent t={t} at={37.1} x={540} y={1110} color={C.beige} n={3} />
        <Label t={t} at={37.3} x={540} y={790} text="فوحان" />
        {q12(t) >= 38.0 && (
          <text x={540} y={1590} fontFamily={AR} fontSize={70} fill={C.beige} textAnchor="middle">ثبات عالي</text>
        )}
      </g>
    )}
    {t >= 39.0 && t < 41.2 && (
      // وبدون ما يتعبك — calm, light, ticked
      <g>
        <Disc t={t} at={39.0} color={C.red} cx={540} cy={1300} r={360} />
        <g transform="translate(300 980) scale(1.2)">
          <Man t={t} at={39.05} />
        </g>
        <Scent t={t} at={39.6} x={860} y={1320} color={C.beige} n={2} />
        <Ink t={t} at={40.0} dur={0.25} w={22} color={C.beige} d="M140 1000 L200 1070 L320 900" />
        <Label t={t} at={40.1} x={860} y={850} text="مرتاح" />
      </g>
    )}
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
      <Sequence durationInFrames={sec(END_AT)}>
        <StoryFrom offset={SHIFT} />
      </Sequence>
      <Sequence from={sec(END_AT)} durationInFrames={sec(FINAL_AT - END_AT)}>
        <EndCard />
      </Sequence>
      <Sequence from={sec(FINAL_AT)}>
        <Final />
      </Sequence>
      <Wipe at={END_AT} color={C.brown} />
      <Wipe at={FINAL_AT} color={C.red} />

      <Audio src={staticFile('media/vo.wav')} volume={cfg.voVolume} />
      {/* a very soft click on every caption row */}
      {cfg.clickOn &&
        rowTimes()
          .filter((x) => x >= 0 && x < END_AT)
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

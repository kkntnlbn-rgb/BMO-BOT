import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, interpolateColors, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Boil, EDGE, FILL, INK, Ink, PaperDefs} from './Drawings';
import {C, Panel, applyCfg, cfg, hexA} from './config';

/* ───────── عقد الوفاء — wood doors & décor, in the Mouge / Siyaq paper style ───────── */
const AR = 'Panorama Naskh';
const EN = 'Amiri';
loadFont({family: AR, url: staticFile('fonts/PanoramaNaskh-Regular.otf')});
loadFont({family: EN, url: staticFile('fonts/Amiri-Regular.ttf'), weight: '400'});
loadFont({family: EN, url: staticFile('fonts/Amiri-Bold.ttf'), weight: '700'});

export const W = 1080;
export const H = 1920;
export const FPS = 30;
/** story clock = real clock (the voice keeps its natural pace; only the long pauses are tightened) */
export const F = 1; // the voice keeps its natural pace
export const DURATION = 34.0;
const sec = (s: number) => Math.round(s * FPS);
const useT = () => useCurrentFrame() / useVideoConfig().fps;
/** story clock (scene timings below are written on it) */
const useST = () => useT() / F;
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
/** paper / stop-motion feel: quantise motion time to 12fps */
const q12 = (t: number) => Math.floor(t * cfg.stopMotionFps) / cfg.stopMotionFps;

const VO_AT = 0;
const SHIFT = 0;
const BRAND_AT = 29.4; // «عقد الوفاء» — the doors of the crest swing open
const END_AT = 30.74; // «غرفتك تستاهل» — logo + WhatsApp
const BRAND_END = END_AT;

/* ───────── voice-over windows (pauses measured in vo.wav) → captions ───────── */
const WIN = (i: number): [number, number, string] => {
  const l = cfg.lines[i];
  return [l.start / F, l.end / F, l.text.trim()]; // panel times are real seconds
};
type Word = {w: string; t: number};
/** real word starts from the transcript (+0.06 s lead-in); used when the line's word count is unchanged */
const WT: number[][] = [
  [0.0, 0.5, 0.82, 1.3], [2.06, 2.72, 2.86], [3.62, 4.32, 4.88, 5.04], [5.6, 5.92, 6.22], [6.96, 7.34], [7.9, 8.16, 8.36, 8.58],
  [9.34, 9.74], [10.38, 10.96, 11.14], [11.74, 12.14, 12.42], [13.04], [13.82, 14.6, 15.2], [15.84, 16.34, 16.94, 17.58],
  [18.5, 18.98, 19.42, 19.6, 19.9], [20.58, 20.82, 21.34, 21.56], [23.16, 23.88, 24.02, 24.38], [24.8, 24.92, 25.04],
  [26.1, 26.5, 27.16, 27.68, 27.88], [28.4, 28.74, 28.92, 29.06], [29.52, 30.12], [30.82, 31.46],
].map((r) => r.map((x) => x + 0.06));
/** words timed across the window by length; «|» in the text breaks the row */
const words = (i: number): Word[] => {
  const [a, b, s] = WIN(i);
  const ws = s.split(/\s+/).filter(Boolean);
  const tot = ws.reduce((n, w) => n + (w === '|' ? 0 : w.length), 0);
  let acc = 0;
  const real = WT[i];
  let k = 0;
  const exact = real && real.length === ws.filter((w) => w !== '|').length;
  return ws.map((w) => {
    const t = exact ? (w === '|' ? real[Math.min(k, real.length - 1)] : real[k++]) : VO_AT + a + ((b - a) * acc) / tot;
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
  {small: [3], big: [4, 5]},
  {small: [6], big: [7]},
  {small: [8], big: [9]},
  {small: [10], big: [11]},
  {small: [12], big: [13]},
  {small: [14], big: [15]},
  {small: [16], big: [17]},
  {small: [18], big: [19]},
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
    {cfg.showWordmark && <Img src={staticFile(`brand/text-${light ? 'cream' : 'brown'}.png`)} style={{position: 'absolute', right: 64, top: 96, width: 150}} />}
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
/* ───────── real work inside the card (hard cuts on the voice) ───────── */
// Al-Wafaa's own work only ever shows up on the good side of the story.
// [start, length, photo, push-in origin, zoom]
const PHOTOS: [number, number, string, string, number][] = [
  [10.9, 0.84, 'factory', '40% 55%', 1.04], // للمصنع
  [15.8, 0.54, 'headwall', '35% 55%', 1.1], // خلفية
  [16.34, 0.6, 'bed', '30% 70%', 1.1], // سرير
  [16.94, 0.64, 'wardrobe', '55% 50%', 1.05], // دولاب
  [17.58, 0.92, 'stool', '50% 60%', 1.05], // تسريحة
  [23.1, 2.94, 'maps', '50% 50%', 1.0], // وتقييمنا في قوقل ماب ٤،٩ — the real listing
];
/** [start, length, clip, from] */
const CLIPS: [number, number, string, number][] = [
  [13.78, 2.02, 'room', 0.2], // وهذي نفس الغرفة
  [18.46, 2.1, 'dance', 0.2], // كلها تفصيل على مقاس غرفتك — a happy little dance
];
const inCard = (t: number) => [...PHOTOS, ...CLIPS].some(([a, l]) => t >= a && t < a + l);
const inBrand = (t: number) => t >= BRAND_AT && t < BRAND_END;
/** paper: normal → hot summer tint on «أول صيف» → back to normal */
const paperAt = (t: number) => interpolateColors(t, [5.4, 5.7, 9.1, 9.3], [C.paper, cfg.cold, cfg.cold, C.paper]);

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
          {CLIPS.map(([a, l, src, f], i) => (
            <Clip key={i} src={src} at={a} len={l} from={f} />
          ))}
          {PHOTOS.map(([a, l, src, o, z]) => {
            if (t < a || t >= a + l) return null;
            const k = (t - a) / l;
            return (
              <AbsoluteFill key={a}>
                <Img src={staticFile(`photos/${src}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(.95) contrast(1.04)', transform: src === 'maps' ? undefined : `scale(${z + k * 0.08})`, transformOrigin: o}} />
              </AbsoluteFill>
            );
          })}
        </Card>
      )}
      {!card && !brand && !end && <DrawScenes t={t} />}
      {brand && <BrandScene t={t} />}
      {end && <EndCard t={t} />}
      <Captions light={end} />
    </AbsoluteFill>
  );
};

/* ───────── wood palette ───────── */
const WOOD = '#B98552';
const WOOD_D = '#8A5A2B';
const FACE = '#F1ECE3'; // painted door face
const MDF = '#C9A57A'; // what shows under cheap paint
const LINE = 'rgba(34,13,12,.4)';
const CHEAP = '#D2CDC4'; // a generic flat door, grey-beige // soft pencil line on paper

/** a panel door in ink: frame, two raised panels, lever handle; optional peel / shine / warp */
const DoorInk: React.FC<{t: number; at: number; x: number; top: number; w?: number; h?: number; face?: string; peel?: number; shine?: number; id: string; dur?: number; cheap?: boolean}> = ({
  t, at, x, top, w = 300, h = 620, face: face0 = FACE, peel, shine, id, dur = 0.4, cheap,
}) => {
  // «cheap» = a generic flat grey door with a round knob — never Al-Wafaa's panel design
  const face = cheap ? CHEAP : face0;
  const L = x - w / 2, R = x + w / 2, B = top + h;
  const tq = q12(t);
  const pw = w - 70;
  const patches = Array.from({length: 8}, (_, i) => ({
    cx: L + 40 + random(id + 'px' + i) * (w - 80),
    cy: top + 50 + random(id + 'py' + i) * (h - 100),
    r: 22 + random(id + 'pr' + i) * 26,
    at: (peel ?? 0) + i * 0.07,
  }));
  const blob = (cx: number, cy: number, r: number, sd: string) => {
    let d = '';
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      const rr = r * (0.6 + random(sd + k) * 0.6);
      d += `${k ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)} `;
    }
    return d + 'Z';
  };
  const sh = shine !== undefined ? p(t, shine, 0.5, inOut) : 0;
  return (
    <g>
      <defs>
        <clipPath id={'leaf' + id}>
          <rect x={L} y={top} width={w} height={h} />
        </clipPath>
      </defs>
      {/* frame */}
      <Ink t={t} at={at} dur={dur} d={`M${L - 26} ${B} L${L - 26} ${top - 26} L${R + 26} ${top - 26} L${R + 26} ${B}`} fill={cheap ? '#8F8A82' : WOOD_D} w={8} />
      <Ink t={t} at={at + 0.05} dur={dur} d={`M${L} ${top} L${R} ${top} L${R} ${B} L${L} ${B} Z`} fill={face} w={8} />
      {/* raised panels */}
      {!cheap && [{y: top + 40, hh: h * 0.44}, {y: top + 80 + h * 0.44, hh: h * 0.44 - 80}].map((pn, i) => (
        <g key={i}>
          <Ink t={t} at={at + 0.15 + i * 0.05} dur={dur} d={`M${L + 35} ${pn.y} L${L + 35 + pw} ${pn.y} L${L + 35 + pw} ${pn.y + pn.hh} L${L + 35} ${pn.y + pn.hh} Z`} w={4} color={LINE} />
          <Ink t={t} at={at + 0.2 + i * 0.05} dur={dur} d={`M${L + 52} ${pn.y + 17} L${L + 18 + pw} ${pn.y + 17} L${L + 18 + pw} ${pn.y + pn.hh - 17} L${L + 52} ${pn.y + pn.hh - 17} Z`} w={3} color={LINE} />
        </g>
      ))}
      {/* lever handle */}
      {!cheap && <Ink t={t} at={at + 0.3} dur={0.2} d={`M${R - 34} ${top + h * 0.52} L${R - 78} ${top + h * 0.52}`} w={9} />}
      {tq >= at + 0.3 && <circle cx={R - 34} cy={top + h * 0.52} r={cheap ? 16 : 11} fill={cheap ? '#A9A49B' : cfg.gold} stroke={EDGE} strokeWidth={2.5} filter="url(#pp)" />}
      {/* paint peeling off in patches + flakes dropping */}
      {peel !== undefined && (
        <g clipPath={`url(#leaf${id})`}>
          {patches.map((pt, i) =>
            tq >= pt.at ? <path key={i} d={blob(pt.cx, pt.cy, pt.r * Math.min(1, 0.5 + (tq - pt.at) * 2), id + 'b' + i)} fill={MDF} stroke={EDGE} strokeWidth={2.5} filter="url(#pp)" /> : null,
          )}
          {tq >= peel + 0.4 && <path d={`M${L + w * 0.3} ${top} l 14 70 l -18 60 l 20 80`} fill="none" stroke={INK} strokeWidth={4} />}
        </g>
      )}
      {peel !== undefined &&
        patches.map((pt, i) => {
          const f = tq - pt.at;
          if (f < 0 || f > 1.2) return null;
          return <path key={'f' + i} d="M0 0 L22 6 L8 20 Z" fill={face} stroke={EDGE} strokeWidth={2.5} filter="url(#pp)" transform={`translate(${pt.cx + f * 30} ${pt.cy + f * f * 420}) rotate(${f * 300 + i * 40})`} />;
        })}
      {/* a gloss sweep */}
      {sh > 0 && sh < 1 && (
        <g clipPath={`url(#leaf${id})`}>
          <path d={`M${L - 160 + sh * (w + 320)} ${top - 20} l 90 0 l -180 ${h + 40} l -90 0 Z`} fill="#fff" opacity={0.7} />
        </g>
      )}
    </g>
  );
};
const Label: React.FC<{t: number; at: number; x: number; y: number; text: string; size?: number; color?: string}> = ({t, at, x, y, text, size = 72, color = INK}) =>
  q12(t) >= at ? (
    <text x={x} y={y} fontFamily={AR} fontSize={size} fill={color} textAnchor="middle" style={{WebkitTextStroke: '1.4px ' + color}}>
      {text}
    </text>
  ) : null;
/** a stop-motion «stamp» pop */
const Pop: React.FC<{t: number; at: number; x: number; y: number; s?: number; r?: number; children: React.ReactNode}> = ({t, at, x, y, s = 1, r = 0, children}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const k = tq < at + 1 / 12 ? 1.15 : 1;
  const jit = 0;
  return <g transform={`translate(${x} ${y}) rotate(${r + jit}) scale(${s * k})`}>{children}</g>;
};
const Sparkles: React.FC<{t: number; at: number; n?: number; x0?: number; x1?: number; y0?: number; y1?: number}> = ({t, at, n = 8, x0 = 120, x1 = 960, y0 = 900, y1 = 1700}) => {
  const tq = q12(t);
  if (tq < at) return null;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        if (Math.floor(tq * 6 + i) % 3 === 0) return null;
        const x = x0 + random('spx' + i + x0) * (x1 - x0), y = y0 + random('spy' + i + y0) * (y1 - y0);
        return <path key={i} transform={`translate(${x} ${y}) scale(${0.6 + random('sps' + i) * 0.6})`} d="M0 -34 Q5 -5 34 0 Q5 5 0 34 Q-5 5 -34 0 Q-5 -5 0 -34 Z" fill={cfg.gold} stroke={EDGE} strokeWidth={2.5} filter="url(#pp)" />;
      })}
    </g>
  );
};
/** wood grain lines inside a box */
const Grain: React.FC<{x: number; y: number; w: number; h: number; n?: number; c?: string; seed: string}> = ({x, y, w, h, n = 7, c = WOOD_D, seed}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const yy = y + ((i + 0.5) / n) * h;
      const a = (random(seed + i) - 0.5) * 30;
      return <path key={i} d={`M${x + 8} ${yy} q ${w * 0.25} ${a} ${w * 0.5} 0 t ${w * 0.5 - 16} 0`} fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" />;
    })}
  </g>
);
/* tools (≈200px box around 0,0) */
const Hammer: React.FC<{t: number; at: number}> = ({t, at}) => (
  <g>
    <Ink t={t} at={at} d="M-12 -40 L12 -40 L14 110 L-14 110 Z" fill={WOOD} w={7} />
    <Ink t={t} at={at + 0.08} d="M-80 -90 L60 -90 L60 -40 L-80 -40 Z M60 -84 Q100 -100 92 -60 L60 -50" fill="#9AA3AA" w={7} />
  </g>
);
const Saw: React.FC<{t: number; at: number}> = ({t, at}) => {
  let teeth = 'M-90 40';
  for (let i = 0; i < 9; i++) teeth += ` l 10 14 l 10 -14`;
  return (
    <g>
      <Ink t={t} at={at} d="M-90 40 L-90 -10 L110 -40 L110 -10 L90 40 Z" fill="#C6CDD2" w={7} />
      <Ink t={t} at={at + 0.08} d={teeth} w={4} />
      <Ink t={t} at={at + 0.1} d="M110 -40 L170 -50 Q190 -10 170 20 L110 -10 Z" fill={WOOD} w={7} />
    </g>
  );
};
const Tape: React.FC<{t: number; at: number}> = ({t, at}) => (
  <g>
    <Ink t={t} at={at} d="M-70 -70 L70 -70 L70 70 L-70 70 Z" fill={cfg.gold} w={7} />
    <Ink t={t} at={at + 0.08} d="M0 -38 A38 38 0 1 1 -0.1 -38 Z" fill={FACE} w={6} />
    <Ink t={t} at={at + 0.12} d="M70 46 L190 46 L190 70 L70 70" fill="#F3D98A" w={6} />
    {q12(t) >= at + 0.2 && [100, 120, 140, 160, 180].map((x) => <path key={x} d={`M${x} 46 l 0 ${x % 40 === 0 ? 14 : 8}`} stroke={INK} strokeWidth={3} />)}
  </g>
);
const Pencil: React.FC<{t: number; at: number}> = ({t, at}) => (
  <g>
    <Ink t={t} at={at} d="M-100 20 L80 -40 L96 -8 L-84 52 Z" fill="#E8B04B" w={7} />
    <Ink t={t} at={at + 0.08} d="M80 -40 L130 -40 L96 -8 Z" fill={FILL} w={6} />
  </g>
);
const Sun: React.FC<{t: number; at: number}> = ({t, at}) => {
  const tq = q12(t);
  const step = Math.floor(Math.max(0, tq - at) * 6) * 7.5;
  return (
    <g>
      <g transform={`rotate(${step})`}>
        {Array.from({length: 12}, (_, i) => (
          <g key={i} transform={`rotate(${i * 30})`}>
            <Ink t={t} at={at + 0.1 + i * 0.02} dur={0.2} d="M0 -250 L26 -200 L-26 -200 Z" fill={cfg.gold} w={6} />
          </g>
        ))}
      </g>
      <Ink t={t} at={at} dur={0.3} d="M0 -170 A170 170 0 1 1 -0.1 -170 Z" fill="#F2B544" w={9} />
      {tq >= at + 0.35 && (
        <g>
          <circle cx={-55} cy={-20} r={14} fill={INK} />
          <circle cx={55} cy={-20} r={14} fill={INK} />
          <path d="M-60 50 Q0 90 60 50" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <circle cx={-90} cy={30} r={20} fill="#E07A4F" opacity={0.6} />
          <circle cx={90} cy={30} r={20} fill="#E07A4F" opacity={0.6} />
        </g>
      )}
    </g>
  );
};

/* ───────── bedroom pieces ───────── */
const WALL = '#E4DDD0';
const WALNUT = '#6B4226';
const TRIM = '#5E6B45';
const RD = '#9A3B2A';
const R = (x: number, y: number, w: number, h: number) => `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`;
/** a bed seen from the foot: upholstered headboard, mattress, base with a green trim */
const Bed: React.FC<{t: number; at: number; x: number; w?: number; floor?: number}> = ({t, at, x, w = 520, floor = 1720}) => (
  <g>
    <Ink t={t} at={at} d={R(x - w / 2 + 30, floor - 330, w - 60, 200)} fill="#C9C5BD" />
    <Ink t={t} at={at + 0.06} d={R(x - w / 2, floor - 130, w, 130)} fill="#DCD5C7" />
    <Ink t={t} at={at + 0.1} d={R(x - w / 2 + 12, floor - 190, w - 24, 66)} fill="#FBF8F2" />
    <Ink t={t} at={at + 0.14} d={R(x - w / 2, floor - 70, w, 16)} fill={TRIM} />
  </g>
);
const Wall: React.FC<{t: number; at: number; color?: string}> = ({t, at, color = WALL}) => (
  <g>
    <Ink t={t} at={at} d={R(140, 940, 800, 780)} fill={color} />
    <Ink t={t} at={at} d="M60 1720 L1020 1720" w={10} />
  </g>
);
const Slats: React.FC<{t: number; at: number; step?: number}> = ({t, at, step = 0.06}) => (
  <g>
    {Array.from({length: 8}, (_, i) => (
      <g key={i}>
        <Ink t={t} at={at + i * step} d={R(140 + i * 100, 1180, 100, 540)} fill={i % 2 ? WALNUT : '#7A4C2C'} />
        {q12(t) >= at + i * step && <Grain x={140 + i * 100} y={1180} w={100} h={540} n={5} c="#4E2E18" seed={'sl' + i} />}
      </g>
    ))}
    {q12(t) >= at + 8 * step && <rect x={140} y={1166} width={800} height={14} fill="#FFE9B8" style={{filter: 'drop-shadow(0 0 14px #FFD98A)'}} />}
  </g>
);

/* ───────── hand-drawn scenes ───────── */
const DrawScenes: React.FC<{t: number}> = ({t}) => {
  const tq = q12(t);
  const w = (i: number, k: number) => wordAt(i, k);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <PaperDefs />
      <g transform="translate(540 1760) scale(1.2) translate(-540 -1760)">
      {t < w(3, 0) - 0.1 && (
        // غرفة نومك تحسها عادية… المشكلة مو بالسرير، المشكلة بالجدار اللي وراه
        <Boil t={t} seed="d1">
          <Wall t={t} at={-1} />
          <Bed t={t} at={-1} x={540} />
          {tq >= w(2, 1) && <rect x={160} y={960} width={760} height={420} rx={10} fill="none" stroke={RD} strokeWidth={9} strokeDasharray="34 20" />}
          {tq < w(2, 1) && <Label t={t} at={w(0, 3)} x={540} y={1150} text="عادية" size={86} color="#8F8A82" />}
          {tq >= w(1, 0) && (
            <Pop t={t} at={tq < w(2, 1) ? w(1, 0) : w(2, 1)} x={tq < w(2, 1) ? 620 : 640} y={tq < w(2, 1) ? 1480 : 1110} r={-8}>
              <circle r={100} fill="#FFF8E8" fillOpacity={0.35} stroke={INK} strokeWidth={9} />
              <path d="M72 72 L150 150" stroke={INK} strokeWidth={24} strokeLinecap="round" />
            </Pop>
          )}
          <Label t={t} at={w(2, 1)} x={380} y={1160} text="الجدار" size={80} color={RD} />
        </Boil>
      )}
      {t >= w(3, 0) - 0.1 && t < w(6, 0) - 0.1 && (
        // كانت غرفة عميلنا: جدار فاضي، ولا فيه روح بالغرفة
        <Boil t={t} seed="d2">
          <Wall t={t} at={w(3, 0) - 1} color="#DAD4C8" />
          <Bed t={t} at={w(3, 0) - 1} x={540} w={440} />
          {tq >= w(4, 1) && <path d="M140 940 L260 1060 M140 1000 L240 1030 M200 940 L240 1040 M170 990 Q200 980 205 950 M180 1020 Q225 1010 230 975" fill="none" stroke="#8F8A82" strokeWidth={3} />}
          <Pop t={t} at={w(4, 1)} x={600} y={1110} r={-8}>
            <rect x={-150} y={-70} width={300} height={130} rx={14} fill="none" stroke={RD} strokeWidth={9} />
            <text y={30} fontFamily={AR} fontSize={84} fill={RD} textAnchor="middle">فاضي</text>
          </Pop>
          <Ink t={t} at={w(5, 2)} dur={0.5} d="M180 1300 L420 1300 L440 1270 L460 1330 L480 1300 L900 1300" w={8} color={RD} />
        </Boil>
      )}
      {t >= w(6, 0) - 0.1 && t < 10.9 && (
        // أخذنا المقاس، ورجعنا فيه…
        <Boil t={t} seed="d3">
          <Wall t={t} at={w(6, 0) - 1} />
          <Ink t={t} at={w(6, 1)} dur={0.3} d="M170 1010 L910 1010 M170 985 L170 1035 M910 985 L910 1035" w={7} color={RD} />
          <Label t={t} at={w(6, 1) + 0.25} x={540} y={985} text="٣٢٠ سم" size={66} color={RD} />
          <Ink t={t} at={w(6, 1) + 0.15} dur={0.3} d="M890 1060 L890 1700 M865 1060 L915 1060 M865 1700 L915 1700" w={7} color={RD} />
          <Pop t={t} at={w(6, 0)} x={330} y={1560} s={0.9}><Tape t={t} at={-1} /></Pop>
          <Pop t={t} at={w(7, 0)} x={560} y={1330} r={-4}>
            <rect x={-200} y={-150} width={400} height={300} rx={8} fill="#2F5D8A" stroke={EDGE} strokeWidth={2.5} filter="url(#pp)" />
            {[-100, 0, 100].map((x) => <path key={x} d={`M${x} -140 L${x} 140`} stroke="#9EC0E0" strokeWidth={2} />)}
            {[-75, 0, 75].map((y) => <path key={y} d={`M-190 ${y} L190 ${y}`} stroke="#9EC0E0" strokeWidth={2} />)}
            <path d="M-150 100 L-150 -90 L150 -90 L150 100 M-150 -40 L150 -40" fill="none" stroke="#fff" strokeWidth={6} />
          </Pop>
        </Boil>
      )}
      {t >= 11.7 && t < w(10, 0) - 0.1 && (
        // وبعد مدة قصيرة… ركّبنا
        <Boil t={t} seed="d4">
          <Wall t={t} at={10} />
          {tq < w(9, 0) ? (
            <g transform="translate(540 1300)">
              <Ink t={t} at={11.6} d="M0 -190 A190 190 0 1 1 -0.1 -190 Z" fill={FACE} w={10} />
              {[0, 1, 2, 3].map((i) => <path key={i} d="M0 -165 L0 -140" stroke={INK} strokeWidth={8} transform={`rotate(${i * 90})`} />)}
              <path d="M0 0 L0 -130" stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${Math.max(0, tq - 11.74) * 600})`} />
              <path d="M0 0 L70 0" stroke={RD} strokeWidth={12} strokeLinecap="round" transform={`rotate(${Math.max(0, tq - 11.74) * 60})`} />
              <circle r={14} fill={INK} />
            </g>
          ) : (
            <g>
              <Slats t={t} at={w(9, 0)} />
              <Bed t={t} at={w(9, 0) + 0.3} x={540} />
              <Pop t={t} at={w(9, 0)} x={880} y={1040} r={20} s={0.8}><Hammer t={t} at={-1} /></Pop>
              <Sparkles t={t} at={w(9, 0) + 0.45} n={6} x0={160} x1={920} y0={1000} y1={1500} />
            </g>
          )}
        </Boil>
      )}
      {t >= 20.5 && t < 23.1 && (
        // من مصنعنا من ١٩٨٢
        <Boil t={t} seed="d5">
          <Ink t={t} at={19} d="M60 1720 L1020 1720" w={10} />
          <Ink t={t} at={19} d="M180 1720 L180 1300 L330 1200 L330 1300 L480 1200 L480 1300 L630 1200 L630 1300 L780 1200 L780 1300 L900 1300 L900 1720 Z" fill="#D9C3A0" />
          <Ink t={t} at={19} d={R(760, 1020, 70, 200)} fill="#A8754A" />
          <Ink t={t} at={19} d={R(470, 1520, 140, 200)} fill={WOOD_D} />
          {[250, 690].map((x) => <Ink key={x} t={t} at={19} d={R(x, 1420, 120, 90)} fill="#FFF3D6" />)}
          <Ink t={t} at={19} d={R(400, 1340, 280, 120)} fill={C.red} />
          <image href={staticFile('brand/text-cream.png')} x={420} y={1352} width={240} height={96} preserveAspectRatio="xMidYMid meet" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${795 + i * 10} ${1000 - (((tq - 20.5) * 80 + i * 60) % 180)} q 30 -30 0 -60 t 0 -60`} fill="none" stroke="#A8A29A" strokeWidth={9} strokeLinecap="round" />
          ))}
          <Pop t={t} at={w(13, 3)} x={300} y={1060} r={-12}>
            <circle r={140} fill="#FBF6EC" stroke={RD} strokeWidth={11} />
            <circle r={116} fill="none" stroke={RD} strokeWidth={4} />
            <text y={-30} fontFamily={AR} fontSize={52} fill={RD} textAnchor="middle">منذ</text>
            <text y={58} fontFamily={AR} fontSize={92} fill={RD} textAnchor="middle">١٩٨٢</text>
          </Pop>
        </Boil>
      )}
      {t >= 26.04 && t < BRAND_AT && (
        // صوّر غرفتك ورسلها لنا واتساب، ونقول لك وش يناسبها
        <Boil t={t} seed="d7">
          <Ink t={t} at={25} d="M380 940 Q340 940 340 980 L340 1700 Q340 1740 380 1740 L700 1740 Q740 1740 740 1700 L740 980 Q740 940 700 940 Z" fill={INK} />
          <rect x={364} y={990} width={352} height={700} rx={10} fill="#FBF6EC" />
          {tq < w(16, 2) ? (
            <g>
              <rect x={384} y={1060} width={312} height={420} fill={WALL} />
              {Array.from({length: 6}, (_, i) => <rect key={i} x={384 + i * 52} y={1240} width={52} height={240} fill={i % 2 ? WALNUT : '#7A4C2C'} />)}
              <rect x={460} y={1330} width={160} height={150} fill="#DCD5C7" />
              <circle cx={540} cy={1590} r={50} fill="#fff" stroke={INK} strokeWidth={8} />
              {tq >= w(16, 0) + 0.2 && tq < w(16, 0) + 0.4 && <rect x={364} y={990} width={352} height={700} fill="#fff" />}
            </g>
          ) : (
            <g>
              <rect x={364} y={990} width={352} height={90} fill="#25A35A" />
              <circle cx={410} cy={1035} r={24} fill="#DCF8C6" />
              <rect x={450} y={1022} width={130} height={22} rx={8} fill="#DCF8C6" />
              <Pop t={t} at={w(16, 2)} x={600} y={1220}>
                <rect x={-100} y={-100} width={200} height={190} rx={14} fill="#DCF8C6" stroke={EDGE} strokeWidth={2} />
                <rect x={-88} y={-88} width={176} height={140} fill={WALNUT} />
                <path d="M30 70 l12 12 l22 -24 M50 70 l12 12 l22 -24" fill="none" stroke="#34B7F1" strokeWidth={5} />
              </Pop>
              <Pop t={t} at={w(17, 0)} x={470} y={1440}>
                <rect x={-90} y={-50} width={210} height={100} rx={18} fill="#fff" stroke={EDGE} strokeWidth={2} />
                {tq < w(17, 3) ? (
                  [0, 1, 2].map((i) => <circle key={i} cx={-30 + i * 40} cy={0} r={11} fill={Math.floor(tq * 6) % 3 === i ? INK : '#AAA'} />)
                ) : (
                  <g>
                    <rect x={-66} y={-22} width={160} height={14} rx={6} fill="#BBB" />
                    <rect x={-66} y={6} width={110} height={14} rx={6} fill="#BBB" />
                  </g>
                )}
              </Pop>
            </g>
          )}
          <Pop t={t} at={w(16, 4)} x={850} y={1050} r={10}>
            <circle r={78} fill="#25A35A" stroke={EDGE} strokeWidth={3} filter="url(#pp)" />
            <path d="M-26 -36 Q-32 -32 -30 -20 Q-26 -2 -10 10 Q2 18 10 12 L13 6 L2 -2 L-4 3 Q-14 -2 -20 -14 L-15 -20 L-21 -36 Z" fill="#fff" transform="scale(1.6) translate(8 6)" />
          </Pop>
        </Boil>
      )}
      </g>
    </svg>
  );
};

/* ───────── «عقد الوفاء» reveal: the crest's own doorway — its two leaves swing open on the logo ───────── */
const BrandScene: React.FC<{t: number}> = ({t}) => {
  const A = BRAND_AT;
  const tq = q12(t);
  const openAt = wordAt(18, 0) - 0.04; // «عقد»
  const k = 1 - p(tq, openAt, 0.33, Easing.bezier(0.5, 0, 0.3, 1)); // leaf width 1 → 0
  const logoAt = wordAt(18, 1) - 0.04; // «الوفاء»
  const land = tq >= logoAt;
  const hit = tq >= logoAt && tq < logoAt + 1 / 12 ? 1 : 0;
  const X0 = 250, X1 = 830, Y0 = 1060, Y1 = 1760, MID = 540;
  const leaf = (side: -1 | 1) => {
    const w = (MID - X0) * k;
    if (w < 2) return null;
    const x = side < 0 ? X0 : X1 - w;
    return (
      <g>
        <rect x={x} y={Y0} width={w} height={Y1 - Y0} fill={C.red} stroke={EDGE} strokeWidth={2.5} filter="url(#pp)" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={x + w * 0.18} y={Y0 + 90 + i * 150} width={w * 0.64} height={70} fill={C.beige} opacity={0.9} />
        ))}
        {k > 0.6 && <circle cx={side < 0 ? x + w - 28 : x + 28} cy={(Y0 + Y1) / 2} r={11} fill={cfg.gold} stroke={EDGE} strokeWidth={2.5} filter="url(#pp)" />}
      </g>
    );
  };
  const chips = Array.from({length: 14}, (_, i) => {
    const a = (i / 14) * Math.PI * 2 + random('ca' + i) * 0.4;
    const r = 340 + random('cr' + i) * 120;
    return {x: 540 + Math.cos(a) * r, y: 1360 + Math.sin(a) * r * 0.8, rot: random('co' + i) * 360, at: logoAt + (i % 4) * 0.03, c: [WOOD, cfg.gold, WOOD_D, C.beige][i % 4]};
  });
  return (
    <AbsoluteFill style={{transform: `translateY(${hit * 3}px)`}}>
      <Paper color={cfg.warm} />
      <Chrome />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <PaperDefs />
        {/* light behind the opening */}
        {k < 1 && (
          <g>
            {Array.from({length: 10}, (_, i) => (
              <path key={i} d={`M540 1400 L${540 + Math.cos((i / 10) * Math.PI * 2 + tq) * 900} ${1400 + Math.sin((i / 10) * Math.PI * 2 + tq) * 900} L${540 + Math.cos(((i + 0.4) / 10) * Math.PI * 2 + tq) * 900} ${1400 + Math.sin(((i + 0.4) / 10) * Math.PI * 2 + tq) * 900} Z`} fill={cfg.gold} opacity={0.12} />
            ))}
          </g>
        )}
        {/* the doorway: arch, columns, plinth (drawn on) */}
        <Ink t={t} at={A - 0.02} dur={0.25} d={`M${X0 - 70} ${Y1 + 40} L${X0 - 70} ${Y0 - 40} L${X1 + 70} ${Y0 - 40} L${X1 + 70} ${Y1 + 40}`} fill={FACE} w={9} />
        <Ink t={t} at={A} dur={0.25} d={`M${X0 - 90} ${Y0 - 40} A ${(X1 - X0) / 2 + 90} ${(X1 - X0) / 2 + 30} 0 0 1 ${X1 + 90} ${Y0 - 40}`} w={14} color={C.red} />
        <Ink t={t} at={A + 0.04} dur={0.25} d={`M${X0 - 30} ${Y0 - 40} A ${(X1 - X0) / 2 + 30} ${(X1 - X0) / 2 - 20} 0 0 1 ${X1 + 30} ${Y0 - 40}`} w={10} color={C.red} />
        {[X0 - 46, X1 + 46].map((x) => (
          <Ink key={x} t={t} at={A + 0.06} dur={0.2} d={`M${x - 14} ${Y0 - 20} L${x - 14} ${Y1 + 20} M${x + 14} ${Y0 - 20} L${x + 14} ${Y1 + 20}`} w={8} color={C.red} />
        ))}
        <Ink t={t} at={A + 0.08} dur={0.2} d={`M${X0 - 110} ${Y1 + 40} L${X1 + 110} ${Y1 + 40} L${X1 + 110} ${Y1 + 80} L${X0 - 110} ${Y1 + 80} Z`} fill={C.red} w={7} />
        {/* the opening: logo behind the leaves */}
        <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="#FFF8EA" stroke={EDGE} strokeWidth={2.5} filter="url(#pp)" />
        {land ? (
          <image href={staticFile('brand/logo-brown.png')} x={540 - 170 * (hit ? 1.08 : 1)} y={1150 - (hit ? 20 : 0)} width={340 * (hit ? 1.08 : 1)} height={504 * (hit ? 1.08 : 1)} />
        ) : (
          k < 1 && <image href={staticFile('brand/mark-brown.png')} x={540 - 185} y={1140} width={370} height={446} />
        )}
        {leaf(-1)}
        {leaf(1)}
        {/* wood chips burst when the name lands */}
        {chips.map((b, i) => {
          if (tq < b.at) return null;
          const drift = (tq - b.at) * 40;
          return <path key={i} d="M-20 -8 L22 -14 L18 10 L-16 14 Z" fill={b.c} stroke={EDGE} strokeWidth={2.5} filter="url(#pp)" transform={`translate(${b.x} ${b.y + drift}) rotate(${b.rot + drift * 3}) scale(1.3)`} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── end card: logo, «صوّر الباب اللي تبيه», WhatsApp ───────── */
const EndCard: React.FC<{t: number}> = ({t}) => {
  const A = END_AT;
  const k = p(t, A + 0.1, 0.6, Easing.bezier(0.34, 1.4, 0.64, 1));
  const tq = q12(t);
  const chip = (at: number, icon: React.ReactNode, text: string, y: number, ar?: boolean) =>
    tq >= at && (
      <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${tq < at + 1 / 12 ? 1.06 : 1})`}}>
        <div dir={ar ? 'rtl' : 'ltr'} style={{display: 'flex', alignItems: 'center', gap: 22, background: C.beige, borderRadius: 26, padding: ar ? '10px 22px 16px 40px' : '14px 40px 14px 22px', border: `4px solid ${cfg.gold}`, boxShadow: '0 10px 18px rgba(0,0,0,.25)'}}>
          {icon}
          <div style={{fontFamily: ar ? AR : 'Arial, Helvetica, sans-serif', fontWeight: ar ? 400 : 700, fontSize: ar ? 58 : 54, color: C.red, direction: ar ? 'rtl' : 'ltr'}}>{text}</div>
        </div>
      </div>
    );
  return (
    <AbsoluteFill>
      <Paper color={C.red} />
      {/* wood grain drifting behind */}
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.14}}>
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d={`M -60 ${200 + i * 150} q 150 ${(random('eg' + i) - 0.5) * 80} 300 0 t 300 0 t 300 0 t 300 0`} fill="none" stroke={C.beige} strokeWidth={7} transform={`translate(${((tq * 30) % 300) - 150} 0)`} />
        ))}
      </svg>
      <div style={{position: 'absolute', left: 540 - 190, top: 470, width: 380, height: 563, opacity: Math.min(1, k * 2), transform: `scale(${1.5 - 0.5 * k})`}}>
        <Img src={staticFile('brand/logo-cream.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      </div>
      <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 1090, textAlign: 'center', fontFamily: AR, fontSize: 60, color: C.beige, visibility: t >= A + 0.6 ? 'visible' : 'hidden'}}>
        {cfg.tagline}
      </div>
      {chip(A + 0.35, <svg width={60} height={60} viewBox="0 0 64 64"><rect x={4} y={14} width={56} height={42} rx={10} fill={C.red} /><rect x={20} y={6} width={22} height={12} rx={4} fill={C.red} /><circle cx={32} cy={35} r={12} fill="none" stroke={C.beige} strokeWidth={5} /></svg>, 'صوّر غرفتك ورسلها لنا', 1230, true)}
      {chip(A + 0.6, <svg width={128} height={60} viewBox="0 0 136 64"><g transform="translate(72 0)"><circle cx={32} cy={32} r={30} fill={C.red} /><path d="M22 18 Q18 20 19 27 Q22 38 32 45 Q40 50 45 46 L47 42 L40 37 L36 40 Q30 37 26 30 L29 26 L25 18 Z" fill={C.beige} /></g><svg width={64} height={64} viewBox="0 0 64 64"><circle cx={32} cy={32} r={30} fill="#25A35A" /><path d="M22 18 Q18 20 19 27 Q22 38 32 45 Q40 50 45 46 L47 42 L40 37 L36 40 Q30 37 26 30 L29 26 L25 18 Z" fill="#fff" /></svg></svg>, cfg.phone, 1370)}
      {chip(A + 0.85, <svg width={60} height={60} viewBox="0 0 64 64"><rect x={2} y={2} width={60} height={60} rx={16} fill="#111" /><path d="M36 14 L36 38 A9 9 0 1 1 28 29" fill="none" stroke="#25F4EE" strokeWidth={6} strokeLinecap="round" transform="translate(-2 -1)" /><path d="M36 14 L36 38 A9 9 0 1 1 28 29 M36 14 Q38 24 48 25" fill="none" stroke="#FE2C55" strokeWidth={6} strokeLinecap="round" transform="translate(1 1)" /><path d="M36 14 L36 38 A9 9 0 1 1 28 29 M36 14 Q38 24 48 25" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></svg>, cfg.user, 1500)}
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

import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, interpolateColors, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Boil, EDGE, INK, Ink, PaperDefs, Scent} from './Drawings';
import {C, Panel, applyCfg, cfg, hexA} from './config';
import {Bowl, Character, Key, Ladle, Pose, SpiceJar} from './Cast';

/* ───────── سحاب طابة — بهارات الشربة, in the Mouge / Meraki / Wafaa paper style ───────── */
const AR = 'Panorama Naskh';
loadFont({family: AR, url: staticFile('fonts/PanoramaNaskh-Regular.otf')});

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 42.0;
const sec = (s: number) => Math.round(s * FPS);
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const q12 = (t: number) => Math.floor(t * cfg.stopMotionFps) / cfg.stopMotionFps;

/* ───────── captions (voice windows from the panel, real word starts below) ───────── */
const WT: number[][] = [
  [0, 0.36, 0.52, 0.72], [1.2, 1.54, 1.96], [2.72, 2.94, 3.3, 3.44], [3.9], [4.64, 4.96, 5.54], [6.28, 6.7, 7.08], [7.8, 8.26, 8.52],
  [9.04, 9.4, 9.94, 10.06, 10.56], [11.24, 11.76, 12.18, 12.76], [13.66, 14.2, 14.62, 14.9], [15.64, 15.94, 16.32],
  [17.2, 17.42, 17.86, 18.28, 18.7, 19.04], [19.62, 20.0], [20.36, 20.5], [21.18, 21.7], [22.32, 22.8, 23.5, 24.1, 24.54, 24.62],
  [25.36, 25.68, 26.34, 26.68, 27.08, 27.36], [27.96, 28.24, 28.76, 28.9, 29.16], [29.66, 30.06, 30.26], [30.74, 30.88, 31.02],
  [31.72, 32.44], [32.66, 32.82], [33.52, 34.06], [34.7, 34.88, 35.36, 35.8], [36.46, 36.92, 37.26], [37.9, 38.78, 39.2],
].map((r) => r.map((x) => x + 0.04));
type Word = {w: string; t: number};
const words = (i: number): Word[] => {
  const l = cfg.lines[i];
  const ws = l.text.trim().split(/\s+/).filter(Boolean);
  const real = WT[i];
  const n = ws.filter((w) => w !== '|').length;
  const exact = real && real.length === n;
  const tot = ws.reduce((s, w) => s + (w === '|' ? 0 : w.length), 0);
  let acc = 0;
  let k = 0;
  return ws.map((w) => {
    const t = exact ? (w === '|' ? real[Math.min(k, real.length - 1)] : real[k++]) : l.start + ((l.end - l.start) * acc) / tot;
    if (w !== '|') acc += w.length;
    return {w, t};
  });
};
const splitRows = (ws: Word[]): Word[][] => {
  const out: Word[][] = [[]];
  ws.forEach((x) => (x.w === '|' ? out.push([]) : out[out.length - 1].push(x)));
  return out.filter((r) => r.length > 0);
};
const GROUPS = Array.from({length: 13}, (_, g) => ({small: [g * 2], big: [g * 2 + 1]}));
const wordAt = (i: number, k: number) => words(i).filter((x) => x.w !== '|')[k].t;
const hlOf = (g: number) => cfg.groups[g].highlight.split(/[,،\s]+/).filter(Boolean);
const gStart = (g: number) => (g === 0 ? 0 : words(GROUPS[g].small[0])[0].t - 0.2);
const gEnd = (g: number) => (g < GROUPS.length - 1 ? gStart(g + 1) : DURATION);

const BRAND_AT = () => gStart(11);
const END_AT = () => gStart(12);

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
    <div style={{position: 'absolute', left: -100, top: 1180, width: W + 200, height: 3, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.35), rgba(0,0,0,.06), transparent)', transform: 'rotate(-14deg)'}} />
  </AbsoluteFill>
);

const Chrome: React.FC<{light?: boolean}> = ({light}) => (
  <>
    {cfg.showWordmark && <Img src={staticFile('scenes/logo.png')} style={{position: 'absolute', right: 56, top: 70, width: 170}} />}
    <div dir="rtl" style={{position: 'absolute', left: 64, top: 104, fontFamily: AR, fontSize: 40, color: light ? C.beige : C.black, opacity: 0.85}}>
      {cfg.seriesName}
    </div>
  </>
);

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
const CARD = {x: 60, y: 720, w: 960, h: 1120};
const Card: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 34, overflow: 'hidden', background: C.black, boxShadow: '0 24px 50px rgba(34,13,12,.22)'}}>
    {children}
    <Mesh />
  </div>
);

/* captions: Siyaq rows */
const norm = (w: string) => w.replace(/[«»،,.؟?:!؛"'ّ]/g, '');
type Row = {ws: Word[]; size: number; bold?: boolean; instant?: boolean};
const rowAt = (r: Row) => r.ws[0].t - 0.16;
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
  const kb = t >= rowAt(r) ? 1 : 0;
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
                filter: k < 1 && cfg.wordBlur > 0 && !r.instant ? `blur(${(1 - k) * cfg.wordBlur}px)` : undefined,
                transform: r.instant ? undefined : `translateY(${(1 - k) * cfg.wordRise}px)`,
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
const Block: React.FC<{t: number; rows: Row[]; out?: number; hl?: string[]; light?: boolean; banded?: boolean}> = ({t, rows, out = 999, hl, light, banded}) => {
  const ko = p(t, out - 0.34, 0.34, inOut);
  if (ko >= 1) return null;
  return (
    <div style={{position: 'absolute', right: cfg.captionRight, left: 40, top: cfg.captionTop, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, opacity: 1 - ko, transform: `translateY(${ko * -26}px)`, filter: ko > 0 ? `blur(${ko * 7}px)` : undefined}}>
      {rows.map((r, i) => (
        <BandRow key={i} t={t} r={r} hl={hl} color={light ? C.beige : C.black} band={banded ? (light ? hexA(C.beige, 0.26) : hexA(cfg.bandColor, cfg.bandOpacity)) : undefined} accent={light ? '#E9C46A' : cfg.gold} />
      ))}
    </div>
  );
};
const groupRows = (g: number): Row[] => {
  const instant = cfg.groups[g].motion !== 'ناعم من تحت';
  return [
    ...GROUPS[g].small.flatMap((i) => splitRows(words(i)).map((ws) => ({ws, size: cfg.smallSize, instant}))),
    ...GROUPS[g].big.flatMap((i) => splitRows(words(i)).map((ws) => ({ws, size: cfg.bigSize, bold: true, instant}))),
  ];
};
/** every word start — one soft click each */
const wordTimes = () => GROUPS.flatMap((_, g) => groupRows(g).flatMap((r) => r.ws.map((x) => x.t)));
const Captions: React.FC<{t: number; light?: boolean}> = ({t, light}) => {
  const g = GROUPS.findIndex((_, i) => t >= gStart(i) && t < gEnd(i));
  if (g < 0) return null;
  return <Block t={t} rows={groupRows(g)} out={cfg.groups[g].softExit && g < GROUPS.length - 1 ? gEnd(g) : undefined} hl={hlOf(g)} light={light} banded={cfg.groups[g].band} />;
};

/* ───────── paper-motion pieces ───────── */
const QBubble: React.FC<{t: number; at: number; out?: number; x: number; y: number; r: number; text: string}> = ({t, at, out = 1e9, x, y, r, text}) => {
  const tq = q12(t);
  if (tq < at || tq >= out) return null;
  return (
    <div dir="rtl" style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${r}deg) scale(${tq < at + 1 / 12 ? 1.08 : 1})`, background: C.beige, color: C.red, fontFamily: AR, fontSize: 64, padding: '8px 34px 20px', borderRadius: 26, boxShadow: '0 10px 18px rgba(34,13,12,.28)', border: `3px solid ${C.red}`, whiteSpace: 'nowrap'}}>
      {text}
    </div>
  );
};
const Pop: React.FC<{t: number; at: number; x: number; y: number; s?: number; r?: number; children: React.ReactNode}> = ({t, at, x, y, s = 1, r = 0, children}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const k = tq < at + 1 / 12 ? 1.15 : 1;
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * k})`}>{children}</g>;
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

/* ───────── Hijazi pieces ───────── */
const R = (x: number, y: number, w: number, h: number) => `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`;
const WOOD = '#8A5A2B';
const WOOD_D = '#5A3418';
const PLASTER = '#E9D9BA';
const PLASTER2 = '#DCC7A0';
const LAMP = '#F6C36A';
const COPPER = '#B8652E';
const GREEN = '#2E7A45';

/** a rawshan (carved wooden balcony window) */
const Rawshan: React.FC<{t: number; at: number; x: number; y: number; w: number; h: number; lit?: boolean}> = ({t, at, x, y, w, h, lit}) => {
  const tq = q12(t);
  const id = `rw${x}_${y}`;
  let lat = '';
  for (let k = -h; k < w + h; k += 34) lat += `M${x + k} ${y} L${x + k + h} ${y + h} M${x + k + h} ${y} L${x + k} ${y + h} `;
  return (
    <g>
      <Ink t={t} at={at} d={`M${x - 22} ${y - 30} L${x + w / 2} ${y - 74} L${x + w + 22} ${y - 30} Z`} fill={WOOD_D} />
      <Ink t={t} at={at} d={R(x - 12, y - 30, w + 24, 30)} fill={WOOD} />
      <Ink t={t} at={at + 0.04} d={R(x, y, w, h)} fill={lit ? LAMP : WOOD} />
      {tq >= at + 0.04 && (<g><clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath><path d={lat} stroke={WOOD_D} strokeWidth={6} fill="none" clipPath={`url(#${id})`} /></g>)}
      {tq >= at + 0.04 && [1 / 3, 2 / 3].map((f) => <rect key={f} x={x + w * f - 5} y={y} width={10} height={h} fill={WOOD_D} />)}
      <Ink t={t} at={at + 0.06} d={R(x - 12, y + h, w + 24, 34)} fill={WOOD} />
      {tq >= at + 0.06 && Array.from({length: Math.floor(w / 40)}, (_, i) => <rect key={i} x={x + 8 + i * 40} y={y + h + 34} width={16} height={26} fill={WOOD_D} />)}
    </g>
  );
};
const House: React.FC<{t: number; at: number; x: number; y: number; w: number; h: number; tone?: string; children?: React.ReactNode}> = ({t, at, x, y, w, h, tone = PLASTER, children}) => (
  <g>
    <Ink t={t} at={at} d={R(x, y, w, h)} fill={tone} />
    {q12(t) >= at && <rect x={x} y={y} width={w} height={14} fill="rgba(34,13,12,.12)" />}
    {children}
  </g>
);
const Door: React.FC<{t: number; at: number; x: number; y: number; w?: number; h?: number}> = ({t, at, x, y, w = 170, h = 280}) => (
  <g>
    <Ink t={t} at={at} d={`M${x} ${y + h} L${x} ${y + 70} Q${x + w / 2} ${y - 20} ${x + w} ${y + 70} L${x + w} ${y + h} Z`} fill={WOOD} />
    <Ink t={t} at={at + 0.1} d={`M${x + w / 2} ${y + 30} L${x + w / 2} ${y + h}`} w={6} color={WOOD_D} dur={0.3} />
    {q12(t) >= at + 0.15 && [x + w / 2 - 18, x + w / 2 + 18].map((cx) => <circle key={cx} cx={cx} cy={y + h * 0.6} r={8} fill={cfg.gold} stroke={EDGE} strokeWidth={2} />)}
  </g>
);
const Lantern: React.FC<{t: number; at: number; x: number; y: number; s?: number}> = ({t, at, x, y, s = 1}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const f = Math.floor(tq * 6) % 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={110 + f * 8} fill={LAMP} opacity={0.22} />
      <Ink t={t} at={at} d="M0 -110 L0 -64" w={6} />
      <Ink t={t} at={at} d="M-34 -64 L34 -64 L24 -50 L-24 -50 Z" fill={WOOD} />
      <Ink t={t} at={at} d="M-24 -50 L24 -50 L24 26 L-24 26 Z" fill={LAMP} />
      <Ink t={t} at={at} d="M-30 26 L30 26 L18 42 L-18 42 Z" fill={WOOD} />
    </g>
  );
};
/** the green dome + minaret of the Prophet's Mosque */
const Dome: React.FC<{t: number; at: number; x: number; y: number; s?: number}> = ({t, at, x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ink t={t} at={at} d={R(190, -560, 64, 600)} fill="#F4ECDA" />
    <Ink t={t} at={at} d={R(176, -400, 92, 22)} fill={PLASTER2} />
    <Ink t={t} at={at} d={R(178, -230, 88, 20)} fill={PLASTER2} />
    <Ink t={t} at={at} d="M190 -560 L222 -660 L254 -560 Z" fill={GREEN} />
    <Ink t={t} at={at + 0.08} d={R(-150, -50, 300, 90)} fill="#F4ECDA" />
    <Ink t={t} at={at + 0.12} d="M-140 -50 C-140 -230 140 -230 140 -50 Z" fill={GREEN} />
    <Ink t={t} at={at + 0.2} d="M-70 -170 Q-90 -110 -96 -50 M0 -190 L0 -50 M70 -170 Q90 -110 96 -50" w={4} color="#1C4E2C" dur={0.3} />
    <Ink t={t} at={at + 0.2} d="M0 -195 L0 -250" w={6} color={cfg.gold} dur={0.2} />
    {q12(t) >= at + 0.3 && <path d="M0 -290 a18 18 0 1 0 14 30 a14 14 0 1 1 -14 -30" fill={cfg.gold} stroke={EDGE} strokeWidth={2} />}
    <Ink t={t} at={at + 0.1} d={R(-240, 40, 480, 60)} fill={PLASTER2} />
  </g>
);
const Pot: React.FC<{t: number; at: number; x: number; y: number; s?: number}> = ({t, at, x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ink t={t} at={at} d="M-150 -20 L150 -20 L130 90 Q0 135 -130 90 Z" fill={COPPER} />
    <Ink t={t} at={at + 0.04} d="M-160 -34 Q0 -60 160 -34 L160 -14 Q0 10 -160 -14 Z" fill="#8A4418" />
    <Ink t={t} at={at + 0.08} d="M-150 -10 Q-205 -14 -192 30 Q-182 46 -140 30" w={12} color="#8A4418" dur={0.2} />
    <Ink t={t} at={at + 0.08} d="M150 -10 Q205 -14 192 30 Q182 46 140 30" w={12} color="#8A4418" dur={0.2} />
    <Ink t={t} at={at + 0.12} d="M-90 20 Q-50 60 -10 30" w={8} color="#E8A070" dur={0.2} />
  </g>
);
const Fire: React.FC<{t: number; at: number; x: number; y: number; s?: number}> = ({t, at, x, y, s = 1}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const f = Math.floor(tq * 8) % 3;
  const hs = [[110, 150, 120], [140, 110, 150], [125, 140, 105]][f];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={170} fill={LAMP} opacity={0.28} />
      {[-60, 0, 60].map((dx, i) => (
        <g key={i}>
          <path d={`M${dx - 40} 0 Q${dx - 34} ${-hs[i] * 0.6} ${dx} ${-hs[i]} Q${dx + 34} ${-hs[i] * 0.6} ${dx + 40} 0 Z`} fill="#E8792A" stroke={EDGE} strokeWidth={2.5} filter="url(#pp)" />
          <path d={`M${dx - 20} 0 Q${dx - 16} ${-hs[i] * 0.35} ${dx} ${-hs[i] * 0.6} Q${dx + 16} ${-hs[i] * 0.35} ${dx + 20} 0 Z`} fill="#FFD45A" />
        </g>
      ))}
      <Ink t={t} at={at} d="M-150 -6 L150 14 L150 40 L-150 20 Z" fill={WOOD} />
      <Ink t={t} at={at} d="M-150 30 L150 4 L150 30 L-150 56 Z" fill={WOOD_D} />
    </g>
  );
};
const Steam: React.FC<{t: number; at: number; x: number; y: number; n?: number; s?: number; color?: string}> = ({t, at, x, y, n = 3, s = 1, color = '#FFFFFF'}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const loop = (tq - at) % 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.9}>
      <Scent t={loop} at={0} x={0} y={0} color={color} n={n} />
    </g>
  );
};
const Jar: React.FC<{t: number; at: number; x: number; y: number; c: string; h?: number}> = ({t, at, x, y, c, h = 120}) => (
  <g>
    <Ink t={t} at={at} d={`M${x - 40} ${y} L${x - 40} ${y - h + 20} Q${x - 40} ${y - h} ${x - 20} ${y - h} L${x + 20} ${y - h} Q${x + 40} ${y - h} ${x + 40} ${y - h + 20} L${x + 40} ${y} Z`} fill="#F6EEDC" />
    <Ink t={t} at={at + 0.03} d={R(x - 32, y - h * 0.7, 64, h * 0.7 - 8)} fill={c} />
    <Ink t={t} at={at + 0.05} d={R(x - 28, y - h - 22, 56, 24)} fill={WOOD} />
  </g>
);
const SPICE = ['#B5452B', '#E0A230', '#7A5A2E', '#6E8A2E', '#C8682A', '#9C3A22'];
const Moon: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => (
  <g>
    <Ink t={t} at={at} d={`M${x} ${y - 90} A90 90 0 1 0 ${x + 70} ${y + 56} A70 70 0 1 1 ${x} ${y - 90} Z`} fill="#F6E7B0" />
    {q12(t) >= at + 0.1 &&
      Array.from({length: 9}, (_, i) => {
        const sx = 120 + random('st' + i) * 840, sy = 780 + random('sy' + i) * 260;
        const on = Math.floor(q12(t) * 4 + i) % 4 !== 0;
        return on ? <path key={i} transform={`translate(${sx} ${sy}) scale(${0.4 + random('ss' + i) * 0.4})`} d="M0 -26 Q4 -4 26 0 Q4 4 0 26 Q-4 4 -26 0 Q-4 -4 0 -26 Z" fill="#F6E7B0" stroke={EDGE} strokeWidth={2} /> : null;
      })}
  </g>
);

/* ───────── hand-drawn story ───────── */
const p4in = (x: number) => x * x * x * x;
const p4out = (x: number) => 1 - Math.pow(1 - x, 4);
/** cut-the-curve: every scene leaves to the LEFT and the next one arrives still moving left */
const SEAMS = () => [gStart(2), gStart(3), gStart(5), gStart(6), gStart(7), gStart(8), gStart(10)];
const SEAM_D = 0.3;
const seam = (t: number, a: number, b: number) => {
  const S = SEAMS();
  let x = 0;
  let o = 1;
  if (S.some((s) => Math.abs(s - a) < 1e-6) && t < a + SEAM_D) {
    const u = (t - a) / SEAM_D;
    x = 230 * (1 - p4out(u));
    o = Math.min(1, 0.35 + u * 3);
  }
  if (S.some((s) => Math.abs(s - b) < 1e-6) && t > b - SEAM_D) {
    const u = (t - (b - SEAM_D)) / SEAM_D;
    x = -230 * p4in(u);
    o = Math.max(0, 1 - Math.max(0, u - 0.33) * 1.5);
  }
  return {transform: `translate(${x} 0)`, opacity: o};
};

/** hanging kitchen lamp with a warm glow (reference-style interior light) */
const HangLamp: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
  const tq = q12(t);
  if (tq < at) return null;
  return (
    <g>
      <circle cx={x} cy={y + 60} r={170} fill={LAMP} opacity={0.2} />
      <Ink t={t} at={at} d={`M${x} 760 L${x} ${y}`} w={5} />
      <Ink t={t} at={at} d={`M${x - 70} ${y + 60} Q${x} ${y - 30} ${x + 70} ${y + 60} Z`} fill={COPPER} />
      <Ink t={t} at={at} d={`M${x - 26} ${y + 60} Q${x} ${y + 96} ${x + 26} ${y + 60} Z`} fill={LAMP} />
    </g>
  );
};

const DrawScenes: React.FC<{t: number}> = ({t}) => {
  const tq = q12(t);
  const frame = Math.round(t * FPS);
  const w = wordAt;
  const g = (i: number) => gStart(i);
  const inG = (a: number, b: number) => t >= g(a) && t < g(b);
  const walk = (a: number, d: number) => Math.round(p(tq, a, d, (x) => x) * 10) / 10; // stepped walk
  const stir = (a: number, b: number): Key[] => {
    const ks: Key[] = [];
    for (let s = a; s < b; s += 1 / 3) ks.push([s, {ra: ks.length % 2 ? 30 : 40, re: ks.length % 2 ? 12 : 0, look: 0.9, head: ks.length % 2 ? 3 : -2}]);
    return ks;
  };
  const HOLD: Pose = {la: -24, le: 34, ra: -24, re: 34};
  const pot = (s = 0.55, y = -330) => <Pot t={t} at={-1} x={0} y={y} s={s} />;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <PaperDefs />
      <g transform="translate(540 1760) scale(1.14) translate(-540 -1760)">
        {inG(0, 2) && (
          // كان يا ما كان، في قديم الزمان… في حارة من حارات المدينة
          <g {...seam(t, g(0), g(2))}>
            <Boil t={t} seed="s1">
              <Ink t={t} at={-1} d="M40 1730 L1040 1730" w={10} />
              <House t={t} at={-1} x={140} y={1000} w={420} h={730}>
                <Rawshan t={t} at={-1} x={210} y={1110} w={280} h={300} lit={tq >= w(2, 1)} />
                <Door t={t} at={-1} x={265} y={1450} />
              </House>
              <House t={t} at={w(1, 0)} x={600} y={1120} w={340} h={610} tone={PLASTER2}>
                <Rawshan t={t} at={w(1, 1)} x={650} y={1220} w={240} h={250} />
                <Door t={t} at={w(1, 2)} x={690} y={1450} w={160} />
              </House>
              <Lantern t={t} at={w(2, 0)} x={580} y={1330} s={0.9} />
              <Pop t={t} at={w(3, 0)} x={540} y={940} r={-4}>
                <rect x={-190} y={-62} width={380} height={112} rx={16} fill={C.beige} stroke={C.red} strokeWidth={6} filter="url(#pp)" />
                <text y={24} fontFamily={AR} fontSize={70} fill={C.red} textAnchor="middle">المدينة المنورة</text>
              </Pop>
            </Boil>
          </g>
        )}
        {inG(2, 3) && (
          // وبين رواشين بيوتها، وجنب الحرم النبوي
          <g {...seam(t, g(2), g(3))}>
            <Boil t={t} seed="s2">
              <Ink t={t} at={-1} d="M40 1730 L1040 1730" w={10} />
              {tq >= w(5, 1) && <Dome t={t} at={w(5, 1)} x={540} y={1430} s={0.95} />}
              <House t={t} at={g(2) - 1} x={60} y={1160} w={300} h={570}>
                <Rawshan t={t} at={w(4, 1)} x={100} y={1250} w={220} h={240} lit />
              </House>
              <House t={t} at={g(2) - 1} x={720} y={1180} w={300} h={550} tone={PLASTER2}>
                <Rawshan t={t} at={w(4, 1) + 0.12} x={760} y={1270} w={220} h={230} />
              </House>
              <House t={t} at={w(5, 1)} x={330} y={1430} w={420} h={300} tone="#E3D0AC" />
              {tq >= w(5, 1) && <Sparkles t={t} at={w(5, 2)} n={6} x0={260} x1={820} y0={760} y1={1100} />}
            </Boil>
          </g>
        )}
        {inG(3, 5) && (
          // كانت ستّي سلمة تسوّي شربتها في مطبخها الحجازي… وبنتها زبيدة جنبها تساعدها، وتتعلّم منها سرّ الخلطة
          <g {...seam(t, g(3), g(5))}>
            <Boil t={t} seed="s3">
              <Ink t={t} at={-1} d="M40 1730 L1040 1730" w={10} />
              <HangLamp t={t} at={g(3) - 1} x={600} y={900} />
              <Rawshan t={t} at={g(3) - 1} x={760} y={1000} w={250} h={280} lit />
              <Ink t={t} at={w(7, 4) - 0.1} d={R(60, 1180, 260, 16)} fill={WOOD_D} />
              {[110, 190, 270].map((x, i) => <Jar key={x} t={t} at={w(7, 4)} x={x} y={1180} c={SPICE[i]} h={90 + (i % 2) * 22} />)}
            </Boil>
            <Fire t={t} at={w(7, 1)} x={600} y={1730} s={0.8} />
            <Pot t={t} at={w(7, 1)} x={600} y={1610} s={0.9} />
            {/* spice poured by Zubaida */}
            {tq >= w(8, 3) && tq < w(9, 0) &&
              Array.from({length: 10}, (_, i) => {
                const f = ((tq - w(8, 3)) * 1.6 + random('zs' + i)) % 1;
                return <circle key={i} cx={690 - f * 40 + random('zx' + i) * 30} cy={1330 + f * 230} r={6 + (i % 3) * 3} fill={SPICE[(i + 1) % 6]} stroke={EDGE} strokeWidth={2} />;
              })}
            <Character
              kind="salma" t={t} frame={frame} at={w(6, 1)} x={330} y={1730}
              keys={[
                [0, {la: 6, ra: 10, look: 0.3}],
                [w(7, 0), {ra: 30, re: 10, look: 0.9, head: 4}],
                ...stir(w(7, 1), w(8, 0)),
                [w(8, 0), {ra: 32, re: 6, look: 1, head: 6}],
                ...stir(w(8, 3), w(9, 0)),
                [w(9, 0), {ra: 30, re: 8, look: 1, head: 8, la: 8}],
                [w(9, 2), {la: 34, le: -128, look: 1, head: 6}],
                [w(9, 3) + 0.4, {la: 30, le: 20, look: 0.8, head: 2}],
              ]}
              talk={[[w(9, 0), g(5) - 0.15]]}
              holdR={<Ladle />}
            />
            <Character
              kind="zubaida" t={t} frame={frame} at={w(8, 0)} x={880} y={1730}
              keys={[
                [0, {la: 6, ra: 6, look: -0.6}],
                [w(8, 2), {la: 40, le: 40, look: -1, head: -4}],
                [w(8, 3), {la: 58, le: 48, look: -1, head: -8}],
                [w(9, 0), {la: 10, le: 10, look: -1, head: -3}],
                [w(9, 1), {head: 6, look: -1}],
                [w(9, 1) + 0.35, {head: -6}],
                [w(9, 2), {head: 4}],
              ]}
              holdL={<SpiceJar c={SPICE[1]} />}
            />
            <Pop t={t} at={w(9, 2)} x={610} y={1060} r={-6} s={0.8}>
              <circle r={120} fill={C.beige} stroke={C.red} strokeWidth={7} filter="url(#pp)" />
              <path d="M-50 -10 L50 -10 L50 70 L-50 70 Z" fill={cfg.gold} stroke={INK} strokeWidth={6} />
              <path d="M-30 -10 L-30 -50 Q0 -88 30 -50 L30 -10" fill="none" stroke={INK} strokeWidth={10} />
              <circle cx={0} cy={26} r={11} fill={INK} />
            </Pop>
            <Sparkles t={t} at={w(9, 3)} n={6} x0={420} x1={800} y0={950} y1={1250} />
          </g>
        )}
        {inG(5, 6) && (
          // وبعد صلاة التراويح، كان زوجها لؤي يطلع لأهل الحارة
          <g {...seam(t, g(5), g(6))}>
            <Boil t={t} seed="s5">
              <Ink t={t} at={-1} d="M40 1730 L1040 1730" w={10} />
              <Moon t={t} at={w(10, 2)} x={830} y={900} />
              <House t={t} at={g(5) - 1} x={40} y={1200} w={1000} h={530} tone={PLASTER2}>
                <Rawshan t={t} at={g(5) - 1} x={110} y={1290} w={220} h={200} lit />
                <Rawshan t={t} at={g(5) - 1} x={760} y={1290} w={220} h={200} lit />
                <Door t={t} at={g(5) - 1} x={455} y={1450} />
              </House>
              <Lantern t={t} at={g(5)} x={400} y={1400} s={0.8} />
            </Boil>
            <Character
              kind="luay" t={t} frame={frame} at={w(11, 1)} y={1730} x={interpolate(walk(w(11, 3), g(6) - w(11, 3) + 0.4), [0, 1], [540, 820])}
              walk={tq >= w(11, 3)}
              keys={[[0, {...HOLD, look: 0.2}], [w(11, 3), {...HOLD, look: 1, head: 3}]]}
              front={pot()}
            />
          </g>
        )}
        {inG(6, 7) && (
          // ويحط القدر في دكانه
          <g {...seam(t, g(6), g(7))}>
            <Boil t={t} seed="s6">
              <Ink t={t} at={-1} d="M40 1730 L1040 1730" w={10} />
              <Ink t={t} at={g(6) - 1} d={R(80, 900, 920, 830)} fill="#6E4524" />
              {Array.from({length: 8}, (_, i) => (
                <Ink key={i} t={t} at={g(6) - 1} d={`M${80 + i * 115} 900 L${195 + i * 115} 900 L${195 + i * 115} 980 Q${137 + i * 115} 1010 ${80 + i * 115} 980 Z`} fill={i % 2 ? C.beige : GREEN} />
              ))}
              {[1180, 1380].map((y, r) => (
                <g key={y}>
                  <Ink t={t} at={g(6) - 1} d={R(120, y, 840, 18)} fill={WOOD_D} />
                  {Array.from({length: 6}, (_, i) => <Jar key={i} t={t} at={g(6) - 1} x={190 + i * 140} y={y} c={SPICE[(i + r * 2) % 6]} h={110 + ((i + r) % 2) * 20} />)}
                </g>
              ))}
            </Boil>
            <Character
              kind="luay" t={t} frame={frame} at={-1} x={270} y={1730}
              keys={[[0, {...HOLD, look: 0.6}], [w(12, 1) - 0.25, {la: 10, le: 10, ra: 62, re: -6, look: 1, head: 6, lean: 4}], [w(13, 1), {la: 8, ra: 20, re: 30, look: 0, head: 0, lean: 0}]]}
              front={tq < w(12, 1) ? pot() : undefined}
              talk={[[w(13, 0), g(7) - 0.1]]}
            />
            <Ink t={t} at={-1} d={R(380, 1540, 620, 190)} fill={WOOD} />
            <Ink t={t} at={-1} d={R(360, 1520, 660, 26)} fill={WOOD_D} />
            <Pop t={t} at={w(12, 1)} x={650} y={1470}><Pot t={t} at={-1} x={0} y={0} s={0.7} /></Pop>
          </g>
        )}
        {inG(7, 8) && (
          // وريحة الشربة تسبق مشيته، وتفوح الريحة في الحارة
          <g {...seam(t, g(7), g(8))}>
            <Boil t={t} seed="s7">
              <Ink t={t} at={-1} d="M40 1730 L1040 1730" w={10} />
              <House t={t} at={g(7) - 1} x={40} y={1060} w={1000} h={670} tone={PLASTER2}>
                {[0, 1, 2].map((i) => (
                  <Rawshan key={i} t={t} at={g(7) - 1} x={90 + i * 330} y={1150} w={240} h={220} lit={tq >= w(15, 2) + i * 0.25} />
                ))}
                <Door t={t} at={g(7) - 1} x={140} y={1450} />
                <Door t={t} at={g(7) - 1} x={770} y={1450} />
              </House>
            </Boil>
            {/* the neighbours' kids come out of their door, sniffing the air */}
            <Character kind="boy" t={t} frame={frame} at={w(15, 3)} x={820} y={1730} keys={[[0, {closed: true, head: -10, la: 20, ra: 20}], [w(15, 5) + 0.1, {closed: false, look: -1, head: -4, la: 70, le: 60}]]} />
            <Character kind="girl" t={t} frame={frame} at={w(15, 4)} x={960} y={1730} keys={[[0, {closed: true, head: 10}], [w(15, 5) + 0.3, {closed: false, look: -1, head: 4}]]} />
            <Character
              kind="luay" t={t} frame={frame} at={-1} y={1730} x={interpolate(walk(g(7), 2.9), [0, 1], [140, 520])}
              walk={tq < g(7) + 2.9}
              keys={[[0, {...HOLD, look: 1, head: 3}], [g(7) + 2.9, {...HOLD, look: 1, head: 6}]]}
              front={pot()}
            />
          </g>
        )}
        {inG(8, 10) && (
          // ومع الأيام، أهل الحارة صاروا يسألوا: إيش الحكاية يا ستّي سلمة؟ وإيش سرّ طعمها اللي ما يتنسى؟
          <g {...seam(t, g(8), g(10))}>
            <Boil t={t} seed="s8">
              <Ink t={t} at={-1} d="M40 1730 L1040 1730" w={10} />
              <House t={t} at={g(8) - 1} x={40} y={1060} w={560} h={670} tone={PLASTER}>
                <Rawshan t={t} at={g(8) - 1} x={110} y={1140} w={240} h={230} lit />
                <Door t={t} at={g(8) - 1} x={380} y={1450} />
              </House>
              <Lantern t={t} at={g(8) - 1} x={660} y={1300} s={0.8} />
            </Boil>
            <Character
              kind="salma" t={t} frame={frame} at={-1} x={250} y={1730}
              keys={[
                [0, {la: 8, ra: 14, look: 0.6}],
                [w(16, 3), {ra: 40, re: 70, look: 1, head: 4}],
                [w(17, 4), {ra: 40, re: 70, look: 1, head: 8}],
                [w(18, 1), {la: -14, le: 146, look: 0.6, head: -6}],
                [w(19, 2), {la: -14, le: 146, closed: true, head: 6}],
              ]}
              holdR={<Ladle />}
            />
            {(
              [
                ['boy', 600, w(16, 1), 0],
                ['girl', 770, w(16, 2), 1],
                ['girl2', 930, w(16, 3), 2],
              ] as const
            ).map(([kind, x, at, i]) => (
              <Character
                key={kind} kind={kind} t={t} frame={frame} at={at} y={1730}
                x={x + 260 * (1 - walk(at, 0.9))} walk={tq < at + 0.9}
                keys={[
                  [0, {look: -1, la: 6, ra: 6}],
                  [w(16, 4) + i * 0.12, i === 0 ? {look: -1, la: 150, le: 40, head: -4} : {look: -1, ra: 40, re: 60, head: 4}],
                  [w(17, 4) + 0.3, {look: -1, la: 20, ra: 20, head: i === 1 ? -4 : 0}],
                  [w(18, 0), i === 1 ? {look: -1, la: 130, le: 70, head: -6} : {look: -1, head: 3}],
                  [w(19, 2) + 0.3, {look: -1, la: 10, ra: 10, head: 0}],
                ]}
                talk={i === 0 ? [[w(17, 0) - 0.05, w(17, 4) + 0.35]] : i === 1 ? [[w(18, 0) - 0.05, w(19, 2) + 0.4]] : []}
              />
            ))}
          </g>
        )}
        {inG(10, 11) && (
          // والسرّ كان في الخلطة
          <g {...seam(t, g(10), g(11))}>
            <Boil t={t} seed="s10">
              <Ink t={t} at={-1} d="M40 1730 L1040 1730" w={10} />
              {[[460, 0], [640, 1], [820, 2], [990, 3]].map(([x, i]) => (
                <Ink key={x} t={t} at={g(10) - 1} d={`M${x - 100} 1730 Q${x} ${1610 - (i % 2) * 40} ${x + 100} 1730 Z`} fill={SPICE[i]} />
              ))}
            </Boil>
            <g transform="translate(700 1730) scale(0.82) translate(-540 -1730)">
              <Ink t={t} at={g(10) - 1} d="M330 1440 L750 1440 Q740 1700 540 1710 Q340 1700 330 1440 Z" fill="#C9A04A" />
              <Ink t={t} at={g(10) - 1} d="M310 1420 L770 1420 L770 1450 L310 1450 Z" fill="#A8822E" />
              <Ink t={t} at={g(10) - 1} d="M600 1440 L820 1170 L860 1200 L650 1460 Z" fill="#B48A3A" />
            </g>
            {tq >= w(21, 0) &&
              Array.from({length: 12}, (_, i) => {
                const f = ((tq - w(21, 0)) * 1.8 + random('sp' + i)) % 1;
                return <circle key={i} cx={560 + random('sx' + i) * 120} cy={1340 + f * 160} r={8 + (i % 3) * 4} fill={SPICE[i % 6]} stroke={EDGE} strokeWidth={2} />;
              })}
            <Character
              kind="salma" t={t} frame={frame} at={-1} x={300} y={1730} s={1.04}
              keys={[
                [0, {la: 32, le: -130, look: 0.2, head: -4}],
                [w(20, 1), {la: 10, ra: 70, re: 30, look: 1, head: 6}],
                [w(21, 1), {la: 10, ra: 78, re: 36, look: 0, head: 8, closed: true}],
                [w(21, 1) + 0.45, {la: 10, ra: 78, re: 36, look: 0, head: 4, closed: false}],
              ]}
              talk={[[w(20, 0) - 0.05, g(11) - 0.15]]}
              holdR={<SpiceJar c={SPICE[0]} />}
            />
            <Sparkles t={t} at={w(21, 1)} n={8} x0={260} x1={900} y0={1000} y1={1420} />
          </g>
        )}
      </g>
    </svg>
  );
};

/* ───────── «بهارات الشربة من سحاب طابة»: the pouch lands, the logo stamps on ───────── */
const BrandScene: React.FC<{t: number}> = ({t}) => {
  const A = BRAND_AT();
  const tq = q12(t);
  const land = p(tq, A + 0.05, 0.4, Easing.bezier(0.34, 1.4, 0.64, 1));
  const logoAt = wordAt(23, 1) - 0.04; // «سحاب»
  const lg = tq >= logoAt;
  const hit = tq >= logoAt && tq < logoAt + 1 / 12 ? 1 : 0;
  return (
    <AbsoluteFill style={{transform: `translateY(${hit * 3}px)`}}>
      <Paper color={cfg.warm} />
      <Chrome />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <PaperDefs />
        {lg && Array.from({length: 12}, (_, i) => (
          <path key={i} d={`M540 1300 L${540 + Math.cos((i / 12) * Math.PI * 2 + tq * 0.6) * 1000} ${1300 + Math.sin((i / 12) * Math.PI * 2 + tq * 0.6) * 1000} L${540 + Math.cos(((i + 0.45) / 12) * Math.PI * 2 + tq * 0.6) * 1000} ${1300 + Math.sin(((i + 0.45) / 12) * Math.PI * 2 + tq * 0.6) * 1000} Z`} fill={cfg.gold} opacity={0.12} />
        ))}
        <g transform={`translate(0 ${(1 - land) * 900})`}>
          {/* spice heaps around the pouch */}
          {[[200, 0], [880, 1], [300, 4], [780, 2]].map(([x, i], k) => (
            <Ink key={k} t={t} at={A + 0.1 + k * 0.06} d={`M${x - 120} 1760 Q${x} ${1640 - (k % 2) * 30} ${x + 120} 1760 Z`} fill={SPICE[i]} />
          ))}
          <Ink t={t} at={A} d="M290 900 L790 900 L830 1760 Q540 1800 250 1760 Z" fill="#C9A26B" />
          <Ink t={t} at={A} d="M290 900 L790 900 L792 960 L288 960 Z" fill="#A9814E" />
          {Array.from({length: 13}, (_, i) => <rect key={i} x={300 + i * 38} y={900} width={14} height={60} fill="#8E6A3C" opacity={0.55} />)}
          <rect x={340} y={1060} width={400} height={560} rx={24} fill="#FFF8EA" stroke={C.red} strokeWidth={8} filter="url(#pp)" />
          <rect x={360} y={1080} width={360} height={520} rx={16} fill="none" stroke={cfg.gold} strokeWidth={3} />
          <image href={staticFile('scenes/logo.png')} x={372} y={1110} width={336} height={256} />
          <text x={540} y={1470} fontFamily={AR} fontSize={78} fill={C.red} textAnchor="middle">بهارات</text>
          <text x={540} y={1560} fontFamily={AR} fontSize={78} fill={C.red} textAnchor="middle">الشربة</text>
        </g>
        <Sparkles t={t} at={logoAt} n={10} x0={140} x1={940} y0={860} y1={1700} />
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── end card: logo, location ───────── */
const EndCard: React.FC<{t: number}> = ({t}) => {
  const A = END_AT();
  const k = p(t, A + 0.1, 0.6, Easing.bezier(0.34, 1.4, 0.64, 1));
  const tq = q12(t);
  const chip = (at: number, icon: React.ReactNode, text: string, y: number, size = 50) =>
    tq >= at && (
      <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${tq < at + 1 / 12 ? 1.06 : 1})`}}>
        <div dir="rtl" style={{display: 'flex', alignItems: 'center', gap: 20, background: C.beige, borderRadius: 26, padding: '10px 22px 16px 36px', border: `4px solid ${cfg.gold}`, boxShadow: '0 10px 18px rgba(0,0,0,.25)'}}>
          {icon}
          <div style={{fontFamily: AR, fontSize: size, color: C.red, direction: 'rtl', whiteSpace: 'nowrap'}}>{text}</div>
        </div>
      </div>
    );
  const pin = (
    <svg width={56} height={56} viewBox="0 0 64 64">
      <path d="M32 4 C18 4 10 14 10 26 C10 42 32 60 32 60 C32 60 54 42 54 26 C54 14 46 4 32 4 Z" fill={C.red} />
      <circle cx={32} cy={26} r={9} fill={C.beige} />
    </svg>
  );
  return (
    <AbsoluteFill>
      <Paper color={C.red} />
      <div style={{position: 'absolute', left: 140, top: 760, width: 800, height: 560, borderRadius: 40, background: '#FFF8EA', border: `5px solid ${cfg.gold}`, boxShadow: '0 24px 50px rgba(0,0,0,.3)', opacity: Math.min(1, k * 2), transform: `scale(${1.3 - 0.3 * k})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Img src={staticFile('scenes/logo.png')} style={{width: 640}} />
      </div>
      {chip(A + 0.5, pin, 'المدينة المنورة — العوالي', 1400)}
      {chip(A + 0.8, pin, 'الطالع أمام محطة السالمية سابقًا', 1530, 46)}
      <div dir="rtl" style={{position: 'absolute', left: 64, top: 104, fontFamily: AR, fontSize: 40, color: C.beige, opacity: 0.85}}>
        {cfg.seriesName}
      </div>
    </AbsoluteFill>
  );
};

/** paper: day → night (after taraweeh) → day */
const paperAt = (t: number) => interpolateColors(t, [gStart(5) - 0.1, gStart(5) + 0.2, gStart(9) - 0.2, gStart(9) + 0.1], [C.paper, cfg.cold, cfg.cold, C.paper]);

const Wipe: React.FC<{at: number; color: string}> = ({at, color}) => {
  const t = useT();
  const k = interpolate(q12(t), [at - 0.35, at, at + 0.35], [-1, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (k <= -1 || k >= 1) return null;
  return <AbsoluteFill style={{background: color, transform: `translateX(${k * -1100}px)`, boxShadow: '0 0 40px rgba(0,0,0,.3)'}} />;
};

const Story: React.FC = () => {
  const t = useT();
  const brand = t >= BRAND_AT() && t < END_AT();
  const end = t >= END_AT();
  return (
    <AbsoluteFill>
      <Paper color={paperAt(t)} />
      <Chrome />
      {!brand && !end && <DrawScenes t={t} />}
      {t >= gStart(8) && t < gStart(10) - 0.2 && (
        <>
          <QBubble t={t} at={wordAt(17, 0)} out={wordAt(18, 0)} x={640} y={990} r={-4} text="إيش الحكاية؟" />
          <QBubble t={t} at={wordAt(18, 0)} x={770} y={990} r={4} text="وإيش سرّ طعمها؟" />
        </>
      )}
      {brand && <BrandScene t={t} />}
      {end && <EndCard t={t} />}
      <Captions t={t} light={end} />
    </AbsoluteFill>
  );
};


/* ───────── original sound design (synthesised for this film: Hijaz oud plucks, fire, pot, crickets, paper) ───────── */
const Fx: React.FC<{at: number; src: string; v: number; len?: number; loop?: boolean}> = ({at, src, v, len = 3, loop}) =>
  at < 0 ? null : (
    <Sequence from={sec(at)} durationInFrames={Math.max(1, sec(len))}>
      <Audio src={staticFile(`sfx/${src}.wav`)} volume={(f) => (loop ? v * Math.min(1, f / 12, (sec(len) - f) / 12) : v)} loop={loop} />
    </Sequence>
  );
const SoundDesign: React.FC = () => {
  const w = wordAt;
  const g = gStart;
  const list: React.ReactNode[] = [];
  for (let i = 1; i <= 11; i++) list.push(<Fx key={'pp' + i} at={g(i) - 0.05} src={`paper${i % 4}`} v={0.16} len={0.5} />);
    list.push(<Fx key="dome" at={w(5, 1)} src="hijaz-dome" v={0.32} len={3.2} />);
  list.push(<Fx key="fire" at={w(7, 1)} src="fire" v={0.14} len={g(5) - w(7, 1)} loop />);
  list.push(<Fx key="bub" at={w(7, 1) + 0.2} src="bubble" v={0.12} len={g(5) - w(7, 1) - 0.2} loop />);
  [w(6, 1), w(8, 0), w(11, 1), w(9, 2), w(3, 0)].forEach((x, i) => list.push(<Fx key={'tok' + i} at={x} src="tok" v={0.22} len={0.2} />));
  list.push(<Fx key="cri" at={g(5)} src="crickets" v={0.05} len={g(9) - 0.2 - g(5)} loop />);
  for (let k = 0; k < 8; k++) list.push(<Fx key={'s1' + k} at={w(11, 3) + k * 0.24} src="step" v={0.14} len={0.25} />);
  for (let k = 0; k < 8; k++) list.push(<Fx key={'s2' + k} at={g(7) + k * 0.48} src="step" v={0.12} len={0.25} />);
  list.push(<Fx key="thump" at={w(12, 1)} src="thump" v={0.4} len={0.4} />);
  [w(16, 4), w(16, 5)].forEach((x, i) => list.push(<Fx key={'pop' + i} at={x} src="pop" v={0.3} len={0.25} />));
  list.push(<Fx key="card" at={w(17, 2) - 0.05} src="paper2" v={0.2} len={0.5} />);
  list.push(<Fx key="rat" at={w(21, 1)} src="rattle" v={0.22} len={1.3} />);
  list.push(<Fx key="land" at={BRAND_AT() + 0.1} src="thump" v={0.3} len={0.4} />);
  list.push(<Fx key="logo" at={w(23, 1) - 0.04} src="hijaz-rise" v={0.38} len={2.4} />);
  list.push(<Fx key="wipe" at={END_AT() - 0.3} src="whoosh" v={0.22} len={1} />);
  list.push(<Fx key="end" at={END_AT() + 0.3} src="hijaz-end" v={0.34} len={3.4} />);
  return <>{list}</>;
};

export const Film: React.FC<Panel> = (props) => {
  applyCfg(props);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Story />
      <Wipe at={END_AT()} color={C.red} />
      <Audio src={staticFile('media/vo.mp3')} volume={cfg.voVolume} />

      {/* a soft click on every word */}
      {cfg.clickOn &&
        wordTimes()
          .filter((x) => x >= 0 && x < DURATION - 0.3)
          .map((x, i) => (
            <Sequence key={i} from={sec(x - 0.01)} durationInFrames={sec(0.25)}>
              <Audio src={staticFile('sfx/click.wav')} volume={cfg.clickVolume} />
            </Sequence>
          ))}
    </AbsoluteFill>
  );
};

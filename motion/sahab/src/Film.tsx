import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, interpolateColors, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Boil, EDGE, INK, Ink, PaperDefs, Scent} from './Drawings';
import {C, Panel, applyCfg, cfg, hexA} from './config';
import {Cane, Character, Key, Ladle, Pose, SpiceJar} from './Cast';
import {PHONE} from './contact.local';

/* ───────── سحاب طابة — بهارات الشربة, in the Mouge / Meraki / Wafaa paper style ───────── */
const AR = 'Panorama Naskh';
loadFont({family: AR, url: staticFile('fonts/PanoramaNaskh-Regular.otf')});
loadFont({family: 'Amiri', url: staticFile('fonts/Amiri-Bold.ttf')});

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
              keys={[[0, {...HOLD, look: 0.6}], [w(12, 1) - 0.25, {la: 10, le: 10, ra: 62, re: -6, look: 1, head: 6, lean: 4}], [w(13, 0), {la: 80, le: 30, ra: 80, re: 30, look: 0, head: -6, lean: 0}], [g(7) - 0.4, {la: 70, le: 40, ra: 70, re: 40, head: 6}]]}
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
                  [w(16, 4) + i * 0.12, i === 0 ? {look: -1, la: 150, le: 40, head: -4, hop: 26} : {look: -1, ra: 40, re: 60, head: 4, hop: 18}],
              [w(16, 4) + i * 0.12 + 0.3, {hop: 0}],
              [w(17, 1) + i * 0.1, i === 0 ? {la: 140, le: 60, hop: 14} : {ra: 30, re: 120, la: 30, le: 120}],
              [w(17, 1) + i * 0.1 + 0.25, {hop: 0}],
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

/* ───────── flat-cartoon story (reference look: full-bleed warm interiors, glowing lamps, camera moves) ───────── */
const LN = '#3B2416';
const FS = {stroke: LN, strokeWidth: 4, strokeLinejoin: 'round' as const};
const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const backOut = (x: number) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** camera with intent: keys [time, scale, focusX, focusY] eased one into the next */
type Cam = [number, number, number, number];
const camAt0 = (keys: Cam[], t: number) => {
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const u = b[0] > a[0] ? io(clamp01((t - a[0]) / (b[0] - a[0]))) : 0;
  const s0 = a[1] + (b[1] - a[1]) * u, x = a[2] + (b[2] - a[2]) * u, y = a[3] + (b[3] - a[3]) * u;
  const s = 1 + (s0 - 1) * 0.35; // keep zoom subtle
  return {s, x: 540 + (x - 540) * 0.7, y: 1000 + (y - 1000) * 0.7};
};
const camVals = camAt0;
const camAt = (keys: Cam[], t: number) => {
  const c = camAt0(keys, t);
  return `translate(540 1000) scale(${c.s}) translate(${-c.x} ${-c.y})`;
};

const FlatDefs: React.FC = () => (
  <defs>
    {(
      [
        ['gDusk', '#8CC8EC', '#DDF0FA'],
        ['gNight', '#0E1B38', '#27446E'],
        ['gWall', '#FBD9AC', '#F0A26C'],
        ['gWallN', '#6F7E9A', '#4A5874'],
        ['gWood', '#C8804B', '#94512D'],
        ['gFloor', '#B76A3D', '#7E4022'],
        ['gShop', '#8A5530', '#5A3418'],
        ['gPlaster', '#F7E6C8', '#E7CDA2'],
        ['gPlaster2', '#F1D8AE', '#DDBB86'],
        ['gPlasterN', '#7D8CA8', '#56667F'],
        ['gCopper', '#D9874A', '#9B4B1F'],
        ['gGold', '#F3C25A', '#D08C2A'],
      ] as const
    ).map(([id, a, b]) => (
      <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={a} />
        <stop offset="1" stopColor={b} />
      </linearGradient>
    ))}
    <linearGradient id="gPillar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#C9A87A" />
      <stop offset="0.35" stopColor="#F4E2C2" />
      <stop offset="1" stopColor="#B8956A" />
    </linearGradient>
    <clipPath id="frameClip"><rect width="1080" height="1920" /></clipPath>
    <filter id="dof" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter>
    <filter id="dofFar" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6" /></filter>
    <linearGradient id="gJar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="0.5" stopColor="#F5ECDB" />
      <stop offset="1" stopColor="#CDBB9C" />
    </linearGradient>
    <radialGradient id="gGlow">
      <stop offset="0" stopColor="#FFF3C4" stopOpacity="0.95" />
      <stop offset="0.35" stopColor="#FFD889" stopOpacity="0.45" />
      <stop offset="1" stopColor="#FFC060" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="scrimD" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.75" />
      <stop offset="0.65" stopColor="#FFFFFF" stopOpacity="0.45" />
      <stop offset="1" stopColor="#FFF1DC" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="scrimN" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#141633" stopOpacity="0.8" />
      <stop offset="0.65" stopColor="#141633" stopOpacity="0.55" />
      <stop offset="1" stopColor="#141633" stopOpacity="0" />
    </linearGradient>
    <radialGradient id="gVig" cx="0.5" cy="0.55" r="0.75">
      <stop offset="0.6" stopColor="#3A1C0C" stopOpacity="0" />
      <stop offset="1" stopColor="#3A1C0C" stopOpacity="0.35" />
    </radialGradient>
    <pattern id="lat" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="34" height="34" fill="none" />
      <path d="M0 0 L0 34 M0 0 L34 0" stroke="#6B3E1E" strokeWidth="8" />
    </pattern>
  </defs>
);

const Glow: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => <circle cx={x} cy={y} r={r} fill="url(#gGlow)" opacity={o} />;
const Pendant: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <Glow x={x} y={y + 50} r={260} />
    <path d={`M${x} -200 L${x} ${y}`} stroke={LN} strokeWidth={5} />
    <path d={`M${x - 80} ${y + 70} Q${x - 70} ${y - 10} ${x} ${y - 8} Q${x + 70} ${y - 10} ${x + 80} ${y + 70} Z`} fill="url(#gCopper)" {...FS} />
    <ellipse cx={x} cy={y + 72} rx={34} ry={16} fill="#FFF1C2" />
  </g>
);
const RawshanF: React.FC<{x: number; y: number; w: number; h: number; lit?: boolean}> = ({x, y, w, h, lit}) => (
  <g>
    <rect x={x + 22} y={y - 10} width={w + 30} height={h + 110} rx={10} fill="rgba(60,28,8,.22)" />
    {lit && <Glow x={x + w / 2} y={y + h / 2} r={w * 1.1} o={0.8} />}
    <path d={`M${x + w + 18} ${y - 40} L${x + w + 44} ${y - 24} L${x + w + 44} ${y + h + 56} L${x + w + 22} ${y + h + 40} Z`} fill="#5A3418" {...FS} />
    <rect x={x - 18} y={y - 40} width={w + 36} height={44} rx={6} fill="#8A5A2B" {...FS} />
    <path d={`M${x - 30} ${y - 40} L${x + w / 2} ${y - 90} L${x + w + 30} ${y - 40} Z`} fill="#6E4524" {...FS} />
    <rect x={x} y={y} width={w} height={h} fill={lit ? '#FFD98A' : '#C98E55'} {...FS} />
    <rect x={x} y={y} width={w} height={h} fill="url(#lat)" />
    {[1, 2].map((k) => <path key={k} d={`M${x + (w * k) / 3} ${y} L${x + (w * k) / 3} ${y + h}`} stroke="#6B3E1E" strokeWidth={10} />)}
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#6B3E1E" strokeWidth={14} />
    <rect x={x - 22} y={y + h} width={w + 44} height={40} rx={6} fill="#8A5A2B" {...FS} />
    {Array.from({length: Math.floor(w / 40)}, (_, i) => <rect key={i} x={x + 6 + i * 40} y={y + h + 40} width={22} height={34} fill="#6E4524" />)}
  </g>
);
const HouseF: React.FC<{x: number; y: number; w: number; h: number; tone?: string; children?: React.ReactNode}> = ({x, y, w, h, tone = 'url(#gPlaster)', children}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={tone} {...FS} />
    <rect x={x} y={y + 4} width={w} height={26} fill="rgba(60,28,8,.16)" />
    <rect x={x - 14} y={y - 26} width={w + 28} height={30} fill="#E4C899" {...FS} />
    <rect x={x - 14} y={y - 26} width={w + 28} height={8} fill="#FFF3DC" opacity={0.6} />
    <rect x={x + w - 40} y={y} width={40} height={h} fill="rgba(90,50,20,.10)" />
    {children}
  </g>
);
const DoorF: React.FC<{x: number; y: number; w?: number; h?: number; open?: number}> = ({x, y, w = 180, h = 300, open = 0}) => (
  <g>
    <path d={`M${x} ${y + h} L${x} ${y + 80} Q${x + w / 2} ${y - 20} ${x + w} ${y + 80} L${x + w} ${y + h} Z`} fill={open > 0 ? '#FFD98A' : 'url(#gWood)'} {...FS} />
    {open > 0 && <Glow x={x + w / 2} y={y + h * 0.6} r={w * 1.2} o={0.7} />}
    <g transform={`translate(${x} 0) scale(${1 - open * 0.75} 1) translate(${-x} 0)`}>
      <path d={`M${x} ${y + h} L${x} ${y + 80} Q${x + w / 2} ${y - 20} ${x + w} ${y + 80} L${x + w} ${y + h} Z`} fill="url(#gWood)" {...FS} />
      <path d={`M${x + w / 2} ${y + 30} L${x + w / 2} ${y + h}`} stroke="#5A3418" strokeWidth={6} />
      {[0.33, 0.66].map((k) => <path key={k} d={`M${x + 14} ${y + h * k + 40} L${x + w - 14} ${y + h * k + 40}`} stroke="#5A3418" strokeWidth={4} opacity={0.6} />)}
      <circle cx={x + w / 2 - 20} cy={y + h * 0.6} r={8} fill={cfg.gold} />
      <circle cx={x + w / 2 + 20} cy={y + h * 0.6} r={8} fill={cfg.gold} />
    </g>
  </g>
);
const LanternF: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow x={0} y={0} r={200} />
    <path d="M0 -120 L0 -70 M0 -120 L-50 -120" stroke={LN} strokeWidth={6} fill="none" />
    <path d="M-36 -70 L36 -70 L26 -54 L-26 -54 Z" fill="#6E4524" {...FS} />
    <rect x={-26} y={-54} width={52} height={80} rx={8} fill="#FFE29A" {...FS} />
    <path d="M-32 26 L32 26 L20 44 L-20 44 Z" fill="#6E4524" {...FS} />
  </g>
);
const DomeF: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={190} y={-620} width={70} height={660} fill="#F7EEDC" {...FS} />
    <rect x={176} y={-440} width={98} height={24} fill="#E2CBA2" {...FS} />
    <rect x={180} y={-250} width={90} height={22} fill="#E2CBA2" {...FS} />
    <path d="M190 -620 L225 -730 L260 -620 Z" fill="#2E8A50" {...FS} />
    <rect x={-160} y={-60} width={320} height={100} fill="#F7EEDC" {...FS} />
    <path d="M-150 -60 C-150 -250 150 -250 150 -60 Z" fill="#2E8A50" {...FS} />
    <path d="M-60 -200 Q-110 -140 -110 -64" fill="none" stroke="#5CB57A" strokeWidth={12} strokeLinecap="round" />
    <path d="M0 -205 L0 -270" stroke="#D9A43A" strokeWidth={7} />
    <path d="M0 -310 a20 20 0 1 0 16 34 a16 16 0 1 1 -16 -34" fill="#D9A43A" />
  </g>
);
const Palm: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#5E7A3A'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-10 0 Q-24 -200 6 -400 L20 -400 Q4 -200 12 0 Z" fill="#8A5A2B" {...FS} />
    {[-150, -100, -40, 30, 90, 150].map((a, i) => (
      <path key={i} transform={`translate(12 -400) rotate(${a})`} d="M0 0 Q60 -40 170 -10 Q70 -6 0 10 Z" fill={c} {...FS} />
    ))}
  </g>
);
const PotF: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150 -20 L150 -20 L130 90 Q0 135 -130 90 Z" fill="url(#gCopper)" {...FS} />
    <path d="M-160 -34 Q0 -60 160 -34 L160 -14 Q0 10 -160 -14 Z" fill="#8A4418" {...FS} />
    <path d="M-150 -10 Q-205 -14 -192 30 Q-182 46 -140 30" fill="none" stroke="#8A4418" strokeWidth={13} strokeLinecap="round" />
    <path d="M150 -10 Q205 -14 192 30 Q182 46 140 30" fill="none" stroke="#8A4418" strokeWidth={13} strokeLinecap="round" />
    <path d="M-100 10 Q-70 70 -20 40" fill="none" stroke="#F2B07A" strokeWidth={10} strokeLinecap="round" />
  </g>
);
const FireF: React.FC<{t: number; x: number; y: number; s?: number}> = ({t, x, y, s = 1}) => {
  const f = (k: number) => 1 + Math.sin(t * 17 + k * 2.1) * 0.12 + Math.sin(t * 29 + k) * 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Glow x={0} y={-60} r={240} />
      {[-60, 0, 60].map((dx, i) => (
        <g key={i} transform={`translate(${dx} 0) scale(1 ${f(i)})`}>
          <path d="M-42 0 Q-36 -80 0 -140 Q36 -80 42 0 Z" fill="#EE7B2C" {...FS} />
          <path d="M-20 0 Q-16 -46 0 -80 Q16 -46 20 0 Z" fill="#FFD45A" />
        </g>
      ))}
    </g>
  );
};
const JarF: React.FC<{x: number; y: number; c: string; h?: number}> = ({x, y, c, h = 120}) => (
  <g>
    <ellipse cx={x + 8} cy={y} rx={48} ry={8} fill="rgba(40,20,8,.25)" />
    <path d={`M${x - 40} ${y} L${x - 40} ${y - h + 20} Q${x - 40} ${y - h} ${x - 20} ${y - h} L${x + 20} ${y - h} Q${x + 40} ${y - h} ${x + 40} ${y - h + 20} L${x + 40} ${y} Z`} fill="url(#gJar)" {...FS} />
    <rect x={x - 32} y={y - h * 0.7} width={64} height={h * 0.7 - 8} fill={c} />
    <rect x={x - 28} y={y - h - 22} width={56} height={24} rx={4} fill="#8A5A2B" {...FS} />
    <rect x={x - 30} y={y - h + 14} width={14} height={h * 0.5} rx={6} fill="#FFFFFF" opacity={0.5} />
  </g>
);
const Jug: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-90 0 Q-130 -120 -60 -190 L-40 -230 L40 -230 L60 -190 Q130 -120 90 0 Z" fill="url(#gCopper)" {...FS} />
    <rect x={-52} y={-250} width={104} height={28} rx={8} fill="#8A4418" {...FS} />
    <path d="M-60 -150 Q-80 -90 -60 -40" fill="none" stroke="#F2B07A" strokeWidth={12} strokeLinecap="round" />
  </g>
);
const Sack: React.FC<{x: number; y: number; c: string}> = ({x, y, c}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-120 0 Q-140 -170 -90 -230 L90 -230 Q140 -170 120 0 Z" fill="#C9A06A" {...FS} />
    <path d="M-90 -230 Q-100 -270 -60 -260 Q0 -300 60 -260 Q100 -270 90 -230 Z" fill="#B48A55" {...FS} />
    <ellipse cx={0} cy={-238} rx={78} ry={22} fill={c} {...FS} />
    <path d="M-70 -200 Q-90 -110 -70 -30" fill="none" stroke="#E6C894" strokeWidth={14} strokeLinecap="round" />
  </g>
);
const Stars: React.FC<{t: number}> = ({t}) => (
  <g>
    {Array.from({length: 26}, (_, i) => {
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
      return <circle key={i} cx={-300 + random('stx' + i) * 1700} cy={120 + random('sty' + i) * 700} r={3 + (i % 3) * 2} fill="#FFF3C4" opacity={0.4 + tw * 0.6} />;
    })}
  </g>
);
const MoonF: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <Glow x={x} y={y} r={260} o={0.6} />
    <path d={`M${x - 10} ${y - 110} a110 110 0 1 0 90 180 a90 90 0 1 1 -90 -180 Z`} fill="#FFF1C2" {...FS} />
  </g>
);
/** orange info tag that springs in (reference-style label) */
const Tag: React.FC<{t: number; at: number; x: number; y: number; text: string; r?: number; size?: number; color?: string}> = ({t, at, x, y, text, r = -3, size = 64, color = '#E8792A'}) => {
  if (t < at) return null;
  const u = clamp01((t - at) / 0.4);
  const k = backOut(u);
  const wdt = text.length * size * 0.52 + 70;
  return (
    <g transform={`translate(${x + (1 - u) * 120} ${y}) rotate(${r}) scale(${k})`}>
      <rect x={-wdt / 2} y={-size * 0.95} width={wdt} height={size * 1.7} rx={18} fill={color} stroke="#FFFFFF" strokeWidth={6} />
      <rect x={-wdt / 2 + 8} y={size * 0.62} width={wdt - 16} height={12} rx={6} fill="rgba(0,0,0,.12)" />
      <text y={size * 0.28} fontFamily={AR} fontSize={size} fill="#FFFFFF" textAnchor="middle">{text}</text>
    </g>
  );
};
/** speech bubble in world space */
const Say: React.FC<{t: number; at: number; out?: number; x: number; y: number; text: string; tail?: number}> = ({t, at, out = 1e9, x, y, text, tail = 0}) => {
  if (t < at || t >= out) return null;
  const k = backOut(clamp01((t - at) / 0.35));
  const wdt = text.length * 38 + 90;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={`M${tail - 24} 52 L${tail} 110 L${tail + 30} 52 Z`} fill="#FFFFFF" {...FS} />
      <rect x={-wdt / 2} y={-60} width={wdt} height={118} rx={40} fill="#FFFFFF" {...FS} />
      <path d={`M${tail - 22} 54 L${tail + 28} 54`} stroke="#FFFFFF" strokeWidth={8} />
      <text y={20} fontFamily={AR} fontSize={58} fill={C.red} textAnchor="middle">{text}</text>
    </g>
  );
};
/** big slanted brand card that sweeps across the cut (the reference's «الخطوة» badge) */
const Swoop: React.FC<{t: number; at: number; text: string}> = ({t, at, text}) => {
  const u = (t - (at - 0.45)) / 0.9;
  if (u <= 0 || u >= 1) return null;
  const x = 1800 - io(u) * 3600;
  return (
    <g transform={`translate(${540 + x} 960) rotate(-12)`}>
      <rect x={-900} y={-1700} width={1800} height={3400} fill="#E8792A" />
      <rect x={-930} y={-1700} width={40} height={3400} fill={cfg.gold} />
      <rect x={890} y={-1700} width={40} height={3400} fill={cfg.gold} />
      <text y={60} fontFamily={AR} fontSize={170} fill="#FFFFFF" textAnchor="middle">{text}</text>
    </g>
  );
};

const NIGHT = () => [gStart(5), gStart(8)] as const;
const isNight = (t: number) => t >= NIGHT()[0] && t < NIGHT()[1];

const FlatScenes: React.FC<{t: number}> = ({t}) => {
  const frame = Math.round(t * FPS);
  const w = wordAt;
  const g = (i: number) => gStart(i);
  const lin = (a: number, d: number) => clamp01((t - a) / d);
  const stir = (a: number, b: number): Key[] => {
    const ks: Key[] = [];
    for (let s = a; s < b; s += 0.4) ks.push([s, {ra: ks.length % 2 ? 28 : 42, re: ks.length % 2 ? 14 : 0, look: 0.9, head: ks.length % 2 ? 3 : -2}]);
    return ks;
  };
  const HOLD: Pose = {la: -24, le: 34, ra: -24, re: 34};
  const held = () => <PotF x={0} y={-330} s={0.55} />;
  const F = 1560; // floor line
  const build = (si: number): {cam: Cam[]; body: React.ReactNode} => {
  let cam: Cam[] = [[0, 1, 540, 1000]];
  let body: React.ReactNode = null;
  /** parallax: f < 1 drifts slower than the set (far), f > 1 faster (near, out of focus) */
  const Par: React.FC<{f: number; children: React.ReactNode}> = ({f, children}) => {
    const c = camVals(cam, t);
    const sf = 1 + (c.s - 1) * f;
    const xf = 540 + (c.x - 540) * f;
    const yf = 1000 + (c.y - 1000) * f;
    return <g transform={`translate(${c.x} ${c.y}) scale(${sf / c.s}) translate(${-xf} ${-yf})`} filter={f > 1.2 ? 'url(#dof)' : f < 0.6 ? 'url(#dofFar)' : undefined}>{children}</g>;
  };
  if (si === 0) {
    cam = [[0, 1.12, 540, 1060], [g(2), 1.32, 600, 1120]];
    body = (
      <g>
        <rect x={-500} y={-200} width={2100} height={F + 200} fill="url(#gDusk)" />
        <Par f={0.4}>
          <Glow x={760} y={700} r={420} o={0.7} />
          <Palm x={980} y={1000} s={0.9} />
        </Par>
        <HouseF x={-260} y={640} w={640} h={F - 640}>
          <RawshanF x={-120} y={780} w={300} h={330} lit={t >= w(2, 1)} />
          <DoorF x={150} y={F - 330} w={190} h={330} />
        </HouseF>
        <HouseF x={640} y={860} w={560} h={F - 860} tone="url(#gPlaster2)">
          <RawshanF x={720} y={980} w={260} h={270} lit={t >= w(2, 3)} />
          <DoorF x={1000} y={F - 300} w={170} h={300} />
        </HouseF>
        <LanternF x={520} y={1150} s={1} />
        <rect x={-500} y={F} width={2100} height={600} fill="url(#gFloor)" />
        {/* the alley is alive: a boy runs by, his little sister chases him */}
        <Character kind="boy" t={t} frame={frame} at={0.6} y={F} x={interpolate(lin(0.6, 2.4), [0, 1], [-160, 1240])} walk keys={[[0, {la: 40, le: 60, ra: 40, re: 60, look: 1, lean: 6}]]} />
        <Character kind="girl" t={t} frame={frame} at={1.3} y={F} x={interpolate(lin(1.3, 2.8), [0, 1], [-160, 1240])} walk keys={[[0, {la: 120, le: 20, ra: 30, re: 40, look: 1, lean: 5}]]} />
        {Array.from({length: 14}, (_, i) => <ellipse key={i} cx={-200 + i * 120 + (i % 2) * 40} cy={F + 60 + (i % 3) * 70} rx={46} ry={16} fill="rgba(255,220,170,.18)" />)}
        <Tag t={t} at={w(3, 0)} x={540} y={1300} text="المدينة المنورة" size={76} />
        <Par f={1.5}><LanternF x={-60} y={1500} s={1.6} /><Jug x={1080} y={1900} s={1.7} /></Par>
      </g>
    );
  } else if (si === 1) {
    cam = [[g(2), 1.25, 540, 1250], [w(5, 1), 1.05, 540, 1100], [g(3), 1.0, 540, 1060]];
    const rise = t >= w(5, 1) ? backOut(clamp01((t - w(5, 1)) / 0.6)) : 0;
    body = (
      <g>
        <rect x={-500} y={-200} width={2100} height={F + 200} fill="url(#gDusk)" />
        <Par f={0.45}>
          <Glow x={540} y={900} r={520} o={0.5} />
          {rise > 0 && <g transform={`translate(0 ${(1 - rise) * 420})`}><DomeF x={540} y={1300} s={1.05} /></g>}
          <Palm x={180} y={1260} s={0.8} />
        </Par>
        <HouseF x={-300} y={980} w={560} h={F - 980}>
          <RawshanF x={-150} y={1080} w={260} h={260} lit />
        </HouseF>
        <HouseF x={820} y={1000} w={600} h={F - 1000} tone="url(#gPlaster2)">
          <RawshanF x={880} y={1100} w={240} h={250} lit={t >= w(4, 2)} />
        </HouseF>
        <HouseF x={260} y={1300} w={560} h={F - 1300} tone="url(#gPlaster2)" />
        <rect x={-500} y={F} width={2100} height={600} fill="url(#gFloor)" />
        <Character kind="luay" t={t} frame={frame} at={g(2)} y={F} x={interpolate(lin(g(2), g(3) - g(2)), [0, 1], [-60, 420])} walk keys={[[0, {la: 10, ra: 34, re: 20, look: 1, head: -4}], [w(5, 1), {la: 10, ra: 34, re: 20, look: 1, head: -10}]]} holdR={<Cane />} />
        <Tag t={t} at={w(5, 1)} x={540} y={1440} text="الحرم النبوي" size={64} color="#2E8A50" />
      </g>
    );
  } else if (si === 2) {
    cam = [
      [g(3), 1.0, 540, 1080], [w(6, 1), 1.0, 540, 1080], [w(7, 0), 1.38, 470, 1130], [w(8, 0) - 0.1, 1.38, 520, 1130],
      [w(8, 0) + 0.4, 1.04, 600, 1110], [w(9, 0), 1.04, 600, 1110], [w(9, 2), 1.3, 560, 1090], [g(5), 1.36, 560, 1090],
    ];
    const pour = t >= w(8, 3) && t < w(9, 0);
    body = (
      <g>
        <rect x={-500} y={-200} width={2100} height={F + 200} fill="url(#gWall)" />
        <rect x={-500} y={1180} width={2100} height={F - 1180} fill="url(#gWood)" {...FS} />
        <rect x={-500} y={F} width={2100} height={700} fill="url(#gFloor)" />
        {Array.from({length: 18}, (_, i) => <path key={i} d={`M${-480 + i * 120} 1180 L${-480 + i * 120} ${F}`} stroke="#7A4426" strokeWidth={4} opacity={0.5} />)}
        <rect x={-500} y={-200} width={2100} height={380} fill="#C98450" {...FS} />
        {[-300, 0, 300, 600, 900, 1200].map((x) => <rect key={x} x={x} y={150} width={60} height={60} fill="#8A5A2B" {...FS} />)}
        <RawshanF x={760} y={640} w={300} h={340} lit />
        <path d="M780 990 L1040 990 L1200 1560 L600 1560 Z" fill="#FFE7A8" opacity={0.25} />
        <Pendant x={260} y={560} />
        <Pendant x={560} y={480} />
        <rect x={-120} y={960} width={430} height={22} fill="#8A5A2B" {...FS} />
        {[-60, 30, 120, 210].map((x, i) => <JarF key={x} x={x} y={960} c={SPICE[i]} h={100 + (i % 2) * 26} />)}
        {/* clay stove (kanoun) */}
        <path d="M520 1560 L540 1450 L760 1450 L780 1560 Z" fill="#B0703E" {...FS} />
        <path d="M600 1560 Q650 1490 700 1560 Z" fill="#3A1C0C" />
        {t >= w(7, 1) && <FireF t={t} x={650} y={1462} s={0.6} />}
        {t >= w(7, 1) && <g transform={`translate(650 ${1400 - (1 - backOut(lin(w(7, 1), 0.4))) * 60})`}><PotF x={0} y={0} s={0.82} /></g>}
        {pour &&
          Array.from({length: 12}, (_, i) => {
            const f = ((t - w(8, 3)) * 1.4 + random('zs' + i)) % 1;
            return <circle key={i} cx={760 - f * 50 + random('zx' + i) * 30} cy={1130 + f * 250} r={6 + (i % 3) * 3} fill={SPICE[(i + 1) % 6]} />;
          })}
        <Character
          kind="salma" t={t} frame={frame} at={g(3) + 0.1} x={interpolate(io(lin(g(3) + 0.1, w(6, 2) - g(3))), [0, 1], [-140, 380])} y={F} walk={t < w(6, 2) + 0.1}
          keys={[
            [0, {la: 6, ra: 10, look: 0.3}],
            [w(6, 2) + 0.1, {la: 30, le: 40, ra: 30, re: 40, look: 0, head: -4}],
            [w(7, 0), {ra: 30, re: 10, look: 0.9, head: 4}],
            ...stir(w(7, 1), w(7, 3)),
            [w(7, 3), {ra: 10, re: 150, look: 0, head: -6, la: 20, le: 30}],
            [w(7, 4) - 0.05, {ra: 10, re: 150, closed: true, head: 10, la: 60, le: 70, hop: 10}],
            [w(7, 4) + 0.45, {ra: 32, re: 6, look: 1, head: 2, la: 6, le: 8, hop: 0}],
            ...stir(w(7, 4) + 0.7, w(8, 0)),
            [w(8, 0), {ra: 32, re: 6, look: 1, head: 6}],
            ...stir(w(8, 3), w(9, 0)),
            [w(9, 0), {ra: 30, re: 8, look: 1, head: 8, la: 8}],
            [w(9, 2), {la: 34, le: -128, look: 1, head: 6}],
            [w(9, 3) + 0.5, {la: 30, le: 20, look: 0.8, head: 2}],
          ]}
          talk={[[w(9, 0), g(5) - 0.15]]}
          holdR={<Ladle />}
        />
        <Character
          kind="zubaida" t={t} frame={frame} at={w(8, 0) - 0.4} x={interpolate(io(lin(w(8, 0) - 0.4, 0.9)), [0, 1], [1240, 930])} y={F} walk={t < w(8, 0) + 0.5}
          keys={[
            [0, {la: 6, ra: 6, look: -0.6}],
            [w(8, 1), {la: 20, ra: 120, re: 40, look: -1, head: -6}],
            [w(8, 2), {la: 40, le: 40, look: -1, head: -4}],
            [w(8, 3), {la: 58, le: 48, look: -1, head: -8}],
            [w(9, 0), {la: 10, le: 10, look: -1, head: -3}],
            [w(9, 1), {head: 6, look: -1}],
            [w(9, 1) + 0.35, {head: -6}],
            [w(9, 2), {head: 4, closed: true, ra: 20, re: 120, la: 20, le: 120}],
            [w(9, 3) + 0.3, {head: -4, closed: false, ra: 6, la: 10, hop: 16}],
            [w(9, 3) + 0.6, {hop: 0, look: -1}],
          ]}
          holdL={<SpiceJar c={SPICE[1]} />}
        />
        <Tag t={t} at={w(9, 2)} x={640} y={880} text="سرّ الخلطة" size={70} />
        <Par f={1.5}><Jug x={-40} y={1960} s={1.9} /></Par>
        <Sparkles t={t} at={w(9, 3)} n={6} x0={420} x1={860} y0={760} y1={1050} />
      </g>
    );
  } else if (si === 3) {
    const lx = interpolate(lin(w(11, 3), g(6) - w(11, 3) + 0.4), [0, 1], [540, 880]);
    cam = [[g(5), 1.0, 540, 1060], [w(11, 1), 1.18, 560, 1130], [g(6), 1.22, lx, 1130]];
    body = (
      <g>
        <rect x={-500} y={-200} width={2100} height={F + 200} fill="url(#gNight)" />
        <Par f={0.3}>
          <Stars t={t} />
          <MoonF x={820} y={620} />
        </Par>
        <HouseF x={-300} y={1020} w={1700} h={F - 1020} tone="url(#gPlasterN)">
          <RawshanF x={40} y={1110} w={240} h={220} lit />
          <RawshanF x={800} y={1110} w={240} h={220} lit />
          <DoorF x={450} y={F - 310} w={180} h={310} open={t >= w(11, 1) - 0.3 ? clamp01((t - (w(11, 1) - 0.3)) / 0.3) : 0} />
        </HouseF>
        <LanternF x={360} y={1220} s={0.9} />
        <LanternF x={1180} y={1220} s={0.9} />
        <rect x={-500} y={F} width={2100} height={600} fill="#2C3850" />
        <Character kind="luay" t={t} frame={frame} at={w(11, 1)} y={F} x={lx} walk={t >= w(11, 3)} keys={[[0, {...HOLD, look: 0.2}], [w(11, 3), {...HOLD, look: 1, head: 3}], [w(11, 5) - 0.1, {...HOLD, look: -1, head: -10}], [w(11, 5) + 0.4, {...HOLD, look: 1, head: 4}]]} front={held()} />
      </g>
    );
  } else if (si === 4) {
    cam = [[g(6), 1.22, 470, 1130], [w(12, 1), 1.3, 520, 1150], [g(7), 1.4, 520, 1120]];
    body = (
      <g>
        <rect x={-500} y={-200} width={2100} height={F + 200} fill="url(#gShop)" />
        <rect x={-500} y={F} width={2100} height={700} fill="url(#gFloor)" />
        <Pendant x={700} y={430} />
        {[880, 1110].map((y, r) => (
          <g key={y}>
            <rect x={-200} y={y} width={1500} height={22} fill="#4A2A12" {...FS} />
            {Array.from({length: 11}, (_, i) => <JarF key={i} x={-130 + i * 130} y={y} c={SPICE[(i + r * 2) % 6]} h={120 + ((i + r) % 2) * 24} />)}
          </g>
        ))}
        {Array.from({length: 14}, (_, i) => (
          <path key={i} d={`M${-300 + i * 130} 300 L${-170 + i * 130} 300 L${-170 + i * 130} 400 Q${-235 + i * 130} 440 ${-300 + i * 130} 400 Z`} fill={i % 2 ? '#F6EBD6' : '#2E8A50'} {...FS} />
        ))}
        <Character
          kind="luay" t={t} frame={frame} at={-1} x={290} y={F}
          keys={[[0, {...HOLD, look: 0.6}], [w(12, 1) - 0.3, {la: 10, le: 10, ra: 62, re: -6, look: 1, head: 6, lean: 4}], [w(13, 0), {la: 80, le: 30, ra: 80, re: 30, look: 0, head: -6, lean: 0}], [g(7) - 0.4, {la: 70, le: 40, ra: 70, re: 40, head: 6}]]}
          front={t < w(12, 1) ? held() : undefined}
          talk={[[w(13, 0), g(7) - 0.1]]}
        />
        <rect x={400} y={1300} width={1100} height={260} fill="url(#gWood)" {...FS} />
        <rect x={380} y={1280} width={1140} height={30} fill="#5A3418" {...FS} />
        {t >= w(12, 1) && <g transform={`translate(700 ${1240 - (1 - backOut(lin(w(12, 1), 0.35))) * 50})`}><PotF x={0} y={0} s={0.66} /></g>}
        <Tag t={t} at={w(13, 1)} x={540} y={1440} text="سحاب طابة للعطارة" size={50} color="#2E8A50" r={0} />
        <Par f={1.5}>{[[-60, 0], [140, 2], [1120, 4]].map(([x, i]) => <Sack key={x} x={x} y={1930} c={SPICE[i]} />)}</Par>
      </g>
    );
  } else if (si === 5) {
    const lx = interpolate(io(lin(g(7), 2.9)), [0, 1], [120, 520]);
    cam = [[g(7), 1.15, 260, 1120], [g(7) + 2.9, 1.15, 540, 1120], [w(15, 3), 1.1, 700, 1110], [g(8), 1.12, 720, 1110]];
    body = (
      <g>
        <rect x={-500} y={-200} width={2100} height={F + 200} fill="url(#gNight)" />
        <Par f={0.3}>
          <Stars t={t} />
        </Par>
        <HouseF x={-300} y={880} w={1700} h={F - 880} tone="url(#gPlasterN)">
          {[0, 1, 2, 3].map((i) => <RawshanF key={i} x={-160 + i * 380} y={980} w={240} h={220} lit={t >= w(15, 2) + i * 0.25} />)}
          <DoorF x={120} y={F - 310} w={180} h={310} />
          <DoorF x={820} y={F - 310} w={180} h={310} open={t >= w(15, 3) - 0.3 ? clamp01((t - (w(15, 3) - 0.3)) / 0.3) : 0} />
        </HouseF>
        <rect x={-500} y={F} width={2100} height={600} fill="#2C3850" />
        <Character kind="boy" t={t} frame={frame} at={w(15, 3) - 0.3} x={interpolate(io(lin(w(15, 3) - 0.3, 0.6)), [0, 1], [910, 800])} y={F} walk={t < w(15, 3) + 0.3}
          keys={[[0, {look: -1}], [w(15, 3) + 0.3, {closed: true, head: -12, la: 20, ra: 20}], [w(15, 5) + 0.1, {closed: false, look: -1, head: -4, la: 150, le: 40, hop: 30}], [w(15, 5) + 0.4, {hop: 0, la: 120}], [w(15, 5) + 0.7, {hop: 24, la: 150}], [w(15, 5) + 1, {hop: 0}]]} />
        <Character kind="girl" t={t} frame={frame} at={w(15, 4) - 0.2} x={interpolate(io(lin(w(15, 4) - 0.2, 0.6)), [0, 1], [910, 980])} y={F} walk={t < w(15, 4) + 0.4}
          keys={[[0, {look: -1}], [w(15, 4) + 0.4, {closed: true, head: 12, la: 30, le: 120, ra: 30, re: 120}], [w(15, 5) + 0.3, {closed: false, look: -1, head: 4, la: 20, ra: 20, hop: 20}], [w(15, 5) + 0.6, {hop: 0}]]} />
        <Character kind="luay" t={t} frame={frame} at={-1} y={F} x={lx} walk={t < g(7) + 2.9} keys={[[0, {...HOLD, look: 1, head: 3}], [g(7) + 2.9, {...HOLD, look: 1, head: 6}]]} front={held()} />
        <Tag t={t} at={w(15, 3)} x={880} y={900} text="ريحة الشربة" size={60} />
      </g>
    );
  } else if (si === 6) {
    cam = [
      [g(8), 1.0, 560, 1080], [w(17, 0) - 0.4, 1.0, 560, 1080], [w(17, 0), 1.45, 640, 1250], [w(17, 4) + 0.2, 1.45, 640, 1250],
      [w(18, 0), 1.45, 790, 1260], [w(19, 0) - 0.1, 1.45, 790, 1260], [w(19, 0) + 0.3, 1.25, 400, 1080], [g(10), 1.32, 380, 1070],
    ];
    body = (
      <g>
        <rect x={-500} y={-200} width={2100} height={F + 200} fill="url(#gDusk)" />
        <HouseF x={-300} y={760} w={980} h={F - 760}>
          <RawshanF x={-150} y={860} w={280} h={260} lit />
          <DoorF x={420} y={F - 320} w={190} h={320} open={1} />
        </HouseF>
        <LanternF x={700} y={1100} s={0.9} />
        <Palm x={1180} y={1300} s={0.8} />
        <rect x={-500} y={F} width={2100} height={600} fill="url(#gFloor)" />
        <Character
          kind="salma" t={t} frame={frame} at={-1} x={300} y={F}
          keys={[
            [0, {la: 8, ra: 14, look: 0.6}],
            [w(16, 3), {ra: 40, re: 70, look: 1, head: 4}],
            [w(17, 4), {ra: 40, re: 70, look: 1, head: 8}],
            [w(18, 1), {la: -14, le: 146, look: 0.6, head: -6}],
            [w(19, 2), {la: -14, le: 146, closed: true, head: 6}],
            [w(19, 2) + 0.35, {la: 40, le: 60, ra: 50, re: 70, closed: true, head: -8, lean: -3}],
          ]}
          talk={[[w(19, 2) + 0.35, g(10) - 0.05]]}
          holdR={<Ladle />}
        />
        {(
          [
            ['boy', 640, w(16, 1), 0],
            ['girl', 800, w(16, 2), 1],
            ['girl2', 960, w(16, 3), 2],
          ] as const
        ).map(([kind, x, at, i]) => (
          <Character
            key={kind} kind={kind} t={t} frame={frame} at={at} y={F}
            x={x + 300 * (1 - io(lin(at, 1)))} walk={t < at + 1}
            keys={[
              [0, {look: -1, la: 6, ra: 6}],
              [w(16, 4) + i * 0.12, i === 0 ? {look: -1, la: 150, le: 40, head: -4, hop: 26} : {look: -1, ra: 40, re: 60, head: 4, hop: 18}],
              [w(16, 4) + i * 0.12 + 0.3, {hop: 0}],
              [w(17, 1) + i * 0.1, i === 0 ? {la: 140, le: 60, hop: 14} : {ra: 30, re: 120, la: 30, le: 120}],
              [w(17, 1) + i * 0.1 + 0.25, {hop: 0}],
              [w(17, 4) + 0.3, {look: -1, la: 20, ra: 20, head: i === 1 ? -4 : 0}],
              [w(18, 0), i === 1 ? {look: -1, la: 130, le: 70, head: -6} : {look: -1, head: 3}],
              [w(19, 2) + 0.3, {look: -1, la: 10, ra: 10, head: 0}],
            ]}
            talk={i === 0 ? [[w(17, 0) - 0.05, w(17, 4) + 0.35]] : i === 1 ? [[w(18, 0) - 0.05, w(19, 2) + 0.4]] : []}
          />
        ))}
        <Say t={t} at={w(17, 0)} out={w(18, 0)} x={660} y={1030} text="إيش الحكاية؟" tail={-20} />
        <Say t={t} at={w(18, 0)} out={w(19, 0)} x={780} y={1040} text="وإيش سرّ طعمها؟" tail={10} />
        <Par f={1.5}><Palm x={1180} y={2100} s={1.3} c="#4E6A30" /></Par>
      </g>
    );
  } else if (si === 7) {
    cam = [[g(10), 1.3, 500, 1120], [g(11), 1.46, 520, 1110]];
    body = (
      <g>
        <rect x={-500} y={-200} width={2100} height={F + 200} fill="url(#gWall)" />
        <Pendant x={760} y={560} />
        <RawshanF x={-200} y={700} w={300} h={320} lit />
        <rect x={-500} y={1300} width={2100} height={300} fill="url(#gWood)" {...FS} />
        <rect x={-500} y={1280} width={2100} height={30} fill="#5A3418" {...FS} />
        <Character
          kind="salma" t={t} frame={frame} at={-1} x={330} y={F} s={1.04}
          keys={[
            [0, {la: 32, le: -130, look: 0.2, head: -4}],
            [w(20, 1), {la: 10, ra: 70, re: 30, look: 1, head: 6}],
            [w(21, 1), {la: 10, ra: 78, re: 36, look: 0, head: 8, closed: true}],
            [w(21, 1) + 0.45, {la: 10, ra: 78, re: 36, look: 0, head: 4, closed: false}],
          ]}
          talk={[[w(20, 0) - 0.05, g(11) - 0.15]]}
          holdR={<SpiceJar c={SPICE[0]} />}
        />
        <rect x={-500} y={1420} width={2100} height={800} fill="url(#gWood)" {...FS} />
        {[[560, 0], [880, 2], [1010, 3]].map(([x, i]) => <path key={x} d={`M${x - 90} 1430 Q${x} ${1340 - (i % 2) * 30} ${x + 90} 1430 Z`} fill={SPICE[i]} {...FS} />)}
        <path d="M600 1180 L840 1180 Q836 1420 720 1426 Q604 1420 600 1180 Z" fill="url(#gGold)" {...FS} />
        <rect x={586} y={1166} width={268} height={26} rx={8} fill="#B48A3A" {...FS} />
        <path d="M760 1190 L900 1000 L928 1018 L790 1206 Z" fill="#9B7230" {...FS} />
        {t >= w(21, 0) &&
          Array.from({length: 12}, (_, i) => {
            const f = ((t - w(21, 0)) * 1.6 + random('sp' + i)) % 1;
            return <circle key={i} cx={640 + random('sx' + i) * 120} cy={1080 + f * 120} r={8 + (i % 3) * 4} fill={SPICE[i % 6]} />;
          })}
        <Tag t={t} at={w(21, 1)} x={720} y={900} text="الخلطة" size={80} />
        <Par f={1.5}><Sack x={-30} y={1960} c={SPICE[4]} /></Par>
        <Sparkles t={t} at={w(21, 1)} n={8} x0={420} x1={980} y0={780} y1={1200} />
      </g>
    );
  }
  return {cam, body};
  };
  // scene index + connected transitions: pushes follow the action (camera rises, follows the walk), zooms go through a shared object
  const B = [0, g(2), g(3), g(5), g(6), g(7), g(8), g(10), g(11)];
  type Tr = {k: 'push'; d: [number, number]} | {k: 'zoom'; a: [number, number]; b: [number, number]; match?: boolean};
  const TR: Tr[] = [
    {k: 'push', d: [-1, 0]}, // one continuous street: same sky, same ground
    {k: 'zoom', a: [940, 1225], b: [910, 810]}, // through the lit rawshan into the kitchen
    {k: 'zoom', a: [560, 552], b: [800, 640], match: true}, // into the kitchen lamp… out of the night moon
    {k: 'push', d: [-1, 0]}, // follow Luay walking right into his shop
    {k: 'push', d: [-1, 0]}, // …and on out into the alley
    {k: 'push', d: [1, 0]}, // pan back left to Salma's door as the kids walk over
    {k: 'zoom', a: [300, 910], b: [330, 884]}, // push in on Salma for the secret
  ];
  let si = 0;
  while (si < B.length - 2 && t >= B[si + 1]) si++;
  const HALF = 0.5;
  const sine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
  const layer = (i: number, tf: string, blur: string | null, op = 1, clip = true) => {
    const {cam, body} = build(i);
    return (
      <g key={i} transform={tf} opacity={op}>
        <g clipPath={clip ? 'url(#frameClip)' : undefined} filter={blur ? `url(#mb${i})` : undefined}>
          {blur && (
            <defs>
              <filter id={`mb${i}`} x="-5%" y="-5%" width="110%" height="110%">
                <feGaussianBlur stdDeviation={blur} />
              </filter>
            </defs>
          )}
          {clip && <rect width={W} height={H} fill="#3A1C0C" />}
          <g transform={camAt(cam, t)}>{body}</g>
        </g>
      </g>
    );
  };
  const toScreen = (i: number, p: [number, number]) => {
    const c = camVals(build(i).cam, t);
    return [540 + c.s * (p[0] - c.x), 1000 + c.s * (p[1] - c.y)];
  };
  let scene: React.ReactNode;
  const next = si + 1 < B.length - 1 && t > B[si + 1] - HALF ? si + 1 : -1;
  const prev = si > 0 && t < B[si] + HALF ? si - 1 : -1;
  const TRANSITIONS = false;
  if (TRANSITIONS && (next >= 0 || prev >= 0)) {
    const from = next >= 0 ? si : prev;
    const to = from + 1;
    const c = B[to];
    const raw = clamp01((t - (c - HALF)) / (2 * HALF));
    const u = sine(raw);
    const tr = TR[from];
    const pk = Math.sin(Math.PI * raw);
    if (tr.k === 'push') {
      const [mx, my] = tr.d;
      const D = mx ? W : H;
      const b = pk * 9;
      const bl = b > 0.6 ? `${mx ? b : 0.01} ${my ? b : 0.01}` : null;
      // a plaster pillar rides the seam, so the walk carries us through a doorway into the next place
      const jx = mx < 0 ? W * (1 - u) : W * u;
      scene = (
        <>
          {layer(from, `translate(${mx * u * D} ${my * u * D})`, bl)}
          {layer(to, `translate(${-mx * (1 - u) * D} ${-my * (1 - u) * D})`, bl)}
          {mx !== 0 && (
            <g transform={`translate(${jx} 0)`} filter={bl ? `url(#mb${from})` : undefined}>
              <rect x={-120} y={0} width={240} height={H} fill="url(#gPillar)" />
              <rect x={-150} y={0} width={30} height={H} fill="rgba(40,18,6,.35)" />
              <rect x={120} y={0} width={30} height={H} fill="rgba(40,18,6,.35)" />
              <rect x={-140} y={300} width={280} height={40} fill="#D8B98A" />
              <rect x={-140} y={1500} width={280} height={60} fill="#C9A87A" />
            </g>
          )}
        </>
      );
    } else {
      // zoom-through: grow into the shared object, the next scene grows out of the same spot
      const [ax, ay] = toScreen(from, tr.a);
      const [bx, by] = toScreen(to, tr.b);
      const so = 1 + Math.pow(u, 2) * (tr.match ? 6 : 2.6);
      const sn = tr.match ? 1 + Math.pow(1 - u, 2) * 5 : 0.82 + 0.18 * u;
      const ox = ax + (540 - ax) * u, oy = ay + (960 - ay) * u; // the old focus slides to centre while growing
      const nx = tr.match ? bx + (540 - bx) * (1 - u) : bx, ny = tr.match ? by + (960 - by) * (1 - u) : by;
      const b = pk * 6;
      const bl = b > 0.6 ? `${b}` : null;
      scene = (
        <>
          {layer(from, `translate(${ox} ${oy}) scale(${so}) translate(${-ax} ${-ay})`, bl, 1, false)}
          {layer(to, `translate(${nx} ${ny}) scale(${sn}) translate(${-bx} ${-by})`, bl, tr.match ? (raw >= 0.5 ? 1 : 0) : clamp01((raw - 0.3) / 0.35), false)}
          {tr.match && <rect width={W} height={H} fill="#FFF4D2" opacity={Math.pow(Math.sin(Math.PI * raw), 3)} />}
        </>
      );
    }
  } else scene = layer(si, '', null);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <FlatDefs />
      <PaperDefs />
      {scene}
      <rect width={W} height={H} fill="url(#gVig)" />
      <rect width={W} height={760} fill={isNight(t) ? 'url(#scrimN)' : 'url(#scrimD)'} />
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
          <div style={{fontFamily: /\d/.test(text) ? 'Amiri' : AR, fontSize: size, color: C.red, direction: /\d/.test(text) ? 'ltr' : 'rtl', whiteSpace: 'nowrap', letterSpacing: /\d/.test(text) ? 2 : 0}}>{text}</div>
        </div>
      </div>
    );
  const pin = (
    <svg width={56} height={56} viewBox="0 0 64 64">
      <path d="M32 4 C18 4 10 14 10 26 C10 42 32 60 32 60 C32 60 54 42 54 26 C54 14 46 4 32 4 Z" fill={C.red} />
      <circle cx={32} cy={26} r={9} fill={C.beige} />
    </svg>
  );
  const phone = (
    <svg width={54} height={54} viewBox="0 0 64 64">
      <path d="M18 6 L28 18 L22 26 Q28 38 38 42 L46 36 L58 46 L52 58 Q30 60 16 44 Q4 30 6 12 Z" fill={C.red} />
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
      {chip(A + 1.1, phone, PHONE, 1660, 58)}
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
      <Chrome light={isNight(t)} />
      {!brand && !end && <FlatScenes t={t} />}
      {brand && <BrandScene t={t} />}
      {end && <EndCard t={t} />}
      <Captions t={t} light={end || isNight(t)} />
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

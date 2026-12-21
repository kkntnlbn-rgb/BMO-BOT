import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Bar, Controller, G, INK, Ink, Person, Products, Rank, Shot, Sparkle, Studio, Trophy, Verified} from './Drawings';

/* ───────── eChampz, built on the same Mouge / Gooh template: paper, card, ink scenes, small + big caption rows ───────── */
/* brand typeface: Readex Pro (Arabic + Latin) */
const AR = 'Readex Pro';
const EN = 'Readex Pro';
loadFont({family: AR, url: staticFile('fonts/ReadexPro-Regular.ttf'), weight: '400'});
loadFont({family: AR, url: staticFile('fonts/ReadexPro-Medium.ttf'), weight: '500'});
loadFont({family: AR, url: staticFile('fonts/ReadexPro-SemiBold.ttf'), weight: '600'});
loadFont({family: AR, url: staticFile('fonts/ReadexPro-Bold.ttf'), weight: '700'});

export const W = 1080;
export const H = 1920;
export const FPS = 30;

/** brand → the template roles (red = accent, beige = light, black = text, brown = second colour) */
const C = {red: G.blue, beige: '#FFFFFF', paper: '#E3DDCD', black: G.navy, brown: G.blue};
const cfg = {
  paperGrain: 0.55, meshOpacity: 1, meshSize: 7,
  smallSize: 60, bigSize: 88, boldness: 0, captionTop: 214, captionRight: 52,
  bandColor: G.blue, bandOpacity: 0.2,
  seriesName: 'الطريق للاحتراف', stopMotionFps: 12, clickVolume: 0.09,
};
const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/* story clock: every time below is written in the original vo seconds. The voice was tightened for a ≤30s cut —
   each long pause trimmed to 0.2s (CUTS) and the whole read sped up by F — so story time ↔ real time is remapped. */
const F = 1.085;
const CUTS: [number, number][] = [
  [4.76, 5.36], [6.65, 6.83], [8.63, 8.93], [11.86, 12.05], [12.76, 13.15], [14.27, 14.6], [15.92, 16.12], [19.89, 20.11], [30.78, 31.02],
];
/** story seconds → real seconds */
export const toReal = (s: number) => (s - CUTS.reduce((n, [a, b]) => n + Math.max(0, Math.min(s, b) - a), 0)) / F;
/** real seconds → story seconds (inside a cut the clock jumps over it) */
const fromReal = (r: number) => {
  let s = r * F;
  for (const [a, b] of CUTS) if (s >= a) s += b - a;
  return s;
};
/** story seconds → frame on the real timeline */
const sec = (s: number) => Math.round(toReal(s) * FPS);
/** a story-length span starting at `at` → frames */
const span = (at: number, len: number) => sec(at + len) - sec(at);
/** source seconds (inside a clip) → frames, unscaled */
const secR = (s: number) => Math.round(s * FPS);
/** story time; `abs` = the story time where the enclosing Sequence starts */
const useT = (abs = 0) => fromReal(useCurrentFrame() / useVideoConfig().fps + toReal(abs));
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const q12 = (t: number) => Math.floor(t * cfg.stopMotionFps) / cfg.stopMotionFps;

/* ───────── timeline (seconds in vo.wav — every word measured) ───────── */
const BRAND_AT = 20.0; // «وفي eChampz» — torn blue sheet; the crown stamps on the name
const BRAND_END = 21.15;
const END_AT = 31.0; // «eChampz.. خلك اللاعب اللي تلقاه الفرق» over the end card
const FINAL_AT = 34.25;
const STORY_END = 35.05;
export const DURATION = Math.floor(toReal(STORY_END) * 100) / 100;

/* ───────── captions: each group = small row(s) + big row(s); words land on the voice ───────── */
type Word = {w: string; t: number};
type GroupDef = {small: [string, number][][]; big: [string, number][][]; hl: string[]; band?: boolean; softExit?: boolean; light?: boolean};
const GROUPS: GroupDef[] = [
  {small: [[['تدري', 0.02], ['وش', 0.4], ['الفرق', 0.56], ['بين', 1.06]]], big: [[['لاعب', 1.54], ['تلقاه', 1.94], ['الفرق', 2.32]]], hl: ['تلقاه'], band: true},
  {small: [[['ولاعب', 2.86]]], big: [[['محد', 3.7], ['يدري', 4.08], ['عنه؟', 4.34]]], hl: ['محد']},
  {small: [[['بالبداية', 5.46], ['نفس', 6.0], ['الشي..', 6.24]]], big: [[['نفس', 6.93], ['الرانك،', 7.16]], [['نفس', 7.74], ['اللعب', 8.12]]], hl: ['الرانك', 'اللعب']},
  {small: [[['بعد', 9.03], ['أول', 9.22], ['بطولة..', 9.48]]], big: [[['واحد', 10.02], ['الفرق', 10.56]], [['صارت', 10.94], ['تدوّره', 11.3]]], hl: ['تدوّره']},
  {small: [[['والثاني', 12.15]]], big: [[['ولا', 13.25], ['حد', 13.46], ['سأل', 13.64], ['عنه', 13.92]]], hl: ['سأل']},
  {small: [[['الفرق', 14.7], ['ما', 15.04], ['هو', 15.14]]], big: [[['بالمهارة..', 15.24]]], hl: ['بالمهارة']},
  {small: [[['الأول', 16.22]]], big: [[['إنجازاته', 16.7], ['بملف', 17.38]]], hl: ['بملف']},
  {small: [[['والثاني', 17.8]]], big: [[['بس', 18.6], ['سكرينشوتات', 19.06]]], hl: ['سكرينشوتات'], softExit: true},
  {small: [[['وفي', 20.21]]], big: [[['eChampz', 20.48]]], hl: [], light: true},
  {small: [[['ملفك', 21.24], ['الاحترافي', 21.86]]], big: [[['بمهاراتك', 22.46]], [['وإنجازاتك', 23.32], ['ومسيرتك', 24.24]]], hl: ['بمهاراتك', 'وإنجازاتك', 'ومسيرتك']},
  {small: [[['والفرق', 24.96]]], big: [[['تلقاك', 25.7]]], hl: ['تلقاك']},
  {small: [[['مع', 26.4], ['استوديوهات', 26.9]]], big: [[['بملفات', 27.48], ['موثّقة', 28.02]]], hl: ['موثّقة']},
  {small: [[['وعلامات', 28.64], ['تجارية', 29.4]]], big: [[['بمنتجاتها', 29.94]]], hl: ['بمنتجاتها'], softExit: true},
  {small: [[['eChampz', 31.12]]], big: [[['خلك', 32.0], ['اللاعب', 32.34]], [['اللي', 32.92], ['تلقاه', 33.14], ['الفرق', 33.52]]], hl: ['تلقاه'], light: true},
];
const toWords = (r: [string, number][]): Word[] => r.map(([w, t]) => ({w, t}));
const gStart = (g: number) => (g === 0 ? 0 : GROUPS[g].small[0][0][1] - 0.2);
const gEnd = (g: number) => (g < GROUPS.length - 1 ? gStart(g + 1) : FINAL_AT);
const isLatin = (w: string) => /[A-Za-z]/.test(w);

/* ───────── paper ground ───────── */
const Paper: React.FC<{color?: string}> = ({color = C.paper}) => (
  <AbsoluteFill style={{background: color}}>
    <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: cfg.paperGrain}}>
      <filter id="fib">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed={7} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.44  0 0 0 0.22 0" />
      </filter>
      <rect width={W} height={H} filter="url(#fib)" />
    </svg>
    <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: cfg.paperGrain * 0.64}}>
      <filter id="blot">
        <feTurbulence type="fractalNoise" baseFrequency="0.0035" numOctaves="3" seed={3} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.55  0 0 0 0 0.48  0 0 0 0.6 -0.15" />
      </filter>
      <rect width={W} height={H} filter="url(#blot)" />
    </svg>
    <div style={{position: 'absolute', left: -100, top: 1180, width: W + 200, height: 3, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.35), rgba(0,0,0,.06), transparent)', transform: 'rotate(-14deg)'}} />
  </AbsoluteFill>
);

/* ───────── frame chrome: lockup top-right, series name top-left ───────── */
const Chrome: React.FC<{light?: boolean}> = ({light}) => (
  <>
    <Img src={staticFile(`brand/lockup-${light ? 'white' : 'blue'}.png`)} style={{position: 'absolute', right: 52, top: 86, width: 230}} />
    <div dir="rtl" style={{position: 'absolute', left: 64, top: 100, fontFamily: AR, fontSize: 40, color: light ? C.beige : C.black, opacity: 0.85}}>
      {cfg.seriesName}
    </div>
  </>
);

/* ───────── screen-door mesh on raw footage + the rounded card ───────── */
const Mesh: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      opacity: cfg.meshOpacity,
      backgroundImage: `repeating-linear-gradient(0deg, rgba(20,20,40,.16) 0px, rgba(20,20,40,.16) 1.2px, transparent 1.2px, transparent ${cfg.meshSize}px), repeating-linear-gradient(90deg, rgba(20,20,40,.14) 0px, rgba(20,20,40,.14) 1.2px, transparent 1.2px, transparent ${cfg.meshSize}px)`,
      mixBlendMode: 'multiply',
    }}
  />
);
const CARD = {x: 60, y: 720, w: 960, h: 1120};
const Card: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 34, overflow: 'hidden', background: C.black, boxShadow: '0 24px 50px rgba(17,19,34,.25)'}}>
    {children}
    <Mesh />
  </div>
);
/** a clip in the card; `zoom` crops in from `origin` (used to keep the watermark out of frame) */
const Clip: React.FC<{src: string; at: number; len: number; from: number; pos?: string; zoom?: number; origin?: string}> = ({src, at, len, from, pos = 'center', zoom = 1, origin = '50% 50%'}) => (
  <Sequence from={sec(at)} durationInFrames={span(at, len) + 1} layout="none">
    <AbsoluteFill style={{filter: 'saturate(.95) contrast(1.04)', transform: `scale(${zoom})`, transformOrigin: origin}}>
      <OffthreadVideo src={staticFile(`media/${src}.mp4`)} startFrom={secR(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
    </AbsoluteFill>
  </Sequence>
);

/* ───────── caption rows: the band and the words land instantly on the voice ───────── */
const norm = (w: string) => w.replace(/[«»،,.؟?:!؛"']/g, '');
type Row = {ws: Word[]; size: number; bold?: boolean};
const rowAt = (r: Row) => r.ws[0].t - 0.16;
let measureCtx: CanvasRenderingContext2D | null = null;
const fitSize = (r: Row) => {
  if (typeof document === 'undefined') return r.size;
  measureCtx = measureCtx ?? document.createElement('canvas').getContext('2d');
  if (!measureCtx) return r.size;
  measureCtx.font = `${r.bold ? 700 : 500} ${r.size}px "${AR}"`;
  const gap = r.size * 0.24 * (r.ws.length - 1);
  const w = r.ws.reduce((n, x) => n + measureCtx!.measureText(x.w).width, 0) + gap + r.size * 0.32 + (r.bold ? r.size * cfg.boldness * 2 * r.ws.length : 0);
  const avail = W - cfg.captionRight - 40 - 8;
  return w > avail ? Math.floor(r.size * (avail / w)) : r.size;
};
const BandRow: React.FC<{t: number; r: Row; hl: string[]; color: string; band?: string; accent: string}> = ({t, r, hl, color, band, accent}) => {
  const kb = t >= r.ws[0].t ? 1 : 0;
  const size = fitSize(r);
  return (
    <div style={{position: 'relative', maxWidth: '100%', padding: `${size * 0.02}px ${size * 0.16}px ${size * 0.1}px`}}>
      {band && kb > 0 && <div style={{position: 'absolute', inset: 0, background: band, borderRadius: 4}} />}
      <div dir="rtl" style={{position: 'relative', display: 'flex', flexWrap: 'wrap', columnGap: size * 0.24, fontFamily: AR, fontSize: size, lineHeight: 1.22, color, whiteSpace: 'nowrap'}}>
        {r.ws.map((x, i) => {
          const lat = isLatin(x.w);
          return (
            <span
              key={i}
              style={{
                opacity: t >= x.t ? 1 : 0,
                display: 'inline-block',
                fontFamily: lat ? EN : AR,
                fontWeight: r.bold ? 700 : 500,
                alignSelf: lat ? 'center' : undefined,
                WebkitTextStroke: r.bold && !lat && cfg.boldness > 0 ? `${size * cfg.boldness}px currentColor` : undefined,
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
const groupRows = (g: number): Row[] => {
  const d = GROUPS[g];
  return [...d.small.map((r) => ({ws: toWords(r), size: cfg.smallSize})), ...d.big.map((r) => ({ws: toWords(r), size: cfg.bigSize, bold: true}))];
};
const rowTimes = () => GROUPS.flatMap((_, g) => groupRows(g).map(rowAt));
/** captions read absolute film time (`abs`) so they work inside any Sequence */
const Captions: React.FC<{abs?: number}> = ({abs = 0}) => {
  const t = useT(abs);
  const g = GROUPS.findIndex((_, i) => t >= gStart(i) && t < gEnd(i));
  if (g < 0) return null;
  const d = GROUPS[g];
  const light = !!d.light;
  const out = d.softExit ? gEnd(g) : 999;
  const ko = p(t, out - 0.34, 0.34, inOut);
  if (ko >= 1) return null;
  return (
    <div style={{position: 'absolute', right: cfg.captionRight, left: 40, top: cfg.captionTop, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, opacity: 1 - ko, transform: `translateY(${ko * -26}px)`, filter: ko > 0 ? `blur(${ko * 7}px)` : undefined}}>
      {groupRows(g).map((r, i) => (
        <BandRow key={i} t={t} r={r} hl={d.hl} color={light ? C.beige : C.black} band={d.band ? hexA(cfg.bandColor, cfg.bandOpacity) : undefined} accent={light ? G.lime : C.red} />
      ))}
    </div>
  );
};

/* ───────── shots inside the card (hard cuts on the voice) ───────── */
const SHOTS: {at: number; len: number; src: string; from: number; pos?: string; zoom?: number; origin?: string}[] = [
  {at: 0, len: 2.8, src: 'players1', from: 0, pos: '50% 0%', zoom: 1.12, origin: '50% 0%'}, // لاعب تلقاه الفرق — the champion celebrates
  {at: 2.8, len: 2.6, src: 'woods', from: 0, pos: '50% 30%'}, // ولاعب محد يدري عنه — Woods' reaction
  {at: 24.9, len: 1.4, src: 'players2', from: 0, pos: '50% 20%'}, // والفرق تلقاك — the team flexes
];
const inShot = (t: number) => SHOTS.some((s) => t >= s.at && t < s.at + s.len);
const inBrand = (t: number) => t >= BRAND_AT && t < BRAND_END;

const Story: React.FC = () => {
  const t = useT();
  const brand = inBrand(t);
  const shot = inShot(t);
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      {shot && (
        <Card>
          {SHOTS.map((s, i) => (
            <Clip key={i} src={s.src} at={s.at} len={s.len} from={s.from} pos={s.pos} zoom={s.zoom} origin={s.origin} />
          ))}
        </Card>
      )}
      {!shot && !brand && <DrawScenes t={t} />}
      {brand && <BrandScene t={t} />}
      {!brand && <Captions />}
    </AbsoluteFill>
  );
};

/* ───────── «وفي eChampz»: torn blue sheet, the crown stamps on the name (no waves) ───────── */
const TORN = (() => {
  let d = `M0 ${H + 40} L0 70`;
  for (let x = 0; x <= W; x += 36) d += ` L${x} ${70 + (random('torn' + x) - 0.5) * 46}`;
  return d + ` L${W} ${H + 40} Z`;
})();
const MARK_R = 1409 / 1053; // the crown mark is taller than wide
const Seal: React.FC<{t: number; at: number; size: number}> = ({t, at, size}) => {
  const k = p(t, at, 0.7, Easing.bezier(0.34, 1.4, 0.64, 1));
  return (
    <Img
      src={staticFile('brand/mark-white.png')}
      style={{width: size, height: size * MARK_R, opacity: Math.min(1, k * 2), transform: `scale(${1.6 - 0.6 * k}) rotate(${(1 - k) * -40}deg)`}}
    />
  );
};
const BrandScene: React.FC<{t: number}> = ({t}) => {
  const A = BRAND_AT;
  const S = 20.48; // «eChampz»
  const tq = q12(t);
  const rise = p(tq, A, 0.3, Easing.bezier(0.2, 1.2, 0.4, 1));
  const stamp = p(t, S - 0.08, 0.32, Easing.bezier(0.34, 1.7, 0.64, 1));
  const hit = t >= S - 0.08 && t < S + 0.09 ? 1 : 0;
  const push = 1 + Math.max(0, t - A) * 0.025;
  const word = p(t, S + 0.15, 0.4, ease);
  const MW = 300;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${push}) translateY(${hit * 6}px)`}}>
        <svg width={W} height={H + 80} style={{position: 'absolute', left: 0, top: (1 - rise) * (H + 140) - 40, transform: `rotate(${(1 - rise) * -4}deg)`, filter: 'drop-shadow(0 -14px 24px rgba(17,19,34,.3))'}}>
          <path d={TORN} fill={G.blue} />
          <path d={TORN} fill="none" stroke={C.beige} strokeOpacity={0.35} strokeWidth={3} />
        </svg>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: 12}, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const r1 = 280, r2 = 360 + (i % 2) * 40;
            return <Ink key={i} t={t} at={S - 0.04} dur={0.25} w={7} color={i % 3 === 0 ? G.lime : C.beige} d={`M${540 + Math.cos(a) * r1} ${1030 + Math.sin(a) * r1} L${540 + Math.cos(a) * r2} ${1030 + Math.sin(a) * r2}`} />;
          })}
        </svg>
        {t >= S - 0.08 && (
          <div style={{position: 'absolute', left: 540 - MW / 2, top: 1030 - (MW * MARK_R) / 2, width: MW, height: MW * MARK_R, transform: `scale(${2.2 - 1.2 * stamp}) rotate(${(1 - stamp) * -30}deg)`, opacity: Math.min(1, stamp * 3), filter: `drop-shadow(0 ${16 * stamp}px 20px rgba(0,0,0,.3))`}}>
            <Img src={staticFile('brand/mark-white.png')} style={{width: '100%', height: '100%'}} />
          </div>
        )}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1340, display: 'flex', justifyContent: 'center', clipPath: `inset(-10% ${(1 - word) * 100}% -10% 0)`, transform: `translateY(${(1 - word) * 20}px)`}}>
          <Img src={staticFile('brand/logoword-white.png')} style={{width: 520}} />
        </div>
        <Chrome light />
      </AbsoluteFill>
      <Captions />
    </AbsoluteFill>
  );
};

/* ───────── hand-drawn scenes ───────── */
const Disc: React.FC<{t: number; at: number; color: string; cx?: number; cy?: number; r?: number}> = ({t, at, color, cx = 540, cy = 1260, r = 420}) => {
  const k = p(q12(t), at, 0.35, Easing.bezier(0.34, 1.4, 0.64, 1));
  return <circle cx={cx} cy={cy} r={r * k} fill={color} />;
};
const Label: React.FC<{t: number; at: number; x: number; y: number; text: string; color?: string; size?: number}> = ({t, at, x, y, text, color = INK, size = 78}) =>
  q12(t) >= at ? (
    <text x={x} y={y} fontFamily={AR} fontWeight={600} fontSize={size * 0.85} fill={color} textAnchor="middle">
      {text}
    </text>
  ) : null;
/** a stamped word (the Mouge «ثابت» stamp) */
const Stamp: React.FC<{t: number; at: number; x: number; y: number; text: string; w?: number; color?: string; rot?: number}> = ({t, at, x, y, text, w = 420, color = C.red, rot = -10}) => {
  const k = p(t, at, 0.3, Easing.bezier(0.34, 1.7, 0.64, 1));
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${2 - k})`} opacity={Math.min(1, k * 3)}>
      <rect x={-w / 2} y={-85} width={w} height={150} rx={18} fill={C.paper} stroke={color} strokeWidth={12} />
      <text x={0} y={35} fontFamily={AR} fontSize={110} fill={color} textAnchor="middle">{text}</text>
    </g>
  );
};
/** a small team crest that flies in and settles around the player */
const Crest: React.FC<{t: number; at: number; x: number; y: number; c: string; fromX: number; fromY: number}> = ({t, at, x, y, c, fromX, fromY}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const k = p(tq, at, 0.35, Easing.bezier(0.2, 1.3, 0.4, 1));
  return (
    <g transform={`translate(${fromX + (x - fromX) * k} ${fromY + (y - fromY) * k}) rotate(${(1 - k) * 40})`}>
      <path d="M0 -70 L56 -48 L56 8 Q56 52 0 74 Q-56 52 -56 8 L-56 -48 Z" fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-24 -8 L-24 -34 L-12 -20 L0 -40 L12 -20 L24 -34 L24 -8 Z" fill={G.white} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-24} y={4} width={48} height={12} rx={4} fill={G.white} stroke={INK} strokeWidth={4} />
      <rect x={-24} y={24} width={32} height={12} rx={4} fill={G.white} stroke={INK} strokeWidth={4} />
    </g>
  );
};
/** a profile card frame (w × h centred on 0,0) with a header strip */
const ProfileFrame: React.FC<{t: number; at: number; w: number; h: number; head: string}> = ({t, at, w, h, head}) => (
  <g>
    <Ink t={t} at={at} dur={0.35} d={`M${-w / 2 + 30} ${-h / 2} L${w / 2 - 30} ${-h / 2} Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 30} L${w / 2} ${h / 2 - 30} Q${w / 2} ${h / 2} ${w / 2 - 30} ${h / 2} L${-w / 2 + 30} ${h / 2} Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 30} L${-w / 2} ${-h / 2 + 30} Q${-w / 2} ${-h / 2} ${-w / 2 + 30} ${-h / 2} Z`} fill={G.white} w={9} />
    {q12(t) >= at + 0.15 && <path d={`M${-w / 2 + 5} ${-h / 2 + 150} L${-w / 2 + 5} ${-h / 2 + 30} Q${-w / 2 + 5} ${-h / 2 + 5} ${-w / 2 + 30} ${-h / 2 + 5} L${w / 2 - 30} ${-h / 2 + 5} Q${w / 2 - 5} ${-h / 2 + 5} ${w / 2 - 5} ${-h / 2 + 30} L${w / 2 - 5} ${-h / 2 + 150} Z`} fill={head} />}
  </g>
);

const DrawScenes: React.FC<{t: number}> = ({t}) => {
  const tq = q12(t);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <g transform="translate(540 1260) scale(1.2) translate(-540 -1260)">
        {t >= 5.4 && t < 8.95 && (
          // بالبداية نفس الشي — two players side by side; same rank, same game
          <g>
            <Disc t={t} at={5.4} color={C.brown} />
            <g transform="translate(395 1330)"><Person t={t} at={5.5} kind="hair" seed="a" s={1.35} look={1} headset={G.coral} /></g>
            <g transform="translate(685 1330)"><Person t={t} at={5.62} kind="cap" seed="b" s={1.35} look={-1} headset={G.cyan} /></g>
            <Ink t={t} at={6.24} dur={0.2} w={16} color={G.white} d="M510 1230 L570 1230 M510 1270 L570 1270" />
            {[395, 685].map((x, i) => (
              <g key={x} transform={`translate(${x} 1040) scale(0.8)`}>
                <Rank t={t} at={6.93 + i * 0.08} c={G.lime} seed={'r' + i} />
              </g>
            ))}
            {[395, 685].map((x, i) => (
              <g key={x} transform={`translate(${x} 1580) scale(0.55)`}>
                <Controller t={t} at={7.74 + i * 0.08} c={i ? G.cyan : G.coral} seed={'c' + i} />
              </g>
            ))}
          </g>
        )}
        {t >= 8.95 && t < 10.0 && (
          // بعد أول بطولة — the trophy
          <g>
            <Disc t={t} at={8.95} color={G.coral} />
            <g transform="translate(540 1230) scale(1.45)"><Trophy t={t} at={9.03} /></g>
            {[{x: 300, y: 980}, {x: 790, y: 1020}, {x: 260, y: 1460}, {x: 820, y: 1480}].map((s, i) => (
              <Sparkle key={i} t={t} at={9.48 + i * 0.06} x={s.x} y={s.y} r={30} c={G.lime} />
            ))}
          </g>
        )}
        {t >= 10.0 && t < 12.05 && (
          // واحد الفرق صارت تدوّره — team crests fly in and circle the champion
          <g>
            <Disc t={t} at={10.0} color={C.brown} />
            {tq >= 10.0 && <path d="M440 860 L640 860 L760 1660 L320 1660 Z" fill={G.white} opacity={0.18} />}
            <g transform="translate(540 1380)"><Person t={t} at={10.05} kind="hair" seed="a" s={1.6} mouth="smile" headset={G.coral} /></g>
            <g transform="translate(540 1050) scale(0.5)"><Trophy t={t} at={10.1} /></g>
            <Crest t={t} at={10.56} x={300} y={1150} c={G.lime} fromX={-100} fromY={1000} />
            <Crest t={t} at={10.94} x={780} y={1150} c={G.cyan} fromX={1180} fromY={1000} />
            <Crest t={t} at={11.3} x={300} y={1420} c={G.coral} fromX={-100} fromY={1700} />
            <Crest t={t} at={11.45} x={780} y={1420} c={G.white} fromX={1180} fromY={1700} />
          </g>
        )}
        {t >= 12.05 && t < 14.6 && (
          // والثاني ولا حد سأل عنه — the other one, greyed out, an empty inbox
          <g>
            <Disc t={t} at={12.05} color="#8A8C99" />
            <g transform="translate(470 1380)"><Person t={t} at={12.15} kind="cap" seed="b" s={1.6} grey headset={G.cyan} /></g>
            {tq >= 13.25 && (
              <g transform="translate(760 1060) rotate(6)">
                <path d="M-110 -70 Q-110 -100 -80 -100 L80 -100 Q110 -100 110 -70 L110 40 Q110 70 80 70 L-20 70 L-60 110 L-56 70 L-80 70 Q-110 70 -110 40 Z" fill={G.white} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                <text x={0} y={22} fontFamily={AR} fontSize={110} fill={INK} textAnchor="middle">٠</text>
              </g>
            )}
            <Ink t={t} at={13.92} dur={0.35} w={4} color={G.white} d="M120 880 L300 880 M120 880 L120 1060 M120 880 L280 1040 M120 940 Q170 960 180 880 M120 1000 Q220 1010 240 880" />
          </g>
        )}
        {t >= 14.6 && t < 16.1 && (
          // الفرق ما هو بالمهارة — same skill, bar for bar
          <g>
            <Disc t={t} at={14.6} color={G.lime} />
            <g transform="translate(390 1200)"><Person t={t} at={14.7} kind="hair" seed="a" s={1.1} headset={G.coral} /></g>
            <g transform="translate(690 1200)"><Person t={t} at={14.78} kind="cap" seed="b" s={1.1} headset={G.cyan} /></g>
            {[390, 690].map((x, i) => (
              <g key={x} transform={`translate(${x} 0)`}>
                {[0, 1, 2].map((j) => (
                  <Bar key={j} t={t} at={15.0 + j * 0.06} k={p(tq, 15.24, 0.4) * [0.85, 0.7, 0.9][j]} c={[G.blue, G.coral, G.cyan][j]} y={1360 + j * 56} w={240} />
                ))}
              </g>
            ))}
            <Ink t={t} at={15.3} dur={0.2} w={16} color={INK} d="M515 1400 L565 1400 M515 1440 L565 1440" />
          </g>
        )}
        {t >= 16.1 && t < 20.0 && (
          // الأول إنجازاته بملف — the profile builds up piece by piece and stays;
          // والثاني بس سكرينشوتات — it slides aside while crooked screenshots pile up next to it
          (() => {
            const side = p(tq, 17.75, 0.35, inOut);
            return (
              <g>
                <Disc t={t} at={16.1} color={G.cyan} cx={540 - side * 200} r={420 - side * 90} />
                <Disc t={t} at={17.8} color={G.coral} cx={720} cy={1300} r={280} />
                <Shot t={t} at={18.6} x={660} y={1220} r={-12} c={G.cyan} seed="s1" />
                <Shot t={t} at={19.06} x={780} y={1190} r={10} c={G.lime} seed="s2" />
                <Shot t={t} at={19.25} x={720} y={1390} r={-4} c={G.blue} seed="s3" />
                <Shot t={t} at={19.45} x={640} y={1470} r={16} c={G.white} seed="s4" />
                <Shot t={t} at={19.6} x={800} y={1450} r={-18} c={G.cyan} seed="s5" />
                <g transform={`translate(${540 - side * 230} ${1260 - side * 20}) scale(${1 - side * 0.32})`}>
                  <ProfileFrame t={t} at={16.15} w={500} h={660} head={G.blue} />
                  {tq >= 16.25 && <image href={staticFile('brand/mark-white.png')} x={-220} y={-310} width={50} height={50 * MARK_R} />}
                  <g transform="translate(0 -180)"><Person t={t} at={16.3} kind="hair" seed="a" s={0.95} mouth="smile" headset={G.coral} /></g>
                  {tq >= 16.5 && <rect x={-150} y={-30} width={300} height={26} rx={13} fill={INK} />}
                  {tq >= 16.6 && <rect x={-100} y={10} width={200} height={18} rx={9} fill={INK} opacity={0.35} />}
                  {[-130, 0, 130].map((x, i) => (
                    <g key={x} transform={`translate(${x} 130) scale(0.42)`}>
                      <Trophy t={t} at={16.7 + i * 0.22} c={['#FFC531', '#C9CED6', '#E39A5B'][i]} />
                    </g>
                  ))}
                  {[0, 1, 2, 3].map((i) => (tq >= 17.1 + i * 0.08 ? <circle key={i} cx={-90 + i * 60} cy={250} r={18} fill={[G.blue, G.lime, G.coral, G.cyan][i]} stroke={INK} strokeWidth={5} /> : null))}
                  <g transform="translate(170 -250)"><Verified t={t} at={17.38} r={56} /></g>
                </g>
              </g>
            );
          })()
        )}
        {t >= 21.15 && t < 24.9 && (
          // ملفك الاحترافي بمهاراتك وإنجازاتك ومسيرتك — the eChampz profile fills in
          <g>
            <Disc t={t} at={21.15} color={C.brown} />
            <g transform="translate(540 1260)">
              <ProfileFrame t={t} at={21.2} w={620} h={820} head={G.blue} />
              {tq >= 21.3 && <image href={staticFile('brand/mark-white.png')} x={-280} y={-390} width={60} height={60 * MARK_R} />}
              <g transform="translate(0 -230)"><Person t={t} at={21.3} kind="hair" seed="a" s={1.05} mouth="smile" headset={G.coral} /></g>
              <g transform="translate(220 -310)"><Verified t={t} at={21.86} r={50} /></g>
              {tq >= 21.5 && <rect x={-140} y={-110} width={280} height={24} rx={12} fill={INK} />}
              {[0, 1, 2].map((j) => (
                <Bar key={j} t={t} at={22.46 + j * 0.08} k={p(tq, 22.5 + j * 0.08, 0.5) * [0.92, 0.78, 0.86][j]} c={[G.blue, G.coral, G.cyan][j]} y={-60 + j * 54} w={460} />
              ))}
              {[-150, -50, 50, 150].map((x, i) => (
                <g key={x} transform={`translate(${x} 160)`}>
                  {i < 3 ? (
                    <g transform="scale(0.32)"><Trophy t={t} at={23.32 + i * 0.08} c={['#FFC531', '#C9CED6', '#E39A5B'][i]} /></g>
                  ) : (
                    <g transform="scale(0.45)"><Rank t={t} at={23.6} c={G.lime} seed="rk" /></g>
                  )}
                </g>
              ))}
              <Ink t={t} at={24.24} dur={0.4} w={9} color={INK} d="M-220 300 L220 300" />
              {[-220, -73, 73, 220].map((x, i) =>
                tq >= 24.3 + i * 0.08 ? <circle key={x} cx={x} cy={300} r={20} fill={i === 3 ? G.blue : G.white} stroke={INK} strokeWidth={6} /> : null,
              )}
            </g>
          </g>
        )}
        {t >= 26.3 && t < 28.55 && (
          // مع استوديوهات بملفات موثّقة — a studio, verified
          <g>
            <Disc t={t} at={26.3} color={G.coral} />
            <g transform="translate(540 1270) scale(1.1)"><Studio t={t} at={26.9} /></g>
            <g transform="translate(790 1000)"><Verified t={t} at={28.02} r={80} /></g>
            <Stamp t={t} at={28.08} x={540} y={1620} text="موثّق" w={340} color={G.blue} />
          </g>
        )}
        {t >= 28.55 && t < END_AT && (
          // وعلامات تجارية بمنتجاتها — brand products on the shelf
          <g>
            <Disc t={t} at={28.55} color={G.lime} />
            <g transform="translate(540 1260) scale(1.05)"><Products t={t} at={28.7} /></g>
            {[{x: 260, y: 1020}, {x: 820, y: 1000}, {x: 540, y: 920}].map((s, i) => (
              <Sparkle key={i} t={t} at={29.94 + i * 0.06} x={s.x} y={s.y} r={34} c={G.blue} />
            ))}
            {tq >= 29.94 && (
              <g transform="translate(800 1560) rotate(-10)">
                <path d="M-90 -40 L60 -40 L100 0 L60 40 L-90 40 Z" fill={G.white} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <circle cx={52} cy={0} r={9} fill={INK} />
                <rect x={-70} y={-10} width={90} height={20} rx={10} fill={G.blue} />
              </g>
            )}
          </g>
        )}
      </g>
    </svg>
  );
};

/* ───────── end card (no waves) + final stamp ───────── */
const EndCard: React.FC = () => {
  const t = useT(END_AT);
  const k = p(t, END_AT + 0.1, 0.6);
  return (
    <AbsoluteFill>
      <Paper color={G.blue} />
      <div style={{position: 'absolute', left: W / 2 - 130, top: 830}}>
        <Seal t={t} at={END_AT + 0.1} size={260} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1240, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>
        <Img src={staticFile('brand/logoword-white.png')} style={{width: 560}} />
      </div>
      <Chrome light />
      <Captions abs={END_AT} />
    </AbsoluteFill>
  );
};
const Final: React.FC = () => {
  const t = useCurrentFrame() / FPS; // plain real seconds
  return (
    <AbsoluteFill>
      <Paper color={G.navy} />
      <div style={{position: 'absolute', left: W / 2 - 140, top: H / 2 - 420}}>
        <Seal t={t} at={0} size={280} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: H / 2 + 60, display: 'flex', justifyContent: 'center', visibility: t > 0.3 ? 'visible' : 'hidden'}}>
        <Img src={staticFile('brand/logoword-white.png')} style={{width: 500}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: H / 2 + 230, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 46, color: G.lime, visibility: t > 0.3 ? 'visible' : 'hidden'}}>echampz.com</div>
    </AbsoluteFill>
  );
};

/** hand-pulled paper wipe between big sections */
const Wipe: React.FC<{at: number; color: string}> = ({at, color}) => {
  const t = useT();
  const k = interpolate(q12(t), [at - 0.3, at, at + 0.3], [-1, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (k <= -1 || k >= 1) return null;
  return <AbsoluteFill style={{background: color, transform: `translateX(${k * -1100}px)`, boxShadow: '0 0 40px rgba(0,0,0,.3)'}} />;
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.paper}}>
    <Sequence durationInFrames={sec(END_AT)}>
      <Story />
    </Sequence>
    <Sequence from={sec(END_AT)} durationInFrames={span(END_AT, FINAL_AT - END_AT)}>
      <EndCard />
    </Sequence>
    <Sequence from={sec(FINAL_AT)}>
      <Final />
    </Sequence>
    <Wipe at={END_AT} color={G.navy} />
    <Wipe at={FINAL_AT} color={G.blue} />

    <Audio src={staticFile('media/vo.wav')} />
    {rowTimes()
      .filter((x) => x >= 0 && x < FINAL_AT)
      .map((x, i) => (
        <Sequence key={i} from={sec(x)} durationInFrames={secR(0.3)}>
          <Audio src={staticFile('sfx/click.wav')} volume={cfg.clickVolume} />
        </Sequence>
      ))}
  </AbsoluteFill>
);

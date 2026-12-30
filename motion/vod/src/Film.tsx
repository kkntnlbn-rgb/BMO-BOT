import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {INK, Ink} from './Drawings';

/* ───────── VOD Roasters — single-origin coffee, in the Mouge / Meraki paper style ───────── */
const AR = 'Panorama Naskh';
const EN = 'Amiri';
loadFont({family: AR, url: staticFile('fonts/PanoramaNaskh-Regular.otf')});
loadFont({family: EN, url: staticFile('fonts/Amiri-Regular.ttf'), weight: '400'});
loadFont({family: EN, url: staticFile('fonts/Amiri-Bold.ttf'), weight: '700'});

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 42.4;
const sec = (s: number) => Math.round(s * FPS);
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const back = Easing.bezier(0.34, 1.4, 0.64, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const q12 = (t: number) => Math.floor(t * 12) / 12;

/* brand */
const RED = '#AA1945';
const CREAM = '#F5F5DC';
const PAPER = '#F1ECD8';
const TEXT = '#2A0F16';
const COFFEE = '#4A2418';

/* ───────── voice-over words (measured on vo.wav, intro trimmed, pauses tightened) ───────── */
type Word = {w: string; t: number};
/** the origins run (4.9–22.1 s of the read) is played 1.15× faster; remap the measured times */
const SPEED = 1.15;
const R = (t: number) => (t < 4.9 ? t : t < 22.1 ? 4.9 + (t - 4.9) / SPEED : t - (22.1 - 4.9) * (1 - 1 / SPEED));
const L = (s: string): Word[] =>
  s.split(' ').map((x) => {
    if (x === '|') return {w: '|', t: 0};
    const [w, t] = x.split('@');
    return {w, t: R(+t)};
  });
const LINES: Word[][] = [
  L('قهوتك@0 اليوم…@0.64'),
  L('من@1.34 وين؟@1.64'),
  L('في@2.01 محمصة@2.21 ڤود@2.73'),
  L('تختار@3.27 محصولك@3.73 من@4.29 أصله.@4.45'),
  L('كولومبيا@4.98 كاوكا@5.58'),
  L('جوز@6.28 هند@6.64 وكاكاو.@7.06'),
  L('إثيوبيا@7.6 هامبيلا@8.2'),
  L('رمّان،@8.73 توت،@9.71 وأناناس.@9.99'),
  L('إثيوبيا@10.83 قوجي@11.65'),
  L('شوكولاتة،@12.27 برتقال،@13.31 وكراميل.@14.07'),
  L('اليمن@14.8 حرازي@15.38'),
  L('تفاح،@16.16 عسل،@17.04 وبهارات.@17.56'),
  L('البرازيل@18.3 سيرادو@19.08'),
  L('شوكولاتة،@19.68 كراميل،@20.7 ومكسرات.@21.3'),
  L('وتوصلك@22.2 حبوب…@23.02'),
  L('أو@23.52 أظرف@23.82 دريب@24.14 جاهزة.@24.44'),
  L('والحين@25.03 خصم@25.63 يوصل@26.01 لـ٣٠٪@26.37'),
  L('تلقائي،@27.57 بدون@28.51 كود!@28.85'),
  L('نوصل@29.39 لكل@29.93 مدن@30.29 المملكة@30.57'),
  L('والتوصيل@31.31 مجاني@31.85 لأهل@32.39 مكة@32.69'),
  L('ومجاني@33.23 للكل@33.97 | إذا@34.57 طلبك@34.91 ١٣٩@35.35 ريال@36.41 وفوق@36.71'),
  L('ومع@37.15 كل@37.59 طلب…@37.69'),
  L('هدية!@38.21'),
];
const T = (i: number, k = 0) => LINES[i].filter((x) => x.w !== '|')[k].t;
const GROUPS: {small: number[]; big: number[]; hl: string[]}[] = [
  {small: [0], big: [1], hl: ['وين؟']},
  {small: [2], big: [3], hl: ['ڤود', 'أصله.']},
  {small: [4], big: [5], hl: ['كاوكا']},
  {small: [6], big: [7], hl: ['هامبيلا']},
  {small: [8], big: [9], hl: ['قوجي']},
  {small: [10], big: [11], hl: ['حرازي']},
  {small: [12], big: [13], hl: ['سيرادو']},
  {small: [14], big: [15], hl: ['دريب']},
  {small: [16], big: [17], hl: ['لـ٣٠٪', 'كود!']},
  {small: [], big: [18], hl: ['المملكة']},
  {small: [19], big: [20], hl: ['مكة', '١٣٩']},
  {small: [21], big: [22], hl: ['هدية!']},
];
const END_AT = R(39.05);
const gStart = (g: number) => (g === 0 ? 0 : LINES[GROUPS[g].small[0] ?? GROUPS[g].big[0]][0].t - 0.15);
const gEnd = (g: number) => (g < GROUPS.length - 1 ? gStart(g + 1) : END_AT);
const BRAND = [gStart(1), T(3, 0) - 0.06]; // «في محمصة ڤود» on the crimson sheet

/* ───────── paper ground ───────── */
const Paper: React.FC<{color?: string}> = ({color = PAPER}) => (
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
    <div style={{position: 'absolute', left: -100, top: 1180, width: W + 200, height: 3, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.35), rgba(0,0,0,.06), transparent)', transform: 'rotate(-14deg)'}} />
  </AbsoluteFill>
);

const Chrome: React.FC = () => (
  <>
    <Img src={staticFile('brand/mark-red.png')} style={{position: 'absolute', right: 66, top: 66, width: 96}} />
    <div dir="rtl" style={{position: 'absolute', left: 64, top: 96, fontFamily: AR, fontSize: 40, color: TEXT, opacity: 0.85}}>
      محاصيل مختصة
    </div>
  </>
);

/* ───────── the card window + mesh ───────── */
const Mesh: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      backgroundImage: `repeating-linear-gradient(0deg, rgba(20,8,6,.14) 0px, rgba(20,8,6,.14) 1.2px, transparent 1.2px, transparent 7px), repeating-linear-gradient(90deg, rgba(20,8,6,.12) 0px, rgba(20,8,6,.12) 1.2px, transparent 1.2px, transparent 7px)`,
      mixBlendMode: 'multiply',
    }}
  />
);
const CARD = {x: 60, y: 700, w: 960, h: 1140};
const Card: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 34, overflow: 'hidden', background: RED, boxShadow: '0 24px 50px rgba(42,15,22,.24)'}}>
    {children}
    <Mesh />
  </div>
);
type Shot = {a: number; b: number; src: string; pos?: string; video?: boolean; bw?: boolean; from?: number; zoom?: number};
const SHOTS: Shot[] = [
  {a: 0, b: BRAND[0], src: 'react1', video: true, bw: true, from: 0.2}, // من وين؟ — the thinking reaction
  {a: BRAND[1], b: gStart(2), src: 'lineup', pos: '50% 60%'},
  {a: gStart(2), b: gStart(3), src: 'colombia', pos: '50% 86%'},
  {a: gStart(3), b: gStart(4), src: 'hambela', pos: '50% 86%'},
  {a: gStart(4), b: gStart(5), src: 'guji', pos: '50% 86%'},
  {a: gStart(5), b: gStart(6), src: 'yemen', pos: '50% 86%'},
  {a: gStart(6), b: gStart(7), src: 'brazil', pos: '50% 86%'},
  {a: gStart(7), b: T(15, 0) - 0.05, src: 'bag', pos: '50% 55%'},
  {a: T(15, 0) - 0.05, b: gStart(8), src: 'dripboxes', pos: '50% 45%'},
  {a: gStart(8), b: T(16, 3) - 0.08, src: 'react2', video: true, from: 0.2}, // خصم — the wide-eyed reaction
  {a: gStart(9), b: gStart(10), src: 'boxes', pos: '50% 50%'},
];
const ShotView: React.FC<{s: Shot; t: number}> = ({s, t}) => {
  if (s.video)
    return (
      <Sequence from={sec(s.a)} durationInFrames={sec(s.b - s.a) + 1} layout="none">
        <AbsoluteFill style={{filter: s.bw ? 'grayscale(1) contrast(1.15) brightness(.95)' : 'saturate(.95) contrast(1.04)'}}>
          <OffthreadVideo src={staticFile(`media/${s.src}.mp4`)} startFrom={sec(s.from ?? 0)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      </Sequence>
    );
  const z = s.zoom ?? 1;
  return (
    <AbsoluteFill>
      <Img src={staticFile(`photos/${s.src}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos, transform: `scale(${z + (SHOTS.filter((x) => !x.video).indexOf(s) % 2 === 0 ? (t - s.a) / (s.b - s.a) : 1 - (t - s.a) / (s.b - s.a)) * 0.03})`, transformOrigin: s.pos}} />
    </AbsoluteFill>
  );
};

/* tasting-note stickers: they stamp onto the card on each note word */
const NOTES: {g: number; line: number; labels: string[]}[] = [
  {g: 2, line: 5, labels: ['جوز الهند', '', 'كاكاو']},
  {g: 3, line: 7, labels: ['رمّان', 'توت', 'أناناس']},
  {g: 4, line: 9, labels: ['شوكولاتة', 'برتقال', 'كراميل']},
  {g: 5, line: 11, labels: ['تفاح', 'عسل', 'بهارات']},
  {g: 6, line: 13, labels: ['شوكولاتة', 'كراميل', 'مكسرات']},
];
const Sticker: React.FC<{t: number; at: number; x: number; y: number; r: number; text: string; dark?: boolean}> = ({t, at, x, y, r, text, dark}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const k = tq < at + 1 / 12 ? 1.16 : 1;
  const jit = (random('st' + x + y + Math.floor(tq * 12)) - 0.5) * 2;
  return (
    <div dir="rtl" style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${r + jit}deg) scale(${k})`, background: dark ? RED : CREAM, color: dark ? CREAM : RED, fontFamily: AR, fontSize: 54, padding: '4px 30px 16px', borderRadius: 999, border: `4px solid ${dark ? CREAM : RED}`, boxShadow: '0 10px 18px rgba(42,15,22,.3)', whiteSpace: 'nowrap'}}>
      {text}
    </div>
  );
};
const Notes: React.FC<{t: number}> = ({t}) => {
  const n = NOTES.find((x) => t >= gStart(x.g) && t < gEnd(x.g));
  if (!n) return null;
  const slots = [
    {x: 230, y: 900, r: -5},
    {x: 250, y: 1030, r: 4},
    {x: 225, y: 1160, r: -3},
  ];
  return (
    <>
      {n.labels.map((lab, i) => (lab ? <Sticker key={i} t={t} at={T(n.line, Math.min(i, LINES[n.line].length - 1)) - 0.04} {...slots[i]} text={lab} dark={i === 1} /> : null))}
    </>
  );
};

/* ───────── captions: small context row over a big row, words ease up softly ───────── */
const norm = (w: string) => w.replace(/[«»،,.؟?:!؛…"']/g, '');
type Row = {ws: Word[]; size: number; bold?: boolean};
let measureCtx: CanvasRenderingContext2D | null = null;
const fitSize = (r: Row) => {
  const est = r.ws.reduce((n, x) => n + x.w.length, 0) * r.size * 0.7 + r.size * 0.3 * r.ws.length;
  const availE = W - 52 - 60;
  if (typeof document === 'undefined') return est > availE ? Math.floor(r.size * (availE / est)) : r.size;
  measureCtx = measureCtx ?? document.createElement('canvas').getContext('2d');
  if (!measureCtx) return r.size;
  measureCtx.font = `${r.size}px "${AR}"`;
  const w = r.ws.reduce((n, x) => n + measureCtx!.measureText(x.w).width, 0) + r.size * 0.24 * (r.ws.length - 1) + r.size * 0.4 + (r.bold ? r.size * 0.05 * r.ws.length : 0);
  const avail = W - 52 - 60;
  const ww = Math.max(w, est);
  return ww > avail ? Math.floor(r.size * (avail / ww)) : r.size;
};
const CapRow: React.FC<{t: number; r: Row; hl: string[]; color: string; accent: string}> = ({t, r, hl, color, accent}) => {
  const size = fitSize(r);
  return (
    <div dir="rtl" style={{display: 'flex', columnGap: size * 0.24, fontFamily: AR, fontSize: size, lineHeight: 1.22, color, whiteSpace: 'nowrap', padding: `0 ${size * 0.12}px`}}>
      {r.ws.map((x, i) => {
        const k = t >= x.t - 0.04 ? 1 : 0; // words just appear on the voice (no effect)
        return (
          <span
            key={i}
            style={{
              opacity: k,
              display: 'inline-block',
              WebkitTextStroke: r.bold ? `${size * 0.024}px currentColor` : undefined,
              color: hl.map(norm).includes(norm(x.w)) ? accent : undefined,
            }}
          >
            {x.w}
          </span>
        );
      })}
    </div>
  );
};
const split = (ws: Word[]) => {
  const out: Word[][] = [[]];
  ws.forEach((x) => (x.w === '|' ? out.push([]) : out[out.length - 1].push(x)));
  return out.filter((r) => r.length);
};
const groupRows = (g: number): Row[] => [
  ...GROUPS[g].small.flatMap((i) => split(LINES[i]).map((ws) => ({ws, size: 76}))),
  ...GROUPS[g].big.flatMap((i) => split(LINES[i]).map((ws) => ({ws, size: 112, bold: true}))),
];
const Captions: React.FC<{t: number; light: boolean}> = ({t, light}) => {
  const g = GROUPS.findIndex((_, i) => t >= gStart(i) && t < gEnd(i));
  if (g < 0) return null;
  return (
    <div style={{position: 'absolute', right: 52, left: 40, top: 214, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8}}>
      {groupRows(g).map((r, i) => (
        <CapRow key={i} t={t} r={r} hl={GROUPS[g].hl} color={light ? CREAM : TEXT} accent={light ? '#F2C9A0' : RED} />
      ))}
    </div>
  );
};
const rowTimes = () => GROUPS.flatMap((_, g) => groupRows(g).map((r) => r.ws[0].t - 0.12));

/* ───────── drawn bits ───────── */
const Pop: React.FC<{t: number; at: number; x: number; y: number; s?: number; r?: number; children: React.ReactNode}> = ({t, at, x, y, s = 1, r = 0, children}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const k = tq < at + 1 / 12 ? 1.15 : 1;
  const jit = (random('pop' + x + y + Math.floor(tq * 12)) - 0.5) * 2;
  return <g transform={`translate(${x} ${y}) rotate(${r + jit}) scale(${s * k})`}>{children}</g>;
};
const Disc: React.FC<{t: number; at: number; color: string; cx: number; cy: number; r: number}> = ({t, at, color, cx, cy, r}) => {
  const k = p(q12(t), at, 0.35, back);
  return <circle cx={cx} cy={cy} r={r * k} fill={color} />;
};
/** a cup seen from above: saucer, crimson cup, coffee with a turning crema swirl */
const TopCup: React.FC<{t: number; r?: number}> = ({t, r = 250}) => {
  const rot = q12(t) * 40;
  return (
    <g>
      <circle r={r * 1.34} fill="#FBF8EE" stroke={INK} strokeWidth={8} />
      <circle r={r * 1.12} fill="none" stroke={INK} strokeWidth={4} opacity={0.35} />
      <path d={`M${r * 0.98} ${-r * 0.2} Q${r * 1.42} ${-r * 0.22} ${r * 1.42} 0 Q${r * 1.42} ${r * 0.22} ${r * 0.98} ${r * 0.2}`} fill={RED} stroke={INK} strokeWidth={8} />
      <circle r={r} fill={RED} stroke={INK} strokeWidth={8} />
      <circle r={r * 0.82} fill={COFFEE} stroke={INK} strokeWidth={6} />
      <g transform={`rotate(${rot})`}>
        <path d={`M0 0 C ${r * 0.2} ${-r * 0.3} ${r * 0.55} ${-r * 0.1} ${r * 0.5} ${r * 0.25} C ${r * 0.42} ${r * 0.6} ${-r * 0.3} ${r * 0.62} ${-r * 0.5} ${r * 0.2}`} fill="none" stroke="#C98D5C" strokeWidth={14} strokeLinecap="round" opacity={0.85} />
        <path d={`M0 0 C ${-r * 0.2} ${r * 0.25} ${-r * 0.5} ${0} ${-r * 0.42} ${-r * 0.32}`} fill="none" stroke="#C98D5C" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
      </g>
    </g>
  );
};
const Q: React.FC<{t: number; at: number; x: number; y: number; r: number}> = ({t, at, x, y, r}) => (
  <Pop t={t} at={at} x={x} y={y} r={r}>
    <text fontFamily={AR} fontSize={170} fill={RED} stroke={INK} strokeWidth={5} textAnchor="middle" dy={50}>
      ؟
    </text>
  </Pop>
);
const Stamp: React.FC<{t: number; at: number; x: number; y: number; r: number; text: string; size?: number}> = ({t, at, x, y, r, text, size = 66}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const k = tq < at + 1 / 12 ? 1.5 : tq < at + 2 / 12 ? 0.94 : 1;
  const w = text.length * size * 0.46 + 70;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`} opacity={0.92}>
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.55} rx={14} fill="none" stroke={RED} strokeWidth={9} />
      <rect x={-w / 2 + 12} y={-size * 0.85 + 12} width={w - 24} height={size * 1.55 - 24} rx={8} fill="none" stroke={RED} strokeWidth={3} />
      <text fontFamily={AR} fontSize={size} fill={RED} textAnchor="middle" dy={size * 0.22}>
        {text}
      </text>
    </g>
  );
};
const Pin: React.FC = () => (
  <g>
    <path d="M0 -150 C -84 -150 -120 -90 -120 -36 C -120 40 0 150 0 150 C 0 150 120 40 120 -36 C 120 -90 84 -150 0 -150 Z" fill={RED} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <circle cy={-40} r={46} fill={CREAM} stroke={INK} strokeWidth={7} />
  </g>
);
const Truck: React.FC<{t: number}> = ({t}) => {
  const b = Math.floor(q12(t) * 12) % 2 ? 2 : -2;
  return (
    <g transform={`translate(0 ${b})`}>
      <rect x={-170} y={-120} width={230} height={150} rx={12} fill={CREAM} stroke={INK} strokeWidth={8} />
      <path d="M60 -80 L130 -80 L175 -20 L175 30 L60 30 Z" fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M80 -62 L122 -62 L150 -24 L80 -24 Z" fill="#F7E9C9" stroke={INK} strokeWidth={5} />
      <image href={staticFile('brand/mark-red.png')} x={-95} y={-95} width={100} height={100} />
      {[-110, 110].map((x) => (
        <g key={x}>
          <circle cx={x} cy={38} r={34} fill={TEXT} stroke={INK} strokeWidth={6} />
          <circle cx={x} cy={38} r={12} fill={CREAM} />
        </g>
      ))}
    </g>
  );
};


/* ───────── «ومع كل طلب… هدية!» — a wrapped box shakes, the lid pops, surprise gifts fly out ───────── */
const Bean: React.FC = () => (
  <g>
    <ellipse rx={54} ry={74} fill={COFFEE} stroke={INK} strokeWidth={7} transform="rotate(25)" />
    <path d="M-14 -62 C 22 -24 -22 22 14 62" fill="none" stroke="#C98D5C" strokeWidth={8} strokeLinecap="round" transform="rotate(25)" />
  </g>
);
const MiniBag: React.FC = () => (
  <g>
    <path d="M-70 -95 L70 -95 L80 100 L-80 100 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-70 -95 L-60 -120 L60 -120 L70 -95" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-46} y={-10} width={92} height={70} rx={6} fill={CREAM} stroke={INK} strokeWidth={5} />
    <image href={staticFile('brand/mark-red.png')} x={-30} y={-80} width={60} height={60} />
  </g>
);
const Dripper: React.FC = () => (
  <g>
    <path d="M-95 -70 L95 -70 L35 60 L-35 60 Z" fill={CREAM} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[-40, 0, 40].map((x) => (
      <path key={x} d={`M${x} -55 L${x * 0.4} 45`} stroke={INK} strokeWidth={4} opacity={0.45} />
    ))}
    <path d="M95 -50 C 140 -50 140 10 70 10" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <rect x={-60} y={60} width={120} height={22} rx={8} fill={RED} stroke={INK} strokeWidth={6} />
  </g>
);
const Grinder: React.FC = () => (
  <g>
    <rect x={-55} y={-60} width={110} height={150} rx={22} fill={CREAM} stroke={INK} strokeWidth={7} />
    <rect x={-55} y={10} width={110} height={18} fill={RED} stroke={INK} strokeWidth={5} />
    <path d="M0 -60 L0 -110 L80 -110" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <circle cx={88} cy={-110} r={18} fill={RED} stroke={INK} strokeWidth={6} />
  </g>
);
const GiftScene: React.FC<{t: number}> = ({t}) => {
  const A = gStart(11);
  const POP = T(22, 0) - 0.06; // «هدية!»
  const tq = q12(t);
  const cx = 540;
  const cy = 1420;
  // anticipation: the box shakes harder toward the pop
  const sh = tq < POP ? Math.sin(tq * 60) * interpolate(tq, [A, POP], [1, 7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const open = p(t, POP, 0.35, back);
  const lidY = -175 - open * 330;
  const lidR = -open * 24;
  const items: {c: React.ReactNode; x: number; y: number; r: number; d: number}[] = [
    {c: <MiniBag />, x: -270, y: -520, r: -14, d: 0.05},
    {c: <Dripper />, x: 250, y: -560, r: 12, d: 0.15},
    {c: <Bean />, x: -40, y: -700, r: 8, d: 0.25},
    {c: <Grinder />, x: 330, y: -280, r: 18, d: 0.35},
    {c: <Bean />, x: -360, y: -250, r: -20, d: 0.42},
  ];
  return (
    <g>
      <Disc t={t} at={A} color={CREAM} cx={cx} cy={cy - 120} r={420} />
      {/* rays */}
      {tq >= POP &&
        Array.from({length: 12}).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const k = p(t, POP, 0.4);
          const r1 = 250 + k * 40;
          const r2 = 250 + k * 170;
          return <path key={i} d={`M${cx + Math.cos(a) * r1} ${cy - 220 + Math.sin(a) * r1} L${cx + Math.cos(a) * r2} ${cy - 220 + Math.sin(a) * r2}`} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={1 - p(t, POP + 0.5, 0.4)} />;
        })}
      {/* the gifts rise out of the box */}
      {items.map((it, i) => {
        const k = p(q12(t), POP + it.d, 0.45, back);
        if (k <= 0) return null;
        const bob = Math.sin((tq - POP) * 3 + i) * 8;
        return (
          <g key={i} transform={`translate(${cx + it.x * k} ${cy - 120 + it.y * k + bob}) rotate(${it.r * k}) scale(${0.3 + 0.7 * k})`}>
            {it.c}
          </g>
        );
      })}
      <g transform={`translate(${cx} ${cy}) rotate(${sh})`}>
        <rect x={-210} y={-150} width={420} height={300} rx={14} fill={RED} stroke={INK} strokeWidth={9} />
        <rect x={-34} y={-150} width={68} height={300} fill={CREAM} stroke={INK} strokeWidth={6} />
        <g transform={`translate(0 ${lidY}) rotate(${lidR})`}>
          <rect x={-235} y={0} width={470} height={90} rx={14} fill={RED} stroke={INK} strokeWidth={9} />
          <rect x={-34} y={0} width={68} height={90} fill={CREAM} stroke={INK} strokeWidth={6} />
          <path d="M0 0 C -70 -110 -170 -60 -110 -5 Z" fill={CREAM} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M0 0 C 70 -110 170 -60 110 -5 Z" fill={CREAM} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <circle cy={-6} r={20} fill={CREAM} stroke={INK} strokeWidth={7} />
        </g>
      </g>
      <Q t={t} at={A + 0.25} x={cx + 300} y={cy - 70} r={14} />
      <Stamp t={t} at={POP + 0.2} x={cx - 20} y={cy + 250} r={-6} text="مع كل طلب" size={62} />
    </g>
  );
};

const DrawScenes: React.FC<{t: number}> = ({t}) => {
  const tq = q12(t);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      {t < T(1, 0) && (
        // قهوتك اليوم… — a cup from above on a crimson disc; question marks stamp in
        <g>
          <Disc t={t} at={-0.5} color={RED} cx={540} cy={1250} r={400} />
          <g transform={`translate(540 1250)`}>
            <TopCup t={t} r={190} />
          </g>
          <Q t={t} at={0.6} x={250} y={880} r={-14} />
          <Q t={t} at={0.95} x={850} y={1620} r={12} />
        </g>
      )}
      {t >= T(16, 3) - 0.08 && t < gStart(9) && (
        // لـ٣٠٪ … تلقائي، بدون كود! — the 30 % disc stamps; the coupon code gets struck out
        <g>
          <Pop t={t} at={T(16, 3) - 0.08} x={540} y={1130}>
            <circle r={330} fill={RED} stroke={INK} strokeWidth={10} />
            <circle r={290} fill="none" stroke={CREAM} strokeWidth={5} strokeDasharray="18 16" />
            <text fontFamily={EN} fontWeight={700} fontSize={250} fill={CREAM} textAnchor="middle" dy={95}>
              30%
            </text>
            <text fontFamily={AR} fontSize={58} fill={CREAM} textAnchor="middle" dy={-150}>
              خصم يصل حتى
            </text>
          </Pop>
          <Pop t={t} at={T(17, 0) - 0.05} x={540} y={1610} r={-3}>
            <path d="M-300 -90 L300 -90 L300 -30 A30 30 0 0 0 300 30 L300 90 L-300 90 L-300 30 A30 30 0 0 0 -300 -30 Z" fill={CREAM} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <path d="M-170 -80 L-170 80" stroke={INK} strokeWidth={5} strokeDasharray="12 12" />
            <text fontFamily={EN} fontWeight={700} fontSize={92} fill={TEXT} textAnchor="middle" x={60} dy={32} letterSpacing={10}>
              CODE
            </text>
            <text fontFamily={AR} fontSize={56} fill={RED} textAnchor="middle" x={-235} dy={20}>
              كود
            </text>
          </Pop>
          <Ink t={t} at={T(17, 1) - 0.05} dur={0.3} d="M290 1560 L800 1660" w={16} color={RED} />
          <Ink t={t} at={T(17, 1) + 0.1} dur={0.3} d="M290 1660 L800 1560" w={16} color={RED} />
          <Stamp t={t} at={T(17, 0)} x={840} y={800} r={10} text="تلقائي" size={60} />
        </g>
      )}
      {t >= gStart(11) && t < END_AT && <GiftScene t={t} />}
      {t >= gStart(10) && t < gStart(11) && (
        // والتوصيل مجاني لأهل مكة — a pin + stamp; ومجاني للكل إذا طلبك ١٣٩ — a receipt + the truck
        (() => {
          const second = t >= T(20, 0) - 0.05;
          return !second ? (
            <g>
              <Disc t={t} at={gStart(10)} color={CREAM} cx={540} cy={1250} r={380} />
              <Pop t={t} at={gStart(10) + 0.05} x={540} y={1180}>
                <Pin />
              </Pop>
              <Pop t={t} at={T(19, 3) - 0.08} x={540} y={1430}>
                <text fontFamily={AR} fontSize={110} fill={TEXT} textAnchor="middle" dy={36}>
                  مكة
                </text>
              </Pop>
              <Stamp t={t} at={T(19, 1) - 0.04} x={800} y={930} r={12} text="مجاني" size={74} />
            </g>
          ) : (
            <g>
              <Pop t={t} at={T(20, 0) - 0.05} x={540} y={1110} r={-2}>
                <path d="M-250 -300 L250 -300 L250 260 L215 290 L180 260 L145 290 L110 260 L75 290 L40 260 L5 290 L-30 260 L-65 290 L-100 260 L-135 290 L-170 260 L-205 290 L-250 260 Z" fill="#FFFDF5" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <image href={staticFile('brand/mark-red.png')} x={-50} y={-270} width={100} height={100} />
                {[-120, -60, 0].map((y, i) => (
                  <path key={i} d={`M-190 ${y} L190 ${y}`} stroke={INK} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" opacity={0.5} />
                ))}
                <text fontFamily={AR} fontSize={56} fill={TEXT} textAnchor="middle" y={50}>
                  إذا طلبك
                </text>
                <text fontFamily={EN} fontWeight={700} fontSize={130} fill={RED} textAnchor="middle" y={170}>
                  139+
                </text>
                <text fontFamily={AR} fontSize={50} fill={TEXT} textAnchor="middle" y={235}>
                  ريال وفوق
                </text>
              </Pop>
              {tq >= T(20, 1) - 0.05 && <Stamp t={t} at={T(20, 1) - 0.05} x={540} y={1470} r={-7} text="توصيل مجاني" size={64} />}
              {tq >= T(20, 4) && (
                <g transform={`translate(${interpolate(q12(t), [T(20, 4), T(20, 4) + 1.4], [1300, 560], {extrapolateRight: 'clamp', easing: ease})} 1690)`}>
                  <Truck t={t} />
                </g>
              )}
            </g>
          );
        })()
      )}
    </svg>
  );
};

/* ───────── «في محمصة ڤود» — the crimson sheet: the bean ring draws itself, V and D slide in ───────── */
const LOCK = {w: 910, h: 445, V: [5, 20, 280, 270], O: [295, 5, 305, 295], D: [650, 25, 260, 265], word: [0, 360, 910, 80]};
const Lockup: React.FC<{t: number; at: number; color: 'red' | 'cream'; x: number; y: number; width: number; oFrom?: {cx: number; cy: number; d: number}; ringOnly?: boolean}> = ({t, at, color, x, y, width, oFrom}) => {
  const s = width / LOCK.w;
  const [ox, oy, ow, oh] = LOCK.O;
  const ring = p(t, at, 0.55, inOut); // conic reveal (or the move from the cup rim)
  const side = p(t, at + 0.4, 0.4, Easing.bezier(0.16, 1, 0.3, 1));
  const word = p(t, at + 0.55, 0.4, inOut);
  const oT = oFrom
    ? (() => {
        const m = p(t, at, 0.55, inOut);
        const tx = interpolate(m, [0, 1], [oFrom.cx - ow * s * 0.5 - (x + ox * s), 0]);
        const ty = interpolate(m, [0, 1], [oFrom.cy - oh * s * 0.5 - (y + oy * s), 0]);
        const sc = interpolate(m, [0, 1], [oFrom.d / (ow * s), 1]);
        return {transform: `translate(${tx}px, ${ty}px) scale(${sc}) rotate(${(1 - m) * -40}deg)`, opacity: 1};
      })()
    : {WebkitMaskImage: `conic-gradient(from 210deg, #000 ${ring * 360}deg, transparent ${ring * 360 + 0.5}deg)`, maskImage: `conic-gradient(from 210deg, #000 ${ring * 360}deg, transparent ${ring * 360 + 0.5}deg)`, transform: `rotate(${(1 - ring) * -30}deg)`};
  const piece = (k: 'V' | 'D', dir: number) => {
    const [px, py, pw, ph] = LOCK[k];
    return <Img src={staticFile(`brand/${k}-${color}.png`)} style={{position: 'absolute', left: x + px * s, top: y + py * s, width: pw * s, height: ph * s, opacity: side, transform: `translateX(${(1 - side) * dir * 160}px)`}} />;
  };
  if (t < at) return null;
  const [wx, wy, ww, wh] = LOCK.word;
  return (
    <>
      <Img src={staticFile(`brand/O-${color}.png`)} style={{position: 'absolute', left: x + ox * s, top: y + oy * s, width: ow * s, height: oh * s, transformOrigin: '50% 50%', ...oT}} />
      {piece('V', -1)}
      {piece('D', 1)}
      <Img src={staticFile(`brand/word-${color}.png`)} style={{position: 'absolute', left: x + wx * s, top: y + wy * s, width: ww * s, height: wh * s, clipPath: `inset(-20% ${(1 - word) * 50}% -20% ${(1 - word) * 50}%)`}} />
    </>
  );
};
const BrandScene: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Paper color={RED} />
    <Lockup t={t} at={T(2, 1) - 0.1} color="cream" x={540 - 420} y={900} width={840} />
  </AbsoluteFill>
);

/* ───────── end: a cup from above — its crimson rim lifts off and becomes the O of VOD ───────── */
const EndScene: React.FC<{t: number}> = ({t}) => {
  const A = END_AT;
  const tq = q12(t);
  const up = p(tq, A, 0.42, back);
  const ODT = R(39.86) - 0.1; // «ڤود»
  const away = p(t, ODT, 0.45, inOut);
  const LW = 820;
  const s = LW / LOCK.w;
  const LX = 540 - LW / 2;
  const oc = {cx: LX + (LOCK.O[0] + LOCK.O[2] / 2) * s, cy: 0};
  const LY = 960 - (LOCK.O[1] + LOCK.O[3] / 2) * s;
  oc.cy = 960;
  const cupR = 250;
  const tags = [
    {w: 'تنوّع', at: R(40.42)},
    {w: 'أصل', at: R(41.12)},
    {w: 'تميّز', at: R(42.0)},
  ];
  const en = p(t, R(42.45), 0.7, inOut);
  return (
    <AbsoluteFill>
      <Paper color={PAPER} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${oc.cx} ${960 + (1 - up) * 1300}) scale(${1 - away * 0.35})`} opacity={1 - away}>
          <TopCup t={t} r={cupR} />
        </g>
      </svg>
      <Lockup t={t} at={ODT} color="red" x={LX} y={LY} width={LW} oFrom={{cx: oc.cx, cy: oc.cy, d: cupR * 2 * 1.02}} />
      <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center', gap: 34, fontFamily: AR, fontSize: 92, color: TEXT}}>
        {tags.map((x, i) => {
          const k = t >= x.at - 0.04 ? 1 : 0;
          return (
            <React.Fragment key={i}>
              {i > 0 && <span style={{color: RED, opacity: k}}>•</span>}
              <span style={{opacity: k, transform: `translateY(${(1 - k) * 34}px)`, filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined, display: 'inline-block', WebkitTextStroke: '2px currentColor'}}>{x.w}</span>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1470, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 38, color: RED, letterSpacing: 10 + (1 - en) * 20, opacity: en}}>
        VARIETY • ORIGIN • DISTINCTION
      </div>
    </AbsoluteFill>
  );
};

const Story: React.FC = () => {
  const t = useT();
  const brand = t >= BRAND[0] && t < BRAND[1];
  const end = t >= END_AT;
  const shot = SHOTS.find((s) => t >= s.a && t < s.b);
  return (
    <AbsoluteFill>
      <Paper />
      {!brand && !end && <Chrome />}
      {shot && !brand && !end && (
        <Card>
          <ShotView s={shot} t={t} />
        </Card>
      )}
      {!brand && !end && <Notes t={t} />}
      {!shot && !brand && !end && <DrawScenes t={t} />}
      {brand && <BrandScene t={t} />}
      {end && <EndScene t={t} />}
      {!end && <Captions t={t} light={brand} />}
    </AbsoluteFill>
  );
};

/** hand-pulled paper wipe into the end (Siyaq strip) */
const Wipe: React.FC<{at: number; color: string}> = ({at, color}) => {
  const t = useT();
  const k = interpolate(q12(t), [at - 0.3, at, at + 0.3], [-1, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (k <= -1 || k >= 1) return null;
  return <AbsoluteFill style={{background: color, transform: `translateX(${k * -1100}px)`, boxShadow: '0 0 40px rgba(0,0,0,.3)'}} />;
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: PAPER}}>
    <Story />
    <Wipe at={END_AT} color={RED} />
    <Audio src={staticFile('media/vo.wav')} />
    {rowTimes()
      .filter((x) => x >= 0 && x < END_AT)
      .map((x, i) => (
        <Sequence key={i} from={sec(x)} durationInFrames={sec(0.3)}>
          <Audio src={staticFile('sfx/click.wav')} volume={0.09} />
        </Sequence>
      ))}
  </AbsoluteFill>
);

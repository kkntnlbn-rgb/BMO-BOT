import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {LOGO, TM} from './logo';

/* ───────── Out Mark 2026 — the Mouge / Meraki / Gooh / Wafaa template laid out for 16:9:
   paper ground, captions top-right (small row + big row, words land instantly with a click),
   drawings on discs / footage in a meshed card on the left, memes in the card, paper wipes. ───────── */
export const AR = 'Panorama Naskh';
export const SANS = 'Alexandria';
loadFont({family: AR, url: staticFile('fonts/PanoramaNaskh-Regular.otf')});
loadFont({family: SANS, url: staticFile('fonts/Alexandria-Bold.ttf'), weight: '700'});
loadFont({family: SANS, url: staticFile('fonts/Alexandria-Medium.ttf'), weight: '500'});

export const W = 1920;
export const H = 1080;
export const FPS = 30;

/** brand: black #110F0D, lilac #D8CCEA, purple #4B409D */
export const B = {black: '#110F0D', lilac: '#D8CCEA', purple: '#4B409D', white: '#FFFFFF'};
export const INK = B.black;
export const C = {paper: '#E7E1EA', accent: B.purple, light: '#FFFFFF', text: B.black, fill: '#FBF8FD', soft: '#BFB2D9'};
export const cfg = {
  paperGrain: 0.5, meshSize: 7,
  smallSize: 76, bigSize: 128, boldness: 0.024, captionTop: 196, captionRight: 96, captionLeft: 990,
  seriesName: 'حصاد ٢٠٢٦', clickVolume: 0.09,
};
export const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export const sec = (s: number) => Math.round(s * FPS);
export const useT = () => useCurrentFrame() / useVideoConfig().fps;
export const ease = Easing.bezier(0.25, 1, 0.5, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const pop = Easing.bezier(0.34, 1.4, 0.64, 1);
export const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const q12 = (t: number) => Math.floor(t * 12) / 12;
export const clamp = (x: number) => Math.max(0, Math.min(1, x));

/* ───────── paper + chrome ───────── */
export const Paper: React.FC<{color?: string}> = ({color = C.paper}) => (
  <AbsoluteFill style={{background: color}}>
    <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: cfg.paperGrain}}>
      <filter id="fib">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed={7} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.47  0 0 0 0 0.52  0 0 0 0.22 0" />
      </filter>
      <rect width={W} height={H} filter="url(#fib)" />
    </svg>
    <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: cfg.paperGrain * 0.64}}>
      <filter id="blot">
        <feTurbulence type="fractalNoise" baseFrequency="0.0032" numOctaves="3" seed={3} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.56  0 0 0 0 0.52  0 0 0 0 0.6  0 0 0 0.6 -0.15" />
      </filter>
      <rect width={W} height={H} filter="url(#blot)" />
    </svg>
    <div style={{position: 'absolute', left: -200, top: 640, width: W + 400, height: 3, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.35), rgba(0,0,0,.05), transparent)', transform: 'rotate(-9deg)'}} />
  </AbsoluteFill>
);
export const LogoSvg: React.FC<{color: string; width: number; style?: React.CSSProperties; parts?: number[]}> = ({color, width, style, parts}) => (
  <svg viewBox="340 590 1020 520" width={width} height={(width * 520) / 1020} style={{overflow: 'visible', ...style}}>
    {LOGO.map((d, i) => (parts && !parts.includes(i) ? null : <path key={i} d={d} fill={color} />))}
    {TM.map((d, i) => (
      <path key={'tm' + i} d={d} fill={color} />
    ))}
  </svg>
);
export const Chrome: React.FC<{light?: boolean}> = ({light}) => (
  <>
    <LogoSvg color={light ? C.light : INK} width={170} style={{position: 'absolute', left: 74, top: 46}} />
    <div dir="rtl" style={{position: 'absolute', right: 100, top: 70, fontFamily: AR, fontSize: 40, color: light ? C.light : INK, opacity: 0.85}}>
      {cfg.seriesName}
    </div>
  </>
);

/* ───────── the meshed card (footage / memes / logos) ───────── */
export const Mesh: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      backgroundImage: `repeating-linear-gradient(0deg, rgba(20,16,30,.15) 0px, rgba(20,16,30,.15) 1.2px, transparent 1.2px, transparent ${cfg.meshSize}px), repeating-linear-gradient(90deg, rgba(20,16,30,.13) 0px, rgba(20,16,30,.13) 1.2px, transparent 1.2px, transparent ${cfg.meshSize}px)`,
      mixBlendMode: 'multiply',
    }}
  />
);
export const CARD = {x: 140, y: 210, w: 800, h: 780};
export const SX = CARD.x + CARD.w / 2; // stage centre
export const SY = CARD.y + CARD.h / 2;
export const Card: React.FC<{children: React.ReactNode; bg?: string; w?: number; h?: number; over?: React.ReactNode}> = ({children, bg = INK, w = CARD.w, h = CARD.h, over}) => (
  <div style={{position: 'absolute', left: SX - w / 2, top: SY - h / 2, width: w, height: h, borderRadius: 34, overflow: 'hidden', background: bg, boxShadow: '0 24px 50px rgba(40,30,80,.22)'}}>
    {children}
    <Mesh />
    {over}
  </div>
);

/* ───────── caption rows (words land instantly, highlight in brand purple) ───────── */
export const norm = (w: string) => w.replace(/[«»،,.؟?:!؛"'…ـ]/g, '');
export type Word = {w: string; t: number};
export type Row = {ws: Word[]; size: number; bold?: boolean};
export const rowAt = (r: Row) => r.ws[0].t - 0.02;
let measureCtx: CanvasRenderingContext2D | null = null;
export const AVAIL = W - cfg.captionRight - cfg.captionLeft;
export const fitSize = (r: Row) => {
  if (typeof document === 'undefined') return r.size;
  measureCtx = measureCtx ?? document.createElement('canvas').getContext('2d');
  if (!measureCtx) return r.size;
  measureCtx.font = `${r.size}px "${AR}"`;
  const gap = r.size * 0.24 * (r.ws.length - 1);
  const w = r.ws.reduce((n, x) => n + measureCtx!.measureText(x.w).width, 0) + gap + r.size * 0.32;
  return w > AVAIL ? Math.floor(r.size * (AVAIL / w)) : r.size;
};
export const BandRow: React.FC<{t: number; r: Row; hl: string[]; color: string; band?: string; accent: string}> = ({t, r, hl, color, band, accent}) => {
  const kb = t >= r.ws[0].t ? 1 : 0;
  const size = fitSize(r);
  return (
    <div style={{position: 'relative', maxWidth: '100%', padding: `${size * 0.02}px ${size * 0.16}px ${size * 0.1}px`}}>
      {band && <div style={{position: 'absolute', inset: 0, background: band, borderRadius: 4, transform: `scaleX(${kb})`, transformOrigin: '100% 50%'}} />}
      <div dir="rtl" style={{position: 'relative', display: 'flex', flexWrap: 'wrap', columnGap: size * 0.24, fontFamily: AR, fontSize: size, lineHeight: 1.22, color, whiteSpace: 'nowrap'}}>
        {r.ws.map((x, i) => (
          <span
            key={i}
            style={{
              opacity: t >= x.t ? 1 : 0,
              display: 'inline-block',
              WebkitTextStroke: r.bold ? `${size * cfg.boldness}px currentColor` : undefined,
              color: hl.map(norm).includes(norm(x.w)) ? accent : undefined,
            }}
          >
            {x.w}
          </span>
        ))}
      </div>
    </div>
  );
};
/* ───────── ink kit (stroke draws on at 12fps, flat fills land when the line closes) ───────── */
export const drawK = (t: number, at: number, d = 0.5) => clamp((q12(t) - at) / d);
export const Ink: React.FC<{d: string; t: number; at: number; dur?: number; w?: number; fill?: string; color?: string}> = ({d, t, at, dur = 0.45, w = 7, fill = 'none', color = INK}) => {
  if (t < at) return null;
  const k = drawK(t, at, dur);
  return <path d={d} fill={fill} fillOpacity={k >= 1 ? 1 : 0} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />;
};
export const Boil: React.FC<{t: number; seed: string; children: React.ReactNode; a?: number}> = ({t, seed, children, a = 1.6}) => {
  const n = Math.floor(t * 12);
  return <g transform={`translate(${(random(seed + 'x' + n) - 0.5) * a} ${(random(seed + 'y' + n) - 0.5) * a})`}>{children}</g>;
};
export const Disc: React.FC<{t: number; at: number; color: string; r?: number; cx?: number; cy?: number}> = ({t, at, color, r = 370, cx = SX, cy = SY}) => {
  const k = p(q12(t), at, 0.35, pop);
  return <circle cx={cx} cy={cy} r={r * k} fill={color} />;
};
/** an item that pops in (overshoot, stepped at 12fps) */
export const Pop: React.FC<{t: number; at: number; x: number; y: number; s?: number; children: React.ReactNode; rot?: number}> = ({t, at, x, y, s = 1, children, rot = 0}) => {
  const k = p(q12(t), at, 0.3, pop);
  if (t < at) return null;
  return <g transform={`translate(${x} ${y}) scale(${s * k}) rotate(${rot})`}>{children}</g>;
};
export const Label: React.FC<{t: number; at: number; x: number; y: number; text: string; color?: string; size?: number; font?: string}> = ({t, at, x, y, text, color = INK, size = 64, font = AR}) =>
  q12(t) >= at ? (
    <text x={x} y={y} fontFamily={font} fontSize={size} fill={color} textAnchor="middle" direction="rtl" wordSpacing="0.28em" style={{WebkitTextStroke: font === AR ? `1.4px ${color}` : undefined}} fontWeight={font === SANS ? 700 : undefined}>
      {text}
    </text>
  ) : null;
export const Stamp: React.FC<{t: number; at: number; x: number; y: number; text: string; w?: number; color?: string; rot?: number; size?: number}> = ({t, at, x, y, text, w = 360, color = B.purple, rot = -10, size = 92}) => {
  if (t < at) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-size * 0.78} width={w} height={size * 1.36} rx={16} fill={C.fill} stroke={color} strokeWidth={10} />
      <text x={0} y={size * 0.3} fontFamily={AR} fontSize={size} fill={color} textAnchor="middle" direction="rtl" wordSpacing="0.28em">
        {text}
      </text>
    </g>
  );
};
export const Sparkle: React.FC<{t: number; at: number; x: number; y: number; r?: number; c?: string}> = ({t, at, x, y, r = 26, c = B.lilac}) => {
  if (q12(t) < at) return null;
  const s = 0.8 + 0.25 * Math.sin(q12(t) * 9 + x);
  return <path transform={`translate(${x} ${y}) scale(${s})`} d={`M0 ${-r} Q${r * 0.18} ${-r * 0.18} ${r} 0 Q${r * 0.18} ${r * 0.18} 0 ${r} Q${-r * 0.18} ${r * 0.18} ${-r} 0 Q${-r * 0.18} ${-r * 0.18} 0 ${-r} Z`} fill={c} stroke={INK} strokeWidth={4} />;
};
export const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

/* ───────── drawings ───────── */
export const Calendar: React.FC<{t: number; at: number; label: string}> = ({t, at, label}) => (
  <Boil t={t} seed="cal">
    <Ink t={t} at={at} d={rr(-200, -190, 400, 400, 22)} fill={C.fill} w={8} />
    <Ink t={t} at={at + 0.1} d="M-178 -190 H178 Q200 -190 200 -168 V-80 H-200 V-168 Q-200 -190 -178 -190 Z" fill={B.purple} w={8} />
    <Ink t={t} at={at + 0.2} d="M-110 -220 V-150 M110 -220 V-150" w={14} />
    {q12(t) >= at + 0.35 && (
      <text x={0} y={110} fontFamily={SANS} fontWeight={700} fontSize={128} fill={INK} textAnchor="middle">
        {label}
      </text>
    )}
  </Boil>
);
export const Megaphone: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="mega">
    <Ink t={t} at={at} d="M-170 -50 L20 -150 L20 150 L-170 50 Z" fill={C.fill} w={9} />
    <Ink t={t} at={at + 0.1} d="M-230 -55 H-170 V55 H-230 Z" fill={B.purple} w={9} />
    <Ink t={t} at={at + 0.15} d="M-150 50 L-120 160 H-70 L-95 62" fill={C.fill} w={9} />
    <Ink t={t} at={at + 0.3} d="M70 -80 Q120 0 70 80" w={10} dur={0.2} />
    <Ink t={t} at={at + 0.4} d="M120 -130 Q200 0 120 130" w={10} dur={0.2} />
    <Ink t={t} at={at + 0.5} d="M170 -180 Q280 0 170 180" w={10} dur={0.2} />
  </Boil>
);
export const Building: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="bld">
    <Ink t={t} at={at} d="M-60 110 V-120 H60 V110 Z" fill={C.fill} w={7} />
    <Ink t={t} at={at + 0.05} d="M-110 110 V-40 H-60 V110 Z M60 110 V-10 H110 V110 Z" fill={B.lilac} w={7} />
    <Ink t={t} at={at + 0.2} d="M-34 -90 h22 v22 h-22 Z M12 -90 h22 v22 h-22 Z M-34 -40 h22 v22 h-22 Z M12 -40 h22 v22 h-22 Z M-34 10 h22 v22 h-22 Z M12 10 h22 v22 h-22 Z M-14 70 h28 v40 h-28 Z" fill={B.purple} w={5} />
    <Ink t={t} at={at + 0.2} d="M-130 110 H130" w={8} />
  </Boil>
);
export const Samosa: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="sam">
    <Ink t={t} at={at} d="M-120 80 L0 -110 L120 80 Q0 110 -120 80 Z" fill="#E8B866" w={8} />
    <Ink t={t} at={at + 0.15} d="M-40 70 L0 -110 M-60 40 l20 -4 M60 50 l-14 -10" w={6} color="#9A6A2A" />
    <Ink t={t} at={at + 0.25} d="M-10 20 l0.1 0 M30 40 l0.1 0 M10 60 l0.1 0" w={12} color="#9A6A2A" dur={0.1} />
  </Boil>
);
export const Jalabiya: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="jal">
    <Ink t={t} at={at} d="M-40 -120 Q0 -96 40 -120 L120 -70 L96 -20 L64 -40 L84 120 H-84 L-64 -40 L-96 -20 L-120 -70 Z" fill={B.purple} w={7} />
    <Ink t={t} at={at + 0.2} d="M-20 -110 L0 -70 L20 -110 M0 -70 V40 M-60 90 H60" w={6} color={B.lilac} />
    <Sparkle t={t} at={at + 0.3} x={110} y={-110} r={20} />
  </Boil>
);
export const Steak: React.FC<{t: number; at: number; temp: number}> = ({t, at, temp}) => (
  <Boil t={t} seed="stk">
    <Ink t={t} at={at} d="M-120 10 Q-130 -80 -30 -90 Q90 -100 110 -10 Q120 80 0 80 Q-110 90 -120 10 Z" fill="#B5543A" w={8} />
    <Ink t={t} at={at + 0.12} d="M-70 -20 Q-20 -50 40 -30 M-60 30 Q0 0 60 20" w={6} color="#F1C6AE" />
    <g transform="translate(60 -60) rotate(30)">
      <Ink t={t} at={at + 0.25} d="M-12 -110 Q-12 -126 0 -126 Q12 -126 12 -110 V10 A26 26 0 1 1 -12 10 Z" fill={C.fill} w={6} />
      {q12(t) >= at + 0.4 && <rect x={-5} y={30 - 130 * temp} width={10} height={130 * temp - 10} fill="#E04A3A" />}
      {q12(t) >= at + 0.4 && <circle cx={0} cy={30} r={17} fill="#E04A3A" />}
    </g>
  </Boil>
);
export const TILES: {x: number; y: number}[] = [
  {x: SX + 150, y: SY - 150},
  {x: SX - 150, y: SY - 150},
  {x: SX + 150, y: SY + 150},
  {x: SX - 150, y: SY + 150},
];
export const Tile: React.FC<{t: number; at: number; i: number; children: React.ReactNode}> = ({t, at, i, children}) => (
  <Pop t={t} at={at} x={TILES[i].x} y={TILES[i].y}>
    <rect x={-130} y={-130} width={260} height={260} rx={40} fill={C.fill} stroke={INK} strokeWidth={6} />
    <g transform="scale(0.85)">{children}</g>
  </Pop>
);
export const REEL = ['عقار', 'سمبوسة', 'جلابيات', 'قهوة', 'عطور', 'حلا', 'ترفيه', 'أعلاف'];
export const TrelloReel: React.FC<{t: number; at: number; spin: number; stop: number}> = ({t, at, spin, stop}) => {
  const tq = q12(t);
  const ks = clamp((tq - spin) / (stop - spin));
  const idx = tq < spin ? 0 : Math.floor(22 * (1 - (1 - ks) ** 2)) % REEL.length;
  const word = tq >= stop ? 'عقار' : REEL[idx];
  const jolt = tq >= stop && tq < stop + 2 / 12 ? 1.08 : 1;
  return (
    <Pop t={t} at={at} x={SX} y={SY}>
      <Boil t={t} seed="reel">
        <path d={rr(-300, -220, 600, 440, 34)} fill={C.fill} stroke={INK} strokeWidth={8} />
        <path d="M-266 -220 H266 Q300 -220 300 -186 V-110 H-300 V-186 Q-300 -220 -266 -220 Z" fill={B.purple} stroke={INK} strokeWidth={8} />
        <text x={0} y={-146} fontFamily={AR} fontSize={52} fill={C.light} textAnchor="middle" direction="rtl" wordSpacing="0.28em">تاسك اليوم بتريلو</text>
        <rect x={-230} y={-60} width={460} height={190} rx={26} fill="none" stroke={B.purple} strokeWidth={10} />
        <g transform={`translate(0 ${tq >= spin && tq < stop ? ((tq * 12) % 2) * 14 - 7 : 0}) scale(${jolt})`}>
          <text x={0} y={70} fontFamily={AR} fontSize={110} fill={INK} textAnchor="middle" direction="rtl" wordSpacing="0.28em" style={{WebkitTextStroke: `2px ${INK}`}}>
            {word}
          </text>
        </g>
        <path d="M-200 175 H200" stroke={B.lilac} strokeWidth={14} strokeLinecap="round" />
      </Boil>
    </Pop>
  );
};
/** Trello board: three lists, cards drop in faster and faster */
export const Board: React.FC<{t: number; at: number; count: number}> = ({t, at, count}) => {
  const tq = q12(t);
  const n = tq < at ? 0 : Math.floor(Math.min(1, (tq - at) / 1.4) ** 0.7 * count);
  const cols = [-230, 0, 230];
  return (
    <g>
      {cols.map((x, c) => (
        <Pop key={c} t={t} at={at - 0.25 + c * 0.08} x={SX + x} y={SY - 230}>
          <path d={rr(-100, -40, 200, 560, 22)} fill={hexA(B.lilac, 0.9)} stroke={INK} strokeWidth={6} />
          <rect x={-70} y={-20} width={140} height={20} rx={10} fill={B.purple} />
        </Pop>
      ))}
      {Array.from({length: n}, (_, i) => {
        const c = i % 3;
        const row = Math.floor(i / 3);
        const y = SY - 160 + row * 74;
        if (row > 6) return null;
        return <path key={i} d={rr(SX + cols[c] - 84, y, 168, 58, 12)} fill={i % 5 === 2 ? B.purple : C.fill} stroke={INK} strokeWidth={5} />;
      })}
    </g>
  );
};

/* ───────── team photos in the meshed card, with a lilac name tag ───────── */
export const Tag: React.FC<{t: number; at: number; name: string; role?: string}> = ({t, at, name, role}) => {
  const k = p(q12(t), at + 0.08, 0.28, pop);
  if (k <= 0) return null;
  return (
    <div dir="rtl" style={{position: 'absolute', right: 26, bottom: 26, background: B.lilac, border: `5px solid ${INK}`, borderRadius: 20, padding: '4px 30px 14px', transform: `scale(${k}) rotate(-2deg)`, transformOrigin: '100% 100%', boxShadow: `8px 8px 0 ${INK}`}}>
      <div style={{fontFamily: AR, fontSize: 64, color: INK, WebkitTextStroke: `1.6px ${INK}`, lineHeight: 1.25}}>{name}</div>
      {role && <div style={{fontFamily: AR, fontSize: 36, color: B.purple, lineHeight: 1.1}}>{role}</div>}
    </div>
  );
};
export const CW = CARD.w;
export const CH = CARD.h;
export const Photo: React.FC<{t: number; at: number; src: string; pos?: string; name?: string; role?: string; tagAt?: number; children?: React.ReactNode; extra?: React.ReactNode}> = ({t, at, src, pos = '50% 35%', name, role, tagAt, children, extra}) => {
  const z = 1.02 + 0.06 * clamp((t - at) / 6);
  const k = p(q12(t), at, 0.22, pop);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: `${SX}px ${SY}px`}}>
      <Card
        over={
          <>
            {children && (
              <svg width={CW} height={CH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
                {children}
              </svg>
            )}
            {extra}
            {name && <Tag t={t} at={tagAt ?? at} name={name} role={role} />}
          </>
        }
      >
        <Img src={staticFile(`team-src/${src}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`}} />
      </Card>
    </div>
  );
};
/** the hot-chocolate sticky note, slapped onto Mustafa's photo */
export const Note: React.FC<{t: number; at: number}> = ({t, at}) =>
  q12(t) >= at ? (
    <div style={{position: 'absolute', left: 30, top: 30, width: 250, height: 330, background: '#fff', padding: 8, border: `4px solid ${INK}`, borderRadius: 8, transform: 'rotate(-8deg)', boxShadow: `6px 6px 0 ${INK}`}}>
      <Img src={staticFile('team-src/mustafa-note.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
  ) : null;
/** a grid of polaroids popping in (team walls) */
export const Wall: React.FC<{t: number; at: number; list: string[]; cols: number; tw: number; th: number; step?: number; gap?: number; cy?: number}> = ({t, at, list, cols, tw, th, step = 0.09, gap = 22, cy = SY}) => {
  const rows = Math.ceil(list.length / cols);
  const w0 = cols * tw + (cols - 1) * gap;
  const h0 = rows * th + (rows - 1) * gap;
  return (
    <>
      {list.map((s, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const k = p(q12(t), at + i * step, 0.28, pop);
        const rot = (random('wr' + s + i) - 0.5) * 8;
        return (
          <div key={s + i} style={{position: 'absolute', left: SX - w0 / 2 + c * (tw + gap), top: cy - h0 / 2 + r * (th + gap), width: tw, height: th, background: '#fff', padding: 8, paddingBottom: 26, border: `4px solid ${INK}`, borderRadius: 10, boxShadow: `6px 6px 0 ${hexA(INK, 0.85)}`, transform: `scale(${k}) rotate(${rot}deg)`, opacity: k > 0 ? 1 : 0}}>
            <Img src={staticFile(`team-src/${s}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', borderRadius: 4}} />
          </div>
        );
      })}
    </>
  );
};
export const ALL = ['abu-abdulmohsen', 'aziz', 'shumookh', 'ahmad-approvals', 'ahmad-designer-2', 'ruba-designer', 'shahad', 'rahaf', 'muath', 'lulu', 'emad-2', 'mutawa', 'masri', 'mustafa', 'manager-mohammed', 'murad'];

/* ───────── more drawings ───────── */
export const Bubble: React.FC<{t: number; at: number; x: number; y: number; text: string; w?: number; size?: number; fill?: string; color?: string; tail?: 'l' | 'r'}> = ({t, at, x, y, text, w = 380, size = 44, fill = C.light, color = INK, tail = 'r'}) => (
  <Pop t={t} at={at} x={x} y={y}>
    <path d={rr(-w / 2, -size * 0.95, w, size * 1.9, 26)} fill={fill} stroke={INK} strokeWidth={5} />
    <path d={tail === 'r' ? `M${w / 2 - 50} ${size * 0.92} l30 34 l-2 -34` : `M${-w / 2 + 50} ${size * 0.92} l-30 34 l2 -34`} fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <text x={0} y={size * 0.34} fontFamily={AR} fontSize={size} fill={color} textAnchor="middle" direction="rtl" wordSpacing="0.28em">
      {text}
    </text>
  </Pop>
);
export const Phone: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="ph">
    <Ink t={t} at={at} d={rr(-160, -290, 320, 580, 46)} fill={INK} w={8} />
    <Ink t={t} at={at + 0.1} d={rr(-136, -250, 272, 500, 26)} fill={C.fill} w={5} />
    <Ink t={t} at={at + 0.2} d="M-40 -270 H40" w={8} color={B.lilac} />
  </Boil>
);
export const Menu: React.FC<{n: string}> = ({n}) => (
  <g>
    <path d={rr(-95, -130, 190, 260, 16)} fill={C.fill} stroke={INK} strokeWidth={6} />
    <path d="M-79 -130 H79 Q95 -130 95 -114 V-74 H-95 V-114 Q-95 -130 -79 -130 Z" fill={B.purple} stroke={INK} strokeWidth={6} />
    <text x={0} y={-86} fontFamily={AR} fontSize={36} fill={C.light} textAnchor="middle" direction="rtl" wordSpacing="0.28em">منيو</text>
    <path d="M-60 -30 H60 M-60 10 H40 M-60 50 H60 M-60 90 H20" stroke={hexA(INK, 0.35)} strokeWidth={10} strokeLinecap="round" />
    <circle cx={60} cy={96} r={26} fill={B.lilac} stroke={INK} strokeWidth={4} />
    <text x={60} y={108} fontFamily={SANS} fontWeight={700} fontSize={34} fill={INK} textAnchor="middle">{n}</text>
  </g>
);
export const Drumstick: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="drm">
    <Ink t={t} at={at} d="M-70 30 Q-120 -40 -60 -90 Q0 -130 50 -70 Q80 -30 40 20 Q10 40 -20 50 Q-50 60 -70 30 Z" fill="#D9944A" w={7} />
    <Ink t={t} at={at + 0.1} d="M20 30 L80 90" w={22} color={INK} />
    <Ink t={t} at={at + 0.1} d="M20 30 L80 90" w={12} color={C.fill} />
    <Ink t={t} at={at + 0.15} d="M74 100 a14 14 0 1 1 18 -18 a14 14 0 1 1 -18 18" fill={C.fill} w={5} />
  </Boil>
);
export const Meat: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="mt">
    <Ink t={t} at={at} d="M-100 10 Q-110 -70 -20 -80 Q80 -90 96 -10 Q104 70 0 70 Q-92 80 -100 10 Z" fill="#B5543A" w={7} />
    <Ink t={t} at={at + 0.12} d="M-60 -16 Q-16 -44 36 -26 M-50 26 Q0 0 50 16" w={6} color="#F1C6AE" />
  </Boil>
);
export const Store: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="sto">
    <Ink t={t} at={at} d={rr(-230, -100, 460, 300, 10)} fill={C.fill} w={8} />
    <Ink t={t} at={at + 0.08} d="M-260 -100 H260 L230 -20 H-230 Z" fill={B.purple} w={8} />
    <Ink t={t} at={at + 0.14} d="M-170 -100 L-160 -20 M-80 -100 L-76 -20 M10 -100 L10 -20 M100 -100 L96 -20 M180 -100 L170 -20" w={6} color={B.lilac} />
    <Ink t={t} at={at + 0.18} d={rr(-50, 50, 100, 150, 8)} fill={B.lilac} w={6} />
    <Ink t={t} at={at + 0.18} d={rr(-200, 30, 110, 90, 8) + ' ' + rr(90, 30, 110, 90, 8)} fill="#CFE6F3" w={6} />
    <Ink t={t} at={at + 0.04} d={rr(-170, -210, 340, 84, 14)} fill={INK} w={6} />
    {q12(t) >= at + 0.3 && (
      <text x={0} y={-152} fontFamily={AR} fontSize={52} fill={C.light} textAnchor="middle" direction="rtl" wordSpacing="0.28em">ريف العرب</text>
    )}
  </Boil>
);
export const Cake: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="cak">
    <Ink t={t} at={at} d={rr(-190, 10, 380, 150, 18)} fill="#F3D3E2" w={8} />
    <Ink t={t} at={at + 0.1} d={rr(-140, -110, 280, 130, 16)} fill={C.fill} w={8} />
    <Ink t={t} at={at + 0.18} d="M-140 -60 Q-110 -30 -90 -60 Q-60 -20 -30 -60 Q0 -24 30 -60 Q60 -26 90 -60 Q116 -30 140 -60" w={7} color="#8C4A2F" />
    <Ink t={t} at={at + 0.22} d="M-190 70 Q-150 100 -110 70 Q-70 100 -30 70 Q10 100 50 70 Q90 100 130 70 Q160 96 190 70" w={7} color={B.purple} />
    <Ink t={t} at={at + 0.3} d="M0 -110 V-170" w={14} color={B.lilac} />
    <Ink t={t} at={at + 0.36} d="M0 -200 Q16 -184 0 -168 Q-16 -184 0 -200 Z" fill="#F2A33A" w={5} />
    <Ink t={t} at={at + 0.3} d="M-70 -128 a20 20 0 1 0 0.1 0" fill="#D23B4B" w={5} />
  </Boil>
);
export const Cup: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="cup">
    <Ink t={t} at={at} d="M-110 -60 H110 L90 120 Q86 150 56 150 H-56 Q-86 150 -90 120 Z" fill={C.fill} w={8} />
    <Ink t={t} at={at + 0.1} d="M108 -20 Q170 -20 166 30 Q162 80 98 80" w={9} />
    <Ink t={t} at={at + 0.15} d="M-84 0 H84" w={12} color={B.purple} />
    <Ink t={t} at={at + 0.25} d="M-40 -90 Q-60 -130 -40 -170 M10 -90 Q-10 -140 10 -190 M60 -90 Q40 -130 60 -170" w={7} color={hexA(INK, 0.6)} />
  </Boil>
);
export const Sack: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="sck">
    <Ink t={t} at={at} d="M-150 190 Q-200 20 -120 -110 L-70 -160 Q0 -140 70 -160 L120 -110 Q200 20 150 190 Q0 220 -150 190 Z" fill="#D9B98A" w={8} />
    <Ink t={t} at={at + 0.1} d="M-90 -140 Q0 -110 90 -140" w={12} color="#8C6A3A" />
    <Ink t={t} at={at + 0.15} d={rr(-110, -30, 220, 120, 14)} fill={C.fill} w={6} />
    {q12(t) >= at + 0.3 && (
      <text x={0} y={52} fontFamily={AR} fontSize={70} fill={B.purple} textAnchor="middle" direction="rtl" wordSpacing="0.28em" style={{WebkitTextStroke: `1.5px ${B.purple}`}}>أعلاف</text>
    )}
    <Ink t={t} at={at + 0.3} d="M-230 190 Q-240 60 -210 -40 M-210 -40 l-24 -20 M-214 0 l-26 -16 M-220 50 l-26 -14 M-210 -40 l18 -26 M-214 0 l22 -20" w={6} color="#B08A3E" />
    <Ink t={t} at={at + 0.35} d="M230 190 Q240 60 210 -40 M210 -40 l24 -20 M214 0 l26 -16 M220 50 l26 -14 M210 -40 l-18 -26 M214 0 l-22 -20" w={6} color="#B08A3E" />
  </Boil>
);
export const NameCard: React.FC<{t: number; at: number; x: number; y: number; name: string; rot?: number; crown?: number}> = ({t, at, x, y, name, rot = 0, crown}) => (
  <Pop t={t} at={at} x={x} y={y} rot={rot}>
    <path d={rr(-150, -200, 300, 400, 14)} fill={C.light} stroke={INK} strokeWidth={6} />
    <path d={rr(-122, -172, 244, 260, 8)} fill={B.lilac} stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-70} r={50} fill={B.purple} />
    <path d="M-90 88 Q-90 -10 0 -10 Q90 -10 90 88 Z" fill={B.purple} />
    <text x={0} y={160} fontFamily={AR} fontSize={60} fill={INK} textAnchor="middle" direction="rtl" wordSpacing="0.28em" style={{WebkitTextStroke: `1.4px ${INK}`}}>
      {name}
    </text>
    {crown !== undefined && q12(t) >= crown && <path d="M-70 -170 L-80 -250 L-36 -206 L0 -270 L36 -206 L80 -250 L70 -170 Z" fill="#F2C14E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
  </Pop>
);
export const Bulb: React.FC<{t: number; at: number; x: number; y: number; lit: number}> = ({t, at, x, y, lit}) => {
  const on = q12(t) >= lit;
  return (
    <g>
      <Ink t={t} at={at} d={`M${x} ${SY - 420} V${y - 60}`} w={5} />
      <Pop t={t} at={at + 0.05} x={x} y={y}>
        {on && Array.from({length: 8}, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return <path key={i} d={`M${Math.cos(a) * 70} ${Math.sin(a) * 70} L${Math.cos(a) * 100} ${Math.sin(a) * 100}`} stroke="#FFE27A" strokeWidth={7} strokeLinecap="round" />;
        })}
        {on && <circle r={86} fill="#FFE27A" opacity={0.25} />}
        <path d={rr(-22, -64, 44, 30, 6)} fill={INK} />
        <path d="M-22 -36 Q-52 -10 -52 22 A52 52 0 1 0 52 22 Q52 -10 22 -36 Z" fill={on ? '#FFE27A' : C.fill} stroke={INK} strokeWidth={6} />
        <path d="M-12 30 Q0 4 12 30" fill="none" stroke={on ? '#E0A020' : hexA(INK, 0.4)} strokeWidth={5} />
      </Pop>
    </g>
  );
};
export const Trophy: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="tro">
    <Ink t={t} at={at} d="M-130 -200 H130 Q130 -20 0 20 Q-130 -20 -130 -200 Z" fill="#F2C14E" w={9} />
    <Ink t={t} at={at + 0.1} d="M-130 -160 Q-220 -160 -200 -90 Q-180 -40 -100 -40 M130 -160 Q220 -160 200 -90 Q180 -40 100 -40" w={10} />
    <Ink t={t} at={at + 0.15} d="M-24 20 H24 V100 H-24 Z" fill="#E2A72E" w={8} />
    <Ink t={t} at={at + 0.2} d={rr(-110, 100, 220, 70, 12)} fill={INK} w={8} />
    <Ink t={t} at={at + 0.3} d="M-60 -150 Q-60 -60 -10 -30" w={10} color="#FFF1C0" />
  </Boil>
);
export const Plane: React.FC = () => (
  <g>
    <path d="M-80 0 L60 -14 Q100 -14 100 0 Q100 14 60 14 L-80 0 Z" fill={C.fill} stroke={INK} strokeWidth={6} />
    <path d="M10 -8 L-30 -80 L-6 -80 L40 -10 Z M10 8 L-30 80 L-6 80 L40 10 Z" fill={B.purple} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-70 -2 L-96 -40 L-80 -40 L-50 -4 Z" fill={B.purple} stroke={INK} strokeWidth={5} />
  </g>
);

/* ───────── brand moments: purple torn sheet rises, the Out Mark logo stamps in ───────── */
export const TORN = (() => {
  let d = `M0 ${H + 40} L0 60`;
  for (let x = 0; x <= W; x += 40) d += ` L${x} ${60 + (random('torn' + x) - 0.5) * 42}`;
  return d + ` L${W} ${H + 40} Z`;
})();
export const BrandScene: React.FC<{t: number; A: number; S: number; yearAt: number; year: string}> = ({t, A, S, yearAt, year}) => {
  const tq = q12(t);
  const rise = p(tq, A - 0.1, 0.4, Easing.bezier(0.2, 1.2, 0.4, 1));
  const stamp = p(t, S, 0.32, Easing.bezier(0.34, 1.7, 0.64, 1));
  const hit = t >= S && t < S + 0.12 ? 1 : 0;
  const push = 1 + Math.max(0, t - A) * 0.01;
  const yr = p(tq, yearAt, 0.35, pop);
  return (
    <AbsoluteFill style={{transform: `scale(${push}) translateY(${hit * 5}px)`}}>
      <svg width={W} height={H + 80} style={{position: 'absolute', left: 0, top: (1 - rise) * (H + 120) - 40, transform: `rotate(${(1 - rise) * -3}deg)`, filter: 'drop-shadow(0 -14px 24px rgba(30,20,70,.3))'}}>
        <path d={TORN} fill={B.purple} />
        <path d={TORN} fill="none" stroke={C.light} strokeOpacity={0.3} strokeWidth={3} />
      </svg>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const r1 = 330, r2 = 400 + (i % 2) * 40;
          return <Ink key={i} t={t} at={S + 0.04} dur={0.25} w={8} color={B.lilac} d={`M${SX + Math.cos(a) * r1} ${SY + Math.sin(a) * r1} L${SX + Math.cos(a) * r2} ${SY + Math.sin(a) * r2}`} />;
        })}
      </svg>
      {t >= S && (
        <div style={{position: 'absolute', left: SX - 300, top: SY - 210, transform: `scale(${2 - stamp}) rotate(${(1 - stamp) * -14}deg)`, opacity: Math.min(1, stamp * 3)}}>
          <LogoSvg color={C.light} width={600} />
        </div>
      )}
      {tq >= yearAt && (
        <div style={{position: 'absolute', left: SX - 200, width: 400, top: SY + 150, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 120, color: B.lilac, letterSpacing: -3, transform: `translateY(${(1 - yr) * 40}px) scale(${0.6 + 0.4 * yr})`, opacity: yr}}>
          {year}
        </div>
      )}
      <Chrome light />
    </AbsoluteFill>
  );
};

/** hand-pulled paper wipe */
export const Wipe: React.FC<{at: number; color: string}> = ({at, color}) => {
  const t = useT();
  const k = interpolate(q12(t), [at - 0.33, at, at + 0.33], [-1, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (k <= -1 || k >= 1) return null;
  return <AbsoluteFill style={{background: color, transform: `translateX(${k * -2000}px)`, boxShadow: '0 0 40px rgba(0,0,0,.3)'}} />;
};


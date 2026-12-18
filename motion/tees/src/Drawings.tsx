import React from 'react';
import {random} from 'remotion';

/* Paper-and-ink illustrations (same family as Mouge / Gooh / eChampz): dark ink outline, flat fills,
   drawn on stroke by stroke and "boiling" gently at 12fps like hand-cut paper. LAGWa colours. */
export const INK = '#1E1A16';
export const L = {cream: '#F1E8D6', paper: '#E6DCC8', green: '#17603D', greenL: '#2E8A5A', ink: INK, white: '#FFFFFF', red: '#C2352B', gold: '#E2B64A', blue: '#2747B5', navy: '#1C2A55'};
export const q12 = (t: number) => Math.floor(t * 12) / 12;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const drawK = (t: number, at: number, d = 0.5) => clamp((q12(t) - at) / d);

export const Ink: React.FC<{d: string; t: number; at: number; dur?: number; w?: number; fill?: string; color?: string}> = ({d, t, at, dur = 0.5, w = 7, fill = 'none', color = INK}) => {
  const k = drawK(t, at, dur);
  if (t < at) return null;
  return (
    <path d={d} fill={fill} fillOpacity={k >= 1 ? 1 : 0} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
  );
};

export const Boil: React.FC<{t: number; seed: string; children: React.ReactNode; a?: number}> = ({t, seed, children, a = 1.5}) => {
  const n = Math.floor(t * 12);
  const dx = (random(seed + 'x' + n) - 0.5) * a;
  const dy = (random(seed + 'y' + n) - 0.5) * a;
  return <g transform={`translate(${dx} ${dy})`}>{children}</g>;
};

export const Sparkle: React.FC<{t: number; at: number; x: number; y: number; r?: number; c?: string}> = ({t, at, x, y, r = 34, c = L.gold}) => {
  if (q12(t) < at) return null;
  const on = Math.floor(t * 6 + x) % 4 !== 0;
  if (!on) return null;
  return <path transform={`translate(${x} ${y}) scale(${r / 40})`} d="M0 -40 Q6 -6 40 0 Q6 6 0 40 Q-6 6 -40 0 Q-6 -6 0 -40 Z" fill={c} stroke={INK} strokeWidth={4} />;
};

/* ───────── a polo shirt, ~420 wide, centred on 0,0 (the LAGWa cut: cream collar, two side bands, toile sides) ───────── */
const BODY = 'M-132 -150 L-62 -182 Q0 -162 62 -182 L132 -150 L214 -78 L170 -14 L132 -44 L132 196 L-132 196 L-132 -44 L-170 -14 L-214 -78 Z';
export const Shirt: React.FC<{t: number; at: number; body: string; trim?: string; band?: string; pattern?: string; seed?: string; blank?: boolean}> = ({t, at, body, trim = L.cream, band, pattern, seed = 'sh', blank}) => {
  if (q12(t) < at) return null;
  const k = drawK(t, at, 0.3);
  const bandC = band ?? trim;
  return (
    <Boil t={t} seed={seed} a={1.2}>
      <path d={BODY} fill={body} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {!blank && k > 0.3 && (
        <g>
          {/* toile print on the flanks + sleeves */}
          {[[-100, -60], [-110, 40], [-96, 140], [100, -60], [110, 40], [96, 140], [-170, -70], [170, -70]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`} opacity={0.85}>
              <path d="M0 18 L0 -14 M0 -14 Q-14 -22 -20 -12 M0 -14 Q14 -22 20 -12 M0 -14 Q-6 -28 0 -30 Q6 -28 0 -14" fill="none" stroke={pattern ?? trim} strokeWidth={4} strokeLinecap="round" />
              <circle cx={i % 2 ? 12 : -12} cy={14} r={4} fill={pattern ?? trim} />
            </g>
          ))}
          <rect x={-72} y={-170} width={12} height={366} fill={bandC} />
          <rect x={60} y={-170} width={12} height={366} fill={bandC} />
        </g>
      )}
      {/* collar + cuffs */}
      <path d="M-62 -182 L-34 -126 L0 -162 L34 -126 L62 -182 Q0 -162 -62 -182 Z" fill={trim} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-214 -78 L-170 -14 L-180 -6 L-226 -70 Z M214 -78 L170 -14 L180 -6 L226 -70 Z" fill={trim} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M0 -162 L0 -100" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-138} r={5} fill={INK} />
      <circle cx={0} cy={-114} r={5} fill={INK} />
    </Boil>
  );
};

/* ───────── Eiffel tower (≈ 300 wide, base at y = 0) ───────── */
export const Eiffel: React.FC<{t: number; at: number; c?: string}> = ({t, at, c = INK}) => (
  <g>
    <Ink t={t} at={at} dur={0.45} w={9} color={c} d="M0 -560 L-26 -380 L-70 -170 L-150 0 M0 -560 L26 -380 L70 -170 L150 0" />
    <Ink t={t} at={at + 0.2} dur={0.3} w={8} color={c} d="M-40 -300 L40 -300 M-80 -170 L80 -170 M-104 -110 Q0 -60 104 -110 M-26 -380 L26 -380" />
    <Ink t={t} at={at + 0.35} dur={0.3} w={5} color={c} d="M-26 -380 L40 -300 M26 -380 L-40 -300 M-40 -300 L80 -170 M40 -300 L-80 -170" />
    <Ink t={t} at={at + 0.1} dur={0.2} w={6} color={c} d="M0 -560 L0 -620" />
  </g>
);

/* ───────── a cardboard parcel (≈ 260 wide) ───────── */
export const Parcel: React.FC<{t: number; at: number; c?: string; tape?: string; s?: number}> = ({t, at, c = '#C98E58', tape = L.red, s = 1}) => {
  if (q12(t) < at) return null;
  const pop = q12(t) < at + 1 / 12 ? 1.15 : 1;
  return (
    <g transform={`scale(${s * pop})`}>
      <path d="M-130 -40 L0 -100 L130 -40 L0 20 Z" fill="#E2AE78" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-130 -40 L0 20 L0 170 L-130 110 Z" fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M130 -40 L0 20 L0 170 L130 110 Z" fill="#B47744" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-65 -70 L65 -10 L65 140" fill="none" stroke={tape} strokeWidth={18} strokeLinejoin="round" />
    </g>
  );
};

/* ───────── delivery truck (≈ 420 wide, wheels on y = 0) ───────── */
export const Truck: React.FC<{t: number; at: number; c?: string}> = ({t, at, c = L.red}) => {
  if (q12(t) < at) return null;
  const spin = Math.floor(t * 12) * 40;
  return (
    <g>
      <path d="M-210 -30 L-210 -230 L60 -230 L60 -30 Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M60 -30 L60 -170 L150 -170 L200 -100 L200 -30 Z" fill={L.cream} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M80 -150 L140 -150 L176 -104 L80 -104 Z" fill="#9FC7D9" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[-140, 130].map((x) => (
        <g key={x} transform={`translate(${x} -20) rotate(${spin})`}>
          <circle r={42} fill={INK} />
          <circle r={16} fill={L.cream} />
          <path d="M0 -30 L0 30" stroke={L.cream} strokeWidth={5} />
        </g>
      ))}
    </g>
  );
};

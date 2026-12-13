import React from 'react';
import {random} from 'remotion';

/* Paper-and-ink illustrations (same family as Meraki / Mouge): dark ink outline, flat fills,
   drawn on stroke by stroke and "boiling" gently at 12fps like hand-cut paper. Gooh colours. */
export const INK = '#1C1F45';
export const FILL = '#F7F0E3';
export const G = {orange: '#FF6047', blue: '#475CFF', navy: '#292E6E', lime: '#E3FF00', white: '#FFFFFF'};
export const q12 = (t: number) => Math.floor(t * 12) / 12;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const drawK = (t: number, at: number, d = 0.5) => clamp((q12(t) - at) / d);

export const Ink: React.FC<{d: string; t: number; at: number; dur?: number; w?: number; fill?: string; color?: string}> = ({d, t, at, dur = 0.5, w = 7, fill = 'none', color = INK}) => {
  const k = drawK(t, at, dur);
  if (t < at) return null;
  return (
    <path
      d={d}
      fill={fill}
      fillOpacity={k >= 1 ? 1 : 0}
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - k}
    />
  );
};

export const Boil: React.FC<{t: number; seed: string; children: React.ReactNode; a?: number}> = ({t, seed, children, a = 1.5}) => {
  const n = Math.floor(t * 12);
  const dx = (random(seed + 'x' + n) - 0.5) * a;
  const dy = (random(seed + 'y' + n) - 0.5) * a;
  return <g transform={`translate(${dx} ${dy})`}>{children}</g>;
};

/* ───────── food (drawn in a ~440px box around 0,0) ───────── */
const Roll: React.FC<{t: number; at: number}> = ({t, at}) => (
  <g>
    <Ink t={t} at={at} d="M-170 -60 L120 -60 L120 60 L-170 60 Q-200 0 -170 -60 Z" fill="#EBC98C" w={8} />
    <Ink t={t} at={at + 0.15} d="M-10 -40 l30 34 M50 -44 l30 34 M-10 14 l30 34 M50 10 l30 34" w={6} color="#B07A3A" />
    <Ink t={t} at={at + 0.05} d="M-178 -66 L-30 -66 L-52 66 L-178 66 Q-210 0 -178 -66 Z" fill="#FFFFFF" w={8} />
    <Ink t={t} at={at + 0.2} d="M-150 -66 L-170 66 M-110 -66 L-130 66" w={9} color={G.orange} />
    <Ink t={t} at={at + 0.1} d="M120 -60 A40 60 0 1 1 120 60 A40 60 0 1 1 120 -60 Z" fill="#EBC98C" w={8} />
    <Ink t={t} at={at + 0.2} d="M120 -44 A28 44 0 1 1 120 44 A28 44 0 1 1 120 -44 Z" fill="#B5683A" w={6} />
    <Ink t={t} at={at + 0.3} d="M112 -20 l0.1 0 M130 10 l0.1 0 M110 26 l0.1 0" w={12} color="#FFFFFF" dur={0.1} />
    <Ink t={t} at={at + 0.3} d="M126 -28 l10 6 l-4 10 l-10 -6 Z M104 2 l10 6 l-4 10 l-10 -6 Z" fill="#7FAE3E" w={4} />
  </g>
);
export const Shawarma: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="shaw">
    <g transform="translate(-10 -80) rotate(-14)">
      <Roll t={t} at={at} />
    </g>
    <g transform="translate(10 90) rotate(-14)">
      <Roll t={t} at={at + 0.15} />
    </g>
  </Boil>
);

export const Burger: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="burg">
    <Ink t={t} at={at} d="M-170 -30 Q-170 -190 0 -190 Q170 -190 170 -30 Z" fill="#E7A24C" w={8} />
    {[[-90, -110], [-30, -150], [40, -130], [100, -90], [-10, -80], [60, -160], [-120, -70]].map(([x, y], i) => (
      <Ink key={i} t={t} at={at + 0.15} d={`M${x} ${y} l12 -4`} w={6} color="#FFF5DC" dur={0.1} />
    ))}
    <Ink t={t} at={at + 0.1} d="M-190 -30 q24 26 48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 L190 10 L-190 10 Z" fill="#7FBF3E" w={7} />
    <Ink t={t} at={at + 0.15} d="M-175 10 L175 10 L120 70 L70 22 L10 80 L-50 22 L-110 70 Z" fill="#FFC531" w={7} />
    <Ink t={t} at={at + 0.2} d="M-178 20 Q-178 0 -150 0 L150 0 Q178 0 178 20 L178 70 Q178 92 150 92 L-150 92 Q-178 92 -178 70 Z" fill="#7A3E22" w={8} />
    <Ink t={t} at={at + 0.3} d="M-165 100 L165 100 Q170 170 0 175 Q-170 170 -165 100 Z" fill="#E7A24C" w={8} />
  </Boil>
);

export const Tacos: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="taco">
    {[-100, 100].map((x, i) => (
      <g key={x} transform={`translate(${x} ${i ? 30 : -10}) rotate(${i ? 10 : -10})`}>
        <Ink t={t} at={at + 0.1 + i * 0.12} d="M-128 0 q6 -46 40 -36 q8 -44 46 -30 q22 -40 52 -14 q30 -36 50 -2 q36 -22 40 34 Z" fill="#8A4A28" w={7} />
        <Ink t={t} at={at + 0.18 + i * 0.12} d="M-120 -14 q16 -26 32 -6 q16 -30 34 -8 q18 -28 34 -6 q18 -26 36 -4 q16 -22 34 4" w={12} color="#6DAF3A" />
        <Ink t={t} at={at + 0.22 + i * 0.12} d="M-70 -40 l0.1 0 M-20 -52 l0.1 0 M30 -44 l0.1 0 M74 -26 l0.1 0" w={20} color="#E24A2C" dur={0.1} />
        <Ink t={t} at={at + 0.25 + i * 0.12} d="M-46 -24 l0.1 0 M6 -30 l0.1 0 M52 -12 l0.1 0" w={13} color="#FFFFFF" dur={0.1} />
        <Ink t={t} at={at + i * 0.12} d="M-150 0 A150 150 0 0 0 150 0 Z" fill="#F2C94C" w={8} />
        <Ink t={t} at={at + 0.25 + i * 0.12} d="M-90 50 l0.1 0 M-30 90 l0.1 0 M40 92 l0.1 0 M96 56 l0.1 0 M0 40 l0.1 0" w={10} color="#D9A42E" dur={0.1} />
      </g>
    ))}
  </Boil>
);

/* ───────── an alarm clock (radius 150) ───────── */
export const Clock: React.FC<{t: number; at: number; mins: number; ring?: number}> = ({t, at, mins, ring = 0}) => {
  const hA = ((mins / 60) % 12) * 30;
  const mA = (mins % 60) * 6;
  const sh = ring ? Math.sin(t * 60) * 4 * ring : 0;
  return (
    <Boil t={t} seed="clock">
      <g transform={`rotate(${sh})`}>
        <Ink t={t} at={at} d="M-120 -150 A60 60 0 0 1 -40 -200 Z" fill={G.orange} w={7} />
        <Ink t={t} at={at} d="M120 -150 A60 60 0 0 0 40 -200 Z" fill={G.orange} w={7} />
        <Ink t={t} at={at + 0.05} d="M-100 140 L-130 190 M100 140 L130 190" w={10} />
        <Ink t={t} at={at} d="M0 -170 A170 170 0 1 1 -0.1 -170 Z" fill={G.blue} w={9} />
        <Ink t={t} at={at + 0.05} d="M0 -138 A138 138 0 1 1 -0.1 -138 Z" fill="#FFFFFF" w={7} />
        {t >= at + 0.15 &&
          Array.from({length: 12}, (_, i) => (
            <line key={i} x1={0} y1={-118} x2={0} y2={i % 3 ? -106 : -96} stroke={INK} strokeWidth={i % 3 ? 5 : 8} strokeLinecap="round" transform={`rotate(${i * 30})`} />
          ))}
        {t >= at + 0.2 && (
          <>
            <line x1={0} y1={0} x2={0} y2={-64} stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${hA})`} />
            <line x1={0} y1={0} x2={0} y2={-100} stroke={G.orange} strokeWidth={8} strokeLinecap="round" transform={`rotate(${mA})`} />
            <circle r={12} fill={INK} />
          </>
        )}
      </g>
    </Boil>
  );
};

/* ───────── the arrow (head at 0,0, pointing to angle `a` degrees; flies in from far up-right) ───────── */
export const Arrow: React.FC<{k: number; quiver: number; a?: number; len?: number}> = ({k, quiver, a = 205, len = 340}) => {
  // k: 0 → far away, 1 → stuck
  const dist = (1 - k) * 1500;
  const rad = (a * Math.PI) / 180;
  const ox = -Math.cos(rad) * dist;
  const oy = -Math.sin(rad) * dist;
  return (
    <g transform={`translate(${ox} ${oy}) rotate(${a + quiver})`}>
      {/* shaft from the tail (−len) to the head (0) */}
      <line x1={-len} y1={0} x2={-34} y2={0} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <line x1={-len} y1={0} x2={-34} y2={0} stroke="#B9783E" strokeWidth={5} strokeLinecap="round" />
      {k < 1 && <path d="M0 0 L-40 -20 L-32 0 L-40 20 Z" fill="#C9CED6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
      <path d={`M${-len + 10} 0 L${-len - 30} -34 L${-len + 40} -34 L${-len + 70} 0 Z`} fill={G.orange} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${-len + 10} 0 L${-len - 30} 34 L${-len + 40} 34 L${-len + 70} 0 Z`} fill={G.orange} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/* ───────── people (head + shoulders, about 150 wide, anchored at the chin) ───────── */
export type Kind = 'ghutra' | 'shemagh' | 'abaya' | 'cap' | 'hair';
export const Person: React.FC<{t: number; at: number; kind: Kind; seed: string; s?: number; look?: number; mouth?: 'o' | 'smile' | 'flat'}> = ({t, at, kind, seed, s = 1, look = 0, mouth = 'flat'}) => {
  if (q12(t) < at) return null;
  const pop = q12(t) < at + 1 / 12 ? 1.12 : 1;
  const body = kind === 'abaya' ? INK : kind === 'cap' ? G.orange : kind === 'hair' ? G.blue : '#FFFFFF';
  return (
    <g transform={`scale(${s * pop})`}>
      <Boil t={t} seed={seed} a={1.2}>
        <path d="M-80 120 Q-78 40 0 34 Q78 40 80 120 Z" fill={body} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {kind === 'abaya' && <path d="M-62 -10 Q-70 -100 0 -104 Q70 -100 62 -10 Q60 30 0 40 Q-60 30 -62 -10 Z" fill={INK} />}
        {(kind === 'ghutra' || kind === 'shemagh') && (
          <path d="M-62 40 Q-70 -80 0 -100 Q70 -80 62 40 Q50 0 40 -30 L-40 -30 Q-50 0 -62 40 Z" fill={kind === 'ghutra' ? '#FFFFFF' : '#FFFFFF'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        )}
        <path d="M-42 -20 Q-42 -76 0 -76 Q42 -76 42 -20 Q42 36 0 38 Q-42 36 -42 -20 Z" fill="#E9B98E" stroke={INK} strokeWidth={6} />
        {kind === 'shemagh' && <path d="M-60 -46 Q0 -112 60 -46" fill="none" stroke="#D9443A" strokeWidth={8} strokeDasharray="10 10" />}
        {(kind === 'ghutra' || kind === 'shemagh') && <path d="M-46 -60 Q0 -90 46 -60" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />}
        {kind === 'cap' && <path d="M-46 -40 Q-46 -96 0 -96 Q46 -96 46 -40 Z M30 -44 L84 -40 L80 -30 L30 -32" fill={G.navy} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
        {kind === 'hair' && <path d="M-44 -30 Q-50 -92 0 -90 Q48 -92 44 -30 Q30 -66 -10 -60 Q-34 -58 -44 -30 Z" fill={INK} />}
        <circle cx={-16 + look * 6} cy={-22} r={6} fill={INK} />
        <circle cx={16 + look * 6} cy={-22} r={6} fill={INK} />
        {mouth === 'o' && <ellipse cx={0} cy={12} rx={8} ry={10} fill={INK} />}
        {mouth === 'smile' && <path d="M-14 6 Q0 20 14 6" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
        {mouth === 'flat' && <path d="M-12 10 L12 10" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
        {(kind === 'ghutra' || kind === 'shemagh') && <path d="M-16 0 Q0 -6 16 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      </Boil>
    </g>
  );
};

/* ───────── the new place: a storefront with a "new" ribbon (box ~ 760 × 640, bottom at y=0) ───────── */
export const Store: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="store">
    <Ink t={t} at={at} d="M-420 0 L420 0" w={10} />
    <Ink t={t} at={at} dur={0.4} d="M-340 0 L-340 -560 L340 -560 L340 0" fill="#F3E7D3" w={9} />
    {/* striped awning */}
    <Ink t={t} at={at + 0.1} d="M-380 -470 L380 -470 L340 -380 L-340 -380 Z" fill={G.orange} w={8} />
    {t >= at + 0.25 && [-280, -160, -40, 80, 200].map((x) => <path key={x} d={`M${x} -470 L${x + 60} -470 L${x + 54} -380 L${x - 6} -380 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={4} />)}
    <Ink t={t} at={at + 0.15} d="M-380 -470 Q-342 -430 -304 -470 Q-266 -430 -228 -470 Q-190 -430 -152 -470 Q-114 -430 -76 -470 Q-38 -430 0 -470 Q38 -430 76 -470 Q114 -430 152 -470 Q190 -430 228 -470 Q266 -430 304 -470 Q342 -430 380 -470" w={6} />
    {/* sign */}
    <Ink t={t} at={at + 0.1} d="M-220 -540 L220 -540 L220 -480 L-220 -480 Z" fill={G.navy} w={7} />
    {/* big glass window + door, warm light */}
    <Ink t={t} at={at + 0.2} d="M-300 -340 L-40 -340 L-40 -60 L-300 -60 Z" fill="#FFD98A" w={9} />
    <Ink t={t} at={at + 0.3} d="M-170 -340 L-170 -60 M-300 -200 L-40 -200" w={5} />
    <Ink t={t} at={at + 0.25} d="M40 0 L40 -340 L280 -340 L280 0" fill="#FFD98A" w={9} />
    <Ink t={t} at={at + 0.35} d="M160 -340 L160 0" w={5} />
    {t >= at + 0.4 && <circle cx={140} cy={-160} r={9} fill={INK} />}
    {t >= at + 0.4 && <circle cx={180} cy={-160} r={9} fill={INK} />}
    {/* hanging lamps */}
    <Ink t={t} at={at + 0.4} d="M-240 -340 L-240 -300 M-100 -340 L-100 -300" w={4} />
    <Ink t={t} at={at + 0.42} d="M-262 -280 Q-240 -312 -218 -280 Z M-122 -280 Q-100 -312 -78 -280 Z" fill={G.lime} w={5} />
    {/* plants */}
    {[-380, 380].map((x, i) => (
      <g key={x}>
        <Ink t={t} at={at + 0.4 + i * 0.05} d={`M${x - 30} 0 L${x - 24} -60 L${x + 24} -60 L${x + 30} 0 Z`} fill={G.blue} w={6} />
        <Ink t={t} at={at + 0.45 + i * 0.05} d={`M${x} -60 C ${x - 64} -70 ${x - 56} -170 ${x} -180 C ${x + 56} -170 ${x + 64} -70 ${x} -60 Z`} fill="#6DAF3A" w={6} />
      </g>
    ))}
  </Boil>
);

/** a little star burst (Gooh's graphic element) */
export const Sparkle: React.FC<{t: number; at: number; x: number; y: number; r?: number; c?: string}> = ({t, at, x, y, r = 30, c = G.lime}) => {
  if (q12(t) < at) return null;
  const k = q12(t) < at + 1 / 12 ? 0.6 : 1;
  const d = `M0 ${-r} Q${r * 0.12} ${-r * 0.12} ${r} 0 Q${r * 0.12} ${r * 0.12} 0 ${r} Q${-r * 0.12} ${r * 0.12} ${-r} 0 Q${-r * 0.12} ${-r * 0.12} 0 ${-r} Z`;
  return <path d={d} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" transform={`translate(${x} ${y}) scale(${k}) rotate(${(random('sp' + x) - 0.5) * 30})`} />;
};

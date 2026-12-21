import React from 'react';
import {random} from 'remotion';

/* Paper-and-ink illustrations (same family as Meraki / Mouge): dark ink outline, flat fills,
   drawn on stroke by stroke and "boiling" gently at 12fps like hand-cut paper. eChampz colours. */
export const INK = '#111322';
export const FILL = '#F7F0E3';
export const G = {blue: '#404BFF', cyan: '#7BE7FF', lime: '#7BE7FF' /* was a green — now the brand cyan */, coral: '#FF8A74', navy: '#111322', mist: '#EEF0FF', white: '#FFFFFF'};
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

/* ───────── people (head + shoulders, about 150 wide, anchored at the chin) ───────── */
export type Kind = 'ghutra' | 'shemagh' | 'abaya' | 'cap' | 'hair';
export const Person: React.FC<{t: number; at: number; kind: Kind; seed: string; s?: number; look?: number; mouth?: 'o' | 'smile' | 'flat'; headset?: string; grey?: boolean}> = ({t, at, kind, seed, s = 1, look = 0, mouth = 'flat', headset, grey}) => {
  if (q12(t) < at) return null;
  const pop = q12(t) < at + 1 / 12 ? 1.12 : 1;
  const body = kind === 'abaya' ? INK : kind === 'cap' ? G.coral : kind === 'hair' ? G.blue : '#FFFFFF';
  return (
    <g transform={`scale(${s * pop})`} style={grey ? {filter: 'grayscale(1)', opacity: 0.75} : undefined}>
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
        {headset && (
          <>
            <path d="M-50 -24 Q-54 -104 0 -104 Q54 -104 50 -24" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
            <rect x={-64} y={-44} width={26} height={46} rx={10} fill={headset} stroke={INK} strokeWidth={6} />
            <rect x={38} y={-44} width={26} height={46} rx={10} fill={headset} stroke={INK} strokeWidth={6} />
            <path d="M-52 0 Q-46 26 -14 22" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </>
        )}
      </Boil>
    </g>
  );
};

/** a little star burst  */
export const Sparkle: React.FC<{t: number; at: number; x: number; y: number; r?: number; c?: string}> = ({t, at, x, y, r = 30, c = G.lime}) => {
  if (q12(t) < at) return null;
  const k = q12(t) < at + 1 / 12 ? 0.6 : 1;
  const d = `M0 ${-r} Q${r * 0.12} ${-r * 0.12} ${r} 0 Q${r * 0.12} ${r * 0.12} 0 ${r} Q${-r * 0.12} ${r * 0.12} ${-r} 0 Q${-r * 0.12} ${-r * 0.12} 0 ${-r} Z`;
  return <path d={d} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" transform={`translate(${x} ${y}) scale(${k}) rotate(${(random('sp' + x) - 0.5) * 30})`} />;
};

/* ───────── gaming props (each drawn around 0,0) ───────── */
export const Controller: React.FC<{t: number; at: number; c?: string; seed?: string}> = ({t, at, c = G.blue, seed = 'pad'}) => (
  <Boil t={t} seed={seed}>
    <Ink t={t} at={at} d="M-150 -50 Q-150 -90 -100 -90 L100 -90 Q150 -90 150 -50 L176 70 Q186 120 140 120 Q110 120 90 80 L-90 80 Q-110 120 -140 120 Q-186 120 -176 70 Z" fill={c} w={8} />
    <Ink t={t} at={at + 0.12} d="M-110 -20 L-50 -20 M-80 -50 L-80 10" w={14} color={G.white} />
    {q12(t) >= at + 0.18 && [[80, -46, G.lime], [114, -14, G.coral], [80, 18, G.cyan], [46, -14, G.white]].map(([x, y, col], i) => (
      <circle key={i} cx={x as number} cy={y as number} r={15} fill={col as string} stroke={INK} strokeWidth={5} />
    ))}
  </Boil>
);
export const Trophy: React.FC<{t: number; at: number; c?: string}> = ({t, at, c = '#FFC531'}) => (
  <Boil t={t} seed="cup">
    <Ink t={t} at={at} d="M-120 -170 L120 -170 Q120 20 0 50 Q-120 20 -120 -170 Z" fill={c} w={9} />
    <Ink t={t} at={at + 0.1} d="M-120 -140 Q-210 -140 -190 -60 Q-176 -10 -100 0 M120 -140 Q210 -140 190 -60 Q176 -10 100 0" w={12} />
    <Ink t={t} at={at + 0.15} d="M-26 50 L-34 120 L34 120 L26 50" fill={c} w={8} />
    <Ink t={t} at={at + 0.2} d="M-100 120 L100 120 L100 170 L-100 170 Z" fill={G.navy} w={8} />
    <Ink t={t} at={at + 0.25} d="M0 -130 L14 -96 L50 -94 L22 -72 L32 -36 L0 -56 L-32 -36 L-22 -72 L-50 -94 L-14 -96 Z" fill={G.white} w={5} />
  </Boil>
);
/** a rank badge: a shield with chevrons */
export const Rank: React.FC<{t: number; at: number; c?: string; seed?: string}> = ({t, at, c = G.cyan, seed = 'rk'}) => (
  <Boil t={t} seed={seed}>
    <Ink t={t} at={at} d="M0 -110 L90 -76 L90 10 Q90 80 0 116 Q-90 80 -90 10 L-90 -76 Z" fill={c} w={8} />
    <Ink t={t} at={at + 0.1} d="M-48 -14 L0 -44 L48 -14 M-48 26 L0 -4 L48 26 M-48 66 L0 36 L48 66" w={11} color={G.navy} />
  </Boil>
);
/** a skill bar row (length k of 1) */
export const Bar: React.FC<{t: number; at: number; k: number; c: string; y: number; w?: number}> = ({t, at, k, c, y, w = 300}) =>
  q12(t) >= at ? (
    <g>
      <rect x={-w / 2} y={y} width={w} height={34} rx={17} fill={G.white} stroke={INK} strokeWidth={5} />
      <rect x={-w / 2 + 5} y={y + 5} width={Math.max(0, (w - 10) * k)} height={24} rx={12} fill={c} />
    </g>
  ) : null;
/** a crooked phone screenshot: an image rectangle with a status bar */
export const Shot: React.FC<{t: number; at: number; x: number; y: number; r: number; c: string; seed: string}> = ({t, at, x, y, r, c, seed}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const drop = Math.max(0, 1 - (tq - at) * 6);
  return (
    <g transform={`translate(${x} ${y - drop * 160}) rotate(${r + drop * 20}) scale(0.8)`}>
      <Boil t={t} seed={seed}>
        <rect x={-110} y={-190} width={220} height={380} rx={22} fill={G.white} stroke={INK} strokeWidth={7} />
        <rect x={-94} y={-150} width={188} height={210} rx={8} fill={c} stroke={INK} strokeWidth={5} />
        <path d="M-60 -20 L-20 -70 L10 -36 L36 -60 L80 0" fill="none" stroke={INK} strokeWidth={5} />
        <circle cx={46} cy={-110} r={14} fill={G.white} stroke={INK} strokeWidth={4} />
        <rect x={-94} y={-176} width={60} height={10} rx={5} fill={INK} />
        <rect x={-94} y={86} width={150} height={14} rx={7} fill={INK} opacity={0.5} />
        <rect x={-94} y={116} width={110} height={14} rx={7} fill={INK} opacity={0.3} />
      </Boil>
    </g>
  );
};
/** a verified tick seal */
export const Verified: React.FC<{t: number; at: number; c?: string; r?: number}> = ({t, at, c = G.blue, r = 60}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const pop = tq < at + 1 / 12 ? 1.3 : 1;
  const pts = Array.from({length: 24}, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const rr = i % 2 ? r : r * 0.84;
    return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
  }).join(' ');
  return (
    <g transform={`scale(${pop})`}>
      <polygon points={pts} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${-r * 0.36} 0 L${-r * 0.08} ${r * 0.28} L${r * 0.4} ${-r * 0.26}`} fill="none" stroke={G.white} strokeWidth={r * 0.17} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
/** a game studio: a building with a big screen and a pixel sprite */
export const Studio: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="studio">
    <Ink t={t} at={at} d="M-260 200 L-260 -160 L0 -260 L260 -160 L260 200 Z" fill={G.mist} w={9} />
    <Ink t={t} at={at + 0.1} d="M-190 -110 L190 -110 L190 120 L-190 120 Z" fill={G.navy} w={8} />
    {q12(t) >= at + 0.2 &&
      ['..XX..', '.XXXX.', 'XX.X.X', 'XXXXXX', '.X..X.', 'X....X'].map((row, j) =>
        row.split('').map((ch, i) => (ch === 'X' ? <rect key={`${i}-${j}`} x={-72 + i * 24} y={-80 + j * 24} width={22} height={22} fill={j < 4 ? G.lime : G.cyan} /> : null)),
      )}
    <Ink t={t} at={at + 0.25} d="M-40 200 L-40 140 L40 140 L40 200" fill={G.coral} w={7} />
    <Ink t={t} at={at + 0.3} d="M-260 200 L260 200" w={10} />
  </Boil>
);
/** brand products on a shelf: a headset, an energy can, a mouse */
export const Products: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="prod">
    <Ink t={t} at={at} d="M-330 130 L330 130" w={12} />
    <g transform="translate(-200 30)">
      <Ink t={t} at={at + 0.05} d="M-80 40 Q-90 -110 0 -110 Q90 -110 80 40" w={18} color={G.navy} />
      <Ink t={t} at={at + 0.1} d="M-110 0 L-60 0 L-60 90 L-110 90 Z M60 0 L110 0 L110 90 L60 90 Z" fill={G.coral} w={7} />
    </g>
    <g transform="translate(20 10)">
      <Ink t={t} at={at + 0.15} d="M-55 -110 L55 -110 L55 120 L-55 120 Z" fill={G.lime} w={8} />
      <Ink t={t} at={at + 0.2} d="M-55 -70 L55 -70 M-55 80 L55 80" w={6} />
      <Ink t={t} at={at + 0.25} d="M-10 -40 L-30 10 L0 10 L-14 54 L30 -6 L2 -6 L16 -40 Z" fill={G.navy} w={4} />
    </g>
    <g transform="translate(220 60)">
      <Ink t={t} at={at + 0.2} d="M-60 70 L-60 -10 Q-60 -80 0 -80 Q60 -80 60 -10 L60 70 Z" fill={G.cyan} w={8} />
      <Ink t={t} at={at + 0.3} d="M0 -80 L0 -20 M-60 -20 L60 -20" w={6} />
      <Ink t={t} at={at + 0.3} d="M0 -80 Q20 -130 70 -120" w={6} />
    </g>
  </Boil>
);

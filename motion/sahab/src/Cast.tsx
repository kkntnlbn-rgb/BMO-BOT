import React from 'react';
import {random} from 'remotion';
import {INK} from './Drawings';
import {VO_ENV} from './voEnv';

/**
 * Paper-puppet cast: flat cartoon characters cut out of paper (white scissor edge + drop shadow),
 * rigged at the joints and moved in 12fps stop-motion steps.
 * Local space: origin = between the feet, y up is negative. Adult height ≈ 760.
 * Costumes follow the brand's family picture (white Hijazi dress + gold, red-flower shawl, yellow ghabani turban).
 */
export type Kind = 'salma' | 'zubaida' | 'luay' | 'boy' | 'girl' | 'girl2';
export type Pose = {
  la?: number; // viewer-left arm: shoulder angle (deg, + = outward/up)
  le?: number; // viewer-left elbow bend (deg, + = forearm folds up/in)
  ra?: number;
  re?: number;
  head?: number; // head tilt
  look?: number; // pupils −1..1 (viewer left/right)
  lean?: number;
  closed?: boolean; // eyes shut (smell / bliss)
  hop?: number; // lift off the ground (jump)
};
export type Key = [number, Pose];

const q = (t: number) => Math.floor(t * 12) / 12;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const num = (a: Pose, b: Pose, k: keyof Pose, u: number, d = 0) => {
  const x = (a[k] as number | undefined) ?? d;
  const y = (b[k] as number | undefined) ?? x;
  return x + (y - x) * u;
};
/** pose at time t from keyframes [time, pose] (each key eases in over 0.25s) */
export const poseAt = (keys: Key[], t: number): Pose => {
  let cur: Pose = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [kt, kp] = keys[i];
    if (t < kt) break;
    const u = ease(Math.min(1, (t - kt) / 0.25));
    const prev = cur;
    cur = {
      la: num(prev, kp, 'la', u), le: num(prev, kp, 'le', u), ra: num(prev, kp, 'ra', u), re: num(prev, kp, 're', u),
      head: num(prev, kp, 'head', u), look: num(prev, kp, 'look', u), lean: num(prev, kp, 'lean', u), hop: num(prev, kp, 'hop', u),
      closed: u > 0.5 ? kp.closed ?? false : prev.closed,
    };
  }
  return cur;
};

const LOOK: Record<Kind, {skin: string; dress: string; trim: string; scale: number; head: number}> = {
  salma: {skin: '#E9B48C', dress: '#FBF6EA', trim: '#D4A23A', scale: 1, head: 1},
  zubaida: {skin: '#EFC39C', dress: '#FBF6EA', trim: '#D4A23A', scale: 0.9, head: 0.96},
  luay: {skin: '#D9A27A', dress: '#FBF8F1', trim: '#E2B53E', scale: 1.04, head: 1},
  boy: {skin: '#EBB98F', dress: '#FBF8F1', trim: '#E2B53E', scale: 0.6, head: 1.25},
  girl: {skin: '#F0C29B', dress: '#F3C9C4', trim: '#D4A23A', scale: 0.56, head: 1.3},
  girl2: {skin: '#E4AE83', dress: '#CFE0C6', trim: '#C9962E', scale: 0.62, head: 1.22},
};

const LINE = '#3B2416';
/** lighten (>1) or darken (<1) a #rrggbb colour */
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) * 2.2 : v * k)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => c(v).toString(16).padStart(2, '0')).join('')}`;
};
const S = {stroke: LINE, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** a two-segment arm hanging from (0,0): wide Hijazi sleeve + hand */
const Arm: React.FC<{a: number; e: number; side: 1 | -1; skin: string; dress: string; trim: string; hold?: React.ReactNode}> = ({a, e, side, skin, dress, trim, hold}) => (
  <g transform={`rotate(${a * side})`}>
    <path d="M-30 -8 Q-34 70 -30 150 L30 150 Q34 70 30 -8 Q0 -26 -30 -8 Z" fill={dress} {...S} />
    <g transform={`translate(0 142) rotate(${-e * side})`}>
      <path d="M-30 0 L-44 126 Q0 140 44 126 L30 0 Z" fill={dress} {...S} />
      <path d="M-44 118 Q0 132 44 118" fill="none" stroke={trim} strokeWidth={9} />
      <circle cx={0} cy={146} r={25} fill={skin} {...S} />
      {hold && <g transform="translate(0 150)">{hold}</g>}
    </g>
  </g>
);

const Mouth: React.FC<{open: number; lips: string}> = ({open, lips}) => {
  if (open < 0.12) return <path d="M-22 0 Q0 16 22 0" fill="none" stroke={lips} strokeWidth={6} strokeLinecap="round" />;
  const h = open < 0.5 ? 14 : 26;
  return (
    <g>
      <path d={`M-20 -4 Q0 -10 20 -4 Q16 ${h} 0 ${h + 4} Q-16 ${h} -20 -4 Z`} fill="#5A1A18" stroke={lips} strokeWidth={5} strokeLinejoin="round" />
      {h > 14 && <path d={`M-10 ${h - 6} Q0 ${h - 14} 10 ${h - 6} Q0 ${h + 2} -10 ${h - 6} Z`} fill="#D9706A" />}
    </g>
  );
};

const Face: React.FC<{kind: Kind; skin: string; open: number; blink: boolean; look: number}> = ({kind, skin, open, blink, look}) => {
  const fem = kind !== 'luay' && kind !== 'boy';
  const lips = fem ? '#B5413A' : '#7A3A2A';
  const ex = look * 6;
  const eye = (x: number) =>
    blink ? (
      <path key={x} d={`M${x - 15} -2 Q${x} 8 ${x + 15} -2`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    ) : (
      <g key={x}>
        <ellipse cx={x} cy={0} rx={13} ry={16} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        <circle cx={x + ex} cy={2} r={9} fill="#2A1710" />
        <circle cx={x + ex + 3} cy={-2} r={3} fill="#FFFFFF" />
        {fem && <path d={`M${x - 14} -12 L${x - 20} -18 M${x + 14} -12 L${x + 20} -18`} stroke={INK} strokeWidth={4} strokeLinecap="round" />}
      </g>
    );
  const brow = kind === 'luay' ? '#D8D2C6' : kind === 'salma' ? '#6B5446' : '#2A1710';
  return (
    <g>
      <ellipse cx={0} cy={0} rx={70} ry={78} fill={skin} {...S} />
      <ellipse cx={-26} cy={-40} rx={22} ry={12} fill="#FFFFFF" opacity={0.25} />
      <g transform="translate(0 -6)">
        {eye(-27)}
        {eye(27)}
        <path d="M-42 -30 Q-27 -38 -12 -31 M12 -31 Q27 -38 42 -30" fill="none" stroke={brow} strokeWidth={kind === 'luay' ? 9 : 6} strokeLinecap="round" />
      </g>
      <path d="M-3 8 Q-8 24 2 26" fill="none" stroke="#9A5A3C" strokeWidth={4} strokeLinecap="round" />
      <circle cx={-44} cy={22} r={13} fill="#E9897A" opacity={0.45} />
      <circle cx={44} cy={22} r={13} fill="#E9897A" opacity={0.45} />
      {kind === 'luay' && (
        <>
          {/* short white beard + moustache */}
          <path d="M-66 6 Q-64 70 0 86 Q64 70 66 6 Q56 54 26 56 Q0 46 -26 56 Q-56 54 -66 6 Z" fill="#EEE9DF" {...S} />
          <path d="M-30 36 Q-14 28 0 34 Q14 28 30 36 Q14 44 0 40 Q-14 44 -30 36 Z" fill="#EEE9DF" stroke={INK} strokeWidth={3.5} />
        </>
      )}
      <g transform={`translate(0 ${kind === 'luay' ? 50 : 44})`}>
        <Mouth open={open} lips={lips} />
      </g>
    </g>
  );
};

/** head-wear behind the face (shawl back / braids) */
const HairBack: React.FC<{kind: Kind}> = ({kind}) => {
  if (kind === 'salma' || kind === 'zubaida')
    return <path d="M-96 -40 Q-110 -130 0 -128 Q110 -130 96 -40 L118 150 Q0 176 -118 150 Z" fill="url(#shawl3d)" {...S} />;
  if (kind === 'girl')
    return (
      <g fill="#2A1710" {...S}>
        <path d="M-74 -10 Q-96 60 -78 120 Q-60 132 -54 110 Q-66 60 -56 0 Z" />
        <path d="M74 -10 Q96 60 78 120 Q60 132 54 110 Q66 60 56 0 Z" />
      </g>
    );
  if (kind === 'girl2') return <path d="M-84 -30 Q-96 -110 0 -112 Q96 -110 84 -30 L96 110 Q0 130 -96 110 Z" fill="#F2D27A" {...S} />;
  return null;
};
/** head-wear in front (hair line, shawl frame, turban, cap) */
const HairFront: React.FC<{kind: Kind; trim: string}> = ({kind, trim}) => {
  switch (kind) {
    case 'salma':
    case 'zubaida': {
      const hair = kind === 'salma' ? '#8E8178' : '#24130E';
      return (
        <g>
          <path d="M-60 -40 Q0 -86 60 -40 Q30 -60 0 -56 Q-30 -60 -60 -40 Z" fill={hair} stroke={INK} strokeWidth={4} />
          <path d="M-92 40 Q-100 -104 0 -108 Q100 -104 92 40 Q86 -60 0 -72 Q-86 -60 -92 40 Z" fill="url(#shawl3d)" {...S} />
          {/* little red flowers (salma) / gold dots (zubaida) on the shawl */}
          {[-58, -20, 20, 58].map((x, i) => (
            <circle key={x} cx={x} cy={-88 + Math.abs(x) * 0.35} r={7} fill={kind === 'salma' ? '#C8463C' : trim} stroke={INK} strokeWidth={2} opacity={i % 2 ? 0.9 : 1} />
          ))}
        </g>
      );
    }
    case 'luay':
      return (
        <g>
          {/* ghabani turban: wrapped yellow cloth with fringe */}
          <path d="M-84 -36 Q-96 -120 -20 -134 Q40 -150 84 -112 Q104 -70 84 -36 Q0 -58 -84 -36 Z" fill="url(#turb3d)" {...S} />
          <path d="M-74 -60 Q0 -96 78 -66 M-60 -98 Q10 -128 70 -100" fill="none" stroke="#B58A22" strokeWidth={6} strokeLinecap="round" />
          <path d="M-84 -40 Q0 -60 84 -40 L82 -24 Q0 -44 -82 -24 Z" fill="#F3D677" {...S} />
          {Array.from({length: 7}, (_, i) => (
            <path key={i} d={`M${60 + i * 5} ${-40 + i * 8} l${14} ${6}`} stroke="#B58A22" strokeWidth={4} strokeLinecap="round" />
          ))}
        </g>
      );
    case 'boy':
      return (
        <g>
          <path d="M-66 -34 Q-70 -92 0 -96 Q70 -92 66 -34 Q0 -50 -66 -34 Z" fill="#FFFFFF" {...S} />
          <path d="M-60 -50 Q0 -66 60 -50" fill="none" stroke={trim} strokeWidth={7} />
        </g>
      );
    case 'girl':
      return <path d="M-70 -20 Q-76 -96 0 -98 Q76 -96 70 -20 Q50 -64 0 -66 Q-50 -64 -70 -20 Z" fill="#2A1710" {...S} />;
    case 'girl2':
      return (
        <g>
          <path d="M-56 -40 Q0 -80 56 -40 Q0 -58 -56 -40 Z" fill="#2A1710" stroke={INK} strokeWidth={4} />
          <path d="M-86 30 Q-94 -100 0 -102 Q94 -100 86 30 Q80 -54 0 -66 Q-80 -54 -86 30 Z" fill="#F2D27A" {...S} />
        </g>
      );
  }
};

const Body: React.FC<{kind: Kind; dress: string; trim: string}> = ({kind, dress, trim}) => {
  const man = kind === 'luay' || kind === 'boy';
  return (
    <g>
      <path d="M-92 -548 Q-108 -300 -126 -34 Q0 -14 126 -34 Q108 -300 92 -548 Q0 -580 -92 -548 Z" fill={dress} {...S} />
      <path d="M40 -560 Q92 -556 92 -548 Q108 -300 126 -34 Q90 -24 60 -22 Q76 -300 40 -560 Z" fill="rgba(120,80,40,.12)" />
      {man ? (
        <>
          <path d="M0 -556 L0 -330" stroke="#CFC7B8" strokeWidth={4} />
          {[-520, -470, -420, -370].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#FFFFFF" stroke="#9E978A" strokeWidth={2.5} />)}
          {kind === 'luay' && (
            // embroidered yellow shawl over the shoulder
            <g>
              <path d="M30 -560 Q72 -566 96 -540 L104 -170 Q74 -150 44 -170 Z" fill="#E9C24A" {...S} />
              {[-480, -400, -320, -240].map((y) => <circle key={y} cx={72} cy={y} r={14} fill="none" stroke="#B58A22" strokeWidth={4} />)}
            </g>
          )}
        </>
      ) : (
        <>
          {/* gold embroidery: neck V, centre band, hem */}
          <path d="M-40 -556 L0 -470 L40 -556" fill="none" stroke={trim} strokeWidth={9} strokeLinejoin="round" />
          {[-430, -360, -290, -220, -150].map((y) => <path key={y} d={`M0 ${y - 16} L12 ${y} L0 ${y + 16} L-12 ${y} Z`} fill={trim} />)}
          {[-70, 70].map((x) =>
            [-470, -380, -290, -200].map((y) => <circle key={x + '' + y} cx={x * (1 + (y + 470) / 1800)} cy={y} r={7} fill={trim} opacity={0.85} />),
          )}
        </>
      )}
      <path d="M-124 -60 Q0 -40 124 -60" fill="none" stroke={trim} strokeWidth={10} />
    </g>
  );
};

export const Character: React.FC<{
  kind: Kind;
  t: number; // film time
  frame: number; // film frame (for the voice envelope)
  at: number; // entrance time (paper fold-up)
  x: number;
  y: number; // feet line
  s?: number;
  flip?: boolean;
  keys?: Key[];
  talk?: [number, number][]; // windows where the mouth follows the voice
  walk?: boolean;
  holdL?: React.ReactNode;
  holdR?: React.ReactNode;
  front?: React.ReactNode; // drawn over the body, under the arms (e.g. a pot held to the chest)
  out?: number; // exit time
  paper?: boolean; // old paper cut-out look + 12fps
}> = ({kind, t, frame, at, x, y, s = 1, flip, keys = [[0, {}]], talk = [], walk, holdL, holdR, front, out = 1e9, paper = false}) => {
  const Q = paper ? q : (v: number) => v;
  const tq = Q(t);
  if (tq < at || tq >= out) return null;
  const L = LOOK[kind];
  const P = poseAt(keys, tq);
  // entrance: paper fold-up (paper) or a springy stretch up from the feet (flat cartoon)
  let sy = 1;
  let rot = (P.lean ?? 0) + (paper || walk ? 0 : Math.sin(tq * 1.7 + random('sw' + kind) * 6) * 1.2);
  if (paper) {
    const steps = [0.08, 0.45, 0.85, 1.08, 0.97, 1];
    const i = Math.floor((tq - at) * 12);
    sy = i < steps.length ? steps[i] : 1;
    rot += i < steps.length ? [-7, -5, -3, 2, -1, 0][i] : 0;
  } else {
    const u = Math.min(1, (tq - at) / 0.4);
    const c = 1.7;
    sy = u >= 1 ? 1 : 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
  }
  const ph = walk ? (paper ? Math.floor(tq * 6) % 2 : Math.sin(tq * Math.PI * 4) > 0 ? 1 : 0) : 0;
  const wv = Math.sin(tq * Math.PI * 4);
  const bob = walk ? (paper ? (ph ? -12 : 0) : -Math.abs(wv) * 12) : 0;
  const swing = walk ? (paper ? (ph ? 10 : -10) : wv * 12) : 0;
  // voice → mouth
  const talking = talk.some(([a, b]) => tq >= a && tq < b);
  const open = talking ? VO_ENV[Math.min(VO_ENV.length - 1, paper ? Math.round(q(frame / 30) * 30) : frame)] ?? 0 : 0;
  // blinks every ~2.6–3.6s, 2 frames at 12fps
  const per = 2.6 + random('bl' + kind) * 1;
  const blink = P.closed || (tq + random('bo' + kind) * 3) % per < (paper ? 1 / 6 : 0.12);
  const k = L.scale * s;
  const id = 'cut-' + kind;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${(flip ? -1 : 1) * k} ${k * sy})`}>
      <defs>
        <linearGradient id={`dr-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.45" stopColor={L.dress} />
          <stop offset="1" stopColor={shade(L.dress, 0.8)} />
        </linearGradient>
        <radialGradient id={`sk-${kind}`} cx="0.36" cy="0.32" r="0.75">
          <stop offset="0" stopColor={shade(L.skin, 1.12)} />
          <stop offset="0.6" stopColor={L.skin} />
          <stop offset="1" stopColor={shade(L.skin, 0.78)} />
        </radialGradient>
        <radialGradient id="shawl3d" cx="0.35" cy="0.25" r="0.85">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.7" stopColor="#F1ECE3" />
          <stop offset="1" stopColor="#CFC5B5" />
        </radialGradient>
        <radialGradient id="turb3d" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFE38A" />
          <stop offset="0.6" stopColor="#E9C24A" />
          <stop offset="1" stopColor="#B88A22" />
        </radialGradient>
        <radialGradient id="ao3d" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#2A1408" stopOpacity="0.45" />
          <stop offset="1" stopColor="#2A1408" stopOpacity="0" />
        </radialGradient>
        <filter id={id} x="-20%" y="-10%" width="140%" height="120%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={7 / k} result="grow" />
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="5" result="n" />
          <feDisplacementMap in="grow" in2="n" scale={6 / k} xChannelSelector="R" yChannelSelector="G" result="edge" />
          <feFlood floodColor="#FBF7EE" />
          <feComposite in2="edge" operator="in" result="paper" />
          <feMerge result="m">
            <feMergeNode in="paper" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
          <feDropShadow in="m" dx="0" dy={8 / k} stdDeviation={6 / k} floodColor="#3A2310" floodOpacity="0.32" />
        </filter>
      </defs>
      <ellipse cx={0} cy={0} rx={150} ry={26} fill="url(#ao3d)" />
      <g filter={paper ? `url(#${id})` : undefined} transform={`translate(0 ${bob - (P.hop ?? 0)}) scale(1 ${paper ? 1 : 1 + Math.sin(tq * 2.4 + random('br' + kind) * 6) * 0.006})`}>
        {/* feet */}
        <ellipse cx={-42} cy={-12 - (walk && ph ? 14 : 0)} rx={34} ry={16} fill="#6B4426" {...S} />
        <ellipse cx={42} cy={-12 - (walk && !ph ? 14 : 0)} rx={34} ry={16} fill="#6B4426" {...S} />
        <Body kind={kind} dress={`url(#dr-${kind})`} trim={L.trim} />
        {front}
        <ellipse cx={0} cy={-560} rx={80} ry={22} fill="url(#ao3d)" />
        <g transform={`translate(0 -566) rotate(${(P.head ?? 0) + (talking && !paper ? Math.sin(tq * 9) * 2.2 : 0)}) scale(${L.head})`}>
          <g transform="translate(0 -84)">
            <HairBack kind={kind} />
            <Face kind={kind} skin={`url(#sk-${kind})`} open={open} blink={!!blink} look={P.look ?? 0} />
            <HairFront kind={kind} trim={L.trim} />
          </g>
        </g>
        <g transform="translate(-94 -530)">
          <Arm a={(P.la ?? 6) + swing} e={P.le ?? 8} side={1} skin={`url(#sk-${kind})`} dress={`url(#dr-${kind})`} trim={L.trim} hold={holdL} />
        </g>
        <g transform="translate(94 -530)">
          <Arm a={(P.ra ?? 6) - swing} e={P.re ?? 8} side={-1} skin={`url(#sk-${kind})`} dress={`url(#dr-${kind})`} trim={L.trim} hold={holdR} />
        </g>
      </g>
    </g>
  );
};

/* props held in a hand (drawn at the palm, pointing down the forearm) */
export const Ladle: React.FC = () => (
  <g>
    <path d="M0 -10 L0 170" stroke="#8A5A2B" strokeWidth={14} strokeLinecap="round" />
    <path d="M-30 168 Q0 210 30 168 Z" fill="#8A5A2B" {...S} />
  </g>
);
export const SpiceJar: React.FC<{c: string}> = ({c}) => (
  <g transform="rotate(180)">
    <path d="M-26 -10 L26 -10 L30 70 Q0 82 -30 70 Z" fill={c} {...S} />
    <rect x={-22} y={-26} width={44} height={18} rx={4} fill="#C9A04A" {...S} />
  </g>
);
export const Bowl: React.FC = () => (
  <g transform="translate(0 -30)">
    <path d="M-52 0 L52 0 Q46 50 0 54 Q-46 50 -52 0 Z" fill="#B8652E" {...S} />
    <path d="M-48 2 Q0 -14 48 2" fill="#C98A4A" stroke={INK} strokeWidth={3} />
  </g>
);
export const Cane: React.FC = () => <path d="M0 -20 L-6 320" stroke="#5A3418" strokeWidth={16} strokeLinecap="round" />;

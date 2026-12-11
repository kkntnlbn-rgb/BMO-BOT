import React from 'react';
import {random} from 'remotion';

/* Siyaq-style line illustrations: black ink, flat beige fill, colored disc behind,
   drawn on stroke-by-stroke and "boiling" at 12fps like hand-cut paper. */
export const INK = '#220D0C';
export const FILL = '#EFE6DC';
const q12 = (t: number) => Math.floor(t * 12) / 12;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const drawK = (t: number, at: number, d = 0.6) => clamp((q12(t) - at) / d);

/** soft edge for paper cut-outs */
export const EDGE = 'rgba(34,13,12,.5)';
/** cut-paper filter: rough scissor edge + paper grain + a soft drop shadow (put <PaperDefs/> in every svg) */
export const PaperDefs: React.FC = () => (
  <defs>
    <filter id="pp" x="-15%" y="-15%" width="130%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="4" result="n1" />
      <feDisplacementMap in="SourceGraphic" in2="n1" scale="5" xChannelSelector="R" yChannelSelector="G" result="rough" />
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="9" result="grain" />
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.55  0 0 0 0 0.48  0 0 0 0.45 0" result="g2" />
      <feComposite in="g2" in2="rough" operator="in" result="g3" />
      <feBlend in="g3" in2="rough" mode="multiply" result="tex" />
      <feDropShadow in="tex" dx="0" dy="7" stdDeviation="5" floodColor="#3A2310" floodOpacity="0.3" />
    </filter>
  </defs>
);

/** filled shapes = paper cut-outs that drop in (no draw-on); open strokes = pencil lines drawn on */
export const Ink: React.FC<{d: string; t: number; at: number; dur?: number; w?: number; fill?: string; color?: string}> = ({d, t, at, dur = 0.6, w = 7, fill = 'none', color = INK}) => {
  if (fill !== 'none') {
    const tq = q12(t);
    if (tq < at) return null;
    const s = tq < at + 1 / 12 ? 1.05 : 1;
    return <path d={d} fill={fill} stroke={EDGE} strokeWidth={2.5} strokeLinejoin="round" filter="url(#pp)" style={{transformBox: 'fill-box', transformOrigin: 'center', transform: `scale(${s})`}} />;
  }
  const k = drawK(t, at, dur);
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - k}
      opacity={t < at ? 0 : 1}
    />
  );
};

/** hand-drawn boil: tiny per-frame jitter at 12fps */
export const Boil: React.FC<{t: number; seed: string; children: React.ReactNode}> = ({t, seed, children}) => {
  const n = Math.floor(t * 4); // a calm boil (4 fps, sub-pixel)
  const dx = (random(seed + 'x' + n) - 0.5) * 0.8;
  const dy = (random(seed + 'y' + n) - 0.5) * 0.8;
  const r = (random(seed + 'r' + n) - 0.5) * 0.12;
  return <g transform={`translate(${dx} ${dy}) rotate(${r} 200 240)`}>{children}</g>;
};

/** the storyteller: a Saudi man in ghutra & thobe (viewBox 0 0 400 480) */
export const Man: React.FC<{t: number; at: number; look?: number}> = ({t, at, look = 0}) => (
  <Boil t={t} seed="man">
    {/* thobe + shoulders */}
    <Ink t={t} at={at} d="M50 478 Q62 360 200 336 Q338 360 350 478" fill={FILL} />
    <Ink t={t} at={at + 0.15} d="M176 342 L200 400 L224 342" w={6} />
    <Ink t={t} at={at + 0.2} d="M200 400 L200 470" w={5} />
    {/* ghutra drape */}
    <Ink t={t} at={at + 0.25} d="M106 372 Q96 172 200 118 Q304 172 294 372 Q276 298 258 246 Q232 300 200 302 Q168 300 142 246 Q124 298 106 372 Z" fill="#FFFFFF" />
    {/* face */}
    <Ink t={t} at={at + 0.4} d={`M145 205 Q145 140 200 140 Q255 140 255 205 Q255 290 200 292 Q145 290 145 205 Z`} fill={FILL} />
    {/* agal */}
    <Ink t={t} at={at + 0.55} d="M128 162 Q200 128 272 162" w={11} />
    <Ink t={t} at={at + 0.6} d="M132 178 Q200 146 268 178" w={9} />
    {/* eyes (look direction) */}
    <Ink t={t} at={at + 0.75} d={`M${172 + look * 6} 205 l 0.1 0`} w={12} dur={0.1} />
    <Ink t={t} at={at + 0.75} d={`M${226 + look * 6} 205 l 0.1 0`} w={12} dur={0.1} />
    <Ink t={t} at={at + 0.8} d="M162 190 Q172 184 184 190" w={5} dur={0.2} />
    <Ink t={t} at={at + 0.8} d="M216 190 Q228 184 240 190" w={5} dur={0.2} />
    {/* nose, moustache, beard */}
    <Ink t={t} at={at + 0.85} d="M200 212 Q194 236 204 240" w={5} dur={0.2} />
    <Ink t={t} at={at + 0.9} d="M178 252 Q200 244 222 252" w={8} dur={0.25} />
    <Ink t={t} at={at + 0.95} d="M168 262 Q200 306 232 262" w={6} dur={0.3} />
    {/* blush */}
    {t > at + 1 && <circle cx={160} cy={236} r={13} fill="#834D43" opacity={0.35} />}
    {t > at + 1 && <circle cx={240} cy={236} r={13} fill="#834D43" opacity={0.35} />}
  </Boil>
);

/** a pair of watching eyes (attention) */
export const Eyes: React.FC<{t: number; at: number; x: number; y: number; s?: number}> = ({t, at, x, y, s = 1}) => {
  if (q12(t) < at) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Boil t={t} seed={'e' + x}>
        <ellipse cx={-22} cy={0} rx={18} ry={22} fill="#fff" stroke={INK} strokeWidth={5} />
        <ellipse cx={22} cy={0} rx={18} ry={22} fill="#fff" stroke={INK} strokeWidth={5} />
        <circle cx={-16} cy={4} r={7} fill={INK} />
        <circle cx={28} cy={4} r={7} fill={INK} />
      </Boil>
    </g>
  );
};

/** scent swirls rising (the brand's wave) */
export const Scent: React.FC<{t: number; at: number; x: number; y: number; color: string; n?: number}> = ({t, at, x, y, color, n = 3}) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({length: n}, (_, i) => (
      <Ink
        key={i}
        t={t}
        at={at + i * 0.18}
        dur={0.8}
        w={9}
        color={color}
        d={`M${i * 46 - 46} 0 q -26 -40 0 -80 t 0 -80 t 0 -80`}
      />
    ))}
  </g>
);

/** stamped red X */
export const Cross: React.FC<{t: number; at: number; x: number; y: number; s?: number}> = ({t, at, x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ink t={t} at={at} d="M-60 -60 L60 60" w={16} color="#68100F" dur={0.2} />
    <Ink t={t} at={at + 0.12} d="M60 -60 L-60 60" w={16} color="#68100F" dur={0.2} />
  </g>
);

/** simple perfume bottle sketch */
export const Bottle: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="bottle">
    <Ink t={t} at={at} d="M170 70 L230 70 L230 120 L170 120 Z" fill="#C9A24A" />
    <Ink t={t} at={at + 0.15} d="M120 140 Q120 120 140 120 L260 120 Q280 120 280 140 L280 330 Q280 360 250 360 L150 360 Q120 360 120 330 Z" fill="#F3D98A" />
    <Ink t={t} at={at + 0.35} d="M150 180 L250 180 L250 300 L150 300 Z" fill="#68100F" />
    <Ink t={t} at={at + 0.5} d="M175 260 Q200 210 225 260" w={6} color="#EFE6DC" />
  </Boil>
);

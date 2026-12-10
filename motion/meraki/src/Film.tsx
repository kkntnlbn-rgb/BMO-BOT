import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, interpolateColors, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Panel, applyCfg, cfg} from './config';

/* ───────── Meraki Events — seasonal theming ad (flat motion graphics, no footage) ───────── */
const AR = 'Tajawal';
loadFont({family: AR, url: staticFile('fonts/tajawal-arabic-700-normal.woff2'), weight: '700'});
loadFont({family: AR, url: staticFile('fonts/tajawal-arabic-500-normal.woff2'), weight: '500'});

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 23.0;
const sec = (s: number) => Math.round(s * FPS);
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
/** pop in at a (overshoot), optional quick pop out at b */
const pop = (t: number, a: number, b = 999) => p(t, a, 0.32, back) * (1 - p(t, b - 0.1, 0.12, Easing.in(Easing.quad)));

/* key beats (seconds in vo.wav) */
const COLD_AT = 3.72; // «طيب لما توصلون…» — the plain shop
const WARM_AT = 8.32; // the pause — cold → warm
const END_AT = 19.95; // «ارتاحوا…» — logo + contact

/* ───────── words timed across each voice line ───────── */
type Word = {w: string; t: number};
const words = (i: number): Word[] => {
  const l = cfg.lines[i];
  const ws = l.text.trim().split(/\s+/).filter(Boolean);
  const tot = ws.reduce((n, w) => n + (w === '|' ? 0 : w.length), 0);
  let acc = 0;
  return ws.map((w) => {
    const t = l.start + ((l.end - l.start) * acc) / tot;
    if (w !== '|') acc += w.length;
    return {w, t};
  });
};
const wordAt = (i: number, k: number) => words(i).filter((x) => x.w !== '|')[k].t;
const norm = (w: string) => w.replace(/[«»"،,.…؟?:!؛']/g, '');

/* ───────── captions: words pop up with the voice ───────── */
const GROUPS: number[][] = [[0, 1], [2], [6, 7], [8], [9], [10, 11], [12, 13], [14], [15], [16, 17]];
const gStart = (g: number) => Math.max(0, cfg.lines[GROUPS[g][0]].start - 0.12);
const gEnd = (g: number) => (g < GROUPS.length - 1 ? gStart(g + 1) : DURATION);
let measureCtx: CanvasRenderingContext2D | null = null;
const fit = (ws: Word[], size: number) => {
  if (typeof document === 'undefined') return size;
  measureCtx = measureCtx ?? document.createElement('canvas').getContext('2d');
  if (!measureCtx) return size;
  measureCtx.font = `700 ${size}px "${AR}"`;
  const w = ws.reduce((n, x) => n + measureCtx!.measureText(x.w).width, 0) + size * 0.26 * (ws.length - 1);
  const avail = W - 140;
  return w > avail ? Math.floor(size * (avail / w)) : size;
};
const Captions: React.FC<{t: number}> = ({t}) => {
  const g = GROUPS.findIndex((_, i) => t >= gStart(i) && t < gEnd(i));
  if (g < 0) return null;
  const light = t >= END_AT;
  const cold = t >= COLD_AT && t < WARM_AT + 0.4;
  const out = p(t, gEnd(g) - 0.12, 0.12);
  const rows: {ws: Word[]; small: boolean}[] = [];
  GROUPS[g].forEach((li, n) => {
    const parts: Word[][] = [[]];
    words(li).forEach((x) => (x.w === '|' ? parts.push([]) : parts[parts.length - 1].push(x)));
    parts.filter((r) => r.length).forEach((ws) => rows.push({ws, small: GROUPS[g].length > 1 && n === 0}));
  });
  const hl = cfg.hl.map(norm);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: cfg.top, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: 1 - out, transform: `scale(${1 - out * 0.08})`}}>
      {rows.map((r, i) => {
        const size = fit(r.ws, r.small ? cfg.size * 0.72 : cfg.size);
        return (
          <div key={i} dir="rtl" style={{display: 'flex', columnGap: size * 0.26, fontFamily: AR, fontWeight: 700, fontSize: size, lineHeight: 1.25, whiteSpace: 'nowrap', color: light ? cfg.cream : cold ? '#2E3A46' : cfg.green}}>
            {r.ws.map((x, j) => {
              const k = p(t, x.t - 0.06, 0.26, back);
              const isHl = hl.includes(norm(x.w));
              return (
                <span key={j} style={{display: 'inline-block', opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 46}px) scale(${0.5 + 0.5 * k})`, color: isHl ? (cold ? '#4F6F8F' : cfg.gold) : undefined}}>
                  {x.w}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/* ───────── icons (drawn in a ~200px box around 0,0) ───────── */
const S = 8; // outline width
const Crescent: React.FC<{c?: string}> = ({c}) => (
  <g>
    <path d="M40 -90 A95 95 0 1 0 40 90 A78 78 0 1 1 40 -90 Z" fill={c ?? cfg.gold} stroke={cfg.green} strokeWidth={S} strokeLinejoin="round" />
    <path d="M70 -20 l8 18 l20 2 l-15 13 l5 20 l-18 -11 l-18 11 l5 -20 l-15 -13 l20 -2 Z" fill={c ?? cfg.gold} stroke={cfg.green} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
const Flag: React.FC = () => (
  <g>
    <rect x={-96} y={-100} width={12} height={210} rx={6} fill={cfg.green} />
    <path d="M-84 -94 Q0 -120 96 -94 L96 30 Q0 4 -84 30 Z" fill="#1E7A46" stroke={cfg.green} strokeWidth={S} strokeLinejoin="round" />
    <path d="M-50 -50 q15 -14 30 0 t30 0 t30 0" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    <path d="M-48 -8 L52 -8 M38 -16 L52 -8 L38 0" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Snowflake: React.FC<{c?: string}> = ({c = '#DCEBF5'}) => (
  <g stroke={cfg.green} strokeLinecap="round">
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <path d="M0 -95 L0 95 M0 -60 L-24 -82 M0 -60 L24 -82 M0 60 L-24 82 M0 60 L24 82" strokeWidth={20} />
        <path d="M0 -95 L0 95 M0 -60 L-24 -82 M0 -60 L24 -82 M0 60 L-24 82 M0 60 L24 82" strokeWidth={9} stroke={c} />
      </g>
    ))}
  </g>
);
const Lantern: React.FC<{glow?: boolean}> = ({glow = true}) => (
  <g strokeLinejoin="round">
    <path d="M0 -120 L0 -96" stroke={cfg.green} strokeWidth={S} />
    <circle cx={0} cy={-104} r={12} fill="none" stroke={cfg.green} strokeWidth={6} />
    <path d="M-40 -92 L40 -92 L52 -66 L-52 -66 Z" fill={cfg.gold} stroke={cfg.green} strokeWidth={S} />
    <path d="M-52 -66 Q-74 0 -40 60 L40 60 Q74 0 52 -66 Z" fill={glow ? '#FFD27A' : '#B9C1C9'} stroke={cfg.green} strokeWidth={S} />
    <path d="M-20 -60 Q-30 0 -16 54 M20 -60 Q30 0 16 54" fill="none" stroke={cfg.gold} strokeWidth={6} />
    <path d="M-40 60 L40 60 L28 86 L-28 86 Z" fill={cfg.gold} stroke={cfg.green} strokeWidth={S} />
    <path d="M0 86 L0 110" stroke={cfg.green} strokeWidth={6} />
  </g>
);
const Cup: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={0} cy={70} rx={100} ry={22} fill={cfg.cream} stroke={cfg.green} strokeWidth={S} />
    <path d="M-70 -20 L70 -20 Q66 60 0 64 Q-66 60 -70 -20 Z" fill="#fff" stroke={cfg.green} strokeWidth={S} />
    <path d="M68 0 Q110 0 100 30 Q92 50 60 44" fill="none" stroke={cfg.green} strokeWidth={S} />
    <path d="M-30 -45 q-14 -20 0 -40 M10 -45 q-14 -20 0 -40" fill="none" stroke={cfg.sage} strokeWidth={9} />
  </g>
);
const Plate: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <circle r={80} fill="#fff" stroke={cfg.green} strokeWidth={S} />
    <circle r={52} fill="none" stroke={cfg.sage} strokeWidth={6} />
    <path d="M-110 -70 L-110 80 M-124 -70 L-124 -30 Q-110 -14 -96 -30 L-96 -70" fill="none" stroke={cfg.green} strokeWidth={S} />
    <path d="M110 80 L110 -70 Q130 -40 110 0" fill="none" stroke={cfg.green} strokeWidth={S} />
  </g>
);
const Scissors: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M-20 -10 L70 -90 M20 -10 L-70 -90" stroke={cfg.green} strokeWidth={16} />
    <path d="M-20 -10 L70 -90 M20 -10 L-70 -90" stroke="#E8EEF2" strokeWidth={7} />
    <circle cx={-38} cy={48} r={34} fill="none" stroke={cfg.green} strokeWidth={14} />
    <circle cx={38} cy={48} r={34} fill="none" stroke={cfg.green} strokeWidth={14} />
    <circle cx={0} cy={-14} r={8} fill={cfg.gold} />
  </g>
);
const Balloon: React.FC<{c: string}> = ({c}) => (
  <g>
    <path d="M0 50 Q-10 90 6 130" stroke={cfg.green} strokeWidth={4} fill="none" />
    <ellipse cx={0} cy={0} rx={42} ry={52} fill={c} stroke={cfg.green} strokeWidth={6} />
    <path d="M-6 50 L6 50 L0 60 Z" fill={c} stroke={cfg.green} strokeWidth={4} />
    <path d="M-18 -22 Q-20 -36 -8 -42" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
);
const Star: React.FC<{r?: number; c?: string}> = ({r = 30, c}) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)} `;
  }
  return <path d={d + 'Z'} fill={c ?? cfg.gold} stroke={cfg.green} strokeWidth={4} strokeLinejoin="round" />;
};

/* ───────── hook: the four seasons burst in on frame 0, then «وين تروحون؟» ───────── */
const Hook: React.FC<{t: number}> = ({t}) => {
  const fly = p(t, 1.5, 0.45, Easing.bezier(0.6, 0, 0.3, 1));
  const gone = p(t, COLD_AT - 0.15, 0.2);
  const icons = [<Crescent key="c" />, <Flag key="f" />, <Snowflake key="s" />, <Lantern key="l" />];
  const home = [[-260, -170], [250, -190], [-240, 230], [260, 210]];
  const corner = [[-400, -560], [400, -560], [-410, 650], [410, 650]];
  const places = [
    {x: 880, at: wordAt(3, 0), label: 'قهوة', el: <Cup />},
    {x: 540, at: wordAt(4, 0), label: 'مطعم', el: <Plate />},
    {x: 200, at: wordAt(5, 0), label: 'صالون', el: <Scissors />},
  ];
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 1 - gone}}>
      {/* burst rays */}
      <g transform="translate(540 1180)">
        {Array.from({length: 16}, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const k = p(t, 0, 0.6);
          const r1 = 120 + k * 220, r2 = 170 + k * 420;
          return <path key={i} d={`M${Math.cos(a) * r1} ${Math.sin(a) * r1} L${Math.cos(a) * r2} ${Math.sin(a) * r2}`} stroke={i % 2 ? cfg.gold : cfg.sage} strokeWidth={14} strokeLinecap="round" opacity={1 - k} />;
        })}
        {icons.map((el, i) => {
          const k = p(t, -0.18 + i * 0.07, 0.42, back);
          const x = interpolate(fly, [0, 1], [home[i][0], corner[i][0]]);
          const y = interpolate(fly, [0, 1], [home[i][1], corner[i][1]]);
          const s = (1.35 - fly * 0.75) * k;
          const wob = Math.sin(t * 5 + i * 1.7) * 7;
          return (
            <g key={i} transform={`translate(${x} ${y + Math.sin(t * 3 + i) * 10}) rotate(${(1 - k) * -90 + wob}) scale(${s})`}>
              {el}
            </g>
          );
        })}
      </g>
      {/* where do you go? coffee / restaurant / salon */}
      {places.map((pl, i) => {
        const k = pop(t, pl.at - 0.05);
        if (k <= 0) return null;
        return (
          <g key={i} transform={`translate(${pl.x} 1200) scale(${k}) rotate(${(i - 1) * -4})`}>
            <rect x={-150} y={-190} width={300} height={380} rx={40} fill="#fff" stroke={cfg.green} strokeWidth={8} />
            <g transform="translate(0 -40) scale(0.95)">{pl.el}</g>
            <text x={0} y={140} fontFamily={AR} fontWeight={700} fontSize={64} fill={cfg.green} textAnchor="middle">
              {pl.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* ───────── the shop (same drawing, cold or warm) ───────── */
type Pal = {wall: string; wallDark: string; stripeA: string; stripeB: string; door: string; win: string; sign: string; ground: string; trim: string};
const coldPal = (): Pal => ({wall: '#A9B3BD', wallDark: '#8E99A5', stripeA: '#7C8794', stripeB: '#C3CAD1', door: '#5E6A77', win: '#7F8C99', sign: '#6B7682', ground: '#97A1AB', trim: '#3E4954'});
const warmPal = (): Pal => ({wall: '#EBD7B6', wallDark: '#DCC39C', stripeA: cfg.green, stripeB: cfg.cream, door: cfg.green, win: '#FFD98A', sign: cfg.green, ground: '#D8C3A0', trim: cfg.green});

const AWN_Y = 1040;
const scallops = (x0: number, x1: number, y: number, n: number) => {
  const w = (x1 - x0) / n;
  let d = `M${x0} ${y}`;
  for (let i = 0; i < n; i++) d += ` q ${w / 2} ${w * 0.55} ${w} 0`;
  return d;
};
const Shop: React.FC<{t: number; pal: Pal; warm: boolean}> = ({t, pal, warm}) => {
  const n = 8;
  const sw = (840 / n);
  return (
    <g>
      {/* ground */}
      <rect x={-200} y={1700} width={1480} height={400} fill={pal.ground} />
      <rect x={-200} y={1700} width={1480} height={14} fill={pal.trim} opacity={0.25} />
      {/* building */}
      <rect x={150} y={820} width={780} height={880} fill={pal.wall} stroke={pal.trim} strokeWidth={8} />
      <rect x={150} y={820} width={780} height={40} fill={pal.wallDark} stroke={pal.trim} strokeWidth={8} />
      {/* sign */}
      <rect x={330} y={890} width={420} height={110} rx={18} fill={pal.sign} stroke={pal.trim} strokeWidth={8} />
      {!warm && (
        <text x={540} y={968} fontFamily={AR} fontWeight={700} fontSize={64} fill="#C3CAD1" textAnchor="middle">
          محل
        </text>
      )}
      {/* awning */}
      {Array.from({length: n}, (_, i) => (
        <rect key={i} x={120 + i * sw} y={AWN_Y} width={sw} height={110} fill={i % 2 ? pal.stripeB : pal.stripeA} />
      ))}
      <path d={`${scallops(120, 960, AWN_Y + 110, n)} Z`} fill={pal.stripeA} stroke={pal.trim} strokeWidth={6} />
      <rect x={120} y={AWN_Y} width={840} height={110} fill="none" stroke={pal.trim} strokeWidth={8} />
      {/* window */}
      <rect x={200} y={1230} width={330} height={330} rx={10} fill={pal.win} stroke={pal.trim} strokeWidth={10} />
      <path d="M365 1230 L365 1560 M200 1395 L530 1395" stroke={pal.trim} strokeWidth={8} />
      {warm && <rect x={200} y={1230} width={330} height={330} rx={10} fill="#FFF3C8" opacity={0.25 + 0.15 * Math.sin(t * 6)} />}
      {/* table + plant in the window */}
      <path d="M240 1560 L240 1500 L320 1500 L320 1560 M410 1560 Q400 1500 430 1470 Q460 1500 450 1560" fill="none" stroke={pal.trim} strokeWidth={7} opacity={0.55} />
      {/* door */}
      <rect x={610} y={1220} width={260} height={480} rx={12} fill={pal.door} stroke={pal.trim} strokeWidth={10} />
      <rect x={640} y={1260} width={200} height={190} rx={10} fill={pal.win} stroke={pal.trim} strokeWidth={7} />
      <circle cx={835} cy={1480} r={13} fill={warm ? cfg.gold : '#C3CAD1'} />
      {/* step */}
      <rect x={580} y={1690} width={320} height={20} fill={pal.wallDark} stroke={pal.trim} strokeWidth={6} />
    </g>
  );
};

/* ───────── decorations (pop on, by season) ───────── */
const Bulbs: React.FC<{t: number; k: number}> = ({t, k}) => {
  const pts = Array.from({length: 14}, (_, i) => {
    const u = i / 13;
    return [120 + u * 840, AWN_Y + 150 + Math.sin(u * Math.PI) * 60] as const;
  });
  return (
    <g opacity={k} transform={`translate(0 ${(1 - k) * -60})`}>
      <path d={`M120 ${AWN_Y + 150} Q540 ${AWN_Y + 270} 960 ${AWN_Y + 150}`} fill="none" stroke={cfg.green} strokeWidth={5} />
      {pts.map(([x, y], i) => {
        const on = Math.floor(t * 4 + i) % 3 !== 0;
        return (
          <g key={i}>
            {on && <circle cx={x} cy={y + 14} r={26} fill="#FFD98A" opacity={0.35} />}
            <circle cx={x} cy={y + 14} r={11} fill={on ? '#FFE3A1' : cfg.gold} stroke={cfg.green} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};
const Bunting: React.FC<{k: number; colors: string[]; y?: number}> = ({k, colors, y = 830}) => (
  <g transform={`translate(0 ${(1 - k) * -80})`} opacity={Math.min(1, k * 2)}>
    <path d={`M150 ${y} Q540 ${y + 90} 930 ${y}`} fill="none" stroke={cfg.green} strokeWidth={5} />
    {Array.from({length: 11}, (_, i) => {
      const u = (i + 0.5) / 11;
      const x = 150 + u * 780;
      const yy = y + 180 * u * (1 - u);
      return <path key={i} d={`M${x - 30} ${yy} L${x + 30} ${yy} L${x} ${yy + 64} Z`} fill={colors[i % colors.length]} stroke={cfg.green} strokeWidth={4} strokeLinejoin="round" transform={`scale(${k})`} style={{transformOrigin: `${x}px ${yy}px`}} />;
    })}
  </g>
);
const Snow: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g opacity={k}>
    <path d={`M110 ${AWN_Y + 4} Q200 ${AWN_Y - 34} 300 ${AWN_Y - 6} Q420 ${AWN_Y - 40} 540 ${AWN_Y - 8} Q660 ${AWN_Y - 38} 780 ${AWN_Y - 6} Q880 ${AWN_Y - 36} 970 ${AWN_Y + 4} Z`} fill="#fff" stroke={cfg.green} strokeWidth={5} />
    <path d="M320 892 Q430 860 540 884 Q650 858 760 892 L760 900 L320 900 Z" fill="#fff" stroke={cfg.green} strokeWidth={5} />
    {Array.from({length: 26}, (_, i) => {
      const x = random('sx' + i) * 1080;
      const y = ((random('sy' + i) * 1900 + t * (140 + random('sv' + i) * 120)) % 1900) + 0;
      return (
        <g key={i} transform={`translate(${x + Math.sin(t * 2 + i) * 20} ${y}) scale(${0.12 + random('ss' + i) * 0.12})`}>
          <Snowflake c="#fff" />
        </g>
      );
    })}
  </g>
);
const Lanterns: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    {[{x: 230, l: 80}, {x: 540, l: 150}, {x: 850, l: 80}].map((ln, i) => (
      <g key={i} transform={`translate(${ln.x} ${AWN_Y + 110}) rotate(${Math.sin(t * 2.4 + i) * 5})`}>
        <path d={`M0 0 L0 ${ln.l * k}`} stroke={cfg.green} strokeWidth={5} />
        <g transform={`translate(0 ${ln.l * k + 120 * 0.55}) scale(${0.55 * k})`}>
          <Lantern />
        </g>
      </g>
    ))}
  </g>
);
const Balloons: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    {[{x: 570, y: 1300, c: cfg.gold}, {x: 540, y: 1220, c: cfg.sage}, {x: 600, y: 1180, c: '#E9A0A0'}, {x: 910, y: 1300, c: cfg.sage}, {x: 950, y: 1200, c: cfg.gold}].map((b, i) => (
      <g key={i} transform={`translate(${b.x} ${b.y + (1 - k) * 300 + Math.sin(t * 2 + i) * 8}) scale(${k})`}>
        <Balloon c={b.c} />
      </g>
    ))}
  </g>
);
const Sky: React.FC<{t: number; k: number; el: React.ReactNode; x?: number; y?: number; s?: number}> = ({t, k, el, x = 900, y = 640, s = 0.9}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 10}) rotate(${(1 - k) * -60}) scale(${s * k})`}>{el}</g>
);
const Garland: React.FC<{k: number}> = ({k}) => (
  <g opacity={Math.min(1, k * 2)}>
    {Array.from({length: 15}, (_, i) => {
      const a = Math.PI + (i / 14) * Math.PI;
      const x = 740 + Math.cos(a) * 160, y = 1240 + Math.sin(a) * 70;
      return <ellipse key={i} cx={x} cy={y} rx={26 * k} ry={14 * k} fill={i % 2 ? cfg.sage : '#7FA07A'} stroke={cfg.green} strokeWidth={4} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />;
    })}
  </g>
);
const Confetti: React.FC<{t: number; at: number; n?: number}> = ({t, at, n = 40}) => {
  if (t < at) return null;
  const dt = t - at;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const x = random('cx' + i) * 1080 + Math.sin(dt * 3 + i) * 30;
        const y = -60 + dt * (420 + random('cv' + i) * 380) - random('cy' + i) * 500;
        const c = [cfg.gold, cfg.sage, '#E9A0A0', '#1E7A46', '#FFD98A'][i % 5];
        return <rect key={i} x={x} y={y} width={18} height={30} rx={4} fill={c} transform={`rotate(${dt * 300 * (random('cr' + i) - 0.5) + i * 20} ${x + 9} ${y + 15})`} />;
      })}
    </g>
  );
};

/** season switch times (the four words of «شتوية، رمضان، عيد، يوم وطني») */
const seasonAt = () => [0, 1, 2, 3].map((k) => wordAt(13, k) - 0.06);
const ALL_AT = () => cfg.lines[14].start - 0.05;

const WarmDecor: React.FC<{t: number}> = ({t}) => {
  const s = seasonAt();
  const all = ALL_AT();
  const lights = pop(t, cfg.lines[9].start + 0.15);
  const crest = p(t, wordAt(10, 1) - 0.08, 0.35, back);
  const garland = pop(t, cfg.lines[12].start + 0.2);
  const winter = pop(t, s[0], s[1]);
  const ram = pop(t, s[1], s[2]) + pop(t, all + 0.05);
  const eid = pop(t, s[2], s[3]) + pop(t, all + 0.12);
  const nat = pop(t, s[3], all) + pop(t, all + 0.2);
  return (
    <g>
      {/* crest on the sign */}
      {crest > 0 && (
        <g transform={`translate(540 945) scale(${1.8 - 0.8 * crest})`} opacity={Math.min(1, crest * 2)}>
          <image href={staticFile('brand/lockup.png')} x={-180} y={-54} width={360} height={108} style={{filter: 'brightness(0) invert(93%) sepia(12%) saturate(300%) hue-rotate(5deg)'}} />
        </g>
      )}
      {nat > 0 && <Bunting k={Math.min(1, nat)} colors={['#1E7A46', '#fff', '#1E7A46', cfg.sage]} />}
      {eid > 0 && <Bunting k={Math.min(1, eid)} colors={[cfg.gold, '#E9A0A0', cfg.sage]} y={790} />}
      <Bulbs t={t} k={lights} />
      <Garland k={garland} />
      {ram > 0 && <Lanterns t={t} k={Math.min(1, ram)} />}
      {eid > 0 && <Balloons t={t} k={Math.min(1, eid)} />}
      {winter > 0 && <Snow t={t} k={winter} />}
      {winter > 0 && <Sky t={t} k={winter} el={<Snowflake />} />}
      {ram > 0 && <Sky t={t} k={Math.min(1, ram)} el={<Crescent />} x={t >= all ? 180 : 900} />}
      {eid > 0 && <Sky t={t} k={Math.min(1, eid)} el={<Star r={70} />} x={t >= all ? 900 : 180} y={t >= all ? 640 : 660} />}
      {nat > 0 && <Sky t={t} k={Math.min(1, nat)} el={<Flag />} x={t >= all ? 540 : 900} y={t >= all ? 600 : 640} />}
      {/* season chip under the shop */}
      {[0, 1, 2, 3].map((i) => {
        const k = pop(t, s[i], i < 3 ? s[i + 1] : all);
        if (k <= 0) return null;
        const label = ['شتوية', 'رمضان', 'عيد', 'يوم وطني'][i];
        return (
          <g key={i} transform={`translate(540 1800) scale(${k})`}>
            <rect x={-190} y={-62} width={380} height={110} rx={55} fill={cfg.green} />
            <text x={0} y={18} fontFamily={AR} fontWeight={700} fontSize={64} fill={cfg.cream} textAnchor="middle">
              {label}
            </text>
          </g>
        );
      })}
      <Confetti t={t} at={all} n={46} />
    </g>
  );
};

/** cold extras: a neutral face, a grey cloud, then «let's go somewhere else» walking off */
const ColdDecor: React.FC<{t: number}> = ({t}) => {
  const face = pop(t, wordAt(7, 2));
  const leave = p(t, wordAt(8, 2), 0.9, Easing.bezier(0.5, 0, 0.5, 1));
  return (
    <g>
      <g transform={`translate(${300 + Math.sin(t * 0.8) * 30} 700)`} opacity={p(t, COLD_AT + 0.3, 0.4)}>
        <path d="M-120 40 Q-130 -20 -70 -30 Q-50 -90 10 -70 Q60 -100 90 -40 Q140 -30 130 40 Z" fill="#B7C0C9" stroke="#3E4954" strokeWidth={6} />
        {[-70, -10, 50].map((x, i) => (
          <path key={i} d={`M${x} ${70 + ((t * 300 + i * 40) % 90)} l-6 18`} stroke="#7F8C99" strokeWidth={6} strokeLinecap="round" />
        ))}
      </g>
      {face > 0 && (
        <g transform={`translate(830 700) scale(${face})`}>
          <path d="M-20 105 L-50 160 L20 110 Z" fill="#fff" stroke="#3E4954" strokeWidth={6} strokeLinejoin="round" />
          <circle r={115} fill="#fff" stroke="#3E4954" strokeWidth={8} />
          <circle r={82} fill="#F3D27A" stroke="#3E4954" strokeWidth={6} />
          <circle cx={-28} cy={-16} r={10} fill="#3E4954" />
          <circle cx={28} cy={-16} r={10} fill="#3E4954" />
          <path d="M-34 32 L34 32" stroke="#3E4954" strokeWidth={9} strokeLinecap="round" />
        </g>
      )}
      {leave > 0 && (
        <g>
          <path d="M740 1780 Q900 1780 1040 1650" fill="none" stroke="#3E4954" strokeWidth={10} strokeDasharray="26 22" strokeLinecap="round" pathLength={1} style={{strokeDasharray: `${leave} 1`}} />
          {leave > 0.85 && <path d="M1000 1640 L1050 1640 L1040 1690" fill="none" stroke="#3E4954" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
        </g>
      )}
    </g>
  );
};

/* ───────── the stage: cold shop, then the warm shop revealed in a growing circle from the door ───────── */
const Stage: React.FC<{t: number}> = ({t}) => {
  if (t < COLD_AT - 0.2 || t >= END_AT + 0.5) return null;
  const rise = p(t, COLD_AT - 0.2, 0.45, back);
  const shake = t >= wordAt(7, 2) && t < wordAt(7, 2) + 0.3 ? Math.sin(t * 90) * 8 : 0;
  const R = interpolate(t, [WARM_AT, WARM_AT + 0.55], [0, 2300], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.6, 0, 0.3, 1)});
  const push = 1 + Math.max(0, t - WARM_AT) * 0.006;
  const camY = t > cfg.lines[13].start - 0.3 ? -40 * p(t, cfg.lines[13].start - 0.3, 0.4) : 0;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <clipPath id="warmReveal">
            <circle cx={740} cy={1450} r={R} />
          </clipPath>
        </defs>
        {R < 2300 && (
          <g transform={`translate(${shake} ${(1 - rise) * 1100})`}>
            <Shop t={t} pal={coldPal()} warm={false} />
            <ColdDecor t={t} />
          </g>
        )}
        {R > 0 && (
          <g clipPath="url(#warmReveal)">
            <rect width={W} height={H} fill={cfg.cream} />
            <g transform={`translate(540 1300) scale(${push}) translate(-540 ${-1300 + camY})`}>
              <Shop t={t} pal={warmPal()} warm />
              <WarmDecor t={t} />
            </g>
          </g>
        )}
        {/* sparkle ring riding the reveal edge */}
        {R > 0 && R < 2200 &&
          Array.from({length: 18}, (_, i) => {
            const a = (i / 18) * Math.PI * 2 + t;
            return (
              <g key={i} transform={`translate(${740 + Math.cos(a) * R} ${1450 + Math.sin(a) * R})`}>
                <Star r={26} />
              </g>
            );
          })}
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── end card: crest, lockup, username + WhatsApp ───────── */
const EndCard: React.FC<{t: number}> = ({t}) => {
  if (t < END_AT) return null;
  const k = p(t, END_AT, 0.45, Easing.bezier(0.7, 0, 0.2, 1));
  const crest = p(t, END_AT + 0.3, 0.5, back);
  const lock = p(t, END_AT + 0.6, 0.4);
  const c1 = pop(t, END_AT + 0.85);
  const c2 = pop(t, END_AT + 1.05);
  const chip = (k2: number, icon: React.ReactNode, text: string, y: number) => (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${k2})`, opacity: Math.min(1, k2 * 2)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, background: cfg.sage, borderRadius: 70, padding: '18px 44px 18px 26px'}}>
        {icon}
        <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: 56, color: cfg.green, direction: 'ltr', letterSpacing: 1}}>{text}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{clipPath: `circle(${k * 150}% at 50% 100%)`, background: cfg.green}}>
      {/* soft ornament rings */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.12}}>
        {[300, 420, 540].map((r, i) => (
          <circle key={i} cx={540} cy={713} r={r + Math.sin(t * 2 + i) * 10} fill="none" stroke={cfg.sage} strokeWidth={4} />
        ))}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 930, display: 'flex', justifyContent: 'center', opacity: lock, transform: `translateY(${(1 - lock) * 24}px)`}}>
        <Img src={staticFile('brand/wordmark.png')} style={{width: 520, filter: 'brightness(0) invert(93%) sepia(12%) saturate(300%) hue-rotate(5deg)'}} />
      </div>
      <div style={{position: 'absolute', left: 540 - 140, top: 520, width: 280, height: 386, transform: `scale(${crest}) rotate(${(1 - crest) * -20}deg)`, opacity: Math.min(1, crest * 2)}}>
        <Img src={staticFile('brand/crest.png')} style={{width: '100%', height: '100%', objectFit: 'contain', filter: 'brightness(0) invert(78%) sepia(14%) saturate(380%) hue-rotate(55deg)'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1210, textAlign: 'center', fontFamily: AR, fontWeight: 500, fontSize: 54, color: cfg.cream, opacity: lock, transform: `translateY(${(1 - lock) * 20}px)`}} dir="rtl">
        {cfg.slogan}
      </div>
      {chip(
        c1,
        <svg width={64} height={64} viewBox="0 0 64 64"><circle cx={32} cy={32} r={30} fill={cfg.green} /><circle cx={32} cy={32} r={13} fill="none" stroke={cfg.sage} strokeWidth={6} /><circle cx={45} cy={19} r={4} fill={cfg.sage} /></svg>,
        cfg.user,
        1310,
      )}
      {chip(
        c2,
        <svg width={64} height={64} viewBox="0 0 64 64"><circle cx={32} cy={32} r={30} fill="#25A35A" /><path d="M22 18 Q18 20 19 27 Q22 38 32 45 Q40 50 45 46 L47 42 L40 37 L36 40 Q30 37 26 30 L29 26 L25 18 Z" fill="#fff" /></svg>,
        cfg.phone,
        1440,
      )}
    </AbsoluteFill>
  );
};

/* ───────── background colour: cream hook → cold grey → (warm comes in with the reveal) ───────── */
const Ground: React.FC<{t: number}> = ({t}) => {
  const bg = interpolateColors(t, [COLD_AT - 0.25, COLD_AT + 0.1], [cfg.cream, cfg.cold]);
  return <AbsoluteFill style={{background: t >= WARM_AT + 0.6 ? cfg.cream : bg}} />;
};

const Scene: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Ground t={t} />
      {t < COLD_AT + 0.1 && <Hook t={t} />}
      <Stage t={t} />
      <EndCard t={t} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};

/** soft pops on the beats (no music, per the brief) */
const popTimes = () => {
  const s = seasonAt();
  return [
    0,
    ...GROUPS.map((_, g) => gStart(g)).slice(1),
    wordAt(3, 0), wordAt(4, 0), wordAt(5, 0),
    wordAt(7, 2), WARM_AT, wordAt(10, 1), ...s, ALL_AT(), END_AT + 0.3, END_AT + 0.85, END_AT + 1.05,
  ];
};

export const Film: React.FC<Panel> = (props) => {
  applyCfg(props);
  const times = Array.from(new Set(popTimes().map((x) => Math.round(x * 10) / 10))).filter((x) => x >= 0 && x < DURATION - 0.3);
  return (
    <AbsoluteFill style={{background: cfg.cream}}>
      <Scene />
      <Audio src={staticFile('media/vo.wav')} volume={cfg.vo} />
      {cfg.pop > 0 &&
        times.map((x, i) => (
          <Sequence key={i} from={sec(x)} durationInFrames={sec(0.3)}>
            <Audio src={staticFile('sfx/click.wav')} volume={cfg.pop} />
          </Sequence>
        ))}
    </AbsoluteFill>
  );
};

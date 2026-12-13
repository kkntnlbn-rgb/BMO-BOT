import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, interpolateColors, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Arrow, Burger, Clock, FILL, G, INK, Ink, Kind, Person, Shawarma, Sparkle, Store, Tacos, q12} from './Drawings';

/* ───────── Gooh — «العشاء الطويل»: paper & ink, Meraki / Mouge layout, Gooh colours ───────── */
const AR = 'Panorama Naskh';
const UI = 'Alexandria'; // only inside the app mock-up (app UI font)
loadFont({family: AR, url: staticFile('fonts/PanoramaNaskh-Regular.otf')});
loadFont({family: UI, url: staticFile('fonts/Alexandria-Medium.ttf'), weight: '500'});
loadFont({family: UI, url: staticFile('fonts/Alexandria-Bold.ttf'), weight: '700'});
loadFont({family: UI, url: staticFile('fonts/Alexandria-Black.ttf'), weight: '900'});

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 40.4;
const sec = (s: number) => Math.round(s * FPS);
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const back = Easing.bezier(0.34, 1.5, 0.64, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const PAPER = '#E3DDCD';

/* ───────── story clock (seconds) ───────── */
const S = {
  title: 0, kid: 2.4, group: 4.26, shaw: 7.0, burg: 9.8, taco: 12.2, place: 15.0, crowd: 16.1, time: 18.2, belly: 21.0, enough: 23.4,
  brand: 24.9, app: 26.6, vote: 30.3, deal: 33.6, end: 36.1,
};
const HITS = [8.35, 11.0, 13.45, 16.75];

/* ───────── voice-over: the take is cut at its pauses and laid on the story clock ───────── */
// [start in vo.wav, end in vo.wav, where it lands in the film]
const SEGS: [number, number, number][] = [
  [0.0, 2.2, 0.52], [2.5, 4.8, 4.26], [4.9, 5.75, 7.1], [5.8, 7.2, 8.3], [7.25, 8.0, 9.9], [8.0, 8.95, 11.0],
  [9.0, 9.95, 12.3], [9.95, 11.35, 13.5], [11.4, 12.6, 15.1], [12.6, 13.8, 16.9], [13.85, 15.95, 18.2], [16.0, 17.85, 21.1],
  [18.7, 19.7, 23.6], [19.75, 20.8, 25.2], [20.8, 24.0, 26.8], [24.0, 26.82, 30.5], [26.82, 28.8, 33.8], [28.8, 31.0, 36.5],
];
// words of the take with their start time in vo.wav (ElevenLabs alignment)
const VOW: [string, number][] = [
  ['العشاء', 0.081], ['الطويل..', 0.961], ['لما', 2.641], ['القروب', 2.881], ['يقرر', 3.281], ['وش', 3.681], ['يتعشى', 3.881],
  ['شاورما؟', 5.009], ['أكلناه', 6.097], ['أمس', 6.481], ['برقر؟', 7.361], ['دسم', 8.289], ['مكسيكي؟', 9.121], ['بعيد', 10.561],
  ['المكان', 11.521], ['الجديد؟', 11.921], ['أكيد', 12.721], ['زحمة', 13.121], ['والوقت', 14.113], ['قاعد', 14.641], ['يمر..', 15.041],
  ['وللحين', 16.207], ['ما', 16.641], ['حددتوا', 16.841], ['المطعم..', 17.241], ['بس', 18.849], ['خلاص!', 18.961],
  ['افتح', 19.841], ['قووه', 20.241], ['يطلع', 20.881], ['لك', 21.201], ['وش', 21.361], ['حولك،', 21.521], ['وش', 22.081], ['الأشهر،', 22.241],
  ['وتقييمات', 22.881], ['الناس', 23.481], ['تسوي', 24.081], ['تصويت', 24.481], ['بالتطبيق،', 24.881], ['وتخلصون', 25.521], ['الموضوع..', 26.161],
  ['وتطلعون', 26.881], ['قبل', 27.521], ['لا', 27.801], ['يطلع', 27.921], ['الصبح', 28.241], ['قووه..', 29.171], ['بدال', 29.601], ['حيرة', 29.921], ['وين', 30.241], ['نروح', 30.401],
];
const film = (v: number) => {
  const sg = SEGS.find(([a, b]) => v >= a && v < b) ?? SEGS[SEGS.length - 1];
  return sg[2] + v - sg[0];
};
const row = (from: number, to: number) => VOW.filter(([, v]) => v >= from && v < to).map(([w, v]): [string, number] => [w, film(v)]);

/* ───────── paper ground ───────── */
const Paper: React.FC<{color: string}> = ({color}) => (
  <AbsoluteFill style={{background: color}}>
    <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: 0.55}}>
      <filter id="fib">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed={7} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0.2 0" />
      </filter>
      <rect width={W} height={H} filter="url(#fib)" />
    </svg>
    <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: 0.35}}>
      <filter id="blot">
        <feTurbulence type="fractalNoise" baseFrequency="0.0035" numOctaves="3" seed={3} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0.6 -0.15" />
      </filter>
      <rect width={W} height={H} filter="url(#blot)" />
    </svg>
  </AbsoluteFill>
);
const paperAt = (t: number) => {
  if (t < S.kid) return G.navy;
  if ((t >= S.brand && t < S.app) || t >= S.end) return G.blue;
  if (t >= S.time && t < S.belly) return interpolateColors(t, [S.time + 1.9, S.belly - 0.05], [PAPER, '#FCE2D2']);
  return PAPER;
};
const isDark = (t: number) => t < S.kid || (t >= S.brand && t < S.app) || t >= S.end;

/* ───────── fixed chrome: Gooh mark top-right, series name top-left ───────── */
const Chrome: React.FC<{light: boolean}> = ({light}) => (
  <>
    <Img src={staticFile(`brand/mark-${light ? 'white' : 'blue'}.png`)} style={{position: 'absolute', right: 70, top: 72, width: 96}} />
    <div dir="rtl" style={{position: 'absolute', left: 66, top: 100, fontFamily: AR, fontSize: 40, color: light ? '#FFFFFF' : INK, opacity: 0.85}}>
      حيرة كل ليلة
    </div>
  </>
);

/* ───────── captions (Meraki / Mouge): Panorama Naskh, small context line + big line, each word lands on the voice ───────── */
type Row = {ws: [string, number][]; big?: boolean; huge?: boolean};
type Cap = {a: number; b: number; rows: Row[]; hl?: string[]; center?: boolean; y?: number};
const CAPS: Cap[] = [
  {a: S.title, b: S.kid, rows: [{ws: row(0, 2.2), huge: true}], center: true, hl: ['الطويل..']},
  {a: S.kid, b: S.group, rows: [{ws: row(0, 2.2), big: true}], hl: ['الطويل..']},
  {a: S.group, b: S.shaw, rows: [{ws: row(2.5, 3.2)}, {ws: row(3.2, 4.8), big: true}], hl: ['يتعشى']},
  {a: S.shaw, b: S.burg, rows: [{ws: row(4.9, 5.75)}, {ws: row(5.8, 7.2), big: true}], hl: ['أمس']},
  {a: S.burg, b: S.taco, rows: [{ws: row(7.25, 8.0)}, {ws: row(8.0, 8.95), big: true}], hl: ['دسم']},
  {a: S.taco, b: S.place, rows: [{ws: row(9.0, 9.95)}, {ws: row(9.95, 11.35), big: true}], hl: ['بعيد']},
  {a: S.place, b: S.time, rows: [{ws: row(11.4, 12.6)}]},
  {a: S.time, b: S.belly, rows: [{ws: row(13.85, 14.6)}, {ws: row(14.6, 15.95), big: true}], hl: ['يمر..']},
  {a: S.belly, b: S.enough, rows: [{ws: row(16.0, 16.6)}, {ws: row(16.6, 17.85), big: true}], hl: ['المطعم..']},
  {a: S.enough, b: S.brand, rows: [{ws: row(18.7, 19.7), huge: true}], center: true, hl: ['خلاص!']},
  {a: S.brand, b: S.app, rows: [{ws: row(19.75, 20.8), big: true}], center: true, y: 560, hl: ['قووه']},
  {a: S.app, b: S.vote, rows: [{ws: row(20.8, 22.05)}, {ws: row(22.05, 22.85), big: true}, {ws: row(22.85, 24.0), big: true}], hl: ['الأشهر،', 'وتقييمات']},
  {a: S.vote, b: S.deal, rows: [{ws: row(24.0, 25.5)}, {ws: row(25.5, 26.82), big: true}], hl: ['تصويت']},
  {a: S.deal, b: S.end, rows: [{ws: row(26.82, 27.5)}, {ws: row(27.5, 28.8), big: true}], hl: ['الصبح']},
];
const CapRow: React.FC<{t: number; r: Row; hl: string[]; light: boolean; center?: boolean}> = ({t, r, hl, light, center}) => {
  const size = r.huge ? 170 : r.big ? 112 : 74;
  const bold = r.big || r.huge;
  return (
    <div dir="rtl" style={{display: 'flex', flexWrap: 'wrap', justifyContent: center ? 'center' : 'flex-start', columnGap: size * 0.24, fontFamily: AR, fontSize: size, lineHeight: 1.25, color: light ? '#FFFFFF' : INK, whiteSpace: 'nowrap'}}>
      {r.ws.map(([w, at], i) => (
        <span key={i} style={{display: 'inline-block', opacity: t >= at - 0.04 ? 1 : 0, WebkitTextStroke: bold ? `${size * 0.024}px currentColor` : undefined, color: hl.includes(w) ? (light ? G.lime : G.orange) : undefined}}>
          {w}
        </span>
      ))}
    </div>
  );
};
const Captions: React.FC<{t: number}> = ({t}) => {
  const c = CAPS.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const light = isDark(t);
  const first = c.rows[0].ws[0]?.[1] ?? c.a;
  const punch = c.a === S.enough ? 1 + 0.2 * (1 - p(t, first, 0.22, back)) : 1;
  if (c.center)
    return (
      <div style={{position: 'absolute', left: 40, right: 40, top: c.y ?? 0, bottom: c.y ? undefined : 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${punch})`}}>
        {c.rows.map((r, i) => (
          <CapRow key={i} t={t} r={r} hl={c.hl ?? []} light={light} center />
        ))}
      </div>
    );
  return (
    <div style={{position: 'absolute', right: 52, left: 40, top: 214, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6}}>
      {c.rows.map((r, i) => (
        <CapRow key={i} t={t} r={r} hl={c.hl ?? []} light={light} />
      ))}
    </div>
  );
};

/* ───────── the card: rounded window for the reactions ───────── */
const Card: React.FC<{t: number; at: number; y: number; h: number; children: React.ReactNode}> = ({t, at, y, h, children}) => {
  const k = p(q12(t), at, 0.25, back);
  return (
    <div style={{position: 'absolute', left: 60, top: y, width: 960, height: h, borderRadius: 34, overflow: 'hidden', background: INK, border: `7px solid ${INK}`, boxShadow: '0 24px 50px rgba(28,31,69,.25)', transform: `translateY(${(1 - k) * 120}px) scale(${0.94 + 0.06 * k})`, opacity: Math.min(1, k * 3)}}>
      {children}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.35, mixBlendMode: 'multiply', backgroundImage: 'repeating-linear-gradient(0deg, rgba(20,8,6,.16) 0px, rgba(20,8,6,.16) 1.2px, transparent 1.2px, transparent 7px), repeating-linear-gradient(90deg, rgba(20,8,6,.14) 0px, rgba(20,8,6,.14) 1.2px, transparent 1.2px, transparent 7px)'}} />
    </div>
  );
};
const Clip: React.FC<{src: string; at: number; len: number; pos?: string}> = ({src, at, len, pos = '50% 50%'}) => (
  <Sequence from={sec(at)} durationInFrames={sec(len) + 1} layout="none">
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(`media/${src}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
    </AbsoluteFill>
  </Sequence>
);

/* ───────── «لما القروب يقرر»: four friends round a table, question marks popping ───────── */
const FRIENDS: {x: number; kind: Kind; look: number}[] = [
  {x: 210, kind: 'ghutra', look: 1},
  {x: 420, kind: 'abaya', look: -1},
  {x: 650, kind: 'cap', look: 1},
  {x: 870, kind: 'shemagh', look: -1},
];
const GroupScene: React.FC<{t: number}> = ({t}) => {
  const A = S.group;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {FRIENDS.map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${1330})`}>
          <Person t={t} at={A + 0.05 + i * 0.08} kind={f.kind} seed={'f' + i} s={1.45} look={Math.floor(q12(t) * 2) % 2 ? f.look : -f.look} mouth={i % 2 ? 'o' : 'flat'} />
        </g>
      ))}
      <Ink t={t} at={A} d="M70 1490 L1010 1490 L1010 1550 L70 1550 Z" fill="#C98A55" w={8} />
      <Ink t={t} at={A + 0.1} d="M150 1550 L150 1760 M930 1550 L930 1760" w={12} />
      <Ink t={t} at={A + 0.2} d="M40 1760 L1040 1760" w={8} />
      {/* empty plates */}
      {[300, 540, 780].map((x, i) => (
        <Ink key={x} t={t} at={A + 0.25 + i * 0.05} d={`M${x - 80} 1480 Q${x} 1440 ${x + 80} 1480 Z`} fill="#FFFFFF" w={6} />
      ))}
      {/* question bubbles */}
      {FRIENDS.map((f, i) => {
        const at = A + 0.5 + i * 0.28;
        if (q12(t) < at) return null;
        const pop = q12(t) < at + 1 / 12 ? 1.25 : 1;
        const y = 1060 - (i % 2) * 50;
        return (
          <g key={i} transform={`translate(${f.x + (i < 2 ? 30 : -30)} ${y}) scale(${pop}) rotate(${(i % 2 ? 1 : -1) * 6})`}>
            <path d="M-62 -54 L62 -54 Q82 -54 82 -34 L82 30 Q82 50 62 50 L10 50 L-10 80 L-14 50 L-62 50 Q-82 50 -82 30 L-82 -34 Q-82 -54 -62 -54 Z" fill={i % 2 ? G.lime : '#FFFFFF'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <text x={0} y={30} textAnchor="middle" fontFamily={AR} fontWeight={400} style={{paintOrder: 'stroke'}} strokeWidth={3} stroke={INK} fontSize={84} fill={INK}>
              ؟
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* ───────── the victims: food cards in a row, the camera pans to each, an arrow hits it ───────── */
const FOODS = [
  {name: 'شاورما', Draw: Shawarma, at: S.shaw, hit: HITS[0]},
  {name: 'برقر', Draw: Burger, at: S.burg, hit: HITS[1]},
  {name: 'مكسيكي', Draw: Tacos, at: S.taco, hit: HITS[2]},
];
const quiver = (t: number, hit: number) => (t < hit ? 0 : Math.sin((t - hit) * 42) * 9 * Math.exp(-(t - hit) * 5));
const arrowK = (t: number, hit: number) => interpolate(t, [hit - 0.22, hit], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
const FoodScene: React.FC<{t: number}> = ({t}) => {
  const tq = q12(t);
  const pos = p(tq, S.burg, 0.45, inOut) + p(tq, S.taco, 0.45, inOut);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {FOODS.map((f, i) => {
        const cx = 540 + (i - pos) * 760;
        const cy = 1200;
        const hitK = p(t, f.hit, 0.3, back);
        const dead = t >= f.hit;
        const shake = dead && t < f.hit + 0.2 ? Math.sin((t - f.hit) * 90) * 14 : 0;
        const rot = (i % 2 ? 1 : -1) * 6 * hitK;
        const inK = p(tq, S.shaw, 0.35, back);
        return (
          <g key={i} transform={`translate(${cx + shake} ${cy + (1 - inK) * 900}) rotate(${rot})`}>
            <rect x={-300} y={-400} width={600} height={800} rx={40} fill={FILL} stroke={INK} strokeWidth={8} />
            <rect x={-272} y={-372} width={544} height={744} rx={26} fill="none" stroke={G.orange} strokeWidth={4} strokeDasharray="14 12" />
            <g transform="translate(0 -50) scale(1.05)" style={{filter: dead ? 'grayscale(.75) brightness(.95)' : undefined}}>
              <f.Draw t={t} at={S.shaw + 0.15 + i * 0.12} />
            </g>
            <text x={0} y={320} textAnchor="middle" fontFamily={AR} fontWeight={400} style={{paintOrder: 'stroke'}} strokeWidth={3} stroke={dead ? '#8A8CA3' : INK} fontSize={76} fill={dead ? '#8A8CA3' : INK}>
              {f.name}
            </text>
            {dead && <path d="M-170 300 L170 296" stroke={G.orange} strokeWidth={12} strokeLinecap="round" />}
            {t >= f.hit - 0.22 && (
              <g transform="translate(40 -90)">
                <Arrow k={arrowK(t, f.hit)} quiver={quiver(t, f.hit)} a={148} />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/* ───────── «المكان الجديد؟ — أكيد زحمة»: the new place, then the queue fills in, an arrow ───────── */
const CROWD: {x: number; y: number; kind: Kind; s: number}[] = (() => {
  const kinds: Kind[] = ['ghutra', 'abaya', 'cap', 'shemagh', 'hair'];
  const out: {x: number; y: number; kind: Kind; s: number}[] = [];
  const rows = [
    {y: 1500, n: 7, s: 0.78},
    {y: 1640, n: 6, s: 0.95},
    {y: 1800, n: 5, s: 1.15},
  ];
  rows.forEach((r, ri) => {
    for (let i = 0; i < r.n; i++) {
      const x = 90 + ((i + (ri % 2 ? 0.5 : 0)) * 900) / (r.n - 0.5) + (random('cx' + ri + i) - 0.5) * 40;
      out.push({x, y: r.y, kind: kinds[(i * 3 + ri * 2) % 5], s: r.s});
    }
  });
  return out;
})();
const PlaceScene: React.FC<{t: number}> = ({t}) => {
  const crowd = t >= S.crowd;
  const hit = HITS[3];
  const stamp = p(q12(t), hit + 0.2, 0.3, back);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(540 ${crowd ? 1500 : 1640}) scale(${crowd ? 0.82 : 1.05})`}>
        <Store t={t} at={S.place + 0.05} />
      </g>
      {!crowd && (
        <g transform="translate(860 960) rotate(12)">
          {q12(t) >= S.place + 0.55 && (
            <>
              <path d="M-120 -44 L120 -44 L100 0 L120 44 L-120 44 L-100 0 Z" fill={G.lime} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <text x={0} y={22} textAnchor="middle" fontFamily={AR} fontWeight={400} style={{paintOrder: 'stroke'}} strokeWidth={3} stroke={INK} fontSize={58} fill={INK}>
                جديد
              </text>
            </>
          )}
        </g>
      )}
      {!crowd && <Sparkle t={t} at={S.place + 0.6} x={200} y={980} r={34} />}
      {!crowd && <Sparkle t={t} at={S.place + 0.7} x={300} y={900} r={22} c={G.orange} />}
      {crowd &&
        CROWD.map((c, i) => (
          <g key={i} transform={`translate(${c.x} ${c.y})`}>
            <Person t={t} at={S.crowd + (i % 9) * 0.035 + Math.floor(i / 9) * 0.05} kind={c.kind} seed={'c' + i} s={c.s} look={(i % 3) - 1} mouth={i % 4 ? 'flat' : 'o'} />
          </g>
        ))}
      {t >= hit - 0.22 && (
        <g transform={`translate(560 1600) rotate(${p(t, hit, 0.3, back) * 4})`}>
          <Arrow k={arrowK(t, hit)} quiver={quiver(t, hit)} a={150} />
        </g>
      )}
      {stamp > 0 && (
        <g transform={`translate(540 980) rotate(-5) scale(${1.4 - 0.4 * stamp})`} opacity={Math.min(1, stamp * 2)}>
          <rect x={-330} y={-100} width={660} height={190} rx={18} fill={G.orange} stroke={INK} strokeWidth={8} />
          <text x={0} y={42} textAnchor="middle" fontFamily={AR} fontWeight={400} style={{paintOrder: 'stroke'}} strokeWidth={3} stroke="#FFFFFF" fontSize={120} fill="#FFFFFF" wordSpacing={30}>
            أكيد زحمة
          </text>
        </g>
      )}
    </svg>
  );
};

/* ───────── the clock: a badge through the night, then it takes the stage and spins to 6 am ───────── */
const KEYS: [number, number][] = [
  [S.shaw, 21 * 60],
  [S.burg, 22 * 60 + 30],
  [S.taco, 24 * 60],
  [S.place, 26 * 60],
];
const minsAt = (t: number) => {
  let m = KEYS[0][1];
  for (let i = 1; i < KEYS.length; i++) m = interpolate(t, [KEYS[i][0], KEYS[i][0] + 0.35], [m, KEYS[i][1]], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inOut});
  return interpolate(t, [S.time + 0.5, S.belly - 0.3], [m, 30 * 60], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.5, 0, 0.3, 1)});
};
const ar = (x: string) => x.replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]).replace('.', '٫');
const label = (m: number) => {
  const rounded = Math.floor(m / 15) * 15;
  const hh = Math.floor(rounded / 60) % 24;
  const mm = rounded % 60;
  return ar(`${hh % 12 || 12}:${String(mm).padStart(2, '0')}`) + ` ${hh >= 12 ? 'م' : 'ص'}`;
};
const ClockLayer: React.FC<{t: number}> = ({t}) => {
  if (t < S.shaw || t >= S.belly || (t >= S.crowd && t < S.time)) return null;
  const big = p(t, S.time, 0.5, inOut);
  const pop = t < S.time ? 1 : 0.6 + 0.4 * p(t, S.time, 0.25, back);
  const x = interpolate(big, [0, 1], [150, 540]);
  const y = interpolate(big, [0, 1], [1770, 1080]);
  const s = interpolate(big, [0, 1], [0.36, 1.7]) * pop;
  const m = minsAt(t);
  const spinning = t > S.time + 0.5 && t < S.belly - 0.3;
  const sun = p(t, S.time + 1.9, 0.6, ease);
  return (
    <>
      {sun > 0 && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <circle cx={540} cy={1980 - sun * 250} r={300} fill={G.orange} opacity={0.9} />
        </svg>
      )}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          <Clock t={t} at={S.shaw} mins={m} ring={spinning ? 1 : t > S.belly - 0.3 ? 1 : 0} />
        </g>
      </svg>
      <div
        dir="rtl"
        style={{
          position: 'absolute',
          left: interpolate(big, [0, 1], [240, 0]),
          right: big > 0.5 ? 0 : undefined,
          top: interpolate(big, [0, 1], [1715, 1430]),
          textAlign: big > 0.5 ? 'center' : undefined,
          fontFamily: AR,
          WebkitTextStroke: `2px ${INK}`,
          fontSize: interpolate(big, [0, 1], [84, 150]),
          color: INK,
        }}
      >
        {label(m)}
      </div>
    </>
  );
};

/* ───────── «افتح قووه»: the hand pops and waves, the wordmark wipes in ───────── */
const Logo: React.FC<{t: number; at: number; w: number; y: number}> = ({t, at, w, y}) => {
  const h = (w * 353) / 1211;
  const kh = p(t, at, 0.45, back);
  const wave = t > at + 0.3 ? Math.sin((t - at - 0.3) * 9) * 14 * Math.exp(-(t - at - 0.3) * 1.2) : 0;
  const kw = p(t, at + 0.35, 0.55, Easing.bezier(0.7, 0, 0.2, 1));
  return (
    <div style={{position: 'absolute', left: (W - w) / 2, top: y, width: w, height: h}}>
      <Img src={staticFile('brand/logoword-white.png')} style={{position: 'absolute', inset: 0, width: w, height: h, clipPath: `inset(0 ${(1 - kw) * 100}% 0 0)`, transform: `translateX(${(1 - kw) * -30}px)`}} />
      <Img src={staticFile('brand/logohand-white.png')} style={{position: 'absolute', inset: 0, width: w, height: h, transformOrigin: '11% 92%', transform: `scale(${kh}) rotate(${wave}deg)`, opacity: Math.min(1, kh * 3)}} />
    </div>
  );
};
const BrandScene: React.FC<{t: number}> = ({t}) => (
  <>
    <Logo t={t} at={S.brand + 0.2} w={860} y={830} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Sparkle t={t} at={S.brand + 0.75} x={170} y={800} r={40} />
      <Sparkle t={t} at={S.brand + 0.85} x={930} y={1220} r={30} c={G.orange} />
      <Sparkle t={t} at={S.brand + 0.95} x={880} y={760} r={22} c="#FFFFFF" />
      <Sparkle t={t} at={S.brand + 1.05} x={230} y={1250} r={26} c={G.lime} />
    </svg>
  </>
);

/* ───────── the phone ───────── */
const PH = {x: 280, y: 690, w: 520, h: 1140};
const Phone: React.FC<{t: number; at: number; children: React.ReactNode}> = ({t, at, children}) => {
  const k = p(q12(t), at, 0.3, back);
  return (
    <div style={{position: 'absolute', left: PH.x, top: PH.y, width: PH.w, height: PH.h, borderRadius: 74, background: INK, padding: 16, boxShadow: '0 30px 60px rgba(28,31,69,.3)', transform: `translateY(${(1 - k) * 700}px) rotate(${(1 - k) * 8}deg)`}}>
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 58, overflow: 'hidden', background: '#FFFFFF'}}>
        {children}
        <div style={{position: 'absolute', left: '50%', top: 14, width: 150, height: 40, marginLeft: -75, borderRadius: 20, background: '#000'}} />
      </div>
    </div>
  );
};
type Icon = 'pin' | 'fire' | 'star';
const IconSvg: React.FC<{i: Icon}> = ({i}) => (
  <svg width={54} height={54} viewBox="-30 -30 60 60">
    {i === 'pin' && <path d="M0 26 C -18 4 -20 -4 -20 -8 A20 20 0 1 1 20 -8 C 20 -4 18 4 0 26 Z M0 -16 A7 7 0 1 0 0.1 -16 Z" fill={G.blue} stroke={INK} strokeWidth={4} fillRule="evenodd" />}
    {i === 'fire' && <path d="M0 26 C -22 26 -24 4 -14 -8 C -12 2 -6 4 -6 4 C -8 -12 0 -22 6 -28 C 6 -16 22 -8 20 8 C 20 20 12 26 0 26 Z" fill={G.orange} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
    {i === 'star' && <path d="M0 -26 L8 -8 L26 -8 L12 4 L17 24 L0 13 L-17 24 L-12 4 L-26 -8 L-8 -8 Z" fill="#FFC531" stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
  </svg>
);
const Chip: React.FC<{t: number; at: number; x: number; y: number; r: number; icon: Icon; text: string; bg?: string}> = ({t, at, x, y, r, icon, text, bg = '#FFFFFF'}) => {
  if (q12(t) < at) return null;
  const pop = q12(t) < at + 1 / 12 ? 1.2 : 1;
  return (
    <div dir="rtl" style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 28px 18px 24px', background: bg, border: `6px solid ${INK}`, borderRadius: 60, boxShadow: `8px 10px 0 ${INK}`, fontFamily: AR, fontSize: 52, color: INK, WebkitTextStroke: `1.2px ${INK}`, transform: `rotate(${r}deg) scale(${pop})`}}>
      <IconSvg i={icon} />
      {text}
    </div>
  );
};
const AppScene: React.FC<{t: number}> = ({t}) => {
  const shot = t >= S.app + 3.0;
  const scroll = p(t, S.app + 3.0, 1.8, inOut);
  return (
    <>
      <Phone t={t} at={S.app}>
        {!shot && (
          <Sequence from={sec(S.app)} durationInFrames={sec(3.1)} layout="none">
            <OffthreadVideo src={staticFile('media/app.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0%'}} />
          </Sequence>
        )}
        {shot && <Img src={staticFile('photos/popular.jpg')} style={{width: '100%', transform: `translateY(${-scroll * 120}px)`}} />}
      </Phone>
      <Chip t={t} at={film(21.521)} x={40} y={860} r={-5} icon="pin" text="قريب منك" />
      <Chip t={t} at={film(22.241)} x={640} y={1140} r={5} icon="fire" text="الأشهر" bg={G.lime} />
      <Chip t={t} at={film(22.881)} x={50} y={1440} r={-3} icon="star" text="٤٫٦ تقييمات" />
    </>
  );
};

/* ───────── the vote: «Where are we going?» — friends vote, a winner in seconds ───────── */
const OPTS = [
  {name: 'Thai Soi', sub: 'Thai', rate: '4.6', img: 'thai'},
  {name: 'Feresca', sub: 'Italian', rate: '4.5', img: 'feresca'},
  {name: 'Mama Noura', sub: 'Shawarma', rate: '4.2', img: 'mama'},
];
const VOTES: {t: number; o: number; c: string; l: string}[] = [
  {t: 30.9, o: 0, c: G.orange, l: 'ف'},
  {t: 31.1, o: 1, c: G.blue, l: 'ن'},
  {t: 31.3, o: 0, c: '#6DAF3A', l: 'س'},
  {t: 31.5, o: 2, c: G.navy, l: 'ع'},
  {t: 31.75, o: 0, c: '#E24A2C', l: 'م'},
  {t: 32.0, o: 0, c: G.blue, l: 'ر'},
];
const WIN_AT = 32.6;
const VoteScene: React.FC<{t: number}> = ({t}) => {
  const tq = q12(t);
  const win = tq >= WIN_AT;
  return (
    <Phone t={t} at={S.vote}>
      <div style={{position: 'absolute', inset: 0, background: '#F6F6FA', padding: '76px 22px 0', fontFamily: UI}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, background: G.navy, borderRadius: 26, padding: '18px 16px'}}>
          <div style={{background: G.lime, borderRadius: 16, padding: '14px 12px', fontWeight: 700, fontSize: 22, color: INK}}>Decide</div>
          <div style={{color: '#fff'}}>
            <div style={{fontWeight: 700, fontSize: 26}}>Where are we going?</div>
            <div style={{fontWeight: 500, fontSize: 17, opacity: 0.85}}>Let your friends decide.</div>
          </div>
        </div>
        {OPTS.map((o, i) => {
          const n = VOTES.filter((v) => v.o === i && tq >= v.t).length;
          const isWin = win && i === 0;
          const bar = interpolate(n, [0, 4], [0, 1]);
          const appear = p(tq, S.vote + 0.25 + i * 0.12, 0.3, back);
          return (
            <div key={i} style={{position: 'relative', marginTop: 22, background: isWin ? G.lime : '#FFFFFF', border: `4px solid ${INK}`, borderRadius: 26, padding: 14, display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${(1 - appear) * 500}px) scale(${isWin && tq < WIN_AT + 1 / 12 ? 1.06 : 1})`}}>
              <Img src={staticFile(`photos/${o.img}.jpg`)} style={{width: 118, height: 118, borderRadius: 18, objectFit: 'cover'}} />
              <div style={{flex: 1}}>
                <div style={{fontWeight: 700, fontSize: 28, color: INK}}>{o.name}</div>
                <div style={{fontWeight: 500, fontSize: 19, color: '#5A5D7A'}}>
                  {o.sub} · ★ {o.rate}
                </div>
                <div style={{marginTop: 10, height: 14, borderRadius: 7, background: '#E3E4EE', overflow: 'hidden'}}>
                  <div style={{width: `${bar * 100}%`, height: '100%', background: isWin ? INK : G.blue, borderRadius: 7}} />
                </div>
                <div style={{display: 'flex', marginTop: 8, height: 34}}>
                  {VOTES.filter((v) => v.o === i && tq >= v.t).map((v, k) => (
                    <div key={k} style={{width: 34, height: 34, marginRight: -8, borderRadius: 17, background: v.c, border: '3px solid #fff', color: '#fff', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${tq < v.t + 1 / 12 ? 1.35 : 1})`}}>
                      {v.l}
                    </div>
                  ))}
                </div>
              </div>
              {isWin && (
                <div style={{position: 'absolute', right: -14, top: -18, width: 64, height: 64, borderRadius: 32, background: G.orange, border: `4px solid ${INK}`, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(-8deg) scale(${tq < WIN_AT + 1 / 12 ? 1.4 : 1})`}}>
                  ✓
                </div>
              )}
            </div>
          );
        })}
        {win && (
          <div style={{marginTop: 26, textAlign: 'center', background: INK, color: '#fff', borderRadius: 40, padding: '16px 0', fontWeight: 700, fontSize: 26}}>
            Let&apos;s go → Thai Soi
          </div>
        )}
      </div>
    </Phone>
  );
};

/* ───────── end: the logo alone + «قووه بدال حيرة وين نروح» ───────── */
const EndScene: React.FC<{t: number}> = ({t}) => {
  const k = p(t, film(30.401), 0.5, ease);
  const words = 'قووه بدال حيرة وين نروح'.split(' ');
  return (
    <>
      <Logo t={t} at={S.end + 0.1} w={760} y={700} />
      <div dir="rtl" style={{position: 'absolute', left: 40, right: 40, top: 1050, display: 'flex', justifyContent: 'center', columnGap: 24, fontFamily: AR, fontSize: 96, color: '#FFFFFF', WebkitTextStroke: '2.2px currentColor'}}>
        {words.map((w, i) => {
          const kk = t >= row(29.0, 31.0)[i][1] - 0.04 ? 1 : 0;
          return (
            <span key={i} style={{display: 'inline-block', opacity: kk, transform: `translateY(${(1 - kk) * 30}px)`, color: i === 0 ? G.lime : undefined}}>
              {w}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 340, right: 340, top: 1200, height: 8, borderRadius: 4, background: G.lime, transform: `scaleX(${k})`}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Sparkle t={t} at={S.end + 0.6} x={180} y={660} r={40} />
        <Sparkle t={t} at={S.end + 0.7} x={910} y={1000} r={28} c={G.orange} />
        <Sparkle t={t} at={S.end + 0.8} x={860} y={600} r={22} c="#FFFFFF" />
      </svg>
    </>
  );
};

/* ───────── sound ───────── */
const rowStarts = CAPS.flatMap((c) => c.rows.map((r) => r.ws[0]?.[1] ?? -1)).filter((x) => x > 0.6);
const SFX: [number, string, number][] = [
  ...HITS.flatMap((h): [number, string, number][] => [
    [h - 0.26, 'whoosh', 0.55],
    [h, 'thunk', 0.85],
  ]),
  ...[S.shaw, S.burg, S.taco, S.place].flatMap((a): [number, string, number][] => [
    [a + 0.05, 'tick', 0.45],
    [a + 0.2, 'tick', 0.35],
  ]),
  ...(() => {
    const out: [number, string, number][] = [];
    let x = S.time + 0.5,
      d = 0.22;
    while (x < S.belly - 0.3) {
      out.push([x, 'tick', 0.4]);
      x += d;
      d = Math.max(0.07, d * 0.9);
    }
    return out;
  })(),
  [20.35, 'growl', 1.0],
  [22.95, 'growl', 0.7],
  [S.brand + 0.15, 'swoosh', 0.6],
  [S.brand + 0.2, 'pop', 0.5],
  [film(21.521), 'pop', 0.45],
  [film(22.241), 'pop', 0.45],
  [film(22.881), 'pop', 0.45],
  ...VOTES.map((v): [number, string, number] => [v.t, 'pop', 0.35]),
  [WIN_AT, 'pop', 0.6],
  [S.end + 0.05, 'swoosh', 0.6],
  [S.end + 0.1, 'pop', 0.5],
  ...rowStarts.map((x): [number, string, number] => [x, 'click', 0.2]),
];
/** music ducks under the voice */
const musicVol = (t: number) => {
  let duck = 0;
  for (const [a, b, at] of SEGS) {
    const s0 = at, s1 = at + (b - a);
    const d = t < s0 ? s0 - t : t > s1 ? t - s1 : 0;
    duck = Math.max(duck, Math.max(0, 1 - d / 0.3));
  }
  return 0.7 - 0.42 * duck;
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dark = isDark(t);
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <Paper color={paperAt(t)} />
      {t >= S.kid && t < S.group && (
        <Card t={t} at={S.kid} y={760} h={820}>
          <Clip src="kid" at={S.kid} len={S.group - S.kid} pos="50% 40%" />
        </Card>
      )}
      {t >= S.group && t < S.shaw && <GroupScene t={t} />}
      {t >= S.shaw && t < S.place && <FoodScene t={t} />}
      {t >= S.place && t < S.time && <PlaceScene t={t} />}
      <ClockLayer t={t} />
      {t >= S.belly && t < S.enough && (
        <Card t={t} at={S.belly} y={700} h={1120}>
          <Clip src="stomach" at={S.belly} len={S.enough - S.belly} pos="50% 30%" />
        </Card>
      )}
      {t >= S.brand && t < S.app && <BrandScene t={t} />}
      {t >= S.app && t < S.vote && <AppScene t={t} />}
      {t >= S.vote && t < S.deal && <VoteScene t={t} />}
      {t >= S.deal && t < S.end && (
        <Card t={t} at={S.deal} y={780} h={760}>
          <Clip src="deal" at={S.deal} len={S.end - S.deal} pos="50% 50%" />
        </Card>
      )}
      {t >= S.end && <EndScene t={t} />}
      {t < S.end && <Chrome light={dark} />}
      <Captions t={t} />

      <Audio src={staticFile('sfx/music.wav')} volume={(f) => musicVol(f / FPS)} />
      {SEGS.map(([a, b, at], i) => (
        <Sequence key={'vo' + i} from={sec(at)} durationInFrames={sec(b - a) + 1} layout="none">
          <Audio src={staticFile('sfx/vo.wav')} startFrom={sec(a)} endAt={sec(b)} volume={1} />
        </Sequence>
      ))}
      {SFX.map(([at, s, v], i) => (
        <Sequence key={i} from={Math.max(0, sec(at))} layout="none">
          <Audio src={staticFile(`sfx/${s}.wav`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Burger, Clock, FILL, G, INK, Ink, Person, Shawarma, Sparkle, Store, Tacos} from './Drawings';

/* ───────── Gooh, built exactly on the Mouge (Siyaq) template: paper, card, ink scenes, small + big caption rows ───────── */
const AR = 'Panorama Naskh';
const EN = 'Amiri';
loadFont({family: AR, url: staticFile('fonts/PanoramaNaskh-Regular.otf')});
loadFont({family: EN, url: staticFile('fonts/Amiri-Regular.ttf'), weight: '400'});
loadFont({family: EN, url: staticFile('fonts/Amiri-Bold.ttf'), weight: '700'});
const SANS = 'Alexandria';
loadFont({family: SANS, url: staticFile('fonts/Alexandria-Bold.ttf'), weight: '700'});
loadFont({family: SANS, url: staticFile('fonts/Alexandria-Medium.ttf'), weight: '500'});

export const W = 1080;
export const H = 1920;
export const FPS = 30;

/** brand → the Mouge roles (red = accent, beige = light, black = text, brown = second colour) */
const C = {red: G.orange, beige: '#FFFFFF', paper: '#E3DDCD', black: G.navy, brown: G.blue};
const cfg = {
  paperGrain: 0.55, meshOpacity: 1, meshSize: 7,
  smallSize: 74, bigSize: 108, boldness: 0.024, captionTop: 214, captionRight: 52,
  wordDuration: 0.42, wordRise: 34, wordBlur: 8, bandColor: G.orange, bandOpacity: 0.22,
  seriesName: 'حيرة كل ليلة', stopMotionFps: 12, clickVolume: 0.09,
};
const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/** story clock: the voice plays at 90% (slower, same pitch); every time below is written on the original clock */
const F = 1 / 0.9;
/** story seconds → frames on the real (slowed) timeline */
const sec = (s: number) => Math.round(s * F * FPS);
/** source seconds (inside a clip) → frames, unscaled */
const secR = (s: number) => Math.round(s * FPS);
const useT = () => useCurrentFrame() / useVideoConfig().fps / F;
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const q12 = (t: number) => Math.floor(t * cfg.stopMotionFps) / cfg.stopMotionFps;

/* ───────── timeline (seconds in vo.wav — every word measured) ───────── */
const OPEN_END = 0.8; // quick reaction shot under «العشا الطويل..»
const BRAND_AT = 13.6; // «بس خلاص» — torn orange sheet; the mark stamps on «قووه»
const BRAND_END = 15.35;
const END_AT = 23.55; // «قووه بدال حيرة وين نروح» over the end card
const FINAL_AT = 26.6;
export const DURATION = Math.round(29.6 * F * 10) / 10;

/* ───────── captions: each group = small row(s) + big row(s); words land on the voice ───────── */
type Word = {w: string; t: number};
type GroupDef = {small: [string, number][][]; big: [string, number][][]; hl: string[]; instant?: boolean; band?: boolean; softExit?: boolean};
const GROUPS: GroupDef[] = [
  // «العشا الطويل..» — its own quick shot (the reaction), then cut
  {small: [], big: [[['العَشَا', 0.17], ['الطويل..', 0.46]]], hl: ['العَشَا'], band: true},
  {small: [[['لما', 1.0], ['القروب', 1.24]]], big: [[['يقرر', 1.6], ['وش', 2.04], ['يتعشى؟', 2.16]]], hl: ['القروب'], softExit: true},
  {small: [[['شاورما؟', 3.0]]], big: [[['أكلناه', 3.8], ['أمس', 4.28]]], hl: ['شاورما'], instant: true},
  {small: [[['برقر؟', 4.92]]], big: [[['دسم', 5.64]]], hl: ['برقر'], instant: true},
  {small: [[['مكسيكي؟', 6.36]]], big: [[['بعيد', 7.16]]], hl: ['مكسيكي'], instant: true},
  {small: [[['المكان', 8.04], ['الجديد؟', 8.4]]], big: [[['أكيد', 9.16], ['زحمة', 9.56]]], hl: ['زحمة']},
  {small: [[['والوقت', 10.28], ['قاعد', 10.76], ['يمر..', 11.08]]], big: [[['وللحين', 11.64], ['ما', 12.24], ['حددتوا', 12.36], ['المطعم', 12.84]]], hl: ['يمر'], softExit: true},
  {small: [[['بس', 13.64], ['خلاص!', 13.96]]], big: [[['افتح', 14.44], ['قووه', 14.76]]], hl: ['قووه'], instant: true},
  {small: [[['يطلع', 15.4], ['لك', 15.8], ['وش', 15.96], ['حولك،', 16.12]]], big: [[['وش', 16.76], ['الأشهر،', 16.92]], [['وتقييمات', 17.6], ['الناس', 18.12]]], hl: ['حولك', 'الأشهر', 'الناس']},
  {small: [[['تسوي', 19.04], ['تصويت', 19.32], ['بالتطبيق', 19.72]]], big: [[['وتخلصون', 20.28], ['الموضوع', 20.76]]], hl: ['تصويت'], instant: true},
  {small: [[['وتطلعون', 21.6], ['قبل', 22.2]]], big: [[['لا', 22.48], ['يطلع', 22.6], ['الصبح', 22.88]]], hl: ['الصبح']},
  {small: [], big: [[['بدال', 23.98], ['حيرة', 24.34]], [['وين', 24.92], ['نروح', 25.12]]], hl: [], instant: true},
];
const toWords = (r: [string, number][]): Word[] => r.map(([w, t]) => ({w, t}));
const LIGHT = (g: number) => g === 7 || g === 11;
const gStart = (g: number) => (g === 0 ? 0 : (GROUPS[g].small[0] ?? GROUPS[g].big[0])[0][1] - 0.2);
const gEnd = (g: number) => (g < GROUPS.length - 1 ? gStart(g + 1) : FINAL_AT);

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

/* ───────── frame chrome: wordmark top-right, series name top-left ───────── */
const Chrome: React.FC<{light?: boolean}> = ({light}) => (
  <>
    <Img src={staticFile(`brand/logoword-${light ? 'white' : 'blue'}.png`)} style={{position: 'absolute', left: 52, top: 84, width: 190}} />
    <div dir="rtl" style={{position: 'absolute', right: 64, top: 104, fontFamily: AR, fontSize: 40, color: light ? C.beige : C.black, opacity: 0.85}}>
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
const Card: React.FC<{children: React.ReactNode; h?: number}> = ({children, h = CARD.h}) => (
  <div style={{position: 'absolute', left: CARD.x, top: CARD.y + (CARD.h - h) / 2, width: CARD.w, height: h, borderRadius: 34, overflow: 'hidden', background: C.black, boxShadow: '0 24px 50px rgba(41,46,110,.22)'}}>
    {children}
    <Mesh />
  </div>
);
const Clip: React.FC<{src: string; at: number; len: number; from: number; pos?: string; fit?: 'cover' | 'contain'}> = ({src, at, len, from, pos = 'center', fit = 'cover'}) => (
  <Sequence from={sec(at)} durationInFrames={sec(len) + 1} layout="none">
    <AbsoluteFill style={{filter: 'saturate(.95) contrast(1.04)'}}>
      <OffthreadVideo src={staticFile(`media/${src}.mp4`)} startFrom={secR(from)} muted style={{width: '100%', height: '100%', objectFit: fit, objectPosition: pos}} />
    </AbsoluteFill>
  </Sequence>
);
const Photo: React.FC<{t: number; at: number; len: number; src: string; origin: string; pos?: string}> = ({t, at, len, src, origin, pos = 'top'}) => {
  if (t < at || t >= at + len) return null;
  const k = (t - at) / len;
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <Img src={staticFile(`photos/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${1.04 + k * 0.08})`, transformOrigin: origin}} />
    </AbsoluteFill>
  );
};

/* ───────── caption rows: translucent band sweeps in, words ease in (or land instantly) ───────── */
const norm = (w: string) => w.replace(/[«»،,.؟?:!؛"']/g, '');
type Row = {ws: Word[]; size: number; bold?: boolean; instant?: boolean};
const rowAt = (r: Row) => r.ws[0].t - 0.16;
let measureCtx: CanvasRenderingContext2D | null = null;
const fitSize = (r: Row) => {
  if (typeof document === 'undefined') return r.size;
  measureCtx = measureCtx ?? document.createElement('canvas').getContext('2d');
  if (!measureCtx) return r.size;
  measureCtx.font = `${r.size}px "${AR}"`;
  const gap = r.size * 0.24 * (r.ws.length - 1);
  const w = r.ws.reduce((n, x) => n + measureCtx!.measureText(x.w).width, 0) + gap + r.size * 0.32 + (r.bold ? r.size * cfg.boldness * 2 * r.ws.length : 0);
  const avail = W - cfg.captionRight - 40 - 8;
  return w > avail ? Math.floor(r.size * (avail / w)) : r.size;
};
const BandRow: React.FC<{t: number; r: Row; hl: string[]; color: string; band?: string; accent: string}> = ({t, r, hl, color, band, accent}) => {
  const kb = t >= r.ws[0].t ? 1 : 0; // band lands instantly with the first word
  const size = fitSize(r);
  return (
    <div style={{position: 'relative', maxWidth: '100%', padding: `${size * 0.02}px ${size * 0.16}px ${size * 0.1}px`}}>
      {band && <div style={{position: 'absolute', inset: 0, background: band, borderRadius: 4, transform: `scaleX(${kb})`, transformOrigin: '100% 50%'}} />}
      <div dir="rtl" style={{position: 'relative', display: 'flex', flexWrap: 'wrap', columnGap: size * 0.24, fontFamily: AR, fontSize: size, lineHeight: 1.22, color, whiteSpace: 'nowrap'}}>
        {r.ws.map((x, i) => {
          const k = t >= x.t ? 1 : 0; // words land instantly: no blur, no rise
          return (
            <span
              key={i}
              style={{
                opacity: k,
                filter: k < 1 && cfg.wordBlur > 0 ? `blur(${(1 - k) * cfg.wordBlur}px)` : undefined,
                transform: `translateY(${(1 - k) * cfg.wordRise}px)`,
                display: 'inline-block',
                WebkitTextStroke: r.bold && cfg.boldness > 0 ? `${size * cfg.boldness}px currentColor` : undefined,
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
  const instant = !!d.instant;
  return [...d.small.map((r) => ({ws: toWords(r), size: cfg.smallSize, instant})), ...d.big.map((r) => ({ws: toWords(r), size: cfg.bigSize, bold: true, instant}))];
};
const rowTimes = () => GROUPS.flatMap((_, g) => groupRows(g).map(rowAt));
/** captions read absolute film time (`abs`) so they work inside any Sequence */
const Captions: React.FC<{abs?: number; minG?: number}> = ({abs = 0, minG = 0}) => {
  const t = useT() + abs;
  const g = GROUPS.findIndex((_, i) => t >= gStart(i) && t < gEnd(i));
  if (g < minG) return null;
  const d = GROUPS[g];
  const light = LIGHT(g);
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
const SHOTS: [number, number, string, number, string?][] = [
  [12.2, 1.4, 'kid', 0.2], // وللحين ما حددتوا المطعم — the kid's face (muted)
  [15.35, 1.25, 'app', 0.4, '50% -330px'], // يطلع لك وش حولك — the app, slid up past the status bar + username
  [16.6, 2.4, 'popular', 0, 'top'], // from «وش الأشهر» through «وتقييمات الناس» — app screen recording (top-rated → trending)
  [20.25, 1.3, 'deal', 0.6], // وتخلصون الموضوع — the handshake (full frame, no zoom)
  [2.95, 1.9, 'food-shawarma', 0], // شاورما؟ أكلناه أمس — food video
  [4.85, 1.45, 'food-burger', 2.0], // برقر؟ دسم — the cheese dunk
  [6.3, 1.68, 'food-tacos', 1.8], // مكسيكي؟ بعيد — tacos lifted
];
const DEAL: [number, number] = [20.25, 21.55];
const DEAL_H = Math.round((CARD.w * 360) / 640);
const PHOTOS: [number, number, string, string][] = [];
/** an ink X slapped over the food photo on the «no» word */
const FOOD_X: [number, number][] = [
  [3.8, 4.85],
  [5.64, 6.3],
  [7.16, 7.98],
];
const inDraw = (t: number) => (t >= OPEN_END && t < 2.95) || (t >= 7.98 && t < 12.2) || (t >= 19.0 && t < 20.25) || (t >= 21.55 && t < END_AT);
const inBrand = (t: number) => t >= BRAND_AT && t < BRAND_END;

/** opening: the reaction plays inside the card from the first frame */
const Opening: React.FC<{t: number}> = ({t}) => {
  // plain start: the reaction already sits in the card — no zoom, no pull-back
  const k = 1;
  const z = 1.04;
  const L = interpolate(k, [0, 1], [0, CARD.x]);
  const T = interpolate(k, [0, 1], [0, CARD.y]);
  const Wd = interpolate(k, [0, 1], [W, CARD.w]);
  const Ht = interpolate(k, [0, 1], [H, CARD.h]);
  const ring = 1;
  return (
    <div style={{position: 'absolute', left: L, top: T, width: Wd, height: Ht, borderRadius: 34 * k, overflow: 'hidden', background: C.black, boxShadow: `0 24px 50px rgba(41,46,110,${0.22 * k})`}}>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 40%'}}>
        <OffthreadVideo src={staticFile('media/stomach.mp4')} startFrom={secR(0.2)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%'}} />
      </AbsoluteFill>
      {ring < 1 && (
        <div style={{position: 'absolute', left: '50%', top: '50%', width: 300 + ring * 700, height: 300 + ring * 700, marginLeft: -(150 + ring * 350), marginTop: -(150 + ring * 350), borderRadius: '50%', border: `6px solid ${C.beige}`, opacity: 1 - ring}} />
      )}
      <Mesh />
    </div>
  );
};

const Story: React.FC = () => {
  const t = useT();
  const draw = inDraw(t);
  const brand = inBrand(t);
  const open = t < OPEN_END;
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      {open && <Opening t={t} />}
      {!open && !draw && !brand && (
        <Card h={t >= DEAL[0] && t < DEAL[1] ? DEAL_H : CARD.h}>
          {SHOTS.map(([a, l, s2, f, pos], i) => (
            <Clip key={i} src={s2} at={a} len={l} from={f} pos={pos} fit={s2 === 'deal' ? 'contain' : 'cover'} />
          ))}
          {PHOTOS.map(([a, l, src, o], i) => (
            <Photo key={'p' + i} t={t} at={a} len={l} src={src} origin={o} pos="center" />
          ))}
          {FOOD_X.map(([a, b], i) =>
            t >= a && t < b ? (
              <svg key={'x' + i} width={CARD.w} height={CARD.h} style={{position: 'absolute', inset: 0}}>
                <Cross t={t} at={a} x={CARD.w / 2} y={CARD.h / 2} s={3.4} color={C.red} />
              </svg>
            ) : null,
          )}
        </Card>
      )}
      {draw && <DrawScenes t={t} />}
      {brand && <BrandScene t={t} />}
      {!brand && <Captions />}
    </AbsoluteFill>
  );
};

/* ───────── «بس خلاص! افتح قووه»: torn orange sheet, drawn waves, the mark stamps on the name ───────── */
const TORN = (() => {
  let d = `M0 ${H + 40} L0 70`;
  for (let x = 0; x <= W; x += 36) d += ` L${x} ${70 + (random('torn' + x) - 0.5) * 46}`;
  return d + ` L${W} ${H + 40} Z`;
})();
const MARK_R = 493 / 552;
const Seal: React.FC<{t: number; at: number; size: number}> = ({t, at, size}) => {
  const k = p(t, at, 0.7, Easing.bezier(0.34, 1.4, 0.64, 1));
  return (
    <Img
      src={staticFile('brand/mark-white.png')}
      style={{width: size, height: size * MARK_R, opacity: Math.min(1, k * 2), transform: `scale(${1.6 - 0.6 * k}) rotate(${(1 - k) * -120 + (t - at) * 6}deg)`}}
    />
  );
};
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
const PH = {x: 250, y: 660, w: 580, h: 1160};
const ICON_Y = 1170;
const APPS: [number, number][] = [0, 1, 2, 3].flatMap((c) => [0, 1].map((r) => [PH.x + 52 + c * 124, PH.y + 120 + r * 124] as [number, number])).concat([0, 1, 2, 3].map((c) => [PH.x + 52 + c * 124, PH.y + PH.h - 160] as [number, number]));
const BrandScene: React.FC<{t: number}> = ({t}) => {
  const A = BRAND_AT;
  const S = 14.76; // «قووه»
  const tq = q12(t);
  const rise = p(tq, A, 0.45, Easing.bezier(0.2, 1.2, 0.4, 1));
  const stamp = p(t, S - 0.08, 0.32, Easing.bezier(0.34, 1.7, 0.64, 1));
  const hit = t >= S - 0.08 && t < S + 0.09 ? 1 : 0;
  const push = 1 + Math.max(0, t - A) * 0.025;
  const word = p(t, S + 0.15, 0.45, ease);
  const tap = t >= S + 0.4 && t < S + 0.55 ? 1 : 0;
  const ring = p(t, S + 0.4, 0.45, ease);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${push}) translateY(${hit * 6}px)`}}>
        <svg width={W} height={H + 80} style={{position: 'absolute', left: 0, top: (1 - rise) * (H + 140) - 40, transform: `rotate(${(1 - rise) * -4}deg)`, filter: 'drop-shadow(0 -14px 24px rgba(41,46,110,.3))'}}>
          <path d={TORN} fill={G.blue} />
          <path d={TORN} fill="none" stroke={C.beige} strokeOpacity={0.35} strokeWidth={3} />
        </svg>
        {/* a phone drawn in ink: the Gooh app icon stamps onto its home screen and gets tapped */}
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: rise}}>
          <Ink t={t} at={A + 0.1} dur={0.5} w={9} color={C.beige} d={rr(PH.x, PH.y, PH.w, PH.h, 70)} />
          <Ink t={t} at={A + 0.4} dur={0.2} w={9} color={C.beige} d={`M${540 - 60} ${PH.y + 44} L${540 + 60} ${PH.y + 44}`} />
          {APPS.map(([x, y], i) => (
            <rect key={i} x={x} y={y} width={92} height={92} rx={24} fill={C.beige} opacity={tq >= A + 0.35 + i * 0.03 ? 0.16 : 0} />
          ))}
          {Array.from({length: 12}, (_, i) => {
            const an = (i / 12) * Math.PI * 2;
            const r1 = 190, r2 = 240 + (i % 2) * 30;
            return <Ink key={i} t={t} at={S - 0.04} dur={0.25} w={7} color={C.beige} d={`M${540 + Math.cos(an) * r1} ${ICON_Y + Math.sin(an) * r1} L${540 + Math.cos(an) * r2} ${ICON_Y + Math.sin(an) * r2}`} />;
          })}
        </svg>
        {t >= S - 0.08 && (
          <div style={{position: 'absolute', left: 540 - 125, top: ICON_Y - 125, width: 250, height: 250, borderRadius: 62, background: C.beige, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${(2.2 - 1.2 * stamp) * (1 - tap * 0.1)}) rotate(${(1 - stamp) * -30}deg)`, opacity: Math.min(1, stamp * 3), boxShadow: `0 ${18 * stamp}px 30px rgba(20,24,80,.35)`}}>
            <Img src={staticFile('brand/mark-blue.png')} style={{width: 190, height: 190 * MARK_R}} />
          </div>
        )}
        {t >= S - 0.08 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: ICON_Y + 150, display: 'flex', justifyContent: 'center', opacity: word}}>
            <Img src={staticFile('brand/logoword-white.png')} style={{width: 240}} />
          </div>
        )}
        {t >= S + 0.4 && (
          <div style={{position: 'absolute', left: 540 + 40 - 60 - ring * 70, top: ICON_Y + 40 - 60 - ring * 70, width: 120 + ring * 140, height: 120 + ring * 140, borderRadius: '50%', border: `6px solid ${C.beige}`, background: hexA(C.beige, 0.25 * (1 - ring)), opacity: 1 - ring}} />
        )}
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
const Cross: React.FC<{t: number; at: number; x: number; y: number; s?: number; color?: string}> = ({t, at, x, y, s = 1, color = C.red}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ink t={t} at={at} d="M-60 -60 L60 60" w={16} color={color} dur={0.2} />
    <Ink t={t} at={at + 0.12} d="M60 -60 L-60 60" w={16} color={color} dur={0.2} />
  </g>
);
const Label: React.FC<{t: number; at: number; x: number; y: number; text: string; color?: string; size?: number}> = ({t, at, x, y, text, color = INK, size = 78}) =>
  q12(t) >= at ? (
    <text x={x} y={y} fontFamily={AR} fontSize={size} fill={color} textAnchor="middle" style={{WebkitTextStroke: `1.6px ${color}`}}>
      {text}
    </text>
  ) : null;
/** the «؟» speech bubble over a head */
const QMark: React.FC<{t: number; at: number; x: number; y: number; r?: number}> = ({t, at, x, y, r = 0}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const jit = (random('q' + x + Math.floor(tq * 12)) - 0.5) * 4;
  const s = tq < at + 1 / 12 ? 1.15 : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r + jit}) scale(${s})`}>
      <path d="M-46 -40 Q-46 -66 -20 -66 L20 -66 Q46 -66 46 -40 L46 6 Q46 32 20 32 L4 32 L-14 56 L-12 32 L-20 32 Q-46 32 -46 6 Z" fill={C.beige} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <text x={0} y={18} fontFamily={AR} fontSize={78} fill={C.red} textAnchor="middle">؟</text>
    </g>
  );
};
/** a stamped word (Mouge «ثابت» stamp) */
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
const AR_DIGITS = (s: string) => s.replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

const DrawScenes: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <g transform="translate(540 1260) scale(1.2) translate(-540 -1260)">
      {t < 2.95 && (
        // لما القروب يقرر وش يتعشى — four friends round a table, a «؟» pops over each
        <g>
          <Disc t={t} at={OPEN_END} color={C.brown} />
          <g transform="translate(540 1420)">
            <Ink t={t} at={OPEN_END + 0.1} d="M-300 0 Q0 -60 300 0 Q0 60 -300 0 Z" fill={FILL} w={9} />
            <Ink t={t} at={OPEN_END + 0.15} d="M-200 30 L-210 170 M200 30 L210 170" w={10} />
          </g>
          <g transform="translate(330 1250)"><Person t={t} at={OPEN_END + 0.2} kind="ghutra" seed="p1" look={1} /></g>
          <g transform="translate(470 1190)"><Person t={t} at={OPEN_END + 0.28} kind="cap" seed="p2" /></g>
          <g transform="translate(610 1190)"><Person t={t} at={OPEN_END + 0.36} kind="shemagh" seed="p3" /></g>
          <g transform="translate(750 1250)"><Person t={t} at={OPEN_END + 0.44} kind="hair" seed="p4" look={-1} /></g>
          <QMark t={t} at={1.24} x={330} y={1060} r={-10} />
          <QMark t={t} at={1.6} x={750} y={1060} r={10} />
          <QMark t={t} at={2.04} x={470} y={1000} r={-4} />
          <QMark t={t} at={2.16} x={610} y={1000} r={6} />
        </g>
      )}
      {t >= 2.95 && t < 4.85 && (
        // شاورما؟ أكلناه أمس
        <g>
          <Disc t={t} at={2.95} color={C.red} />
          <g transform="translate(540 1240) scale(1.25)">
            <Shawarma t={t} at={3.0} />
          </g>
          <Cross t={t} at={3.8} x={540} y={1250} s={2.6} color={G.navy} />
        </g>
      )}
      {t >= 4.85 && t < 6.3 && (
        // برقر؟ دسم — the burger drips grease, crossed out
        (() => {
          const tq = q12(t);
          return (
            <g>
              <Disc t={t} at={4.85} color={C.brown} />
              <g transform="translate(540 1270) scale(1.2)">
                <Burger t={t} at={4.92} />
              </g>
              {[{x: 430, a: 5.64}, {x: 560, a: 5.75}, {x: 660, a: 5.86}].map((d, i) => {
                if (tq < d.a) return null;
                const y = 1420 + (tq - d.a) * 260;
                return <path key={i} d={`M${d.x} ${y - 40} Q${d.x + 24} ${y} ${d.x} ${y + 12} Q${d.x - 24} ${y} ${d.x} ${y - 40} Z`} fill="#FFC531" stroke={INK} strokeWidth={5} />;
              })}
              <Cross t={t} at={5.64} x={540} y={1260} s={2.6} />
            </g>
          );
        })()
      )}
      {t >= 6.3 && t < 7.98 && (
        // مكسيكي؟ بعيد — the tacos run off down a long road
        (() => {
          const tq = q12(t);
          const far = p(tq, 7.16, 0.5, ease);
          return (
            <g>
              <Disc t={t} at={6.3} color={C.red} />
              <Ink t={t} at={7.1} dur={0.4} w={10} color={C.beige} d="M300 1620 Q420 1420 540 1300 Q640 1200 800 1060" />
              <g transform={`translate(${540 + far * 230} ${1250 - far * 170}) scale(${1.1 - far * 0.6})`}>
                <Tacos t={t} at={6.36} />
              </g>
              {tq >= 7.2 && (
                <g transform="translate(300 1560)">
                  <path d="M0 -70 Q-44 -70 -44 -28 Q-44 4 0 60 Q44 4 44 -28 Q44 -70 0 -70 Z" fill={G.navy} stroke={INK} strokeWidth={6} />
                  <circle cx={0} cy={-28} r={16} fill={C.beige} />
                </g>
              )}
              <Label t={t} at={7.35} x={760} y={1560} text="٣٠ كم" color={C.beige} size={72} />
            </g>
          );
        })()
      )}
      {t >= 7.98 && t < 10.22 && (
        // المكان الجديد؟ أكيد زحمة — the new place, a crowd piles up, stamped «زحمة»
        (() => {
          const tq = q12(t);
          const heads = [{x: 160, k: 'cap'}, {x: 290, k: 'ghutra'}, {x: 420, k: 'hair'}, {x: 550, k: 'shemagh'}, {x: 680, k: 'abaya'}, {x: 810, k: 'ghutra'}, {x: 940, k: 'cap'}] as const;
          return (
            <g>
              <g transform="translate(540 1500) scale(0.95)">
                <Store t={t} at={8.0} />
              </g>
              {tq >= 8.4 && (
                <g transform="translate(830 960) rotate(12)">
                  <rect x={-110} y={-44} width={220} height={88} rx={10} fill={G.lime} stroke={INK} strokeWidth={6} />
                  <text x={0} y={22} fontFamily={AR} fontSize={64} fill={INK} textAnchor="middle">جديد</text>
                </g>
              )}
              {heads.map((h, i) => (
                <g key={i} transform={`translate(${h.x} ${1640 + (i % 2) * 30})`}>
                  <Person t={t} at={9.0 + i * 0.07} kind={h.k} seed={'c' + i} s={0.9} look={i % 2 ? -1 : 1} mouth={i % 3 ? 'flat' : 'o'} />
                </g>
              ))}
              <Stamp t={t} at={9.56} x={560} y={1180} text="زحمة" />
            </g>
          );
        })()
      )}
      {t >= 10.22 && t < 12.2 && (
        // والوقت قاعد يمر — the clock races, the time card flips
        (() => {
          const tq = q12(t);
          const run = p(tq, 10.5, 1.6, (x) => x);
          const mins = 21 * 60 + run * 5 * 60; // 9:00 pm → 2:00 am
          const h = Math.floor(mins / 60) % 12 || 12;
          const m = Math.floor((mins % 60) / 15) * 15;
          const label = AR_DIGITS(`${h}:${String(m).padStart(2, '0')}`) + (mins >= 24 * 60 ? ' ص' : ' م');
          return (
            <g>
              <Disc t={t} at={10.22} color={C.brown} />
              <g transform="translate(540 1200) scale(1.55)">
                <Clock t={t} at={10.3} mins={mins} ring={tq > 11.6 ? 1 : 0} />
              </g>
              {tq >= 10.5 && (
                <g transform="translate(540 1690) rotate(-4)">
                  <rect x={-200} y={-80} width={400} height={130} rx={16} fill={C.beige} stroke={INK} strokeWidth={7} />
                  <text x={0} y={30} fontFamily={AR} fontSize={96} fill={C.red} textAnchor="middle">{label}</text>
                </g>
              )}
            </g>
          );
        })()
      )}
      {t >= 19.0 && t < 20.25 && (
        // تسوي تصويت بالتطبيق — a poll: votes fill, the winner gets the tick
        (() => {
          const tq = q12(t);
          const opts = [{n: 'تاي سوي', v: 3, c: C.red}, {n: 'فريسكا', v: 1, c: G.blue}, {n: 'ماما نورة', v: 1, c: G.blue}];
          return (
            <g>
              <Disc t={t} at={19.0} color={C.red} />
              <g transform="translate(540 1250)">
                <Ink t={t} at={19.05} d="M-330 -300 L330 -300 L330 300 L-330 300 Z" fill={FILL} w={10} />
                {tq >= 19.15 && <text x={0} y={-200} fontFamily={AR} fontSize={70} fill={INK} textAnchor="middle">وين نروح؟</text>}
                {opts.map((o, i) => {
                  const y = -110 + i * 140;
                  const k = p(tq, 19.35 + i * 0.1, 0.45, ease);
                  return tq >= 19.25 + i * 0.08 ? (
                    <g key={i}>
                      <rect x={-280} y={y} width={560} height={100} rx={18} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
                      <rect x={274 - (548 * o.v * k) / 3} y={y + 6} width={(548 * o.v * k) / 3} height={88} rx={14} fill={o.c} opacity={0.85} />
                      <text x={250} y={y + 68} fontFamily={AR} fontSize={58} fill={INK} textAnchor="end">{o.n}</text>
                      {Array.from({length: o.v}, (_, j) => (k > (j + 1) / (o.v + 1) ? <circle key={j} cx={-230 + j * 46} cy={y + 50} r={18} fill={G.lime} stroke={INK} strokeWidth={5} /> : null))}
                    </g>
                  ) : null;
                })}
                <Ink t={t} at={19.85} dur={0.25} w={18} color={G.navy} d="M200 -190 L250 -140 L340 -250" />
              </g>
            </g>
          );
        })()
      )}
      {t >= 21.55 && t < END_AT && (
        // وتطلعون قبل لا يطلع الصبح — night; the friends head out while the sun peeks up
        (() => {
          const tq = q12(t);
          const sun = p(tq, 22.6, 0.7, Easing.bezier(0.3, 1.2, 0.5, 1));
          return (
            <g>
              <Disc t={t} at={21.55} color={G.navy} />
              <clipPath id="disc">
                <circle cx={540} cy={1260} r={420} />
              </clipPath>
              <g clipPath="url(#disc)">
                {[{x: 360, y: 1000}, {x: 700, y: 960}, {x: 600, y: 1120}, {x: 420, y: 1160}].map((s, i) => (
                  <Sparkle key={i} t={t} at={21.7 + i * 0.08} x={s.x} y={s.y} r={18} c={C.beige} />
                ))}
                {tq >= 21.65 && <path d="M760 1010 A70 70 0 1 0 760 1150 A54 54 0 1 1 760 1010 Z" fill={G.lime} stroke={INK} strokeWidth={5} opacity={1 - sun} />}
                <g transform={`translate(540 ${1520 - sun * 230})`}>
                  {sun > 0 && <circle r={130} fill={C.red} stroke={INK} strokeWidth={8} />}
                  {Array.from({length: 10}, (_, i) => {
                    const a = Math.PI + (i / 9) * Math.PI;
                    return <Ink key={i} t={t} at={22.95 + i * 0.03} dur={0.2} w={10} color={G.lime} d={`M${Math.cos(a) * 170} ${Math.sin(a) * 170} L${Math.cos(a) * 230} ${Math.sin(a) * 230}`} />;
                  })}
                </g>
                <rect x={100} y={1520} width={880} height={200} fill={G.blue} />
                <Ink t={t} at={21.6} d="M110 1520 L970 1520" w={9} color={C.beige} />
              </g>
              {[300, 440, 640, 780].map((x, i) => (
                <g key={i} transform={`translate(${x + (tq - 21.6) * 40} 1590)`}>
                  <Person t={t} at={21.7 + i * 0.07} kind={(['ghutra', 'cap', 'shemagh', 'hair'] as const)[i]} seed={'w' + i} s={0.75} mouth="smile" />
                </g>
              ))}
            </g>
          );
        })()
      )}
    </g>
  </svg>
);

/* ───────── end card (the line «قووه بدال حيرة وين نروح» lands here) + final stamp ───────── */
const EndCard: React.FC = () => {
  const t = useT() + END_AT;
  const k = p(t, END_AT + 0.1, 0.6);
  return (
    <AbsoluteFill>
      <Paper color={C.brown} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', opacity: k, transform: `scale(${1.15 - 0.15 * k})`}}>
        <Img src={staticFile('brand/logo-white.png')} style={{width: 760}} />
      </div>
      <Chrome light />
      <div style={{position: 'absolute', inset: 0, top: 610 - cfg.captionTop}}>
        <Captions abs={END_AT} minG={GROUPS.length - 1} />
      </div>
    </AbsoluteFill>
  );
};
const APPLE = 'M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z';
const Final: React.FC = () => {
  const t = useT();
  const a = p(t, 0.05, 0.5, Easing.bezier(0.34, 1.4, 0.64, 1));
  const b = p(t, 0.35, 0.5, Easing.bezier(0.34, 1.4, 0.64, 1));
  const c = p(t, 0.6, 0.5, Easing.bezier(0.34, 1.4, 0.64, 1));
  const caret = Math.floor(t * 2.4) % 2 === 0;
  return (
    <AbsoluteFill>
      <Paper color={C.brown} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, rgba(255,255,255,.12), transparent 60%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center', opacity: a, transform: `scale(${1.2 - 0.2 * a})`}}>
        <Img src={staticFile('brand/logo-white.png')} style={{width: 820}} />
      </div>
      <div style={{position: 'absolute', left: 175, width: 730, top: 900, height: 210, borderRadius: 105, background: C.beige, boxShadow: '0 22px 40px rgba(20,24,80,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: Math.min(1, b * 2), transform: `scale(${0.7 + 0.3 * b})`}}>
        <div style={{width: 7, height: 96, background: G.blue, borderRadius: 4, opacity: caret ? 1 : 0}} />
        <div dir="rtl" style={{fontFamily: SANS, fontWeight: 700, fontSize: 100, color: G.navy, lineHeight: 1}}>حمّل التطبيق</div>
      </div>
      <div style={{position: 'absolute', left: 175, width: 730, top: 1170, height: 240, borderRadius: 40, border: `6px solid ${C.beige}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, opacity: Math.min(1, c * 2), transform: `scale(${0.7 + 0.3 * c})`}}>
        <svg width={150} height={150} viewBox="0 0 24 24"><path d={APPLE} fill={C.beige} /></svg>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
          <div dir="rtl" style={{fontFamily: SANS, fontWeight: 500, fontSize: 54, color: C.beige, lineHeight: 1.1}}>حمّله من</div>
          <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 104, color: C.beige, lineHeight: 1.05, letterSpacing: -1}}>App Store</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** hand-pulled paper wipe between big sections */
const Wipe: React.FC<{at: number; color: string}> = ({at, color}) => {
  const t = useT();
  const k = interpolate(q12(t), [at - 0.35, at, at + 0.35], [-1, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (k <= -1 || k >= 1) return null;
  return <AbsoluteFill style={{background: color, transform: `translateX(${k * -1100}px)`, boxShadow: '0 0 40px rgba(0,0,0,.3)'}} />;
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.paper}}>
    <Sequence durationInFrames={sec(END_AT)}>
      <Story />
    </Sequence>
    <Sequence from={sec(END_AT)} durationInFrames={sec(FINAL_AT - END_AT)}>
      <EndCard />
    </Sequence>
    <Sequence from={sec(FINAL_AT)}>
      <Final />
    </Sequence>
    <Wipe at={END_AT} color={G.navy} />
    <Wipe at={FINAL_AT} color={G.navy} />

    <Audio src={staticFile('media/vo.wav')} />
    {rowTimes()
      .filter((x) => x >= 0 && x < FINAL_AT)
      .map((x, i) => (
        <Sequence key={i} from={sec(x)} durationInFrames={sec(0.3)}>
          <Audio src={staticFile('sfx/click.wav')} volume={cfg.clickVolume} />
        </Sequence>
      ))}
  </AbsoluteFill>
);

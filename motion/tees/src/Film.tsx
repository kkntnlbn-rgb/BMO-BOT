import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Eiffel, INK, Ink, L, Parcel, Shirt, Sparkle, Truck} from './Drawings';

/* ───────── LAGWa tees, built on the Mouge / Meraki template: paper, card, ink scenes, small + big caption rows ───────── */
const AR = 'Panorama Naskh';
const EN = 'Tees Sans';
const LOGO = 'Amiri';
loadFont({family: AR, url: staticFile('fonts/PanoramaNaskh-Regular.otf')});
loadFont({family: EN, url: staticFile('fonts/LiberationSans-Bold.ttf'), weight: '700'});
loadFont({family: LOGO, url: staticFile('fonts/Amiri-Bold.ttf'), weight: '700'});

export const W = 1080;
export const H = 1920;
export const FPS = 30;

/** brand → the template roles (red = accent, beige = light, black = text, brown = second colour) */
const C = {red: L.green, beige: L.cream, paper: '#E6DCC8', black: INK, brown: L.greenL};
const cfg = {
  paperGrain: 0.55, meshOpacity: 1, meshSize: 7,
  smallSize: 74, bigSize: 108, boldness: 0.024, captionTop: 214, captionRight: 52,
  bandColor: L.green, bandOpacity: 0.2,
  seriesName: '@lagwastore', stopMotionFps: 12, clickVolume: 0.09,
};
const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/* story clock = real clock (vo.wav is already tightened to 33.3s) */
const sec = (s: number) => Math.round(s * FPS);
const useT = (abs = 0) => useCurrentFrame() / useVideoConfig().fps + abs;
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const q12 = (t: number) => Math.floor(t * cfg.stopMotionFps) / cfg.stopMotionFps;
const arNum = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

/* ───────── timeline (seconds in vo.wav — every word measured) ───────── */
const BRAND_AT = 30.78; // «ناديك…» — torn green sheet; the LAGWa seal stamps on the word
const FINAL_AT = 33.6;
export const DURATION = 34.8;

/* ───────── captions: each group = small row(s) + big row(s); words land on the voice ───────── */
type Word = {w: string; t: number};
type GroupDef = {small: [string, number][][]; big: [string, number][][]; hl: string[]; band?: boolean; softExit?: boolean; light?: boolean};
const GROUPS: GroupDef[] = [
  {small: [[['تيشيرت', 0.0], ['الأهلي', 0.36], ['هذا…', 0.71]]], big: [[['جاب', 1.71], ['حول', 1.93], ['المليون', 2.25]], [['مشاهدة', 2.89], ['في', 3.21], ['إكس', 3.36]]], hl: ['المليون'], band: true},
  {small: [[['كل', 3.93], ['شي', 4.14], ['بدأ', 4.36], ['من', 4.53]]], big: [[['تيشيرت', 4.68], ['باريس', 5.03]], [['بنسخة', 5.57], ['ديور…', 5.96]]], hl: ['ديور']},
  {small: [[['فقلنا:', 6.45]]], big: [[['ليش', 7.23], ['مو', 7.41], ['لأنديتنا؟', 7.48]]], hl: ['لأنديتنا']},
  {small: [[['بدينا', 8.32], ['بالأهلي:', 8.75]]], big: [[['بنقشة', 9.31], ['كأنها', 9.93]], [['مرسومة', 10.43], ['باليد.', 10.93]]], hl: ['مرسومة']},
  {small: [[['نزّلناه', 11.49], ['قبل', 11.95], ['شهرين…', 12.13]], [['ووصلنا', 12.74]]], big: [[['لقرابة', 13.2], ['٣٥٠', 13.85], ['طلب', 14.85]], [['في', 15.31], ['شهر', 15.42], ['واحد', 15.7], ['بس', 15.99]]], hl: ['٣٥٠']},
  {small: [[['لأنه', 16.42], ['مو', 16.74], ['بس', 16.92]]], big: [[['للملعب…', 17.09]]], hl: ['للملعب']},
  {small: [[['رياضي', 17.96], ['وكاجوال،', 18.35]]], big: [[['تلبسه', 19.1], ['في', 19.41]], [['طلعاتك', 19.57], ['اليومية.', 19.96]]], hl: ['اليومية']},
  {small: [[['وفي', 20.67], ['لقوّه', 20.81], ['ننتقي', 21.27]]], big: [[['من', 21.77], ['بين', 21.92], ['آلاف', 22.2], ['التصاميم…', 22.6]], [['اللي', 23.33], ['يميّزك', 23.51], ['بس.', 24.15]]], hl: ['يميّزك']},
  {small: [[['وصار', 24.69], ['عندنا', 24.94]]], big: [[['الهلال،', 25.23], ['الاتحاد،', 25.86], ['برشلونة،', 26.87]], [['تشيلسي', 27.34], ['وأرسنال.', 27.84]]], hl: []},
  {small: [[['والشحن', 28.51]]], big: [[['مجاني', 28.87], ['لأي', 29.4], ['قطعة', 29.73]], [['مع', 30.08], ['ريد', 30.3], ['بوكس', 30.44]]], hl: ['مجاني'], softExit: true},
  {small: [[['ناديك…', 30.98]]], big: [[['بستايل', 31.73], ['ما', 32.31]], [['شفته', 32.56], ['قبل.', 32.88]]], hl: ['بستايل'], light: true},
];
const toWords = (r: [string, number][]): Word[] => r.map(([w, t]) => ({w, t}));
const gStart = (g: number) => (g === 0 ? 0 : GROUPS[g].small[0][0][1] - 0.2);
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

/* ───────── the LAGWa wordmark (lettered — «لقوّه» over LAGWa) ───────── */
const Wordmark: React.FC<{size: number; color: string; sub?: string}> = ({size, color, sub}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1}}>
    <div dir="rtl" style={{fontFamily: LOGO, fontWeight: 700, fontSize: size, color, lineHeight: 1.1}}>لقوّه</div>
    <div style={{fontFamily: 'serif', fontSize: size * 0.16, letterSpacing: size * 0.09, color: sub ?? color, marginTop: size * 0.02, paddingLeft: size * 0.09}}>LAGWa</div>
  </div>
);
/** round seal: cream disc, green ring, the wordmark inside */
const Seal: React.FC<{t: number; at: number; size: number; spin?: boolean}> = ({t, at, size, spin = true}) => {
  const k = p(t, at, 0.7, Easing.bezier(0.34, 1.4, 0.64, 1));
  return (
    <div style={{width: size, height: size, borderRadius: '50%', background: L.cream, border: `${size * 0.03}px solid ${L.green}`, boxShadow: `inset 0 0 0 ${size * 0.035}px ${L.cream}, inset 0 0 0 ${size * 0.045}px ${L.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, k * 2), transform: `scale(${1.6 - 0.6 * k}) rotate(${(1 - k) * -120 + (spin ? (t - at) * 4 : 0)}deg)`}}>
      <Wordmark size={size * 0.36} color={L.green} sub={INK} />
    </div>
  );
};

/* ───────── frame chrome: wordmark top-right, handle top-left ───────── */
const Chrome: React.FC<{light?: boolean}> = ({light}) => (
  <>
    <div style={{position: 'absolute', right: 56, top: 74}}>
      <Wordmark size={92} color={light ? C.beige : L.green} sub={light ? C.beige : INK} />
    </div>
    <div style={{position: 'absolute', left: 64, top: 106, fontFamily: EN, fontWeight: 700, fontSize: 34, color: light ? C.beige : C.black, opacity: 0.85}}>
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
      backgroundImage: `repeating-linear-gradient(0deg, rgba(20,16,8,.16) 0px, rgba(20,16,8,.16) 1.2px, transparent 1.2px, transparent ${cfg.meshSize}px), repeating-linear-gradient(90deg, rgba(20,16,8,.14) 0px, rgba(20,16,8,.14) 1.2px, transparent 1.2px, transparent ${cfg.meshSize}px)`,
      mixBlendMode: 'multiply',
    }}
  />
);
const CARD = {x: 60, y: 720, w: 960, h: 1120};
const Card: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = C.black}) => (
  <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 34, overflow: 'hidden', background: bg, boxShadow: '0 24px 50px rgba(30,26,22,.25)'}}>
    {children}
    <Mesh />
  </div>
);

/* ───────── caption rows: the band and the words land instantly on the voice ───────── */
const norm = (w: string) => w.replace(/[«»،,.؟?:!؛"'…]/g, '');
type Row = {ws: Word[]; size: number; bold?: boolean};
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
  const kb = t >= r.ws[0].t ? 1 : 0;
  const size = fitSize(r);
  return (
    <div style={{position: 'relative', maxWidth: '100%', padding: `${size * 0.02}px ${size * 0.16}px ${size * 0.1}px`}}>
      {band && kb > 0 && <div style={{position: 'absolute', inset: 0, background: band, borderRadius: 4}} />}
      <div dir="rtl" style={{position: 'relative', display: 'flex', flexWrap: 'wrap', columnGap: size * 0.24, fontFamily: AR, fontSize: size, lineHeight: 1.22, color, whiteSpace: 'nowrap'}}>
        {r.ws.map((x, i) => (
          <span
            key={i}
            style={{
              opacity: t >= x.t ? 1 : 0,
              display: 'inline-block',
              WebkitTextStroke: r.bold && cfg.boldness > 0 ? `${size * cfg.boldness}px currentColor` : undefined,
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
const groupRows = (g: number): Row[] => {
  const d = GROUPS[g];
  return [...d.small.map((r) => ({ws: toWords(r), size: cfg.smallSize})), ...d.big.map((r) => ({ws: toWords(r), size: cfg.bigSize, bold: true}))];
};
const rowTimes = () => GROUPS.flatMap((_, g) => groupRows(g).map(rowAt));
const Captions: React.FC<{abs?: number}> = ({abs = 0}) => {
  const t = useT(abs);
  const g = GROUPS.findIndex((_, i) => t >= gStart(i) && t < gEnd(i));
  if (g < 0) return null;
  const d = GROUPS[g];
  const light = !!d.light;
  const out = d.softExit ? gEnd(g) : 999;
  const ko = p(t, out - 0.34, 0.34, inOut);
  if (ko >= 1) return null;
  return (
    <div style={{position: 'absolute', right: cfg.captionRight, left: 40, top: cfg.captionTop, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, opacity: 1 - ko, transform: `translateY(${ko * -26}px)`, filter: ko > 0 ? `blur(${ko * 7}px)` : undefined}}>
      {groupRows(g).map((r, i) => (
        <BandRow key={i} t={t} r={r} hl={d.hl} color={light ? C.beige : C.black} band={d.band ? hexA(cfg.bandColor, cfg.bandOpacity) : undefined} accent={light ? L.gold : C.red} />
      ))}
    </div>
  );
};

/* ───────── shots inside the card (hard cuts on the voice) ───────── */
type Media = {at: number; len: number; src: string; kind?: 'img' | 'vid' | 'tweet'; zoom?: number; pos?: string; bg?: string};
const WHITE = '#FFFFFF';
const MEDIA: Media[] = [
  {at: 0, len: 1.71, src: 'ahli.jpg', zoom: 1.32, bg: WHITE}, // تيشيرت الأهلي هذا
  {at: 1.71, len: 2.02, src: 'tweet.jpg', kind: 'tweet', bg: WHITE}, // جاب حول المليون مشاهدة في إكس
  {at: 8.12, len: 1.2, src: 'mannequin.jpg', zoom: 1.05, pos: '50% 40%'}, // بدينا بالأهلي
  {at: 9.32, len: 1.1, src: 'sleeve1.jpg', zoom: 1.05}, // بنقشة كأنها
  {at: 10.42, len: 0.87, src: 'fabric.jpg', zoom: 1.05}, // مرسومة باليد
  {at: 16.22, len: 1.54, src: 'react1.mp4', kind: 'vid'}, // لأنه مو بس للملعب — reaction
  {at: 17.76, len: 2.71, src: 'street.jpg', zoom: 1.02, pos: '50% 30%'}, // رياضي وكاجوال، تلبسه في طلعاتك اليومية
  {at: 24.49, len: 0.74, src: 'ahli.jpg', zoom: 1.32, bg: WHITE}, // وصار عندنا
  {at: 25.23, len: 0.63, src: 'hilal.jpg', zoom: 1.32, bg: WHITE},
  {at: 25.86, len: 1.01, src: 'ittihad.jpg', zoom: 1.62, bg: WHITE},
  {at: 26.87, len: 0.47, src: 'barca.jpg', zoom: 1.62, bg: WHITE},
  {at: 27.34, len: 0.5, src: 'chelsea.jpg', zoom: 2.0, bg: WHITE},
  {at: 27.84, len: 0.47, src: 'arsenal.jpg', zoom: 1.8, bg: WHITE},
];
const mediaAt = (t: number) => MEDIA.find((m) => t >= m.at && t < m.at + m.len);

const Photo: React.FC<{t: number; m: Media}> = ({t, m}) => {
  const k = (t - m.at) / m.len;
  const z = (m.zoom ?? 1) * (1 + 0.05 * k);
  return (
    <AbsoluteFill style={{background: m.bg, transform: `scale(${z})`, transformOrigin: '50% 50%'}}>
      <Img src={staticFile(`photos/${m.src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: m.pos ?? '50% 50%', filter: 'saturate(.96) contrast(1.03)'}} />
    </AbsoluteFill>
  );
};
/** the pinned tweet: pushes in on the views line, which gets highlighted on «المليون» */
const Tweet: React.FC<{t: number}> = ({t}) => {
  const z = 1 + 0.12 * p(t, 2.15, 0.45, inOut);
  const hk = p(t, 2.25, 0.3);
  const cnt = Math.round(interpolate(t, [2.25, 2.85], [0, 1000000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}));
  const pill = p(t, 2.25, 0.3, Easing.bezier(0.34, 1.6, 0.64, 1));
  return (
    <AbsoluteFill style={{background: WHITE}}>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 93%'}}>
        <Img src={staticFile('photos/tweet.jpg')} style={{position: 'absolute', left: 0, top: -20, width: 960}} />
        <div style={{position: 'absolute', left: 937 - 492 * hk, top: 1016, width: 492 * hk, height: 46, background: hexA(L.gold, 0.55), mixBlendMode: 'multiply', borderRadius: 6}} />
      </AbsoluteFill>
      {t >= 2.25 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', justifyContent: 'center'}}>
          <div style={{background: L.green, color: L.cream, borderRadius: 60, padding: '14px 44px 18px', display: 'flex', alignItems: 'center', gap: 22, transform: `scale(${0.4 + 0.6 * pill}) rotate(${-4 + 4 * pill}deg)`, boxShadow: '0 14px 26px rgba(0,0,0,.25)', border: `5px solid ${INK}`}}>
            <span style={{fontFamily: EN, fontWeight: 700, fontSize: 80}}>{cnt.toLocaleString('en-US')}</span>
            <span dir="rtl" style={{fontFamily: AR, fontSize: 64}}>مشاهدة</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
const Shots: React.FC<{t: number; m: Media}> = ({t, m}) => (
  <Card bg={m.bg ?? C.black}>
    {m.kind === 'tweet' ? (
      <Tweet t={t} />
    ) : m.kind === 'vid' ? (
      <Sequence from={sec(m.at)} layout="none">
        <AbsoluteFill style={{filter: 'saturate(.95) contrast(1.04)'}}>
          <OffthreadVideo src={staticFile(`media/${m.src}`)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%'}} />
        </AbsoluteFill>
      </Sequence>
    ) : (
      <Photo t={t} m={m} />
    )}
  </Card>
);

const Story: React.FC = () => {
  const t = useT();
  const brand = t >= BRAND_AT;
  const m = mediaAt(t);
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      {m && !brand && <Shots t={t} m={m} />}
      {!m && !brand && <DrawScenes t={t} />}
      {brand && <BrandScene t={t} />}
      {!brand && <Captions />}
    </AbsoluteFill>
  );
};

/* ───────── «ناديك… بستايل ما شفته قبل»: torn green sheet, the seal stamps on the word (no waves) ───────── */
const TORN = (() => {
  let d = `M0 ${H + 40} L0 70`;
  for (let x = 0; x <= W; x += 36) d += ` L${x} ${70 + (random('torn' + x) - 0.5) * 46}`;
  return d + ` L${W} ${H + 40} Z`;
})();
const BrandScene: React.FC<{t: number}> = ({t}) => {
  const A = BRAND_AT;
  const S = 30.98;
  const tq = q12(t);
  const rise = p(tq, A, 0.3, Easing.bezier(0.2, 1.2, 0.4, 1));
  const stamp = p(t, S - 0.08, 0.32, Easing.bezier(0.34, 1.7, 0.64, 1));
  const hit = t >= S - 0.08 && t < S + 0.09 ? 1 : 0;
  const push = 1 + Math.max(0, t - A) * 0.025;
  const word = p(t, S + 0.15, 0.4, ease);
  const SZ = 400;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${push}) translateY(${hit * 6}px)`}}>
        <svg width={W} height={H + 80} style={{position: 'absolute', left: 0, top: (1 - rise) * (H + 140) - 40, transform: `rotate(${(1 - rise) * -4}deg)`, filter: 'drop-shadow(0 -14px 24px rgba(30,26,22,.3))'}}>
          <path d={TORN} fill={L.green} />
          <path d={TORN} fill="none" stroke={C.beige} strokeOpacity={0.35} strokeWidth={3} />
        </svg>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: 12}, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const r1 = 250, r2 = 330 + (i % 2) * 40;
            return <Ink key={i} t={t} at={S - 0.04} dur={0.25} w={7} color={i % 3 === 0 ? L.gold : C.beige} d={`M${540 + Math.cos(a) * r1} ${1060 + Math.sin(a) * r1} L${540 + Math.cos(a) * r2} ${1060 + Math.sin(a) * r2}`} />;
          })}
        </svg>
        {t >= S - 0.08 && (
          <div style={{position: 'absolute', left: 540 - SZ / 2, top: 1060 - SZ / 2, transform: `scale(${2.2 - 1.2 * stamp}) rotate(${(1 - stamp) * -50}deg)`, opacity: Math.min(1, stamp * 3), filter: `drop-shadow(0 ${16 * stamp}px 20px rgba(0,0,0,.35))`}}>
            <Seal t={t} at={S - 0.08} size={SZ} spin={false} />
          </div>
        )}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1400, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 52, color: L.gold, clipPath: `inset(-10% 0 -10% ${(1 - word) * 100}%)`, transform: `translateY(${(1 - word) * 20}px)`}}>
          @lagwastore
        </div>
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
const Label: React.FC<{t: number; at: number; x: number; y: number; text: string; color?: string; size?: number}> = ({t, at, x, y, text, color = INK, size = 78}) =>
  q12(t) >= at ? (
    <text x={x} y={y} fontFamily={AR} fontSize={size} fill={color} textAnchor="middle" style={{WebkitTextStroke: `1.6px ${color}`}}>
      {text}
    </text>
  ) : null;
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
/** a pop-in wrapper (12fps overshoot) */
const Pop: React.FC<{t: number; at: number; x: number; y: number; s?: number; children: React.ReactNode}> = ({t, at, x, y, s = 1, children}) => {
  const tq = q12(t);
  if (tq < at) return null;
  const k = p(tq, at, 0.25, Easing.bezier(0.34, 1.6, 0.64, 1));
  return <g transform={`translate(${x} ${y}) scale(${s * k})`}>{children}</g>;
};
const MINI = [
  {body: L.green, trim: L.cream}, {body: L.blue, trim: L.white}, {body: INK, trim: L.gold}, {body: L.red, trim: L.white},
  {body: L.cream, trim: L.navy}, {body: L.navy, trim: L.cream}, {body: L.gold, trim: INK}, {body: '#7A2E8C', trim: L.white},
];
const PICK = 5;

const DrawScenes: React.FC<{t: number}> = ({t}) => {
  const tq = q12(t);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <g transform="translate(540 1260) scale(1.2) translate(-540 -1260)">
        {t >= 3.73 && t < 6.25 && (
          // كل شي بدأ من تيشيرت باريس بنسخة ديور — the Eiffel tower and the toile shirt
          <g>
            <Disc t={t} at={3.73} color={L.navy} />
            <g transform="translate(345 1560)"><Eiffel t={t} at={4.3} c={L.cream} /></g>
            <Pop t={t} at={4.68} x={690} y={1240} s={0.85}><Shirt t={t} at={4.68} body={L.cream} trim={L.navy} pattern={L.navy} seed="paris" /></Pop>
            <Stamp t={t} at={5.96} x={690} y={1560} text="ديور" w={300} color={L.navy} rot={8} />
            {[{x: 230, y: 1000}, {x: 860, y: 980}, {x: 880, y: 1450}].map((s, i) => (
              <Sparkle key={i} t={t} at={5.03 + i * 0.08} x={s.x} y={s.y} r={28} c={L.gold} />
            ))}
          </g>
        )}
        {t >= 6.25 && t < 8.12 && (
          // فقلنا: ليش مو لأنديتنا؟ — the question, then our clubs' colours
          <g>
            <Disc t={t} at={6.25} color={L.gold} />
            {tq >= 6.45 && (
              <g transform={`translate(540 ${tq >= 7.48 ? 960 : 1180}) rotate(-4) scale(${tq >= 7.48 ? 0.7 : 1})`}>
                <path d="M-170 -110 Q-170 -150 -130 -150 L130 -150 Q170 -150 170 -110 L170 60 Q170 100 130 100 L-10 100 L-70 160 L-60 100 L-130 100 Q-170 100 -170 60 Z" fill={L.cream} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <text x={0} y={50} fontFamily={AR} fontSize={tq >= 7.23 ? 200 : 120} fill={L.green} textAnchor="middle">{tq >= 7.23 ? '؟' : '…'}</text>
              </g>
            )}
            {[{x: 300, c: MINI[0]}, {x: 540, c: MINI[1]}, {x: 780, c: MINI[2]}].map((s, i) => (
              <Pop key={i} t={t} at={7.48 + i * 0.1} x={s.x} y={1380} s={0.5}>
                <Shirt t={t} at={7.48 + i * 0.1} body={s.c.body} trim={s.c.trim} pattern={s.c.trim} seed={'q' + i} />
              </Pop>
            ))}
          </g>
        )}
        {t >= 11.29 && t < 12.6 && (
          // نزّلناه قبل شهرين — a calendar, two pages torn off
          <g>
            <Disc t={t} at={11.29} color={L.gold} />
            <g transform="translate(540 1270)">
              <Ink t={t} at={11.35} dur={0.3} w={9} fill={L.cream} d="M-210 -200 L210 -200 L210 230 L-210 230 Z" />
              {tq >= 11.5 && <rect x={-206} y={-196} width={412} height={100} fill={L.red} />}
              {[-120, 0, 120].map((x) => (tq >= 11.5 ? <rect key={x} x={x - 12} y={-236} width={24} height={70} rx={12} fill={INK} /> : null))}
              {Array.from({length: 20}, (_, i) =>
                tq >= 11.55 + i * 0.015 ? <rect key={i} x={-170 + (i % 5) * 72} y={-60 + Math.floor(i / 5) * 66} width={44} height={40} rx={8} fill={INK} opacity={0.22} /> : null,
              )}
              {[11.95, 12.13].map((a, i) => {
                const k = p(tq, a, 0.35);
                return k > 0 && k < 1 ? <path key={i} d="M-206 -96 L206 -96 L206 226 L-206 226 Z" fill={L.cream} stroke={INK} strokeWidth={6} transform={`translate(${k * 160} ${-k * 260}) rotate(${k * 30})`} opacity={1 - k} /> : null;
              })}
            </g>
            <Label t={t} at={12.13} x={540} y={1610} text="شهرين" size={96} />
          </g>
        )}
        {t >= 12.6 && t < 16.22 && (
          // ووصلنا لقرابة ٣٥٠ طلب في شهر واحد بس — the counter runs up, parcels pile in
          (() => {
            const n = Math.round(interpolate(tq, [13.85, 14.85], [0, 350], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
            const SP = [{x: 250, y: 1000}, {x: 830, y: 1010}, {x: 210, y: 1300}, {x: 870, y: 1310}, {x: 300, y: 1560}, {x: 780, y: 1570}];
            return (
              <g>
                <Disc t={t} at={12.6} color={L.green} />
                {SP.map((s, i) => (
                  <Pop key={i} t={t} at={13.85 + i * 0.15} x={s.x} y={s.y} s={0.42}><Parcel t={t} at={13.85 + i * 0.15} /></Pop>
                ))}
                {tq >= 12.74 && (
                  <text x={540} y={1340} fontFamily={AR} fontSize={300} fill={L.cream} textAnchor="middle" style={{WebkitTextStroke: `4px ${L.cream}`}}>{arNum(n)}</text>
                )}
                <Label t={t} at={14.85} x={540} y={1470} text="طلب" color={L.cream} size={96} />
                <Stamp t={t} at={15.42} x={540} y={1660} text="شهر واحد" w={460} color={L.red} rot={-8} />
              </g>
            );
          })()
        )}
        {t >= 20.47 && t < 24.49 && (
          // وفي لقوّه ننتقي من بين آلاف التصاميم… اللي يميّزك بس — a wall of designs, one is kept
          (() => {
            const pick = p(tq, 23.33, 0.4, inOut);
            const cells = Array.from({length: 16}, (_, i) => ({x: 270 + (i % 4) * 180, y: 960 + Math.floor(i / 4) * 190, c: MINI[(i * 3) % MINI.length]}));
            return (
              <g>
                <Disc t={t} at={20.47} color={L.gold} />
                {cells.map((s, i) =>
                  i === PICK ? null : (
                    <g key={i} opacity={1 - pick * 0.7} style={{filter: pick > 0 ? `grayscale(${pick})` : undefined}}>
                      <Pop t={t} at={21.27 + ((i * 7) % 16) * 0.06} x={s.x} y={s.y} s={0.32}>
                        <Shirt t={t} at={21.27 + ((i * 7) % 16) * 0.06} body={s.c.body} trim={s.c.trim} pattern={s.c.trim} seed={'g' + i} />
                      </Pop>
                    </g>
                  ),
                )}
                <Pop t={t} at={21.27 + ((PICK * 7) % 16) * 0.06} x={cells[PICK].x + (540 - cells[PICK].x) * pick} y={cells[PICK].y + (1260 - cells[PICK].y) * pick} s={0.32 + pick * 0.68}>
                  <Shirt t={t} at={21.27} body={L.green} trim={L.cream} pattern={L.cream} seed="pick" />
                </Pop>
                <Ink t={t} at={23.51} dur={0.4} w={12} color={L.red} d="M540 990 C 820 990 830 1520 540 1530 C 250 1530 240 1000 560 980" />
                {[{x: 260, y: 1020}, {x: 830, y: 1060}, {x: 840, y: 1500}].map((s, i) => (
                  <Sparkle key={i} t={t} at={24.15 + i * 0.05} x={s.x} y={s.y} r={34} c={L.cream} />
                ))}
              </g>
            );
          })()
        )}
        {t >= 28.31 && t < BRAND_AT && (
          // والشحن مجاني لأي قطعة مع ريد بوكس — the red truck rolls in
          (() => {
            const x = 540 + (1 - p(tq, 28.35, 0.5, Easing.bezier(0.2, 1.1, 0.4, 1))) * 900;
            const bump = Math.floor(t * 12) % 2 ? 3 : 0;
            return (
              <g>
                <Disc t={t} at={28.31} color={L.green} />
                <g transform={`translate(${x} ${1500 - bump})`}>
                  <Truck t={t} at={28.31} c={L.red} />
                  {tq >= 30.3 && (
                    <text x={-75} y={-110} direction="rtl" fontFamily={LOGO} fontWeight={700} fontSize={56} fill={L.cream} textAnchor="middle" style={{WebkitTextStroke: `1.5px ${L.cream}`}}>ريد بوكس</text>
                  )}
                </g>
                <Pop t={t} at={29.73} x={540} y={1100} s={0.6}><Parcel t={t} at={29.73} /></Pop>
                <Stamp t={t} at={28.87} x={540} y={900} text="مجاني" w={360} color={L.red} rot={-8} />
                <Ink t={t} at={28.6} dur={0.25} w={8} color={L.cream} d="M880 1380 L1000 1380 M900 1440 L1040 1440 M880 1320 L960 1320" />
              </g>
            );
          })()
        )}
      </g>
    </svg>
  );
};

/* ───────── final stamp (no waves) ───────── */
const Final: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Paper color={L.green} />
      <div style={{position: 'absolute', left: W / 2 - 200, top: H / 2 - 460}}>
        <Seal t={t} at={0} size={400} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: H / 2 + 110, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 46, color: L.gold, visibility: t > 0.5 ? 'visible' : 'hidden'}}>@lagwastore</div>
    </AbsoluteFill>
  );
};

/** hand-pulled paper wipe between big sections */
const Wipe: React.FC<{at: number; color: string}> = ({at, color}) => {
  const t = useT();
  const k = interpolate(q12(t), [at - 0.3, at, at + 0.3], [-1, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (k <= -1 || k >= 1) return null;
  return <AbsoluteFill style={{background: color, transform: `translateX(${k * -1100}px)`, boxShadow: '0 0 40px rgba(0,0,0,.3)'}} />;
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.paper}}>
    <Sequence durationInFrames={sec(FINAL_AT)}>
      <Story />
    </Sequence>
    <Sequence from={sec(FINAL_AT)}>
      <Final />
    </Sequence>
    <Wipe at={FINAL_AT} color={L.cream} />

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

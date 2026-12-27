import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {LOGO, TM} from './logo';
import {toNew, toOld, NEW_END} from './remap';

/* ───────── Out Mark 2026 — the Mouge / Meraki / Gooh / Wafaa template laid out for 16:9:
   paper ground, captions top-right (small row + big row, words land instantly with a click),
   drawings on discs / footage in a meshed card on the left, memes in the card, paper wipes. ───────── */
const AR = 'Panorama Naskh';
const SANS = 'Alexandria';
loadFont({family: AR, url: staticFile('fonts/PanoramaNaskh-Regular.otf')});
loadFont({family: SANS, url: staticFile('fonts/Alexandria-Bold.ttf'), weight: '700'});
loadFont({family: SANS, url: staticFile('fonts/Alexandria-Medium.ttf'), weight: '500'});

export const W = 1920;
export const H = 1080;
export const FPS = 30;

/** brand: black #110F0D, lilac #D8CCEA, purple #4B409D */
const B = {black: '#110F0D', lilac: '#D8CCEA', purple: '#4B409D', white: '#FFFFFF'};
const INK = B.black;
const C = {paper: '#E7E1EA', accent: B.purple, light: '#FFFFFF', text: B.black, fill: '#FBF8FD', soft: '#BFB2D9'};
const cfg = {
  paperGrain: 0.5, meshSize: 7,
  smallSize: 62, bigSize: 104, boldness: 0.024, captionTop: 196, captionRight: 96, captionLeft: 1010,
  seriesName: 'حصاد ٢٠٢٦', clickVolume: 0.09,
};
const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const sec = (s: number) => Math.round(s * FPS);
const useT = () => toOld(useCurrentFrame() / useVideoConfig().fps);
const ease = Easing.bezier(0.25, 1, 0.5, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const pop = Easing.bezier(0.34, 1.4, 0.64, 1);
const p = (t: number, a: number, d: number, e = ease) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const q12 = (t: number) => Math.floor(t * 12) / 12;
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/* ───────── timeline (seconds on the voice: part 1 @0, part 2 @67.0, part 3 @136.8) ───────── */
const P2 = 67.0;
const P3 = 136.8;
const a2 = (x: number) => P2 + x;
const a3 = (x: number) => P3 + x;
const BRAND_AT = 16.6; // «أوت مارك… سنة كبرنا فيها»
const BRAND_S = 16.72;
const BRAND_END = 21.24;
const FINAL_AT = a3(31.0); // «شكرًا لكل شخص…»
const FINAL_S = a3(31.12);
export const END = a3(36.72) + 1.9;
export const DURATION = NEW_END;

/* ───────── captions ───────── */
type Word = {w: string; t: number};
type R = [string, number][];
type GroupDef = {small: R[]; big: R[]; hl: string[]; band?: boolean; light?: boolean};
type RawGroup = GroupDef & {off?: number};
const RAW: RawGroup[] = [
  // ── part 1
  {small: [[['بداية', 0.0], ['٢٠٢٦', 0.53]]], big: [[['كنا', 2.24], ['وكالة', 2.68]], [['تسويـــق', 2.96]]], hl: ['تسويـــق'], band: true},
  {small: [[['ونهايتها؟', 3.84], ['صرنا', 4.96], ['نفهم', 5.3]]], big: [[['بالعقار،', 5.72], ['والسمبوسة،', 6.48]], [['والجلابيات', 7.44]]], hl: ['بالعقار']},
  {small: [[['ودرجة', 8.68], ['استواء', 9.22]]], big: [[['اللحـــم!', 9.6]]], hl: ['اللحـــم!']},
  {small: [[['وإذا', 10.48], ['أحد', 10.72], ['سألنا:', 11.12]]], big: [[['وش', 11.76], ['تخصصكم', 11.96]], [['بالضبـــط؟', 12.64]]], hl: ['بالضبـــط؟']},
  {small: [[['والله…', 13.56]]], big: [[['على', 14.4], ['حسب', 14.52], ['التاسك', 14.88]], [['اللي', 15.24], ['بتريلو', 15.36], ['اليوم!', 15.78]]], hl: ['بتريلو']},
  {small: [[['أوت', 16.72], ['مارك…', 17.04]]], big: [[['سنة', 17.92], ['كبرنا', 18.28], ['فيها،', 18.72]], [['وكثرت', 19.48], ['فيها', 20.0], ['السوالـــف', 20.24]]], hl: ['السوالـــف'], light: true},
  {small: [[['أكثر', 21.32], ['من', 21.6]]], big: [[['٥٥', 21.76], ['علامة', 22.52], ['تجارية', 22.93]], [['بسبع', 23.84], ['قطاعات', 24.24]]], hl: ['٥٥']},
  {small: [[['وأكثر', 25.2], ['من', 25.68]]], big: [[['٢٢٤٠', 25.84]], [['كارت', 27.28], ['بتريلو', 27.6]]], hl: ['٢٢٤٠']},
  {small: [[['منها', 28.6], ['فوق', 28.96]]], big: [[['٤٦٠', 29.2]], [['تعديلات', 30.76], ['وتحجيـــم!', 31.48]]], hl: ['٤٦٠', 'وتحجيـــم!']},
  {small: [[['وكم', 32.48], ['مرة', 32.84], ['سمعنا:', 33.08]]], big: [[['العميل', 33.84], ['عنده', 34.32]], [['تعديل', 34.64], ['بسيـــط؟', 35.04]]], hl: ['بسيـــط؟']},
  {small: [[['للأسف', 35.8], ['والله…', 36.32]]], big: [[['ما', 36.96], ['قدرنا', 37.12]], [['نحصيهـــا!', 37.48]]], hl: ['نحصيهـــا!']},
  {small: [[['العقار؟', 38.48]]], big: [[['أحمد', 39.4], ['ومعاذ', 39.76]], [['صاروا', 40.4], ['يتمشون', 40.66], ['بالرياض…', 41.2]]], hl: ['بالرياض…']},
  {small: [[['وما', 42.0], ['يشوفون', 42.18], ['مباني،', 42.56]]], big: [[['يشوفون', 43.36]], [['فـــرص!', 43.84]]], hl: ['فـــرص!']},
  {small: [[['المطاعم؟', 44.8]]], big: [[['آخ', 45.84], ['يا', 46.4]], [['ريف', 46.6], ['العـــرب!', 46.76]]], hl: ['ريف', 'العـــرب!']},
  {small: [[['ثلاث', 47.72], ['نسخ', 48.0], ['منيو،', 48.4]]], big: [[['وفصلنا', 49.04], ['الدجاج', 49.56]], [['عن', 50.0], ['اللحـــم…', 50.16]]], hl: ['اللحـــم…']},
  {small: [[['وباقي', 50.96], ['شوي', 51.28]]], big: [[['ونفتح', 51.84], ['فـــرع', 52.28]], [['معهم!', 52.56]]], hl: ['فـــرع']},
  {small: [[['والحلا؟', 53.36], ['المنتج', 54.16], ['حلو…', 54.6]]], big: [[['بس', 55.32], ['يحتاج', 55.48]], [['توجّه', 55.92], ['فنـــي!', 56.4]]], hl: ['فنـــي!']},
  {small: [[['وقلنا', 57.2], ['أخيرًا', 57.72]]], big: [[['بنرتـــاح…', 58.32]], [['إلا', 59.48], ['جتنا', 59.76], ['أراسكو', 60.12]]], hl: ['أراسكو']},
  {small: [[['تدرون', 61.0], ['وش', 61.36]]], big: [[['أراسكو؟', 61.52]]], hl: ['أراسكو؟']},
  {small: [[['شركة', 62.4]]], big: [[['أعـــلاف!', 62.88]]], hl: ['أعـــلاف!']},
  {small: [[['إيه', 63.84], ['نعم…', 64.08]]], big: [[['حتى', 64.88]], [['بالأعـــلاف!', 65.24]]], hl: ['بالأعـــلاف!']},
  // ── part 2
  {off: P2, small: [[['طيب…', 0.0], ['مين', 0.92]]], big: [[['ورا', 1.06], ['كل', 1.3]], [['هالشغـــل؟', 1.49]]], hl: ['هالشغـــل؟']},
  {off: P2, small: [[['عبدالله؟', 2.28], ['حملة', 3.2], ['الشهر،', 3.6]]], big: [[['عنده', 4.24], ['أسبوع:', 4.48]], [['أبيه', 5.28], ['الحيـــن!', 5.8]]], hl: ['الحيـــن!']},
  {off: P2, small: [[['عبدالعزيز؟', 7.28]]], big: [[['واتساب…', 8.32]], [['ما', 9.2], ['يوقّف', 9.32]]], hl: ['واتساب…']},
  {off: P2, small: [[['شموخ؟', 10.2]]], big: [[['التصاميم،', 11.04]], [['وش', 11.92], ['صار', 12.12], ['عليها؟', 12.36]]], hl: ['التصاميم،']},
  {off: P2, small: [[['أحمد؟', 12.96]]], big: [[['المحتوى', 13.84], ['معتمد؟', 14.36]], [['أكيد', 15.2], ['معتمـــد؟', 15.56]]], hl: ['معتمد؟']},
  {off: P2, small: [[['ريبو؟', 16.52]]], big: [[['حافظ', 17.2], ['المقاسات', 17.6]], [['كلها…', 18.24]]], hl: ['المقاسات']},
  {off: P2, small: [[['والعميل:', 19.12]]], big: [[['ممكن', 20.04], ['نسخة', 20.36]], [['ثانيـــة؟', 20.64]]], hl: ['ثانيـــة؟']},
  {off: P2, small: [[['ربى؟', 21.44]]], big: [[['أي', 22.12], ['تاسك', 22.4], ['ضايع…', 22.8]], [['عندهـــا', 23.52]]], hl: ['عندهـــا']},
  {off: P2, small: [[['شهد؟', 24.32], ['ترى…', 25.0]]], big: [[['جاية', 25.76], ['من', 26.0]], [['عنيـــزة!', 26.12]]], hl: ['عنيـــزة!']},
  {off: P2, small: [[['رهف؟', 27.04]]], big: [[['كل', 27.72], ['الأسبوع', 28.0], ['معنا…', 28.52]], [['إلا', 29.2], ['الخميـــس', 29.36]]], hl: ['الخميـــس']},
  {off: P2, small: [[['معاذ؟', 30.28]]], big: [[['ربط', 31.0], ['تريلو', 31.36]], [['بالشات', 31.84], ['جي', 32.16], ['بي', 32.32], ['تي…', 32.48]]], hl: ['تريلو']},
  {off: P2, small: [[['وما', 32.96], ['ندري', 33.12]]], big: [[['وش', 33.44], ['مسوّي!', 33.64]]], hl: ['مسوّي!']},
  {off: P2, small: [[['لولو؟', 34.36]]], big: [[['الصبح', 35.12], ['عقار،', 35.6]], [['والعصر', 36.28], ['سمبوسة،', 36.76]]], hl: ['عقار،', 'سمبوسة،']},
  {off: P2, small: [[['وآخر', 37.52], ['الدوام', 37.88]]], big: [[['جلابيـــات!', 38.4]]], hl: ['جلابيـــات!']},
  {off: P2, small: [[['عماد؟', 39.44]]], big: [[['ارفع', 40.28], ['على', 40.68]], [['جســر!', 40.88]]], hl: ['جســر!']},
  {off: P2, small: [[['أحمد', 41.56], ['المطوّع؟', 41.88]]], big: [[['إذا', 42.68], ['دخل', 43.08], ['ومعه', 43.36], ['كيس…', 43.68]], [['جتنا', 44.4], ['قهوة', 44.72], ['جديدة!', 45.04]]], hl: ['قهوة']},
  {off: P2, small: [[['ومحمد', 45.84], ['المصري؟', 46.24]]], big: [[['اعملّي', 47.08], ['أهوه', 47.48]], [['معـــاك!', 47.8]]], hl: ['معـــاك!']},
  {off: P2, small: [[['ومصطفى؟', 48.68]]], big: [[['الله', 49.56], ['يدبّر', 49.88]], [['الصالـــح', 50.24]]], hl: ['الصالـــح']},
  {off: P2, small: [[['وقسم', 51.16], ['المؤثرين؟', 51.52]]], big: [[['رابعة', 52.56], ['ولمى…', 53.0]]], hl: ['رابعة', 'ولمى…']},
  {off: P2, small: [[['فوق', 53.56]]], big: [[['٢٨٠٠', 53.88], ['إعلان،', 55.08]], [['بسنة', 55.48], ['وحدة!', 55.92]]], hl: ['٢٨٠٠']},
  {off: P2, small: [[['ضغطناهم،', 56.56], ['وزعلوا', 57.4], ['علينا…', 57.84]]], big: [[['بس', 58.56], ['عزّ', 58.68], ['الله', 58.92]], [['إنهم', 59.2], ['ما', 59.44], ['قصّـــروا', 59.56]]], hl: ['قصّـــروا']},
  {off: P2, small: [[['ومديرنا؟', 60.4]]], big: [[['وين', 61.32], ['التقرير؟', 61.56]], [['كم', 62.32], ['صرفنا؟', 62.44], ['كم', 63.2], ['بعنا؟', 63.32]]], hl: ['التقرير؟']},
  {off: P2, small: [[['وإذا', 64.04], ['جا', 64.32], ['المكتب…', 64.48]]], big: [[['يشغّل', 65.28], ['كل', 65.84]], [['اللمبـــات!', 66.16]]], hl: ['اللمبـــات!']},
  {off: P2, small: [[['ليش؟', 67.2]]], big: [[['ما', 67.92], ['ندري!', 68.04]]], hl: ['ندري!']},
  // ── part 3
  {off: P3, small: [[['وبهالسنة،', 0.0], ['انتقلنا', 0.84]]], big: [[['لمكتب', 1.44], ['جديد،', 1.92]], [['وكبر', 2.76], ['فريقنـــا', 3.24]]], hl: ['جديد،']},
  {off: P3, small: [[['حبيب؟', 4.16]]], big: [[['سافـــر…', 4.96]], [['بس', 5.92], ['الله', 6.16], ['عوّضنا', 6.44]]], hl: ['عوّضنا']},
  {off: P3, small: [[['تدرون', 7.28], ['بمين؟', 7.64]]], big: [[['طير', 8.32], ['شلوى…', 8.64]], [['مـــراد!', 9.4]]], hl: ['مـــراد!']},
  {off: P3, small: [[['وجايزة', 10.32], ['السنة', 10.88], ['الكبرى…', 11.2]]], big: [[['أبيه', 12.0]], [['الحيـــن!', 12.48]]], hl: ['الحيـــن!']},
  {off: P3, small: [[['تروح', 13.84], ['لـ…', 14.36]]], big: [[['أبو', 14.76]], [['عبدالمحســـن!', 15.0]]], hl: ['عبدالمحســـن!']},
  {off: P3, small: [[['بعد', 16.16], ['كل', 16.44], ['هالمزح…', 16.6]]], big: [[['ورا', 17.48], ['كل', 17.72], ['كارت', 17.92], ['بتريلو،', 18.24]], [['كان', 19.12], ['فيه', 19.36], ['شخص', 19.52], ['يشتغل', 19.86]]], hl: ['شخص']},
  {off: P3, small: [[['يمكن', 20.8], ['اختلفنا،', 21.12]]], big: [[['ويمكن', 22.04], ['ضغطنا', 22.4]], [['على', 22.8], ['بعض،', 23.0]]], hl: ['ضغطنا']},
  {off: P3, small: [[['ويمكن', 23.72], ['سمعنا', 24.12]]], big: [[['كلمة', 24.52], ['تعديل', 24.88]], [['أكثر', 25.36], ['من', 25.76], ['أسمائنا…', 25.96]]], hl: ['تعديل']},
  {off: P3, small: [[['بس', 27.0], ['كل', 27.16], ['واحد', 27.36], ['فينا،', 27.68]]], big: [[['له', 28.52], ['دور', 28.68], ['باللي', 28.96]], [['وَصَلَت', 29.2], ['له', 29.6], ['أوت', 29.72], ['مارك', 30.0], ['اليوم', 30.32]]], hl: ['أوت', 'مارك']},
  {off: P3, small: [[['شكرًا', 31.12], ['لكل', 31.64], ['شخص', 32.0]]], big: [[['كان', 32.32], ['جزء', 32.56], ['من', 32.84]], [['هالحكايـــة', 32.96]]], hl: ['هالحكايـــة'], light: true},
  {off: P3, small: [[['والقادم…', 34.08]]], big: [[['بإذن', 35.0], ['الله،', 35.36]], [['أكبـــر', 36.08]]], hl: ['أكبـــر'], light: true},
];
const shift = (rows: R[], off: number): R[] => rows.map((r) => r.map(([w, t]) => [w, t + off] as [string, number]));
const GROUPS: GroupDef[] = RAW.map(({off = 0, ...g}) => ({...g, small: shift(g.small, off), big: shift(g.big, off)}));
const toWords = (r: [string, number][]): Word[] => r.map(([w, t]) => ({w, t}));
const first = (g: number) => (GROUPS[g].small[0] ?? GROUPS[g].big[0])[0][1];
const gStart = (g: number) => (g === 0 ? 0 : first(g) - 0.12);
const gEnd = (g: number) => (g < GROUPS.length - 1 ? gStart(g + 1) : END);

/* ───────── paper + chrome ───────── */
const Paper: React.FC<{color?: string}> = ({color = C.paper}) => (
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
const LogoSvg: React.FC<{color: string; width: number; style?: React.CSSProperties; parts?: number[]}> = ({color, width, style, parts}) => (
  <svg viewBox="340 590 1020 520" width={width} height={(width * 520) / 1020} style={{overflow: 'visible', ...style}}>
    {LOGO.map((d, i) => (parts && !parts.includes(i) ? null : <path key={i} d={d} fill={color} />))}
    {TM.map((d, i) => (
      <path key={'tm' + i} d={d} fill={color} />
    ))}
  </svg>
);
const Chrome: React.FC<{light?: boolean}> = ({light}) => (
  <>
    <LogoSvg color={light ? C.light : INK} width={170} style={{position: 'absolute', left: 74, top: 46}} />
    <div dir="rtl" style={{position: 'absolute', right: 100, top: 70, fontFamily: AR, fontSize: 40, color: light ? C.light : INK, opacity: 0.85}}>
      {cfg.seriesName}
    </div>
  </>
);

/* ───────── the meshed card (footage / memes / logos) ───────── */
const Mesh: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      backgroundImage: `repeating-linear-gradient(0deg, rgba(20,16,30,.15) 0px, rgba(20,16,30,.15) 1.2px, transparent 1.2px, transparent ${cfg.meshSize}px), repeating-linear-gradient(90deg, rgba(20,16,30,.13) 0px, rgba(20,16,30,.13) 1.2px, transparent 1.2px, transparent ${cfg.meshSize}px)`,
      mixBlendMode: 'multiply',
    }}
  />
);
const CARD = {x: 140, y: 210, w: 800, h: 780};
const SX = CARD.x + CARD.w / 2; // stage centre
const SY = CARD.y + CARD.h / 2;
const Card: React.FC<{children: React.ReactNode; bg?: string; w?: number; h?: number; over?: React.ReactNode}> = ({children, bg = INK, w = CARD.w, h = CARD.h, over}) => (
  <div style={{position: 'absolute', left: SX - w / 2, top: SY - h / 2, width: w, height: h, borderRadius: 34, overflow: 'hidden', background: bg, boxShadow: '0 24px 50px rgba(40,30,80,.22)'}}>
    {children}
    <Mesh />
    {over}
  </div>
);
const Meme: React.FC<{src: string; at: number; len: number; from?: number; pos?: string}> = ({src, at, len, from = 0, pos = 'center'}) => (
  <Sequence from={sec(toNew(at))} durationInFrames={sec(toNew(at + len) - toNew(at))} layout="none">
    <AbsoluteFill style={{filter: 'saturate(.95) contrast(1.04)'}}>
      <OffthreadVideo src={staticFile(`media/${src}.mp4`)} startFrom={sec(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
    </AbsoluteFill>
  </Sequence>
);

/* ───────── caption rows (words land instantly, highlight in brand purple) ───────── */
const norm = (w: string) => w.replace(/[«»،,.؟?:!؛"'…ـ]/g, '');
type Row = {ws: Word[]; size: number; bold?: boolean};
const rowAt = (r: Row) => r.ws[0].t - 0.02;
let measureCtx: CanvasRenderingContext2D | null = null;
const AVAIL = W - cfg.captionRight - cfg.captionLeft;
const fitSize = (r: Row) => {
  if (typeof document === 'undefined') return r.size;
  measureCtx = measureCtx ?? document.createElement('canvas').getContext('2d');
  if (!measureCtx) return r.size;
  measureCtx.font = `${r.size}px "${AR}"`;
  const gap = r.size * 0.24 * (r.ws.length - 1);
  const w = r.ws.reduce((n, x) => n + measureCtx!.measureText(x.w).width, 0) + gap + r.size * 0.32;
  return w > AVAIL ? Math.floor(r.size * (AVAIL / w)) : r.size;
};
const BandRow: React.FC<{t: number; r: Row; hl: string[]; color: string; band?: string; accent: string}> = ({t, r, hl, color, band, accent}) => {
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
const groupRows = (g: number): Row[] => [
  ...GROUPS[g].small.map((r) => ({ws: toWords(r), size: cfg.smallSize})),
  ...GROUPS[g].big.map((r) => ({ws: toWords(r), size: cfg.bigSize, bold: true})),
];
const rowTimes = () => GROUPS.flatMap((_, g) => groupRows(g).map(rowAt));
const Captions: React.FC = () => {
  const t = useT();
  const g = GROUPS.findIndex((_, i) => t >= gStart(i) && t < gEnd(i));
  if (g < 0) return null;
  const d = GROUPS[g];
  return (
    <div style={{position: 'absolute', right: cfg.captionRight, left: cfg.captionLeft, top: cfg.captionTop, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12}}>
      {groupRows(g).map((r, i) => (
        <BandRow key={i} t={t} r={r} hl={d.hl} color={d.light ? C.light : C.text} band={d.band ? hexA(B.purple, 0.2) : undefined} accent={d.light ? B.lilac : C.accent} />
      ))}
    </div>
  );
};

/* ───────── ink kit (stroke draws on at 12fps, flat fills land when the line closes) ───────── */
const drawK = (t: number, at: number, d = 0.5) => clamp((q12(t) - at) / d);
const Ink: React.FC<{d: string; t: number; at: number; dur?: number; w?: number; fill?: string; color?: string}> = ({d, t, at, dur = 0.45, w = 7, fill = 'none', color = INK}) => {
  if (t < at) return null;
  const k = drawK(t, at, dur);
  return <path d={d} fill={fill} fillOpacity={k >= 1 ? 1 : 0} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />;
};
const Boil: React.FC<{t: number; seed: string; children: React.ReactNode; a?: number}> = ({t, seed, children, a = 1.6}) => {
  const n = Math.floor(t * 12);
  return <g transform={`translate(${(random(seed + 'x' + n) - 0.5) * a} ${(random(seed + 'y' + n) - 0.5) * a})`}>{children}</g>;
};
const Disc: React.FC<{t: number; at: number; color: string; r?: number; cx?: number; cy?: number}> = ({t, at, color, r = 370, cx = SX, cy = SY}) => {
  const k = p(q12(t), at, 0.35, pop);
  return <circle cx={cx} cy={cy} r={r * k} fill={color} />;
};
/** an item that pops in (overshoot, stepped at 12fps) */
const Pop: React.FC<{t: number; at: number; x: number; y: number; s?: number; children: React.ReactNode; rot?: number}> = ({t, at, x, y, s = 1, children, rot = 0}) => {
  const k = p(q12(t), at, 0.3, pop);
  if (t < at) return null;
  return <g transform={`translate(${x} ${y}) scale(${s * k}) rotate(${rot})`}>{children}</g>;
};
const Label: React.FC<{t: number; at: number; x: number; y: number; text: string; color?: string; size?: number; font?: string}> = ({t, at, x, y, text, color = INK, size = 64, font = AR}) =>
  q12(t) >= at ? (
    <text x={x} y={y} fontFamily={font} fontSize={size} fill={color} textAnchor="middle" direction="rtl" wordSpacing="0.28em" style={{WebkitTextStroke: font === AR ? `1.4px ${color}` : undefined}} fontWeight={font === SANS ? 700 : undefined}>
      {text}
    </text>
  ) : null;
const Stamp: React.FC<{t: number; at: number; x: number; y: number; text: string; w?: number; color?: string; rot?: number; size?: number}> = ({t, at, x, y, text, w = 360, color = B.purple, rot = -10, size = 92}) => {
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
const Sparkle: React.FC<{t: number; at: number; x: number; y: number; r?: number; c?: string}> = ({t, at, x, y, r = 26, c = B.lilac}) => {
  if (q12(t) < at) return null;
  const s = 0.8 + 0.25 * Math.sin(q12(t) * 9 + x);
  return <path transform={`translate(${x} ${y}) scale(${s})`} d={`M0 ${-r} Q${r * 0.18} ${-r * 0.18} ${r} 0 Q${r * 0.18} ${r * 0.18} 0 ${r} Q${-r * 0.18} ${r * 0.18} ${-r} 0 Q${-r * 0.18} ${-r * 0.18} 0 ${-r} Z`} fill={c} stroke={INK} strokeWidth={4} />;
};
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

/* ───────── drawings ───────── */
const Calendar: React.FC<{t: number; at: number; label: string}> = ({t, at, label}) => (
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
const Megaphone: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="mega">
    <Ink t={t} at={at} d="M-170 -50 L20 -150 L20 150 L-170 50 Z" fill={C.fill} w={9} />
    <Ink t={t} at={at + 0.1} d="M-230 -55 H-170 V55 H-230 Z" fill={B.purple} w={9} />
    <Ink t={t} at={at + 0.15} d="M-150 50 L-120 160 H-70 L-95 62" fill={C.fill} w={9} />
    <Ink t={t} at={at + 0.3} d="M70 -80 Q120 0 70 80" w={10} dur={0.2} />
    <Ink t={t} at={at + 0.4} d="M120 -130 Q200 0 120 130" w={10} dur={0.2} />
    <Ink t={t} at={at + 0.5} d="M170 -180 Q280 0 170 180" w={10} dur={0.2} />
  </Boil>
);
const Building: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="bld">
    <Ink t={t} at={at} d="M-60 110 V-120 H60 V110 Z" fill={C.fill} w={7} />
    <Ink t={t} at={at + 0.05} d="M-110 110 V-40 H-60 V110 Z M60 110 V-10 H110 V110 Z" fill={B.lilac} w={7} />
    <Ink t={t} at={at + 0.2} d="M-34 -90 h22 v22 h-22 Z M12 -90 h22 v22 h-22 Z M-34 -40 h22 v22 h-22 Z M12 -40 h22 v22 h-22 Z M-34 10 h22 v22 h-22 Z M12 10 h22 v22 h-22 Z M-14 70 h28 v40 h-28 Z" fill={B.purple} w={5} />
    <Ink t={t} at={at + 0.2} d="M-130 110 H130" w={8} />
  </Boil>
);
const Samosa: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="sam">
    <Ink t={t} at={at} d="M-120 80 L0 -110 L120 80 Q0 110 -120 80 Z" fill="#E8B866" w={8} />
    <Ink t={t} at={at + 0.15} d="M-40 70 L0 -110 M-60 40 l20 -4 M60 50 l-14 -10" w={6} color="#9A6A2A" />
    <Ink t={t} at={at + 0.25} d="M-10 20 l0.1 0 M30 40 l0.1 0 M10 60 l0.1 0" w={12} color="#9A6A2A" dur={0.1} />
  </Boil>
);
const Jalabiya: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="jal">
    <Ink t={t} at={at} d="M-40 -120 Q0 -96 40 -120 L120 -70 L96 -20 L64 -40 L84 120 H-84 L-64 -40 L-96 -20 L-120 -70 Z" fill={B.purple} w={7} />
    <Ink t={t} at={at + 0.2} d="M-20 -110 L0 -70 L20 -110 M0 -70 V40 M-60 90 H60" w={6} color={B.lilac} />
    <Sparkle t={t} at={at + 0.3} x={110} y={-110} r={20} />
  </Boil>
);
const Steak: React.FC<{t: number; at: number; temp: number}> = ({t, at, temp}) => (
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
const TILES: {x: number; y: number}[] = [
  {x: SX + 150, y: SY - 150},
  {x: SX - 150, y: SY - 150},
  {x: SX + 150, y: SY + 150},
  {x: SX - 150, y: SY + 150},
];
const Tile: React.FC<{t: number; at: number; i: number; children: React.ReactNode}> = ({t, at, i, children}) => (
  <Pop t={t} at={at} x={TILES[i].x} y={TILES[i].y}>
    <rect x={-130} y={-130} width={260} height={260} rx={40} fill={C.fill} stroke={INK} strokeWidth={6} />
    <g transform="scale(0.85)">{children}</g>
  </Pop>
);
const REEL = ['عقار', 'سمبوسة', 'جلابيات', 'قهوة', 'عطور', 'حلا', 'ترفيه', 'أعلاف'];
const TrelloReel: React.FC<{t: number; at: number; spin: number; stop: number}> = ({t, at, spin, stop}) => {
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
const Board: React.FC<{t: number; at: number; count: number}> = ({t, at, count}) => {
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
const Tag: React.FC<{t: number; at: number; name: string; role?: string}> = ({t, at, name, role}) => {
  const k = p(q12(t), at + 0.08, 0.28, pop);
  if (k <= 0) return null;
  return (
    <div dir="rtl" style={{position: 'absolute', right: 26, bottom: 26, background: B.lilac, border: `5px solid ${INK}`, borderRadius: 20, padding: '4px 30px 14px', transform: `scale(${k}) rotate(-2deg)`, transformOrigin: '100% 100%', boxShadow: `8px 8px 0 ${INK}`}}>
      <div style={{fontFamily: AR, fontSize: 64, color: INK, WebkitTextStroke: `1.6px ${INK}`, lineHeight: 1.25}}>{name}</div>
      {role && <div style={{fontFamily: AR, fontSize: 36, color: B.purple, lineHeight: 1.1}}>{role}</div>}
    </div>
  );
};
const CW = CARD.w;
const CH = CARD.h;
const Photo: React.FC<{t: number; at: number; src: string; pos?: string; name?: string; role?: string; tagAt?: number; children?: React.ReactNode; extra?: React.ReactNode}> = ({t, at, src, pos = '50% 35%', name, role, tagAt, children, extra}) => {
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
const Note: React.FC<{t: number; at: number}> = ({t, at}) =>
  q12(t) >= at ? (
    <div style={{position: 'absolute', left: 30, top: 30, width: 250, height: 330, background: '#fff', padding: 8, border: `4px solid ${INK}`, borderRadius: 8, transform: 'rotate(-8deg)', boxShadow: `6px 6px 0 ${INK}`}}>
      <Img src={staticFile('team-src/mustafa-note.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
  ) : null;
/** a grid of polaroids popping in (team walls) */
const Wall: React.FC<{t: number; at: number; list: string[]; cols: number; tw: number; th: number; step?: number; gap?: number; cy?: number}> = ({t, at, list, cols, tw, th, step = 0.09, gap = 22, cy = SY}) => {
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
const ALL = ['abu-abdulmohsen', 'aziz', 'shumookh', 'ahmad-approvals', 'ahmad-designer-2', 'ruba-designer', 'shahad', 'rahaf', 'muath', 'lulu', 'emad-2', 'mutawa', 'masri', 'mustafa', 'manager-mohammed', 'murad'];

/* ───────── more drawings ───────── */
const Bubble: React.FC<{t: number; at: number; x: number; y: number; text: string; w?: number; size?: number; fill?: string; color?: string; tail?: 'l' | 'r'}> = ({t, at, x, y, text, w = 380, size = 44, fill = C.light, color = INK, tail = 'r'}) => (
  <Pop t={t} at={at} x={x} y={y}>
    <path d={rr(-w / 2, -size * 0.95, w, size * 1.9, 26)} fill={fill} stroke={INK} strokeWidth={5} />
    <path d={tail === 'r' ? `M${w / 2 - 50} ${size * 0.92} l30 34 l-2 -34` : `M${-w / 2 + 50} ${size * 0.92} l-30 34 l2 -34`} fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <text x={0} y={size * 0.34} fontFamily={AR} fontSize={size} fill={color} textAnchor="middle" direction="rtl" wordSpacing="0.28em">
      {text}
    </text>
  </Pop>
);
const Phone: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="ph">
    <Ink t={t} at={at} d={rr(-160, -290, 320, 580, 46)} fill={INK} w={8} />
    <Ink t={t} at={at + 0.1} d={rr(-136, -250, 272, 500, 26)} fill={C.fill} w={5} />
    <Ink t={t} at={at + 0.2} d="M-40 -270 H40" w={8} color={B.lilac} />
  </Boil>
);
const Menu: React.FC<{n: string}> = ({n}) => (
  <g>
    <path d={rr(-95, -130, 190, 260, 16)} fill={C.fill} stroke={INK} strokeWidth={6} />
    <path d="M-79 -130 H79 Q95 -130 95 -114 V-74 H-95 V-114 Q-95 -130 -79 -130 Z" fill={B.purple} stroke={INK} strokeWidth={6} />
    <text x={0} y={-86} fontFamily={AR} fontSize={36} fill={C.light} textAnchor="middle" direction="rtl" wordSpacing="0.28em">منيو</text>
    <path d="M-60 -30 H60 M-60 10 H40 M-60 50 H60 M-60 90 H20" stroke={hexA(INK, 0.35)} strokeWidth={10} strokeLinecap="round" />
    <circle cx={60} cy={96} r={26} fill={B.lilac} stroke={INK} strokeWidth={4} />
    <text x={60} y={108} fontFamily={SANS} fontWeight={700} fontSize={34} fill={INK} textAnchor="middle">{n}</text>
  </g>
);
const Drumstick: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="drm">
    <Ink t={t} at={at} d="M-70 30 Q-120 -40 -60 -90 Q0 -130 50 -70 Q80 -30 40 20 Q10 40 -20 50 Q-50 60 -70 30 Z" fill="#D9944A" w={7} />
    <Ink t={t} at={at + 0.1} d="M20 30 L80 90" w={22} color={INK} />
    <Ink t={t} at={at + 0.1} d="M20 30 L80 90" w={12} color={C.fill} />
    <Ink t={t} at={at + 0.15} d="M74 100 a14 14 0 1 1 18 -18 a14 14 0 1 1 -18 18" fill={C.fill} w={5} />
  </Boil>
);
const Meat: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="mt">
    <Ink t={t} at={at} d="M-100 10 Q-110 -70 -20 -80 Q80 -90 96 -10 Q104 70 0 70 Q-92 80 -100 10 Z" fill="#B5543A" w={7} />
    <Ink t={t} at={at + 0.12} d="M-60 -16 Q-16 -44 36 -26 M-50 26 Q0 0 50 16" w={6} color="#F1C6AE" />
  </Boil>
);
const Store: React.FC<{t: number; at: number}> = ({t, at}) => (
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
const Cake: React.FC<{t: number; at: number}> = ({t, at}) => (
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
const Cup: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="cup">
    <Ink t={t} at={at} d="M-110 -60 H110 L90 120 Q86 150 56 150 H-56 Q-86 150 -90 120 Z" fill={C.fill} w={8} />
    <Ink t={t} at={at + 0.1} d="M108 -20 Q170 -20 166 30 Q162 80 98 80" w={9} />
    <Ink t={t} at={at + 0.15} d="M-84 0 H84" w={12} color={B.purple} />
    <Ink t={t} at={at + 0.25} d="M-40 -90 Q-60 -130 -40 -170 M10 -90 Q-10 -140 10 -190 M60 -90 Q40 -130 60 -170" w={7} color={hexA(INK, 0.6)} />
  </Boil>
);
const Sack: React.FC<{t: number; at: number}> = ({t, at}) => (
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
const NameCard: React.FC<{t: number; at: number; x: number; y: number; name: string; rot?: number; crown?: number}> = ({t, at, x, y, name, rot = 0, crown}) => (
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
const Bulb: React.FC<{t: number; at: number; x: number; y: number; lit: number}> = ({t, at, x, y, lit}) => {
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
const Trophy: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="tro">
    <Ink t={t} at={at} d="M-130 -200 H130 Q130 -20 0 20 Q-130 -20 -130 -200 Z" fill="#F2C14E" w={9} />
    <Ink t={t} at={at + 0.1} d="M-130 -160 Q-220 -160 -200 -90 Q-180 -40 -100 -40 M130 -160 Q220 -160 200 -90 Q180 -40 100 -40" w={10} />
    <Ink t={t} at={at + 0.15} d="M-24 20 H24 V100 H-24 Z" fill="#E2A72E" w={8} />
    <Ink t={t} at={at + 0.2} d={rr(-110, 100, 220, 70, 12)} fill={INK} w={8} />
    <Ink t={t} at={at + 0.3} d="M-60 -150 Q-60 -60 -10 -30" w={10} color="#FFF1C0" />
  </Boil>
);
const Plane: React.FC = () => (
  <g>
    <path d="M-80 0 L60 -14 Q100 -14 100 0 Q100 14 60 14 L-80 0 Z" fill={C.fill} stroke={INK} strokeWidth={6} />
    <path d="M10 -8 L-30 -80 L-6 -80 L40 -10 Z M10 8 L-30 80 L-6 80 L40 10 Z" fill={B.purple} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-70 -2 L-96 -40 L-80 -40 L-50 -4 Z" fill={B.purple} stroke={INK} strokeWidth={5} />
  </g>
);

/* ───────── scenes on the left stage ───────── */
type Scene = {a: number; b: number; card?: boolean; el: (t: number) => React.ReactNode};
const QMarks: React.FC<{t: number; at: number; disc?: string}> = ({t, at, disc = B.purple}) => (
  <g>
    <Disc t={t} at={at} color={disc} />
    <Label t={t} at={at + 0.06} x={SX} y={SY + 90} text="؟" size={300} color={C.light} />
    <Label t={t} at={at + 0.3} x={SX - 200} y={SY - 60} text="؟" size={150} color={B.lilac} />
    <Label t={t} at={at + 0.48} x={SX + 210} y={SY - 10} text="؟" size={120} color={B.lilac} />
  </g>
);
const ST: Scene[] = [
  /* ═════ part 1 ═════ */
  {a: 0, b: 3.7, el: (t) => (
    <g>
      <Disc t={t} at={0.02} color={B.purple} />
      {t < 2.2 && <g transform={`translate(${SX} ${SY + 20})`}><Calendar t={t} at={0.3} label="2026" /></g>}
      {t >= 2.2 && <g transform={`translate(${SX + 20} ${SY})`}><Megaphone t={t} at={2.24} /></g>}
      <Sparkle t={t} at={2.96} x={SX - 250} y={SY - 230} />
      <Sparkle t={t} at={3.04} x={SX + 270} y={SY + 220} r={20} />
      <Label t={t} at={2.96} x={SX} y={SY + 320} text="وكالة تسويق" color={C.light} size={60} />
    </g>
  )},
  {a: 3.7, b: 10.36, el: (t) => (
    <g>
      <Disc t={t} at={3.72} color={B.lilac} />
      {q12(t) < 5.7 && <Label t={t} at={3.84} x={SX} y={SY + 34} text="؟" size={260} color={B.purple} />}
      <Tile t={t} at={5.7} i={0}><Building t={t} at={5.72} /></Tile>
      <Tile t={t} at={6.46} i={1}><Samosa t={t} at={6.48} /></Tile>
      <Tile t={t} at={7.42} i={2}><Jalabiya t={t} at={7.44} /></Tile>
      <Tile t={t} at={8.66} i={3}><Steak t={t} at={8.68} temp={p(q12(t), 9.3, 0.55)} /></Tile>
    </g>
  )},
  {a: 10.36, b: 11.7, el: (t) => <QMarks t={t} at={10.38} />},
  {a: 11.7, b: 13.5, card: true, el: () => <Card><Meme src="think" at={11.7} len={1.85} pos="50% 35%" /></Card>},
  {a: 13.5, b: BRAND_AT, el: (t) => (
    <g>
      <Disc t={t} at={13.52} color={B.lilac} r={390} />
      <TrelloReel t={t} at={13.54} spin={14.4} stop={15.78} />
    </g>
  )},
  {a: BRAND_END, b: 25.1, card: true, el: (t) => <LogoWall t={t} at={21.36} stampAt={24.24} />},
  {a: 25.1, b: 28.5, el: (t) => (
    <g>
      <Disc t={t} at={25.12} color={B.purple} r={400} />
      <Board t={t} at={25.5} count={21} />
      {q12(t) >= 25.84 && (
        <text x={SX} y={SY + 330} fontFamily={SANS} fontWeight={700} fontSize={80} fill={C.light} textAnchor="middle">
          +{Math.round(2240 * p(q12(t), 25.84, 1.4, (x) => x))}
        </text>
      )}
    </g>
  )},
  {a: 28.5, b: 32.42, el: (t) => (
    <g>
      <Disc t={t} at={28.52} color={B.lilac} r={400} />
      <g transform={`translate(${SX} ${SY})`}>
        <Boil t={t} seed="art">
          <Ink t={t} at={28.6} d={rr(-210, -250, 420, 500, 20)} fill={C.fill} w={8} />
          <Ink t={t} at={28.75} d="M-150 -170 H150 M-150 -110 H90 M-150 140 H60" w={14} color={B.lilac} />
          <Ink t={t} at={28.8} d="M-100 30 a60 60 0 1 0 0.1 0" fill={B.purple} w={6} />
          <Ink t={t} at={28.9} d="M40 -30 h100 v100 h-100 Z" fill={INK} w={6} />
        </Boil>
      </g>
      {q12(t) >= 29.2 && (
        <text x={SX} y={SY - 300} fontFamily={SANS} fontWeight={700} fontSize={84} fill={B.purple} textAnchor="middle">
          +{Math.round(460 * p(q12(t), 29.2, 1.2, (x) => x))}
        </text>
      )}
      {[[SX - 120, SY - 170, -12], [SX + 140, SY - 60, 9], [SX - 90, SY + 60, -6], [SX + 110, SY + 190, 12], [SX - 150, SY + 250, -15]].map(([x, y, r], i) => (
        <Stamp key={i} t={t} at={30.76 + i * 0.2} x={x} y={y} rot={r} text="تعديل" w={330} size={70} color={i % 2 ? INK : B.purple} />
      ))}
    </g>
  )},
  {a: 32.42, b: 35.76, el: (t) => (
    <g>
      <Disc t={t} at={32.44} color={B.purple} r={400} />
      <g transform={`translate(${SX} ${SY + 10})`}><Phone t={t} at={32.5} /></g>
      <Bubble t={t} at={33.84} x={SX + 20} y={SY - 130} text="العميل:" w={260} size={40} fill={B.lilac} />
      <Bubble t={t} at={34.64} x={SX - 10} y={SY + 20} text="عندي تعديل بسيط" w={470} size={46} />
      {q12(t) >= 35.04 && <Ink t={t} at={35.04} dur={0.3} d={`M${SX - 210} ${SY + 70} Q${SX - 150} ${SY + 50} ${SX - 90} ${SY + 70} Q${SX - 30} ${SY + 90} ${SX + 30} ${SY + 70}`} w={8} color="#E04A3A" />}
      <Sparkle t={t} at={35.1} x={SX + 250} y={SY - 230} r={22} />
    </g>
  )},
  {a: 35.76, b: 38.44, card: true, el: () => <Card><Meme src="monkey" at={35.76} len={2.7} from={0.2} /></Card>},
  {a: 38.44, b: 44.76, card: true, el: (t) => (
    <Photo t={t} at={38.44} src="muath-ahmad" pos="100% 50%" name="أحمد ومعاذ" role="خبراء العقار" tagAt={39.4}>
      <Stamp t={t} at={43.84} x={CW / 2} y={150} text="فرص!" w={300} rot={-9} />
    </Photo>
  )},
  {a: 44.76, b: 49.0, card: true, el: (t) => (
    <>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Disc t={t} at={44.78} color={B.lilac} r={400} />
      {q12(t) < 46.6 && <Label t={t} at={45.84} x={SX} y={SY - 130} text="آخ!" size={140} color={B.purple} />}
      {[[-210, -10], [0, 0], [210, 10]].map(([dx, r], i) => (
        <Pop key={i} t={t} at={[47.72, 48.0, 48.4][i]} x={SX + dx} y={SY + 150} rot={r}><Menu n={String(i + 1)} /></Pop>
      ))}
    </svg>
    {(() => {
      const k = p(q12(t), 46.6, 0.3, pop);
      return k > 0 ? (
        <div style={{position: 'absolute', left: SX - 130, top: SY - 290, width: 260, height: 260, borderRadius: 130, background: '#fff', border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k})`}}>
          <Img src={staticFile('logo/reef.png')} style={{maxWidth: 190, maxHeight: 170}} />
        </div>
      ) : null;
    })()}
    </>
  )},
  {a: 49.0, b: 50.92, el: (t) => (
    <g>
      <Disc t={t} at={49.02} color={B.purple} r={400} />
      <Pop t={t} at={49.04} x={SX} y={SY}>
        <circle r={290} fill={C.light} stroke={INK} strokeWidth={8} />
        <circle r={240} fill="none" stroke={hexA(INK, 0.15)} strokeWidth={4} />
      </Pop>
      <Ink t={t} at={49.3} dur={0.3} d={`M${SX} ${SY - 270} V${SY + 270}`} w={10} color={B.purple} />
      <g transform={`translate(${SX + 130} ${SY})`}><Drumstick t={t} at={49.56} /></g>
      <g transform={`translate(${SX - 130} ${SY}) scale(0.95)`}><Meat t={t} at={50.16} /></g>
    </g>
  )},
  {a: 50.92, b: 53.32, el: (t) => (
    <g>
      <Disc t={t} at={50.94} color={B.lilac} r={400} />
      <g transform={`translate(${SX} ${SY + 20})`}><Store t={t} at={50.98} /></g>
      <Stamp t={t} at={52.28} x={SX + 40} y={SY + 290} text="فرع جديد؟" w={400} size={76} rot={-7} />
    </g>
  )},
  {a: 53.32, b: 57.16, el: (t) => (
    <g>
      <Disc t={t} at={53.34} color={B.purple} r={400} />
      <g transform={`translate(${SX} ${SY + 40})`}><Cake t={t} at={53.4} /></g>
      <Sparkle t={t} at={54.6} x={SX - 240} y={SY - 200} />
      <Sparkle t={t} at={54.7} x={SX + 250} y={SY - 140} r={20} />
      <Stamp t={t} at={56.4} x={SX} y={SY + 290} text="توجّه فني" w={420} size={78} rot={-6} color={INK} />
    </g>
  )},
  {a: 57.16, b: 59.46, el: (t) => (
    <g>
      <Disc t={t} at={57.18} color={B.lilac} r={400} />
      <g transform={`translate(${SX - 40} ${SY + 60})`}><Cup t={t} at={57.24} /></g>
      {['Z', 'z', 'z'].map((z, i) => {
        const k = p(t, 58.32 + i * 0.25, 0.8);
        return k > 0 ? (
          <text key={i} x={SX + 150 + i * 60} y={SY - 120 - i * 70 - k * 20} fontFamily={SANS} fontWeight={700} fontSize={90 - i * 18} fill={B.purple} opacity={Math.min(1, k * 3)}>
            {z}
          </text>
        ) : null;
      })}
    </g>
  )},
  {a: 59.46, b: 61.0, card: true, el: () => <Card><Meme src="shock" at={59.46} len={1.6} pos="50% 30%" /></Card>},
  {a: 61.0, b: 62.38, el: (t) => (
    <g>
      <QMarks t={t} at={61.02} />
      <Label t={t} at={61.52} x={SX} y={SY + 320} text="أراسكو" size={70} color={C.light} />
    </g>
  )},
  {a: 62.38, b: P2, el: (t) => (
    <g>
      <Disc t={t} at={62.4} color={B.lilac} r={400} />
      <g transform={`translate(${SX} ${SY + 10})`}><Sack t={t} at={62.44} /></g>
      <Sparkle t={t} at={63.84} x={SX - 250} y={SY - 240} />
      <Sparkle t={t} at={64.0} x={SX + 260} y={SY - 200} r={20} />
      <Stamp t={t} at={65.24} x={SX} y={SY - 280} text="حتى بالأعلاف!" w={520} size={70} rot={-6} />
    </g>
  )},
  /* ═════ part 2: the team ═════ */
  {a: P2, b: a2(2.26), card: true, el: (t) => (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><Disc t={t} at={P2 + 0.05} color={B.purple} r={400} /></svg>
      <Wall t={t} at={a2(0.3)} list={['abu-abdulmohsen', 'shumookh', 'ahmad-approvals', 'shahad', 'muath', 'mustafa']} cols={3} tw={210} th={270} step={0.13} />
    </>
  )},
  {a: a2(2.26), b: a2(7.26), card: true, el: (t) => (
    <Photo t={t} at={a2(2.26)} src="abu-abdulmohsen" pos="40% 40%" name="عبدالله" role="صاحب التوجهات السريعة">
      <Stamp t={t} at={a2(5.8)} x={CW / 2} y={140} text="أبيه الحين!" w={440} size={78} rot={-8} />
    </Photo>
  )},
  {a: a2(7.26), b: a2(10.18), card: true, el: (t) => (
    <Photo t={t} at={a2(7.26)} src="aziz" pos="50% 40%" name="عبدالعزيز" role="حلقة الوصل">
      {['عبدالله: العميل يبي كذا', 'شموخ أرسلي البريف', 'وش صار على المؤثرين؟'].map((m, i) => (
        <Bubble key={i} t={t} at={a2(8.32 + i * 0.28)} x={250 + (i % 2) * 40} y={80 + i * 108} text={m} w={440} size={34} fill="#DCF8C6" tail="l" />
      ))}
      <Pop t={t} at={a2(9.32)} x={CW - 70} y={70}>
        <circle r={52} fill="#E04A3A" stroke={INK} strokeWidth={5} />
        <text y={14} fontFamily={SANS} fontWeight={700} fontSize={40} fill="#fff" textAnchor="middle">99+</text>
      </Pop>
    </Photo>
  )},
  {a: a2(10.18), b: a2(12.94), card: true, el: (t) => (
    <Photo t={t} at={a2(10.18)} src="shumookh" pos="50% 40%" name="شموخ" role="مديرة القسم الإبداعي">
      <Bubble t={t} at={a2(11.04)} x={300} y={100} text="أحمد خلصت التصاميم؟" w={460} size={36} />
      <Bubble t={t} at={a2(11.5)} x={430} y={225} text="ريبو وش صار على الموشن؟" w={480} size={36} />
      <Bubble t={t} at={a2(12.0)} x={320} y={350} text="روبى وش صار على المنيو؟" w={460} size={36} />
    </Photo>
  )},
  {a: a2(12.94), b: a2(16.5), card: true, el: (t) => (
    <Photo t={t} at={a2(12.94)} src="ahmad-approvals" pos="50% 30%" name="أحمد" role="ملك الاعتمادات">
      <Stamp t={t} at={a2(14.36)} x={260} y={140} text="معتمد؟" w={300} size={74} rot={-10} />
      <Stamp t={t} at={a2(15.56)} x={540} y={290} text="أكيد معتمد؟" w={420} size={70} rot={8} color={INK} />
    </Photo>
  )},
  {a: a2(16.5), b: a2(19.1), card: true, el: (t) => (
    <Photo t={t} at={a2(16.5)} src="ahmad-designer-2" pos="50% 4%" name="ريبو" role="موسوعة المقاسات">
      {[[150, 150, 200, 200, '1:1', 17.6], [430, 120, 150, 266, '9:16', 17.85], [650, 190, 230, 130, '16:9', 18.1]].map(([x, y, w, h, l, at], i) => (
        <Pop key={i} t={t} at={a2(at as number)} x={x as number} y={y as number}>
          <rect x={-(w as number) / 2} y={-(h as number) / 2} width={w as number} height={h as number} rx={10} fill={hexA(B.lilac, 0.35)} stroke={B.lilac} strokeWidth={8} strokeDasharray="18 10" />
          <text y={16} fontFamily={SANS} fontWeight={700} fontSize={46} fill={C.light} textAnchor="middle" stroke={INK} strokeWidth={2}>{l}</text>
        </Pop>
      ))}
    </Photo>
  )},
  {a: a2(19.1), b: a2(21.42), card: true, el: (t) => (
    <Photo t={t} at={a2(19.1)} src="rahaf-2" pos="50% 35%">
      <Bubble t={t} at={a2(20.04)} x={CW / 2} y={110} text="ممكن نسخة ثانية؟" w={480} size={48} fill={B.lilac} />
    </Photo>
  )},
  {a: a2(21.42), b: a2(24.3), card: true, el: (t) => (
    <Photo t={t} at={a2(21.42)} src="ruba-designer" pos="50% 40%" name="ربى" role="الجندي المجهول">
      {[0, 1, 2].map((i) => (
        <Pop key={i} t={t} at={a2(22.4 + i * 0.16)} x={170 + i * 90} y={120 + i * 40} rot={-8 + i * 7}>
          <path d={rr(-110, -40, 220, 80, 12)} fill={C.fill} stroke={INK} strokeWidth={5} />
          <rect x={-80} y={-12} width={110 - i * 20} height={14} rx={7} fill={B.purple} />
        </Pop>
      ))}
      <Stamp t={t} at={a2(23.52)} x={560} y={170} text="عندها" w={280} size={78} rot={9} />
    </Photo>
  )},
  {a: a2(24.3), b: a2(27.02), card: true, el: (t) => (
    <Photo t={t} at={a2(24.3)} src="shahad" pos="50% 40%" name="شهد" role="ممثلة قارة عنيزة">
      <Pop t={t} at={a2(25.76)} x={180} y={150}>
        <path d="M0 70 Q-70 -10 -60 -50 A60 60 0 1 1 60 -50 Q70 -10 0 70 Z" fill="#E04A3A" stroke={INK} strokeWidth={6} />
        <circle cy={-48} r={24} fill={C.fill} stroke={INK} strokeWidth={5} />
      </Pop>
      <Stamp t={t} at={a2(26.12)} x={470} y={160} text="عنيزة" w={300} size={80} rot={-7} />
    </Photo>
  )},
  {a: a2(27.02), b: a2(30.26), card: true, el: (t) => (
    <Photo t={t} at={a2(27.02)} src="rahaf" pos="50% 40%" name="رهف" role="مسؤولة المشاريع والفعاليات">
      {['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس'].map((d, i) => {
        const x = CW - 100 - i * 150;
        return (
          <Pop key={d} t={t} at={a2(28.0 + i * 0.1)} x={x} y={110}>
            <path d={rr(-66, -60, 132, 120, 16)} fill={i === 4 ? B.lilac : C.fill} stroke={INK} strokeWidth={5} />
            <text y={14} fontFamily={AR} fontSize={36} fill={INK} textAnchor="middle" direction="rtl" wordSpacing="0.28em">{d}</text>
            {i < 4 && q12(t) >= a2(28.6 + i * 0.08) && <path d="M-22 34 l12 12 l26 -26" stroke="#2E9E5B" strokeWidth={7} fill="none" strokeLinecap="round" />}
          </Pop>
        );
      })}
      <Ink t={t} at={a2(29.36)} dur={0.25} d={`M${CW - 100 - 600 - 70} 50 L${CW - 100 - 600 + 70} 170 M${CW - 100 - 600 + 70} 50 L${CW - 100 - 600 - 70} 170`} w={14} color="#E04A3A" />
    </Photo>
  )},
  {a: a2(30.26), b: a2(34.34), card: true, el: (t) => (
    <Photo t={t} at={a2(30.26)} src="muath" pos="50% 40%" name="معاذ" role="مهندس العقود والربط">
      <Pop t={t} at={a2(31.36)} x={180} y={110}>
        <path d={rr(-130, -50, 260, 100, 18)} fill="#0C66E4" stroke={INK} strokeWidth={5} />
        <text y={16} fontFamily={SANS} fontWeight={700} fontSize={46} fill="#fff" textAnchor="middle">Trello</text>
      </Pop>
      <Pop t={t} at={a2(31.84)} x={600} y={110}>
        <path d={rr(-150, -50, 300, 100, 18)} fill={C.fill} stroke={INK} strokeWidth={5} />
        <text y={16} fontFamily={SANS} fontWeight={700} fontSize={46} fill={INK} textAnchor="middle">ChatGPT</text>
      </Pop>
      <Ink t={t} at={a2(32.0)} dur={0.35} d="M312 110 Q390 40 450 110" w={9} color={B.lilac} />
      <Label t={t} at={a2(33.44)} x={CW / 2} y={430} text="؟" size={240} color={B.lilac} />
    </Photo>
  )},
  {a: a2(34.34), b: a2(39.42), card: true, el: (t) => (
    <Photo t={t} at={a2(34.34)} src="lulu" pos="50% 35%" name="لولو" role="موسوعة القطاعات">
      {[[35.6, 0], [36.76, 1], [38.4, 2]].map(([at, i]) => (
        <Pop key={i} t={t} at={a2(at)} x={CW - 130 - i * 200} y={130} s={0.62} rot={-6 + i * 6}>
          <rect x={-130} y={-130} width={260} height={260} rx={40} fill={C.fill} stroke={INK} strokeWidth={8} />
          <g transform="scale(0.85)">
            {i === 0 && <Building t={t} at={a2(at)} />}
            {i === 1 && <Samosa t={t} at={a2(at)} />}
            {i === 2 && <Jalabiya t={t} at={a2(at)} />}
          </g>
        </Pop>
      ))}
    </Photo>
  )},
  {a: a2(39.42), b: a2(41.54), card: true, el: (t) => (
    <Photo t={t} at={a2(39.42)} src="emad-2" pos="50% 25%" name="عماد" role="حارس الميزانية">
      <Stamp t={t} at={a2(40.88)} x={CW / 2} y={130} text="ارفع على جسر!" w={540} size={70} rot={-7} />
    </Photo>
  )},
  {a: a2(41.54), b: a2(45.82), card: true, el: (t) => (
    <Photo t={t} at={a2(41.54)} src="mutawa" pos="50% 40%" name="أحمد المطوّع" role="خبير القهوة">
      <Pop t={t} at={a2(43.68)} x={170} y={170} rot={-8}>
        <path d="M-80 -110 H80 L96 120 Q96 140 76 140 H-76 Q-96 140 -96 120 Z" fill="#8B5A3C" stroke={INK} strokeWidth={6} />
        <path d="M-80 -110 L-60 -140 H60 L80 -110" fill="#6E4329" stroke={INK} strokeWidth={6} />
        <path d={rr(-60, -20, 120, 70, 10)} fill={B.lilac} stroke={INK} strokeWidth={4} />
        <text y={26} fontFamily={AR} fontSize={36} fill={INK} textAnchor="middle" direction="rtl" wordSpacing="0.28em">قهوة</text>
      </Pop>
      <Sparkle t={t} at={a2(44.72)} x={300} y={70} />
      <Sparkle t={t} at={a2(44.9)} x={60} y={40} r={20} />
    </Photo>
  )},
  {a: a2(45.82), b: a2(48.66), card: true, el: (t) => (
    <Photo t={t} at={a2(45.82)} src="masri" pos="50% 40%" name="محمد المصري">
      <Bubble t={t} at={a2(47.08)} x={230} y={120} text="اعملّي أهوه معاك!" w={480} size={48} fill={B.lilac} tail="l" />
    </Photo>
  )},
  {a: a2(48.66), b: a2(51.14), card: true, el: (t) => (
    <Photo t={t} at={a2(48.66)} src="mustafa" pos="50% 25%" name="مصطفى" role="رجل المهمات المستحيلة" extra={<Note t={t} at={a2(49.56)} />}>
      <Sparkle t={t} at={a2(50.24)} x={150} y={110} />
      <Sparkle t={t} at={a2(50.4)} x={640} y={170} r={20} />
    </Photo>
  )},
  {a: a2(51.14), b: a2(56.54), el: (t) => (
    <g>
      <Disc t={t} at={a2(51.16)} color={B.purple} r={400} />
      <NameCard t={t} at={a2(52.56)} x={SX + 170} y={SY - 60} name="رابعة" rot={6} />
      <NameCard t={t} at={a2(53.0)} x={SX - 170} y={SY - 60} name="لمى" rot={-6} />
      {q12(t) >= a2(53.88) && (
        <text x={SX} y={SY + 290} fontFamily={SANS} fontWeight={700} fontSize={110} fill={C.light} textAnchor="middle">
          +{Math.round(2800 * p(q12(t), a2(53.88), 1.4, (x) => x))}
        </text>
      )}
      <Label t={t} at={a2(55.08)} x={SX} y={SY + 360} text="إعلان بسنة وحدة" size={46} color={B.lilac} />
    </g>
  )},
  {a: a2(56.54), b: a2(58.54), card: true, el: () => <Card><Meme src="shock" at={a2(56.54)} len={2.05} pos="50% 30%" /></Card>},
  {a: a2(58.54), b: a2(60.38), el: (t) => (
    <g>
      <Disc t={t} at={a2(58.56)} color={B.lilac} r={400} />
      <NameCard t={t} at={a2(58.6)} x={SX + 170} y={SY - 20} name="رابعة" rot={6} crown={a2(59.2)} />
      <NameCard t={t} at={a2(58.66)} x={SX - 170} y={SY - 20} name="لمى" rot={-6} crown={a2(59.3)} />
      <Stamp t={t} at={a2(59.56)} x={SX} y={SY + 300} text="ما قصّروا" w={400} size={78} rot={-6} />
      <Sparkle t={t} at={a2(59.6)} x={SX - 330} y={SY - 260} />
      <Sparkle t={t} at={a2(59.7)} x={SX + 330} y={SY - 240} r={20} />
    </g>
  )},
  {a: a2(60.38), b: a2(64.02), card: true, el: (t) => (
    <Photo t={t} at={a2(60.38)} src="manager-mohammed" pos="50% 35%" name="محمد" role="مديرنا">
      <Stamp t={t} at={a2(61.56)} x={230} y={120} text="التقرير؟" w={300} size={70} rot={-9} />
      <Stamp t={t} at={a2(62.44)} x={560} y={220} text="كم صرفنا؟" w={350} size={66} rot={7} color={INK} />
      <Stamp t={t} at={a2(63.32)} x={290} y={330} text="كم بعنا؟" w={320} size={66} rot={-5} />
    </Photo>
  )},
  {a: a2(64.02), b: a2(67.18), el: (t) => (
    <g>
      <Disc t={t} at={a2(64.04)} color={INK} r={400} />
      {[-260, -130, 0, 130, 260].map((dx, i) => (
        <Bulb key={i} t={t} at={a2(64.1 + i * 0.06)} x={SX + dx} y={SY + (i % 2) * 70} lit={a2(65.28 + i * 0.2)} />
      ))}
    </g>
  )},
  {a: a2(67.18), b: P3, card: true, el: () => <Card><Meme src="think" at={a2(67.18)} len={2.7} pos="50% 35%" /></Card>},
  /* ═════ part 3 ═════ */
  {a: P3, b: a3(2.74), card: true, el: (t) => <Photo t={t} at={P3} src="new-office-2-open-space" pos="50% 50%" name="المكتب الجديد" tagAt={a3(1.44)} />},
  {a: a3(2.74), b: a3(4.14), card: true, el: (t) => (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><Disc t={t} at={a3(2.76)} color={B.lilac} r={400} /></svg>
      <Wall t={t} at={a3(2.8)} list={['shahad', 'muath', 'lulu', 'emad-2', 'mutawa', 'murad']} cols={3} tw={210} th={270} step={0.08} />
    </>
  )},
  {a: a3(4.14), b: a3(7.26), el: (t) => {
    const k = p(q12(t), a3(4.96), 1.0, inOut);
    const x = SX - 330 + 660 * k;
    const y = SY - 230 - Math.sin(k * Math.PI) * 90;
    return (
      <g>
        <Disc t={t} at={a3(4.16)} color={B.purple} r={400} />
        <NameCard t={t} at={a3(4.18)} x={SX} y={SY + 60} name="حبيب" rot={-4} />
        {q12(t) >= a3(4.96) && (
          <g>
            <path d={`M${SX - 330} ${SY - 230} Q${SX} ${SY - 420} ${x} ${y}`} fill="none" stroke={B.lilac} strokeWidth={6} strokeDasharray="14 14" />
            <g transform={`translate(${x} ${y}) rotate(${-20 + 40 * k})`}><Plane /></g>
          </g>
        )}
        <Sparkle t={t} at={a3(6.44)} x={SX - 260} y={SY + 220} />
        <Sparkle t={t} at={a3(6.6)} x={SX + 270} y={SY + 200} r={20} />
      </g>
    );
  }},
  {a: a3(7.26), b: a3(8.3), el: (t) => <QMarks t={t} at={a3(7.28)} />},
  {a: a3(8.3), b: a3(10.3), card: true, el: (t) => (
    <Photo t={t} at={a3(8.3)} src="murad" pos="50% 40%" name="مراد" role="طير شلوى" tagAt={a3(9.4)}>
      <Sparkle t={t} at={a3(9.4)} x={160} y={120} />
      <Sparkle t={t} at={a3(9.5)} x={640} y={180} r={22} />
    </Photo>
  )},
  {a: a3(10.3), b: a3(14.74), el: (t) => {
    const shake = q12(t) >= a3(13.84) ? Math.sin(q12(t) * 60) * 5 : 0;
    return (
      <g>
        <Disc t={t} at={a3(10.32)} color={B.purple} r={400} />
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <Ink key={i} t={t} at={a3(12.0)} dur={0.25} w={8} color={B.lilac} d={`M${SX + Math.cos(a) * 300} ${SY + Math.sin(a) * 300} L${SX + Math.cos(a) * (360 + (i % 2) * 30)} ${SY + Math.sin(a) * (360 + (i % 2) * 30)}`} />;
        })}
        <g transform={`translate(${SX} ${SY + 20}) rotate(${shake})`}><Trophy t={t} at={a3(10.34)} /></g>
        <Label t={t} at={a3(11.2)} x={SX} y={SY + 290} text="جايزة السنة" size={60} color={C.light} />
      </g>
    );
  }},
  {a: a3(14.74), b: a3(16.14), card: true, el: (t) => (
    <Photo t={t} at={a3(14.74)} src="abu-abdulmohsen" pos="40% 40%" name="أبو عبدالمحسن" role="جايزة السنة الكبرى" tagAt={a3(15.0)}>
      <Stamp t={t} at={a3(15.0)} x={CW / 2} y={130} text="الفائز!" w={300} size={84} rot={-8} />
      <Sparkle t={t} at={a3(15.1)} x={120} y={260} />
      <Sparkle t={t} at={a3(15.2)} x={680} y={250} r={22} />
    </Photo>
  )},
  {a: a3(16.14), b: a3(20.78), card: true, el: (t) => (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Disc t={t} at={a3(16.16)} color={B.lilac} r={400} />
      </svg>
      <Wall t={t} at={a3(17.48)} list={ALL.slice(0, 12)} cols={4} tw={170} th={210} step={0.14} gap={18} />
    </>
  )},
  {a: a3(20.78), b: a3(22.02), card: true, el: (t) => <Photo t={t} at={a3(20.78)} src="muath-ahmad" pos="100% 50%" />},
  {a: a3(22.02), b: a3(23.7), card: true, el: (t) => <Photo t={t} at={a3(22.02)} src="rahaf-2" pos="50% 35%" />},
  {a: a3(23.7), b: a3(26.98), card: true, el: (t) => (
    <Photo t={t} at={a3(23.7)} src="ruba-designer" pos="50% 40%">
      {[[230, 130, -10], [560, 230, 8], [300, 360, -5]].map(([x, y, r], i) => (
        <Stamp key={i} t={t} at={a3(24.88 + i * 0.22)} x={x} y={y} rot={r} text="تعديل" w={300} size={70} color={i % 2 ? INK : B.purple} />
      ))}
    </Photo>
  )},
  {a: a3(26.98), b: FINAL_AT, card: true, el: (t) => (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Disc t={t} at={a3(27.0)} color={B.purple} r={420} />
      </svg>
      <Wall t={t} at={a3(27.1)} list={ALL} cols={4} tw={150} th={170} step={0.1} gap={16} />
    </>
  )},
];
const Stage: React.FC<{t: number}> = ({t}) => {
  const s = ST.find((x) => t >= x.a && t < x.b);
  if (!s) return null;
  return s.card ? <>{s.el(t)}</> : <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>{s.el(t)}</svg>;
};
const STAMPS = [24.24, 30.76, 31.0, 31.2, 31.4, 43.84, 52.28, 56.4, 65.24, a2(5.8), a2(14.36), a2(15.56), a2(23.52), a2(26.12), a2(29.36), a2(40.88), a2(59.56), a2(61.56), a2(62.44), a2(63.32), a3(15.0), a3(24.88), a3(25.1), a3(25.32)];

/* client logos land on a white card, stepped like cut paper */
const LOGOS = 'azdan refee kanaf finis quiet happytime naya maron sukoon cannol labka dia reef alawaly masla laheef arena hny tarkheem dulcia lilaki saj basateen mahshoma'.split(' ');
const LogoWall: React.FC<{t: number; at: number; stampAt: number}> = ({t, at, stampAt}) => {
  const tq = q12(t);
  const cols = 4;
  const tw = 176;
  const th = 118;
  return (
    <Card bg="#FFFFFF">
      <div style={{position: 'absolute', inset: 0, background: C.fill}} />
      {LOGOS.map((n, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const k = p(tq, at + (c + r) * 0.11, 0.3, pop);
        return (
          <div key={n} style={{position: 'absolute', left: 34 + c * (tw + 14), top: 40 + r * (th + 10), width: tw, height: th, borderRadius: 18, background: '#fff', border: `3px solid ${hexA(INK, 0.12)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k})`, opacity: k > 0 ? 1 : 0}}>
            <Img src={staticFile(`logo/${n}.png`)} style={{maxWidth: tw - 40, maxHeight: th - 36}} />
          </div>
        );
      })}
      {t >= stampAt - 0.5 && (
        <svg width={CARD.w} height={CARD.h} style={{position: 'absolute', inset: 0}}>
          <Stamp t={t} at={stampAt} x={CARD.w / 2} y={CARD.h / 2} text="سبع قطاعات" w={470} rot={-8} />
        </svg>
      )}
    </Card>
  );
};

/* ───────── brand moments: purple torn sheet rises, the Out Mark logo stamps in ───────── */
const TORN = (() => {
  let d = `M0 ${H + 40} L0 60`;
  for (let x = 0; x <= W; x += 40) d += ` L${x} ${60 + (random('torn' + x) - 0.5) * 42}`;
  return d + ` L${W} ${H + 40} Z`;
})();
const BrandScene: React.FC<{t: number; A: number; S: number; yearAt: number; year: string}> = ({t, A, S, yearAt, year}) => {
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
const Wipe: React.FC<{at: number; color: string}> = ({at, color}) => {
  const t = useT();
  const k = interpolate(q12(t), [at - 0.33, at, at + 0.33], [-1, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (k <= -1 || k >= 1) return null;
  return <AbsoluteFill style={{background: color, transform: `translateX(${k * -2000}px)`, boxShadow: '0 0 40px rgba(0,0,0,.3)'}} />;
};

const Story: React.FC = () => {
  const t = useT();
  const brand1 = t >= BRAND_AT && t < BRAND_END;
  const fin = t >= FINAL_AT;
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      {!brand1 && !fin && <Stage t={t} />}
      {brand1 && <BrandScene t={t} A={BRAND_AT} S={BRAND_S} yearAt={17.92} year="2026" />}
      {fin && <BrandScene t={t} A={FINAL_AT} S={FINAL_S} yearAt={a3(34.08)} year="2027" />}
      <Captions />
    </AbsoluteFill>
  );
};

const SFX: React.FC<{at: number; src: string; v: number; len?: number}> = ({at, src, v, len = 0.6}) => (
  <Sequence from={sec(toNew(at))} durationInFrames={sec(len)}>
    <Audio src={staticFile(`sfx/${src}.wav`)} volume={v} />
  </Sequence>
);
export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.paper}}>
    <Story />
    <Wipe at={BRAND_END} color={B.black} />
    <Wipe at={P2} color={B.purple} />
    <Wipe at={P3} color={B.black} />
    <Audio src={staticFile('media/vo.wav')} />
    {rowTimes()
      .filter((x) => x >= 0 && x < END - 0.5)
      .map((x, i) => <SFX key={i} at={x} src="click" v={cfg.clickVolume} len={0.3} />)}
    {ST.filter((s) => !s.card && s.a > 0.5).map((s, i) => <SFX key={'pp' + i} at={s.a + 0.02} src="pop" v={0.16} len={0.5} />)}
    {[0.02].map((x) => <SFX key="p0" at={x} src="pop" v={0.16} />)}
    {STAMPS.map((x, i) => <SFX key={'st' + i} at={x} src="thunk" v={0.22} len={0.7} />)}
    {[BRAND_S, FINAL_S].map((x, i) => <SFX key={'br' + i} at={x} src="thunk" v={0.38} len={0.8} />)}
    {[BRAND_END, P2, P3].map((x, i) => <SFX key={'w' + i} at={x - 0.3} src="swoosh" v={0.25} len={0.8} />)}
  </AbsoluteFill>
);

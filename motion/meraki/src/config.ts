import {z} from 'zod';
import {zColor} from '@remotion/zod-types';

/**
 * لوحة تحكم ميراكي — كل حقل هنا يظهر في Remotion Studio (لوحة Props يمين الشاشة):
 * نصوص، ألوان، سلايدرات، مفاتيح تشغيل/إطفاء، والمعاينة تتحدث فوراً.
 */
const line = z.object({
  'النص': z.string().describe('النص'),
  'يبدأ (ثانية)': z.number().step(0.01).describe('بداية (ثانية في ملف الصوت)'),
  'ينتهي (ثانية)': z.number().step(0.01).describe('نهاية (ثانية في ملف الصوت)'),
});
const group = z.object({
  'المشهد': z.string().describe('اسم المشهد (للتوضيح فقط)'),
  'الكلمة الملوّنة': z.string().describe('الكلمة الملوّنة (اكتبها مثل ما هي بالنص، وافصل بفاصلة لو أكثر من كلمة)'),
  'ظهور الكلمات': z.enum(['ناعم من تحت', 'مباشر بدون موشن']).describe('طريقة ظهور الكلمات'),
  'الشريط الشفاف': z.boolean().describe('الشريط الشفاف تحت السطر'),
  'خروج ناعم': z.boolean().describe('خروج ناعم قبل الجملة اللي بعدها'),
});

export const schema = z.object({
  /* 🎨 الهوية */
  '🎨 الأخضر الغامق': zColor().describe('🎨 الأخضر الغامق (لون الهوية)'),
  '🎨 الكريمي': zColor().describe('🎨 الكريمي (الكلام فوق الأخضر)'),
  '🎨 الأسود (لون الكلام)': zColor().describe('🎨 الأسود (Onyx) — لون الكلام'),
  '🎨 السيج': zColor().describe('🎨 الأخضر الفاتح (سيج)'),
  '🎨 لون الورق': zColor().describe('🎨 لون الورق (الخلفية)'),
  '🎨 الذهبي': zColor().describe('🎨 الذهبي (لمسات الزينة)'),
  '🎨 لون الورق البارد': zColor().describe('🎨 لون الورق وقت «المحل العادي»'),
  '🎨 لون الورق الدافي': zColor().describe('🎨 لون الورق بعد التحول'),
  '🎨 لون الشريط الشفاف': zColor().describe('🎨 لون الشريط الشفاف'),
  '🎨 شفافية الشريط': z.number().min(0).max(1).step(0.01).describe('🎨 شفافية الشريط'),
  '🎨 ملمس الورق': z.number().min(0).max(1).step(0.05).describe('🎨 قوة ملمس الورق'),
  '🎨 قوة الشبك': z.number().min(0).max(1).step(0.05).describe('🎨 قوة الشبك فوق اللقطات'),
  '🎨 حجم مربعات الشبك': z.number().min(3).max(16).step(1).describe('🎨 حجم مربعات الشبك'),

  /* 🔤 الكلام */
  '🔤 حجم السطر الصغير': z.number().min(40).max(140).step(1).describe('🔤 حجم السطر الصغير'),
  '🔤 حجم السطر الكبير': z.number().min(60).max(180).step(1).describe('🔤 حجم السطر الكبير'),
  '🔤 سماكة الخط الكبير': z.number().min(0).max(0.06).step(0.002).describe('🔤 سماكة السطر الكبير'),
  '🔤 مكان الكلام من فوق': z.number().min(120).max(600).step(2).describe('🔤 مكان الكلام من فوق'),
  '🔤 البعد عن اليمين': z.number().min(0).max(200).step(2).describe('🔤 البعد عن اليمين'),
  '🔤 مدة دخول الكلمة': z.number().min(0.1).max(1.2).step(0.02).describe('🔤 مدة دخول الكلمة (ثانية) — للناعم'),
  '🔤 طلوع الكلمة من تحت': z.number().min(0).max(120).step(2).describe('🔤 مسافة طلوع الكلمة من تحت (px)'),
  '🔤 قوة البلور': z.number().min(0).max(30).step(1).describe('🔤 قوة البلور عند الدخول'),
  '🔤 سطور التعليق الصوتي': z.array(line).length(18).describe('🔤 سطور التعليق الصوتي (النص + توقيتها)'),
  '🔤 المشاهد': z.array(group).length(10).describe('🔤 المشاهد: كل مشهد = سطر صغير + سطر كبير'),

  /* 🧩 المشاهد */
  '🧩 الاسم فوق يسار': z.string().describe('🧩 الاسم فوق يسار'),
  '🧩 شعار ميراكي فوق يمين': z.boolean().describe('🧩 شعار ميراكي فوق يمين'),
  '🧩 سرعة حركة الورق': z.number().int().min(6).max(30).describe('🧩 سرعة حركة الورق (ستوب موشن) — 12 مثل المرجع'),

  /* 🎬 الخاتمة */
  '🎬 الخاتمة: الجملة': z.string().describe('🎬 الخاتمة: الجملة'),
  '📇 اليوزرنيم': z.string().describe('📇 اليوزرنيم (يظهر بالخاتمة)'),
  '📇 رقم الواتساب': z.string().describe('📇 رقم الواتساب (يظهر بالخاتمة)'),

  /* 🔊 الصوت */
  '🔊 صوت التعليق': z.number().min(0).max(2).step(0.05).describe('🔊 صوت التعليق'),
  '🔊 الكليك مع كل سطر': z.boolean().describe('🔊 صوت الكليك مع كل سطر'),
  '🔊 قوة الكليك': z.number().min(0).max(1).step(0.01).describe('🔊 قوة الكليك'),
});

export type Panel = z.infer<typeof schema>;


/* ── internal (English) config the film reads ── */
type Line = {text: string; start: number; end: number};
type Group = {name: string; highlight: string; motion: string; band: boolean; softExit: boolean};
export type Cfg = {
  red: string; beige: string; black: string; brown: string; paper: string; bandColor: string; bandOpacity: number; paperGrain: number; meshOpacity: number; meshSize: number;
  smallSize: number; bigSize: number; boldness: number; captionTop: number; captionRight: number; wordDuration: number; wordRise: number; wordBlur: number;
  lines: Line[]; groups: Group[]; seriesName: string; showWordmark: boolean; stopMotionFps: number;
  tagline: string; user: string; phone: string; gold: string; cold: string; warm: string;
  voVolume: number; clickOn: boolean; clickVolume: number;
};
const L = {
 "text": "النص",
 "start": "يبدأ (ثانية)",
 "end": "ينتهي (ثانية)",
 "name": "المشهد",
 "highlight": "الكلمة الملوّنة",
 "motion": "ظهور الكلمات",
 "band": "الشريط الشفاف",
 "softExit": "خروج ناعم",
 "red": "🎨 الأخضر الغامق",
 "beige": "🎨 الكريمي",
 "black": "🎨 الأسود (لون الكلام)",
 "brown": "🎨 السيج",
 "paper": "🎨 لون الورق",
 "bandColor": "🎨 لون الشريط الشفاف",
 "bandOpacity": "🎨 شفافية الشريط",
 "paperGrain": "🎨 ملمس الورق",
 "meshOpacity": "🎨 قوة الشبك",
 "meshSize": "🎨 حجم مربعات الشبك",
 "smallSize": "🔤 حجم السطر الصغير",
 "bigSize": "🔤 حجم السطر الكبير",
 "boldness": "🔤 سماكة الخط الكبير",
 "captionTop": "🔤 مكان الكلام من فوق",
 "captionRight": "🔤 البعد عن اليمين",
 "wordDuration": "🔤 مدة دخول الكلمة",
 "wordRise": "🔤 طلوع الكلمة من تحت",
 "wordBlur": "🔤 قوة البلور",
 "lines": "🔤 سطور التعليق الصوتي",
 "groups": "🔤 المشاهد",
 "seriesName": "🧩 الاسم فوق يسار",
 "showWordmark": "🧩 شعار ميراكي فوق يمين",
 "stopMotionFps": "🧩 سرعة حركة الورق",
 "tagline": "🎬 الخاتمة: الجملة",
 "user": "📇 اليوزرنيم",
 "phone": "📇 رقم الواتساب",
 "gold": "🎨 الذهبي",
 "cold": "🎨 لون الورق البارد",
 "warm": "🎨 لون الورق الدافي",
 "voVolume": "🔊 صوت التعليق",
 "clickOn": "🔊 الكليك مع كل سطر",
 "clickVolume": "🔊 قوة الكليك"
} as const;
type K = keyof typeof L;
const pick = (o: Record<string, unknown>, keys: readonly K[]) => Object.fromEntries(keys.map((k) => [k, o[L[k]]]));
/** panel (Arabic labels) → internal config */
export const fromPanel = (p: Panel): Cfg => {
  const o = p as unknown as Record<string, unknown>;
  const top = Object.fromEntries((Object.keys(L) as K[]).map((k) => [k, o[L[k]]])) as unknown as Cfg;
  top.lines = (o[L.lines] as Record<string, unknown>[]).map((x) => pick(x, ['text', 'start', 'end']) as unknown as Line);
  top.groups = (o[L.groups] as Record<string, unknown>[]).map((x) => pick(x, ['name', 'highlight', 'motion', 'band', 'softExit']) as unknown as Group);
  return top;
};

/** live config, set by Film from the Studio props before any child renders */
export const cfg = {} as Cfg;
export const C = {red: '#68100F', beige: '#D6C8BD', paper: '#DDD1C6', black: '#220D0C', brown: '#834D43'};
export const applyCfg = (p: Panel) => {
  const c = fromPanel(p);
  Object.assign(cfg, c);
  Object.assign(C, {red: c.red, beige: c.beige, paper: c.paper, black: c.black, brown: c.brown});
};
export const hexA = (hex: string, a: number) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h.slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

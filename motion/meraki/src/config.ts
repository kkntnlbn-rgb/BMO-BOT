import {z} from 'zod';
import {zColor} from '@remotion/zod-types';

/**
 * لوحة تحكم إعلان ميراكي — كل حقل يظهر في Remotion Studio (لوحة Props يمين الشاشة)،
 * والمعاينة تتحدث فوراً. زر Save يحفظ القيم في src/Root.tsx.
 */
const line = z.object({
  'النص': z.string().describe('النص («|» = سطر جديد)'),
  'يبدأ (ثانية)': z.number().step(0.01),
  'ينتهي (ثانية)': z.number().step(0.01),
});

export const schema = z.object({
  /* 🎨 الألوان */
  '🎨 الأخضر الغامق': zColor(),
  '🎨 الأخضر الفاتح (سيج)': zColor(),
  '🎨 الذهبي': zColor(),
  '🎨 الكريمي (الخلفية الدافية)': zColor(),
  '🎨 الرمادي البارد (المحل العادي)': zColor(),

  /* 🔤 الكلام */
  '🔤 حجم الكلام': z.number().min(60).max(160).step(1),
  '🔤 مكان الكلام من فوق': z.number().min(120).max(700).step(2),
  '🔤 الكلمات الملوّنة': z.string().describe('افصل بينها بفاصلة'),
  '🔤 سطور الفويس أوفر': z.array(line).length(18),

  /* 📇 الخاتمة */
  '📇 اليوزرنيم': z.string(),
  '📇 رقم الواتساب': z.string(),
  '📇 جملة تحت الشعار': z.string(),

  /* 🔊 الصوت */
  '🔊 صوت الفويس': z.number().min(0).max(2).step(0.05),
  '🔊 صوت البوب مع الحركات': z.number().min(0).max(1).step(0.01),
});
export type Panel = z.infer<typeof schema>;

type Line = {text: string; start: number; end: number};
export type Cfg = {
  green: string; sage: string; gold: string; cream: string; cold: string;
  size: number; top: number; hl: string[]; lines: Line[];
  user: string; phone: string; slogan: string; vo: number; pop: number;
};
export const cfg = {} as Cfg;
export const applyCfg = (p: Panel) => {
  const o = p as unknown as Record<string, unknown>;
  Object.assign(cfg, {
    green: o['🎨 الأخضر الغامق'],
    sage: o['🎨 الأخضر الفاتح (سيج)'],
    gold: o['🎨 الذهبي'],
    cream: o['🎨 الكريمي (الخلفية الدافية)'],
    cold: o['🎨 الرمادي البارد (المحل العادي)'],
    size: o['🔤 حجم الكلام'],
    top: o['🔤 مكان الكلام من فوق'],
    hl: String(o['🔤 الكلمات الملوّنة']).split(/[,،]+/).map((s) => s.trim()).filter(Boolean),
    lines: (o['🔤 سطور الفويس أوفر'] as Record<string, unknown>[]).map((x) => ({text: x['النص'], start: x['يبدأ (ثانية)'], end: x['ينتهي (ثانية)']})),
    user: o['📇 اليوزرنيم'],
    phone: o['📇 رقم الواتساب'],
    slogan: o['📇 جملة تحت الشعار'],
    vo: o['🔊 صوت الفويس'],
    pop: o['🔊 صوت البوب مع الحركات'],
  });
};

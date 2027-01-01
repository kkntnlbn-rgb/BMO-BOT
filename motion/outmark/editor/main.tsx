import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Player, PlayerRef} from '@remotion/player';
import {Year} from '../src/Year';
import {DATA} from '../src/y26data';
import {MEDIA, LOGOS, SOUNDS} from './manifest';
import {CLICK0, THUNK0, sfxEvents} from '../src/Year';

/* ───────── لوحة تحكم مقطع أوت مارك 2026 ───────── */
const FPS = 30;
const SX = 540, SY = 600; // centre of the left stage
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const fmt = (t: number) => {
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`;
};
const r2 = (x: number) => Math.round(x * 100) / 100;

const KIND: Record<string, string> = {
  photo: 'صورة', video: 'فيديو', logo: 'شعارات', logowall: 'جدار الشعارات', team: 'صور الفريق', voices: 'أصوات متداخلة', chat: 'محادثة واتساب',
  split: 'صورة + كرت تريلو', meme: 'رياكشن', om: 'شعار أوت مارك', icons: 'أيقونات', count: 'عدّاد', qm: 'علامة استفهام', plain: 'دائرة + نص',
  journey: 'رحلة الحملة', brief: 'ورقة البريف', cal3: 'التقويم', week: 'الأسبوع', sizes: 'المقاسات', swatches: 'الألوان', names: 'بطاقات أسماء',
  habib: 'حبيب والطيارة', bulbs: 'اللمبات', start: 'تقويم ومكرفون', edits: 'التعديلات', phone: 'الجوال', menus: 'المنيو', splitmeat: 'دجاج ولحم',
  store: 'المحل', rest: 'الراحة', trophy: 'الكأس', reel: 'بكرة تريلو', board: 'لوح تريلو',
};
const FIELD: Record<string, string> = {
  a: 'يبدأ', b: 'ينتهي', src: 'الصورة / الفيديو', photo: 'صورة الخلفية', zin: 'زوم للداخل (لو مطفي: للخارج)', fit: 'الصورة كاملة بدون قص', pos: 'موضع الصورة (أفقي% عمودي%)',
  tags: 'بطاقات الأسماء', stamps: 'الأختام', bubbles: 'فقاعات الكلام', items: 'الأيقونات', logos: 'الشعارات', lines: 'الجمل', names: 'الأسماء', labels: 'الكلمات',
  msgs: 'الرسائل', label: 'النص', text: 'النص', role: 'الوصف تحت الاسم', disc: 'لون الدائرة', size: 'حجم الخط', n: 'الرقم', at: 'وقت الظهور', at1: 'وقت الأول',
  at2: 'وقت الثاني', badge: 'شعار بالزاوية', logo: 'الشعار', name: 'الاسم (بدل الشعار)', icon: 'الأيقونة', note: 'ورقة ملاحظة', vol: 'صوت الفيديو (0 إلى 1)',
  from: 'يبدأ الفيديو من ثانية', list: 'الصور', pop: 'صورة منبثقة', ats: 'أوقات الظهور', mega: 'وقت المكرفون', write: 'وقت الكتابة', edit: 'وقت التعديل',
  erase: 'وقت المسح', v: 'مستوى الصوت (0 إلى 1)', len: 'المدة بالثواني', fly: 'وقت الطيران', lit: 'وقت الإضاءة', z: 'وقت النوم', stamp: 'وقت الأختام', dur: 'مدة العد', plus: 'علامة +', crown: 'تاج',
  green: 'فقاعات خضراء', cols: 'عدد الأعمدة', tw: 'عرض الصورة', th: 'طول الصورة', step: 'الفاصل بين الصور', x: 'أفقي', y: 'عمودي', rot: 'الميلان', w: 'العرض',
  who: 'المرسل', me: 'رسالة خضراء (يمين)', dark: 'ختم أسود', title: 'العنوان', sub: 'وقت الجملة', spin: 'وقت الدوران', stop: 'وقت الوقوف', color: 'اللون',
  bold: 'خط عريض', box: 'داخل بطاقة', kind: 'النوع',
};
const TIME = new Set(['a', 'b', 'at', 'at1', 'at2', 'mega', 'write', 'edit', 'erase', 'fly', 'lit', 'z', 'stamp', 'sub', 'spin', 'stop']);
const ICONS: Record<string, string> = {building: 'مبنى', samosa: 'سمبوسة', jalabiya: 'جلابية', cake: 'حلا', cup: 'كوب', perfume: 'عطر', steak: 'ستيك', sack: 'كيس أعلاف', bag: 'كيس محاصيل', megaphone: 'مكرفون', drum: 'دجاج', meat: 'لحم'};
const COLORS: Record<string, string> = {'#4B409D': 'بنفسجي', '#D8CCEA': 'ليلكي', '#110F0D': 'أسود', '#FBF8FD': 'أبيض'};
const TEMPLATE: Record<string, any> = {
  tags: {text: 'اسم', at: 0}, stamps: {text: 'ختم', at: 0, x: SX, y: SY}, bubbles: {text: 'كلام', at: 0, x: SX, y: SY - 200}, items: {icon: 'cake', at: 0, label: ''},
  logos: {logo: 'outmark', at: 0}, lines: {text: 'جملة', at: 0}, names: {text: 'اسم', at: 0}, labels: {text: 'كلمة', at: 0}, msgs: {who: 'اسم', text: 'رسالة', at: 0},
  list: 'team-src/murad.jpg', ats: 0,
};

/* ───────── db (saved edits) ───────── */
const claudeUse = (n: string): Promise<any> => ((window as any).claude?.use ? (window as any).claude.use(n) : Promise.resolve(null));
const DOC = 'film/current';

/* ───────── small inputs ───────── */
const Num: React.FC<{v: number; on: (x: number) => void; step?: number}> = ({v, on, step = 1}) => {
  const [s, setS] = useState(String(v));
  useEffect(() => setS(String(v)), [v]);
  return <input type="number" inputMode="decimal" step={step} value={s} onChange={(e) => { setS(e.target.value); const x = parseFloat(e.target.value); if (!isNaN(x)) on(x); }} />;
};
const Txt: React.FC<{v: string; on: (x: string) => void; area?: boolean}> = ({v, on, area}) =>
  area ? <textarea value={v} rows={2} onChange={(e) => on(e.target.value)} /> : <input type="text" value={v} onChange={(e) => on(e.target.value)} />;

type Ctx = {t: number; seek: (t: number) => void; pick: (cb: (src: string) => void) => void};
const TimeF: React.FC<{v: number; on: (x: number) => void; c: Ctx}> = ({v, on, c}) => (
  <span className="time">
    <Num v={r2(v)} step={0.05} on={on} />
    <button className="sm" onClick={() => on(r2(c.t))} title="خلّه على الوقت الحالي">الحين</button>
    <button className="sm ghost" onClick={() => c.seek(v)} title="روح لهذا الوقت">روح</button>
  </span>
);
const Thumb: React.FC<{src: string}> = ({src}) =>
  /\.(mp4|webm|mov)$/i.test(src) ? <video src={resolve(src)} muted className="thumb" /> : /\.(wav|mp3)$/i.test(src) ? <span className="thumb aud">صوت</span> : <img src={resolve(src)} className="thumb" />;
const resolve = (p: string) => (/^(\/_blob\/|blob:|https?:|data:)/.test(p) ? p : './' + p);

/* ───────── the generic editor: every field of a shot, item or layer ───────── */
const Field: React.FC<{k: string; v: any; on: (x: any) => void; c: Ctx; del?: () => void}> = ({k, v, on, c}) => {
  const label = FIELD[k] ?? k;
  let body: React.ReactNode;
  if (k === 'kind') body = <b>{KIND[v] ?? v}</b>;
  else if (typeof v === 'number' && TIME.has(k)) body = <TimeF v={v} on={on} c={c} />;
  else if (k === 'src' || k === 'photo' || (k === 'list' && typeof v === 'string'))
    body = (
      <span className="media">
        <Thumb src={v} />
        <button onClick={() => c.pick(on)}>غيّر</button>
      </span>
    );
  else if (k === 'logo')
    body = (
      <span className="media">
        <img className="thumb logo" src={resolve(`logo/${v}.png`)} />
        <select value={v} onChange={(e) => on(e.target.value)}>{LOGOS.map((l) => <option key={l}>{l}</option>)}</select>
      </span>
    );
  else if (k === 'icon') body = <select value={v} onChange={(e) => on(e.target.value)}>{Object.entries(ICONS).map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>;
  else if (k === 'disc' || k === 'color')
    body = <select value={v} onChange={(e) => on(e.target.value)}>{Object.entries(COLORS).map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>;
  else if (k === 'fit') body = <input type="checkbox" checked={v === 'contain'} onChange={(e) => on(e.target.checked ? 'contain' : 'cover')} />;
  else if (typeof v === 'boolean') body = <input type="checkbox" checked={v} onChange={(e) => on(e.target.checked)} />;
  else if (typeof v === 'number') body = <Num v={v} on={on} step={k === 'vol' ? 0.1 : 1} />;
  else if (typeof v === 'string') body = <Txt v={v} on={on} area={k === 'text' && v.length > 24} />;
  else if (Array.isArray(v)) body = <List k={k} v={v} on={on} c={c} />;
  else if (v && typeof v === 'object') body = <Obj v={v} on={on} c={c} />;
  else body = <i>—</i>;
  const block = Array.isArray(v) || (v && typeof v === 'object');
  return (
    <div className={'field' + (block ? ' block' : '')}>
      <label>{label}</label>
      {body}
    </div>
  );
};
const Obj: React.FC<{v: any; on: (x: any) => void; c: Ctx; hide?: string[]}> = ({v, on, c, hide = []}) => {
  const keys = Object.keys(v).filter((k) => !hide.includes(k));
  const missingXY = ('text' in v) && ('at' in v) && !('x' in v) && !('role' in v) && !('who' in v) && !('icon' in v);
  return (
    <div className="obj">
      {keys.map((k) => <Field key={k} k={k} v={v[k]} c={c} on={(x) => on({...v, [k]: x})} />)}
      {missingXY && <button className="sm ghost" onClick={() => on({...v, x: SX, y: SY})}>حدد مكانه بالسحب</button>}
    </div>
  );
};
const List: React.FC<{k: string; v: any[]; on: (x: any[]) => void; c: Ctx}> = ({k, v, on, c}) => (
  <div className="list">
    {v.map((it, i) => (
      <div className="item" key={i}>
        <div className="itemhead">
          <span>{i + 1}</span>
          <button className="sm ghost" disabled={i === 0} onClick={() => { const n = [...v]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; on(n); }}>↑</button>
          <button className="sm danger" onClick={() => on(v.filter((_, j) => j !== i))}>حذف</button>
        </div>
        {typeof it === 'object' && it !== null ? (
          <Obj v={it} c={c} on={(x) => on(v.map((y, j) => (j === i ? x : y)))} />
        ) : typeof it === 'number' ? (
          <TimeF v={it} c={c} on={(x) => on(v.map((y, j) => (j === i ? x : y)))} />
        ) : (
          <Field k={k} v={it} c={c} on={(x) => on(v.map((y, j) => (j === i ? x : y)))} />
        )}
      </div>
    ))}
    <button
      className="sm"
      onClick={() => {
        const base = v.length ? clone(v[v.length - 1]) : clone(TEMPLATE[k] ?? {text: '', at: 0});
        const n = typeof base === 'object' && base && 'at' in base ? {...base, at: r2(c.t)} : typeof base === 'number' ? r2(c.t) : base;
        on([...v, n]);
      }}
    >
      + إضافة
    </button>
  </div>
);

/* ───────── picture library (bundled files + uploads) ───────── */
const Library: React.FC<{onPick: (s: string) => void; onClose: () => void}> = ({onPick, onClose}) => {
  const [ups, setUps] = useState<{url: string; contentType: string}[]>([]);
  const [busy, setBusy] = useState('');
  const [q, setQ] = useState('');
  const refresh = useCallback(async () => {
    const a = await claudeUse('assets');
    if (!a) return;
    try { const r = await a.list(); setUps(r.assets.map((x: any) => ({url: x.url, contentType: x.contentType}))); } catch {}
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  const upload = async (f: File) => {
    const a = await claudeUse('assets');
    if (!a) { setBusy('الرفع غير متاح هنا'); return; }
    setBusy('يرفع…');
    try { const r = await a.upload(f); setBusy(''); await refresh(); onPick(r.url); } catch (e: any) { setBusy(e?.message ?? 'تعذر الرفع'); }
  };
  const folders = useMemo(() => {
    const m: Record<string, string[]> = {};
    MEDIA.filter((p) => !q || p.includes(q)).forEach((p) => { const f = p.split('/').slice(0, -1).join('/'); (m[f] ??= []).push(p); });
    return m;
  }, [q]);
  return (
    <div className="modal" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheethead">
          <b>اختر صورة أو فيديو</b>
          <label className="btn">
            ارفع من جهازك
            <input type="file" accept="image/*,video/mp4" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          <input type="search" placeholder="بحث" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="ghost" onClick={onClose}>إغلاق</button>
        </div>
        {busy && <p className="note">{busy}</p>}
        {ups.length > 0 && (
          <>
            <h4>اللي رفعتها</h4>
            <div className="grid">{ups.map((u) => <button key={u.url} className="cell" onClick={() => onPick(u.url)}><Thumb src={u.url + (u.contentType.startsWith('video') ? '#.mp4' : '')} /></button>)}</div>
          </>
        )}
        {Object.entries(folders).map(([f, ps]) => (
          <React.Fragment key={f}>
            <h4>{f}</h4>
            <div className="grid">{ps.map((p) => <button key={p} className="cell" onClick={() => onPick(p)}><Thumb src={p} /><small>{p.split('/').pop()}</small></button>)}</div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

/* ───────── captions ───────── */
type Row = [string, number][];
const rowText = (r: Row) => r.map(([w]) => w).join(' ');
const retext = (r: Row, s: string): Row => {
  const ws = s.trim().split(/\s+/).filter(Boolean);
  if (!ws.length) return [];
  if (ws.length === r.length) return ws.map((w, i) => [w, r[i][1]]);
  const a = r[0]?.[1] ?? 0, b = r[r.length - 1]?.[1] ?? a + 1;
  return ws.map((w, i) => [w, r2(ws.length === 1 ? a : a + ((b - a) * i) / (ws.length - 1))]);
};
const shiftRow = (r: Row, d: number): Row => r.map(([w, t]) => [w, r2(t + d)]);
const gStart = (g: any) => ((g.small[0] ?? g.big[0]) as Row)?.[0]?.[1] ?? 0;

const Captions: React.FC<{data: any; edit: (f: (d: any) => void, noHist?: boolean) => void; c: Ctx}> = ({data, edit, c}) => {
  const idx = data.groups.map((g: any, i: number) => [gStart(g), i]).filter(([t]: number[]) => t > c.t - 12 && t < c.t + 25).map(([, i]: number[]) => i);
  const cur = data.groups.reduce((best: number, g: any, i: number) => (gStart(g) <= c.t + 0.05 ? i : best), -1);
  return (
    <div>
      <p className="note">كل بطاقة = جملة تطلع فوق يمين. السطر الصغير فوق، والسطر الكبير العريض تحت. عدّل الكلام مباشرة، ولو غيّرت عدد الكلمات تتوزع تواقيتها بالتساوي.</p>
      <button onClick={() => edit((d) => { const at = r2(c.t); const i = d.groups.findIndex((g: any) => gStart(g) > at); d.groups.splice(i < 0 ? d.groups.length : i, 0, {small: [], big: [[['كلام', at]]], hl: []}); })}>+ جملة جديدة هنا</button>
      {idx.map((i: number) => {
        const g = data.groups[i];
        return (
          <div key={i} className={'card' + (i === cur ? ' on' : '')}>
            <div className="itemhead">
              <span className="pill">{fmt(gStart(g))}</span>
              <button className="sm ghost" onClick={() => c.seek(gStart(g))}>روح</button>
              <span className="grow" />
              <button className="sm danger" onClick={() => edit((d) => { d.groups.splice(i, 1); })}>حذف الجملة</button>
            </div>
            {(['small', 'big'] as const).map((part) => (
              <div className="field" key={part}>
                <label>{part === 'small' ? 'السطر الصغير' : 'السطر الكبير'}</label>
                <input type="text" value={(g[part] as Row[]).map(rowText).join(' / ')} placeholder="—"
                  onChange={(e) => edit((d) => {
                    const parts = e.target.value.split('/');
                    const old: Row[] = d.groups[i][part];
                    const base = old.length ? old : [[['', gStart(d.groups[i])]] as Row];
                    d.groups[i][part] = parts.map((s, j) => retext(base[Math.min(j, base.length - 1)], s)).filter((r) => r.length);
                  })} />
              </div>
            ))}
            <div className="field">
              <label>كليك مع كلماتها</label>
              <input type="checkbox" checked={!g.noclick} onChange={(e) => edit((d) => { d.groups[i].noclick = !e.target.checked; })} />
            </div>
            <div className="field">
              <label>الكلمات الملونة</label>
              <input type="text" value={g.hl.join(' ')} onChange={(e) => edit((d) => { d.groups[i].hl = e.target.value.split(/\s+/).filter(Boolean); })} />
            </div>
            <div className="field">
              <label>تبدأ</label>
              <TimeF v={gStart(g)} c={c} on={(x) => edit((d) => { const dd = x - gStart(d.groups[i]); d.groups[i].small = d.groups[i].small.map((r: Row) => shiftRow(r, dd)); d.groups[i].big = d.groups[i].big.map((r: Row) => shiftRow(r, dd)); })} />
            </div>
            <details>
              <summary>توقيت كل كلمة</summary>
              {(['small', 'big'] as const).flatMap((part) => (g[part] as Row[]).flatMap((r, ri) => r.map(([w, t], wi) => (
                <div className="field" key={part + ri + '-' + wi}>
                  <label>{w}</label>
                  <TimeF v={t} c={c} on={(x) => edit((d) => { d.groups[i][part][ri][wi][1] = x; })} />
                </div>
              ))))}
            </details>
          </div>
        );
      })}
    </div>
  );
};

/* ───────── shots ───────── */
const short = (s: any) => {
  const bits = [s.src?.split('/').pop(), s.label, s.text, s.logos?.map((l: any) => l.name ?? l.logo).join('، '), s.items?.map((x: any) => x.label || ICONS[x.icon]).join('، '),
    s.tags?.map((x: any) => x.text).join('، '), s.stamps?.map((x: any) => x.text).join('، ')].filter(Boolean);
  return bits.join(' · ').slice(0, 70);
};
const NEW: Record<string, (t: number) => any> = {
  photo: () => ({kind: 'photo', src: 'y26/s1/01-awards-group.jpg', zin: true}),
  plain: (t) => ({kind: 'plain', label: 'نص', disc: '#4B409D', size: 100}),
  logo: (t) => ({kind: 'logo', logos: [{logo: 'outmark', at: r2(t)}]}),
  icons: (t) => ({kind: 'icons', items: [{icon: 'cake', at: r2(t), label: ''}]}),
  meme: () => ({kind: 'meme', src: 'media/think.mp4', fit: 'contain'}),
  qm: () => ({kind: 'qm', text: '؟'}),
};
const Shots: React.FC<{data: any; edit: (f: (d: any) => void, noHist?: boolean) => void; c: Ctx; open: number; setOpen: (i: number) => void}> = ({data, edit, c, open, setOpen}) => {
  const shots: any[] = data.shots;
  const cur = shots.findIndex((s) => c.t >= s.a && c.t < s.b);
  const near = shots.map((s, i) => i).filter((i) => shots[i].b > c.t - 20 && shots[i].a < c.t + 30);
  const [addKind, setAddKind] = useState('photo');
  const add = () => edit((d) => {
    const t = r2(c.t); const i = d.shots.findIndex((s: any) => t >= s.a && t < s.b);
    const s = {...NEW[addKind](t), a: t, b: i >= 0 ? d.shots[i].b : r2(t + 3)};
    if (i >= 0) { if (d.shots[i].a === t) d.shots[i] = {...s}; else { d.shots[i].b = t; d.shots.splice(i + 1, 0, s); } } else { d.shots.push(s); d.shots.sort((x: any, y: any) => x.a - y.a); }
  });
  return (
    <div>
      <div className="row">
        <select value={addKind} onChange={(e) => setAddKind(e.target.value)}>{Object.keys(NEW).map((k) => <option key={k} value={k}>{KIND[k]}</option>)}</select>
        <button onClick={add}>+ لقطة جديدة من الوقت الحالي</button>
      </div>
      <p className="note">اللقطة اللي تطلع بالكرت يسار الشاشة. الحين: {cur >= 0 ? `${KIND[shots[cur].kind] ?? shots[cur].kind} رقم ${cur + 1}` : 'ما فيه لقطة'}.</p>
      {near.map((i) => {
        const s = shots[i];
        const isOpen = open === i || (open < 0 && i === cur);
        return (
          <div key={i} className={'card' + (i === cur ? ' on' : '')}>
            <div className="itemhead clickable" onClick={() => { setOpen(isOpen ? -2 : i); if (!isOpen) c.seek(s.a + 0.01); }}>
              <span className="pill">{fmt(s.a)}</span>
              <b>{KIND[s.kind] ?? s.kind}</b>
              <span className="desc">{short(s)}</span>
            </div>
            {isOpen && (
              <>
                <div className="field"><label>مدة اللقطة</label>
                  <span className="time"><Num v={r2(s.b - s.a)} step={0.1} on={(len) => edit((d) => {
                    const o = d.shots[i]; const nx = d.shots[i + 1];
                    let nb = r2(o.a + Math.max(0.2, len));
                    if (nx && nx.a === o.b) { nb = Math.min(nb, r2(nx.b - 0.2)); nx.a = nb; } else if (nx) nb = Math.min(nb, nx.a);
                    o.b = nb;
                  })} /> ثانية</span></div>
                <Obj v={s} c={c} on={(x) => edit((d) => {
                  // moving a start or end also moves the neighbour so shots stay back to back
                  const o = d.shots[i];
                  if (x.a !== o.a && i > 0 && d.shots[i - 1].b === o.a) d.shots[i - 1].b = x.a;
                  if (x.b !== o.b && i < d.shots.length - 1 && d.shots[i + 1].a === o.b) d.shots[i + 1].a = x.b;
                  d.shots[i] = x;
                })} />
                <div className="row">
                  <button className="danger" onClick={() => edit((d) => { const o = d.shots[i]; if (i > 0 && d.shots[i - 1].b === o.a) d.shots[i - 1].b = o.b; d.shots.splice(i, 1); })}>حذف اللقطة</button>
                  <button className="ghost" onClick={() => edit((d) => { const o = d.shots[i]; const m = r2((o.a + o.b) / 2); d.shots.splice(i + 1, 0, {...clone(o), a: m}); d.shots[i].b = m; })}>انسخها (قسمها نصين)</button>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ───────── free text / pictures ───────── */
const Overlays: React.FC<{data: any; edit: (f: (d: any) => void, noHist?: boolean) => void; c: Ctx; sel: string; setSel: (s: string) => void}> = ({data, edit, c, sel, setSel}) => {
  const ov: any[] = data.overlays ?? [];
  return (
    <div>
      <p className="note">نصوص وصور فوق المقطع بأي مكان. اسحب النقطة على المعاينة عشان تحدد مكانها.</p>
      <div className="row">
        <button onClick={() => edit((d) => { (d.overlays ??= []).push({kind: 'text', text: 'نص جديد', a: r2(c.t), b: r2(c.t + 3), x: 960, y: 540, size: 90, color: '#110F0D', bold: true, box: false, rot: 0}); setSel('overlays.' + ((d.overlays.length - 1))); })}>+ نص</button>
        <button onClick={() => c.pick((src) => edit((d) => { (d.overlays ??= []).push({kind: 'image', src, a: r2(c.t), b: r2(c.t + 3), x: 960, y: 540, w: 420, rot: 0, box: true}); }))}>+ صورة</button>
      </div>
      {ov.map((o, i) => (
        <div key={i} className={'card' + (c.t >= o.a && c.t < o.b ? ' on' : '') + (sel === 'overlays.' + i ? ' sel' : '')} onClick={() => setSel('overlays.' + i)}>
          <div className="itemhead">
            <span className="pill">{fmt(o.a)}</span>
            <b>{o.kind === 'text' ? 'نص' : 'صورة'}</b>
            <span className="desc">{o.text ?? o.src?.split('/').pop()}</span>
            <span className="grow" />
            <button className="sm danger" onClick={() => edit((d) => { d.overlays.splice(i, 1); })}>حذف</button>
          </div>
          <Obj v={o} c={c} hide={['kind']} on={(x) => edit((d) => { d.overlays[i] = x; })} />
        </div>
      ))}
    </div>
  );
};

const Titles: React.FC<{data: any; edit: (f: (d: any) => void, noHist?: boolean) => void; c: Ctx}> = ({data, edit, c}) => (
  <div>
    <p className="note">شاشات العناوين البنفسجية وشاشات شعار أوت مارك. الفويس فيه سكتة مكانها، فلو حركتها كثير بيطلع فراغ أو يغطي كلام.</p>
    {data.titles.map((x: any, i: number) => (
      <div key={'t' + i} className={'card' + (c.t >= x.a && c.t < x.b ? ' on' : '')}>
        <Obj v={x} c={c} on={(v) => edit((d) => { d.titles[i] = v; })} />
      </div>
    ))}
    <h4>شاشات الشعار</h4>
    {data.brands.map((x: any, i: number) => (
      <div key={'b' + i} className={'card' + (c.t >= x.a && c.t < x.b ? ' on' : '')}>
        <Obj v={x} c={c} hide={['final']} on={(v) => edit((d) => { d.brands[i] = v; })} />
      </div>
    ))}
  </div>
);


/* ───────── sounds ───────── */
const SNAME: Record<string, string> = {'sfx/click.wav': 'كليك', 'sfx/pop.wav': 'بوب', 'sfx/swoosh.wav': 'سووش', 'sfx/whoosh.wav': 'ووش', 'sfx/thunk.wav': 'ختم', 'sfx/tick.wav': 'تك', 'sfx/growl.wav': 'قرقرة', 'y26/s5/06-sheep-baa.wav': 'خروف'};
const sname = (s: string) => SNAME[s] ?? (s.startsWith('/_blob/') ? 'صوت مرفوع' : s.split('/').pop());
const play = (src: string, v = 1) => { const a = new Audio(resolve(src)); a.volume = Math.min(1, Math.max(0, v)); a.play().catch(() => {}); };
const SoundPick: React.FC<{v: string; on: (s: string) => void; ups: string[]; onUp: (f: File) => void}> = ({v, on, ups, onUp}) => (
  <span className="media">
    <select value={v} onChange={(e) => on(e.target.value)}>
      {[...new Set([...SOUNDS, ...ups, v])].map((s) => <option key={s} value={s}>{sname(s)}</option>)}
    </select>
    <label className="btn sm ghost">ارفع صوت<input type="file" accept="audio/*" hidden onChange={(e) => e.target.files?.[0] && onUp(e.target.files[0])} /></label>
  </span>
);
const Vol: React.FC<{v: number; on: (x: number) => void}> = ({v, on}) => (
  <span className="time"><input type="range" min={0} max={1} step={0.01} value={v} onChange={(e) => on(+e.target.value)} style={{width: 140}} /><b>{Math.round(v * 100)}%</b></span>
);
const Sounds: React.FC<{data: any; edit: (f: (d: any) => void, noHist?: boolean) => void; c: Ctx}> = ({data, edit, c}) => {
  const [ups, setUps] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  useEffect(() => { claudeUse('assets').then(async (a) => { if (!a) return; try { const r = await a.list(); setUps(r.assets.filter((x: any) => x.contentType?.startsWith('audio')).map((x: any) => x.url)); } catch {} }); }, []);
  const upload = (cb: (s: string) => void) => async (f: File) => {
    const a = await claudeUse('assets'); if (!a) { setMsg('الرفع غير متاح هنا'); return; }
    setMsg('يرفع…'); try { const r = await a.upload(f); setUps((u) => [...u, r.url]); setMsg(''); cb(r.url); } catch (e: any) { setMsg(e?.message ?? 'تعذر الرفع'); }
  };
  const ck = {...CLICK0, ...(data.click ?? {})}, th = {...THUNK0, ...(data.thunk ?? {})};
  const sfx: any[] = data.sfx ?? [];
  const order = sfx.map((x, i) => i).sort((i, j) => sfx[i].at - sfx[j].at);
  return (
    <div>
      {msg && <p className="note">{msg}</p>}
      <div className="card">
        <b>كليك الكلام</b>
        <p className="note">يطلع مع كل كلمة تظهر بالكلام، ومع كلام البطاقات والفقاعات والنصوص المضافة.</p>
        <div className="field"><label>شغّال</label><input type="checkbox" checked={ck.on} onChange={(e) => edit((d) => { d.click = {...ck, on: e.target.checked}; })} /></div>
        <div className="field"><label>الصوت</label><SoundPick v={ck.src} ups={ups} on={(s) => edit((d) => { d.click = {...ck, src: s}; })} onUp={upload((s) => edit((d) => { d.click = {...ck, src: s}; }))} />
          <button className="sm ghost" onClick={() => play(ck.src, ck.v)}>▶ اسمع</button></div>
        <div className="field"><label>مستوى الصوت</label><Vol v={ck.v} on={(x) => edit((d) => { d.click = {...ck, v: x}; }, true)} /></div>
        <div className="field"><label>حتى على البطاقات والفقاعات</label><input type="checkbox" checked={ck.extra} onChange={(e) => edit((d) => { d.click = {...ck, extra: e.target.checked}; })} /></div>
        <p className="note">تقدر تطفي الكليك لجملة معينة من تبويب «الكلام».</p>
      </div>
      <div className="card">
        <b>صوت الأختام</b>
        <div className="field"><label>شغّال</label><input type="checkbox" checked={th.on} onChange={(e) => edit((d) => { d.thunk = {...th, on: e.target.checked}; })} /></div>
        <div className="field"><label>الصوت</label><SoundPick v={th.src} ups={ups} on={(s) => edit((d) => { d.thunk = {...th, src: s}; })} onUp={upload((s) => edit((d) => { d.thunk = {...th, src: s}; }))} />
          <button className="sm ghost" onClick={() => play(th.src, th.v)}>▶ اسمع</button></div>
        <div className="field"><label>مستوى الصوت</label><Vol v={th.v} on={(x) => edit((d) => { d.thunk = {...th, v: x}; }, true)} /></div>
      </div>
      <h4>مؤثرات بأوقات محددة</h4>
      <div className="row">
        <button onClick={() => edit((d) => { (d.sfx ??= []).push({at: r2(c.t), src: 'sfx/pop.wav', v: 0.3, len: 1}); })}>+ مؤثر على الوقت الحالي ({fmt(c.t)})</button>
      </div>
      {order.map((i) => {
        const x = sfx[i];
        const set = (k: string, v: any, nh = false) => edit((d) => { d.sfx[i] = {...d.sfx[i], [k]: v}; }, nh);
        return (
          <div key={i} className={'card' + (c.t >= x.at && c.t < x.at + (x.len ?? 1) ? ' on' : '') + (x.off ? ' off' : '')}>
            <div className="itemhead"><span className="pill">{fmt(x.at)}</span><b>{sname(x.src)}</b><span className="grow" />
              <button className="sm ghost" onClick={() => play(x.src, x.v)}>▶ اسمع</button>
              <button className="sm danger" onClick={() => edit((d) => { d.sfx.splice(i, 1); })}>حذف</button></div>
            <div className="field"><label>الصوت</label><SoundPick v={x.src} ups={ups} on={(s) => set('src', s)} onUp={upload((s) => set('src', s))} /></div>
            <div className="field"><label>الوقت</label><TimeF v={x.at} c={c} on={(v) => set('at', v)} /></div>
            <div className="field"><label>مستوى الصوت</label><Vol v={x.v} on={(v) => set('v', v, true)} /></div>
            <div className="field"><label>المدة بالثواني</label><Num v={x.len ?? 1} step={0.1} on={(v) => set('len', v)} /></div>
            <div className="field"><label>مطفي مؤقتاً</label><input type="checkbox" checked={!!x.off} onChange={(e) => set('off', e.target.checked)} /></div>
          </div>
        );
      })}
    </div>
  );
};

/* ───────── drag handles over the preview ───────── */
type Handle = {path: (string | number)[]; x: number; y: number; label: string};
const handlesAt = (data: any, t: number): Handle[] => {
  const hs: Handle[] = [];
  (data.overlays ?? []).forEach((o: any, i: number) => { if (t >= o.a && t < o.b) hs.push({path: ['overlays', i], x: o.x, y: o.y, label: o.text ?? 'صورة'}); });
  const si = data.shots.findIndex((s: any) => t >= s.a && t < s.b);
  if (si >= 0) {
    const s = data.shots[si];
    (['stamps', 'bubbles'] as const).forEach((k) => (s[k] ?? []).forEach((x: any, j: number) => {
      if (typeof x.x === 'number' && typeof x.y === 'number') hs.push({path: ['shots', si, k, j], x: x.x, y: x.y, label: x.text});
    }));
  }
  return hs;
};


/* ───────── sound effects in the preview: Web Audio, scheduled ahead so clicks land on the word ───────── */
const Sfx = (() => {
  let ctx: AudioContext | null = null;
  const bufs = new Map<string, Promise<AudioBuffer | null>>();
  const live: AudioBufferSourceNode[] = [];
  const ac = () => (ctx ??= new AudioContext({latencyHint: 'interactive'}));
  const load = (src: string) => {
    if (!bufs.has(src)) bufs.set(src, fetch(resolve(src)).then((r) => r.arrayBuffer()).then((b) => ac().decodeAudioData(b)).catch(() => null));
    return bufs.get(src)!;
  };
  return {
    load, resume: () => ac().resume(),
    play: (src: string, v: number, delay: number, len: number) => {
      const b = bufs.get(src); if (!b) { load(src); return; }
      b.then((buf) => {
        if (!buf) return; const c = ac(); const n = c.createBufferSource(); const g = c.createGain();
        n.buffer = buf; g.gain.value = v; n.connect(g).connect(c.destination);
        const t0 = c.currentTime + Math.max(0, delay); n.start(t0); n.stop(t0 + len + 0.05); live.push(n);
        n.onended = () => { const i = live.indexOf(n); if (i >= 0) live.splice(i, 1); };
      });
    },
    stop: () => { live.splice(0).forEach((n) => { try { n.stop(); } catch {} }); },
  };
})();

/* ───────── app ───────── */
const App: React.FC = () => {
  const [data, setData] = useState<any>(() => clone(DATA));
  const [hist, setHist] = useState<{past: any[]; fut: any[]}>({past: [], fut: []});
  const [t, setT] = useState(0);
  const [tab, setTab] = useState<'shots' | 'caps' | 'ov' | 'titles' | 'snd'>('shots');
  const [open, setOpen] = useState(-1);
  const [sel, setSel] = useState('');
  const [picker, setPicker] = useState<null | ((s: string) => void)>(null);
  const [status, setStatus] = useState('يحمّل تعديلاتك…');
  const [dirty, setDirty] = useState(false);
  const player = useRef<PlayerRef>(null);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  const dbRef = useRef<any>(null);
  const loaded = useRef(false);

  // load saved edits
  useEffect(() => {
    let done = false;
    const timer = setTimeout(() => { if (!done) setStatus('ما قدرت أوصل للحفظ، تقدر تعدل بس احفظ لاحقاً'); }, 10000);
    claudeUse('db').then(async (db) => {
      dbRef.current = db;
      if (!db) { done = true; clearTimeout(timer); setStatus('الحفظ غير متاح هنا'); return; }
      try {
        const snap = await db.doc(DOC).get();
        done = true; clearTimeout(timer);
        if (snap.exists && snap.data()?.json) { setData(JSON.parse(snap.data().json)); setStatus('فتحت آخر نسخة حفظتها'); }
        else setStatus('هذي النسخة الأولى من المقطع');
        loaded.current = true;
      } catch { done = true; clearTimeout(timer); setStatus('تعذر تحميل المحفوظ'); }
    });
    return () => clearTimeout(timer);
  }, []);

  const save = useCallback(async (d: any) => {
    const db = dbRef.current;
    if (!db) { setStatus('الحفظ غير متاح'); return; }
    setStatus('يحفظ…');
    try { await db.doc(DOC).set({json: JSON.stringify(d), savedAt: new Date().toISOString()}); setDirty(false); setStatus('انحفظ ✓'); } catch (e: any) { setStatus('ما انحفظ: ' + (e?.message ?? '')); }
  }, []);
  // autosave 4 s after the last change
  useEffect(() => {
    if (!dirty || !loaded.current) return;
    const id = setTimeout(() => save(data), 4000);
    return () => clearTimeout(id);
  }, [data, dirty, save]);

  const dataRef = useRef<any>(data);
  dataRef.current = data;
  const histRef = useRef(hist);
  histRef.current = hist;
  const edit = useCallback((f: (d: any) => void, noHist = false) => {
    const cur = dataRef.current;
    const n = clone(cur); f(n);
    if (!noHist) setHist((h) => ({past: [...h.past.slice(-60), cur], fut: []}));
    dataRef.current = n;
    setData(n);
    setDirty(true);
  }, []);
  const undo = () => { const h = histRef.current; if (!h.past.length) return; setHist({past: h.past.slice(0, -1), fut: [dataRef.current, ...h.fut]}); setData(h.past[h.past.length - 1]); setDirty(true); };
  const redo = () => { const h = histRef.current; if (!h.fut.length) return; setHist({past: [...h.past, dataRef.current], fut: h.fut.slice(1)}); setData(h.fut[0]); setDirty(true); };

  // follow the player
  useEffect(() => {
    const p = player.current; if (!p) return;
    let last = 0;
    const onFrame = (e: any) => { const now = performance.now(); if (!p.isPlaying() || now - last > 250) { last = now; setT(e.detail.frame / FPS); } };
    const onSeek = (e: any) => setT(e.detail.frame / FPS);
    const onPause = () => setT(p.getCurrentFrame() / FPS);
    p.addEventListener('frameupdate', onFrame); p.addEventListener('seeked', onSeek); p.addEventListener('pause', onPause);
    return () => { p.removeEventListener('frameupdate', onFrame); p.removeEventListener('seeked', onSeek); p.removeEventListener('pause', onPause); };
  }, []);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1920)); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const seek = useCallback((x: number) => { player.current?.seekTo(Math.max(0, Math.round(x * FPS))); setT(x); }, []);
  const c: Ctx = {t, seek, pick: (cb) => setPicker(() => cb)};

  const inputProps = useMemo(() => ({data, liveSfx: true}), [data]);
  const events = useMemo(() => sfxEvents(data).slice().sort((a: any, b: any) => a.at - b.at), [data]);
  const evRef = useRef(events); evRef.current = events;
  useEffect(() => { new Set(events.map((e: any) => e.src)).forEach((s) => Sfx.load(s as string)); }, [events]);
  useEffect(() => {
    const p = player.current; if (!p) return;
    const AHEAD = 0.25; let done = -1e9; // everything up to `done` (film seconds) is already scheduled
    let wall = 0, filmAt = 0; // when the player last reported a frame
    const tick = () => {
      if (!p.isPlaying()) return;
      const now = filmAt + (performance.now() - wall) / 1000;
      const until = now + AHEAD;
      for (const e of evRef.current) {
        if (e.at <= done) continue; if (e.at > until) break;
        if (e.at >= now - 0.04) Sfx.play(e.src, e.v, e.at - now, e.len ?? 1);
      }
      done = Math.max(done, until);
    };
    const onFrame = (e: any) => { const t = e.detail.frame / FPS; if (Math.abs(t - (filmAt + (performance.now() - wall) / 1000)) > 0.3) { Sfx.stop(); done = t - 0.001; } wall = performance.now(); filmAt = t; };
    const onPlay = () => { Sfx.resume(); filmAt = p.getCurrentFrame() / FPS; wall = performance.now(); done = filmAt - 0.001; };
    const onStop = () => { Sfx.stop(); };
    const onSeek = (e: any) => { Sfx.stop(); filmAt = e.detail.frame / FPS; wall = performance.now(); done = filmAt - 0.001; };
    p.addEventListener('frameupdate', onFrame); p.addEventListener('play', onPlay); p.addEventListener('pause', onStop); p.addEventListener('seeked', onSeek); p.addEventListener('ended', onStop);
    const id = setInterval(tick, 40);
    return () => { clearInterval(id); p.removeEventListener('frameupdate', onFrame); p.removeEventListener('play', onPlay); p.removeEventListener('pause', onStop); p.removeEventListener('seeked', onSeek); p.removeEventListener('ended', onStop); };
  }, []);
  const dur = Math.round(data.duration * FPS);

  // drag
  const drag = useRef<null | {path: (string | number)[]}>(null);
  const onDown = (h: Handle) => (e: React.PointerEvent) => {
    e.preventDefault(); (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = {path: h.path}; setSel(h.path.join('.'));
    edit(() => {}); // one undo step for the whole drag
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || !box.current) return;
    const r = box.current.getBoundingClientRect();
    const x = Math.round((e.clientX - r.left) / scale), y = Math.round((e.clientY - r.top) / scale);
    const path = drag.current.path;
    edit((d) => { let o: any = d; for (const k of path) o = o[k]; o.x = Math.max(0, Math.min(1920, x)); o.y = Math.max(0, Math.min(1080, y)); }, true);
  };
  const onUp = () => { drag.current = null; };
  const hs = handlesAt(data, t);

  // keyboard: space play, arrows step
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select')) return;
      if (e.key === ' ') { e.preventDefault(); player.current?.toggle(); }
      if (e.key === 'ArrowLeft') seek(t + (e.shiftKey ? 1 : 1 / FPS));
      if (e.key === 'ArrowRight') seek(Math.max(0, t - (e.shiftKey ? 1 : 1 / FPS)));
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  });

  // timeline strip: 40 s around now
  const w0 = Math.max(0, t - 15), w1 = w0 + 40;
  const pct = (x: number) => ((x - w0) / (w1 - w0)) * 100;

  return (
    <div className="app">
      <header>
        <h1>لوحة تحكم أوت مارك 2026</h1>
        <span className="status">{status}{dirty ? ' · فيه تعديلات ما انحفظت' : ''}</span>
        <span className="grow" />
        <button className="ghost" onClick={undo} disabled={!hist.past.length}>تراجع</button>
        <button className="ghost" onClick={redo} disabled={!hist.fut.length}>إعادة</button>
        <button onClick={() => save(data)}>حفظ</button>
      </header>
      <div className="main">
        <section className="stage">
          <div className="pbox" ref={box} dir="ltr">
            <Player ref={player} component={Year as any} inputProps={inputProps} durationInFrames={dur} fps={FPS} compositionWidth={1920} compositionHeight={1080}
              style={{width: '100%', aspectRatio: '16/9'}} controls clickToPlay={false} acknowledgeRemotionLicense />
            <div className="handles" onPointerMove={onMove} onPointerUp={onUp}>
              {hs.map((h) => (
                <div key={h.path.join('.')} className={'h' + (sel === h.path.join('.') ? ' sel' : '')} style={{left: h.x * scale, top: h.y * scale}} onPointerDown={onDown(h)} title={h.label}>
                  <span>{h.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="transport">
            <button onClick={() => player.current?.toggle()}>تشغيل / إيقاف</button>
            <button className="ghost" onClick={() => seek(Math.max(0, t - 1))}>−١ث</button>
            <button className="ghost" onClick={() => seek(Math.max(0, t - 1 / FPS))}>−فريم</button>
            <span className="clock">{fmt(t)}</span>
            <button className="ghost" onClick={() => seek(t + 1 / FPS)}>+فريم</button>
            <button className="ghost" onClick={() => seek(t + 1)}>+١ث</button>
            <label className="jump">روح لـ <input type="text" placeholder="1:23" onKeyDown={(e) => { if (e.key === 'Enter') { const [m, s] = (e.currentTarget.value.includes(':') ? e.currentTarget.value : '0:' + e.currentTarget.value).split(':'); seek(+m * 60 + +s); } }} /></label>
          </div>
          <div className="strip">
            {data.shots.filter((s: any) => s.b > w0 && s.a < w1).map((s: any) => {
              const i = data.shots.indexOf(s);
              return <button key={i} className={'blk k-' + s.kind + (t >= s.a && t < s.b ? ' on' : '')} style={{insetInlineStart: pct(Math.max(w0, s.a)) + '%', width: pct(Math.min(w1, s.b)) - pct(Math.max(w0, s.a)) + '%'}}
                onClick={() => { setTab('shots'); setOpen(i); seek(s.a + 0.01); }} title={KIND[s.kind]}>{KIND[s.kind]}</button>;
            })}
            {data.titles.filter((s: any) => s.b > w0 && s.a < w1).map((s: any, i: number) => <span key={'t' + i} className="blk title" style={{insetInlineStart: pct(s.a) + '%', width: pct(s.b) - pct(s.a) + '%'}}>{s.n}</span>)}
            <span className="cursor" style={{insetInlineStart: pct(t) + '%'}} />
          </div>
        </section>
        <section className="panel">
          <nav>
            {([['shots', 'اللقطات والصور'], ['caps', 'الكلام'], ['ov', 'نصوص وصور مضافة'], ['titles', 'العناوين'], ['snd', 'الأصوات']] as const).map(([k, l]) => (
              <button key={k} className={tab === k ? 'on' : 'ghost'} onClick={() => setTab(k)}>{l}</button>
            ))}
          </nav>
          {tab === 'shots' && <Shots data={data} edit={edit} c={c} open={open} setOpen={setOpen} />}
          {tab === 'caps' && <Captions data={data} edit={edit} c={c} />}
          {tab === 'ov' && <Overlays data={data} edit={edit} c={c} sel={sel} setSel={setSel} />}
          {tab === 'titles' && <Titles data={data} edit={edit} c={c} />}
          {tab === 'snd' && <Sounds data={data} edit={edit} c={c} />}
        </section>
      </div>
      {picker && <Library onClose={() => setPicker(null)} onPick={(s) => { picker(s); setPicker(null); }} />}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<App />);

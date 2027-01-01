import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  AR, SANS, W, H, B, INK, C, cfg, hexA, sec, ease, pop, p, q12, clamp, Paper, Chrome, Mesh, CARD, SX, SY, Card, norm, BandRow, Row, Ink, Boil, Disc, Pop, Label, Stamp, Sparkle, rr,
  Calendar, Megaphone, Building, Samosa, Jalabiya, Steak, TrelloReel, Board, CW, CH, Note, Bubble, Phone, Menu, Drumstick, Meat, Store, Cake, Cup, NameCard, Bulb, Trophy, Plane, BrandScene, LogoSvg,
} from './kit';
import {DATA} from './y26data';

/* ───────── Out Mark 2026 — the year-review film (same paper / card / caption system as the 3-min recap) ───────── */
type At = {text: string; at: number; x?: number; y?: number; rot?: number; w?: number; size?: number; dark?: boolean};
type Tg = {text: string; role?: string; at: number; x?: number; y?: number};
type Shot = {a: number; b: number; kind: string; [k: string]: any};
type Group = {small: [string, number][][]; big: [string, number][][]; hl: string[]};

export const DURATION = DATA.duration;
const useT = () => useCurrentFrame() / useVideoConfig().fps;
/** the film's data: y26data.ts when rendering, or the control panel's live edits (the `data` prop) */
let D: any = DATA;
const hidden = (t: number) => (D.hide as [number, number][]).some(([a, b]) => t >= a && t < b);

/* ───────── captions (small row + big rows, words land instantly) ───────── */
const gStart = (g: number) => ((D.groups[g].small[0] ?? D.groups[g].big[0]) as [string, number][])[0][1] - 0.12;
const gLast = (g: number) => {
  const rows: [string, number][][] = [...D.groups[g].small, ...D.groups[g].big];
  return Math.max(...rows.flat().map(([, t]) => t));
};
const gEnd = (g: number) => Math.min(g < D.groups.length - 1 ? gStart(g + 1) : D.duration, gLast(g) + 2.2);
const Captions: React.FC<{t: number}> = ({t}) => {
  const g = (D.groups as Group[]).findIndex((_, i) => t >= gStart(i) && t < gEnd(i));
  if (g < 0 || hidden(t)) return null;
  const d: Group = D.groups[g];
  const rows: Row[] = [
    ...d.small.map((r) => ({ws: r.map(([w, x]) => ({w, t: x})), size: cfg.smallSize})),
    ...d.big.map((r) => ({ws: r.map(([w, x]) => ({w, t: x})), size: cfg.bigSize, bold: true})),
  ];
  return (
    <div style={{position: 'absolute', right: cfg.captionRight, left: cfg.captionLeft, top: cfg.captionTop, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12}}>
      {rows.map((r, i) => (
        <BandRow key={i} t={t} r={r} hl={d.hl} color={C.text} accent={C.accent} />
      ))}
    </div>
  );
};

/* ───────── pieces ───────── */
const Tag: React.FC<{t: number; g: Tg; i: number}> = ({t, g, i}) => {
  const k = p(q12(t), g.at + 0.04, 0.28, pop);
  if (k <= 0) return null;
  const right = g.x === undefined ? 26 : undefined;
  return (
    <div dir="rtl" style={{position: 'absolute', right, left: g.x, bottom: g.y ?? 26 + i * 0, top: undefined, background: B.lilac, border: `5px solid ${INK}`, borderRadius: 20, padding: '4px 28px 12px', transform: `scale(${k}) rotate(${i % 2 ? 2 : -2}deg)`, transformOrigin: '100% 100%', boxShadow: `8px 8px 0 ${INK}`}}>
      <div style={{fontFamily: AR, fontSize: 58, color: INK, WebkitTextStroke: `1.5px ${INK}`, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{g.text}</div>
      {g.role && <div style={{fontFamily: AR, fontSize: 34, color: B.purple, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{g.role}</div>}
    </div>
  );
};
const Stamps: React.FC<{t: number; list?: At[]}> = ({t, list}) =>
  list && list.length ? (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {list.map((s, i) => (
        <Stamp
          key={i}
          t={q12(t)}
          at={s.at}
          x={s.x ?? SX + [0, 60, -70, 40, -40, 80][i % 6]}
          y={s.y ?? SY + 250 - (i % 4) * 150}
          rot={s.rot ?? [-9, 7, -5, 10, -12, 6][i % 6]}
          text={s.text}
          w={s.w ?? Math.max(260, s.text.length * 42 + 90)}
          size={s.size ?? 74}
          color={s.dark ? INK : B.purple}
        />
      ))}
    </svg>
  ) : null;
const Bubbles: React.FC<{t: number; list?: At[]; green?: boolean}> = ({t, list, green}) =>
  list && list.length ? (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {list.map((s, i) => {
        const w = s.w ?? Math.min(760, Math.max(300, s.text.length * 30 + 80));
        return <Bubble key={i} t={t} at={s.at} x={s.x ?? SX + (i % 2 ? -40 : 40)} y={s.y ?? SY - 250 + (i % 5) * 120} text={s.text} w={w} size={s.size ?? 44} fill={green ? '#DCF8C6' : i % 2 ? B.lilac : C.light} tail={i % 2 ? 'l' : 'r'} />;
      })}
    </svg>
  ) : null;

/** a photo (or screenshot) in the meshed card: slow push-in / pull-out alternating, tags, badge */
const PhotoShot: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const k = p(q12(t), s.a, 0.22, pop);
  const u = clamp((t - s.a) / Math.max(1, s.b - s.a));
  const z = s.zin ? 1.02 + 0.06 * u : 1.08 - 0.06 * u;
  const contain = s.fit === 'contain';
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: `${SX}px ${SY}px`}}>
      <Card
        bg={contain ? C.fill : INK}
        over={
          <>
            {s.note !== undefined && <Note t={t} at={s.note} />}
            {(s.tags as Tg[] | undefined)?.map((g, i) => <Tag key={i} t={t} g={g} i={i} />)}
            {s.badge && <Badge t={t} at={s.badge.at} logo={s.badge.logo} name={s.badge.name} />}
          </>
        }
      >
        <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: contain ? 'contain' : 'cover', objectPosition: s.pos ?? '50% 40%', transform: `scale(${contain ? 0.94 + (z - 1) : z})`}} />
      </Card>
    </div>
  );
};
const Badge: React.FC<{t: number; at: number; logo?: string; name?: string}> = ({t, at, logo, name}) => {
  const k = p(q12(t), at, 0.3, pop);
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 24, top: 24, width: 230, height: 150, borderRadius: 24, background: '#fff', border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k}) rotate(-4deg)`}}>
      {logo ? <Img src={staticFile(`logo/${logo}.png`)} style={{maxWidth: 180, maxHeight: 110}} /> : <div dir="rtl" style={{fontFamily: AR, fontSize: 48, color: INK, WebkitTextStroke: `1.2px ${INK}`}}>{name}</div>}
    </div>
  );
};
const VideoShot: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const k = p(q12(t), s.a, 0.22, pop);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: `${SX}px ${SY}px`}}>
      <Card over={(s.tags as Tg[] | undefined)?.map((g, i) => <Tag key={i} t={t} g={g} i={i} />)}>
        <Sequence from={sec(s.a)} durationInFrames={Math.max(1, sec(s.b - s.a))} layout="none">
          <AbsoluteFill>
            <OffthreadVideo src={staticFile(s.src)} startFrom={sec(s.from ?? 0)} muted={!s.vol} volume={s.vol ?? 0} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? 'center'}} />
          </AbsoluteFill>
        </Sequence>
      </Card>
    </div>
  );
};
/** client logos on white rounded cards (or the brand name set in type where no logo file exists) */
const LogoShot: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const list: {logo?: string; name?: string; at: number}[] = s.logos;
  const n = list.length;
  const cols = n <= 1 ? 1 : n <= 4 ? 2 : 3;
  const tw = n <= 1 ? 560 : n <= 4 ? 340 : 240;
  const th = n <= 1 ? 380 : n <= 4 ? 250 : 180;
  const gap = 30;
  const rows = Math.ceil(n / cols);
  const w0 = cols * tw + (cols - 1) * gap;
  const h0 = rows * th + (rows - 1) * gap;
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Disc t={t} at={s.a} color={s.disc ?? B.lilac} r={400} />
      </svg>
      {list.map((l, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const k = p(q12(t), l.at, 0.3, pop);
        if (k <= 0) return null;
        const rot = (random('lg' + i + s.a) - 0.5) * 7;
        return (
          <div key={i} style={{position: 'absolute', left: SX - w0 / 2 + c * (tw + gap), top: SY - h0 / 2 + r * (th + gap), width: tw, height: th, borderRadius: 28, background: '#fff', border: `5px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k}) rotate(${rot}deg)`}}>
            {l.logo ? (
              <Img src={staticFile(`logo/${l.logo}.png`)} style={{maxWidth: tw - 70, maxHeight: th - 60}} />
            ) : (
              <div dir="rtl" style={{fontFamily: AR, fontSize: n <= 1 ? 96 : n <= 4 ? 66 : 50, color: B.purple, WebkitTextStroke: `2px ${B.purple}`, textAlign: 'center', lineHeight: 1.2, padding: 16}}>{l.name}</div>
            )}
          </div>
        );
      })}
    </>
  );
};
/** the 55-brand wall */
const WALL = 'azdan refee kanaf quiet happytime naya maron sukoon cannol labka dia reef alawaly masla laheef arena hny tarkheem dulcia lilaki saj basateen mahshoma secret special arjan dyari'.split(' ');
const LogoWall: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const tq = q12(t);
  const cols = 5;
  const tw = 140;
  const th = 100;
  return (
    <Card bg="#FFFFFF">
      <div style={{position: 'absolute', inset: 0, background: C.fill}} />
      {WALL.map((n, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const k = p(tq, s.a + (c + r) * 0.08, 0.3, pop);
        return (
          <div key={n} style={{position: 'absolute', left: 26 + c * (tw + 11), top: 48 + r * (th + 15), width: tw, height: th, borderRadius: 16, background: '#fff', border: `3px solid ${hexA(INK, 0.12)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k})`, opacity: k > 0 ? 1 : 0}}>
            <Img src={staticFile(`logo/${n}.png`)} style={{maxWidth: tw - 30, maxHeight: th - 30}} />
          </div>
        );
      })}
    </Card>
  );
};
/** team polaroids */
const TeamWall: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const list: string[] = s.list;
  const cols = s.cols ?? 4;
  const tw = s.tw ?? 170;
  const th = s.th ?? 210;
  const gap = 18;
  const rows = Math.ceil(list.length / cols);
  const w0 = cols * tw + (cols - 1) * gap;
  const h0 = rows * th + (rows - 1) * gap;
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Disc t={t} at={s.a} color={s.disc ?? B.purple} r={420} />
      </svg>
      {list.map((src, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const k = p(q12(t), s.a + 0.1 + i * (s.step ?? 0.08), 0.28, pop);
        const rot = (random('tw' + src + i) - 0.5) * 8;
        return (
          <div key={src + i} style={{position: 'absolute', left: SX - w0 / 2 + c * (tw + gap), top: SY - h0 / 2 + r * (th + gap), width: tw, height: th, background: '#fff', padding: 8, paddingBottom: 24, border: `4px solid ${INK}`, borderRadius: 10, boxShadow: `6px 6px 0 ${hexA(INK, 0.85)}`, transform: `scale(${k}) rotate(${rot}deg)`, opacity: k > 0 ? 1 : 0}}>
            <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', borderRadius: 4}} />
          </div>
        );
      })}
    </>
  );
};
/** overlapping voices: speech bubbles cascade over a soft disc (optionally over a photo) */
const VoicesShot: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const lines: At[] = s.lines;
  const shown = lines.filter((l) => q12(t) >= l.at);
  const last = shown.slice(-5);
  return (
    <>
      {s.photo ? (
        <PhotoShot t={t} s={{...s, src: s.photo, tags: s.tags, zin: true}} />
      ) : (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <Disc t={t} at={s.a} color={s.disc ?? B.purple} r={400} />
        </svg>
      )}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {last.map((l, j) => {
          const i = lines.indexOf(l);
          const w = Math.min(720, Math.max(300, l.text.length * 30 + 90));
          const x = SX + ((i * 137) % 3 - 1) * 70;
          const y = SY - 290 + j * 140;
          return <Bubble key={i} t={t} at={l.at} x={x} y={y} text={l.text} w={w} size={44} fill={s.green ? '#DCF8C6' : i % 2 ? B.lilac : C.light} tail={i % 2 ? 'l' : 'r'} />;
        })}
      </svg>
      {s.pop && (() => {
        const k = p(q12(t), s.pop.at, 0.3, pop);
        return k > 0 ? (
          <div style={{position: 'absolute', left: SX - 300, top: SY - 80, width: 600, borderRadius: 24, overflow: 'hidden', border: `6px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, transform: `scale(${k}) rotate(-3deg)`}}>
            <Img src={staticFile(s.pop.src)} style={{width: '100%', display: 'block'}} />
          </div>
        ) : null;
      })()}
    </>
  );
};
/** WhatsApp chat mock */
const ChatShot: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const msgs: {who: string; text: string; at: number; me?: boolean}[] = s.msgs;
  return (
    <Card bg="#EFE7DD">
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 110, background: '#075E54', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 34px'}}>
        <div dir="rtl" style={{fontFamily: AR, fontSize: 50, color: '#fff'}}>{s.title ?? 'قروب الإبداعي'}</div>
      </div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 150, display: 'flex', flexDirection: 'column', gap: 28}}>
        {msgs.map((m, i) => {
          const k = p(q12(t), m.at, 0.25, pop);
          if (k <= 0) return null;
          return (
            <div key={i} dir="rtl" style={{alignSelf: m.me ? 'flex-start' : 'flex-end', maxWidth: 620, background: m.me ? '#DCF8C6' : '#fff', borderRadius: 22, padding: '14px 26px 18px', boxShadow: '0 3px 0 rgba(0,0,0,.12)', transform: `scale(${k})`, transformOrigin: m.me ? '0 0' : '100% 0'}}>
              <div style={{fontFamily: AR, fontSize: 36, color: m.me ? '#128C7E' : B.purple}}>{m.who}</div>
              <div style={{fontFamily: AR, fontSize: 50, color: INK, lineHeight: 1.35}}>{m.text}</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
/** the 60%-sold building vs. the 3/14 Trello card */
const SplitShot: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const k2 = p(q12(t), s.at2, 0.3, pop);
  const bar = p(t, s.at2 + 0.2, 0.8);
  return (
    <Card bg={C.fill}>
      <div style={{position: 'absolute', left: 0, top: 0, width: CW / 2 - 4, height: CH, overflow: 'hidden'}}>
        <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '62% 30%'}} />
      </div>
      <div style={{position: 'absolute', left: CW / 2 - 4, top: 0, width: 8, height: CH, background: INK}} />
      {k2 > 0 && (
        <div style={{position: 'absolute', left: CW / 2 + 30, top: CH / 2 - 170, width: CW / 2 - 60, height: 340, background: '#fff', borderRadius: 24, border: `5px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, padding: 26, transform: `scale(${k2}) rotate(2deg)`}}>
          <div style={{width: 90, height: 18, borderRadius: 9, background: '#C9E7F7'}} />
          <div dir="rtl" style={{fontFamily: AR, fontSize: 46, color: INK, marginTop: 16}}>مهام العقود</div>
          <div style={{marginTop: 30, height: 30, borderRadius: 15, background: hexA(INK, 0.12), overflow: 'hidden'}}>
            <div style={{width: `${21 * bar}%`, height: '100%', background: '#E04A3A'}} />
          </div>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 60, color: '#E04A3A', marginTop: 20}}>3/14</div>
        </div>
      )}
    </Card>
  );
};
const MemeShot: React.FC<{t: number; s: Shot}> = ({s}) => (
  <Card>
    <Sequence from={sec(s.a)} durationInFrames={Math.max(1, sec(s.b - s.a))} layout="none">
      <AbsoluteFill style={{filter: 'saturate(.95) contrast(1.04)'}}>
        <OffthreadVideo src={staticFile(s.src)} startFrom={sec(s.from ?? 0)} muted={!s.vol} volume={s.vol ?? 0} style={{width: '100%', height: '100%', objectFit: s.fit ?? 'cover', objectPosition: s.pos ?? 'center', background: INK}} />
      </AbsoluteFill>
    </Sequence>
  </Card>
);

/* ───────── drawn pieces ───────── */
const Perfume: React.FC<{t: number; at: number}> = ({t, at}) => (
  <Boil t={t} seed="prf">
    <Ink t={t} at={at} d={rr(-110, -60, 220, 230, 40)} fill={B.lilac} w={8} />
    <Ink t={t} at={at + 0.1} d={rr(-40, -130, 80, 70, 10)} fill={INK} w={8} />
    <Ink t={t} at={at + 0.15} d={rr(-60, -170, 120, 44, 12)} fill={B.purple} w={7} />
    <Ink t={t} at={at + 0.25} d="M-60 40 Q0 0 60 40" w={7} color={C.fill} />
    <Sparkle t={t} at={at + 0.3} x={150} y={-140} r={22} />
    <Sparkle t={t} at={at + 0.4} x={-150} y={-60} r={16} />
  </Boil>
);
const Bag: React.FC<{t: number; at: number; label: string}> = ({t, at, label}) => (
  <Boil t={t} seed="bag">
    <Ink t={t} at={at} d="M-150 190 Q-200 20 -120 -110 L-70 -160 Q0 -140 70 -160 L120 -110 Q200 20 150 190 Q0 220 -150 190 Z" fill="#D9B98A" w={8} />
    <Ink t={t} at={at + 0.1} d="M-90 -140 Q0 -110 90 -140" w={12} color="#8C6A3A" />
    <Ink t={t} at={at + 0.15} d={rr(-110, -30, 220, 120, 14)} fill={C.fill} w={6} />
    {q12(t) >= at + 0.3 && (
      <text x={0} y={52} fontFamily={AR} fontSize={70} fill={B.purple} textAnchor="middle" direction="rtl" style={{WebkitTextStroke: `1.5px ${B.purple}`}}>{label}</text>
    )}
  </Boil>
);
const ICON: Record<string, React.FC<{t: number; at: number}>> = {
  building: Building,
  samosa: Samosa,
  jalabiya: Jalabiya,
  cake: Cake,
  cup: Cup,
  perfume: Perfume,
  steak: (pp) => <Steak {...pp} temp={0.7} />,
  sack: (pp) => <Bag {...pp} label="أعلاف" />,
  bag: (pp) => <Bag {...pp} label="محاصيل" />,
  megaphone: Megaphone,
  drum: Drumstick,
  meat: Meat,
};
const Icons: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const items: {icon: string; at: number; label?: string}[] = s.items;
  const n = items.length;
  const cols = n <= 1 ? 1 : n <= 4 ? 2 : 3;
  const step = n <= 1 ? 0 : n <= 4 ? 300 : 250;
  const rows = Math.ceil(n / cols);
  const sc = n <= 1 ? 1.2 : n <= 4 ? 0.82 : 0.66;
  return (
    <g>
      <Disc t={t} at={s.a} color={s.disc ?? B.lilac} r={410} />
      {items.map((it, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const x = SX + (c - (cols - 1) / 2) * step * (cols === 3 ? 1 : 1);
        const y = SY + (r - (rows - 1) / 2) * (step * 0.95) - (it.label ? 20 : 0);
        const Ic = ICON[it.icon];
        return (
          <g key={i}>
            <Pop t={t} at={it.at} x={x} y={y}>
              <circle r={n <= 1 ? 0 : 128} fill={C.fill} stroke={INK} strokeWidth={n <= 1 ? 0 : 6} />
              <g transform={`scale(${sc})`}>{Ic ? <Ic t={t} at={it.at} /> : null}</g>
            </Pop>
            {it.label && <Label t={t} at={it.at + 0.1} x={x} y={y + (n <= 1 ? 300 : 175)} text={it.label} size={n <= 1 ? 70 : 46} color={INK} />}
          </g>
        );
      })}
    </g>
  );
};
const Count: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const k = p(q12(t), s.at, s.dur ?? 1.2, (x) => x);
  return (
    <g>
      <Disc t={t} at={s.a} color={s.disc ?? B.purple} r={410} />
      {q12(t) >= s.at && (
        <text x={SX} y={SY + 60} fontFamily={SANS} fontWeight={700} fontSize={s.size ?? 230} fill={C.light} textAnchor="middle" style={{letterSpacing: -6}}>
          {(s.plus ? '+' : '') + Math.round(s.n * k).toLocaleString('en-US')}
        </text>
      )}
      <Label t={t} at={s.at + 0.2} x={SX} y={SY + 220} text={s.label} size={76} color={B.lilac} />
      <Sparkle t={t} at={s.at + 0.3} x={SX - 280} y={SY - 220} />
      <Sparkle t={t} at={s.at + 0.4} x={SX + 290} y={SY - 160} r={20} />
    </g>
  );
};
const QM: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={s.disc ?? B.purple} />
    <Label t={t} at={s.a + 0.06} x={SX} y={SY + 90} text={s.text ?? '؟'} size={s.text ? 150 : 300} color={C.light} />
    <Label t={t} at={s.a + 0.3} x={SX - 210} y={SY - 70} text="؟" size={150} color={B.lilac} />
    <Label t={t} at={s.a + 0.48} x={SX + 220} y={SY - 20} text="؟" size={120} color={B.lilac} />
  </g>
);
const Plain: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={s.disc ?? B.lilac} r={410} />
    {s.label && <Label t={t} at={s.a + 0.1} x={SX} y={SY + 40} text={s.label} size={s.size ?? 110} color={s.disc === B.purple || s.disc === INK ? C.light : B.purple} />}
    <Sparkle t={t} at={s.a + 0.25} x={SX - 260} y={SY - 210} />
    <Sparkle t={t} at={s.a + 0.35} x={SX + 270} y={SY + 200} r={20} />
  </g>
);
const Journey: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const steps: string[] = ['بريف', 'توجه فني', 'تصميم', 'تعديل', 'اعتماد', 'نشر'];
  return (
    <g>
      <Disc t={t} at={s.a} color={B.lilac} r={410} />
      <Ink t={t} at={s.a + 0.1} dur={1.2} d={`M${SX - 300} ${SY + 250} C${SX - 100} ${SY + 250} ${SX - 300} ${SY} ${SX} ${SY} S${SX + 100} ${SY - 250} ${SX + 300} ${SY - 250}`} w={8} color={B.purple} />
      {steps.map((x, i) => {
        const u = i / (steps.length - 1);
        const px = SX - 300 + 600 * u;
        const py = SY + 250 - 500 * u;
        return (
          <g key={i}>
            <Pop t={t} at={s.a + 0.25 + i * 0.22} x={px} y={py}>
              <circle r={22} fill={i === 3 ? '#E04A3A' : B.purple} stroke={INK} strokeWidth={5} />
            </Pop>
            <Label t={t} at={s.a + 0.3 + i * 0.22} x={px + (i % 2 ? 110 : -110)} y={py + 14} text={x} size={44} color={INK} />
          </g>
        );
      })}
    </g>
  );
};
const Brief: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={B.purple} r={410} />
    <g transform={`translate(${SX} ${SY})`}>
      <Boil t={t} seed="brf">
        <Ink t={t} at={s.a + 0.05} d={rr(-210, -260, 420, 520, 20)} fill={C.fill} w={8} />
        <Label t={t} at={s.a + 0.2} x={0} y={-180} text="بريف" size={64} color={B.purple} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Ink key={i} t={t} at={s.write + i * 0.15} dur={0.3} d={`M-150 ${-100 + i * 60} H${150 - (i % 2) * 70}`} w={14} color={hexA(INK, 0.35)} />
        ))}
        {q12(t) >= s.erase && <Ink t={t} at={s.erase} dur={0.3} d="M-180 -230 L180 230 M180 -230 L-180 230" w={18} color="#E04A3A" />}
      </Boil>
    </g>
    <Stamp t={q12(t)} at={s.edit} x={SX + 120} y={SY + 160} text="تعديل" w={300} size={74} rot={-10} />
  </g>
);
const Cal3: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const labels: {text: string; at: number}[] = s.labels;
  const cur = [...labels].reverse().find((l) => q12(t) >= l.at);
  const jolt = cur && q12(t) < cur.at + 2 / 12 ? 1.08 : 1;
  return (
    <g>
      <Disc t={t} at={s.a} color={B.lilac} r={410} />
      <g transform={`translate(${SX} ${SY + 20})`}>
        <Boil t={t} seed="c3">
          <Ink t={t} at={s.a} d={rr(-220, -210, 440, 430, 22)} fill={C.fill} w={8} />
          <Ink t={t} at={s.a + 0.1} d="M-198 -210 H198 Q220 -210 220 -188 V-100 H-220 V-188 Q-220 -210 -198 -210 Z" fill={B.purple} w={8} />
          <Ink t={t} at={s.a + 0.2} d="M-120 -240 V-170 M120 -240 V-170" w={14} />
        </Boil>
        {cur && (
          <g transform={`scale(${jolt})`}>
            <text x={0} y={90} fontFamily={AR} fontSize={130} fill={cur === labels[labels.length - 1] ? '#E04A3A' : INK} textAnchor="middle" direction="rtl" style={{WebkitTextStroke: `2px currentColor`}}>{cur.text}</text>
          </g>
        )}
      </g>
    </g>
  );
};
const Week: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const days = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس'];
  return (
    <g>
      <Disc t={t} at={s.a} color={B.lilac} r={410} />
      {days.map((d, i) => {
        const x = SX + 240 - i * 120;
        const off = i === 4 && q12(t) >= s.xAt;
        return (
          <g key={i}>
            <Pop t={t} at={s.a + 0.1 + i * 0.12} x={x} y={SY}>
              <path d={rr(-52, -110, 104, 220, 16)} fill={off ? '#F6D2D2' : C.fill} stroke={INK} strokeWidth={6} />
              <text x={0} y={-60} fontFamily={AR} fontSize={30} fill={INK} textAnchor="middle" direction="rtl">{d}</text>
              {!off && q12(t) >= s.a + 0.3 + i * 0.12 && <path d="M-24 20 l16 18 l34 -44" fill="none" stroke={B.purple} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
            </Pop>
            {off && <Ink t={t} at={s.xAt} dur={0.25} d={`M${x - 40} ${SY - 30} L${x + 40} ${SY + 70} M${x + 40} ${SY - 30} L${x - 40} ${SY + 70}`} w={12} color="#E04A3A" />}
          </g>
        );
      })}
    </g>
  );
};
const Sizes: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const f: [number, number, string][] = [[180, 320, '9:16'], [240, 240, '1:1'], [320, 180, '16:9'], [240, 300, '4:5']];
  const pos = [[SX - 190, SY - 150], [SX + 160, SY - 170], [SX - 150, SY + 190], [SX + 180, SY + 180]];
  return (
    <g>
      <Disc t={t} at={s.a} color={B.purple} r={410} />
      {f.map(([w, h, l], i) => (
        <Pop key={i} t={t} at={s.ats[i] ?? s.a + i * 0.3} x={pos[i][0]} y={pos[i][1]} rot={[-6, 5, -3, 7][i]}>
          <path d={rr(-w / 2, -h / 2, w, h, 14)} fill={C.fill} stroke={INK} strokeWidth={6} />
          <text x={0} y={18} fontFamily={SANS} fontWeight={700} fontSize={52} fill={B.purple} textAnchor="middle">{l}</text>
        </Pop>
      ))}
    </g>
  );
};
const Swatches: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const sets = [['#F6B26B', '#E06666', '#A64D79', '#6A329F'], ['#B45F06', '#BF9000', '#783F04', '#E69138']];
  return (
    <g>
      <Disc t={t} at={s.a} color={B.lilac} r={410} />
      {sets.map((set, r) =>
        set.map((c, i) => (
          <Pop key={r + '-' + i} t={t} at={s.ats[r] + i * 0.08} x={SX - 240 + i * 160} y={SY - 110 + r * 240}>
            <path d={rr(-66, -90, 132, 180, 16)} fill={c} stroke={INK} strokeWidth={6} />
          </Pop>
        )),
      )}
      <Label t={t} at={s.ats[0] + 0.3} x={SX} y={SY - 240} text="الغروب" size={60} color={INK} />
      <Label t={t} at={s.ats[1] + 0.3} x={SX} y={SY + 300} text="الخريف" size={60} color={INK} />
    </g>
  );
};
const Names: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const list: {text: string; at: number}[] = s.names;
  return (
    <g>
      <Disc t={t} at={s.a} color={s.disc ?? B.purple} r={410} />
      {list.map((n, i) => (
        <NameCard key={i} t={t} at={n.at} x={SX + (list.length === 1 ? 0 : i ? -170 : 170)} y={SY + 40} name={n.text} rot={i ? 5 : -5} crown={s.crown} />
      ))}
    </g>
  );
};
const Habib: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const k = p(q12(t), s.fly, 1.2, Easing.bezier(0.65, 0, 0.35, 1));
  const x = SX - 330 + 660 * k;
  const y = SY - 230 - Math.sin(k * Math.PI) * 90;
  return (
    <g>
      <Disc t={t} at={s.a} color={INK} r={410} />
      <NameCard t={t} at={s.a + 0.05} x={SX} y={SY + 60} name="حبيب" rot={-4} />
      {q12(t) >= s.fly && (
        <g>
          <path d={`M${SX - 330} ${SY - 230} Q${SX} ${SY - 420} ${x} ${y}`} fill="none" stroke={B.lilac} strokeWidth={6} strokeDasharray="14 14" />
          <g transform={`translate(${x} ${y}) rotate(${-20 + 40 * k})`}><Plane /></g>
        </g>
      )}
    </g>
  );
};
const Bulbs: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={INK} r={410} />
    {[-260, -130, 0, 130, 260].map((dx, i) => (
      <Bulb key={i} t={t} at={s.a + 0.05 + i * 0.06} x={SX + dx} y={SY + (i % 2) * 70} lit={s.lit + i * 0.2} />
    ))}
  </g>
);
const StartDraw: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={B.purple} />
    {t < s.mega && <g transform={`translate(${SX} ${SY + 20})`}><Calendar t={t} at={s.a + 0.2} label="2026" /></g>}
    {t >= s.mega && <g transform={`translate(${SX + 20} ${SY})`}><Megaphone t={t} at={s.mega} /></g>}
    <Sparkle t={t} at={s.mega + 0.3} x={SX - 250} y={SY - 230} />
    <Label t={t} at={s.mega + 0.3} x={SX} y={SY + 320} text="وكالة تسويق" color={C.light} size={60} />
  </g>
);
const Edits: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={B.lilac} r={400} />
    <g transform={`translate(${SX} ${SY})`}>
      <Boil t={t} seed="art">
        <Ink t={t} at={s.a + 0.05} d={rr(-210, -250, 420, 500, 20)} fill={C.fill} w={8} />
        <Ink t={t} at={s.a + 0.2} d="M-150 -170 H150 M-150 -110 H90 M-150 140 H60" w={14} color={B.lilac} />
        <Ink t={t} at={s.a + 0.25} d="M-100 30 a60 60 0 1 0 0.1 0" fill={B.purple} w={6} />
        <Ink t={t} at={s.a + 0.35} d="M40 -30 h100 v100 h-100 Z" fill={INK} w={6} />
      </Boil>
    </g>
    {q12(t) >= s.at && (
      <text x={SX} y={SY - 300} fontFamily={SANS} fontWeight={700} fontSize={84} fill={B.purple} textAnchor="middle">
        +{Math.round(460 * p(q12(t), s.at, 1.2, (x) => x))}
      </text>
    )}
    {[[SX - 120, SY - 170, -12], [SX + 140, SY - 60, 9], [SX - 90, SY + 60, -6], [SX + 110, SY + 190, 12], [SX - 150, SY + 250, -15]].map(([x, y, r], i) => (
      <Stamp key={i} t={q12(t)} at={s.stamp + i * 0.2} x={x} y={y} rot={r} text="تعديل" w={330} size={70} color={i % 2 ? INK : B.purple} />
    ))}
  </g>
);
const PhoneDraw: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={B.purple} r={400} />
    <g transform={`translate(${SX} ${SY + 10})`}><Phone t={t} at={s.a + 0.06} /></g>
    {(s.bubbles as At[]).map((b, i) => (
      <Bubble key={i} t={t} at={b.at} x={SX + (i % 2 ? -10 : 20)} y={SY - 130 + i * 150} text={b.text} w={Math.min(520, Math.max(260, b.text.length * 30 + 60))} size={44} fill={i % 2 ? C.light : B.lilac} />
    ))}
  </g>
);
const Menus: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={B.lilac} r={400} />
    {[[-210, -10], [0, 0], [210, 10]].map(([dx, r], i) => (
      <Pop key={i} t={t} at={s.ats[i]} x={SX + dx} y={SY} rot={r} s={1.2}><Menu n={String(i + 1)} /></Pop>
    ))}
  </g>
);
const SplitMeat: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={B.purple} r={400} />
    <Pop t={t} at={s.a + 0.03} x={SX} y={SY}>
      <circle r={290} fill={C.light} stroke={INK} strokeWidth={8} />
    </Pop>
    <Ink t={t} at={s.a + 0.25} dur={0.3} d={`M${SX} ${SY - 270} V${SY + 270}`} w={10} color={B.purple} />
    <g transform={`translate(${SX + 130} ${SY})`}><Drumstick t={t} at={s.at1} /></g>
    <g transform={`translate(${SX - 130} ${SY}) scale(0.95)`}><Meat t={t} at={s.at2} /></g>
  </g>
);
const StoreDraw: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={B.lilac} r={400} />
    <g transform={`translate(${SX} ${SY + 20})`}><Store t={t} at={s.a + 0.04} /></g>
  </g>
);
const RestDraw: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={B.lilac} r={400} />
    <g transform={`translate(${SX - 40} ${SY + 60})`}><Cup t={t} at={s.a + 0.06} /></g>
    {['Z', 'z', 'z'].map((z, i) => {
      const k = p(t, s.z + i * 0.25, 0.8);
      return k > 0 ? (
        <text key={i} x={SX + 150 + i * 60} y={SY - 120 - i * 70 - k * 20} fontFamily={SANS} fontWeight={700} fontSize={90 - i * 18} fill={B.purple} opacity={Math.min(1, k * 3)}>{z}</text>
      ) : null;
    })}
  </g>
);
const TrophyDraw: React.FC<{t: number; s: Shot}> = ({t, s}) => (
  <g>
    <Disc t={t} at={s.a} color={B.purple} r={400} />
    {Array.from({length: 12}, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <Ink key={i} t={t} at={s.a + 0.3} dur={0.25} w={8} color={B.lilac} d={`M${SX + Math.cos(a) * 300} ${SY + Math.sin(a) * 300} L${SX + Math.cos(a) * (360 + (i % 2) * 30)} ${SY + Math.sin(a) * (360 + (i % 2) * 30)}`} />;
    })}
    <g transform={`translate(${SX} ${SY + 20})`}><Trophy t={t} at={s.a + 0.04} /></g>
  </g>
);
const OM: React.FC<{t: number; s: Shot}> = ({t, s}) => {
  const k = p(q12(t), s.a + 0.1, 0.35, pop);
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Disc t={t} at={s.a} color={B.purple} r={410} />
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <Ink key={i} t={t} at={s.a + 0.3} dur={0.25} w={8} color={B.lilac} d={`M${SX + Math.cos(a) * 300} ${SY + Math.sin(a) * 300} L${SX + Math.cos(a) * (360 + (i % 2) * 30)} ${SY + Math.sin(a) * (360 + (i % 2) * 30)}`} />;
        })}
      </svg>
      {k > 0 && (
        <div style={{position: 'absolute', left: SX - 230, top: SY - 130, transform: `scale(${k})`}}>
          <LogoSvg color={C.light} width={460} />
        </div>
      )}
    </>
  );
};

const SVG_KINDS: Record<string, React.FC<{t: number; s: Shot}>> = {
  icons: Icons, count: Count, qm: QM, plain: Plain, journey: Journey, brief: Brief, cal3: Cal3, week: Week, sizes: Sizes, swatches: Swatches, names: Names, habib: Habib, bulbs: Bulbs, start: StartDraw, edits: Edits, phone: PhoneDraw, menus: Menus, splitmeat: SplitMeat, store: StoreDraw, rest: RestDraw, trophy: TrophyDraw,
  reel: ({t, s}) => (
    <g>
      <Disc t={t} at={s.a} color={B.lilac} r={390} />
      <TrelloReel t={t} at={s.a + 0.02} spin={s.spin} stop={s.stop} />
    </g>
  ),
  board: ({t, s}) => (
    <g>
      <Disc t={t} at={s.a} color={B.purple} r={400} />
      <Board t={t} at={s.a + 0.3} count={21} />
      {q12(t) >= s.at && (
        <text x={SX} y={SY + 330} fontFamily={SANS} fontWeight={700} fontSize={80} fill={C.light} textAnchor="middle">+{Math.round(2240 * p(q12(t), s.at, 1.4, (x) => x)).toLocaleString('en-US')}</text>
      )}
    </g>
  ),
};
const HTML_KINDS: Record<string, React.FC<{t: number; s: Shot}>> = {
  photo: PhotoShot, video: VideoShot, logo: LogoShot, logowall: LogoWall, team: TeamWall, voices: VoicesShot, chat: ChatShot, split: SplitShot, meme: MemeShot, om: OM,
};
const Stage: React.FC<{t: number}> = ({t}) => {
  const s = (D.shots as Shot[]).find((x) => t >= x.a && t < x.b);
  if (!s) return null;
  const Svg = SVG_KINDS[s.kind];
  const Html = HTML_KINDS[s.kind];
  return (
    <>
      {Svg && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <Svg t={t} s={s} />
        </svg>
      )}
      {Html && <Html t={t} s={s} />}
      <Bubbles t={t} list={s.bubbles && s.kind !== 'phone' ? s.bubbles : undefined} green={s.green} />
      <Stamps t={t} list={s.stamps} />
    </>
  );
};

/* ───────── scene title cards ───────── */
const TitleCard: React.FC<{t: number; a: number; b: number; n: string; title: string}> = ({t, a, b, n, title}) => {
  const k = p(q12(t), a, 0.35, pop);
  const k2 = p(q12(t), a + 0.18, 0.35, pop);
  const out = p(t, b - 0.25, 0.25);
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <Paper color={B.purple} />
      <Chrome light />
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 200, color: B.lilac, transform: `scale(${0.6 + 0.4 * k})`, opacity: k}}>{n}</div>
      <div dir="rtl" style={{position: 'absolute', left: 100, right: 100, top: 560, textAlign: 'center', fontFamily: AR, fontSize: 120, color: C.light, WebkitTextStroke: `2.5px ${C.light}`, transform: `translateY(${(1 - k2) * 40}px)`, opacity: k2}}>{title}</div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Sparkle t={t} at={a + 0.3} x={560} y={380} />
        <Sparkle t={t} at={a + 0.4} x={1380} y={760} r={20} />
      </svg>
    </AbsoluteFill>
  );
};
const Final: React.FC<{t: number; a: number; sub: number}> = ({t, a, sub}) => {
  const k = p(q12(t), sub, 0.4, pop);
  return (
    <AbsoluteFill>
      <BrandScene t={t} A={a} S={a + 0.12} yearAt={a + 0.6} year="2026" />
      <div dir="rtl" style={{position: 'absolute', left: 1000, right: 80, top: 430, textAlign: 'center', fontFamily: AR, fontSize: 92, color: C.light, WebkitTextStroke: `2px ${C.light}`, lineHeight: 1.4, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>
        سنة كبرنا فيها..
        <br />
        <span style={{color: B.lilac, WebkitTextStroke: `2px ${B.lilac}`}}>وكثرت فيها السوالف</span>
      </div>
    </AbsoluteFill>
  );
};

const Story: React.FC = () => {
  const t = useT();
  const title = D.titles.find((x: any) => t >= x.a && t < x.b);
  const brand = D.brands.find((x: any) => t >= x.a && t < x.b);
  return (
    <AbsoluteFill>
      <Paper />
      <Chrome />
      {!title && !brand && <Stage t={t} />}
      <Captions t={t} />
      {brand && (brand.final ? <Final t={t} a={brand.a} sub={brand.sub} /> : <Final t={t} a={brand.a} sub={brand.sub} />)}
      {title && <TitleCard t={t} {...title} />}
    </AbsoluteFill>
  );
};

const SFX: React.FC<{at: number; src: string; v: number; len?: number}> = ({at, src, v, len = 0.6}) => (
  <Sequence from={Math.max(0, sec(at))} durationInFrames={Math.max(1, sec(len))}>
    <Audio src={staticFile(src)} volume={v} />
  </Sequence>
);
/* ───────── free layers added from the control panel: text in the film's font, and pictures ───────── */
type Ov = {kind: 'text' | 'image'; a: number; b: number; x: number; y: number; text?: string; size?: number; color?: string; bold?: boolean; src?: string; w?: number; rot?: number; box?: boolean};
const Overlays: React.FC<{t: number}> = ({t}) => (
  <>
    {((D.overlays ?? []) as Ov[]).filter((o) => t >= o.a && t < o.b).map((o, i) => {
      const k = p(q12(t), o.a, 0.28, pop);
      const common: React.CSSProperties = {position: 'absolute', left: o.x, top: o.y, transform: `translate(-50%, -50%) scale(${k}) rotate(${o.rot ?? 0}deg)`};
      if (o.kind === 'image')
        return (
          <div key={i} style={{...common, width: o.w ?? 400, borderRadius: o.box === false ? 0 : 20, overflow: 'hidden', border: o.box === false ? undefined : `5px solid ${INK}`, boxShadow: o.box === false ? undefined : `8px 8px 0 ${INK}`}}>
            <Img src={staticFile(o.src ?? '')} style={{width: '100%', display: 'block'}} />
          </div>
        );
      const color = o.color ?? INK;
      return (
        <div key={i} dir="rtl" style={{...common, fontFamily: AR, fontSize: o.size ?? 90, color, whiteSpace: 'pre', textAlign: 'center', lineHeight: 1.25, WebkitTextStroke: o.bold === false ? undefined : `${Math.max(1, (o.size ?? 90) / 50)}px ${color}`, ...(o.box ? {background: B.lilac, border: `5px solid ${INK}`, borderRadius: 22, padding: '6px 30px 14px', boxShadow: `8px 8px 0 ${INK}`} : {})}}>
          {o.text}
        </div>
      );
    })}
  </>
);
const OverlayLayer: React.FC = () => <Overlays t={useT()} />;

// click on every word that appears: caption words, plus the words on tags, labels, bubbles, stamps and added text
export const CLICK0 = {on: true, src: 'sfx/click.wav', v: 0.15, extra: true};
export const THUNK0 = {on: true, src: 'sfx/thunk.wav', v: 0.12};
const clickCfg = (d: any) => ({...CLICK0, ...(d.click ?? {})});
const thunkCfg = (d: any) => ({...THUNK0, ...(d.thunk ?? {})});
const clicksOf = (d: any): number[] => {
  const k = clickCfg(d);
  if (!k.on) return [];
  const ts: number[] = (d.groups as any[]).filter((g) => !g.noclick).flatMap((g) => [...g.small, ...g.big].flat().map(([, t]: [string, number]) => t));
  if (k.extra) {
    (d.shots as any[]).forEach((s) => ['tags', 'labels', 'lines', 'names', 'bubbles', 'msgs'].forEach((f) =>
      (s[f] ?? []).forEach((x: any) => typeof x?.at === 'number' && x.text && ts.push(x.at))));
    (d.overlays ?? []).forEach((o: any) => o.kind === 'text' && ts.push(o.a));
  }
  ts.sort((x, y) => x - y);
  return ts.filter((t, i) => i === 0 || t - ts[i - 1] > 0.06);
};
const thunksOf = (d: any) => {
  const k = thunkCfg(d);
  return k.on ? (d.shots as Shot[]).flatMap((s) => ((s.stamps ?? []) as At[]).map((x) => ({at: x.at, src: k.src, v: k.v, len: 0.5}))) : [];
};
// every sound effect of the film as one list (the panel plays these itself, in sync, with Web Audio)
export const sfxEvents = (d: any) => [
  ...clicksOf(d).map((at) => ({at: at - 0.01, src: clickCfg(d).src, v: clickCfg(d).v, len: 0.25})),
  ...(d.sfx ?? []).filter((x: any) => !x.off),
  ...thunksOf(d),
];
export const Year: React.FC<{data?: any; liveSfx?: boolean; noVo?: boolean}> = ({data, liveSfx, noVo}) => {
  D = data ?? DATA;
  return (
  <AbsoluteFill style={{background: C.paper}}>
    <Story />
    <OverlayLayer />
    {!noVo && <Audio src={staticFile('media/vo-y26.wav')} />}
    {!liveSfx && sfxEvents(D).map((x: any, i: number) => <SFX key={i} at={x.at} src={x.src} v={x.v} len={x.len} />)}
  </AbsoluteFill>
  );
};

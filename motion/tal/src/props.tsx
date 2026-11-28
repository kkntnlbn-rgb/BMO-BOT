import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {Contact, Extrude} from './fx';
import {C, F, p, sec} from './theme';

/* ───────────── simple brand icons (navy line icons) ───────────── */
const ico = (d: React.ReactNode, c = C.brown) => (
  <svg viewBox="0 0 48 48" width="100%" height="100%" fill="none" stroke={c} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);
export const IcoHouse = () => ico(<><path d="M7 22 L24 8 L41 22" /><path d="M11 19 V40 H37 V19" /><path d="M20 40 V29 H28 V40" /></>);
export const IcoTent = () => ico(<><path d="M5 40 L24 9 L43 40 Z" /><path d="M24 9 V40" /><path d="M18 40 L24 28 L30 40" /></>);
export const IcoPalm = () => ico(<><path d="M24 42 C 24 32 25 24 27 16" /><path d="M27 16 C 20 10 12 12 8 17" /><path d="M27 16 C 32 9 39 9 42 14" /><path d="M27 16 C 25 10 22 7 17 6" /><path d="M14 42 H36" /></>);
export const IcoChair = () => ico(<><path d="M14 8 V26" /><path d="M34 8 V26" /><path d="M14 14 H34" /><path d="M10 26 H38 V31 H10 Z" /><path d="M13 31 V42" /><path d="M35 31 V42" /></>);
export const IcoCar = () => ico(<><path d="M8 30 L12 18 H36 L40 30" /><path d="M6 30 H42 V37 H6 Z" /><circle cx="14" cy="38" r="3.5" /><circle cx="34" cy="38" r="3.5" /></>);
export const IcoShop = () => ico(<><path d="M8 18 L11 8 H37 L40 18" /><path d="M8 18 H40 C 40 22 36 24 32 22 C 30 24 26 24 24 22 C 22 24 18 24 16 22 C 12 24 8 22 8 18" /><path d="M11 24 V41 H37 V24" /><path d="M20 41 V31 H28 V41" /></>);
export const IcoRoad = () => ico(<><path d="M16 42 L21 6" /><path d="M32 42 L27 6" /><path d="M24 10 V14" /><path d="M24 20 V25" /><path d="M24 31 V37" /></>);

/* ───────────── rounded photo card (same card language as LOH reactions) ───────────── */
export const PhotoCard: React.FC<{src: string; w: number; h: number; style?: React.CSSProperties}> = ({src, w, h, style}) => (
  <div style={{width: w, height: h, borderRadius: 44, overflow: 'hidden', border: `12px solid ${C.brown}`, background: '#000', boxShadow: '0 40px 70px rgba(24,40,49,.45)', ...style}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </div>
);

/** Reaction clip in a card; holds its first frame until `at`, plays muted from `from` */
export const ReactionCard: React.FC<{src: string; w: number; h: number; at: number; o: number; from?: number; style?: React.CSSProperties}> = ({src, w, h, at, o, from = 0, style}) => (
  <div style={{width: w, height: h, borderRadius: 44, overflow: 'hidden', border: `12px solid ${C.brown}`, background: '#000', boxShadow: '0 40px 70px rgba(24,40,49,.45)', ...style}}>
    <Sequence from={0} durationInFrames={Math.max(1, sec(at - o))}>
      <OffthreadVideo src={staticFile(src)} startFrom={sec(from)} endAt={sec(from) + 1} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </Sequence>
    <Sequence from={Math.max(0, sec(at - o))}>
      <OffthreadVideo src={staticFile(src)} startFrom={sec(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </Sequence>
  </div>
);

/* ───────────── 3D price tag ───────────── */
export const PriceTag3D: React.FC<{w: number; k: number; t: number; price: string; unit: string}> = ({w, k, t, price, unit}) => {
  const h = w * 0.62;
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <Contact x={w / 2} y={h * 1.02} w={w * 0.8} k={k} />
      <Extrude
        w={w}
        h={h}
        depth={w * 0.06}
        layers={14}
        rx={14 + Math.sin(t * 1.3) * 4}
        ry={(1 - k) * 200 - 12 + Math.sin(t * 1.1) * 10}
        rz={-6}
        scale={k}
        render={(side) => (
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 30,
              clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 14% 100%, 0 50%)',
              background: side ? '#0f1a21' : `linear-gradient(150deg, #2E4A5A, ${C.brown})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: w * 0.04,
              paddingLeft: w * 0.12,
            }}
          >
            {!side && (
              <>
                <div style={{position: 'absolute', left: w * 0.07, top: h / 2 - w * 0.035, width: w * 0.07, height: w * 0.07, borderRadius: '50%', background: C.yellow}} />
                <span style={{fontFamily: F.head, fontWeight: 900, fontSize: w * 0.3, color: C.yellow, lineHeight: 1}}>{price}</span>
                <span dir="rtl" style={{fontFamily: F.head, fontWeight: 700, fontSize: w * 0.1, color: C.cream}}>{unit}</span>
              </>
            )}
          </div>
        )}
      />
    </div>
  );
};

/* ───────────── 3D delivery truck (extruded side silhouette) ───────────── */
export const Truck3D: React.FC<{w: number; k: number; t: number}> = ({w, k, t}) => {
  const h = w * 0.62;
  const wheel = (cx: number) => (
    <g>
      <circle cx={cx} cy="78" r="11" fill="#0b141a" />
      <circle cx={cx} cy="78" r="5" fill="#c9d3d8" />
    </g>
  );
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <Contact x={w / 2} y={h * 0.95} w={w * 0.85} k={k} />
      <Extrude
        w={w}
        h={h}
        depth={w * 0.16}
        layers={14}
        rx={8}
        ry={-28 + Math.sin(t * 2) * 3}
        scale={k}
        render={(side) => (
          <svg viewBox="0 0 160 100" width="100%" height="100%">
            <rect x="6" y="16" width="96" height="58" rx="6" fill={side ? '#0f1a21' : C.brown} />
            <path d="M102 36 H130 L150 54 V74 H102 Z" fill={side ? '#0f1a21' : '#2E4A5A'} />
            {!side && <path d="M108 40 H128 L142 54 H108 Z" fill="#bfe3ff" opacity="0.85" />}
            {!side && (
              <g transform="translate(22 30)">
                <path d="M0 18 L26 6 L62 18" fill="none" stroke={C.yellow} strokeWidth="5" strokeLinecap="round" />
                <path d="M30 4 L62 18" fill="none" stroke="#2f6bff" strokeWidth="5" strokeLinecap="round" />
              </g>
            )}
            {wheel(34)}
            {wheel(84)}
            {wheel(130)}
          </svg>
        )}
      />
    </div>
  );
};

/* ───────────── 3D calendar whose pages keep flipping to «بكرا» ───────────── */
export const Calendar3D: React.FC<{size: number; k: number; t: number; at: number; words: string[]}> = ({size, k, t, at, words}) => {
  const rate = 3; // flips per second
  const n = Math.max(0, Math.floor((t - at) * rate));
  const ph = ((t - at) * rate) % 1;
  const cur = words[n % words.length];
  const nxt = words[(n + 1) % words.length];
  const flip = t < at ? 0 : Math.min(1, ph * 1.6);
  const page = (w: string, extra?: React.CSSProperties) => (
    <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: '74%', background: C.cream, borderRadius: '0 0 26px 26px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.head, fontWeight: 900, fontSize: size * (w.length > 6 ? 0.11 : 0.2), textAlign: 'center', lineHeight: 1.15, color: C.brown, backfaceVisibility: 'hidden', ...extra}}>
      {w}
    </div>
  );
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      <Contact x={size / 2} y={size * 1.0} w={size * 0.8} k={k} />
      <div style={{position: 'absolute', inset: 0, perspective: 1200, transform: `scale(${k}) rotateX(10deg) rotateY(${-18 + Math.sin(t * 1.2) * 8}deg)`, transformStyle: 'preserve-3d'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: C.brown, boxShadow: '0 26px 40px rgba(24,40,49,.35)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: '26%', borderRadius: '26px 26px 0 0', background: '#2E4A5A'}} />
        {[0.28, 0.72].map((x) => (
          <div key={x} style={{position: 'absolute', left: `${x * 100}%`, top: -size * 0.06, width: size * 0.06, height: size * 0.16, marginLeft: -size * 0.03, borderRadius: 10, background: C.yellow}} />
        ))}
        {page(nxt)}
        {page(cur, {transformOrigin: '50% 0%', transform: `rotateX(${flip * 110}deg)`, opacity: 1 - flip * 0.4})}
      </div>
    </div>
  );
};

/* ───────────── brand mark (the two wings) as a solid 3D object ───────────── */
export const Logo3D: React.FC<{w: number; k: number; t: number}> = ({w, k, t}) => {
  const h = w / 3;
  return (
    <Extrude
      w={w}
      h={h}
      depth={w * 0.04}
      layers={14}
      rx={14 + Math.sin(t * 1.1) * 5}
      ry={(1 - k) * -80 + Math.sin(t * 0.9) * 12}
      scale={k}
      render={(side) => <Img src={staticFile('site/logo-icon.webp')} style={{width: '100%', height: '100%', filter: side ? 'brightness(.45)' : undefined}} />}
    />
  );
};

/* strike-through that draws across a crossed-out errand */
export const Strike: React.FC<{w: number; k: number}> = ({w, k}) => (
  <svg width={w} height={w} viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    <path d="M8 92 L92 8" stroke="#E8322B" strokeWidth="11" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
  </svg>
);

export {p};

import React from 'react';
import {Img, interpolate, staticFile} from 'remotion';
import {Tap} from './fx';
import {C, F, easeInOut, easeOut, p} from './theme';
import {P} from './timing';

/** iPhone viewport in CSS px (matches the site captures: 390 × 664 @3x) */
export const VW = 390;
export const VH = 664;
const STATUS = 44;
const HOME = 22;

/* ───────────── chat screen (generic green messenger look — no WhatsApp logo) ───────────── */
const MSG = 'السلام عليكم،\nأرغب في الاستفسار عن المنتج:\nطقم كراسي كويتي\nأرجو تزويدي بالتفاصيل والسعر.';
const Bubble: React.FC<{me?: boolean; k: number; children: React.ReactNode; time?: string}> = ({me, k, children, time = '9:41'}) => (
  <div style={{display: 'flex', justifyContent: me ? 'flex-start' : 'flex-end', marginBottom: 8, opacity: k, transform: `translateY(${(1 - k) * 18}px) scale(${0.9 + 0.1 * k})`, transformOrigin: me ? '0% 100%' : '100% 100%'}}>
    <div dir="rtl" style={{maxWidth: 270, background: me ? '#D9FDD3' : '#fff', borderRadius: 14, padding: '8px 12px 6px', fontFamily: F.ui, fontWeight: 500, fontSize: 15, lineHeight: 1.45, color: '#111b21', whiteSpace: 'pre-line', boxShadow: '0 1px 1px rgba(0,0,0,.12)'}}>
      {children}
      <div style={{fontSize: 10.5, color: '#667781', textAlign: 'left', marginTop: 2}}>
        {time} {me && <span style={{color: '#53bdeb'}}>✓✓</span>}
      </div>
    </div>
  </div>
);

export const ChatScreen: React.FC<{t: number}> = ({t}) => {
  const typedN = Math.round(interpolate(t, P.typed, [0, MSG.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const sent = t >= P.sent;
  const draft = sent ? '' : MSG.slice(0, typedN);
  const dots = t >= P.typing && t < P.reply1;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#EFE7DD', display: 'flex', flexDirection: 'column'}}>
      <div dir="rtl" style={{height: 62, background: '#0B6E4F', display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', color: '#fff'}}>
        <div style={{width: 38, height: 38, borderRadius: '50%', background: C.brown, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
          <Img src={staticFile('site/logo-icon.webp')} style={{width: 34}} />
        </div>
        <div style={{fontFamily: F.ui, lineHeight: 1.2}}>
          <div style={{fontWeight: 700, fontSize: 16}}>تل الضباب | المبيعات</div>
          <div style={{fontWeight: 500, fontSize: 11.5, opacity: 0.8}}>{dots ? 'يكتب الآن…' : 'متصل الآن'}</div>
        </div>
      </div>
      <div style={{flex: 1, padding: '14px 10px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end'}}>
        {sent && <Bubble me k={p(t, P.sent, 0.35)}>{MSG}</Bubble>}
        {dots && (
          <div style={{display: 'flex', justifyContent: 'flex-end', marginBottom: 8}}>
            <div style={{background: '#fff', borderRadius: 14, padding: '10px 14px', display: 'flex', gap: 5}}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{width: 7, height: 7, borderRadius: '50%', background: '#8696a0', opacity: 0.4 + 0.6 * Math.max(0, Math.sin((t - P.typing) * 9 - i))}} />
              ))}
            </div>
          </div>
        )}
        {t >= P.reply1 && <Bubble k={p(t, P.reply1, 0.35)}>وعليكم السلام، حيّاك الله 👋</Bubble>}
        {t >= P.reply2 && <Bubble k={p(t, P.reply2, 0.35)}>أبشر، نرتب لك طلبك الحين ✅</Bubble>}
      </div>
      <div style={{padding: '8px 10px 10px', display: 'flex', alignItems: 'flex-end', gap: 8}}>
        <div style={{width: 42, height: 42, borderRadius: '50%', background: '#0B6E4F', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M3 20 L21 12 L3 4 L5 12 Z" fill="#fff" transform="rotate(180 12 12)" /></svg>
        </div>
        <div dir="rtl" style={{flex: 1, minHeight: 42, background: '#fff', borderRadius: 22, padding: '10px 14px', fontFamily: F.ui, fontWeight: 500, fontSize: 14, lineHeight: 1.4, color: draft ? '#111b21' : '#8696a0', whiteSpace: 'pre-line'}}>
          {draft || 'اكتب رسالة'}
          {draft && <span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0}}>|</span>}
        </div>
      </div>
    </div>
  );
};

/* ───────────── the site, page by page, as the user taps through it ───────────── */
const Page: React.FC<{t: number; from: number; to: number; children: React.ReactNode; push?: boolean}> = ({t, from, to, children, push = true}) => {
  if (t < from - 0.01 || t > to + 0.3) return null;
  const k = p(t, from, 0.32, easeOut);
  return <div style={{position: 'absolute', inset: 0, transform: push ? `translateX(${(1 - k) * -VW * 0.35}px)` : undefined, opacity: k}}>{children}</div>;
};

const Shot: React.FC<{src: string; y?: number; h?: number}> = ({src, y = 0, h = VH}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: -y, width: VW, height: h}} />
);

export const SiteFlow: React.FC<{t: number}> = ({t}) => {
  const scroll = interpolate(t, P.scroll, [0, 2290], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const END = 99;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#0b141a', overflow: 'hidden'}}>
      <Page t={t} from={0} to={P.menu} push={false}>
        <Shot src="site/home.png" />
      </Page>
      <Page t={t} from={P.menu} to={P.products}>
        <Shot src="site/menu.png" />
      </Page>
      <Page t={t} from={P.products} to={P.product}>
        <Shot src="site/products-long.jpg" y={scroll} h={(6000 / 780) * VW} />
      </Page>
      <Page t={t} from={P.product} to={P.chat}>
        <Shot src="site/kuwaiti.png" />
      </Page>
      <Page t={t} from={P.chat} to={END}>
        <ChatScreen t={t} />
      </Page>
    </div>
  );
};

/* ───────────── 3D phone (same build as LOH, sized to the site viewport) ───────────── */
export const PHONE_W = 600;
export const SC = (PHONE_W - 28) / VW;
export const PHONE_H = 28 + (STATUS + VH + HOME) * SC;
/** tap position in phone px from site CSS px */
export const tx = (x: number) => 14 + x * SC;
export const ty = (y: number) => 14 + (STATUS + y) * SC;

export const Phone3D: React.FC<{t: number}> = ({t}) => {
  const sw = PHONE_W - 28;
  const chat = t >= P.chat;
  return (
    <div style={{position: 'relative', width: PHONE_W, height: PHONE_H, borderRadius: PHONE_W * 0.13, background: `linear-gradient(145deg, #3A5A6C, ${C.brown} 40%, #0b141a)`, boxShadow: '0 50px 80px rgba(24,40,49,.5), inset 0 2px 0 rgba(255,255,255,.25)', padding: 14}}>
      <div style={{position: 'relative', width: sw, height: PHONE_H - 28, borderRadius: PHONE_W * 0.11, overflow: 'hidden', background: chat ? '#0B6E4F' : '#0b141a'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: VW, height: STATUS + VH + HOME, transform: `scale(${SC})`, transformOrigin: '0 0'}}>
          {/* status bar */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: STATUS, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 28px 0', color: '#fff', fontFamily: 'sans-serif', fontWeight: 700, fontSize: 15}}>
            <span>9:41</span>
            <span style={{letterSpacing: 2}}>▮▮▮ ◔</span>
          </div>
          <div style={{position: 'absolute', left: 0, top: STATUS, width: VW, height: VH, overflow: 'hidden'}}>
            <SiteFlow t={t} />
          </div>
          <div style={{position: 'absolute', left: VW / 2 - 66, top: STATUS + VH + 8, width: 132, height: 5, borderRadius: 3, background: 'rgba(255,255,255,.75)'}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 24, left: '50%', width: PHONE_W * 0.28, height: 30, marginLeft: -PHONE_W * 0.14, borderRadius: 20, background: '#05090c'}} />
      {/* finger taps (site CSS px → phone px) */}
      <Tap x={tx(30)} y={ty(40)} at={P.tapMenu} t={t} />
      <Tap x={tx(296)} y={ty(306)} at={P.tapProducts} t={t} />
      <Tap x={tx(195)} y={ty(250)} at={P.tapCard} t={t} />
      <Tap x={tx(195)} y={ty(459)} at={P.tapOrder} t={t} />
      <Tap x={tx(32)} y={ty(VH - 32)} at={P.tapSend} t={t} />
    </div>
  );
};

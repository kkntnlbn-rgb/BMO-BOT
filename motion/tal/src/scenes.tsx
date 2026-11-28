import React from 'react';
import {AbsoluteFill, Easing, interpolate, random} from 'remotion';
import {Contact, FlipBadge3D, KeyCap3D, Words} from './fx';
import {Calendar3D, IcoCar, IcoChair, IcoHouse, IcoPalm, IcoRoad, IcoShop, IcoTent, Logo3D, PhotoCard, PriceTag3D, ReactionCard, Strike, Truck3D} from './props';
import {PHONE_H, PHONE_W, Phone3D} from './phone';
import {C, F, Offset, W, backOut, easeInOut, p, useT} from './theme';
import {B, P, V} from './timing';

const useO = () => React.useContext(Offset);
/** reaction exit (reference): the card drops straight down out of frame, accelerating */
const dropEase = Easing.bezier(0.55, 0, 0.9, 0.35);
const drop = (t: number, at: number) => p(t, at, 0.45, dropEase) * 1900;

/** Camera is alive inside every scene: slow push + drift (LOH grammar) */
const Live: React.FC<{t: number; t0: number; t1: number; push?: number; drift?: number; children: React.ReactNode}> = ({t, t0, t1, push = 0.04, drift = 16, children}) => {
  const k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  return <AbsoluteFill style={{transform: `translateX(${(k - 0.5) * drift}px) scale(${1 + push * k})`}}>{children}</AbsoluteFill>;
};
const Center: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: y, display: 'flex', justifyContent: 'center'}}>{children}</div>
);
/** LOH caption: word-by-word reveal, then lift + blur away */
const Cap: React.FC<{t: number; text: string; at: number; until: number; y: number; size?: number; hl?: string[]; color?: string}> = ({t, text, at, until, y, size = 104, hl = [], color}) => {
  if (t < at - 0.1 || t > until + 0.5) return null;
  const out = p(t, until, 0.4, easeInOut);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, transform: `translateY(${-out * 60}px)`, opacity: 1 - out, filter: `blur(${out * 6}px)`}}>
      <Center y={0}>
        <Words text={text} at={at} stagger={0.12} size={size} hl={hl} color={color} />
      </Center>
    </div>
  );
};
/** kashida stretch on one word + screen pull with elastic snap-back (LOH «كثيييرة») */
const useStretch = (t: number, s0: number, sd: number) => {
  const st = p(t, s0, sd, easeInOut);
  const rel = t - (s0 + sd);
  const pull = rel < 0 ? st : Math.exp(-5.5 * rel) * Math.cos(16 * rel);
  return {n: Math.round(st * 8), sx: 1 + 0.2 * pull, sy: 1 - 0.06 * pull};
};
const Stretched: React.FC<{t: number; at: number; pre: string; post: string; n: number; size: number}> = ({t, at, pre, post, n, size}) => (
  <div
    dir="rtl"
    style={{
      fontFamily: F.head,
      fontWeight: 900,
      fontSize: size,
      color: C.yellow,
      background: C.brown,
      padding: '0 40px 16px',
      borderRadius: 30,
      transform: `scale(${0.6 + 0.4 * p(t, at, 0.6, backOut)})`,
      opacity: p(t, at, 0.3),
      boxShadow: '0 24px 40px rgba(24,40,49,.35)',
      whiteSpace: 'nowrap',
    }}
  >
    {pre + 'ـ'.repeat(n) + post}
  </div>
);

/* ── S1 0–3.77 «يا هلا والله! خلونا نكب العفش…» ─────────────────────── */
export const S1Open: React.FC = () => {
  const t = useT();
  const o = useO();
  const cards = [
    {src: 'site/product-kuwaiti.webp', x: 90, r: -9, at: 1.45},
    {src: 'site/product-seven.webp', x: 470, r: 7, at: 1.75},
  ];
  return (
    <Live t={t} t0={0} t1={B[1] + 0.3}>
      {/* the furniture gets «dumped» onto the floor */}
      {cards.map((c, i) => {
        // smooth drop: soft ease-in fall, then a damped settle (no hard bounce), rotation + 3D tilt ease out together
        const FALL = 0.8;
        const r = t - c.at;
        const k = p(t, c.at, FALL, Easing.bezier(0.45, 0, 0.7, 0.25));
        const after = Math.max(0, r - FALL);
        const settle = r > FALL ? Math.exp(-6.5 * after) * Math.sin(after * 15) * 26 : 0;
        const ease = p(t, c.at, FALL + 0.6, Easing.bezier(0.16, 1, 0.3, 1));
        const y = interpolate(k, [0, 1], [-820, 1180]) - settle;
        const rot = interpolate(ease, [0, 1], [c.r * 4, c.r]);
        const tilt = interpolate(ease, [0, 1], [34, 0]);
        const sc = 1 + (r > FALL ? Math.exp(-7 * after) * Math.sin(after * 15) * 0.025 : 0);
        return (
          <div key={i} style={{position: 'absolute', left: c.x, top: y, perspective: 1400, opacity: t < c.at ? 0 : 1}}>
            <div style={{transform: `rotate(${rot}deg) rotateX(${tilt}deg) scale(${sc})`, transformOrigin: '50% 100%'}}>
              <PhotoCard src={c.src} w={520} h={434} />
            </div>
          </div>
        );
      })}
      {/* «يا هلا والله» on the waving reaction, which then tucks into the corner */}
      <div style={{position: 'absolute', left: 130, top: 430, transform: `translateY(${drop(t, 1.2)}px) scale(${0.9 + 0.1 * p(t, 0, 0.35, backOut)}) rotate(-2deg)`, opacity: t > 1.7 ? 0 : p(t, 0, 0.25)}}>
        <ReactionCard src="media/rx-wave.mp4" w={820} h={820} at={0} o={o} from={3.85} />
      </div>
      <Cap t={t} text="يا هلا والله!" at={0.05} until={1.15} y={1340} size={130} hl={['والله!']} />
      <Cap t={t} text={'خلونا نكب العفش \n ونتكلم بصراحة…'} at={V.kub[0]} until={B[1] + 0.2} y={640} size={110} hl={['العفش']} />
    </Live>
  );
};

/* ── S2 3.77–11.54 «كم لك تقول… إلى متى وأنت تأجل؟» ─────────────────── */
export const S2Delay: React.FC = () => {
  const t = useT();
  const {n, sx, sy} = useStretch(t, 10.35, 0.75);
  const coins = [
    {x: 70, y: 1240, s: 170},
    {x: 840, y: 1210, s: 180},
    {x: 120, y: 1580, s: 140},
    {x: 820, y: 1560, s: 150},
  ];
  const calOut = p(t, V.q2[0] - 0.1, 0.4, easeInOut);
  return (
    <Live t={t} t0={B[1] - 0.3} t1={B[2] + 0.3}>
      <AbsoluteFill style={{transform: `scale(${sx}, ${sy})`, transformOrigin: '50% 45%'}}>
        <div style={{position: 'absolute', left: W / 2 - 220, top: 980, opacity: 1 - calOut, transform: `translateY(${calOut * 200}px)`}}>
          <Calendar3D size={440} k={p(t, V.q1[0] - 0.1, 0.7, backOut)} t={t} at={V.q1[0] + 0.5} words={['بكرا', 'بعدين', 'الأسبوع الجاي', 'بكرا']} />
        </div>
        {coins.map((c, i) => (
          <div key={i} style={{position: 'absolute', left: c.x, top: c.y + Math.sin(t * 1.8 + i) * 10}}>
            <FlipBadge3D size={c.s} k={p(t, V.q2[0] + 0.25 + i * 0.15, 0.6, backOut)} flip={0} t={t} seed={i} />
          </div>
        ))}
        <Cap t={t} text="كم لك تقول بتشتري جلسة للشتاء؟" at={V.q1[0]} until={V.q2[0] - 0.15} y={420} size={100} hl={['للشتاء؟']} />
        <Cap t={t} text={'وكم لك تقول بضبط الحوش \n وبغيّر الأثاث؟'} at={V.q2[0]} until={V.q3[0] - 0.15} y={420} size={96} hl={['الحوش']} />
        {t > V.q3[0] - 0.1 && (
          <>
            <Center y={560}>
              <Words text="طيب إلى متى وأنت" at={V.q3[0]} stagger={0.12} size={100} />
            </Center>
            <Center y={760}>
              <Stretched t={t} at={V.q3[0] + 0.55} pre="تأجـ" post="ل؟" n={n} size={150} />
            </Center>
          </>
        )}
      </AbsoluteFill>
    </Live>
  );
};

/* ── S3 11.54–14.62 «اسمع العلم الأكيد…» — the kid raises his hand ───────── */
export const S3Listen: React.FC = () => {
  const t = useT();
  const o = useO();
  const k = p(t, B[2] - 0.05, 0.7, backOut);
  return (
    <Live t={t} t0={B[2] - 0.3} t1={B[3] + 0.3} push={0.05}>
      <div style={{position: 'absolute', left: (W - 860) / 2, top: 760, opacity: t > B[3] - 0.05 ? 0 : 1, transform: `translateY(${(1 - k) * -1400 + drop(t, B[3] - 0.55)}px) rotate(${(1 - k) * 8 - 1.5}deg)`}}>
        <ReactionCard src="media/rx-listen.mp4" w={860} h={803} at={V.listen[0] - 0.1} o={o} from={0} />
      </div>
      <Cap t={t} text="اسمع العلم الأكيد" at={V.listen[0]} until={V.listen[0] + 1.25} y={430} size={112} hl={['الأكيد']} />
      <Cap t={t} text={'وخلني أختصر عليك \n الموضوع!'} at={V.listen[0] + 1.35} until={B[3] + 0.2} y={360} size={100} hl={['أختصر']} />
    </Live>
  );
};

/* ── S4 14.62–22.67 the Kuwaiti set · 385 SAR · free delivery ─────────────── */
export const S4Offer: React.FC = () => {
  const t = useT();
  const card = p(t, V.set[0] - 0.1, 0.8, backOut);
  const tag = p(t, V.price[0] + 0.2, 0.9, backOut);
  const truck = interpolate(t, [V.free[0] - 0.4, V.free[0] + 0.6, B[4] + 0.6], [-900, 0, 60], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const cardUp = p(t, V.over[0] - 0.1, 0.6, easeInOut);
  return (
    <Live t={t} t0={B[3] - 0.3} t1={B[4] + 0.3}>
      <div style={{position: 'absolute', left: (W - 820) / 2, top: interpolate(cardUp, [0, 1], [640, 460]), transform: `translateY(${(1 - card) * 900}px) rotate(${(1 - card) * -8 - 1}deg) scale(${interpolate(cardUp, [0, 1], [1, 0.8])})`}}>
        <PhotoCard src="site/product-kuwaiti.webp" w={820} h={683} />
      </div>
      <div style={{position: 'absolute', left: 520, top: interpolate(cardUp, [0, 1], [1230, 980]), transform: `scale(${interpolate(cardUp, [0, 1], [1, 0.82])})`, transformOrigin: '50% 0%'}}>
        <PriceTag3D w={480} k={tag} t={t} price="385" unit="ريال" />
      </div>
      {t > V.free[0] - 0.5 && (
        <div style={{position: 'absolute', left: 120 + truck, top: 1370}}>
          <Truck3D w={420} k={p(t, V.free[0] - 0.45, 0.5, backOut)} t={t} />
        </div>
      )}
      <Cap t={t} text={'خذ عندك طقم كراسي كويتي \n مع طاولة'} at={V.set[0]} until={V.price[0] - 0.1} y={240} size={96} hl={['كويتي']} />
      <Cap t={t} text="بسعر 385 ريال فقط!" at={V.price[0]} until={V.over[0] - 0.1} y={260} size={104} hl={['فقط!']} />
      <Cap t={t} text="وفوق هذا كله،" at={V.over[0]} until={V.free[0] - 0.05} y={260} size={104} />
      <Cap t={t} text="التوصيل مجاني!" at={V.free[0]} until={B[4] + 0.2} y={260} size={120} hl={['مجاني!']} />
    </Live>
  );
};

/* ── S5 22.67–28.83 budget → solved → installments ────────────────────── */
export const S5Budget: React.FC = () => {
  const t = useT();
  const coins = [
    {x: 90, y: 1060, s: 190},
    {x: 445, y: 1180, s: 210},
    {x: 810, y: 1060, s: 190},
  ];
  const pill = p(t, V.install[0] + 0.55, 0.5, backOut);
  return (
    <Live t={t} t0={B[4] - 0.3} t1={B[5] + 0.3}>
      {coins.map((c, i) => (
        <div key={i} style={{position: 'absolute', left: c.x, top: c.y + Math.sin(t * 1.8 + i) * 10}}>
          <FlipBadge3D size={c.s} k={p(t, V.budget[0] + 0.2 + i * 0.15, 0.6, backOut)} flip={p(t, V.solved[0] + 0.2 + i * 0.12, 0.6, easeInOut)} t={t} seed={i} />
        </div>
      ))}
      <Cap t={t} text={'وتقول لي الميزانية \n ما تسمح؟'} at={V.budget[0]} until={V.solved[0] - 0.1} y={440} size={108} hl={['الميزانية']} />
      <Cap t={t} text="حتى هذي حليناها لك،" at={V.solved[0]} until={V.install[0] - 0.1} y={480} size={104} hl={['حليناها']} />
      <Cap t={t} text="ومتوفر عندنا خدمة" at={V.install[0]} until={B[5] + 0.2} y={400} size={100} />
      {t > V.install[0] + 0.4 && (
        <Center y={560}>
          <div dir="rtl" style={{opacity: Math.min(1, pill * 2) * (1 - p(t, B[5] + 0.2, 0.4, easeInOut)), transform: `scale(${0.4 + 0.6 * pill})`, background: C.brown, color: C.yellow, fontFamily: F.head, fontWeight: 900, fontSize: 140, padding: '0 50px 20px', borderRadius: 34, boxShadow: '0 24px 40px rgba(24,40,49,.35)'}}>
            التقسيط بعد!
          </div>
        </Center>
      )}
    </Live>
  );
};

/* ── S6 28.83–33.37 bigger set for 7 ─────────────────────────────────── */
export const S6Seven: React.FC = () => {
  const t = useT();
  const card = p(t, V.seven[0] - 0.2, 0.8, backOut);
  return (
    <Live t={t} t0={B[5] - 0.3} t1={B[6] + 0.3}>
      <div style={{position: 'absolute', left: (W - 820) / 2, top: 520, transform: `translateY(${(1 - card) * 900}px) rotate(${(1 - card) * 8 + 1}deg)`}}>
        <PhotoCard src="site/product-seven.webp" w={820} h={683} />
      </div>
      {Array.from({length: 7}, (_, i) => {
        const at = V.seven[0] + 1.0 + i * 0.16;
        const x = 70 + i * 135;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: 1330 + Math.sin(t * 2 + i) * 6}}>
            <KeyCap3D size={124} icon={<IcoChair />} n={i + 1} k={p(t, at, 0.55, backOut)} t={t} seed={i} />
          </div>
        );
      })}
      <Cap t={t} text="ولو تبي جلسة أكبر؟" at={V.bigger[0]} until={V.seven[0] - 0.1} y={300} size={110} hl={['أكبر؟']} />
      <Cap t={t} text={'عندنا أطقم كراسي \n تتسع لسبعة أشخاص'} at={V.seven[0]} until={B[6] + 0.2} y={230} size={92} hl={['لسبعة']} />
    </Live>
  );
};

/* ── S7 33.37–39.96 حوش · استراحة · مزرعة (LOH three keys) ──────────────── */
export const S7Places: React.FC = () => {
  const t = useT();
  const keys = [
    {icon: <IcoHouse />, label: 'حوشك', at: 34.55},
    {icon: <IcoTent />, label: 'استراحتك', at: 35.65},
    {icon: <IcoPalm />, label: 'المزرعة', at: 36.95},
  ];
  const size = 260;
  return (
    <Live t={t} t0={B[6] - 0.3} t1={B[7] + 0.3}>
      {keys.map((k, i) => {
        const x = W / 2 + (1 - i) * 320 - size / 2; // RTL: first on the right
        const kk = p(t, k.at, 0.7, backOut);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: 960 + Math.sin(t * 2 + i) * 8}}>
            <KeyCap3D size={size} icon={k.icon} n={i + 1} k={kk} t={t} seed={i} />
            <div dir="rtl" style={{position: 'absolute', left: -40, right: -40, top: size + 50, textAlign: 'center', fontFamily: F.head, fontWeight: 900, fontSize: 60, color: C.brown, opacity: p(t, k.at + 0.2, 0.4), transform: `translateY(${(1 - p(t, k.at + 0.2, 0.4)) * 20}px)`}}>
              {k.label}
            </div>
          </div>
        );
      })}
      <Cap t={t} text={'يعني سواء بتجهز حوشك، \n أو استراحتك، أو جلستك في المزرعة'} at={V.places[0]} until={V.options[0] - 0.1} y={360} size={76} hl={['حوشك،', 'استراحتك،', 'المزرعة']} />
      <Cap t={t} text="عندنا خيارات تناسبك" at={V.options[0]} until={B[7] + 0.2} y={420} size={110} hl={['تناسبك']} />
    </Live>
  );
};

/* ── S8 39.96–63.14 THE PHONE: site → furniture → Kuwaiti set → order → chat ── */
export const S8Phone: React.FC = () => {
  const t = useT();
  const rise = p(t, P.rise, 1.0);
  const aside = p(t, P.aside, 0.6, easeInOut) * (1 - p(t, P.back, 0.6, easeInOut));
  const pull = p(t, P.pullBack, 0.7, easeInOut);
  // camera focus on the phone while the user browses
  const zoom = interpolate(t, [P.back, P.back + 0.6, P.pullBack, P.pullBack + 0.7], [1, 1.1, 1.1, 0.78], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const px = (W - PHONE_W) / 2 - aside * 210 - pull * 190;
  const errands = [
    {icon: <IcoCar />, at: V.noCar[0] + 0.1},
    {icon: <IcoShop />, at: V.noCar[0] + 1.55},
    {icon: <IcoRoad />, at: V.noCar[0] + 3.0},
  ];
  const truck = interpolate(t, [V.rest[0] - 0.1, V.rest[0] + 1.0], [700, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  return (
    <Live t={t} t0={B[7] - 0.3} t1={B[8] + 0.3} push={0.02} drift={0}>
      <Contact x={px + PHONE_W / 2} y={480 + PHONE_H * zoom * 0.98} w={PHONE_W * 0.9} k={rise * 0.7} />
      <div style={{position: 'absolute', left: px, top: 480, perspective: 1600}}>
        <div style={{transformOrigin: '50% 35%', transform: `translateY(${(1 - rise) * 1300}px) rotateX(${(1 - rise) * 38 + 4}deg) rotateY(${Math.sin(t * 0.8) * 5 - 3 + aside * 10}deg) scale(${zoom * 0.95})`, transformStyle: 'preserve-3d'}}>
          <Phone3D t={t} />
        </div>
      </div>
      {/* the errands you skip */}
      {errands.map((e, i) => {
        const k = p(t, e.at, 0.55, backOut) * (1 - p(t, P.back - 0.1, 0.4, easeInOut));
        return (
          <div key={i} style={{position: 'absolute', left: 760, top: 640 + i * 300, opacity: k > 0.01 ? 1 : 0}}>
            <KeyCap3D size={190} icon={e.icon} n={i + 1} k={k} t={t} seed={i} />
            <div style={{position: 'absolute', left: 10, top: 10, width: 170, height: 170}}>
              <Strike w={170} k={p(t, e.at + 0.55, 0.35)} />
            </div>
          </div>
        );
      })}
      {/* delivery when the order is placed */}
      {t > V.rest[0] - 0.2 && (
        <div style={{position: 'absolute', left: 560 + truck, top: 1180}}>
          <Truck3D w={420} k={p(t, V.rest[0] - 0.15, 0.5, backOut)} t={t} />
          <div style={{position: 'absolute', left: 250, top: -150}}>
            <FlipBadge3D size={150} k={p(t, V.rest[0] + 0.7, 0.5, backOut)} flip={1} t={t} seed={7} />
          </div>
        </div>
      )}
      <Cap t={t} text="وتدري وش الزين في الموضوع؟" at={V.zain[0]} until={V.phone[0] - 0.1} y={250} size={92} hl={['الزين']} />
      <Cap t={t} text={'تقدر تسوي كل هذا من جوالك \n وأنت متكي في بيتك!'} at={V.phone[0]} until={V.noCar[0] - 0.1} y={190} size={82} hl={['جوالك']} />
      <Cap t={t} text={'لا تشغل سيارتك، ولا تلف على المحلات، \n ولا تضيع وقتك بالمشاوير!'} at={V.noCar[0]} until={V.site[0] - 0.1} y={190} size={66} hl={['سيارتك،', 'المحلات،', 'بالمشاوير!']} />
      <Cap t={t} text={'كل اللي عليك تدخل موقعنا الإلكتروني، \n وتتصفح منتجاتنا،'} at={V.site[0]} until={V.button[0] - 0.1} y={190} size={70} hl={['موقعنا']} />
      <Cap t={t} text="وبضغطة زر" at={V.button[0]} until={V.wa[0] - 0.1} y={250} size={100} hl={['زر']} />
      <Cap t={t} text="يحولك مباشرة على الواتساب،" at={V.wa[0]} until={V.sales[0] - 0.1} y={230} size={80} hl={['الواتساب،']} />
      <Cap t={t} text={'وتتواصل مع فريق المبيعات \n وتطلب اللي يعجبك.'} at={V.sales[0]} until={V.rest[0] - 0.1} y={190} size={76} hl={['المبيعات']} />
      <Cap t={t} text="وحنا نتكفل بالباقي!" at={V.rest[0]} until={B[8] + 0.2} y={260} size={110} hl={['بالباقي!']} />
    </Live>
  );
};

/* ── S9 63.14–end «لا يخلص الشتاء… مع تل الضباب… خل شتويتك غير!» ─────── */
const Fog: React.FC<{t: number; at: number}> = ({t, at}) => {
  const k = p(t, at, 1.4, easeInOut);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      {Array.from({length: 7}, (_, i) => {
        const y = 200 + random('fy' + i) * 1500;
        const s = 500 + random('fs' + i) * 500;
        const x = interpolate(k, [0, 1], [-s - 200, W + 200]) + (random('fx' + i) - 0.5) * 300;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s * 0.5, borderRadius: '50%', background: 'rgba(255,248,240,.55)', filter: 'blur(60px)'}} />;
      })}
    </AbsoluteFill>
  );
};
export const S9End: React.FC = () => {
  const t = useT();
  const {n, sx, sy} = useStretch(t, V.end[0] + 0.45, 0.7);
  const logo = p(t, V.brand[0] - 0.15, 1.0, backOut);
  return (
    <Live t={t} t0={B[8] - 0.3} t1={B[9]} push={0.03} drift={0}>
      <AbsoluteFill style={{transform: `scale(${sx}, ${sy})`, transformOrigin: '50% 50%'}}>
        {/* the winter set you keep postponing */}
        <div style={{position: 'absolute', left: (W - 760) / 2, top: 760, opacity: 1 - p(t, V.brand[0] - 0.4, 0.4), transform: `translateY(${(1 - p(t, B[8], 0.8, backOut)) * 800}px) rotate(-2deg)`}}>
          <PhotoCard src="site/product-seven.webp" w={760} h={633} />
        </div>
        <Cap t={t} text={'لا يخلص الشتاء وأنت للحين \n تقول بشتري جلسة!'} at={V.winter[0]} until={V.brand[0] - 0.2} y={360} size={92} hl={['الشتاء']} />
        {t > V.brand[0] - 0.4 && (
          <>
            <div style={{position: 'absolute', left: (W - 720) / 2, top: 520}}>
              <Logo3D w={720} k={logo} t={t} />
            </div>
            <Center y={820}>
              <Words text="مع تل الضباب…" at={V.brand[0]} stagger={0.14} size={110} />
            </Center>
            {t > V.end[0] - 0.1 && (
              <>
                <Center y={1010}>
                  <Words text="خل شتويتك" at={V.end[0]} stagger={0.14} size={110} />
                </Center>
                <Center y={1200}>
                  <Stretched t={t} at={V.end[0] + 0.35} pre="غيـ" post="ر!" n={n} size={150} />
                </Center>
                <Center y={1500}>
                  <div style={{fontFamily: F.head, fontWeight: 700, fontSize: 52, color: C.brown, opacity: p(t, V.end[1], 0.5), letterSpacing: 1}}>talaldabab.com</div>
                </Center>
              </>
            )}
          </>
        )}
      </AbsoluteFill>
      <Fog t={t} at={V.brand[0] - 0.6} />
    </Live>
  );
};

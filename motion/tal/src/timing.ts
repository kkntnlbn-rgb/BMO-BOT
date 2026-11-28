/**
 * Master timeline (seconds), locked to public/media/vo.mp3 (Abdulrahman, 69.25s).
 * Phrase windows measured from the voice-over's pauses (silencedetect -35 dB / 0.28 s).
 */
export const VO_LEN = 69.57;
export const DURATION = 70.8; // VO + logo hold

/** spoken windows */
export const V = {
  hala: [0.0, 0.93],
  kub: [1.29, 3.55],
  q1: [3.98, 5.99], // كم لك تقول بتشتري جلسة للشتاء؟
  q2: [6.38, 9.3], // وكم لك تقول بضبط الحوش وبغيّر الأثاث؟
  q3: [9.73, 11.33], // طيب إلى متى وأنت تأجل؟
  listen: [11.75, 14.45], // اسمع العلم الأكيد، وخلني أختصر عليك الموضوع!
  set: [14.8, 17.1], // خذ عندك طقم كراسي كويتي مع طاولة
  price: [17.4, 19.86], // بسعر 385 ريال فقط!
  over: [20.22, 21.09], // وفوق هذا كله،
  free: [21.4, 22.48], // التوصيل مجاني!
  budget: [22.86, 24.6], // وتقول لي الميزانية ما تسمح؟
  solved: [24.6, 26.19], // حتى هذي حليناها لك،
  install: [26.52, 28.67], // ومتوفر عندنا خدمة التقسيط بعد!
  bigger: [29.0, 30.19], // ولو تبي جلسة أكبر؟
  seven: [30.54, 33.23], // عندنا أطقم كراسي تتسع لسبعة أشخاص.
  places: [33.51, 38.0], // يعني سواء بتجهز حوشك، أو استراحتك، أو جلستك في المزرعة،
  options: [38.34, 39.82], // عندنا خيارات تناسبك.
  zain: [40.1, 41.41], // وتدري وش الزين في الموضوع؟
  phone: [41.8, 45.09], // تقدر تسوي كل هذا من جوالك وأنت متكي في بيتك!
  noCar: [45.4, 49.91], // لا تشغل سيارتك، ولا تلف على المحلات، ولا تضيع وقتك بالمشاوير!
  site: [50.22, 54.2], // كل اللي عليك تدخل موقعنا الإلكتروني، وتتصفح منتجاتنا،
  button: [54.55, 55.33], // وبضغطة زر
  wa: [55.63, 57.58], // يحولك مباشرة على الواتساب،
  sales: [57.91, 60.97], // وتتواصل مع فريق المبيعات وتطلب اللي يعجبك.
  rest: [61.26, 62.97], // وحنا نتكفل بالباقي!
  winter: [63.32, 66.19], // لا يخلص الشتاء وأنت للحين تقول بشتري جلسة!
  brand: [66.45, 67.93], // مع تل الضباب…  (re-recorded ending)
  end: [68.18, 69.42], // خل شتويتك غير!  (with tashkeel for clear pronunciation)
} as const;

/** Scene boundaries — camera pans are centred on these */
export const B = [0, 3.77, 11.54, 14.62, 22.67, 28.83, 33.37, 39.96, 63.14, DURATION];

/** Phone flow cues */
export const P = {
  rise: 41.75,
  aside: 45.3, // phone slides left for the crossed-out errands
  back: 50.0,
  tapMenu: 50.75,
  menu: 50.95,
  tapProducts: 51.55,
  products: 51.75,
  scroll: [52.1, 53.9] as [number, number],
  tapCard: 54.15,
  product: 54.35,
  tapOrder: 54.95,
  chat: 55.25,
  typed: [55.55, 57.4] as [number, number],
  tapSend: 57.85,
  sent: 58.0,
  typing: 58.7,
  reply1: 59.45,
  reply2: 60.3,
  pullBack: 61.1,
};

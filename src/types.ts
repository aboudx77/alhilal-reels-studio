import type { Brand, ThemePreset } from "./brand";

// مؤثر صوتي: اسم من مكتبة sfx/ (whoosh, swoosh, pop, click, tick, ding, success, impact, riser, glitch, typing, sparkle, bass) أو مسار ملف
export type Sfx = { name: string; at?: number; volume?: number };
export type Transition = "zoom" | "fade" | "slide" | "none";

// حقول مشتركة لكل المشاهد (كلها اختيارية)
type Common = {
  duration?: number;          // بالفريمات (30 = ثانية). بدونها: تلقائي حسب النص والتعليق الصوتي
  sfx?: "auto" | "none" | Sfx[]; // المؤثرات: تلقائي (افتراضي) / بدون / قائمة مخصصة (at بالثواني من بداية المشهد)
  vo?: string;                // نص التعليق الصوتي لهالمشهد (بيتولّد بـ scripts/voiceover.py)
  voSrc?: string;             // ملف التعليق الصوتي
  voDur?: number;             // مدة التعليق بالثواني (بتنحسب تلقائياً)
  voDelay?: number;           // تأخير بداية التعليق بالثواني (افتراضي 0.15)
  voVolume?: number;
  color?: string;             // لون أساسي خاص بالمشهد (بدل الأخضر)
  textColor?: string;         // لون النص بهالمشهد
  bg?: string;                // لون خلفية خاص بالمشهد
  scale?: number;             // حجم محتوى المشهد (1 = عادي)
  offsetY?: number;           // إزاحة عمودية بالبكسل (سالب = لفوق)
  offsetX?: number;           // إزاحة أفقية بالبكسل
  rotate?: number;            // دوران بالدرجات
  speed?: number;             // سرعة الحركة (1 عادي، 1.5 أسرع، 0.7 أبطأ)
  delay?: number;             // تأخير دخول المحتوى بالثواني
  transition?: Transition;    // الخروج من المشهد
  confetti?: boolean;         // إخفاء/إظهار الأشكال بهالمشهد
  eyebrow?: string;           // نص صغير فوق العنوان (ستايل النيون)
  sub?: string;               // سطر صغير تحت العنوان
  ghost?: string;             // كلمة ضخمة شفافة بخلفية المشهد (خط رقعة)
};

export type Scene = Common & (
  | { type: "pop"; text: string; bgWord?: string }
  | { type: "words"; text: string; highlight?: string[] }
  | { type: "counter"; to: number; from?: number; prefix?: string; suffix?: string; label?: string }
  | { type: "list"; title?: string; items: string[] }
  | { type: "alert"; text: string }
  | { type: "cta"; text: string; sub?: string; button?: string }
  | { type: "icon"; icon: string; text: string; highlight?: string[] }
  | { type: "features"; title?: string; items: { icon: string; label: string }[] }
  | { type: "search"; query: string; text?: string; highlight?: string[] }
  | { type: "chart"; points: number[]; title?: string; text?: string; prefix?: string; suffix?: string; highlight?: string[] }
  | { type: "burst"; icon: string; items: string[]; text?: string; highlight?: string[] }
  | { type: "image"; src: string; text?: string; highlight?: string[]; mode?: "card" | "float"; textPosition?: "top" | "bottom" }
);

export type Format = "9:16" | "4:5" | "3:4" | "2:3" | "1:1" | "16:9";
export const FORMATS: Record<Format, [number, number]> = { "9:16": [1080, 1920], "4:5": [1080, 1350], "3:4": [1080, 1440], "2:3": [1080, 1620], "1:1": [1080, 1080], "16:9": [1920, 1080] };
// اسم المنصة لكل مقاس (للواجهة)
export const FORMAT_INFO: Record<Format, { name: string; use: string }> = {
  "9:16": { name: "عمودي كامل", use: "ريلز · تيك توك · شورتس · ستوري" },
  "4:5": { name: "بوست عمودي", use: "بوست إنستغرام · فيسبوك · لينكدإن" },
  "3:4": { name: "شبكة إنستغرام", use: "بوست إنستغرام (الشبكة الجديدة)" },
  "2:3": { name: "طويل", use: "بنترست · إعلانات عمودية" },
  "1:1": { name: "مربع", use: "بوست مربع · إعلانات · واتساب" },
  "16:9": { name: "أفقي", use: "يوتيوب · لينكدإن · عروض" },
};

export type VideoData = {
  fps?: number;
  style?: "neon" | "light" | "studio";        // studio = موشن جرافيك سينمائي متصل · neon = غامق · light = فاتح
  format?: Format;                            // مقاس الفيديو (افتراضي 9:16)
  themePreset?: ThemePreset;                  // academic-navy | visa-clean | luxury-gold | campus-warm
  scenes: Scene[];
  theme?: Partial<Brand> & { preset?: ThemePreset; themePreset?: ThemePreset }; // ألوان، يوزر، حجم النص
  confetti?: "full" | "light" | "none";
  progress?: boolean;
  watermark?: boolean;
  background?: "dots" | "grid" | "plain";
  blobs?: boolean;                            // بقع الضوء المتحركة بالخلفية
  music?: string;
  musicVolume?: number;                       // افتراضي 0.35
  duck?: boolean;                             // وطّي الموسيقى وقت التعليق الصوتي (افتراضي true)
  sfxEnabled?: boolean;                       // افتراضي true
  sfxMap?: Record<string, string>;            // استبدال صوت من المكتبة بملفك: { "whoosh": "uploads/my-whoosh.mp3" }
  decor?: "orbs" | "sparkles" | "lines" | "rings" | "confetti" | "none"; // العناصر الزخرفية (افتراضي orbs)
  sfxVolume?: number;                         // افتراضي 0.7
  voiceover?: string;                         // تعليق صوتي واحد لكل الفيديو (بدل تعليق لكل مشهد)
  voVolume?: number;                          // افتراضي 1
  voice?: string;                             // اسم الصوت لـ voiceover.py (مثلاً ar-SY-LaithNeural)
};

// مدة تلقائية حسب طول النص (بالفريمات)، وبتطول إذا التعليق الصوتي أطول
export const sceneDuration = (s: Scene, fps = 30): number => {
  if (s.duration) return s.duration;
  const words = (t?: string) => (t ? t.trim().split(/\s+/).length : 0);
  let sec = 3;
  switch (s.type) {
    case "pop": sec = 2.4; break;
    case "words": sec = Math.max(2.2, 0.9 + words(s.text) * 0.32); break;
    case "counter": sec = 2.8; break;
    case "list": sec = 1.6 + s.items.length * 0.7; break;
    case "alert": sec = 2.4; break;
    case "cta": sec = 3; break;
    case "icon": sec = Math.max(2.6, 1.4 + words(s.text) * 0.3); break;
    case "features": sec = 2 + s.items.length * 0.6; break;
    case "image": sec = Math.max(3, 1.8 + words(s.text) * 0.3); break;
    case "search": sec = Math.max(3.4, 2.2 + s.query.length * 0.045 + words(s.text) * 0.25); break;
    case "chart": sec = 3.4; break;
    case "burst": sec = 4.2; break;
  }
  sec = sec / (s.speed || 1) + (s.delay ?? 0);
  if (s.voDur) sec = Math.max(sec, (s.voDelay ?? 0.15) + s.voDur + 0.45);
  return Math.round(fps * sec);
};

export const sceneStarts = (scenes: Scene[], fps = 30) => {
  let from = 0;
  return scenes.map((s) => { const d = sceneDuration(s, fps); const r = { from, d }; from += d; return r; });
};
export const totalFrames = (d: VideoData) => {
  const fps = d.fps ?? 30;
  return Math.max(1, d.scenes.reduce((a, s) => a + sceneDuration(s, fps), 0));
};

import React, { createContext, useContext } from "react";

// أنواع الثيمات الأربعة التحريرية المعتمدة
export type ThemePreset = "academic-navy" | "visa-clean" | "luxury-gold" | "campus-warm";

export interface BrandTheme {
  primary: string;           // لون التمييز / اللون الأساسي
  goldTextOnLight?: string;  // ذهبي داكن للنصوص فوق الخلفيات الفاتحة (WCAG AA > 4.5:1)
  primarySoft: string;       // خلفية الهايلايت
  text: string;              // لون النص الرئيسي
  muted: string;             // لون النصوص الثانوية
  bg: string;                // خلفية الفيديو
  dot: string;               // نقاط/خطوط الشبكة
  accent: string;            // لون ثانوي / تنبيه
  card: string;              // خلفية البطاقات
  cardBorder: string;        // إطار البطاقات
  blob2: string;             // البقعة الضوئية الثانية
  confetti: string[];        // ألوان العناصر الزخرفية
  isDark: boolean;           // تصنيف الإضاءة (داكن/فاتح)
  logoBadgeBg: string;       // خلفية شارة اللوغو الذكية
  logoBadgeBorder: string;   // إطار شارة اللوغو الذكية
  logoBadgeShadow: string;   // ظل شارة اللوغو الذكية
}

// ===== لوحات الألوان التحريرية الذكية (Theme Presets) عالية التباين =====
export const THEME_PRESETS: Record<ThemePreset, BrandTheme> = {
  // 1. التسجيل الجامعي والتخصصات الطبية والهندسية
  "academic-navy": {
    primary: "#C99732",                         // ذهبي للخطوط والشارات والنصوص فوق الكحلي #14213D
    goldTextOnLight: "#8F6514",                 // ذهبي داكن لأي نص فوق الخلفية الكريمية #F7F4EF (تباين > 4.5:1)
    primarySoft: "rgba(201, 151, 50, 0.16)",
    text: "#14213D",                            // كحلي عميق عالي التباين
    muted: "#5A6578",                           // رمادي كحلي وسيط
    bg: "#F7F4EF",                              // بيج / كريمي دافئ ومريح للعين
    dot: "rgba(20, 33, 61, 0.08)",
    accent: "#14213D",
    card: "#FFFFFF",                            // بطاقات بيضاء نظيفة
    cardBorder: "rgba(20, 33, 61, 0.08)",
    blob2: "#E6DEC8",
    confetti: ["#C99732", "#14213D", "#EDC065", "#CBD5E1"],
    isDark: false,
    logoBadgeBg: "rgba(255, 255, 255, 0.94)",
    logoBadgeBorder: "rgba(201, 151, 50, 0.35)",
    logoBadgeShadow: "0 8px 24px rgba(20, 33, 61, 0.08)",
  },

  // 2. الفيزا والإقامات والتنبيهات الرسمية
  "visa-clean": {
    primary: "#1D4ED8",                         // أزرق ملكي موثوق
    primarySoft: "rgba(29, 78, 216, 0.12)",
    text: "#0F172A",                            // فحمي سلايت داكن ناصع
    muted: "#64748B",                           // رمادي احترافي
    bg: "#F8FAFC",                              // أبيض ناصع مع لمسة سلايت خفيفة
    dot: "rgba(15, 23, 42, 0.06)",
    accent: "#0F766E",                          // زمردي رسمي للموافقات
    card: "#FFFFFF",
    cardBorder: "rgba(15, 23, 42, 0.08)",
    blob2: "#E2E8F0",
    confetti: ["#1D4ED8", "#0F766E", "#0F172A", "#93C5FD"],
    isDark: false,
    logoBadgeBg: "rgba(255, 255, 255, 0.96)",
    logoBadgeBorder: "rgba(29, 78, 216, 0.25)",
    logoBadgeShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  },

  // 3. المنح والخصومات الكبرى (الثيم الفحمي والذهبي المخصص حصراً)
  "luxury-gold": {
    primary: "#EDC065",                         // ذهبي الهلال الملكي
    primarySoft: "rgba(237, 192, 101, 0.22)",
    text: "#F8FAFC",                            // أبيض ناصع
    muted: "#94A3B8",                           // رمادي فاتح
    bg: "#0A0C10",                              // فحمي داكن فاخر
    dot: "rgba(255, 255, 255, 0.08)",
    accent: "#FF4D57",                          // أحمر تنبيه ناعم
    card: "rgba(24, 26, 32, 0.88)",             // كروت فحمية متباينة
    cardBorder: "rgba(237, 192, 101, 0.28)",
    blob2: "#C99732",                           // عنبر ذهبي
    confetti: ["#EDC065", "#FCD27C", "#C99732", "#FFFFFF"],
    isDark: true,
    logoBadgeBg: "rgba(255, 255, 255, 0.96)",   // شارة بيضاء لحماية وضوح اللوغو الأصلي
    logoBadgeBorder: "rgba(237, 192, 101, 0.45)",
    logoBadgeShadow: "0 10px 30px rgba(0, 0, 0, 0.35), 0 0 20px rgba(237, 192, 101, 0.2)",
  },

  // 4. قبرص وكازاخستان والحياة الطلابية والسكن
  "campus-warm": {
    primary: "#C2410C",                         // تراكوتا دافئ متوسطي
    primarySoft: "rgba(194, 65, 12, 0.14)",
    text: "#292524",                            // رمادي حجري دافئ
    muted: "#78716C",
    bg: "#FAF6F0",                              // رملي هادئ وطبيعي
    dot: "rgba(41, 37, 36, 0.07)",
    accent: "#0369A1",                          // أزرق متوسطي منعش
    card: "#FFFFFF",
    cardBorder: "rgba(41, 37, 36, 0.08)",
    blob2: "#FDE68A",                           // رمل ذهبي مشرق
    confetti: ["#C2410C", "#0369A1", "#F59E0B", "#292524"],
    isDark: false,
    logoBadgeBg: "rgba(255, 255, 255, 0.94)",
    logoBadgeBorder: "rgba(194, 65, 12, 0.28)",
    logoBadgeShadow: "0 8px 24px rgba(41, 37, 36, 0.08)",
  },
};

// هوامش الأمان القياسية للريلز العمودي (1080x1920) لتفادي واجهات تيك توك وإنستغرام
export const SAFE_MARGINS = {
  top: 160,
  bottom: 320,
  horizontal: 64,
  contentTop: 260,
  contentBottom: 350,
} as const;

// الهوية الأساسية لشركة الهلال
export const brand = {
  themePreset: "academic-navy" as ThemePreset,
  ...THEME_PRESETS["academic-navy"],
  font: "Alexandria",                           // خط العناوين (Alexandria / Cairo / Changa)
  fontBody: "IBM Plex Sans Arabic",             // خط النصوص الصغيرة
  handle: "@alhilal.education",
  wordmark: "شركة الهلال التعليمية",
  textScale: 1,
  fontFile: "" as string,
  fontFaces: [] as { src: string; weight: string; range?: string }[],
};

export type Brand = typeof brand;

// للتوافق مع المشاهد التي تطلب NEON صراحة
export const NEON: Partial<Brand> = {
  themePreset: "luxury-gold",
  ...THEME_PRESETS["luxury-gold"],
  font: "Alexandria",
};

const BrandCtx = createContext<Brand>(brand);
export const BrandProvider = BrandCtx.Provider;
export const useBrand = () => useContext(BrandCtx);

export const mergeBrand = (
  theme?: Partial<Brand> & { preset?: ThemePreset; themePreset?: ThemePreset },
  sceneColor?: string,
  textColor?: string,
  style: string = "neon"
): Brand => {
  // تحديد الثيم المختار بالأولوية
  const chosenPreset: ThemePreset =
    theme?.themePreset ||
    theme?.preset ||
    (style === "neon" && !theme?.bg ? "luxury-gold" : "academic-navy");

  const presetConfig = THEME_PRESETS[chosenPreset] || THEME_PRESETS["academic-navy"];

  const b = {
    ...brand,
    ...presetConfig,
    themePreset: chosenPreset,
    ...(theme || {}),
  } as Brand;

  if (sceneColor) b.primary = sceneColor;
  if (textColor) b.text = textColor;
  return b;
};

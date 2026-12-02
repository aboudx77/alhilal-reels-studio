import React, { createContext, useContext } from "react";

// ===== هوية البراند الافتراضية — عدّل هون، أو غيّرها لكل فيديو من "theme" بـ video.json / لوحة التحكم =====
export const brand = {
  primary: "#03A07A",      // الأخضر الأساسي
  primarySoft: "#CFF1E6",  // خلفية الهايلايت
  text: "#101614",         // لون النص الأساسي
  muted: "#8A9490",
  bg: "#FAFAF7",           // الخلفية
  dot: "#E4E6E3",          // نقاط الشبكة
  accent: "#FF4D3D",       // لون التنبيه (الأحمر)
  card: "#FFFFFF",         // لون الكروت
  blob2: "#FFC43D",        // البقعة الضوئية التانية بالخلفية
  confetti: ["#03A07A", "#FF6B57", "#FFC43D", "#2F5BEA", "#7B5CFF", "#FF3D8B", "#14B8C4"],
  font: "IBM Plex Sans Arabic", // خط العناوين (أي خط Google أو ملف)
  fontBody: "IBM Plex Sans Arabic", // خط النصوص الصغيرة (eyebrow / sub / labels)
  handle: "@med3bbas",
  wordmark: "Mohamad Abbas",
  textScale: 1,            // تكبير/تصغير كل النصوص
  fontFile: "" as string,  // ملف خط مرفوع (ttf/otf/woff2) — بياخد أولوية
  fontFaces: [] as { src: string; weight: string; range?: string }[], // ملفات خط Google (بيعبيها prepare.py للرندر)
};
export type Brand = typeof brand;

// ستايل النيون الغامق (الافتراضي): خلفية فحمية، لون نيون واحد مع توهج، خط عناوين عريض
export const NEON: Partial<Brand> = {
  primary: "#2EE87A", primarySoft: "#2EE87A26", text: "#F3F6F4", muted: "#7F8C86", bg: "#07090A", dot: "#FFFFFF10",
  accent: "#FF4D57", card: "#FFFFFF0A", blob2: "#15A650", confetti: ["#2EE87A", "#15A650", "#B8FFD6"], font: "Alexandria",
};

const BrandCtx = createContext<Brand>(brand);
export const BrandProvider = BrandCtx.Provider;
// كل مشهد بيقرا الهوية من هون (مش من الثابت) لحتى لوحة التحكم تقدر تغيّرها
export const useBrand = () => useContext(BrandCtx);
export const mergeBrand = (theme?: Partial<Brand>, sceneColor?: string, textColor?: string, style: string = "neon"): Brand => {
  const b = { ...brand, ...(style === "neon" ? NEON : {}), ...(theme || {}) } as Brand;
  if (sceneColor) b.primary = sceneColor;
  if (textColor) b.text = textColor;
  return b;
};

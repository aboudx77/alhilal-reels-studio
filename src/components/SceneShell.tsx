import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand";
import type { Transition } from "../types";

// غلاف لكل مشهد: حجم + إزاحة + دوران + خروج ناعم آخر 8 فريمات (zoom / fade / slide / none)
// المحتوى دايماً بيتصمم على عرض ثابت (متل العمودي) وبعدين بيتصغّر ليناسب أي قياس — هيك ما بيطلع شي برا الكادر
export const SceneShell: React.FC<{ children: React.ReactNode; duration: number; scale?: number; offsetX?: number; offsetY?: number; rotate?: number; transition?: Transition; cam?: boolean }> =
  ({ children, duration: durationInFrames, scale = 1, offsetX = 0, offsetY = 0, rotate = 0, transition = "zoom", cam = false }) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const out = transition === "none" ? 0 : interpolate(frame, [durationInFrames - 8, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tf = transition === "slide" ? `translate3d(${out * 700}px, 0, 0)` : transition === "fade" ? "none" : `scale(${1 + out * 0.06})`;
  const layoutW = 900;                                   // عرض التصميم الأساسي (عمودي 1080 - هوامش)
  const fitW = (width - (width > height ? 320 : 180)) / layoutW;
  const fitH = height / 1920 + (width > height ? 0.18 : 0.22);
  // كاميرا ثابتة ومستقرة تماماً لمنع الزوم المستمر (التزاماً بالقاعدة 3 من edit-rules.md)
  const push = 1;
  const z = Math.min(fitW, fitH, 1.15) * scale * (brand.textScale || 1) * push;
  return (
    <AbsoluteFill style={{ direction: "rtl", fontFamily: `"${brand.font}", "IBM Plex Sans Arabic", sans-serif`, color: brand.text,
      justifyContent: "center", alignItems: "center", opacity: 1 - out, transform: tf, willChange: out > 0 ? "transform, opacity" : undefined }}>
      <div style={{ width: layoutW, flexShrink: 0, display: "flex", justifyContent: "center", alignItems: "center",
        transform: `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${z})${rotate ? ` rotate(${rotate}deg)` : ""}`, willChange: cam ? "transform" : undefined }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

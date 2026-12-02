import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand";
import { BrandLogo } from "./BrandLogo";

// خلفية: dots (نقاط) / grid (شبكة خطوط) / plain + بقعتين ضوء بيتحركوا ببطء = عمق احترافي
export const Background: React.FC<{ style?: "dots" | "grid" | "plain"; blobs?: boolean }> = ({ style = "dots", blobs = true }) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // كل شي SVG (بدون CSS blur أو radial-gradient) لحتى يطلع متطابق بالسيرفر وبتصدير MP4 من المتصفح
  const blob = (id: string, color: string, x: number, y: number, r: number, sp: number) => (
    <circle cx={(x + Math.sin(frame / sp) * 8) / 100 * width} cy={(y + Math.cos(frame / sp) * 6) / 100 * height} r={r} fill={`url(#${id})`} />
  );
  const grad = (id: string, color: string) => (
    <radialGradient id={id}>
      <stop offset="0" stopColor={color} stopOpacity={brand.isDark ? 0.38 : 0.14} />
      <stop offset="0.45" stopColor={color} stopOpacity={brand.isDark ? 0.20 : 0.07} />
      <stop offset="1" stopColor={color} stopOpacity={0} />
    </radialGradient>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: brand.bg, overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          {grad("amg-b1", brand.primary)}{grad("amg-b2", brand.blob2)}
          <pattern id="amg-dots" width={44} height={44} patternUnits="userSpaceOnUse">
            <circle cx={22} cy={22} r={2.5} fill={brand.dot} />
          </pattern>
          <pattern id="amg-grid" width={90} height={90} patternUnits="userSpaceOnUse">
            <path d="M0 0H90M0 0V90" stroke={brand.dot} strokeWidth={1.8} fill="none" />
          </pattern>
        </defs>
        {blobs && blob("amg-b1", brand.primary, 85, 20, 620, 70)}
        {blobs && blob("amg-b2", brand.blob2, 15, 82, 580, 90)}
        {style !== "plain" && <rect width={width} height={height} fill={`url(#amg-${style})`} />}
      </svg>
    </AbsoluteFill>
  );
};

export const Watermark: React.FC<{ isDark?: boolean }> = React.memo(({ isDark }) => {
  const brand = useBrand();
  const dark = isDark ?? brand.isDark;
  const textCol = dark ? "rgba(247, 244, 239, 0.85)" : "rgba(20, 33, 61, 0.72)";
  const accentCol = dark ? "#EDC065" : brand.primary;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 40 }}>
      {/* لوغو الهلال الشفاف في منطقة الأمان العلوية (أسفل هامش الـ 160px) بدون أي كبسولة */}
      <div style={{ position: "absolute", top: 170, right: 64 }}>
        <BrandLogo size={68} variant="emblem" light={dark} />
      </div>

      {brand.handle && (
        <div
          style={{
            position: "absolute",
            top: 184,
            left: 64,
            fontFamily: `"${brand.font}", "IBM Plex Sans Arabic", sans-serif`,
            fontSize: 25,
            letterSpacing: 3,
            color: textCol,
            fontWeight: 600,
            direction: "ltr",
          }}
        >
          {brand.handle.toUpperCase()}
          <div style={{ width: 52, height: 3, background: accentCol, marginTop: 6, borderRadius: 2 }} />
        </div>
      )}

      <div
        style={{
          position: "absolute",
          bottom: 332,
          right: 64,
          fontFamily: `"${brand.fontBody || "IBM Plex Sans Arabic"}", sans-serif`,
          fontSize: 24,
          fontWeight: 600,
          color: textCol,
          direction: "rtl",
          opacity: 0.9,
        }}
      >
        شركة الهلال التعليمية
      </div>
    </AbsoluteFill>
  );
});

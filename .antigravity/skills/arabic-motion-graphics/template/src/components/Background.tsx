import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand";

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
    <radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity={0.42} /><stop offset="0.45" stopColor={color} stopOpacity={0.22} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: brand.bg, overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          {grad("amg-b1", brand.primary)}{grad("amg-b2", brand.blob2)}
          <pattern id="amg-dots" width={44} height={44} patternUnits="userSpaceOnUse"><circle cx={22} cy={22} r={3} fill={brand.dot} /></pattern>
          <pattern id="amg-grid" width={90} height={90} patternUnits="userSpaceOnUse"><path d="M0 0H90M0 0V90" stroke={brand.dot} strokeWidth={4} fill="none" /></pattern>
        </defs>
        {blobs && blob("amg-b1", brand.primary, 85, 20, 620, 70)}
        {blobs && blob("amg-b2", brand.blob2, 15, 82, 580, 90)}
        {style !== "plain" && <rect width={width} height={height} fill={`url(#amg-${style})`} />}
      </svg>
    </AbsoluteFill>
  );
};

export const Watermark: React.FC = () => {
  const brand = useBrand();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {brand.handle && <div style={{ position: "absolute", top: 90, left: 70, fontFamily: `"${brand.font}", "IBM Plex Sans Arabic", sans-serif`, fontSize: 30,
        letterSpacing: 6, color: brand.muted, fontWeight: 600, direction: "ltr" }}>
        {brand.handle.toUpperCase()}
        <div style={{ width: 70, height: 5, background: brand.primary, marginTop: 10, borderRadius: 3 }} />
      </div>}
      {brand.wordmark && <div style={{ position: "absolute", bottom: 90, right: 70, fontFamily: `"${brand.font}", "IBM Plex Sans Arabic", sans-serif`, fontSize: 26,
        color: brand.muted, direction: "rtl" }}>
        {brand.wordmark}
      </div>}
    </AbsoluteFill>
  );
};

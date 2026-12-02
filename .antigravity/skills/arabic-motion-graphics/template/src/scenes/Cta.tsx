import React from "react";
import { spring, useVideoConfig } from "remotion";
import { useFrame } from "../time";
import { useBrand } from "../brand";

// الخاتمة: جملة CTA + حبة خضرا فيها اليوزر بتنبض
export const Cta: React.FC<{ text: string; sub?: string }> = ({ text, sub }) => {
  const brand = useBrand();
  const frame = useFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 12 } });
  const pill = spring({ frame: frame - 14, fps, config: { damping: 9, stiffness: 160 } });
  const pulse = 1 + Math.max(0, Math.sin((frame - 30) / 7)) * 0.04;
  return (
    <div style={{ textAlign: "center", width: "100%" }}>
      <div style={{ fontSize: 104, fontWeight: 700, lineHeight: 1.35, opacity: p,
        transform: `translateY(${(1 - p) * 60}px)` }}>{text}</div>
      <div style={{ display: "inline-block", marginTop: 60, background: brand.primary, color: "#fff",
        fontSize: 64, fontWeight: 700, padding: "26px 70px", borderRadius: 100, direction: "ltr",
        boxShadow: `0 20px 50px ${brand.primary}55`, transform: `scale(${pill * pulse})` }}>
        {sub ?? brand.handle}
      </div>
    </div>
  );
};

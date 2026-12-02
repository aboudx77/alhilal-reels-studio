import React from "react";
import { spring, useVideoConfig } from "remotion";
import { useFrame } from "../time";
import { useBrand } from "../brand";
import { BrandLogo } from "../components/BrandLogo";

// الخاتمة: شارة اللوغو المتكيفة + جملة CTA + حبة الـ CTA التفاعلية
export const Cta: React.FC<{ text: string; sub?: string; button?: string }> = ({ text, sub, button }) => {
  const brand = useBrand();
  const frame = useFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 12 } });
  const pill = spring({ frame: frame - 14, fps, config: { damping: 9, stiffness: 160 } });
  const pulse = 1 + Math.max(0, Math.sin((frame - 30) / 7)) * 0.04;

  const btnTextColor = brand.isDark ? "#0A0C10" : "#FFFFFF";

  return (
    <div style={{ textAlign: "center", width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ marginBottom: 40, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
        <BrandLogo size={56} />
      </div>

      <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.35, opacity: p,
        transform: `translateY(${(1 - p) * 60}px)`, color: brand.text }}>{text}</div>

      <div style={{ display: "inline-block", marginTop: 50, background: brand.primary, color: btnTextColor,
        fontSize: 58, fontWeight: 700, padding: "26px 70px", borderRadius: 100, direction: "ltr",
        boxShadow: `0 16px 40px ${brand.primary}44`, transform: `scale(${pill * pulse})` }}>
        {button ?? sub ?? brand.handle}
      </div>
    </div>
  );
};

import React from "react";
import { spring, useVideoConfig } from "remotion";
import { useFrame } from "../time";
import { useBrand } from "../brand";

// عنوان + نقاط بتدخل من اليمين وحدة وحدة مع علامة ✓ خضرا
export const List: React.FC<{ title?: string; items: string[] }> = ({ title, items }) => {
  const brand = useBrand();
  const frame = useFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame, fps, config: { damping: 14 } });
  const offset = title ? 12 : 0;
  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "stretch" }}>
      {title && (
        <div style={{ fontSize: 96, fontWeight: 700, marginBottom: 50, textAlign: "center",
          opacity: t, transform: `scale(${0.8 + t * 0.2})` }}>{title}</div>
      )}
      {items.map((it, i) => {
        const p = spring({ frame: frame - offset - i * Math.round(fps * 0.5), fps, config: { damping: 13, stiffness: 130 } });
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, marginBottom: 34, width: "100%", boxSizing: "border-box",
            background: brand.card, borderRadius: 36, padding: "28px 36px",
            boxShadow: brand.isDark ? "0 16px 40px rgba(0,0,0,0.5)" : "0 12px 30px rgba(20,33,61,0.05)",
            border: `1.5px solid ${brand.cardBorder || "rgba(0,0,0,0.08)"}`,
            opacity: p, transform: `translateX(${(1 - p) * 300}px)` }}>
            <div style={{ width: 76, height: 76, flexShrink: 0, borderRadius: 38, background: brand.primary,
              display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>
              <svg width="42" height="42" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke={brand.isDark ? "#0A0C10" : "#FFFFFF"}
                strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.35, color: brand.text }}>{it}</div>
          </div>
        );
      })}
    </div>
  );
};

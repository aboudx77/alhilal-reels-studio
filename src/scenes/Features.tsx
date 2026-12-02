import React from "react";
import { spring, useVideoConfig } from "remotion";
import { useFrame } from "../time";
import { useBrand } from "../brand";
import { IconTile } from "../components/DrawIcon";

// شبكة 2×2 (أو 3) من الكروت: أيقونة + عنوان قصير
export const Features: React.FC<{ title?: string; items: { icon: string; label: string }[] }> = ({ title, items }) => {
  const brand = useBrand();
  const frame = useFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame, fps, config: { damping: 14 } });
  const cols = items.length === 3 ? 1 : 2;
  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      {title && <div style={{ fontSize: 92, fontWeight: 700, marginBottom: 60, textAlign: "center", lineHeight: 1.3,
        opacity: t, transform: `translateY(${(1 - t) * -40}px)` }}>{title}</div>}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 36, width: "100%" }}>
        {items.map((it, i) => {
          const s = 10 + i * 8;
          const p = spring({ frame: frame - s, fps, config: { damping: 13, stiffness: 140 } });
          const row = cols === 1;
          return (
            <div key={i} style={{ background: brand.card, borderRadius: 44, padding: row ? "34px 40px" : "50px 30px",
              display: "flex", flexDirection: row ? "row" : "column", alignItems: "center", gap: row ? 36 : 30,
              boxShadow: brand.isDark ? "0 20px 60px rgba(0,0,0,0.5)" : "0 14px 36px rgba(20,33,61,0.06)",
              border: `1.5px solid ${brand.cardBorder || "rgba(0,0,0,0.08)"}`,
              opacity: p, transform: `translateY(${(1 - p) * 80}px) scale(${0.9 + p * 0.1})` }}>
              <IconTile name={it.icon} size={row ? 130 : 170} start={s} ripple={false} bg={brand.primary} fg={brand.isDark ? "#0A0C10" : "#FFFFFF"} />
              <div style={{ fontSize: row ? 62 : 56, fontWeight: 700, textAlign: "center", lineHeight: 1.35, color: brand.text }}>{it.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { useFrame } from "../time";
import { useBrand } from "../brand";

// جملة بتظهر كلمة كلمة من اليمين، والكلمات المهمة عليها ماركر أخضر
export const Words: React.FC<{ text: string; highlight?: string[]; delay?: number; size?: number }> = ({ text, highlight = [], delay = 0, size: forced }) => {
  const brand = useBrand();
  const frame = useFrame();
  const { fps } = useVideoConfig();
  const words = text.split(/\s+/);
  const size = forced ?? (words.length > 12 ? 74 : words.length > 7 ? 86 : 100);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 24px", width: "100%" }}>
      {words.map((w, i) => {
        const start = delay + i * 4;
        const p = spring({ frame: frame - start, fps, config: { damping: 16, stiffness: 150 } });
        const isHl = highlight.some((h) => w.includes(h));
        const mark = spring({ frame: frame - start - 8, fps, config: { damping: 20 } });
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", fontSize: size,
            fontWeight: isHl ? 700 : 600, lineHeight: 1.45, color: isHl ? brand.primary : brand.text,
            opacity: p, transform: `translateY(${(1 - p) * 50}px)`, filter: `blur(${interpolate(p, [0, 1], [8, 0])}px)` }}>
            {isHl && (
              <span style={{ position: "absolute", left: -10, right: -10, bottom: "14%", height: "34%",
                background: brand.primarySoft, borderRadius: 12, zIndex: -1,
                transform: `scaleX(${mark})`, transformOrigin: "right" }} />
            )}
            {w}
          </span>
        );
      })}
    </div>
  );
};

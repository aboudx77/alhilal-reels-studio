import React from "react";
import { interpolate, interpolateColors, spring, useVideoConfig } from "remotion";
import { useFrame } from "../time";
import { useBrand } from "../brand";

// جملة قصيرة بتنط كلمة كلمة + كلمة ضخمة تحتها بتطلع من تحت وبتتلون
export const Pop: React.FC<{ text: string; bgWord?: string }> = ({ text, bgWord }) => {
  const brand = useBrand();
  const frame = useFrame();
  const { fps } = useVideoConfig();
  const words = text.split(/\s+/);
  const mainSize = text.length > 22 ? 84 : text.length > 14 ? 96 : 112;
  const bgSize = bgWord ? Math.min(240, Math.floor(1500 / bgWord.replace(/\s/g, "").length)) : 0;
  const bgStart = words.length * 4 + 6;
  const bgP = spring({ frame: frame - bgStart, fps, config: { damping: 14, stiffness: 90 } });
  const bgColor = interpolateColors(frame, [bgStart + 10, bgStart + 30], [brand.primarySoft, brand.primary]);
  return (
    <div style={{ textAlign: "center", width: "100%" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px" }}>
        {words.map((w, i) => {
          const p = spring({ frame: frame - i * 4, fps, config: { damping: 9, stiffness: 180 } });
          return (
            <span key={i} style={{ fontSize: mainSize, fontWeight: 700, lineHeight: 1.35, display: "inline-block",
              transform: `scale(${p}) translateY(${(1 - p) * 40}px)`, opacity: Math.min(1, p * 1.5) }}>{w}</span>
          );
        })}
      </div>
      {bgWord && (
        <div style={{ overflow: "hidden", marginTop: 10 }}>
          <div style={{ fontSize: bgSize, fontWeight: 700, lineHeight: 1.25, color: bgColor,
            transform: `translateY(${(1 - bgP) * 110}%) scale(${interpolate(bgP, [0, 1], [0.9, 1])})` }}>
            {bgWord}
          </div>
        </div>
      )}
    </div>
  );
};

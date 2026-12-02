import React from "react";
import { Img, interpolate, spring, useVideoConfig } from "remotion";
import { useFrame } from "../time";
import { asset } from "../assets";
import { Words } from "./Words";

// صورة من public/:
//  card  → صورة بإطار مدوّر بتنكشف بدائرة + زووم ناعم (لقطات شاشة، صور منتج، صور AI)
//  float → PNG شفاف بينط وبيطفو مع ظل (شخصيات، منتجات مقصوصة، رسومات)
export const ImageScene: React.FC<{ src: string; text?: string; highlight?: string[]; mode?: "card" | "float"; textPosition?: "top" | "bottom" }> =
  ({ src, text, highlight, mode = "card", textPosition = "bottom" }) => {
  const frame = useFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: mode === "float" ? 9 : 16, stiffness: 120 } });
  const img = mode === "card" ? (
    <div style={{ width: "100%", borderRadius: 56, overflow: "hidden", boxShadow: "0 40px 90px rgba(16,22,20,0.18)",
      clipPath: `circle(${interpolate(p, [0, 1], [0, 110])}% at 50% 50%)` }}>
      <Img src={asset(src)} style={{ width: "100%", display: "block", maxHeight: 1000, objectFit: "cover",
        transform: `scale(${interpolate(frame, [0, 150], [1.18, 1], { extrapolateRight: "clamp" })})` }} />
    </div>
  ) : (
    <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
      <div style={{ position: "absolute", bottom: -30, width: "55%", height: 50, borderRadius: "50%",
        background: "rgba(0,0,0,0.12)", filter: "blur(18px)", transform: `scaleX(${p * (1 - Math.sin(frame / 14) * 0.08)})` }} />
      <Img src={asset(src)} style={{ maxWidth: "90%", maxHeight: 900, objectFit: "contain",
        transform: `translateY(${(1 - p) * 400 + Math.sin(frame / 14) * 14}px) scale(${p}) rotate(${Math.sin(frame / 22) * 2}deg)` }} />
    </div>
  );
  const txt = text ? <Words text={text} highlight={highlight} delay={12} size={80} /> : null;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 70, width: "100%" }}>
      {textPosition === "top" && txt}{img}{textPosition === "bottom" && txt}
    </div>
  );
};

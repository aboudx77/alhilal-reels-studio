import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { useFrame } from "../time";
import { useBrand } from "../brand";

// جملة تحذير/إلحاح بالأحمر: ضربة زووم + هزة
export const Alert: React.FC<{ text: string }> = ({ text }) => {
  const brand = useBrand();
  const frame = useFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 8, stiffness: 220, mass: 0.8 } });
  const scale = interpolate(p, [0, 1], [2.2, 1]);
  const shake = frame > 8 && frame < 22 ? Math.sin(frame * 2.4) * (22 - frame) * 1.3 : 0;
  return (
    <div style={{ fontSize: 124, fontWeight: 700, color: brand.accent, textAlign: "center", width: "100%", lineHeight: 1.35,
      opacity: Math.min(1, p * 2), transform: `scale(${scale}) translateX(${shake}px) rotate(${shake * 0.08}deg)` }}>
      {text}
    </div>
  );
};

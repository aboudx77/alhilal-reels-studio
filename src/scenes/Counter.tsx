import React from "react";
import { Easing, interpolate, spring, useVideoConfig } from "remotion";
import { useFrame } from "../time";
import { useBrand } from "../brand";

// رقم بيعد من from لـ to مع نبضة بالنهاية
export const Counter: React.FC<{ to: number; from?: number; prefix?: string; suffix?: string; label?: string }> =
  ({ to, from = 0, prefix = "", suffix = "", label }) => {
  const brand = useBrand();
  const frame = useFrame();
  const { fps } = useVideoConfig();
  const countEnd = Math.round(fps * 1.2);
  const v = interpolate(frame, [4, countEnd], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic) });
  const decimals = Number.isInteger(to) ? 0 : 2;
  const pulse = spring({ frame: frame - countEnd, fps, config: { damping: 6, stiffness: 200 } });
  const enter = spring({ frame, fps, config: { damping: 12 } });
  const labelP = spring({ frame: frame - countEnd + 4, fps, config: { damping: 15 } });
  return (
    <div style={{ textAlign: "center", width: "100%" }}>
      <div style={{ direction: "ltr", fontSize: 280, fontWeight: 700, color: brand.primary, lineHeight: 1.1,
        fontVariantNumeric: "tabular-nums",
        transform: `scale(${enter * (1 + (pulse > 0 ? Math.sin(pulse * Math.PI) * 0.08 : 0))})` }}>
        {prefix}{v.toFixed(decimals)}{suffix}
      </div>
      {label && (
        <div style={{ fontSize: 76, fontWeight: 700, marginTop: 20, opacity: labelP,
          transform: `translateY(${(1 - labelP) * 30}px)` }}>{label}</div>
      )}
    </div>
  );
};

import React from "react";
import { icons } from "lucide";
import { Easing, interpolate } from "remotion";
import { useFrame } from "../time";

type Node = [string, Record<string, string | number>];

// اسم الأيقونة بصيغة Lucide: "Rocket", "Sparkles", "Wallet", "Clock"... (lucide.dev/icons → PascalCase)
export const iconExists = (name: string) => Boolean((icons as any)[name]);

// أيقونة بتنرسم خط خط (stroke draw-on)
export const DrawIcon: React.FC<{ name: string; size: number; color: string; start?: number; strokeWidth?: number; frame?: number }> =
  ({ name, size, color, start = 0, strokeWidth = 1.8, frame: propFrame }) => {
  const hookFrame = useFrame();
  const frame = propFrame ?? hookFrame;
  const def = (icons as any)[name] ?? (icons as any).Sparkles;
  const children: Node[] = def[2];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" style={{ overflow: "visible" }}>
      {children.map(([tag, attrs], i) => {
        const s = start + i * 5;
        const p = interpolate(frame, [s, s + 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic) });
        return React.createElement(tag, { key: i, ...attrs, pathLength: 1, strokeDasharray: 1,
          strokeDashoffset: 1 - p, opacity: p > 0 ? 1 : 0 });
      })}
    </svg>
  );
};

// بلاطة خضرا فيها الأيقونة + موجات نبض خلفها
export const IconTile: React.FC<{ name: string; size: number; start?: number; ripple?: boolean; bg: string; fg: string }> =
  ({ name, size, start = 0, ripple = true, bg, fg }) => {
  const frame = useFrame();
  const f = frame - start;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      {ripple && [0, 1].map((k) => {
        const t = ((f - 10 - k * 14) % 40) / 40;
        const on = f > 10 + k * 14;
        return <div key={k} style={{ position: "absolute", inset: 0, borderRadius: size * 0.28, border: `4px solid ${bg}`,
          opacity: on ? (1 - t) * 0.5 : 0, transform: `scale(${1 + t * 0.55})` }} />;
      })}
      <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.28,
        background: `linear-gradient(145deg, ${bg}, ${bg}CC)`,
        boxShadow: `0 ${size * 0.12}px ${size * 0.3}px ${bg}55, inset 0 2px 0 #ffffff40`,
        display: "flex", alignItems: "center", justifyContent: "center" }}>
        <DrawIcon name={name} size={size * 0.56} color={fg} start={start + 6} />
      </div>
    </div>
  );
};

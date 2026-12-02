import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../../brand";

export interface PerspectiveCard3DProps {
  children: React.ReactNode;
  /** وضع الإضاءة للبطاقة (افتراضياً يتكيّف مع السطح) */
  mode?: "light" | "dark";
  /** درجة الميلان الأساسية على المحور X (محصورة بين -5 و +5) */
  rotateX?: number;
  /** درجة الميلان الأساسية على المحور Y (محصورة بين -6 و +6) */
  rotateY?: number;
  /** تفعيل حركة ميلان ناعمة متفاعلة مع الزمن */
  animateTilt?: boolean;
  /** إطار بدء استقرار الفيزياء (spring) */
  startFrame?: number;
  borderRadius?: number;
  padding?: string | number;
  width?: string | number;
  style?: React.CSSProperties;
}

const clampRange = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, val));

/**
 * حاوية بطاقة بعمق ثلاثي الأبعاد حقيقي (perspective: 1200px)
 * تكسر تسطيح الـ 2D عبر ميلان محكوم، ظل من 3 طبقات، وحد زجاجي/ورقي دقيق.
 */
export const PerspectiveCard3D: React.FC<PerspectiveCard3DProps> = ({
  children,
  mode,
  rotateX = 2.4,
  rotateY = -3.2,
  animateTilt = true,
  startFrame = 0,
  borderRadius = 30,
  padding = "32px 30px",
  width = "100%",
  style,
}) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedMode = mode ?? (brand.isDark ? "dark" : "light");
  const isLight = resolvedMode === "light";

  const enterP = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 18, stiffness: 125, mass: 0.9 },
  });

  // تفاعل زمني ناعم بدون اهتزاز، محصور ضمن الحدود الصارمة [-5..5] و [-6..6]
  const phase = (frame / fps) * 1.15;
  const waveX = animateTilt ? Math.sin(phase) * 1.6 : 0;
  const waveY = animateTilt ? Math.cos(phase * 0.85) * 2.1 : 0;

  const baseRx = clampRange(rotateX + waveX, -5, 5);
  const baseRy = clampRange(rotateY + waveY, -6, 6);

  const rx = interpolate(enterP, [0, 1], [clampRange(baseRx + 2.2, -5, 5), baseRx]);
  const ry = interpolate(enterP, [0, 1], [clampRange(baseRy - 2.2, -6, 6), baseRy]);
  const translateY = interpolate(enterP, [0, 1], [16, 0]);
  const scale = interpolate(enterP, [0, 1], [0.97, 1]);

  const bg = isLight
    ? "#FFFFFF"
    : "linear-gradient(145deg, rgba(25, 39, 71, 0.94) 0%, rgba(15, 25, 48, 0.96) 100%)";

  const border = isLight
    ? "1px solid rgba(20, 33, 61, 0.09)"
    : "1px solid rgba(237, 192, 101, 0.24)";

  const shadow = isLight
    ? [
        "0 2px 6px rgba(20, 33, 61, 0.04)",
        "0 14px 32px rgba(20, 33, 61, 0.08)",
        "0 34px 70px rgba(20, 33, 61, 0.12)",
        "inset 0 1px 0 rgba(255, 255, 255, 0.6)",
      ].join(", ")
    : [
        "0 4px 10px rgba(4, 8, 18, 0.28)",
        "0 18px 38px rgba(4, 8, 18, 0.42)",
        "0 38px 80px rgba(2, 6, 16, 0.56)",
        "inset 0 1px 0 rgba(255, 255, 255, 0.16)",
      ].join(", ");

  return (
    <div
      style={{
        width,
        perspective: 1200,
        transformStyle: "preserve-3d",
      }}
    >
      <div
        style={{
          width: "100%",
          borderRadius,
          padding,
          background: bg,
          border,
          boxShadow: shadow,
          transform: `translate3d(0, ${translateY}px, 0) scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg)`,
          transformOrigin: "center center",
          direction: "rtl",
          boxSizing: "border-box",
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};

import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { asset } from "../assets";
import { useBrand } from "../brand";

export interface CinematicOverlayProps {
  /** وضع الإضاءة: dark للخلفيات الداكنة (#14213D) أو light للخلفيات الفاتحة (#F7F4EF) */
  mode?: "dark" | "light";
  /** شفافية حبوب الفيلم (0.025 إلى 0.04) */
  grainOpacity?: number;
  /** شفافية ملمس الورق التحريري للخلفيات الفاتحة (0.04 إلى 0.06) */
  paperOpacity?: number;
  /** تفعيل التظليل المحيطي (Vignette) لتوجيه العين للمركز */
  vignette?: boolean;
  /** لون التظليل المحيطي الاختياري */
  vignetteColor?: string;
  /** قوة التظليل المحيطي (0 إلى 1) */
  vignetteStrength?: number;
  /** لون الإضاءة الشعاعية الناعمة في المركز (اختياري) */
  radialGlowColor?: string;
  /** شفافية الإضاءة الشعاعية المركزية */
  radialGlowOpacity?: number;
  zIndex?: number;
}

/**
 * طبقة المعالجة السينمائية والملمس التحريري (Adjustment Layer)
 * تُضاف فوق مشاهد Remotion (بدءاً من video_02) لكسر جمود الألوان المسطحة عبر:
 * 1. حبوب فيلم خفيفة متحركة (0.025–0.04)
 * 2. ملمس ورق تحريري ناعم على الخلفيات الفاتحة (0.04–0.06)
 * 3. إضاءة محيطية (Vignette / Radial Glow) موجهة نحو مركز الكادر
 */
export const CinematicOverlay: React.FC<CinematicOverlayProps> = ({
  mode,
  grainOpacity = 0.032,
  paperOpacity = 0.05,
  vignette = true,
  vignetteColor,
  vignetteStrength,
  radialGlowColor,
  radialGlowOpacity = 0.14,
  zIndex = 60,
}) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const uid = React.useId().replace(/:/g, "");
  const glowId = `co-center-glow-${uid}`;
  const vigId = `co-vignette-${uid}`;
  const paperId = `co-paper-weave-${uid}`;

  const resolvedMode: "dark" | "light" = mode ?? (brand.isDark ? "dark" : "light");
  const isDark = resolvedMode === "dark";

  // حصر القيم ضمن النطاق السينمائي المعتمد
  const safeGrain = Math.max(0.025, Math.min(0.04, grainOpacity));
  const safePaper = Math.max(0.04, Math.min(0.06, paperOpacity));

  // إزاحة حتمية (Deterministic) لحركة حبوب الفيلم على تردد 24fps-feel
  const stepFrame = Math.floor(frame / 2);
  const gx = ((stepFrame * 73) % 140) - 70;
  const gy = ((stepFrame * 47) % 140) - 70;

  const vigCol = vignetteColor ?? (isDark ? "#060B18" : "#14213D");
  const vigAlpha = vignetteStrength ?? (isDark ? 0.52 : 0.09);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        zIndex,
        overflow: "hidden",
      }}
    >
      {/* 1. إضاءة محيطية ناعمة وتوهج مركزي موجّه للعين */}
      {(vignette || radialGlowColor) && (
        <svg
          width={width}
          height={height}
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            {radialGlowColor && (
              <radialGradient id={glowId} cx="0.5" cy="0.44" r="0.55">
                <stop offset="0" stopColor={radialGlowColor} stopOpacity={radialGlowOpacity} />
                <stop offset="1" stopColor={radialGlowColor} stopOpacity="0" />
              </radialGradient>
            )}
            {vignette && (
              <radialGradient id={vigId} cx="0.5" cy="0.48" r="0.72">
                <stop offset="0.54" stopColor={vigCol} stopOpacity="0" />
                <stop offset="1" stopColor={vigCol} stopOpacity={vigAlpha} />
              </radialGradient>
            )}
          </defs>
          {radialGlowColor && <rect width={width} height={height} fill={`url(#${glowId})`} />}
          {vignette && <rect width={width} height={height} fill={`url(#${vigId})`} />}
        </svg>
      )}

      {/* 2. ملمس ورق تحريري ناعم للخلفيات الفاتحة (#F7F4EF) */}
      {!isDark && (
        <svg
          width={width}
          height={height}
          style={{
            position: "absolute",
            inset: 0,
            opacity: safePaper,
            mixBlendMode: "multiply",
          }}
        >
          <defs>
            <pattern id={paperId} width={32} height={32} patternUnits="userSpaceOnUse">
              <path
                d="M0 16H32M16 0V32"
                stroke="#14213D"
                strokeWidth={0.45}
                strokeOpacity={0.35}
                fill="none"
              />
              <circle cx={8} cy={8} r={0.7} fill="#5A6578" fillOpacity={0.35} />
              <circle cx={24} cy={24} r={0.7} fill="#5A6578" fillOpacity={0.35} />
            </pattern>
          </defs>
          <rect width={width} height={height} fill={`url(#${paperId})`} />
        </svg>
      )}

      {/* 3. Film Grain خفيف متحرك */}
      <div
        style={{
          position: "absolute",
          inset: -100,
          opacity: safeGrain,
          mixBlendMode: isDark ? "overlay" : "soft-light",
          transform: `translate3d(${gx}px, ${gy}px, 0)`,
        }}
      >
        <Img
          src={asset("tex/grain-s.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

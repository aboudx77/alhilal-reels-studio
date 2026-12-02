import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { BRAND_EASES, clamp01 } from "../../lib/motion";

export interface IrisPortalRevealProps {
  children: React.ReactNode;
  startFrame?: number;
  durationFrames?: number;
  startRadiusPct?: number;
  endRadiusPct?: number;
  centerX?: string;
  centerY?: string;
  borderRadius?: number;
  ringColor?: string;
  style?: React.CSSProperties;
}

/**
 * كشف البوابة الدائرية (IrisPortalReveal — Studio V2.5):
 * - يوسّع قناع clip-path: circle() من 12% إلى 150% بمنحنى Expo.out لكشف صورة حقيقية أو مشهد رئيسي.
 */
export const IrisPortalReveal: React.FC<IrisPortalRevealProps> = ({
  children,
  startFrame = 0,
  durationFrames = 18,
  startRadiusPct = 12,
  endRadiusPct = 150,
  centerX = "50%",
  centerY = "50%",
  borderRadius = 0,
  ringColor,
  style,
}) => {
  const frame = useCurrentFrame();
  const p = BRAND_EASES.expoOut(
    clamp01((frame - startFrame) / Math.max(1, durationFrames)),
  );
  const radius = interpolate(p, [0, 1], [startRadiusPct, endRadiusPct]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        borderRadius,
        overflow: "hidden",
        clipPath: `circle(${radius.toFixed(2)}% at ${centerX} ${centerY})`,
        border: ringColor ? `2px solid ${ringColor}` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

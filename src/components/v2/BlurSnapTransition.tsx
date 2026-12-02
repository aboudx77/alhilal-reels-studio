import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BRAND_EASES, clamp01 } from "../../lib/motion";

export interface BlurSnapTransitionProps {
  children: React.ReactNode;
  /** المدة الكلية للمشهد بالإطارات لحساب نافذة الخروج */
  durationInFrames: number;
  /** عدد إطارات التمويه السريع عند الدخول والخروج (الافتراضي 4) */
  blurFrames?: number;
  /** أقصى تمويه عند الدخول بالبكسل */
  enterBlur?: number;
  /** أقصى تمويه عند الخروج بالبكسل */
  exitBlur?: number;
  /** مقياس الانكماش الخفيف عند الخروج */
  exitScale?: number;
  enableEnter?: boolean;
  enableExit?: boolean;
}

/**
 * انتقال التمويه السريع (BlurSnapTransition — Studio V2.5):
 * - يزيل قسوة القطع الجاف بتمويه حركي ناعم في أول 4 فريمات (blur 8->0 بـ Expo.out)
 *   وآخر 4 فريمات (blur 0->10 مع scale 1->0.96).
 */
export const BlurSnapTransition: React.FC<BlurSnapTransitionProps> = ({
  children,
  durationInFrames,
  blurFrames = 6,
  enterBlur = 12,
  exitBlur = 12,
  exitScale = 0.94,
  enableEnter = true,
  enableExit = true,
}) => {
  const frame = useCurrentFrame();

  let blurPx = 0;
  let scale = 1;
  let translateY = 0;
  let opacity = 1;

  if (enableEnter && frame < blurFrames) {
    const p = BRAND_EASES.expoOut(clamp01(frame / Math.max(1, blurFrames)));
    blurPx = interpolate(p, [0, 1], [enterBlur, 0]);
    scale = interpolate(p, [0, 1], [1.05, 1]);
    translateY = interpolate(p, [0, 1], [42, 0]);
    opacity = interpolate(p, [0, 1], [0.45, 1]);
  } else if (enableExit && frame >= durationInFrames - blurFrames) {
    const exitStart = durationInFrames - blurFrames;
    const p = clamp01((frame - exitStart) / Math.max(1, blurFrames));
    blurPx = interpolate(p, [0, 1], [0, exitBlur]);
    scale = interpolate(p, [0, 1], [1, exitScale]);
    translateY = interpolate(p, [0, 1], [0, -36]);
    opacity = interpolate(p, [0, 1], [1, 0.12]);
  }

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform:
          scale === 1 && translateY === 0
            ? undefined
            : `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
        filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

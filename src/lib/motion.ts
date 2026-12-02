import React from "react";
import gsap from "gsap";
import { interpolate } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";

// ===== 1. منحنيات الفيزياء الموحدة لعلامة الهلال (Remotion + HyperFrames) =====
const _expoOut = gsap.parseEase("expo.out");
const _cubicIn = gsap.parseEase("power2.in"); // Cubic In المكافئ الفيزيائي للخروج الحاسم
const _power4InOut = gsap.parseEase("power4.inOut");

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const BRAND_EASES = {
  /** دخول حاد ثم استقرار مخملي ناعم (Remotion JS) */
  expoOut: (t: number) => _expoOut(clamp01(t)),
  /** خروج نظيف متسارع بدون تباطؤ مزعج (Remotion JS) */
  cubicIn: (t: number) => _cubicIn(clamp01(t)),
  /** للانتقالات الهندسية والانزلاق المتطابق */
  power4InOut: (t: number) => _power4InOut(clamp01(t)),
  /** مكافئات CSS / GSAP الموحدة لـ HyperFrames */
  css: {
    expoOut: "cubic-bezier(0.16, 1, 0.3, 1)",
    cubicIn: "cubic-bezier(0.55, 0.055, 0.675, 0.19)",
    power4InOut: "cubic-bezier(0.84, 0, 0.16, 1)",
  },
  gsapNames: {
    enter: "expo.out",
    exit: "power2.in",
    wipe: "power4.inOut",
  },
} as const;

export const BRAND_SPRINGS = {
  editorial: { damping: 16, stiffness: 135, mass: 0.8 },
  snappy: { damping: 14, stiffness: 180, mass: 0.7 },
} as const;

export const BRAND_TIMING = {
  fps: 30,
  /** تتابع ثابت بين العناصر الفرعية: 45ms–60ms (افتراضي 52ms) */
  staggerMs: 52,
  /** مدة التمهيد الخفيف قبل الحركات الرئيسية (Anticipation) */
  anticipationSec: 0.1,
} as const;

/** حساب تأخير التتابع بالفريمات بناءً على خطوة 45ms–60ms */
export const staggerFrameOffset = (
  index: number,
  stepMs: number = BRAND_TIMING.staggerMs,
  fps: number = BRAND_TIMING.fps
): number => {
  const clampedMs = Math.max(45, Math.min(60, stepMs));
  return Math.round((index * clampedMs * fps) / 1000);
};

/** حساب التقدم الحتمي بمنحنى الهوية المعتمد */
export const motionProgress = (
  frame: number,
  startFrame: number,
  durationFrames: number,
  easeFn: (t: number) => number = BRAND_EASES.expoOut
): number => {
  if (durationFrames <= 0) return frame >= startFrame ? 1 : 0;
  return easeFn(clamp01((frame - startFrame) / durationFrames));
};

/**
 * لمسة التمهيد العكسية الخفيفة (Anticipation) قبل الحركة الرئيسية:
 * تُرجع إزاحة/مقياساً تمهيدياً معاكساً صغيراً قبل إطار الانطلاق `triggerFrame`
 */
export const anticipationValue = (
  frame: number,
  triggerFrame: number,
  windupFrames: number = 3,
  peakAmount: number = -0.06
): number => {
  const start = triggerFrame - windupFrames;
  if (frame < start || frame > triggerFrame + 4) return 0;
  if (frame <= triggerFrame) {
    const p = clamp01((frame - start) / windupFrames);
    return peakAmount * BRAND_EASES.cubicIn(p);
  }
  return interpolate(frame, [triggerFrame, triggerFrame + 4], [peakAmount, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

// ===== 2. ضبابية الحركة الانتقائية (@remotion/motion-blur) =====
export interface SelectiveMotionBlurProps {
  /** يُفعّل حصراً أثناء الانتقالات السريعة (Wipes) أو حركة الكاميرا السريعة (Pan) لحماية سرعة الريندر */
  active: boolean;
  shutterAngle?: number;
  samples?: number;
  children: React.ReactNode;
}

/**
 * غلاف ضبابية الحركة الانتقائي (Selective Motion Blur):
 * يلتف بـ CameraMotionBlur فقط في الإطارات النشطة للـ Wipes / Camera Pan
 * ويترك المشاهد الساكنة بدونه تماماً للحفاظ على سرعة الريندر ونقاء الحروف العربية.
 */
export const SelectiveMotionBlur: React.FC<SelectiveMotionBlurProps> = ({
  active,
  shutterAngle = 140,
  samples = 5,
  children,
}) => {
  if (!active) return React.createElement(React.Fragment, null, children);
  return React.createElement(CameraMotionBlur, {
    shutterAngle,
    samples,
    children,
  });
};

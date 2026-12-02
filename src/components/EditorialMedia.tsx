import React from "react";
import { Img } from "remotion";
import { asset } from "../assets";

export interface EditorialMediaProps {
  /** مسار الصورة/لقطة الشاشة (محلي من public/ عبر asset أو رابط data:/https:) */
  src: string;
  /** عرض الحاوية */
  width?: number | string;
  /** ارتفاع الحاوية */
  height?: number | string;
  /** نصف قطر الزوايا (افتراضي 28px نظيف بدون إطار أبيض سميك) */
  borderRadius?: number;
  /** اتجاه التدرج اللوني لإبراز النصوص فوق الصورة */
  overlay?: "bottom" | "top" | "full" | "none";
  /** شدة التظليل فوق الصورة (0 إلى 1) */
  overlayStrength?: number;
  /** المعالجة اللونية الموحدة لثيم academic-navy */
  grade?: "academic-navy" | "warm-editorial" | "neutral";
  /** نسبة التشبع (افتراضي 0.84 ضمن 0.82–0.85) */
  saturate?: number;
  /** حركة الكاميرا/البارالاكس المحسوبة (بدون أي rotation) */
  parallaxX?: number;
  parallaxY?: number;
  imageScale?: number;
  objectFit?: "cover" | "contain";
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * غلاف توحيد الألوان والمعالجة البصرية للميديا الحقيقية (EditorialMedia)
 * يُستخدم لجميع الصور الفوتوغرافية ولقطات الشاشة الواقعية بدءاً من video_02:
 * - يخفض التشبع الصارخ (saturate 0.82–0.85) ويضبط التباين
 * - يضيف مسحة لونية متناسقة مع ثيم academic-navy (#14213D / #F7F4EF)
 * - يفرض الاستقامة التامة (rotation: 0deg) بلا حدود بيضاء سميكة
 * - يوفر تدرجاً نظيفاً (Gradient Overlay) لقراءة النصوص بوضوح فائق
 */
export const EditorialMedia: React.FC<EditorialMediaProps> = ({
  src,
  width = "100%",
  height = "100%",
  borderRadius = 28,
  overlay = "bottom",
  overlayStrength = 0.85,
  grade = "academic-navy",
  saturate = 0.84,
  parallaxX = 0,
  parallaxY = 0,
  imageScale = 1,
  objectFit = "cover",
  style,
  children,
}) => {
  const safeSat = Math.max(0.82, Math.min(0.85, saturate));

  const tintBackground =
    grade === "academic-navy"
      ? "rgba(20, 33, 61, 0.14)"
      : grade === "warm-editorial"
        ? "rgba(201, 151, 50, 0.08)"
        : "transparent";

  const gradientOverlay =
    overlay === "bottom"
      ? `linear-gradient(to top, rgba(20, 33, 61, ${0.92 * overlayStrength}) 0%, rgba(20, 33, 61, ${0.42 * overlayStrength}) 52%, rgba(20, 33, 61, 0.05) 100%)`
      : overlay === "top"
        ? `linear-gradient(to bottom, rgba(20, 33, 61, ${0.88 * overlayStrength}) 0%, rgba(20, 33, 61, 0.1) 65%, transparent 100%)`
        : overlay === "full"
          ? `linear-gradient(180deg, rgba(20, 33, 61, ${0.45 * overlayStrength}) 0%, rgba(20, 33, 61, ${0.72 * overlayStrength}) 100%)`
          : "none";

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        borderRadius,
        overflow: "hidden",
        border: "1px solid rgba(20, 33, 61, 0.10)",
        boxShadow: "0 20px 50px rgba(20, 33, 61, 0.14)",
        transform: "rotate(0deg)", // استقامة هندسية إجبارية
        ...style,
      }}
    >
      <Img
        src={asset(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit,
          display: "block",
          filter: `contrast(1.06) saturate(${safeSat}) brightness(0.96)`,
          transform: `translate3d(${parallaxX}px, ${parallaxY}px, 0) scale(${imageScale})`,
          willChange: parallaxX !== 0 || parallaxY !== 0 || imageScale !== 1 ? "transform" : undefined,
        }}
      />

      {/* مسحة لونية خفيفة توحّد الميديا مع ثيم الهلال */}
      {tintBackground !== "transparent" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: tintBackground,
            mixBlendMode: "multiply",
            pointerEvents: "none",
          }}
        />
      )}

      {/* طبقة التدرج النظيفة لإبراز النصوص */}
      {gradientOverlay !== "none" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: gradientOverlay,
            pointerEvents: "none",
          }}
        />
      )}

      {children}
    </div>
  );
};

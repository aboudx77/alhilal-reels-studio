import React from "react";
import { Img } from "remotion";
import { useBrand } from "../brand";
import { asset } from "../assets";

export interface BrandLogoProps {
  size?: number;               // ارتفاع اللوغو بالبكسل (افتراضي 64)
  variant?: "full" | "emblem"; // اللوغو الكامل أو الشعار/الهلال فقط
  light?: boolean;             // true للخلفيات الكحلية الداكنة، false للخلفيات الفاتحة
  showWordmark?: boolean;      // إظهار اسم الشركة نصياً بجانب الشعار
  style?: React.CSSProperties;
}

/**
 * مكون لوغو شركة الهلال التعليمية (Transparent Pure Brand Mark)
 * يُعرض بشفافية تامة بدون أي خلفية كبسولة أو دائرة بيضاء خانقة،
 * مع التبديل الذكي بين النسخة الفاتحة (للخلفيات الداكنة) والنسخة الداكنة (للخلفيات الفاتحة).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 64,
  variant = "full",
  light,
  showWordmark = false,
  style,
}) => {
  const brand = useBrand();
  const isLightOnDark = light ?? brand.isDark;
  const isEmblem = variant === "emblem";

  const imageSrc = isEmblem
    ? asset(isLightOnDark ? "brand-kit/emblem-light.png" : "brand-kit/emblem.png")
    : asset(isLightOnDark ? "brand-kit/logo-light.png" : "brand-kit/logo.png");

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        direction: "rtl",
        ...style,
      }}
    >
      <Img
        src={imageSrc}
        style={{
          height: size,
          width: "auto",
          maxWidth: isEmblem ? size * 1.25 : size * 4.2,
          objectFit: "contain",
          display: "block",
          filter: isLightOnDark
            ? "drop-shadow(0 6px 18px rgba(0, 0, 0, 0.32))"
            : "drop-shadow(0 4px 12px rgba(20, 33, 61, 0.12))",
        }}
      />
      {showWordmark && !isEmblem && (
        <span
          style={{
            fontFamily: `"${brand.fontBody || "IBM Plex Sans Arabic"}", sans-serif`,
            fontSize: size * 0.36,
            fontWeight: 700,
            color: isLightOnDark ? "#F7F4EF" : "#14213D",
            whiteSpace: "nowrap",
          }}
        >
          شركة الهلال التعليمية
        </span>
      )}
    </div>
  );
};

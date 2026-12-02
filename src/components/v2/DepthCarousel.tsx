import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../../brand";

export interface DepthCarouselItem {
  id: string;
  tag?: string;
  title: string;
  detail?: string;
  badge?: string;
}

export interface DepthCarouselProps {
  items: DepthCarouselItem[];
  /** فهرس البطاقة النشطة (يمكن تمريره ثابتاً أو عبر switchFrame) */
  activeIndex?: number;
  /** تفعيل انتقال تلقائي بين البطاقات عند أطر محددة */
  stepFrames?: number[];
  mode?: "light" | "dark";
}

/**
 * كاروسيل عمق الميدان (Shallow DoF):
 * - البطاقة النشطة في المنتصف بحجم scale(1) ووضوح blur(0px).
 * - البطاقتان المجاورتان على اليمين واليسار بـ scale(0.86) و filter: blur(6px) و opacity: 0.55.
 * - انتقال فيزيائي سلس عبر spring.
 */
export const DepthCarousel: React.FC<DepthCarouselProps> = ({
  items,
  activeIndex,
  stepFrames = [22, 46],
  mode,
}) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedMode = mode ?? (brand.isDark ? "dark" : "light");
  const isLight = resolvedMode === "light";

  // حساب المؤشر العائم السلس بناءً على activeIndex أو stepFrames
  let smoothPos = activeIndex ?? 0;
  if (activeIndex === undefined && items.length > 1) {
    smoothPos = 0;
    for (let i = 0; i < Math.min(stepFrames.length, items.length - 1); i++) {
      const sp = spring({
        frame: Math.max(0, frame - stepFrames[i]),
        fps,
        config: { damping: 16, stiffness: 135, mass: 0.85 },
      });
      if (frame >= stepFrames[i]) {
        smoothPos += sp;
      }
    }
  }

  const cardWidth = 560;
  const cardGap = 40;
  const stride = cardWidth + cardGap;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: 410,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "visible",
        direction: "rtl",
      }}
    >
      {items.map((item, idx) => {
        const distance = idx - smoothPos;
        const absDist = Math.abs(distance);

        // إخفاء البطاقات البعيدة جداً مع إبقاء المركز + اليمين + اليسار
        if (absDist > 1.8) return null;

        const scale = interpolate(absDist, [0, 1], [1, 0.86], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const blurPx = interpolate(absDist, [0, 1], [0, 6], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const opacity = interpolate(absDist, [0, 1], [1, 0.55], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        // في RTL البطاقة التالية تكون على اليسار (-) والسابقة على اليمين (+)
        const translateX = -distance * stride;
        const zIndex = Math.round(20 - absDist * 5);

        return (
          <div
            key={item.id}
            style={{
              position: "absolute",
              width: cardWidth,
              minHeight: 330,
              borderRadius: 30,
              padding: "32px 28px",
              background: isLight
                ? "#FFFFFF"
                : "linear-gradient(145deg, #192747 0%, #101B33 100%)",
              border:
                absDist < 0.35
                  ? `2px solid ${isLight ? "#C99732" : "#EDC065"}`
                  : `1px solid ${
                      isLight ? "rgba(20, 33, 61, 0.1)" : "rgba(255, 255, 255, 0.14)"
                    }`,
              boxShadow: isLight
                ? "0 20px 44px rgba(20, 33, 61, 0.12)"
                : "0 24px 52px rgba(0, 0, 0, 0.45)",
              transform: `translate3d(${translateX}px, 0, 0) scale(${scale})`,
              filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : "none",
              opacity,
              zIndex,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 18,
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              {item.tag && (
                <span
                  style={{
                    padding: "6px 16px",
                    borderRadius: 999,
                    backgroundColor: isLight
                      ? "rgba(201, 151, 50, 0.16)"
                      : "rgba(237, 192, 101, 0.18)",
                    color: isLight ? "#8F6514" : "#EDC065",
                    fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                >
                  {item.tag}
                </span>
              )}
              {item.badge && (
                <span
                  style={{
                    fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                    fontSize: 22,
                    fontWeight: 700,
                    color: isLight ? "#14213D" : "#FAF8F4",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {item.badge}
                </span>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div
                style={{
                  fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 40,
                  fontWeight: 800,
                  color: isLight ? "#14213D" : "#FAF8F4",
                  lineHeight: 1.25,
                }}
              >
                {item.title}
              </div>
              {item.detail && (
                <div
                  style={{
                    fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                    fontSize: 25,
                    fontWeight: 500,
                    color: isLight ? "#5A6578" : "#CBD5E1",
                    lineHeight: 1.45,
                  }}
                >
                  {item.detail}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

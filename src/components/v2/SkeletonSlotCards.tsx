import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../../brand";

export interface SkeletonSlotItem {
  id?: string;
  /** العنوان الرئيسي داخل البطاقة */
  title: string;
  /** وصف مختصر يظهر أسفل العنوان */
  subtitle?: string;
  /** رقم أو قيمة رقمية بارزة (مثل $1600 أو 01) */
  meta?: string;
  /** شارة حالة صغيرة (مثل معتمد) */
  badge?: string;
  /** الإطار الذي تتحوّل فيه الخانة المنقّطة إلى بطاقة صلبة */
  activateFrame: number;
  /** لون شريط التمييز الجانبي الاختياري */
  accentColor?: string;
  /** أيقونة Lucide أو SVG اختيارية */
  icon?: React.ReactNode;
}

export interface SkeletonSlotActionPill {
  label: string;
  /** إطار تحوّل زر الخانة الأخيرة إلى زر صلب، افتراضياً بعد آخر بطاقة بـ 12 إطاراً */
  activateFrame?: number;
  accentColor?: string;
}

export interface SkeletonSlotCardsProps {
  /** 2 إلى 4 خانات متتابعة بتخطيط RTL */
  items: SkeletonSlotItem[];
  /** إطار البداية العام للمشهد (الحجز الهيكلي يبدأ من 0) */
  startFrame?: number;
  mode?: "light" | "dark";
  /** شريط التقدم العلوي المتزامن مع تفعيل الخانات */
  showProgressBar?: boolean;
  progressLabel?: string;
  /** زر تفاعلي اختياري أسفل القائمة ينبض بنقرة لمسية بعد اكتمال الخانات */
  actionPill?: SkeletonSlotActionPill;
  width?: string | number;
  gap?: number;
}

/**
 * الخانات المنقّطة المتحوّلة (Skeleton Slots -> Solid Cards)
 * - تحجز هيكل الشاشة بالكامل من الفريم 0 لمنع الفراغ الانتظاري (Zero Dead-Canvas).
 * - تتحول كل خانة عند activateFrame إلى بطاقة ثلاثية العمق مع شريط تقدم متزامن.
 */
export const SkeletonSlotCards: React.FC<SkeletonSlotCardsProps> = ({
  items,
  startFrame = 0,
  mode,
  showProgressBar = true,
  progressLabel = "تحديث الخطوات",
  actionPill,
  width = "100%",
  gap = 20,
}) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedMode = mode ?? (brand.isDark ? "dark" : "light");
  const isLight = resolvedMode === "light";

  const surfaceColor = isLight ? "#FFFFFF" : "#14213D";
  const slotBgColor = isLight
    ? "rgba(255, 255, 255, 0.48)"
    : "rgba(16, 27, 51, 0.45)";
  const dashedBorderColor = isLight
    ? "rgba(20, 33, 61, 0.22)"
    : "rgba(237, 192, 101, 0.28)";
  const solidBorderColor = isLight
    ? "rgba(20, 33, 61, 0.10)"
    : "rgba(237, 192, 101, 0.28)";
  const textPrimary = isLight ? "#14213D" : "#FAF8F4";
  const textMuted = isLight ? "#5A6578" : "#94A3B8";
  const goldAccent = isLight ? "#8F6514" : "#EDC065";
  const barTrackBg = isLight
    ? "rgba(20, 33, 61, 0.08)"
    : "rgba(255, 255, 255, 0.10)";

  const stageEnter = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 20, stiffness: 150, mass: 0.8 },
  });

  const itemSprings = items.map((item) =>
    spring({
      frame: Math.max(0, frame - item.activateFrame),
      fps,
      config: { damping: 16, stiffness: 160, mass: 0.78 },
    }),
  );

  const totalCount = Math.max(1, items.length);
  const activeCount = items.filter((it) => frame >= it.activateFrame).length;
  const smoothProgress =
    itemSprings.reduce((acc, s) => acc + Math.min(1, s), 0) / totalCount;

  const lastActivateFrame =
    items.length > 0
      ? Math.max(...items.map((item) => item.activateFrame))
      : startFrame;
  const pillActivateFrame =
    actionPill?.activateFrame ?? lastActivateFrame + 12;

  const pillSpring = spring({
    frame: Math.max(0, frame - pillActivateFrame),
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.72 },
  });
  const pillTapFrame = pillActivateFrame + 10;
  const pillTapScale =
    frame >= pillTapFrame
      ? interpolate(
          frame - pillTapFrame,
          [0, 3, 7, 12],
          [1, 0.96, 1.02, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      : 1;

  return (
    <div
      style={{
        width,
        direction: "rtl",
        display: "flex",
        flexDirection: "column",
        gap,
        perspective: 1200,
        opacity: interpolate(stageEnter, [0, 0.4, 1], [0.85, 1, 1]),
      }}
    >
      {showProgressBar && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            padding: "14px 22px",
            borderRadius: 20,
            backgroundColor: isLight
              ? "rgba(255, 255, 255, 0.86)"
              : "rgba(20, 33, 61, 0.82)",
            border: `1.5px solid ${solidBorderColor}`,
            boxShadow: isLight
              ? "0 10px 26px -10px rgba(20, 33, 61, 0.10)"
              : "0 12px 28px -10px rgba(0, 0, 0, 0.35)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
              fontSize: 22,
              fontWeight: 700,
              color: textPrimary,
            }}
          >
            <span>{progressLabel}</span>
            <span
              dir="ltr"
              style={{
                color: goldAccent,
                fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                fontWeight: 800,
              }}
            >
              {activeCount} / {items.length}
            </span>
          </div>
          <div
            style={{
              width: "100%",
              height: 10,
              borderRadius: 999,
              backgroundColor: barTrackBg,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${Math.round(smoothProgress * 100)}%`,
                height: "100%",
                borderRadius: 999,
                background: isLight
                  ? "linear-gradient(90deg, #14213D 0%, #8F6514 100%)"
                  : "linear-gradient(90deg, #C99732 0%, #EDC065 100%)",
              }}
            />
          </div>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap }}>
        {items.map((item, idx) => {
          const s = itemSprings[idx];
          const isActivated = frame >= item.activateFrame;
          const stripeColor =
            item.accentColor ?? (idx % 2 === 0 ? "#C99732" : "#14213D");
          const cardScale = interpolate(s, [0, 1], [0.975, 1]);
          const cardRotateX = interpolate(s, [0, 1], [3.5, 0]);
          const cardShadow = isActivated
            ? isLight
              ? `0 ${Math.round(interpolate(s, [0, 1], [4, 18]))}px ${Math.round(
                  interpolate(s, [0, 1], [10, 36]),
                )}px -10px rgba(20, 33, 61, ${interpolate(s, [0, 1], [0.04, 0.16]).toFixed(2)}), 0 6px 14px -4px rgba(20, 33, 61, 0.08)`
              : `0 20px 38px -12px rgba(0, 0, 0, ${interpolate(s, [0, 1], [0.15, 0.48]).toFixed(2)}), 0 6px 14px -4px rgba(0, 0, 0, 0.28)`
            : "none";

          return (
            <div
              key={item.id ?? `${item.title}-${idx}`}
              style={{
                position: "relative",
                minHeight: item.subtitle ? 124 : 104,
                borderRadius: 24,
                padding: "22px 26px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 20,
                backgroundColor: isActivated ? surfaceColor : slotBgColor,
                border: isActivated
                  ? `1.5px solid ${solidBorderColor}`
                  : `2px dashed ${dashedBorderColor}`,
                boxShadow: cardShadow,
                transform: `perspective(1200px) rotateX(${cardRotateX}deg) scale(${cardScale})`,
                overflow: "hidden",
              }}
            >
              {/* شريط جانبي للبطاقة المفعلة */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  bottom: 0,
                  width: 8,
                  backgroundColor: stripeColor,
                  transformOrigin: "top center",
                  transform: `scaleY(${interpolate(s, [0, 1], [0, 1])})`,
                  opacity: interpolate(s, [0, 0.25, 1], [0, 1, 1]),
                }}
              />

              {/* الجانب الأيمن: رقم الخانة أو الأيقونة + النص */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  flex: 1,
                  minWidth: 0,
                  paddingRight: 8,
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 16,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: isActivated
                      ? isLight
                        ? "rgba(201, 151, 50, 0.16)"
                        : "rgba(237, 192, 101, 0.18)"
                      : isLight
                        ? "rgba(20, 33, 61, 0.06)"
                        : "rgba(255, 255, 255, 0.06)",
                    border: isActivated
                      ? `1.5px solid ${isLight ? "rgba(143, 101, 20, 0.35)" : "rgba(237, 192, 101, 0.45)"}`
                      : `1.5px dashed ${dashedBorderColor}`,
                    color: isActivated ? goldAccent : textMuted,
                    fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                    fontSize: 22,
                    fontWeight: 800,
                  }}
                >
                  {item.icon ?? `0${idx + 1}`}
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    minWidth: 0,
                    flex: 1,
                  }}
                >
                  <div
                    style={{
                      fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                      fontSize: 32,
                      fontWeight: 800,
                      lineHeight: 1.25,
                      color: isActivated
                        ? textPrimary
                        : isLight
                          ? "rgba(20, 33, 61, 0.34)"
                          : "rgba(250, 248, 244, 0.32)",
                    }}
                  >
                    {item.title}
                  </div>
                  {item.subtitle && (
                    <div
                      style={{
                        fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                        fontSize: 23,
                        fontWeight: 600,
                        lineHeight: 1.35,
                        color: isActivated
                          ? textMuted
                          : isLight
                            ? "rgba(90, 101, 120, 0.42)"
                            : "rgba(148, 163, 184, 0.36)",
                      }}
                    >
                      {item.subtitle}
                    </div>
                  )}
                </div>
              </div>

              {/* الجانب الأيسر: الشارة أو الرقم عند التفعيل، أو خط هيكلي صامت قبل التفعيل */}
              <div
                style={{
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                {isActivated ? (
                  <>
                    {item.badge && (
                      <div
                        style={{
                          padding: "8px 16px",
                          borderRadius: 999,
                          backgroundColor: isLight
                            ? "rgba(21, 94, 59, 0.11)"
                            : "rgba(16, 185, 129, 0.18)",
                          border: `1.5px solid ${isLight ? "rgba(21, 94, 59, 0.35)" : "rgba(16, 185, 129, 0.45)"}`,
                          color: isLight ? "#155E3B" : "#6EE7B7",
                          fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                          fontSize: 21,
                          fontWeight: 700,
                          opacity: interpolate(s, [0, 0.4, 1], [0, 0.8, 1]),
                          transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})`,
                        }}
                      >
                        {item.badge}
                      </div>
                    )}
                    {item.meta && (
                      <div
                        dir="ltr"
                        style={{
                          fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                          fontSize: 36,
                          fontWeight: 800,
                          color: goldAccent,
                          opacity: interpolate(s, [0, 0.4, 1], [0, 0.8, 1]),
                          transform: `translate3d(0, ${interpolate(s, [0, 1], [8, 0])}px, 0)`,
                        }}
                      >
                        {item.meta}
                      </div>
                    )}
                  </>
                ) : (
                  <div
                    style={{
                      width: 88,
                      height: 18,
                      borderRadius: 999,
                      backgroundColor: isLight
                        ? "rgba(20, 33, 61, 0.08)"
                        : "rgba(255, 255, 255, 0.08)",
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {actionPill && (
        <div
          style={{
            marginTop: 4,
            minHeight: 82,
            borderRadius: 24,
            padding: "18px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            backgroundColor:
              frame >= pillActivateFrame
                ? actionPill.accentColor ?? (isLight ? "#14213D" : "#EDC065")
                : slotBgColor,
            border:
              frame >= pillActivateFrame
                ? `1.5px solid ${isLight ? "#8F6514" : "#FAF8F4"}`
                : `2px dashed ${dashedBorderColor}`,
            boxShadow:
              frame >= pillActivateFrame
                ? isLight
                  ? "0 18px 34px -10px rgba(20, 33, 61, 0.34)"
                  : "0 18px 34px -10px rgba(237, 192, 101, 0.35)"
                : "none",
            transform: `scale(${interpolate(pillSpring, [0, 1], [0.97, 1]) * pillTapScale})`,
          }}
        >
          <span
            style={{
              fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
              fontSize: 30,
              fontWeight: 800,
              color:
                frame >= pillActivateFrame
                  ? isLight
                    ? "#FAF8F4"
                    : "#101B33"
                  : textMuted,
            }}
          >
            {actionPill.label}
          </span>
        </div>
      )}
    </div>
  );
};

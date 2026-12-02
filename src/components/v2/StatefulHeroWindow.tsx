import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PerspectiveCard3D } from "./PerspectiveCard3D";
import { useBrand } from "../../brand";

export interface StatefulTab {
  id: string;
  label: string;
}

export interface StatefulWindowItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
}

export interface HeroMetricConfig {
  label: string;
  /** القيمة الرقمية المستهدفة للعدّاد */
  value: number;
  prefix?: string;
  suffix?: string;
  /** سطر توضيحي صغير تحت الرقم */
  caption?: string;
}

export interface StatefulHeroWindowProps {
  /** عنوان النافذة العلوي */
  windowTitle: string;
  tabs: StatefulTab[];
  /** الفهرس الأولي للتبويب النشط */
  initialTabIndex?: number;
  /** الفهرس النهائي للتبويب بعد الانتقال */
  nextTabIndex?: number;
  /** إطار الانتقال بين التبويبين */
  tabSwitchFrame?: number;
  /** شارة الحالة قبل الاكتمال وبعده */
  statusBefore?: string;
  statusAfter?: string;
  /** إطار اكتمال الشريط وتحول الحالة */
  completeFrame?: number;
  /** إطار بدء شريط التقدم (يبدأ متقدماً من 18% عند الفريم 0 لتفادي الفراغ) */
  progressStartFrame?: number;
  items: StatefulWindowItem[];
  /** إطار انكماش الصفوف إلى شرائح مدمجة وظهور بطاقة السعر/الرقم الضخمة */
  morphFrame?: number;
  heroMetric?: HeroMetricConfig;
  mode?: "light" | "dark";
}

/**
 * حاوية الواجهة المتحوّلة (بديل البطاقات المكدّسة):
 * - تبدأ مرئية وممتلئة منذ الفريم 0 (Zero Dead-Canvas Rule).
 * - شريط تبويبات متحرك بمؤشر منزلق عبر spring.
 * - شريط تقدم حيّ 0% -> 100% مع شارة حالة تنقلب ديناميكياً.
 * - تحوّل الصفوف المرقّمة إلى compactPills لإفساح المجال لـ HeroMetricBanner بنظام tabular-nums.
 */
export const StatefulHeroWindow: React.FC<StatefulHeroWindowProps> = ({
  windowTitle,
  tabs,
  initialTabIndex = 0,
  nextTabIndex = 1,
  tabSwitchFrame = 28,
  statusBefore = "قيد المراجعة",
  statusAfter = "مكتمل ✓",
  completeFrame = 48,
  progressStartFrame = 0,
  items,
  morphFrame = 44,
  heroMetric,
  mode,
}) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedMode = mode ?? (brand.isDark ? "dark" : "light");
  const isLight = resolvedMode === "light";

  const hasSwitched = tabs.length > 1 && frame >= tabSwitchFrame;
  const tabSlide = spring({
    frame: Math.max(0, frame - tabSwitchFrame),
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.75 },
  });

  const activeIdxFloat =
    tabs.length > 1
      ? interpolate(
          hasSwitched ? tabSlide : 0,
          [0, 1],
          [initialTabIndex, Math.min(tabs.length - 1, nextTabIndex)]
        )
      : 0;

  const progressPct = interpolate(
    frame,
    [progressStartFrame, completeFrame],
    [22, 100],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const isCompleted = frame >= completeFrame;
  const statusFlip = spring({
    frame: Math.max(0, frame - completeFrame),
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.7 },
  });

  // 1. إتمام تلاشي وانكماش الصفوف المرقّمة خلال 6 فريمات قبل إظهار الشرائح المدمجة وبطاقة السعر
  const collapseFrames = 6;
  const collapseP = heroMetric
    ? interpolate(frame, [morphFrame, morphFrame + collapseFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const revealStartFrame = morphFrame + collapseFrames;
  const isMorphedPhase = Boolean(heroMetric && frame >= revealStartFrame);

  const morphProgress = isMorphedPhase
    ? spring({
        frame: Math.max(0, frame - revealStartFrame),
        fps,
        config: { damping: 17, stiffness: 130, mass: 0.85 },
      })
    : 0;

  const counterP = heroMetric
    ? interpolate(frame, [revealStartFrame + 2, revealStartFrame + 24], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const animatedNumber = heroMetric
    ? Math.round(heroMetric.value * counterP)
    : 0;

  const titleColor = isLight ? "#14213D" : "#FAF8F4";
  const mutedColor = isLight ? "#5A6578" : "#CBD5E1";
  const surfaceRow = isLight ? "#F6F3EC" : "rgba(255, 255, 255, 0.06)";
  const borderRow = isLight
    ? "rgba(20, 33, 61, 0.08)"
    : "rgba(237, 192, 101, 0.18)";
  const accentGold = isLight ? "#8F6514" : "#EDC065";

  const tabCount = Math.max(1, tabs.length);

  return (
    <PerspectiveCard3D mode={resolvedMode} padding="30px 28px" startFrame={0}>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {/* شريط العنوان العلوي للنافذة + شارة الحالة المتحوّلة */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ display: "flex", gap: 7 }}>
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  backgroundColor: "#C99732",
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  backgroundColor: isLight ? "#CBD5E1" : "rgba(255,255,255,0.28)",
                  display: "inline-block",
                }}
              />
            </div>
            <span
              style={{
                fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                fontSize: 28,
                fontWeight: 700,
                color: titleColor,
              }}
            >
              {windowTitle}
            </span>
          </div>

          <div
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
              fontSize: 24,
              fontWeight: 700,
              backgroundColor: isCompleted
                ? "rgba(21, 128, 61, 0.14)"
                : "rgba(201, 151, 50, 0.14)",
              color: isCompleted ? (isLight ? "#166534" : "#6EE7B7") : accentGold,
              border: `1.5px solid ${
                isCompleted
                  ? isLight
                    ? "rgba(22, 101, 52, 0.35)"
                    : "rgba(110, 231, 183, 0.4)"
                  : "rgba(201, 151, 50, 0.38)"
              }`,
              transform: `scale(${isCompleted ? interpolate(statusFlip, [0, 0.5, 1], [0.92, 1.06, 1]) : 1})`,
              whiteSpace: "nowrap",
            }}
          >
            {isCompleted ? statusAfter : statusBefore}
          </div>
        </div>

        {/* شريط التبويبات المتحرك */}
        <div
          style={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: `repeat(${tabCount}, 1fr)`,
            padding: 6,
            borderRadius: 18,
            backgroundColor: isLight ? "#EFECE3" : "rgba(11, 18, 33, 0.72)",
            border: `1px solid ${borderRow}`,
          }}
        >
          {/* المؤشر النشط المنزلق (في RTL يتحرك من اليمين إلى اليسار) */}
          <div
            style={{
              position: "absolute",
              top: 6,
              bottom: 6,
              right: `calc(${(activeIdxFloat / tabCount) * 100}% + 6px)`,
              width: `calc(${100 / tabCount}% - 12px)`,
              borderRadius: 14,
              backgroundColor: isLight ? "#FFFFFF" : "#1D315B",
              boxShadow: isLight
                ? "0 4px 12px rgba(20, 33, 61, 0.08)"
                : "0 4px 14px rgba(0, 0, 0, 0.35)",
              border: isLight
                ? "1px solid rgba(20, 33, 61, 0.06)"
                : "1px solid rgba(237, 192, 101, 0.3)",
            }}
          />

          {tabs.map((tab, idx) => {
            const isSelected =
              idx === (hasSwitched ? Math.min(tabs.length - 1, nextTabIndex) : initialTabIndex);
            return (
              <div
                key={tab.id}
                style={{
                  position: "relative",
                  zIndex: 1,
                  textAlign: "center",
                  padding: "12px 10px",
                  fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 25,
                  fontWeight: isSelected ? 700 : 600,
                  color: isSelected ? titleColor : mutedColor,
                }}
              >
                {tab.label}
              </div>
            );
          })}
        </div>

        {/* شريط التقدم الحي */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
              fontSize: 22,
              fontWeight: 600,
              color: mutedColor,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <span>جاهزية التقديم</span>
            <span style={{ color: accentGold }}>{Math.round(progressPct)}%</span>
          </div>
          <div
            style={{
              width: "100%",
              height: 10,
              borderRadius: 999,
              backgroundColor: isLight ? "#E6E1D5" : "rgba(255, 255, 255, 0.1)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progressPct}%`,
                height: "100%",
                borderRadius: 999,
                background: isCompleted
                  ? "linear-gradient(90deg, #16A34A 0%, #22C55E 100%)"
                  : "linear-gradient(90deg, #C99732 0%, #EDC065 100%)",
              }}
            />
          </div>
        </div>

        {/* الصفوف المرقمة -> تتلاشى وتنكمش كلياً خلال 6 فريمات قبل ظهور Compact Pills */}
        {!isMorphedPhase && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
              opacity: interpolate(collapseP, [0, 0.8, 1], [1, 0.15, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              maxHeight: interpolate(collapseP, [0, 1], [460, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              overflow: "hidden",
            }}
          >
            {items.map((item, idx) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 14,
                  padding: "18px 20px",
                  borderRadius: 20,
                  backgroundColor: surfaceRow,
                  border: `1px solid ${borderRow}`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: isLight ? "#14213D" : "#EDC065",
                      color: isLight ? "#FAF8F4" : "#101B33",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                      fontSize: 22,
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                      flexShrink: 0,
                    }}
                  >
                    0{idx + 1}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <span
                      style={{
                        fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                        fontSize: 27,
                        fontWeight: 700,
                        color: titleColor,
                      }}
                    >
                      {item.title}
                    </span>
                    {item.subtitle && (
                      <span
                        style={{
                          fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                          fontSize: 22,
                          color: mutedColor,
                        }}
                      >
                        {item.subtitle}
                      </span>
                    )}
                  </div>
                </div>

                {item.badge && (
                  <span
                    style={{
                      padding: "6px 14px",
                      borderRadius: 12,
                      backgroundColor: isLight
                        ? "rgba(201, 151, 50, 0.14)"
                        : "rgba(237, 192, 101, 0.16)",
                      color: accentGold,
                      fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                      fontSize: 21,
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* شرائح مدمجة + بطاقة السعر/الرقم الكبرى (تظهر فقط بعد اكتمال انكماش الصفوف المرقّمة) */}
        {heroMetric && isMorphedPhase && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 18,
              opacity: interpolate(morphProgress, [0, 0.45], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(0, ${interpolate(morphProgress, [0, 1], [16, 0])}px, 0)`,
            }}
          >
            {/* Compact Pills */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {items.map((item) => (
                <span
                  key={`pill-${item.id}`}
                  style={{
                    padding: "8px 18px",
                    borderRadius: 999,
                    backgroundColor: surfaceRow,
                    border: `1px solid ${borderRow}`,
                    fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                    fontSize: 22,
                    fontWeight: 600,
                    color: titleColor,
                  }}
                >
                  {item.title}
                </span>
              ))}
            </div>

            {/* HeroMetricBanner */}
            <div
              style={{
                borderRadius: 24,
                padding: "28px 26px",
                background:
                  "linear-gradient(135deg, #14213D 0%, #1C2F59 60%, #101B33 100%)",
                border: "2px solid #EDC065",
                boxShadow: "0 18px 36px rgba(16, 27, 51, 0.24)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 26,
                  fontWeight: 600,
                  color: "#E2E8F0",
                }}
              >
                {heroMetric.label}
              </span>
              <div
                style={{
                  fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 78,
                  fontWeight: 900,
                  color: "#EDC065",
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1.12,
                  direction: "ltr",
                }}
              >
                {heroMetric.prefix ?? ""}
                {animatedNumber.toLocaleString("en-US")}
                {heroMetric.suffix ?? ""}
              </div>
              {heroMetric.caption && (
                <span
                  style={{
                    fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                    fontSize: 23,
                    fontWeight: 600,
                    color: "#CBD5E1",
                  }}
                >
                  {heroMetric.caption}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </PerspectiveCard3D>
  );
};

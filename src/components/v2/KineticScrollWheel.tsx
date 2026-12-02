import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../../brand";

export interface KineticWheelItem {
  id?: string;
  label: string;
  sublabel?: string;
  /** زمن تفعيل هذا العنصر بالثواني من timestamps.json */
  startSec: number;
}

export interface KineticScrollWheelProps {
  /** العنوان الثابت في العمود الأيمن */
  title: string;
  eyebrow?: string;
  /** قائمة العناصر المتدحرجة عمودياً في العمود الأيسر */
  items: KineticWheelItem[];
  /** إطار بداية المشهد على التايم لاين العام لحساب الزمن */
  sceneStartFrame?: number;
  mode?: "light" | "dark";
  highlightColor?: string;
  itemHeight?: number;
  width?: string | number;
}

/**
 * العجلة العمودية الحركية (KineticScrollWheel — Studio V2.5):
 * - تخطيط RTL من عمودين: عنوان ثابت يميناً، وقائمة عمودية يساراً تتدحرج لتثبيت العنصر النشط بالمنتصف.
 * - شفافية متدرجة للعناصر غير النشطة (0.35 للقريب و0.15 للبعيد) متزامنة مع timestamps.json.
 */
export const KineticScrollWheel: React.FC<KineticScrollWheelProps> = ({
  title,
  eyebrow,
  items,
  sceneStartFrame = 0,
  mode,
  highlightColor,
  itemHeight = 112,
  width = "100%",
}) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedMode = mode ?? (brand.isDark ? "dark" : "light");
  const isLight = resolvedMode === "light";

  const titleColor = isLight ? "#14213D" : "#FAF8F4";
  const mutedColor = isLight ? "#5A6578" : "#CBD5E1";
  const accent = highlightColor ?? (isLight ? "#8F6514" : "#EDC065");

  const globalSec = (sceneStartFrame + frame) / fps;

  const activeIdx = Math.max(
    0,
    items.reduce(
      (acc, item, idx) => (globalSec >= item.startSec ? idx : acc),
      0,
    ),
  );

  const activeItemStartFrame = Math.max(
    0,
    Math.round(items[activeIdx]?.startSec * fps) - sceneStartFrame,
  );
  const snapSpring = spring({
    frame: Math.max(0, frame - activeItemStartFrame),
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.72 },
  });

  const prevIdx = Math.max(0, activeIdx - 1);
  const animatedIdx =
    activeIdx === 0
      ? 0
      : interpolate(snapSpring, [0, 1], [prevIdx, activeIdx]);

  const viewportHeight = itemHeight * 3;
  const centerOffset = itemHeight;
  const translateY = centerOffset - animatedIdx * itemHeight;

  return (
    <div
      style={{
        width,
        direction: "rtl",
        display: "grid",
        gridTemplateColumns: "0.86fr 1.14fr",
        alignItems: "center",
        gap: 28,
      }}
    >
      {/* العمود الأيمن: العنوان الثابت */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 12,
          paddingRight: 4,
          borderLeft: `3px solid ${accent}`,
          paddingLeft: 20,
        }}
      >
        {eyebrow && (
          <span
            style={{
              fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
              fontSize: 24,
              fontWeight: 700,
              color: accent,
            }}
          >
            {eyebrow}
          </span>
        )}
        <div
          style={{
            fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
            fontSize: 48,
            fontWeight: 900,
            lineHeight: 1.22,
            color: titleColor,
          }}
        >
          {title}
        </div>
      </div>

      {/* العمود الأيسر: العجلة العمودية المتدحرجة */}
      <div
        style={{
          position: "relative",
          height: viewportHeight,
          overflow: "hidden",
        }}
      >
        {/* خط التثبيت الوسطي للعنصر النشط */}
        <div
          style={{
            position: "absolute",
            top: centerOffset,
            left: 0,
            right: 0,
            height: itemHeight,
            borderRadius: 20,
            backgroundColor: isLight
              ? "rgba(143, 101, 20, 0.09)"
              : "rgba(237, 192, 101, 0.12)",
            border: `1.5px solid ${
              isLight
                ? "rgba(143, 101, 20, 0.35)"
                : "rgba(237, 192, 101, 0.42)"
            }`,
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            transform: `translate3d(0, ${translateY}px, 0)`,
          }}
        >
          {items.map((item, idx) => {
            const dist = Math.abs(idx - animatedIdx);
            const opacity =
              dist < 0.45
                ? 1
                : dist < 1.35
                  ? interpolate(dist, [0.45, 1.35], [0.9, 0.35], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })
                  : 0.15;
            const scale =
              dist < 0.45
                ? 1.03
                : dist < 1.35
                  ? 0.94
                  : 0.88;
            const isActive = idx === activeIdx;

            return (
              <div
                key={item.id ?? `${item.label}-${idx}`}
                style={{
                  height: itemHeight,
                  padding: "0 22px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  gap: 4,
                  opacity,
                  transform: `scale(${scale})`,
                  transformOrigin: "right center",
                }}
              >
                <div
                  style={{
                    fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                    fontSize: isActive ? 34 : 29,
                    fontWeight: 800,
                    color: isActive ? accent : titleColor,
                    lineHeight: 1.2,
                  }}
                >
                  {item.label}
                </div>
                {item.sublabel && isActive && (
                  <div
                    style={{
                      fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                      fontSize: 22,
                      fontWeight: 600,
                      color: mutedColor,
                    }}
                  >
                    {item.sublabel}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../../brand";
import { PerspectiveCard3D } from "./PerspectiveCard3D";

export interface ObjectionChecklistItem {
  id?: string;
  label: string;
  sublabel?: string;
  /** الإطار الذي تكتمل فيه علامة التحقق لهذا البند */
  checkFrame?: number;
}

export interface ObjectionGuardSVGProps {
  /** وضع الدرع والقفل فوق المستندات أو وضع قائمة التحقق السريعة */
  mode?: "lock-guard" | "checklist";
  surface?: "light" | "dark";
  startFrame?: number;
  /** لوضع lock-guard: إطار انغلاق القفل والدرع فوق المستندين */
  latchFrame?: number;
  leftDocLabel?: string;
  rightDocLabel?: string;
  /** إطار إبراز المستند الأيمن/الأيسر تزامناً مع التعليق قبل انغلاق القفل */
  leftHighlightFrame?: number;
  rightHighlightFrame?: number;
  /** شارة التأكيد الخضراء أسفل الدرع (مثل: معتمد رسمياً ✓ أو بدون رسوم مخفية ✓) */
  badgeText?: string;
  detailText?: string;
  /** لوضع checklist: 3 إلى 4 بنود معالجة اعتراض */
  items?: ObjectionChecklistItem[];
  /** مصفوفة إطارات بديلة لتفعيل بنود checklist تتابعياً إذا لم يُمرر checkFrame داخل كل عنصر */
  checkFrames?: number[];
  approvalBadge?: string;
  width?: string | number;
}

/**
 * معالجة الاعتراضات بالرموز (Objection Handling SVG)
 * - يدعم نمطين: "lock-guard" (درع وقفل يغلقان مستندين + شارة اعتماد خضراء) و"checklist" (قائمة تحقق 3–4 بنود).
 * - مبني بـ SVG نقي داخل PerspectiveCard3D بدون إيموجي وبألوان الهلال المعتمدة.
 */
export const ObjectionGuardSVG: React.FC<ObjectionGuardSVGProps> = ({
  mode = "lock-guard",
  surface,
  startFrame = 0,
  latchFrame = 22,
  leftDocLabel = "القبول الجامعي",
  rightDocLabel = "إجراءات الفيزا",
  leftHighlightFrame,
  rightHighlightFrame,
  badgeText = "معتمد رسمياً ✓",
  detailText = "ملفات موثّقة بإشراف مباشر بدون رسوم مخفية",
  items = [
    { label: "مراجعة الشهادة وكشف العلامات", checkFrame: 12 },
    { label: "إصدار القبول الجامعي الرسمي", checkFrame: 26 },
    { label: "ملف التأشيرة والمتابعة الكاملة", checkFrame: 40 },
  ],
  checkFrames,
  approvalBadge = "ملف مؤمّن ومعتمد ✓",
  width = 860,
}) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedSurface = surface ?? (brand.isDark ? "dark" : "light");
  const isLight = resolvedSurface === "light";

  const textPrimary = isLight ? "#14213D" : "#FAF8F4";
  const textMuted = isLight ? "#5A6578" : "#CBD5E1";
  const emeraldText = isLight ? "#155E3B" : "#6EE7B7";
  const emeraldBg = isLight
    ? "rgba(21, 94, 59, 0.10)"
    : "rgba(16, 185, 129, 0.16)";
  const emeraldBorder = isLight ? "#155E3B" : "#10B981";
  const goldStroke = isLight ? "#8F6514" : "#EDC065";

  if (mode === "checklist") {
    const resolvedCheckFrame = (item: ObjectionChecklistItem, idx: number) =>
      item.checkFrame ?? checkFrames?.[idx] ?? startFrame + 12 + idx * 14;
    const lastCheckFrame =
      items.length > 0
        ? Math.max(...items.map((it, idx) => resolvedCheckFrame(it, idx)))
        : startFrame + 24;
    const footerSpring = spring({
      frame: Math.max(0, frame - (lastCheckFrame + 10)),
      fps,
      config: { damping: 15, stiffness: 160, mass: 0.75 },
    });

    return (
      <PerspectiveCard3D
        mode={resolvedSurface}
        width={width}
        startFrame={startFrame}
        rotateX={3}
        rotateY={-3}
        borderRadius={30}
        padding="34px 36px"
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            direction: "rtl",
          }}
        >
          {items.map((item, idx) => {
            const targetFrame = resolvedCheckFrame(item, idx);
            const checkSpring = spring({
              frame: Math.max(0, frame - targetFrame),
              fps,
              config: { damping: 14, stiffness: 185, mass: 0.7 },
            });
            const isChecked = frame >= targetFrame;
            const dashOffset = interpolate(checkSpring, [0, 1], [34, 0]);

            return (
              <div
                key={item.id ?? `${item.label}-${idx}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "18px 22px",
                  borderRadius: 20,
                  backgroundColor: isChecked
                    ? isLight
                      ? "rgba(21, 94, 59, 0.06)"
                      : "rgba(16, 185, 129, 0.11)"
                    : isLight
                      ? "rgba(20, 33, 61, 0.04)"
                      : "rgba(255, 255, 255, 0.05)",
                  border: `1.5px solid ${
                    isChecked
                      ? isLight
                        ? "rgba(21, 94, 59, 0.28)"
                        : "rgba(16, 185, 129, 0.36)"
                      : isLight
                        ? "rgba(20, 33, 61, 0.09)"
                        : "rgba(255, 255, 255, 0.12)"
                  }`,
                }}
              >
                <svg
                  width="46"
                  height="46"
                  viewBox="0 0 46 46"
                  style={{
                    flexShrink: 0,
                    transform: `scale(${interpolate(checkSpring, [0, 0.6, 1], [0.92, 1.08, 1])})`,
                  }}
                >
                  <circle
                    cx="23"
                    cy="23"
                    r="20"
                    fill={isChecked ? "#155E3B" : "transparent"}
                    stroke={
                      isChecked
                        ? emeraldBorder
                        : isLight
                          ? "rgba(20, 33, 61, 0.28)"
                          : "rgba(255, 255, 255, 0.28)"
                    }
                    strokeWidth="2.5"
                  />
                  <path
                    d="M14 23.5 L20.2 29.5 L32 17"
                    fill="none"
                    stroke="#FAF8F4"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="34"
                    strokeDashoffset={dashOffset}
                  />
                </svg>

                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div
                    style={{
                      fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                      fontSize: 30,
                      fontWeight: 800,
                      color: textPrimary,
                    }}
                  >
                    {item.label}
                  </div>
                  {item.sublabel && (
                    <div
                      style={{
                        fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                        fontSize: 22,
                        fontWeight: 600,
                        color: textMuted,
                      }}
                    >
                      {item.sublabel}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div
            style={{
              marginTop: 6,
              padding: "14px 24px",
              borderRadius: 999,
              alignSelf: "center",
              backgroundColor: emeraldBg,
              border: `1.5px solid ${emeraldBorder}`,
              color: emeraldText,
              fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
              fontSize: 26,
              fontWeight: 800,
              opacity: interpolate(footerSpring, [0, 0.25, 1], [0.25, 0.9, 1]),
              transform: `scale(${interpolate(footerSpring, [0, 1], [0.92, 1])})`,
            }}
          >
            {approvalBadge}
          </div>
        </div>
      </PerspectiveCard3D>
    );
  }

  // ===== وضع الدرع والقفل فوق المستندين ("lock-guard") =====
  const docEnter = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 18, stiffness: 145, mass: 0.8 },
  });

  const latchSpring = spring({
    frame: Math.max(0, frame - latchFrame),
    fps,
    config: { damping: 14, stiffness: 195, mass: 0.72 },
  });

  const badgeSpring = spring({
    frame: Math.max(0, frame - (latchFrame + 8)),
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.75 },
  });

  const leftHlActive =
    leftHighlightFrame !== undefined && frame >= leftHighlightFrame;
  const rightHlActive =
    rightHighlightFrame !== undefined && frame >= rightHighlightFrame;
  const leftHlScale =
    leftHighlightFrame !== undefined && frame >= leftHighlightFrame
      ? interpolate(frame - leftHighlightFrame, [0, 5, 11], [1, 1.045, 1.015], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const rightHlScale =
    rightHighlightFrame !== undefined && frame >= rightHighlightFrame
      ? interpolate(frame - rightHighlightFrame, [0, 5, 11], [1, 1.045, 1.015], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const leftSlideX = interpolate(docEnter, [0, 1], [-14, 0]);
  const rightSlideX = interpolate(docEnter, [0, 1], [14, 0]);
  const lockDropY = interpolate(latchSpring, [0, 1], [-38, 0]);
  const lockScale = interpolate(latchSpring, [0, 0.65, 1], [0.82, 1.07, 1]);
  const shackleDrop = interpolate(latchSpring, [0, 1], [-12, 0]);
  const shieldRingScale = interpolate(latchSpring, [0, 1], [0.75, 1.18]);
  const shieldRingOpacity = interpolate(
    latchSpring,
    [0, 0.35, 1],
    [0, 0.5, 0],
  );

  return (
    <PerspectiveCard3D
      mode={resolvedSurface}
      width={width}
      startFrame={startFrame}
      rotateX={3.5}
      rotateY={-3.5}
      borderRadius={32}
      padding="32px 34px 36px"
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          direction: "rtl",
        }}
      >
        <svg
          width="100%"
          height="286"
          viewBox="0 0 640 286"
          style={{ overflow: "visible" }}
        >
          <defs>
            <linearGradient id="guardNavyGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1D315B" />
              <stop offset="100%" stopColor="#101B33" />
            </linearGradient>
            <linearGradient id="guardGoldGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5D388" />
              <stop offset="55%" stopColor="#EDC065" />
              <stop offset="100%" stopColor="#C99732" />
            </linearGradient>
            <linearGradient id="guardDocLight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F3EFE6" />
            </linearGradient>
          </defs>

          {/* رابط أمان ذهبي يربط المستندين */}
          <line
            x1="215"
            y1="145"
            x2="425"
            y2="145"
            stroke={goldStroke}
            strokeWidth="3"
            strokeDasharray="8 6"
            opacity={interpolate(docEnter, [0, 1], [0.35, 0.75])}
          />

          {/* المستند الأيسر */}
          <g
            transform={`translate(${155 + leftSlideX}, 145) scale(${leftHlScale}) translate(-155, -145)`}
          >
            <rect
              x="54"
              y="44"
              width="202"
              height="202"
              rx="22"
              fill={isLight ? "url(#guardDocLight)" : "#1A2B4F"}
              stroke={
                leftHlActive
                  ? "#C99732"
                  : isLight
                    ? "rgba(20, 33, 61, 0.16)"
                    : "#EDC065"
              }
              strokeWidth={leftHlActive ? "4" : "2.5"}
            />
            <rect
              x="76"
              y="68"
              width="72"
              height="10"
              rx="5"
              fill="#C99732"
            />
            <rect
              x="76"
              y="92"
              width="148"
              height="10"
              rx="5"
              fill={isLight ? "rgba(20, 33, 61, 0.18)" : "rgba(255,255,255,0.22)"}
            />
            <rect
              x="76"
              y="114"
              width="124"
              height="10"
              rx="5"
              fill={isLight ? "rgba(20, 33, 61, 0.12)" : "rgba(255,255,255,0.15)"}
            />
            <text
              x="155"
              y="214"
              textAnchor="middle"
              fill={textPrimary}
              fontSize="21"
              fontWeight="800"
              fontFamily="Alexandria, IBM Plex Sans Arabic, sans-serif"
            >
              {leftDocLabel}
            </text>
          </g>

          {/* المستند الأيمن */}
          <g
            transform={`translate(${485 + rightSlideX}, 145) scale(${rightHlScale}) translate(-485, -145)`}
          >
            <rect
              x="384"
              y="44"
              width="202"
              height="202"
              rx="22"
              fill={isLight ? "url(#guardDocLight)" : "#1A2B4F"}
              stroke={
                rightHlActive
                  ? "#155E3B"
                  : isLight
                    ? "rgba(20, 33, 61, 0.16)"
                    : "#EDC065"
              }
              strokeWidth={rightHlActive ? "4" : "2.5"}
            />
            <rect
              x="406"
              y="68"
              width="72"
              height="10"
              rx="5"
              fill="#155E3B"
            />
            <rect
              x="406"
              y="92"
              width="148"
              height="10"
              rx="5"
              fill={isLight ? "rgba(20, 33, 61, 0.18)" : "rgba(255,255,255,0.22)"}
            />
            <rect
              x="406"
              y="114"
              width="124"
              height="10"
              rx="5"
              fill={isLight ? "rgba(20, 33, 61, 0.12)" : "rgba(255,255,255,0.15)"}
            />
            <text
              x="485"
              y="214"
              textAnchor="middle"
              fill={textPrimary}
              fontSize="21"
              fontWeight="800"
              fontFamily="Alexandria, IBM Plex Sans Arabic, sans-serif"
            >
              {rightDocLabel}
            </text>
          </g>

          {/* موجة تأكيد عند انغلاق القفل */}
          <circle
            cx="320"
            cy="144"
            r="84"
            fill="none"
            stroke="#155E3B"
            strokeWidth="4"
            opacity={shieldRingOpacity}
            transform={`translate(320, 144) scale(${shieldRingScale}) translate(-320, -144)`}
          />

          {/* الدرع المركزي والقفل المعدني المنغلق */}
          <g
            transform={`translate(320, ${144 + lockDropY}) scale(${lockScale}) translate(-320, -144)`}
          >
            {/* جسم الدرع */}
            <path
              d="M320 50 L396 80 V142 C396 192 362 228 320 246 C278 228 244 192 244 142 V80 Z"
              fill="url(#guardNavyGrad)"
              stroke="url(#guardGoldGrad)"
              strokeWidth="4.5"
            />
            {/* قوس القفل */}
            <path
              d="M298 134 V114 C298 100 308 91 320 91 C332 91 342 100 342 114 V134"
              fill="none"
              stroke="url(#guardGoldGrad)"
              strokeWidth="8"
              strokeLinecap="round"
              transform={`translate(0, ${shackleDrop})`}
            />
            {/* جسم القفل المعدني */}
            <rect
              x="286"
              y="130"
              width="68"
              height="56"
              rx="14"
              fill="url(#guardGoldGrad)"
            />
            <circle cx="320" cy="154" r="7" fill="#101B33" />
            <rect x="317" y="158" width="6" height="14" rx="3" fill="#101B33" />
          </g>
        </svg>

        {/* شارة التأكيد الخضراء + شريط تفاصيل قصير */}
        <div
          style={{
            padding: "12px 26px",
            borderRadius: 999,
            backgroundColor: emeraldBg,
            border: `1.5px solid ${emeraldBorder}`,
            color: emeraldText,
            fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
            fontSize: 27,
            fontWeight: 800,
            opacity: interpolate(badgeSpring, [0, 0.25, 1], [0.2, 0.9, 1]),
            transform: `scale(${interpolate(badgeSpring, [0, 1], [0.92, 1])})`,
          }}
        >
          {badgeText}
        </div>

        {detailText && (
          <div
            style={{
              width: "100%",
              padding: "14px 22px",
              borderRadius: 18,
              backgroundColor: isLight
                ? "rgba(20, 33, 61, 0.05)"
                : "rgba(255, 255, 255, 0.06)",
              textAlign: "center",
              fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
              fontSize: 24,
              fontWeight: 600,
              color: textMuted,
            }}
          >
            {detailText}
          </div>
        )}
      </div>
    </PerspectiveCard3D>
  );
};

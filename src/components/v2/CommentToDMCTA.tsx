import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "../BrandLogo";
import { PerspectiveCard3D } from "./PerspectiveCard3D";

export interface CommentToDMCTAProps {
  /** الكلمة المفتاحية التي تُكتب في التعليق (مثل: كازاخستان أو الأقساط) */
  keyword: string;
  /** جملة توجيه صغيرة فوق حقل التعليق */
  commentPrompt?: string;
  /** العنوان الرئيسي فوق بطاقة التفاعل */
  title?: string;
  /** وصف مختصر يوضح ما سيصل على الخاص */
  subtitle?: string;
  /** شارة الإرسال التلقائي للخاص */
  dmBadgeText?: string;
  startFrame?: number;
  typeStartFrame?: number;
  framesPerChar?: number;
  heartTapFrame?: number;
  dmBadgeFrame?: number;
  mode?: "dark" | "light";
  companyName?: string;
  accountHandle?: string;
  width?: number;
}

/**
 * ختام التعليق إلى الخاص (Comment-to-DM CTA)
 * - مخصص لريلز التفاعل والتعليق فوق خلفية داكنة #101B33 (أو فاتحة اختيارياً).
 * - يعرض كتابة الكلمة المفتاحية حرفاً بحرف، نقرة قلب تفاعلية، وظهور شارة DM • LINK ✓،
 *   مع تذييل هوية الهلال (@alhilal.education).
 */
export const CommentToDMCTA: React.FC<CommentToDMCTAProps> = ({
  keyword,
  commentPrompt = "اكتب الكلمة المفتاحية في التعليقات",
  title = "توصلك التفاصيل فوراً",
  subtitle = "علّق الآن ليصلك ملف الجامعات والأقساط على الخاص",
  dmBadgeText = "DM • LINK ✓  تم إرسال الدليل على الخاص",
  startFrame = 0,
  typeStartFrame = 10,
  framesPerChar = 3,
  heartTapFrame,
  dmBadgeFrame,
  mode = "dark",
  companyName = "شركة الهلال التعليمية",
  accountHandle = "@alhilal.education",
  width = 860,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isDark = mode === "dark";
  const charCount = Array.from(keyword).length;
  const typingDuration = Math.max(8, charCount * framesPerChar);
  const resolvedHeartTapFrame =
    heartTapFrame ?? typeStartFrame + typingDuration + 8;
  const resolvedDmBadgeFrame =
    dmBadgeFrame ?? resolvedHeartTapFrame + 12;

  const enter = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 18, stiffness: 145, mass: 0.8 },
  });

  const typedCharsCount =
    frame < typeStartFrame
      ? 0
      : Math.min(
          charCount,
          Math.floor((frame - typeStartFrame) / Math.max(1, framesPerChar)) + 1,
        );
  const visibleKeyword = Array.from(keyword).slice(0, typedCharsCount).join("");
  const showCaret = frame >= typeStartFrame && frame % 18 < 9;

  const heartActive = frame >= resolvedHeartTapFrame;
  const heartSpring = spring({
    frame: Math.max(0, frame - resolvedHeartTapFrame),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.6 },
  });
  const heartPulseScale = heartActive
    ? interpolate(
        frame - resolvedHeartTapFrame,
        [0, 3, 7, 12],
        [1, 0.82, 1.22, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 1;
  const heartRingScale = interpolate(heartSpring, [0, 1], [0.6, 1.75]);
  const heartRingOpacity = interpolate(
    heartSpring,
    [0, 0.35, 1],
    [0, 0.65, 0],
  );

  const dmSpring = spring({
    frame: Math.max(0, frame - resolvedDmBadgeFrame),
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.72 },
  });

  const headingColor = isDark ? "#FAF8F4" : "#14213D";
  const subColor = isDark ? "#CBD5E1" : "#5A6578";
  const goldAccent = isDark ? "#EDC065" : "#8F6514";

  return (
    <div
      style={{
        width,
        direction: "rtl",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 28,
        opacity: interpolate(enter, [0, 0.35, 1], [0, 0.9, 1]),
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [22, 0])}px, 0)`,
      }}
    >
      {/* العنوان والوصف */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
            fontSize: 56,
            fontWeight: 800,
            lineHeight: 1.22,
            color: headingColor,
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
              fontSize: 28,
              fontWeight: 600,
              color: subColor,
              lineHeight: 1.4,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      {/* بطاقة التفاعل الثلاثية العمق */}
      <PerspectiveCard3D
        mode={mode}
        width="100%"
        startFrame={startFrame}
        rotateX={3}
        rotateY={-3}
        borderRadius={32}
        padding="34px 36px"
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 22,
            direction: "rtl",
          }}
        >
          {/* سطر التوجيه العلوي */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span
              style={{
                fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                fontSize: 22,
                fontWeight: 600,
                color: subColor,
              }}
            >
              {commentPrompt}
            </span>
            <span
              dir="ltr"
              style={{
                fontFamily: `"Alexandria", sans-serif`,
                fontSize: 20,
                fontWeight: 700,
                color: goldAccent,
                letterSpacing: "0.04em",
              }}
            >
              AUTO DM
            </span>
          </div>

          {/* حقل كتابة التعليق + زر القلب */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 18,
              padding: "20px 26px",
              borderRadius: 24,
              backgroundColor: isDark
                ? "rgba(11, 18, 33, 0.72)"
                : "rgba(20, 33, 61, 0.05)",
              border: `2px solid ${
                isDark
                  ? "rgba(237, 192, 101, 0.38)"
                  : "rgba(143, 101, 20, 0.35)"
              }`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                minHeight: 54,
                fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                fontSize: 38,
                fontWeight: 800,
                color: headingColor,
              }}
            >
              <span>{visibleKeyword}</span>
              <span
                style={{
                  display: "inline-block",
                  width: 4,
                  height: 40,
                  borderRadius: 2,
                  backgroundColor: goldAccent,
                  opacity: showCaret ? 1 : 0,
                }}
              />
            </div>

            {/* أيقونة القلب التفاعلية مع موجة نقر */}
            <div
              style={{
                position: "relative",
                width: 64,
                height: 64,
                borderRadius: 999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: heartActive
                  ? "rgba(225, 29, 72, 0.16)"
                  : isDark
                    ? "rgba(255, 255, 255, 0.06)"
                    : "rgba(20, 33, 61, 0.06)",
                border: `1.5px solid ${
                  heartActive
                    ? "rgba(225, 29, 72, 0.5)"
                    : isDark
                      ? "rgba(255, 255, 255, 0.14)"
                      : "rgba(20, 33, 61, 0.14)"
                }`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 999,
                  border: "2.5px solid #FB7185",
                  opacity: heartRingOpacity,
                  transform: `scale(${heartRingScale})`,
                }}
              />
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                style={{ transform: `scale(${heartPulseScale})` }}
              >
                <path
                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  fill={heartActive ? "#E11D48" : "none"}
                  stroke={heartActive ? "#FB7185" : subColor}
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>

          {/* شارة DM • LINK ✓ */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              padding: "16px 26px",
              borderRadius: 20,
              backgroundColor:
                frame >= resolvedDmBadgeFrame
                  ? isDark
                    ? "rgba(16, 185, 129, 0.18)"
                    : "rgba(21, 94, 59, 0.11)"
                  : isDark
                    ? "rgba(255, 255, 255, 0.04)"
                    : "rgba(20, 33, 61, 0.04)",
              border: `1.5px solid ${
                frame >= resolvedDmBadgeFrame
                  ? isDark
                    ? "#10B981"
                    : "#155E3B"
                  : isDark
                    ? "rgba(255, 255, 255, 0.12)"
                    : "rgba(20, 33, 61, 0.12)"
              }`,
              opacity: interpolate(dmSpring, [0, 0.3, 1], [0.45, 0.92, 1]),
              transform: `translate3d(0, ${interpolate(dmSpring, [0, 1], [8, 0])}px, 0) scale(${interpolate(dmSpring, [0, 1], [0.96, 1])})`,
            }}
          >
            {/* أيقونة إرسال نظيفة */}
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M22 2L11 13"
                stroke={
                  frame >= resolvedDmBadgeFrame
                    ? isDark
                      ? "#6EE7B7"
                      : "#155E3B"
                    : subColor
                }
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M22 2L15 22L11 13L2 9L22 2Z"
                stroke={
                  frame >= resolvedDmBadgeFrame
                    ? isDark
                      ? "#6EE7B7"
                      : "#155E3B"
                    : subColor
                }
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span
              style={{
                fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                fontSize: 26,
                fontWeight: 800,
                color:
                  frame >= resolvedDmBadgeFrame
                    ? isDark
                      ? "#6EE7B7"
                      : "#155E3B"
                    : subColor,
              }}
            >
              {dmBadgeText}
            </span>
          </div>
        </div>
      </PerspectiveCard3D>

      {/* تذييل هوية شركة الهلال (لوغو شفاف نظيف بدون كبسولة) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          paddingTop: 6,
        }}
      >
        <BrandLogo variant="emblem" light={isDark} size={62} />
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span
            style={{
              fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
              fontSize: 25,
              fontWeight: 800,
              color: headingColor,
            }}
          >
            {companyName}
          </span>
          <span
            dir="ltr"
            style={{
              fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
              fontSize: 20,
              fontWeight: 600,
              color: goldAccent,
              textAlign: "right",
            }}
          >
            {accountHandle}
          </span>
        </div>
      </div>
    </div>
  );
};

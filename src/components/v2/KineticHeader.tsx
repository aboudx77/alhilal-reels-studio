import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../../brand";

export interface KineticHeaderLine {
  text: string;
  /** الكلمة أو العبارة المراد إحاطتها بكبسولة HighlightPill ناعمة */
  highlight?: string;
  /** لون كبسولة التمييز (اختياري) */
  highlightColor?: string;
}

export interface KineticHeaderProps {
  /** سطر تمهيدي صغير بلون هادئ */
  eyebrow?: string;
  /** أسطر العنوان الرئيسي (يُفضّل التزام كل سطر بـ 3 إلى 5 كلمات) */
  lines: KineticHeaderLine[];
  /** الإطار الذي تبدأ فيه كبسولة التمييز بالانفتاح من اليمين لليسار */
  highlightFrame?: number;
  /** إطار بدء دخول العنوان */
  startFrame?: number;
  /** وضع الإضاءة (فاتح/داكن) */
  mode?: "light" | "dark";
  align?: "center" | "start";
  fontSize?: number;
}

/**
 * الهرمية التايبوغرافية الثلاثية (Eyebrow + Display Lines + Animated HighlightPill)
 * - تراعي التباين WCAG AA (#14213D على الفاتح، #FAF8F4 على الداكن، والذهبي #8F6514 على الفاتح).
 * - كبسولة التمييز تنفتح من اليمين إلى اليسار متزامنة مع highlightFrame.
 */
export const KineticHeader: React.FC<KineticHeaderProps> = ({
  eyebrow,
  lines,
  highlightFrame = 14,
  startFrame = 0,
  mode,
  align = "center",
  fontSize = 62,
}) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedMode = mode ?? (brand.isDark ? "dark" : "light");
  const isLight = resolvedMode === "light";

  const textColor = isLight ? "#14213D" : "#FAF8F4";
  const eyebrowColor = isLight ? "#5A6578" : "#CBD5E1";
  const defaultPillBg = isLight
    ? "rgba(201, 151, 50, 0.22)"
    : "rgba(237, 192, 101, 0.22)";
  const defaultPillBorder = isLight ? "#8F6514" : "#EDC065";
  const defaultHighlightText = isLight ? "#8F6514" : "#EDC065";

  const eyebrowSpring = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 18, stiffness: 160, mass: 0.7 },
  });

  const pillSpring = spring({
    frame: Math.max(0, frame - highlightFrame),
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.75 },
  });

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : "flex-start",
        textAlign: align === "center" ? "center" : "right",
        direction: "rtl",
        gap: 12,
      }}
    >
      {eyebrow && (
        <div
          style={{
            fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
            fontSize: 28,
            fontWeight: 600,
            color: eyebrowColor,
            letterSpacing: "0.01em",
            opacity: interpolate(eyebrowSpring, [0, 1], [0, 1]),
            transform: `translate3d(0, ${interpolate(eyebrowSpring, [0, 1], [10, 0])}px, 0)`,
          }}
        >
          {eyebrow}
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: align === "center" ? "center" : "flex-start",
          gap: 8,
          width: "100%",
        }}
      >
        {lines.map((line, idx) => {
          const lineSpring = spring({
            frame: Math.max(0, frame - (startFrame + idx * 4)),
            fps,
            config: { damping: 17, stiffness: 145, mass: 0.8 },
          });

          const y = interpolate(lineSpring, [0, 1], [34, 0]);
          const opacity = interpolate(lineSpring, [0, 0.25, 1], [0, 1, 1]);

          const renderText = () => {
            if (!line.highlight || !line.text.includes(line.highlight)) {
              return line.text;
            }
            const parts = line.text.split(line.highlight);
            const pillColor = line.highlightColor ?? defaultHighlightText;
            const clipLeftPct = (1 - Math.min(1, pillSpring)) * 100;

            return (
              <>
                {parts[0]}
                <span
                  style={{
                    position: "relative",
                    display: "inline-block",
                    padding: "2px 18px 6px",
                    margin: "0 4px",
                    color: pillColor,
                    verticalAlign: "baseline",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 16,
                      backgroundColor: line.highlightColor
                        ? `${line.highlightColor}22`
                        : defaultPillBg,
                      border: `1.5px solid ${line.highlightColor ?? defaultPillBorder}`,
                      clipPath: `inset(0 0 0 ${clipLeftPct}%)`,
                      zIndex: 0,
                    }}
                  />
                  <span style={{ position: "relative", zIndex: 1 }}>
                    {line.highlight}
                  </span>
                </span>
                {parts.slice(1).join(line.highlight)}
              </>
            );
          };

          return (
            <div
              key={`${line.text}-${idx}`}
              style={{
                overflow: "hidden",
                paddingTop: 6,
                paddingBottom: 14,
                marginBottom: -10,
              }}
            >
              <div
                style={{
                  fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                  fontSize,
                  fontWeight: 800,
                  lineHeight: 1.24,
                  color: textColor,
                  transform: `translate3d(0, ${y}px, 0)`,
                  opacity,
                }}
              >
                {renderText()}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

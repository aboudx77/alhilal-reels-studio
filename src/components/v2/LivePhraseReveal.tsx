import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../../brand";
import { clamp01 } from "../../lib/motion";

export interface LivePhraseCue {
  startSec: number;
  endSec: number;
  text: string;
  highlight?: string;
}

export interface LivePhraseRevealProps {
  /** العبارات المتزامنة مع timestamps.json (فاصل أقصى <= 1.2s للحركة) */
  cues: LivePhraseCue[];
  sceneStartFrame?: number;
  mode?: "light" | "dark";
  /** مؤشر كتابة | أو سحب خط سفلي Underline Sweep */
  variant?: "caret" | "underline";
  fontSize?: number;
  width?: string | number;
}

/**
 * كاشف العبارات الحي المتزامن بالصوت (LivePhraseReveal — Studio V2.5):
 * - يربط الكلمات والشروح القصيرة مباشرةً بتوقيتات timestamps.json مع مؤشر كتابة أو Underline Sweep
 *   لضمان عدم مرور أكثر من 1.2s من الكلام دون حركة بصرية واضحة.
 */
export const LivePhraseReveal: React.FC<LivePhraseRevealProps> = ({
  cues,
  sceneStartFrame = 0,
  mode,
  variant = "underline",
  fontSize = 30,
  width = "100%",
}) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedMode = mode ?? (brand.isDark ? "dark" : "light");
  const isLight = resolvedMode === "light";

  const globalSec = (sceneStartFrame + frame) / fps;
  const activeIdx = Math.max(
    0,
    cues.reduce(
      (acc, cue, idx) => (globalSec >= cue.startSec ? idx : acc),
      0,
    ),
  );

  const current = cues[activeIdx] ?? { startSec: 0, endSec: 1, text: "" };
  const localCueFrame = Math.max(
    0,
    Math.round((globalSec - current.startSec) * fps),
  );

  const enterSpring = spring({
    frame: localCueFrame,
    fps,
    config: { damping: 18, stiffness: 175, mass: 0.68 },
  });

  const sweepProgress = clamp01(
    (globalSec - current.startSec) /
      Math.max(0.35, current.endSec - current.startSec),
  );

  const textColor = isLight ? "#14213D" : "#FAF8F4";
  const accentColor = isLight ? "#8F6514" : "#EDC065";
  const bg = isLight
    ? "rgba(20, 33, 61, 0.05)"
    : "rgba(255, 255, 255, 0.06)";
  const borderColor = isLight
    ? "rgba(143, 101, 20, 0.25)"
    : "rgba(237, 192, 101, 0.30)";

  const showCaret = variant === "caret" && frame % 16 < 8;

  const renderPhrase = () => {
    if (!current.highlight || !current.text.includes(current.highlight)) {
      return current.text;
    }
    const parts = current.text.split(current.highlight);
    return (
      <>
        {parts[0]}
        <span style={{ color: accentColor, fontWeight: 800 }}>
          {current.highlight}
        </span>
        {parts.slice(1).join(current.highlight)}
      </>
    );
  };

  return (
    <div
      style={{
        width,
        direction: "rtl",
        padding: "16px 24px 14px",
        borderRadius: 20,
        backgroundColor: bg,
        border: `1px solid ${borderColor}`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
          fontSize,
          fontWeight: 700,
          textAlign: "center",
          color: textColor,
          lineHeight: 1.35,
          opacity: interpolate(enterSpring, [0, 1], [0.35, 1]),
          transform: `translate3d(0, ${interpolate(enterSpring, [0, 1], [10, 0])}px, 0)`,
        }}
      >
        <span>{renderPhrase()}</span>
        {variant === "caret" && (
          <span
            style={{
              display: "inline-block",
              width: 3,
              height: Math.round(fontSize * 1.05),
              borderRadius: 2,
              backgroundColor: accentColor,
              opacity: showCaret ? 1 : 0,
            }}
          />
        )}
      </div>

      {variant === "underline" && (
        <div
          style={{
            width: "100%",
            height: 4,
            borderRadius: 999,
            backgroundColor: isLight
              ? "rgba(20, 33, 61, 0.09)"
              : "rgba(255, 255, 255, 0.10)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.round(sweepProgress * 100)}%`,
              height: "100%",
              borderRadius: 999,
              backgroundColor: accentColor,
            }}
          />
        </div>
      )}
    </div>
  );
};

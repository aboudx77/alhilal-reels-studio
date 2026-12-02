import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const ARABIC_FONT = '"IBM Plex Sans Arabic", "Alexandria", sans-serif';

export interface WordPopCue {
  startSec: number;
  endSec: number;
  text: string;
}

export interface WordPopCaptionsProps {
  cues: readonly WordPopCue[];
  mode?: "dark" | "light";
  bottom?: number;
  fontSize?: number;
}

/**
 * كابشن ريلز متزامن كلمة بكلمة (Word-by-word pop) بدون أي صناديق أو خلفيات:
 * - يظهر كل مقطع مقسّماً إلى كلمات تنبض تباعاً مع الصوت.
 * - الكلمة النشطة حالياً تتوهج باللون الذهبي وتكبر بنعومة.
 */
export const WordPopCaptions: React.FC<WordPopCaptionsProps> = ({
  cues,
  mode = "dark",
  bottom = 140,
  fontSize = 44,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const activeCue = cues.find((c) => sec >= c.startSec && sec <= c.endSec);
  if (!activeCue) return null;

  const words = activeCue.text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const durationSec = Math.max(0.2, activeCue.endSec - activeCue.startSec);
  const wordStepSec = durationSec / words.length;
  const elapsedSec = sec - activeCue.startSec;
  const activeIdx = Math.min(
    words.length - 1,
    Math.max(0, Math.floor(elapsedSec / wordStepSec)),
  );

  // تقسيم المقطع الطويل إلى نافذة من 5 كلمات كحد أقصى لتبقى القراءة سريعة ونظيفة
  const chunkSize = 5;
  const chunkIdx = Math.floor(activeIdx / chunkSize);
  const chunkStart = chunkIdx * chunkSize;
  const visibleWords = words.slice(chunkStart, chunkStart + chunkSize);

  const isDark = mode === "dark";
  const baseColor = isDark ? "#FAF8F4" : "#14213D";
  const activeColor = isDark ? "#EDC065" : "#C48A1A";
  const shadow = isDark
    ? "0 4px 18px rgba(6, 10, 20, 0.85), 0 1px 4px rgba(0, 0, 0, 0.9)"
    : "0 2px 14px rgba(255, 255, 255, 0.95), 0 1px 3px rgba(20, 33, 61, 0.25)";

  return (
    <div
      dir="rtl"
      style={{
        position: "absolute",
        bottom,
        left: "6%",
        width: "88%",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "12px 16px",
        pointerEvents: "none",
        zIndex: 40,
        fontFamily: ARABIC_FONT,
      }}
    >
      {visibleWords.map((word, i) => {
        const globalIdx = chunkStart + i;
        const wordStartFrame = Math.round(
          (activeCue.startSec + globalIdx * wordStepSec) * fps,
        );
        const relFrame = frame - wordStartFrame;
        if (relFrame < -2) return null;

        const pop = spring({
          frame: Math.max(0, relFrame),
          fps,
          config: { damping: 14, stiffness: 260, mass: 0.55 },
        });
        const isCurrent = globalIdx === activeIdx;
        const scale =
          interpolate(pop, [0, 1], [0.72, 1]) * (isCurrent ? 1.09 : 1);
        const y = interpolate(pop, [0, 1], [14, 0]);
        const opacity = interpolate(pop, [0, 0.4, 1], [0, 0.9, 1], {
          extrapolateRight: "clamp",
        });

        return (
          <span
            key={`${chunkIdx}-${globalIdx}-${word}`}
            style={{
              display: "inline-block",
              fontSize,
              fontWeight: isCurrent ? 800 : 700,
              lineHeight: 1.25,
              color: isCurrent ? activeColor : baseColor,
              textShadow: shadow,
              transform: `translateY(${y}px) scale(${scale})`,
              opacity,
              transition: "color 80ms linear",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

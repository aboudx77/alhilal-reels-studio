import React from "react";
import { useCurrentFrame } from "remotion";
import { ReelStage } from "../components/ReelStage";
import { THEME_PRESETS } from "../brand";
import {
  BRAND_EASES,
  anticipationValue,
  motionProgress,
  staggerFrameOffset,
} from "../lib/motion";

export const STUDIO_TEMPLATE_FRAMES = 150; // 5 seconds @ 30fps

const TEMPLATE_ITEMS = [
  "فيزياء موحدة: Expo Out + Cubic In",
  "معالجة لونية وملمس سينمائي",
  "فرشة موسيقية CC0 مع Auto-Ducking",
];

/**
 * قالب مرجعي نظيف (StudioTemplate) للتحقق الفوري من تكامل:
 * ReelStage + CinematicOverlay + SmartMusicBed + BrandLogo + SAFE_MARGINS + motion.ts
 * يُنسخ هذا النمط عند بدء video_02 وما بعده دون المساس بـ video_01.
 */
export const StudioTemplate: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = THEME_PRESETS["academic-navy"];

  const headerP = motionProgress(frame, 4, 18, BRAND_EASES.expoOut);
  const titleP = motionProgress(frame, 12, 22, BRAND_EASES.expoOut);
  const titleAnticipation = anticipationValue(frame, 12, 3, -0.04);
  const lineP = motionProgress(frame, 20, 18, BRAND_EASES.power4InOut);
  const blurActive = frame >= 0 && frame < 14;

  return (
    <ReelStage
      themePreset="academic-navy"
      motionBlurActive={blurActive}
      music={{
        src: "music/advisory_1.mp3",
        baseDb: -26,
        duckDb: -4,
        speechRangesSec: [[0.5, 4.2]],
        silenceCuts: [{ atSec: 2.4, durationSec: 0.28 }],
      }}
      overlay={{
        radialGlowColor: theme.primary,
        radialGlowOpacity: 0.1,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            overflow: "hidden",
            paddingBottom: 8,
            marginBottom: 22,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              padding: "10px 26px",
              borderRadius: 999,
              background: theme.primarySoft,
              border: `1px solid ${theme.primary}`,
              fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
              fontSize: 26,
              fontWeight: 600,
              color: theme.text,
              transform: `translate3d(0, ${(1 - headerP) * 110}%, 0)`,
            }}
          >
            استوديو الهلال — قالب الأساس السينمائي
          </div>
        </div>

        <div
          style={{
            overflow: "hidden",
            paddingBottom: 24,
            marginBottom: 14,
          }}
        >
          <h1
            style={{
              margin: 0,
              fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
              fontSize: 82,
              fontWeight: 700,
              lineHeight: 1.24,
              color: theme.text,
              transform: `translate3d(0, ${(1 - titleP) * 110}%, 0) scale(${1 + titleAnticipation})`,
            }}
          >
            منظومة موشن{" "}
            <span style={{ color: theme.goldTextOnLight ?? theme.primary }}>جاهزة للإنتاج</span>
          </h1>
        </div>

        <div
          style={{
            width: `${lineP * 320}px`,
            height: 5,
            borderRadius: 4,
            background: theme.primary,
            marginBottom: 42,
          }}
        />

        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {TEMPLATE_ITEMS.map((item, idx) => {
            const start = 28 + staggerFrameOffset(idx, 55, 30);
            const p = motionProgress(frame, start, 18, BRAND_EASES.expoOut);
            return (
              <div
                key={item}
                style={{
                  background: theme.card,
                  border: `1px solid ${theme.cardBorder}`,
                  borderRadius: 22,
                  padding: "24px 32px",
                  boxShadow: "0 12px 30px rgba(20, 33, 61, 0.06)",
                  fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 32,
                  fontWeight: 600,
                  color: theme.text,
                  opacity: p,
                  transform: `translate3d(0, ${(1 - p) * 28}px, 0)`,
                }}
              >
                {item}
              </div>
            );
          })}
        </div>
      </div>
    </ReelStage>
  );
};

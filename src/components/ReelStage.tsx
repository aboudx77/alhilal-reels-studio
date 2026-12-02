import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BrandProvider,
  SAFE_MARGINS,
  THEME_PRESETS,
  ThemePreset,
  mergeBrand,
} from "../brand";
import { FontGate } from "./FontLoader";
import { BrandLogo } from "./BrandLogo";
import { CinematicOverlay, CinematicOverlayProps } from "./CinematicOverlay";
import { SmartMusicBed, SilenceCut } from "./SmartMusicBed";
import { EditorialMedia, EditorialMediaProps } from "./EditorialMedia";
import { SelectiveMotionBlur } from "../lib/motion";

export type ReelChromeMode = "clean" | "minimal-top" | "legacy-corners";
export type ReelSurfaceMode = "light" | "dark" | "alert";

export interface ReelStageMediaConfig extends Omit<EditorialMediaProps, "children"> {
  /** وضع الميديا: خلفية كاملة للمشهد أو بطاقة مؤطّرة داخل المحتوى */
  placement?: "backdrop" | "card";
}

export interface ReelStageProps {
  /** الثيم التحريري المعتمد (الافتراضي academic-navy) */
  themePreset?: ThemePreset;
  /** سطح المشهد V2: light (#FAF8F4 + شبكة)، dark (#101B33 + شبكة ذهبية)، alert (#0B1221 + توهج تحذيري) */
  surface?: ReelSurfaceMode;
  /** دوائر مدارية رفيعة في الخلفية الداكنة (opacity 0.06) */
  concentricRings?: boolean;
  /** لون خلفية مخصص للمشهد (للتوافق مع Video01) */
  sceneBg?: string;
  /** لون نص مخصص */
  textColor?: string;
  /** نمط عناصر الواجهة المحيطة: clean (الافتراضي الجديد) | minimal-top | legacy-corners */
  chromeMode?: ReelChromeMode;
  /** عرض الشعار الشفاف والتذييل داخل هوامش الأمان (عند false يخفي الكل بغض النظر عن chromeMode) */
  showChrome?: boolean;
  /** وضع الشعار الداكن/الفاتح (افتراضياً يتكيّف مع الثيم والسطح) */
  lightChrome?: boolean;
  /** ميديا فوتوغرافية أو لقطة شاشة موحدة لونياً عبر EditorialMedia */
  media?: ReelStageMediaConfig;
  /** إعدادات طبقة المعالجة السينمائية */
  overlay?: Partial<CinematicOverlayProps> | false;
  /** إعدادات الفرشة الموسيقية التفاعلية (SmartMusicBed) */
  music?: {
    src: string;
    baseDb?: number;
    duckDb?: number;
    speechRangesSec?: [number, number][];
    alwaysDuckUnderVo?: boolean;
    silenceCuts?: SilenceCut[];
  };
  /** تفعيل ضبابية الحركة الانتقائية أثناء Wipes / Camera Pan فقط */
  motionBlurActive?: boolean;
  shutterAngle?: number;
  /** تطبيق padding هوامش الأمان تلقائياً على طبقة المحتوى */
  applySafePadding?: boolean;
  children: React.ReactNode;
}

const SURFACE_PALETTES: Record<
  ReelSurfaceMode,
  {
    bg: string;
    text: string;
    isDark: boolean;
    gridColor: string;
  }
> = {
  light: {
    bg: "#FAF8F4",
    text: "#14213D",
    isDark: false,
    gridColor: "rgba(20, 33, 61, 0.045)",
  },
  dark: {
    bg: "#101B33",
    text: "#FAF8F4",
    isDark: true,
    gridColor: "rgba(212, 175, 55, 0.055)",
  },
  alert: {
    bg: "#0B1221",
    text: "#FAF8F4",
    isDark: true,
    gridColor: "rgba(247, 244, 239, 0.03)",
  },
};

const SurfaceTextureLayer: React.FC<{
  surface: ReelSurfaceMode;
  concentricRings?: boolean;
}> = ({ surface, concentricRings }) => {
  const palette = SURFACE_PALETTES[surface];

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* شبكة مربعات هندسية 1px بمقياس 44px × 44px */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(to right, ${palette.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${palette.gridColor} 1px, transparent 1px)`,
          backgroundSize: "44px 44px",
        }}
      />

      {/* بقع التوهّج الوظيفية الناعمة */}
      {surface === "light" && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 88% 12%, rgba(212, 175, 55, 0.11) 0%, rgba(212, 175, 55, 0) 48%), radial-gradient(circle at 12% 88%, rgba(20, 33, 61, 0.06) 0%, rgba(20, 33, 61, 0) 50%)",
            }}
          />
        </>
      )}

      {surface === "dark" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 82% 16%, rgba(212, 175, 55, 0.12) 0%, rgba(212, 175, 55, 0) 52%), radial-gradient(circle at 18% 82%, rgba(201, 151, 50, 0.08) 0%, rgba(201, 151, 50, 0) 54%)",
          }}
        />
      )}

      {surface === "alert" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 42%, rgba(196, 69, 54, 0.14) 0%, rgba(196, 69, 54, 0) 62%), radial-gradient(circle at 82% 16%, rgba(217, 119, 6, 0.08) 0%, rgba(217, 119, 6, 0) 48%)",
          }}
        />
      )}

      {/* دوائر مدارية رفيعة اختيارية للوضع الداكن */}
      {concentricRings && (
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.06,
          }}
        >
          <circle cx="540" cy="960" r="240" fill="none" stroke="#EDC065" strokeWidth="1.5" />
          <circle cx="540" cy="960" r="410" fill="none" stroke="#EDC065" strokeWidth="1.2" strokeDasharray="8 10" />
          <circle cx="540" cy="960" r="590" fill="none" stroke="#FAF8F4" strokeWidth="1" />
          <circle cx="540" cy="960" r="780" fill="none" stroke="#EDC065" strokeWidth="1" strokeDasharray="4 12" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

/**
 * قالب الأساس السينمائي الموحد (Studio Engine V2):
 * - افتراضياً: chromeMode="clean" (صفر نصوص مكررة في الزوايا الأربع وصفر خطوط جانبية).
 * - متوافق كلياً مع Video01.tsx عبر chromeMode="legacy-corners" و sceneBg.
 * - يدعم أسطح light / dark / alert مع شبكة هندسية 44×44 وتوهّج ناعم ودوائر مدارية.
 */
export const ReelStage: React.FC<ReelStageProps> = ({
  themePreset = "academic-navy",
  surface,
  concentricRings = false,
  sceneBg,
  textColor,
  chromeMode = "clean",
  showChrome = true,
  lightChrome,
  media,
  overlay,
  music,
  motionBlurActive = false,
  shutterAngle = 140,
  applySafePadding = true,
  children,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const preset = THEME_PRESETS[themePreset] ?? THEME_PRESETS["academic-navy"];

  const effectiveSurface: ReelSurfaceMode | undefined =
    surface ?? (sceneBg === undefined ? (preset.isDark ? "dark" : "light") : undefined);

  const surfacePalette = effectiveSurface ? SURFACE_PALETTES[effectiveSurface] : undefined;

  const baseBrand = mergeBrand(
    {
      ...preset,
      themePreset,
      ...(surfacePalette
        ? {
            bg: surfacePalette.bg,
            text: surfacePalette.text,
            isDark: surfacePalette.isDark,
          }
        : {}),
    },
    undefined,
    textColor,
    (surfacePalette?.isDark ?? preset.isDark) ? "neon" : "light"
  );

  const isLightChrome = lightChrome ?? baseBrand.isDark;
  const chromeTextColor = isLightChrome
    ? "rgba(247, 244, 239, 0.86)"
    : "rgba(20, 33, 61, 0.76)";
  const chromeAccent = isLightChrome ? "#EDC065" : baseBrand.primary;
  const resolvedBg = sceneBg ?? surfacePalette?.bg ?? baseBrand.bg;

  const progressWidth = durationInFrames > 0 ? (frame / durationInFrames) * 100 : 0;

  return (
    <BrandProvider value={baseBrand}>
      <FontGate font={{ family: baseBrand.font }}>
        <AbsoluteFill
          style={{
            backgroundColor: resolvedBg,
            direction: "rtl",
            color: baseBrand.text,
            fontFamily: `"${baseBrand.font}", "${baseBrand.fontBody}", sans-serif`,
            overflow: "hidden",
          }}
        >
          {/* 0. سطح V2 ذو الشبكة الهندسية والتوهّج والدوائر المدارية */}
          {effectiveSurface && (
            <SurfaceTextureLayer
              surface={effectiveSurface}
              concentricRings={concentricRings}
            />
          )}

          {/* 1. خلفية ميديا حقيقية معالجة لونياً عند تمرير backdrop */}
          {media && media.placement !== "card" && (
            <AbsoluteFill style={{ pointerEvents: "none" }}>
              <EditorialMedia
                {...media}
                width="100%"
                height="100%"
                borderRadius={0}
              />
            </AbsoluteFill>
          )}

          {/* 2. طبقة المحتوى المحكومة بـ SAFE_MARGINS وضبابية الحركة الانتقائية */}
          <SelectiveMotionBlur active={motionBlurActive} shutterAngle={shutterAngle}>
            <AbsoluteFill
              style={{
                paddingTop: applySafePadding ? SAFE_MARGINS.contentTop : 0,
                paddingBottom: applySafePadding ? SAFE_MARGINS.contentBottom : 0,
                paddingLeft: applySafePadding ? SAFE_MARGINS.horizontal : 0,
                paddingRight: applySafePadding ? SAFE_MARGINS.horizontal : 0,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {media && media.placement === "card" && (
                <div style={{ width: "100%", marginBottom: 28 }}>
                  <EditorialMedia {...media} />
                </div>
              )}
              {children}
            </AbsoluteFill>
          </SelectiveMotionBlur>

          {/* 3. عناصر الكروم المحيطة حسب chromeMode */}
          {showChrome && chromeMode === "minimal-top" && (
            <AbsoluteFill style={{ pointerEvents: "none", zIndex: 45 }}>
              <div
                style={{
                  position: "absolute",
                  top: SAFE_MARGINS.top + 8,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <BrandLogo size={52} variant="emblem" light={isLightChrome} />
              </div>
            </AbsoluteFill>
          )}

          {showChrome && chromeMode === "legacy-corners" && (
            <AbsoluteFill style={{ pointerEvents: "none", zIndex: 45 }}>
              <div
                style={{
                  position: "absolute",
                  top: SAFE_MARGINS.top + 10,
                  right: SAFE_MARGINS.horizontal,
                }}
              >
                <BrandLogo size={64} variant="emblem" light={isLightChrome} />
              </div>

              <div
                style={{
                  position: "absolute",
                  top: SAFE_MARGINS.top + 24,
                  left: SAFE_MARGINS.horizontal,
                  fontFamily: `"${baseBrand.font}", sans-serif`,
                  fontSize: 24,
                  letterSpacing: 2.5,
                  fontWeight: 600,
                  color: chromeTextColor,
                  direction: "ltr",
                }}
              >
                {baseBrand.handle.toUpperCase()}
                <div
                  style={{
                    width: 48,
                    height: 3,
                    background: chromeAccent,
                    marginTop: 6,
                    borderRadius: 2,
                  }}
                />
              </div>

              <div
                style={{
                  position: "absolute",
                  bottom: SAFE_MARGINS.bottom - 24,
                  left: SAFE_MARGINS.horizontal,
                  right: SAFE_MARGINS.horizontal,
                  paddingTop: 14,
                  borderTop: `1px solid ${isLightChrome ? "rgba(247, 244, 239, 0.16)" : "rgba(20, 33, 61, 0.14)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontFamily: `"${baseBrand.fontBody}", sans-serif`,
                  fontSize: 24,
                  fontWeight: 600,
                  color: chromeTextColor,
                }}
              >
                <span>{baseBrand.wordmark}</span>
                <span
                  style={{
                    fontSize: 20,
                    letterSpacing: 1.4,
                    opacity: 0.78,
                    direction: "ltr",
                  }}
                >
                  AL-HILAL EDUCATION
                </span>
              </div>

              <div
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  height: 8,
                  width: `${progressWidth}%`,
                  background: chromeAccent,
                }}
              />
            </AbsoluteFill>
          )}

          {/* 4. طبقة المعالجة السينمائية (Film Grain + Paper Texture + Vignette) */}
          {overlay !== false && (
            <CinematicOverlay
              mode={baseBrand.isDark ? "dark" : "light"}
              {...(overlay || {})}
            />
          )}

          {/* 5. الفرشة الموسيقية التفاعلية (SmartMusicBed) */}
          {music && (
            <SmartMusicBed
              src={music.src}
              baseDb={music.baseDb}
              duckDb={music.duckDb}
              speechRangesSec={music.speechRangesSec}
              alwaysDuckUnderVo={music.alwaysDuckUnderVo}
              silenceCuts={music.silenceCuts}
              fps={fps}
              totalFrames={durationInFrames}
            />
          )}
        </AbsoluteFill>
      </FontGate>
    </BrandProvider>
  );
};

import React from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import {
  Home,
  Plane,
  TrendingDown,
} from "lucide-react";
import { asset } from "../assets";
import { BrandLogo } from "../components/BrandLogo";
import { FontGate } from "../components/FontLoader";
import { ReelStage } from "../components/ReelStage";
import { SmartMusicBed } from "../components/SmartMusicBed";
import {
  BlurSnapTransition,
  KineticHeader,
  WordPopCaptions,
  WordPopCue,
} from "../components/v2";
import { BRAND_EASES, clamp01 } from "../lib/motion";

const FPS = 30;
const ARABIC_FONT = '"IBM Plex Sans Arabic", "Alexandria", sans-serif';

// ===== حدود المشاهد المتزامنة بدقة مع video_04/audio/timestamps.json (40.55s + هامش 0.85s) =====
const S1_END = 163; // 5.43s
const S2_START = 163;
const S2_END = 372; // 12.40s
const S3_START = 372;
const S3_END = 747; // 24.90s
const S4_START = 747;
const S4_END = 981; // 32.70s
const S5_START = 981;
export const VIDEO04_FRAMES = 1242; // 41.40s @ 30fps

const SPEECH_RANGES_SEC: [number, number][] = [
  [0.0, 5.42],
  [5.42, 11.98],
  [12.84, 24.5],
  [25.36, 32.68],
  [32.68, 40.52],
];

type TieredSfxCue = {
  src: string;
  atFrame: number;
  volume: number;
  durFrames: number;
};

// مؤثرات 4-Tier Audio Design (بدون whoosh عشوائي) متزامنة مع النبضات والانتقالات:
const SFX_CUES: TieredSfxCue[] = [
  // المشهد 1: Sub-Bass + نبضة "أقل بـ 3 أضعاف"
  { src: "sfx/sub_thump.mp3", atFrame: 0, volume: 0.65, durFrames: 12 },
  { src: "sfx/wheel_tick.mp3", atFrame: Math.round(1.6 * FPS), volume: 0.45, durFrames: 5 },
  { src: "sfx/ov_soft_pop_1.mp3", atFrame: Math.round(3.1 * FPS), volume: 0.6, durFrames: 8 },

  // المشهد 2: انتقال + أعمدة مقارنة Vox
  { src: "sfx/soft_air_transition.mp3", atFrame: S2_START - 3, volume: 0.52, durFrames: 8 },
  { src: "sfx/sub_thump.mp3", atFrame: S2_START, volume: 0.56, durFrames: 10 },
  { src: "sfx/wheel_tick.mp3", atFrame: Math.round(6.6 * FPS), volume: 0.48, durFrames: 5 },
  { src: "sfx/ov_soft_pop_2.mp3", atFrame: Math.round(8.6 * FPS), volume: 0.55, durFrames: 8 },

  // المشهد 3: انتقال + جولة أستانا/ألماتي + بطاقات الحقائق الثلاث
  { src: "sfx/soft_air_transition.mp3", atFrame: S3_START - 3, volume: 0.52, durFrames: 8 },
  { src: "sfx/sub_thump.mp3", atFrame: S3_START, volume: 0.58, durFrames: 10 },
  { src: "sfx/wheel_tick.mp3", atFrame: Math.round(15.2 * FPS), volume: 0.46, durFrames: 5 },
  { src: "sfx/ov_soft_pop_1.mp3", atFrame: Math.round(18.32 * FPS), volume: 0.52, durFrames: 8 },
  { src: "sfx/wheel_tick.mp3", atFrame: Math.round(20.94 * FPS), volume: 0.48, durFrames: 5 },
  { src: "sfx/ov_notification_chime_1.mp3", atFrame: Math.round(22.6 * FPS), volume: 0.48, durFrames: 14 },

  // المشهد 4: انتقال + وصول المطار والسكن
  { src: "sfx/soft_air_transition.mp3", atFrame: S4_START - 3, volume: 0.52, durFrames: 8 },
  { src: "sfx/sub_thump.mp3", atFrame: S4_START, volume: 0.58, durFrames: 10 },
  { src: "sfx/ov_soft_pop_2.mp3", atFrame: Math.round(28.52 * FPS), volume: 0.54, durFrames: 8 },
  { src: "sfx/ov_notification_chime_2.mp3", atFrame: Math.round(30.2 * FPS), volume: 0.52, durFrames: 14 },

  // المشهد 5: انتقال الختام + كتابة "أستانا" + إرسال الدليل
  { src: "sfx/soft_air_transition.mp3", atFrame: S5_START - 3, volume: 0.52, durFrames: 8 },
  { src: "sfx/sub_thump.mp3", atFrame: S5_START, volume: 0.58, durFrames: 10 },
  { src: "sfx/click.mp3", atFrame: Math.round(36.2 * FPS), volume: 0.5, durFrames: 5 },
  { src: "sfx/ov_notification_chime_1.mp3", atFrame: Math.round(38.0 * FPS), volume: 0.54, durFrames: 14 },
];

/**
 * مكون الخريطة الفضائية ثلاثية الأبعاد (remotion-maps):
 * يستخدم خريطة أقمار صناعية حقيقية (3072x2048) مع إحداثيات Web Mercator دقيقة:
 * دمشق (627, 1451.5) -> أستانا (2227.7, 352.7) -> ألماتي (2473.6, 886.4)
 */
const SatelliteFlyoverMap: React.FC<{
  focusX: number;
  focusY: number;
  zoom: number;
  tiltDeg?: number;
  routeProgress: number;
  almatyBranchProgress?: number;
  pulse: number;
}> = ({
  focusX,
  focusY,
  zoom,
  tiltDeg = 20,
  routeProgress,
  almatyBranchProgress = 0,
  pulse,
}) => {
  // مركز شاشة الريلز 540x960
  const tx = 540 - focusX;
  const ty = 960 - focusY;

  // إحداثيات دمشق -> أستانا -> ألماتي
  const p0 = { x: 627, y: 1451.5 };
  const ctrl = { x: 1320, y: 540 };
  const p1 = { x: 2227.7, y: 352.7 };
  const p2 = { x: 2473.6, y: 886.4 };

  // موقع الطائرة على منحنى بيزييه التربيعي
  const t = clamp01(routeProgress);
  const u = 1 - t;
  const planeX = u * u * p0.x + 2 * u * t * ctrl.x + t * t * p1.x;
  const planeY = u * u * p0.y + 2 * u * t * ctrl.y + t * t * p1.y;
  const dx = 2 * u * (ctrl.x - p0.x) + 2 * t * (p1.x - ctrl.x);
  const dy = 2 * u * (ctrl.y - p0.y) + 2 * t * (p1.y - ctrl.y);
  const planeAngle = (Math.atan2(dy, dx) * 180) / Math.PI;

  return (
    <AbsoluteFill style={{ perspective: 1400, overflow: "hidden", backgroundColor: "#0A1324" }}>
      <div
        style={{
          position: "absolute",
          width: 3072,
          height: 2048,
          left: 0,
          top: 0,
          transformOrigin: `${focusX}px ${focusY}px`,
          transform: `translate(${tx}px, ${ty}px) scale(${zoom}) rotateX(${tiltDeg}deg)`,
        }}
      >
        <Img
          src={asset("brand-media/eurasia_dark_map.png")}
          style={{
            width: 3072,
            height: 2048,
            display: "block",
            filter: "brightness(0.76) contrast(1.12) saturate(0.95)",
          }}
        />

        {/* طبقة المسار الجوي والعقد على نفس إحداثيات الخريطة 3072x2048 */}
        <svg
          viewBox="0 0 3072 2048"
          style={{ position: "absolute", inset: 0, width: 3072, height: 2048 }}
        >
          <defs>
            <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* المسار الخلفي المنقط */}
          <path
            d={`M ${p0.x} ${p0.y} Q ${ctrl.x} ${ctrl.y} ${p1.x} ${p1.y}`}
            fill="none"
            stroke="rgba(237, 192, 101, 0.35)"
            strokeWidth="6"
            strokeDasharray="16 14"
          />

          {/* المسار الذهبي المتوهج المرسوم */}
          <path
            d={`M ${p0.x} ${p0.y} Q ${ctrl.x} ${ctrl.y} ${p1.x} ${p1.y}`}
            fill="none"
            stroke="#EDC065"
            strokeWidth="9"
            strokeLinecap="round"
            filter="url(#goldGlow)"
            strokeDasharray="2150"
            strokeDashoffset={2150 * (1 - t)}
          />

          {/* فرع أستانا -> ألماتي */}
          {almatyBranchProgress > 0 && (
            <path
              d={`M ${p1.x} ${p1.y} Q 2420 610 ${p2.x} ${p2.y}`}
              fill="none"
              stroke="#4ADE80"
              strokeWidth="8"
              strokeLinecap="round"
              filter="url(#goldGlow)"
              strokeDasharray="650"
              strokeDashoffset={650 * (1 - clamp01(almatyBranchProgress))}
            />
          )}

          {/* دبوس سوريا / دمشق */}
          <circle cx={p0.x} cy={p0.y} r="18" fill="#FAF8F4" stroke="#101B33" strokeWidth="5" />
          <rect x={p0.x - 95} y={p0.y + 28} width="190" height="54" rx="27" fill="rgba(16,27,51,0.9)" stroke="#FAF8F4" strokeWidth="2.5" />
          <text
            x={p0.x}
            y={p0.y + 64}
            textAnchor="middle"
            fill="#FAF8F4"
            fontSize="30"
            fontWeight="800"
            fontFamily={ARABIC_FONT}
          >
            دمشق • سوريا
          </text>

          {/* دبوس أستانا مع موجة رادار */}
          <circle
            cx={p1.x}
            cy={p1.y}
            r={22 + pulse * 58}
            fill="none"
            stroke="#EDC065"
            strokeWidth="4"
            opacity={1 - pulse}
          />
          <circle cx={p1.x} cy={p1.y} r="20" fill="#EDC065" stroke="#101B33" strokeWidth="5" />
          <rect x={p1.x - 105} y={p1.y - 88} width="210" height="58" rx="29" fill="rgba(16,27,51,0.94)" stroke="#EDC065" strokeWidth="3" />
          <text
            x={p1.x}
            y={p1.y - 49}
            textAnchor="middle"
            fill="#EDC065"
            fontSize="34"
            fontWeight="900"
            fontFamily={ARABIC_FONT}
          >
            أستانا 🇰🇿
          </text>

          {/* دبوس ألماتي */}
          <circle
            cx={p2.x}
            cy={p2.y}
            r={18 + pulse * 44}
            fill="none"
            stroke="#4ADE80"
            strokeWidth="3.5"
            opacity={1 - pulse}
          />
          <circle cx={p2.x} cy={p2.y} r="18" fill="#22C55E" stroke="#101B33" strokeWidth="5" />
          <rect x={p2.x - 105} y={p2.y + 28} width="210" height="58" rx="29" fill="rgba(16,27,51,0.94)" stroke="#4ADE80" strokeWidth="3" />
          <text
            x={p2.x}
            y={p2.y + 67}
            textAnchor="middle"
            fill="#86EFAC"
            fontSize="34"
            fontWeight="900"
            fontFamily={ARABIC_FONT}
          >
            ألماتي 🇰🇿
          </text>

          {/* أيقونة الطائرة المتحركة على المسار */}
          {t > 0.02 && t < 0.99 && (
            <g transform={`translate(${planeX}, ${planeY}) rotate(${planeAngle})`}>
              <circle r="24" fill="rgba(237,192,101,0.28)" />
              <path
                d="M 18 0 L -8 -13 L -3 -2 L -16 -5 L -18 0 L -16 5 L -3 2 L -8 13 Z"
                fill="#FFFFFF"
                stroke="#101B33"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
      </div>

      {/* تدرج سينمائي علوي وسفلي لضمان وضوح العنوان والكابشن فوق الخريطة */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,19,36,0.92) 0%, rgba(10,19,36,0.35) 26%, rgba(10,19,36,0.08) 52%, rgba(10,19,36,0.45) 76%, rgba(10,19,36,0.94) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * المشهد 1 (remotion-maps): طيران كاميرا ثلاثي الأبعاد فوق خريطة الأقمار الصناعية الحقيقية (0.00s - 5.43s)
 */
const Scene01MapHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // طيران الكاميرا من دمشق (627, 1451) عبر تركيا وبحر قزوين إلى أستانا وألماتي (2150, 620)
  const flyP = BRAND_EASES.expoOut(clamp01(frame / (S1_END - 12)));
  const focusX = interpolate(flyP, [0, 1], [820, 2120]);
  const focusY = interpolate(flyP, [0, 1], [1340, 660]);
  const zoom = interpolate(flyP, [0, 0.5, 1], [1.18, 0.78, 0.96]);

  const badge3xP = spring({
    frame: Math.max(0, frame - Math.round(3.05 * FPS)),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });

  const pulse = (frame % 36) / 36;

  const cues: WordPopCue[] = [
    { startSec: 0.0, endSec: 2.8, text: "معقول نفس الشهادة الجامعية المعترف فيها" },
    { startSec: 2.8, endSec: 5.42, text: "تكلّفك أقل بتلات أضعاف؟" },
  ];

  return (
    <BlurSnapTransition durationInFrames={S1_END} enableEnter={false} enableExit={true}>
      <ReelStage
        themePreset="academic-navy"
        surface="dark"
        concentricRings={false}
        showChrome={false}
        applySafePadding={false}
      >
        <SatelliteFlyoverMap
          focusX={focusX}
          focusY={focusY}
          zoom={zoom}
          tiltDeg={22}
          routeProgress={flyP}
          almatyBranchProgress={clamp01((flyP - 0.55) / 0.45)}
          pulse={pulse}
        />

        <AbsoluteFill style={{ direction: "rtl", fontFamily: ARABIC_FONT }}>
          <div style={{ padding: "130px 64px 0" }}>
            <KineticHeader
              lines={[
                { text: "نفس الشهادة المعترف فيها" },
                { text: "بتكلفة أقل بـ 3 أضعاف؟", highlight: "أقل بـ 3 أضعاف" },
              ]}
              align="start"
              mode="dark"
              startFrame={4}
            />
          </div>

          {sec >= 3.0 && (
            <div
              style={{
                position: "absolute",
                bottom: 295,
                left: "50%",
                transform: `translateX(-50%) scale(${interpolate(badge3xP, [0, 1], [0.55, 1])})`,
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "18px 38px",
                borderRadius: 999,
                background: "linear-gradient(135deg, #F6D88C 0%, #EDC065 100%)",
                color: "#101B33",
                fontSize: 38,
                fontWeight: 900,
                boxShadow: "0 18px 46px rgba(237, 192, 101, 0.48)",
              }}
            >
              <TrendingDown size={36} />
              <span>توفير حتى 3 أضعاف بالتكلفة</span>
            </div>
          )}

          <div style={{ position: "absolute", top: 44, left: 48, opacity: 0.9 }}>
            <BrandLogo variant="emblem" light={true} size={48} />
          </div>
        </AbsoluteFill>

        <WordPopCaptions cues={cues} mode="dark" bottom={125} />
      </ReelStage>
    </BlurSnapTransition>
  );
};

/**
 * المشهد 2 (vox-explainer): حرم أستانا يملأ الشاشة + أعمدة مقارنة Vox عمودية (5.43s - 12.40s)
 */
const Scene02VoxComparison: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = S2_END - S2_START;
  const absSec = (S2_START + frame) / fps;

  const imgScale = interpolate(frame, [0, dur], [1.02, 1.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const imgX = interpolate(frame, [0, dur], [14, -14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const barTallP = BRAND_EASES.expoOut(clamp01((frame - 10) / 34));
  const barShortP = BRAND_EASES.expoOut(clamp01((frame - 26) / 34));
  const stripP = spring({
    frame: Math.max(0, Math.round((absSec - 8.6) * fps)),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.7 },
  });

  const cues: WordPopCue[] = [
    { startSec: 0.0, endSec: 3.2, text: "هالسؤال هو السبب اللي خلّى مئات الطلاب السوريين" },
    { startSec: 3.2, endSec: 6.8, text: "يتّجهوا هالسنة إلى أستانا وألماتي بكازاخستان" },
  ];

  return (
    <BlurSnapTransition durationInFrames={dur} enableEnter={true} enableExit={true}>
      <ReelStage
        themePreset="campus-warm"
        surface="light"
        showChrome={false}
        applySafePadding={false}
      >
        <AbsoluteFill style={{ direction: "rtl", fontFamily: ARABIC_FONT, overflow: "hidden" }}>
          {/* صورة حرم جامعة أستانا تملأ الشاشة */}
          <Img
            src={asset("brand-media/v04_astana_campus.jpg")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `translateX(${imgX}px) scale(${imgScale})`,
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(250,248,244,0.92) 0%, rgba(250,248,244,0.45) 30%, rgba(16,27,51,0.55) 68%, rgba(16,27,51,0.92) 100%)",
            }}
          />

          <div style={{ padding: "125px 60px 0", position: "relative", zIndex: 10 }}>
            <KineticHeader
              lines={[
                { text: "ليش التوجّه هالسنة" },
                { text: "نحو أستانا وألماتي؟", highlight: "أستانا وألماتي" },
              ]}
              align="start"
              mode="light"
              startFrame={4}
            />
          </div>

          {/* أعمدة مقارنة Vox عمودية تطفو فوق الصورة بدون بطاقات مكررة */}
          <div
            style={{
              position: "absolute",
              bottom: 310,
              left: 90,
              right: 90,
              height: 520,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              gap: 64,
            }}
          >
            {/* عمود الوجهات التقليدية */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <div
                style={{
                  fontSize: 44,
                  fontWeight: 900,
                  color: "#FCA5A5",
                  textShadow: "0 4px 16px rgba(0,0,0,0.8)",
                }}
              >
                3×
              </div>
              <div
                style={{
                  width: 190,
                  height: Math.round(barTallP * 340),
                  borderRadius: "22px 22px 8px 8px",
                  background: "linear-gradient(180deg, #EF4444 0%, #991B1B 100%)",
                  boxShadow: "0 18px 42px rgba(153, 27, 27, 0.55)",
                  border: "2px solid rgba(254, 202, 202, 0.5)",
                }}
              />
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  color: "#FAF8F4",
                  textShadow: "0 2px 10px rgba(0,0,0,0.85)",
                }}
              >
                وجهات تقليدية
              </div>
            </div>

            {/* عمود أستانا وألماتي */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <div
                style={{
                  fontSize: 44,
                  fontWeight: 900,
                  color: "#EDC065",
                  textShadow: "0 4px 16px rgba(0,0,0,0.8)",
                }}
              >
                1×
              </div>
              <div
                style={{
                  width: 190,
                  height: Math.round(barShortP * 135),
                  borderRadius: "22px 22px 8px 8px",
                  background: "linear-gradient(180deg, #F6D88C 0%, #22C55E 100%)",
                  boxShadow: "0 18px 42px rgba(237, 192, 101, 0.48)",
                  border: "2px solid rgba(255, 255, 255, 0.6)",
                }}
              />
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  color: "#EDC065",
                  textShadow: "0 2px 10px rgba(0,0,0,0.85)",
                }}
              >
                أستانا وألماتي ✓
              </div>
            </div>
          </div>

          {/* شريط ورق مقصوص مائل على طريقة Vox */}
          {absSec >= 8.55 && (
            <div
              style={{
                position: "absolute",
                bottom: 220,
                left: "50%",
                transform: `translateX(-50%) rotate(-1.5deg) scale(${interpolate(stripP, [0, 1], [0.75, 1])})`,
                background: "#FAF8F4",
                color: "#14213D",
                padding: "12px 32px",
                fontSize: 30,
                fontWeight: 900,
                boxShadow: "0 14px 34px rgba(0,0,0,0.45)",
                whiteSpace: "nowrap",
              }}
            >
              مئات الطلاب السوريين اختاروها هذا العام ✨
            </div>
          )}
        </AbsoluteFill>

        <WordPopCaptions cues={cues} mode="dark" bottom={115} />
      </ReelStage>
    </BlurSnapTransition>
  );
};

/**
 * المشهد 3 (remotion-maps + vox-explainer): طيران الخريطة ثم لقطة المختبر مع قصاصات Vox (12.40s - 24.90s)
 */
const Scene03CitiesAndFacts: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = S3_END - S3_START;
  const absSec = (S3_START + frame) / fps;

  const factsP = BRAND_EASES.expoOut(clamp01((absSec - 18.0) / 0.45));
  const labScale = interpolate(frame, [160, dur], [1.02, 1.13], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const stripItems = [
    { text: "جامعات حكومية عريقة ومعترف بها", tilt: -1.4, triggerSec: 18.3 },
    { text: "أقساط سنوية واضحة بدون مفاجآت", tilt: 1.2, triggerSec: 20.0 },
    { text: "طب وهندسة بالإنكليزية أو الروسية", tilt: -1.0, triggerSec: 22.0 },
  ];

  const cues: WordPopCue[] = [
    { startSec: 0.44, endSec: 2.8, text: "بدل ما تدفع مبالغ ضخمة بوجهات تانية" },
    { startSec: 2.8, endSec: 5.9, text: "بكازاخستان بتلاقي جامعات حكومية عريقة" },
    { startSec: 5.9, endSec: 8.6, text: "أقساطها السنوية واضحة ومعقولة" },
    { startSec: 8.6, endSec: 12.1, text: "وتخصصات طبية وهندسية بالإنكليزية أو الروسية" },
  ];

  return (
    <BlurSnapTransition durationInFrames={dur} enableEnter={true} enableExit={true}>
      <ReelStage
        themePreset="academic-navy"
        surface="dark"
        concentricRings={false}
        showChrome={false}
        applySafePadding={false}
      >
        <AbsoluteFill style={{ direction: "rtl", fontFamily: ARABIC_FONT, overflow: "hidden" }}>
          {/* اللقطة A: طيران الكاميرا فوق كازاخستان بين أستانا وألماتي (12.40s -> 18.00s) */}
          <AbsoluteFill style={{ opacity: 1 - factsP, pointerEvents: "none" }}>
            <SatelliteFlyoverMap
              focusX={interpolate(clamp01(frame / 160), [0, 1], [2200, 2410])}
              focusY={interpolate(clamp01(frame / 160), [0, 1], [440, 820])}
              zoom={interpolate(clamp01(frame / 160), [0, 1], [1.35, 1.48])}
              tiltDeg={18}
              routeProgress={1}
              almatyBranchProgress={clamp01(frame / 110)}
              pulse={(frame % 36) / 36}
            />
          </AbsoluteFill>

          {/* اللقطة B: صورة مختبر الطب والهندسة تملأ الشاشة مع قصاصات Vox المائلة */}
          {absSec >= 17.95 && (
            <AbsoluteFill style={{ opacity: factsP }}>
              <Img
                src={asset("brand-media/v04_medical_lab.jpg")}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${labScale})`,
                }}
              />
              <AbsoluteFill
                style={{
                  background:
                    "linear-gradient(180deg, rgba(10,19,36,0.9) 0%, rgba(10,19,36,0.35) 38%, rgba(10,19,36,0.6) 70%, rgba(10,19,36,0.94) 100%)",
                }}
              />

              <div
                style={{
                  position: "absolute",
                  bottom: 290,
                  left: 64,
                  right: 64,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: 24,
                }}
              >
                {stripItems.map((item, idx) => {
                  if (absSec < item.triggerSec) return null;
                  const pop = spring({
                    frame: Math.max(0, Math.round((absSec - item.triggerSec) * FPS)),
                    fps,
                    config: { damping: 13, stiffness: 220, mass: 0.65 },
                  });
                  return (
                    <div
                      key={item.text}
                      style={{
                        background: idx === 1 ? "#EDC065" : "#FAF8F4",
                        color: "#14213D",
                        padding: "16px 30px",
                        fontSize: 34,
                        fontWeight: 900,
                        boxShadow: "0 16px 38px rgba(0,0,0,0.48)",
                        transform: `rotate(${item.tilt}deg) translateX(${interpolate(
                          pop,
                          [0, 1],
                          [80, 0],
                        )}px) scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
                      }}
                    >
                      {item.text}
                    </div>
                  );
                })}
              </div>
            </AbsoluteFill>
          )}

          <div style={{ padding: "130px 60px 0", position: "relative", zIndex: 20 }}>
            <KineticHeader
              lines={[
                { text: "جودة تعليمية عالية" },
                { text: "وأقساط سنوية واضحة", highlight: "أقساط سنوية واضحة" },
              ]}
              align="start"
              mode="dark"
              startFrame={4}
            />
          </div>
        </AbsoluteFill>

        <WordPopCaptions cues={cues} mode="dark" bottom={125} />
      </ReelStage>
    </BlurSnapTransition>
  );
};

/**
 * المشهد 4: السكن الطلابي الحديث يملأ الشاشة مع طمأنة الأهل (24.90s - 32.70s)
 */
const Scene04ParentsReassurance: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = S4_END - S4_START;
  const absSec = (S4_START + frame) / fps;

  const imgScale = interpolate(frame, [0, dur], [1.03, 1.13], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const imgY = interpolate(frame, [0, dur], [10, -14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const badge1P = spring({
    frame: Math.max(0, Math.round((absSec - 28.52) * fps)),
    fps,
    config: { damping: 13, stiffness: 210, mass: 0.7 },
  });
  const badge2P = spring({
    frame: Math.max(0, Math.round((absSec - 30.2) * fps)),
    fps,
    config: { damping: 13, stiffness: 210, mass: 0.7 },
  });

  const cues: WordPopCue[] = [
    { startSec: 0.46, endSec: 3.6, text: "والأهم للأهل أمان كامل من لحظة الوصول" },
    { startSec: 3.6, endSec: 7.78, text: "استقبال من المطار وسكن جامعي مجهّز من أول يوم" },
  ];

  return (
    <BlurSnapTransition durationInFrames={dur} enableEnter={true} enableExit={true}>
      <ReelStage
        themePreset="campus-warm"
        surface="light"
        showChrome={false}
        applySafePadding={false}
      >
        <AbsoluteFill style={{ direction: "rtl", fontFamily: ARABIC_FONT, overflow: "hidden" }}>
          <Img
            src={asset("brand-media/v04_student_dorm.jpg")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `translateY(${imgY}px) scale(${imgScale})`,
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(250,248,244,0.92) 0%, rgba(250,248,244,0.32) 30%, rgba(16,27,51,0.22) 64%, rgba(16,27,51,0.92) 100%)",
            }}
          />

          <div style={{ padding: "130px 60px 0", position: "relative", zIndex: 10 }}>
            <KineticHeader
              lines={[
                { text: "أمان واستقرار" },
                { text: "من أول يوم وصول", highlight: "أول يوم وصول" },
              ]}
              align="start"
              mode="light"
              startFrame={4}
            />
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 245,
              left: 60,
              right: 60,
              display: "flex",
              gap: 18,
            }}
          >
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                padding: "20px 18px",
                borderRadius: 20,
                background: "rgba(16, 27, 51, 0.9)",
                backdropFilter: "blur(8px)",
                border: "1.5px solid rgba(237, 192, 101, 0.6)",
                color: "#FAF8F4",
                fontSize: 29,
                fontWeight: 800,
                transform: `scale(${interpolate(badge1P, [0, 1], [0.8, 1])})`,
                opacity: interpolate(badge1P, [0, 0.3, 1], [0, 1, 1]),
              }}
            >
              <Plane size={28} color="#EDC065" />
              <span>استقبال من المطار</span>
            </div>
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                padding: "20px 18px",
                borderRadius: 20,
                background: "rgba(21, 128, 61, 0.92)",
                border: "1.5px solid #86EFAC",
                color: "#FFFFFF",
                fontSize: 29,
                fontWeight: 800,
                transform: `scale(${interpolate(badge2P, [0, 1], [0.8, 1])})`,
                opacity: interpolate(badge2P, [0, 0.3, 1], [0, 1, 1]),
              }}
            >
              <Home size={28} />
              <span>سكن جامعي مجهّز</span>
            </div>
          </div>
        </AbsoluteFill>

        <WordPopCaptions cues={cues} mode="dark" bottom={115} />
      </ReelStage>
    </BlurSnapTransition>
  );
};

/**
 * المشهد 5: أفق أستانا الليلي يملأ الشاشة + ختم عملاق "أستانا" + توجيه للتعليقات (32.70s - 41.40s)
 */
const Scene05CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = VIDEO04_FRAMES - S5_START;

  const imgScale = interpolate(frame, [0, dur], [1.0, 1.09], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stampStart = Math.round(3.1 * FPS);
  const stampP = spring({
    frame: Math.max(0, frame - stampStart),
    fps,
    config: { damping: 10, stiffness: 250, mass: 0.7 },
  });
  const arrowBounce = Math.sin((frame / fps) * 6) * 10;

  const cues: WordPopCue[] = [
    { startSec: 0.0, endSec: 3.1, text: "حابب تعرف قائمة الجامعات والأقساط بالتفصيل؟" },
    { startSec: 3.1, endSec: 7.8, text: "اكتب كلمة أستانا بالتعليقات وبنرسلك الدليل فوراً" },
  ];

  return (
    <BlurSnapTransition durationInFrames={dur} enableEnter={true} enableExit={false}>
      <ReelStage
        themePreset="academic-navy"
        surface="dark"
        concentricRings={false}
        showChrome={false}
        applySafePadding={false}
      >
        <AbsoluteFill style={{ direction: "rtl", fontFamily: ARABIC_FONT, overflow: "hidden" }}>
          <Img
            src={asset("brand-media/v04_astana_night.jpg")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${imgScale})`,
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(circle at 50% 44%, rgba(16,27,51,0.35) 0%, rgba(10,19,36,0.86) 72%, rgba(8,14,28,0.96) 100%)",
            }}
          />

          <div
            style={{
              position: "absolute",
              top: 64,
              left: 0,
              right: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            <BrandLogo variant="emblem" light={true} size={64} />
            <div style={{ fontSize: 26, fontWeight: 700, color: "#EDC065" }}>
              شركة الهلال التعليمية • @alhilal.education
            </div>
          </div>

          <AbsoluteFill
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              paddingBottom: 90,
              gap: 28,
            }}
          >
            <div style={{ fontSize: 42, fontWeight: 800, color: "#FAF8F4" }}>
              اكتب في التعليقات 👇
            </div>

            <div
              style={{
                padding: "28px 72px",
                borderRadius: 28,
                border: "4px solid #EDC065",
                background: "rgba(16, 27, 51, 0.85)",
                boxShadow: "0 24px 64px rgba(237, 192, 101, 0.38)",
                transform: `scale(${
                  frame >= stampStart ? interpolate(stampP, [0, 1], [1.6, 1]) : 0.85
                }) rotate(-2deg)`,
                opacity: frame >= stampStart ? 1 : 0.45,
              }}
            >
              <span
                style={{
                  fontSize: 108,
                  fontWeight: 900,
                  color: "#EDC065",
                  letterSpacing: "0.02em",
                }}
              >
                أستانا
              </span>
            </div>

            <div
              style={{
                fontSize: 34,
                fontWeight: 800,
                color: "#86EFAC",
                transform: `translateY(${arrowBounce}px)`,
              }}
            >
              يوصلك دليل الجامعات والأقساط على الخاص فوراً ✓
            </div>
          </AbsoluteFill>
        </AbsoluteFill>

        <WordPopCaptions cues={cues} mode="dark" bottom={115} fontSize={40} />
      </ReelStage>
    </BlurSnapTransition>
  );
};

export const Video04: React.FC = () => {
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: "#101B33" }}>
        {/* التعليق الصوتي الرئيسي المتصل المعتمد (40.55s) */}
        <Audio
          src={asset("assets/generated/video_04/audio/full_voiceover.mp3")}
          volume={1}
        />

        {/* موسيقى خلفية دافئة متوازنة تحت الصوت */}
        <SmartMusicBed
          src="music/advisory_2.mp3"
          baseDb={-7}
          duckDb={-5}
          speechRangesSec={SPEECH_RANGES_SEC}
          alwaysDuckUnderVo={true}
          fps={FPS}
          totalFrames={VIDEO04_FRAMES}
        />

        {/* مؤثرات صوتية 4-Tier Audio Design */}
        {SFX_CUES.map((cue, idx) => (
          <Sequence
            key={`${cue.src}-${cue.atFrame}-${idx}`}
            from={Math.max(0, cue.atFrame)}
            durationInFrames={cue.durFrames}
          >
            <Audio src={asset(cue.src)} volume={cue.volume} />
          </Sequence>
        ))}

        {/* المشهد 1: 0 - 163 */}
        <Sequence from={0} durationInFrames={S1_END}>
          <Scene01MapHook />
        </Sequence>

        {/* المشهد 2: 163 - 372 */}
        <Sequence from={S2_START} durationInFrames={S2_END - S2_START}>
          <Scene02VoxComparison />
        </Sequence>

        {/* المشهد 3: 372 - 747 */}
        <Sequence from={S3_START} durationInFrames={S3_END - S3_START}>
          <Scene03CitiesAndFacts />
        </Sequence>

        {/* المشهد 4: 747 - 981 */}
        <Sequence from={S4_START} durationInFrames={S4_END - S4_START}>
          <Scene04ParentsReassurance />
        </Sequence>

        {/* المشهد 5: 981 - 1242 */}
        <Sequence from={S5_START} durationInFrames={VIDEO04_FRAMES - S5_START}>
          <Scene05CTA />
        </Sequence>
      </AbsoluteFill>
    </FontGate>
  );
};

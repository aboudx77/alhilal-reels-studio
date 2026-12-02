import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { Award, CheckCircle2, Globe, Wallet } from "lucide-react";
import { asset } from "../assets";
import { BrandLogo } from "../components/BrandLogo";
import { FontGate } from "../components/FontLoader";
import { ReelStage } from "../components/ReelStage";
import { SmartMusicBed } from "../components/SmartMusicBed";
import {
  CommentToDMCTA,
  KineticHeader,
  ObjectionGuardSVG,
} from "../components/v2";
import { BRAND_EASES, clamp01 } from "../lib/motion";

const FPS = 30;

// ===== حدود المشاهد المضبوطة بدقة على التوقيت الجديد (41.87s + هامش تنفّس 0.63s) =====
const S1_END = 212; // 7.07s (وسط السكتة بين "سوا" 6.63s و"ما في أي خدعة" 7.40s)
const S2_START = 212; // 7.07s
const S2_END = 497; // 16.57s (وسط السكتة بين "مخفية" 16.18s و"وليش كازاخستان" 16.85s)
const S3_START = 497; // 16.57s
const S3_END = 1085; // 36.17s (وسط السكتة بين "ضغط مالي" 35.96s و"اكتب" 36.55s)
const S4_START = 1085; // 36.17s
export const VIDEO02_FRAMES = 1275; // 42.50s @ 30fps

const XFADE = 10; // انتقال ناعم بدون فريمات ميتة

// فترات الكلام النشط من timestamps.json لخفض الموسيقى الخلفية بسلاسة (Auto-Ducking)
const SPEECH_RANGES_SEC: [number, number][] = [
  [0.0, 1.44],
  [1.75, 3.88],
  [4.09, 5.24],
  [5.73, 6.63],
  [7.4, 8.37],
  [8.68, 16.18],
  [16.85, 25.24],
  [25.74, 35.96],
  [36.55, 41.78],
];

type DrySfxCue = { src: string; atSec: number; volume: number; durSec: number };

// مؤثرات Dry Micro-Foley SFX (< 0.1s @ -20 dB) بدون whoosh ودون أي مؤثر فوق الأرقام
const SFX_CUES: DrySfxCue[] = [
  { src: "sfx/snap.mp3", atSec: 14.88, volume: 0.1, durSec: 0.25 },
  { src: "sfx/tick.mp3", atSec: 19.02, volume: 0.1, durSec: 0.2 },
  { src: "sfx/tick.mp3", atSec: 25.74, volume: 0.1, durSec: 0.2 },
  { src: "sfx/snap.mp3", atSec: 28.92, volume: 0.1, durSec: 0.25 },
  { src: "sfx/type.mp3", atSec: 36.65, volume: 0.1, durSec: 0.15 },
  { src: "sfx/type.mp3", atSec: 36.95, volume: 0.1, durSec: 0.15 },
  { src: "sfx/type.mp3", atSec: 37.25, volume: 0.1, durSec: 0.15 },
  { src: "sfx/click.mp3", atSec: 38.65, volume: 0.1, durSec: 0.2 },
];

interface SyncedCaptionCue {
  startSec: number;
  endSec: number;
  text: string;
  accent?: string;
}

/**
 * شريط شرح حيّ متزامن بالصوت يمنع السكون بين الجمل ويُبرز العبارات أثناء النطق
 */
const LiveVoiceCueStrip: React.FC<{
  cues: SyncedCaptionCue[];
  sceneStartFrame: number;
  mode: "light" | "dark";
}> = ({ cues, sceneStartFrame, mode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalSec = (sceneStartFrame + frame) / FPS;

  const activeIdx = Math.max(
    0,
    cues.reduce(
      (acc, cue, idx) => (globalSec >= cue.startSec ? idx : acc),
      0
    )
  );
  const current = cues[activeIdx];
  const localCueFrame = Math.max(
    0,
    Math.round((globalSec - current.startSec) * FPS)
  );

  const cueSpring = spring({
    frame: localCueFrame,
    fps,
    config: { damping: 18, stiffness: 170, mass: 0.68 },
  });

  const isLight = mode === "light";
  const textColor = isLight ? "#14213D" : "#FAF8F4";
  const accentColor = isLight ? "#8F6514" : "#EDC065";
  const stripBg = isLight
    ? "rgba(20, 33, 61, 0.05)"
    : "rgba(255, 255, 255, 0.06)";
  const borderCol = isLight
    ? "rgba(143, 101, 20, 0.25)"
    : "rgba(237, 192, 101, 0.30)";

  const phraseProgress = clamp01(
    (globalSec - current.startSec) /
      Math.max(0.4, current.endSec - current.startSec)
  );

  const renderPhrase = () => {
    if (!current.accent || !current.text.includes(current.accent)) {
      return current.text;
    }
    const parts = current.text.split(current.accent);
    return (
      <>
        {parts[0]}
        <span style={{ color: accentColor, fontWeight: 800 }}>
          {current.accent}
        </span>
        {parts.slice(1).join(current.accent)}
      </>
    );
  };

  return (
    <div
      style={{
        width: "100%",
        padding: "16px 24px 14px",
        borderRadius: 20,
        backgroundColor: stripBg,
        border: `1px solid ${borderCol}`,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        direction: "rtl",
      }}
    >
      <div
        style={{
          fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
          fontSize: 27,
          fontWeight: 700,
          textAlign: "center",
          color: textColor,
          lineHeight: 1.35,
          opacity: interpolate(cueSpring, [0, 1], [0.35, 1]),
          transform: `translate3d(0, ${interpolate(cueSpring, [0, 1], [10, 0])}px, 0)`,
        }}
      >
        {renderPhrase()}
      </div>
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
            width: `${Math.round(phraseProgress * 100)}%`,
            height: "100%",
            borderRadius: 999,
            backgroundColor: accentColor,
          }}
        />
      </div>
    </div>
  );
};

const CrossfadeInWrap: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, XFADE], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

/**
 * المشهد 1: الهوك (0.00s - 7.07s | 0 - 212f)
 * - تكوين تايبوغرافي مفتوح بدون بطاقات دائرية مكررة: مقارنة سعرية مفتوحة بفارق الأعمدة + خط شطب.
 * - متزامن مع 4 نبضات كلامية لإلغاء أي سكون بصري.
 */
const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const punchFrame = Math.round(4.09 * FPS); // 123f ("طيب وين الخدعة؟")
  const punchP = BRAND_EASES.expoOut(clamp01((frame - punchFrame) / 15));
  const cameraScale = frame < punchFrame ? 1 : 1 + punchP * 0.05;

  const strikeP = BRAND_EASES.expoOut(clamp01((frame - 16) / 18));
  const beat2 = frame >= punchFrame;
  const beat2Spring = spring({
    frame: Math.max(0, frame - punchFrame),
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.72 },
  });

  const scene1Cues: SyncedCaptionCue[] = [
    {
      startSec: 0.0,
      endSec: 1.75,
      text: "مفكر الدراسة برا غالية؟",
      accent: "غالية",
    },
    {
      startSec: 1.75,
      endSec: 4.09,
      text: "ليش كازاخستان أرخص من أغلب الدول؟",
      accent: "كازاخستان أرخص",
    },
    {
      startSec: 4.09,
      endSec: 5.73,
      text: "طيب وين الخدعة؟",
      accent: "وين الخدعة؟",
    },
    {
      startSec: 5.73,
      endSec: 7.07,
      text: "تعال نحسبها سوا بوضوح",
      accent: "نحسبها سوا",
    },
  ];

  return (
    <ReelStage
      themePreset="academic-navy"
      surface="alert"
      concentricRings={true}
      chromeMode="clean"
      overlay={{
        mode: "dark",
        grainOpacity: 0.03,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 38,
          transform: `scale(${cameraScale})`,
          transformOrigin: "center center",
        }}
      >
        <KineticHeader
          eyebrow="أقساط الطب والصيدلة"
          lines={[
            { text: "ليش كازاخستان أرخص؟" },
            { text: "وين الخدعة؟", highlight: "وين الخدعة؟" },
          ]}
          highlightFrame={punchFrame}
          startFrame={0}
          mode="dark"
          fontSize={62}
        />

        {/* مقارنة تايبوغرافية مفتوحة بفارق الأعمدة (بدون إطار بطاقة تقليدي) */}
        <div
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "26px 12px",
            borderTop: "1.5px solid rgba(237, 192, 101, 0.25)",
            borderBottom: "1.5px solid rgba(237, 192, 101, 0.25)",
            direction: "rtl",
          }}
        >
          {/* عمود كازاخستان */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                fontSize: 25,
                fontWeight: 700,
                color: "#CBD5E1",
              }}
            >
              كازاخستان الحكومية
            </span>
            <span
              dir="ltr"
              style={{
                fontFamily: `"Alexandria", sans-serif`,
                fontSize: 66,
                fontWeight: 900,
                color: "#EDC065",
                lineHeight: 1.05,
              }}
            >
              $1,600+
            </span>
            <span
              style={{
                fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                fontSize: 21,
                fontWeight: 600,
                color: "#6EE7B7",
              }}
            >
              تبدأ سنوياً
            </span>
          </div>

          {/* فاصل رأسي ذهبي */}
          <div
            style={{
              width: 2,
              height: 118,
              background:
                "linear-gradient(180deg, rgba(237,192,101,0) 0%, #EDC065 50%, rgba(237,192,101,0) 100%)",
            }}
          />

          {/* عمود الوجهات التقليدية المشطوب */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                fontSize: 25,
                fontWeight: 600,
                color: "#94A3B8",
              }}
            >
              وجهات تقليدية أخرى
            </span>
            <div
              dir="ltr"
              style={{
                position: "relative",
                fontFamily: `"Alexandria", sans-serif`,
                fontSize: 58,
                fontWeight: 800,
                color: "#94A3B8",
                lineHeight: 1.05,
                padding: "4px 10px",
              }}
            >
              $6,000+
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 220 72"
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                }}
              >
                <line
                  x1="12"
                  y1="56"
                  x2={12 + 196 * strikeP}
                  y2={56 - 42 * strikeP}
                  stroke="#F87171"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span
              style={{
                fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                fontSize: 21,
                color: "#94A3B8",
              }}
            >
              تكلفة سنوية أعلى
            </span>
          </div>
        </div>

        {/* شريط نداء تفاعلي + شرح متزامن بالصوت */}
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              padding: "14px 30px",
              borderRadius: 999,
              backgroundColor: beat2
                ? "rgba(237, 192, 101, 0.22)"
                : "rgba(255, 255, 255, 0.06)",
              border: `1.5px solid ${
                beat2 ? "#EDC065" : "rgba(255, 255, 255, 0.16)"
              }`,
              transform: `scale(${
                beat2 ? interpolate(beat2Spring, [0, 1], [0.94, 1.02]) : 1
              })`,
            }}
          >
            <span
              style={{
                fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                fontSize: 30,
                fontWeight: 800,
                color: beat2 ? "#EDC065" : "#E2E8F0",
              }}
            >
              {beat2 ? "تعال نحسبها سوا بالأرقام" : "فارق واضح بالتكلفة السنوية"}
            </span>
          </div>

          <LiveVoiceCueStrip
            cues={scene1Cues}
            sceneStartFrame={0}
            mode="dark"
          />
        </div>

        <BrandLogo variant="emblem" light={true} size={48} />
      </div>
    </ReelStage>
  );
};

/**
 * المشهد 2: كسر الشك (7.07s - 16.57s | 212 - 497f)
 * - ObjectionGuardSVG + شريط شروح حية متزامن بالصوت يمنع السكون بين الجمل.
 */
const Scene02ObjectionBreak: React.FC = () => {
  const scene2Cues: SyncedCaptionCue[] = [
    {
      startSec: 7.07,
      endSec: 8.68,
      text: "ما في أي خدعة هون",
      accent: "ما في أي خدعة",
    },
    {
      startSec: 8.68,
      endSec: 10.78,
      text: "السر إنها جامعات حكومية مدعومة",
      accent: "جامعات حكومية مدعومة",
    },
    {
      startSec: 10.78,
      endSec: 13.02,
      text: "وشهاداتها معتمدة بشكل دولي",
      accent: "معتمدة بشكل دولي",
    },
    {
      startSec: 13.02,
      endSec: 16.57,
      text: "أقساط واضحة من البداية بدون رسوم مخفية",
      accent: "بدون رسوم مخفية",
    },
  ];

  return (
    <CrossfadeInWrap>
      <ReelStage
        themePreset="academic-navy"
        surface="light"
        chromeMode="clean"
        overlay={{
          mode: "light",
          grainOpacity: 0.025,
          paperOpacity: 0.04,
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 28,
          }}
        >
          <KineticHeader
            eyebrow="الاعتماد والشفافية"
            lines={[
              { text: "ما في أي خدعة" },
              { text: "القصة واضحة ورسمية", highlight: "ورسمية" },
            ]}
            highlightFrame={14}
            startFrame={0}
            mode="light"
            fontSize={54}
          />

          <ObjectionGuardSVG
            mode="lock-guard"
            surface="light"
            startFrame={0}
            rightDocLabel="جامعات حكومية"
            rightHighlightFrame={Math.round(9.3 * FPS) - S2_START}
            leftDocLabel="اعتراف دولي"
            leftHighlightFrame={Math.round(10.78 * FPS) - S2_START}
            latchFrame={Math.round(14.88 * FPS) - S2_START}
            badgeText="بدون رسوم مخفية ✓"
            detailText="دعم حكومي مباشر ورسوم واضحة من البداية"
            width="100%"
          />

          <LiveVoiceCueStrip
            cues={scene2Cues}
            sceneStartFrame={S2_START}
            mode="light"
          />
        </div>
      </ReelStage>
    </CrossfadeInWrap>
  );
};

/**
 * المشهد 3: ليش كازاخستان بالذات؟ (16.57s - 36.17s | 497 - 1085f)
 * - كسر الملل من البطاقات المكدسة: شريط تقدم علوي متصل + مسرح بصري متبدل بين الميزات الـ 3:
 *   01 (البكالوريا فقط - معادلة تايبوغرافية أفقية)،
 *   02 (100% بالإنجليزية - إحصائية ضخمة متصاعدة)،
 *   03 (ميزانية العيلة - أعمدة توازن اقتصادي بدون ضغط مالي).
 */
const Scene03WhyKazakhstan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalSec = (S3_START + frame) / FPS;

  const beat01Start = 19.02;
  const beat02Start = 25.74;
  const beat03Start = 28.92;

  const activeStage =
    globalSec >= beat03Start
      ? 3
      : globalSec >= beat02Start
        ? 2
        : globalSec >= beat01Start
          ? 1
          : 0;

  const stageLabels = [
    { num: "01", label: "البكالوريا" },
    { num: "02", label: "الإنجليزية" },
    { num: "03", label: "الاقتصادية" },
  ];

  const railProgressPct = interpolate(
    globalSec,
    [16.57, 19.02, 25.74, 28.92, 35.96],
    [12, 33, 66, 86, 100],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const stageAnimStart =
    activeStage === 3
      ? Math.round(beat03Start * FPS) - S3_START
      : activeStage === 2
        ? Math.round(beat02Start * FPS) - S3_START
        : activeStage === 1
          ? Math.round(beat01Start * FPS) - S3_START
          : 0;

  const stageSpring = spring({
    frame: Math.max(0, frame - stageAnimStart),
    fps,
    config: { damping: 16, stiffness: 160, mass: 0.78 },
  });

  // عداد 100% للمرحلة الثانية
  const engPct =
    activeStage === 2
      ? Math.round(
          interpolate(globalSec, [beat02Start, 28.26], [35, 100], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        )
      : 100;

  // خط شطب لكلمة "تعقيدات" في المرحلة الأولى عند 22.92s
  const strikeComplexP =
    activeStage === 1
      ? BRAND_EASES.expoOut(clamp01((globalSec - 22.92) / 0.45))
      : 0;

  const scene3Cues: SyncedCaptionCue[] = [
    {
      startSec: 16.57,
      endSec: 19.02,
      text: "وليش كازاخستان هي الخيار الأذكى؟",
      accent: "الخيار الأذكى",
    },
    {
      startSec: 19.02,
      endSec: 22.92,
      text: "القبول مباشر بشهادة البكالوريا فقط",
      accent: "البكالوريا فقط",
    },
    {
      startSec: 22.92,
      endSec: 25.74,
      text: "بدون تعقيدات أو امتحانات إضافية",
      accent: "بدون تعقيدات",
    },
    {
      startSec: 25.74,
      endSec: 28.92,
      text: "الدراسة كاملة باللغة الإنجليزية",
      accent: "باللغة الإنجليزية",
    },
    {
      startSec: 28.92,
      endSec: 32.88,
      text: "تكلفة الدراسة والمعيشة اقتصادية",
      accent: "اقتصادية",
    },
    {
      startSec: 32.88,
      endSec: 36.17,
      text: "بتناسب ميزانية العيلة بدون ضغط مالي",
      accent: "ميزانية العيلة",
    },
  ];

  return (
    <CrossfadeInWrap>
      <ReelStage
        themePreset="academic-navy"
        surface="light"
        chromeMode="clean"
        overlay={{
          mode: "light",
          grainOpacity: 0.025,
          paperOpacity: 0.04,
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 28,
            direction: "rtl",
          }}
        >
          <KineticHeader
            eyebrow="3 أسباب عملية لاختيارها"
            lines={[{ text: "ليش كازاخستان بالذات؟", highlight: "كازاخستان" }]}
            highlightFrame={12}
            startFrame={0}
            mode="light"
            fontSize={54}
          />

          {/* مسار التقدم المستمر (01 • 02 • 03) يحفظ سياق المشهد من الفريم 0 */}
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 12,
              }}
            >
              {stageLabels.map((st, idx) => {
                const stNum = idx + 1;
                const isActive = activeStage === stNum;
                const isDone = activeStage > stNum;
                return (
                  <div
                    key={st.num}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 16,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 10,
                      backgroundColor: isActive
                        ? "#14213D"
                        : isDone
                          ? "rgba(21, 94, 59, 0.12)"
                          : "rgba(20, 33, 61, 0.06)",
                      border: `1.5px solid ${
                        isActive
                          ? "#8F6514"
                          : isDone
                            ? "#155E3B"
                            : "rgba(20, 33, 61, 0.10)"
                      }`,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: `"Alexandria", sans-serif`,
                        fontSize: 20,
                        fontWeight: 800,
                        color: isActive
                          ? "#EDC065"
                          : isDone
                            ? "#155E3B"
                            : "#5A6578",
                      }}
                    >
                      {st.num}
                    </span>
                    <span
                      style={{
                        fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                        fontSize: 22,
                        fontWeight: 700,
                        color: isActive
                          ? "#FAF8F4"
                          : isDone
                            ? "#155E3B"
                            : "#5A6578",
                      }}
                    >
                      {st.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                width: "100%",
                height: 8,
                borderRadius: 999,
                backgroundColor: "rgba(20, 33, 61, 0.09)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.round(railProgressPct)}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: "linear-gradient(90deg, #14213D 0%, #8F6514 100%)",
                }}
              />
            </div>
          </div>

          {/* مسرح بصري متبدّل يتغيّر مع كل نقطة لكسر رتابة البطاقات المكررة */}
          <div
            style={{
              width: "100%",
              minHeight: 410,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              opacity: interpolate(stageSpring, [0, 0.3, 1], [0.25, 1, 1]),
              transform: `translate3d(0, ${interpolate(stageSpring, [0, 1], [18, 0])}px, 0)`,
            }}
          >
            {activeStage === 0 && (
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-around",
                  alignItems: "center",
                  padding: "36px 16px",
                  borderTop: "2px solid rgba(20, 33, 61, 0.12)",
                  borderBottom: "2px solid rgba(20, 33, 61, 0.12)",
                }}
              >
                {[
                  { Icon: Award, label: "البكالوريا فقط" },
                  { Icon: Globe, label: "دراسة بالإنجليزية" },
                  { Icon: Wallet, label: "تكلفة اقتصادية" },
                ].map(({ Icon, label }, i) => (
                  <div
                    key={label}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    <div
                      style={{
                        width: 94,
                        height: 94,
                        borderRadius: "50%",
                        backgroundColor: i === 0 ? "#14213D" : "#FFFFFF",
                        border: "2.5px solid #8F6514",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 14px 28px rgba(20, 33, 61, 0.12)",
                      }}
                    >
                      <Icon
                        size={42}
                        color={i === 0 ? "#EDC065" : "#14213D"}
                        strokeWidth={2.2}
                      />
                    </div>
                    <span
                      style={{
                        fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                        fontSize: 25,
                        fontWeight: 800,
                        color: "#14213D",
                      }}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeStage === 1 && (
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 24,
                  padding: "20px 8px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 18,
                    width: "100%",
                  }}
                >
                  <div
                    style={{
                      padding: "18px 26px",
                      borderRadius: 22,
                      backgroundColor: "#FFFFFF",
                      border: "2px solid #8F6514",
                      boxShadow: "0 14px 30px rgba(20, 33, 61, 0.10)",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <Award size={36} color="#8F6514" strokeWidth={2.3} />
                    <span
                      style={{
                        fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                        fontSize: 32,
                        fontWeight: 800,
                        color: "#14213D",
                      }}
                    >
                      شهادة البكالوريا فقط
                    </span>
                  </div>

                  <span
                    style={{
                      fontFamily: `"Alexandria", sans-serif`,
                      fontSize: 40,
                      fontWeight: 900,
                      color: "#8F6514",
                    }}
                  >
                    ←
                  </span>

                  <div
                    style={{
                      padding: "18px 26px",
                      borderRadius: 22,
                      backgroundColor: "#14213D",
                      border: "2px solid #EDC065",
                      boxShadow: "0 16px 32px rgba(20, 33, 61, 0.22)",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <CheckCircle2 size={34} color="#6EE7B7" strokeWidth={2.5} />
                    <span
                      style={{
                        fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                        fontSize: 32,
                        fontWeight: 800,
                        color: "#FAF8F4",
                      }}
                    >
                      قبول مباشر
                    </span>
                  </div>
                </div>

                {/* عبارة الشطب السريع على التعقيدات الإضافية */}
                <div
                  style={{
                    position: "relative",
                    padding: "14px 32px",
                    borderRadius: 999,
                    backgroundColor: "rgba(21, 94, 59, 0.10)",
                    border: "1.5px solid #155E3B",
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                  }}
                >
                  <span
                    style={{
                      position: "relative",
                      fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                      fontSize: 27,
                      fontWeight: 700,
                      color: "#5A6578",
                    }}
                  >
                    امتحانات وتعقيدات إضافية
                    <svg
                      width="100%"
                      height="100%"
                      viewBox="0 0 280 40"
                      style={{
                        position: "absolute",
                        inset: 0,
                        pointerEvents: "none",
                      }}
                    >
                      <line
                        x1="4"
                        y1="22"
                        x2={4 + 272 * strikeComplexP}
                        y2="20"
                        stroke="#B91C1C"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <span
                    style={{
                      fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                      fontSize: 27,
                      fontWeight: 800,
                      color: "#155E3B",
                    }}
                  >
                    غير مطلوبة ✓
                  </span>
                </div>
              </div>
            )}

            {activeStage === 2 && (
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 20,
                  padding: "24px 10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "center",
                    gap: 22,
                  }}
                >
                  <span
                    dir="ltr"
                    style={{
                      fontFamily: `"Alexandria", sans-serif`,
                      fontSize: 108,
                      fontWeight: 900,
                      color: "#8F6514",
                      lineHeight: 0.95,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {engPct}%
                  </span>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      gap: 6,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                        fontSize: 42,
                        fontWeight: 800,
                        color: "#14213D",
                      }}
                    >
                      باللغة الإنجليزية
                    </span>
                    <span
                      style={{
                        fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                        fontSize: 26,
                        fontWeight: 600,
                        color: "#5A6578",
                      }}
                    >
                      مناهج طبية حديثة بالكامل
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    width: "84%",
                    height: 14,
                    borderRadius: 999,
                    backgroundColor: "rgba(20, 33, 61, 0.10)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${engPct}%`,
                      height: "100%",
                      borderRadius: 999,
                      background:
                        "linear-gradient(90deg, #14213D 0%, #C99732 100%)",
                    }}
                  />
                </div>
              </div>
            )}

            {activeStage === 3 && (
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 22,
                  padding: "16px 8px",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 20,
                    padding: "24px 28px",
                    borderTop: "2px solid rgba(143, 101, 20, 0.35)",
                    borderBottom: "2px solid rgba(143, 101, 20, 0.35)",
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      textAlign: "center",
                      fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                      fontSize: 34,
                      fontWeight: 800,
                      color: "#14213D",
                    }}
                  >
                    أقساط الدراسة
                  </div>
                  <span
                    style={{
                      fontFamily: `"Alexandria", sans-serif`,
                      fontSize: 42,
                      fontWeight: 900,
                      color: "#8F6514",
                    }}
                  >
                    +
                  </span>
                  <div
                    style={{
                      flex: 1,
                      textAlign: "center",
                      fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                      fontSize: 34,
                      fontWeight: 800,
                      color: "#14213D",
                    }}
                  >
                    تكلفة المعيشة
                  </div>
                </div>

                <div
                  style={{
                    padding: "18px 34px",
                    borderRadius: 22,
                    backgroundColor: "#14213D",
                    border: "2px solid #EDC065",
                    boxShadow: "0 18px 36px rgba(20, 33, 61, 0.22)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                      fontSize: 34,
                      fontWeight: 800,
                      color: "#EDC065",
                    }}
                  >
                    تناسب ميزانية العيلة
                  </span>
                  <span
                    style={{
                      fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                      fontSize: 25,
                      fontWeight: 700,
                      color: "#6EE7B7",
                    }}
                  >
                    تكلفة اقتصادية من غير ضغط مالي ✓
                  </span>
                </div>
              </div>
            )}
          </div>

          <LiveVoiceCueStrip
            cues={scene3Cues}
            sceneStartFrame={S3_START}
            mode="light"
          />
        </div>
      </ReelStage>
    </CrossfadeInWrap>
  );
};

/**
 * المشهد 4: الختام (36.17s - 42.50s | 1085 - 1275f)
 */
const Scene04CTA: React.FC = () => {
  return (
    <CrossfadeInWrap>
      <ReelStage
        themePreset="academic-navy"
        surface="dark"
        concentricRings={true}
        chromeMode="clean"
        overlay={{
          mode: "dark",
          grainOpacity: 0.03,
        }}
      >
        <CommentToDMCTA
          mode="dark"
          keyword="كازاخستان"
          commentPrompt="اكتب الكلمة في التعليقات"
          title="يوصلك الدليل الكامل"
          subtitle="اكتب كازاخستان بالتعليقات ليوصلك ملف الجامعات والأقساط على الخاص"
          dmBadgeText="رسالة على الخاص • رابط الدليل ✓"
          accountHandle="@alhilal.education"
          startFrame={0}
          typeStartFrame={Math.round(36.6 * FPS) - S4_START}
          framesPerChar={3}
          heartTapFrame={Math.round(38.65 * FPS) - S4_START}
          dmBadgeFrame={Math.round(39.4 * FPS) - S4_START}
          width={912}
        />
      </ReelStage>
    </CrossfadeInWrap>
  );
};

export const Video02: React.FC = () => {
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: "#0B1221" }}>
        {/* التعليق الصوتي الماستر الموحد (Male Influencer - القبول بالبكالوريا فقط) */}
        <Audio
          src={asset("assets/generated/video_02/audio/full_voiceover.mp3")}
          volume={1}
        />

        {/* فرشة موسيقية آلية متصلة تحت Auto-Ducking بدون Silence Cuts مع Fade Out 0.85s */}
        <SmartMusicBed
          src="music/upbeat_2.mp3"
          baseDb={-26}
          duckDb={-5}
          speechRangesSec={SPEECH_RANGES_SEC}
          silenceCuts={[]}
          totalFrames={VIDEO02_FRAMES}
        />

        {/* مؤثرات Dry Micro-Foley SFX (< 0.1s @ -20 dB) محصورة في النقاط البصرية المحددة فقط */}
        {SFX_CUES.map((cue, idx) => (
          <Sequence
            key={`${cue.src}-${idx}`}
            from={Math.round(cue.atSec * FPS)}
            durationInFrames={Math.max(4, Math.ceil(cue.durSec * FPS))}
          >
            <Audio src={asset(cue.src)} volume={cue.volume} />
          </Sequence>
        ))}

        {/* المشاهد الـ 4 المتصلة بانتقال Crossfade ناعم بدون فريمات ميتة */}
        <Sequence from={0} durationInFrames={S1_END + XFADE}>
          <Scene01Hook />
        </Sequence>

        <Sequence
          from={S2_START}
          durationInFrames={S2_END - S2_START + XFADE}
        >
          <Scene02ObjectionBreak />
        </Sequence>

        <Sequence
          from={S3_START}
          durationInFrames={S3_END - S3_START + XFADE}
        >
          <Scene03WhyKazakhstan />
        </Sequence>

        <Sequence from={S4_START} durationInFrames={VIDEO02_FRAMES - S4_START}>
          <Scene04CTA />
        </Sequence>
      </AbsoluteFill>
    </FontGate>
  );
};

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
  CheckCircle2,
  FileCheck2,
  GraduationCap,
  Home,
  Plane,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { asset } from "../assets";
import { BrandLogo } from "../components/BrandLogo";
import { FontGate } from "../components/FontLoader";
import { ReelStage } from "../components/ReelStage";
import { SmartMusicBed } from "../components/SmartMusicBed";
import {
  BlurSnapTransition,
  CommentToDMCTA,
  DocumentFolderSVG,
  GeoRouteSVG,
  IrisPortalReveal,
  KineticHeader,
  PerspectiveCard3D,
  WordPopCaptions,
  WordPopCue,
} from "../components/v2";
import { BRAND_EASES, clamp01 } from "../lib/motion";

const FPS = 30;
const ARABIC_FONT = '"IBM Plex Sans Arabic", "Alexandria", sans-serif';

// ===== حدود المشاهد المتزامنة بدقة مع timestamps.json (48.46s + هامش 0.74s) =====
const S1_END = 338; // 11.27s
const S2_START = 338;
const S2_END = 718; // 23.93s
const S3_START = 718;
const S3_END = 1010; // 33.67s
const S4_START = 1010;
const S4_END = 1271; // 42.37s
const S5_START = 1271;
export const VIDEO03_FRAMES = 1476; // 49.20s @ 30fps

const SPEECH_RANGES_SEC: [number, number][] = [
  [0.0, 10.98],
  [11.52, 23.64],
  [24.2, 33.68],
  [33.68, 42.36],
  [42.36, 48.42],
];

type TieredSfxCue = {
  src: string;
  atFrame: number;
  volume: number;
  durFrames: number;
};

// مؤثرات صوتية متزامنة مع كل حركة كاميرا، نبضة نص، ختم، وانتقال سريع:
const SFX_CUES: TieredSfxCue[] = [
  // المشهد 1: Sub-Bass + نبضات الهوك + خطوات 1..4
  { src: "sfx/sub_thump.mp3", atFrame: 0, volume: 0.65, durFrames: 12 },
  { src: "sfx/ov_soft_pop_1.mp3", atFrame: Math.round(4.12 * FPS), volume: 0.62, durFrames: 8 },
  { src: "sfx/ov_whoosh_1.mp3", atFrame: Math.round(5.0 * FPS), volume: 0.55, durFrames: 10 },
  { src: "sfx/wheel_tick.mp3", atFrame: Math.round(5.1 * FPS), volume: 0.5, durFrames: 5 },
  { src: "sfx/wheel_tick.mp3", atFrame: Math.round(6.1 * FPS), volume: 0.5, durFrames: 5 },
  { src: "sfx/wheel_tick.mp3", atFrame: Math.round(7.4 * FPS), volume: 0.5, durFrames: 5 },
  { src: "sfx/wheel_tick.mp3", atFrame: Math.round(8.68 * FPS), volume: 0.54, durFrames: 5 },

  // المشهد 2: Whip انتقال + طيران البطاقات 3D + بوابة القبول + ختم القبول
  { src: "sfx/ov_whoosh_2.mp3", atFrame: S2_START - 4, volume: 0.58, durFrames: 10 },
  { src: "sfx/sub_thump.mp3", atFrame: S2_START, volume: 0.58, durFrames: 10 },
  { src: "sfx/ov_soft_pop_2.mp3", atFrame: Math.round(13.2 * FPS), volume: 0.55, durFrames: 8 },
  { src: "sfx/ov_soft_pop_1.mp3", atFrame: Math.round(15.2 * FPS), volume: 0.55, durFrames: 8 },
  { src: "sfx/ov_whoosh_1.mp3", atFrame: Math.round(17.5 * FPS), volume: 0.52, durFrames: 10 },
  { src: "sfx/stamp_impact.mp3", atFrame: Math.round(20.24 * FPS), volume: 0.62, durFrames: 12 },
  { src: "sfx/ov_notification_chime_1.mp3", atFrame: Math.round(20.38 * FPS), volume: 0.5, durFrames: 14 },

  // المشهد 3: انتقال + تجميع الملف + Riser + ختم الفيزا بقوة
  { src: "sfx/ov_whoosh_2.mp3", atFrame: S3_START - 4, volume: 0.58, durFrames: 10 },
  { src: "sfx/sub_thump.mp3", atFrame: S3_START, volume: 0.58, durFrames: 10 },
  { src: "sfx/ov_soft_pop_1.mp3", atFrame: Math.round(25.2 * FPS), volume: 0.52, durFrames: 8 },
  { src: "sfx/short_riser.mp3", atFrame: Math.round(29.9 * FPS), volume: 0.56, durFrames: 18 },
  { src: "sfx/stamp_impact.mp3", atFrame: Math.round(30.56 * FPS), volume: 0.72, durFrames: 12 },
  { src: "sfx/sub_thump.mp3", atFrame: Math.round(30.56 * FPS), volume: 0.68, durFrames: 10 },

  // المشهد 4: انتقال + انطلاق مسار الطيران + وصول المطار والسكن
  { src: "sfx/ov_whoosh_1.mp3", atFrame: S4_START - 4, volume: 0.58, durFrames: 10 },
  { src: "sfx/sub_thump.mp3", atFrame: S4_START, volume: 0.6, durFrames: 10 },
  { src: "sfx/ov_soft_pop_2.mp3", atFrame: Math.round(36.42 * FPS), volume: 0.55, durFrames: 8 },
  { src: "sfx/ov_whoosh_2.mp3", atFrame: Math.round(37.9 * FPS), volume: 0.52, durFrames: 10 },
  { src: "sfx/ov_notification_chime_2.mp3", atFrame: Math.round(39.84 * FPS), volume: 0.55, durFrames: 14 },

  // المشهد 5: انتقال الختام + كتابة الكلمة + إرسال الدليل
  { src: "sfx/ov_whoosh_1.mp3", atFrame: S5_START - 4, volume: 0.58, durFrames: 10 },
  { src: "sfx/sub_thump.mp3", atFrame: S5_START, volume: 0.58, durFrames: 10 },
  { src: "sfx/click.mp3", atFrame: Math.round(45.5 * FPS), volume: 0.52, durFrames: 5 },
  { src: "sfx/ov_notification_chime_1.mp3", atFrame: Math.round(46.3 * FPS), volume: 0.55, durFrames: 14 },
];

/**
 * المشهد 1: هوك تايبوغرافي ضخم + بوابة أستانا + عداد الـ 4 خطوات المتسارع (0.00s - 11.27s)
 */
const Scene01KineticHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // حركة كاميرا متعددة المراحل كل ~2.5 ثانية (محكومة داخل الهوامش الآمنة)
  const zoomA = interpolate(frame, [0, 124], [1.0, 1.045], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const punchHold = BRAND_EASES.expoOut(clamp01((frame - Math.round(4.12 * FPS)) / 10));
  const zoomB = interpolate(frame, [152, S1_END], [0, 0.025], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camScale = zoomA + punchHold * 0.015 + zoomB;
  const camX = interpolate(frame, [0, 150, S1_END], [-10, 12, -6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camY = interpolate(frame, [0, S1_END], [8, -8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // تبديل من الهوك الأول (0..5.0s) إلى لوحة الخطوات الأربع (5.0s..11.27s)
  const phase2P = BRAND_EASES.expoOut(clamp01((sec - 4.95) / 0.45));
  const phase1Opacity = 1 - phase2P;

  const hook1Spring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.85 },
  });
  const reliefSpring = spring({
    frame: Math.max(0, frame - Math.round(4.12 * FPS)),
    fps,
    config: { damping: 13, stiffness: 220, mass: 0.65 },
  });

  const num4Spring = spring({
    frame: Math.max(0, frame - Math.round(5.05 * FPS)),
    fps,
    config: { damping: 12, stiffness: 180, mass: 0.8 },
  });

  const stepTriggers = [5.1, 6.1, 7.4, 8.68];
  const stepItems = [
    { num: "01", label: "تجهيز الأوراق" },
    { num: "02", label: "القبول الجامعي" },
    { num: "03", label: "ملف الفيزا" },
    { num: "04", label: "المطار والسكن" },
  ];

  const cues: WordPopCue[] = [
    { startSec: 0.0, endSec: 2.2, text: "معقول تخلص بكالوريا سورية" },
    { startSec: 2.2, endSec: 4.12, text: "وتضل محتار من وين تبلش؟" },
    { startSec: 4.12, endSec: 5.08, text: "لا تشيل هم!" },
    { startSec: 5.08, endSec: 8.68, text: "لو كنت مكانك اليوم هي أربع خطوات بالضبط" },
    { startSec: 8.68, endSec: 11.27, text: "بتاخدك لجامعتك بكازاخستان" },
  ];

  return (
    <BlurSnapTransition durationInFrames={S1_END} enableEnter={false} enableExit={true}>
      <ReelStage
        themePreset="academic-navy"
        surface="dark"
        concentricRings={true}
        showChrome={false}
        applySafePadding={false}
      >
        <AbsoluteFill
          style={{
            direction: "rtl",
            fontFamily: ARABIC_FONT,
            transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
            transformOrigin: "center center",
          }}
        >
          {/* خلفية صورة أستانا بعمق سينمائي متحرك */}
          <AbsoluteFill
            style={{
              opacity: interpolate(frame, [0, 18], [0, 0.28], { extrapolateRight: "clamp" }),
              transform: `scale(${interpolate(frame, [0, S1_END], [1.15, 1.28])}) translateY(${interpolate(
                frame,
                [0, S1_END],
                [-12, 22],
              )}px)`,
              filter: "saturate(0.85) contrast(1.08)",
            }}
          >
            <Img
              src={asset("brand-media/astana_bayterek.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(circle at 50% 38%, rgba(16,27,51,0.55) 0%, rgba(11,20,38,0.92) 72%, rgba(8,14,28,0.98) 100%)",
            }}
          />

          {/* المرحلة الأولى (0 - 5.0s): تايبوغرافي حركي ضخم للهوك */}
          <AbsoluteFill
            style={{
              opacity: phase1Opacity,
              transform: `scale(${interpolate(phase2P, [0, 1], [1, 0.92])}) translateY(${interpolate(
                phase2P,
                [0, 1],
                [0, -40],
              )}px)`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 70px 140px",
              gap: 28,
            }}
          >
            <div
              style={{
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "#EDC065",
                opacity: interpolate(hook1Spring, [0, 1], [0, 1]),
                transform: `translateY(${interpolate(hook1Spring, [0, 1], [24, 0])}px)`,
              }}
            >
              لطلاب البكالوريا السورية • كازاخستان 2026
            </div>

            <div
              style={{
                fontSize: 94,
                fontWeight: 900,
                lineHeight: 1.08,
                textAlign: "center",
                color: "#FAF8F4",
                textShadow: "0 12px 40px rgba(0,0,0,0.65)",
                transform: `scale(${interpolate(hook1Spring, [0, 1], [1.18, 1])})`,
              }}
            >
              محتار من وين
              <br />
              <span style={{ color: "#EDC065" }}>تبلّش طريقك؟</span>
            </div>

            {sec >= 4.05 && (
              <div
                style={{
                  marginTop: 12,
                  fontSize: 66,
                  fontWeight: 900,
                  color: "#101B33",
                  background: "linear-gradient(135deg, #F6D88C 0%, #EDC065 100%)",
                  padding: "16px 46px",
                  borderRadius: 999,
                  boxShadow: "0 16px 48px rgba(237, 192, 101, 0.42)",
                  transform: `scale(${interpolate(reliefSpring, [0, 1], [0.5, 1])}) rotate(${interpolate(
                    reliefSpring,
                    [0, 1],
                    [-6, 0],
                  )}deg)`,
                  opacity: interpolate(reliefSpring, [0, 0.3, 1], [0, 1, 1]),
                }}
              >
                لا تشيل هم!
              </div>
            )}
          </AbsoluteFill>

          {/* المرحلة الثانية (5.0s - 11.27s): بوابة أستانا + الرقم العملاق 4 + خطوات متتابعة */}
          {sec >= 4.95 && (
            <AbsoluteFill
              style={{
                opacity: phase2P,
                padding: "145px 64px 275px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              {/* رأس ديناميكي مع الرقم العملاق 4 */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 28,
                  width: "100%",
                }}
              >
                <div
                  style={{
                    fontSize: 168,
                    fontWeight: 900,
                    lineHeight: 0.85,
                    color: "#EDC065",
                    textShadow: "0 16px 46px rgba(237,192,101,0.35)",
                    transform: `scale(${interpolate(num4Spring, [0, 1], [2.1, 1])})`,
                  }}
                >
                  4
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 56, fontWeight: 900, color: "#FAF8F4", lineHeight: 1.12 }}>
                    خطوات بالضبط
                  </div>
                  <div style={{ fontSize: 34, fontWeight: 600, color: "rgba(250,248,244,0.78)" }}>
                    توصلك لجامعتك بكازاخستان
                  </div>
                </div>
              </div>

              {/* بوابة دائرية نابضة لبرج أستانا */}
              <IrisPortalReveal
                startFrame={Math.round(5.1 * FPS)}
                durationFrames={26}
                borderRadius={34}
                ringColor="rgba(237, 192, 101, 0.55)"
                style={{ width: 880, height: 420 }}
              >
                <Img
                  src={asset("brand-media/astana_bayterek.jpg")}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${interpolate(frame, [152, S1_END], [1.08, 1.22])})`,
                  }}
                />
                <AbsoluteFill
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 42%, rgba(12, 20, 40, 0.88) 100%)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: 20,
                    right: 26,
                    fontSize: 28,
                    fontWeight: 800,
                    color: "#EDC065",
                  }}
                >
                  أستانا • كازاخستان 🇰🇿
                </div>
              </IrisPortalReveal>

              {/* نبض الخطوات الأربع مع الصوت */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                  width: "100%",
                }}
              >
                {stepItems.map((item, idx) => {
                  const active = sec >= stepTriggers[idx];
                  const pop = spring({
                    frame: Math.max(0, frame - Math.round(stepTriggers[idx] * FPS)),
                    fps,
                    config: { damping: 13, stiffness: 210, mass: 0.7 },
                  });
                  const s = active ? interpolate(pop, [0, 1], [0.8, 1]) : 0.94;
                  return (
                    <div
                      key={item.num}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                        padding: "16px 22px",
                        borderRadius: 22,
                        background: active
                          ? "linear-gradient(135deg, rgba(237,192,101,0.22) 0%, rgba(237,192,101,0.08) 100%)"
                          : "rgba(255,255,255,0.04)",
                        border: active
                          ? "1.5px solid rgba(237,192,101,0.75)"
                          : "1px solid rgba(255,255,255,0.12)",
                        transform: `scale(${s})`,
                        opacity: active ? 1 : 0.45,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 30,
                          fontWeight: 900,
                          color: active ? "#EDC065" : "rgba(255,255,255,0.5)",
                        }}
                      >
                        {item.num}
                      </span>
                      <span
                        style={{
                          fontSize: 30,
                          fontWeight: 800,
                          color: "#FAF8F4",
                        }}
                      >
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </AbsoluteFill>
          )}

          {/* شعار الهلال في الأعلى بشكل خفيف وأنيق */}
          <div style={{ position: "absolute", top: 44, left: 48, opacity: 0.85 }}>
            <BrandLogo variant="emblem" light={true} size={48} />
          </div>
        </AbsoluteFill>

        {/* كابشن ريلز كلمة بكلمة بدون أي صناديق (خارج حركة الكاميرا ليبقى ثابت القراءة) */}
        <WordPopCaptions cues={cues} mode="dark" bottom={115} />
      </ReelStage>
    </BlurSnapTransition>
  );
};

/**
 * المشهد 2: بطاقات أوراق ثلاثية الأبعاد تتحول إلى نافذة القبول الجامعي الرسمي (11.27s - 23.93s)
 */
const Scene02DocsAndAcceptance: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = (S2_START + frame) / fps;
  const dur = S2_END - S2_START;

  // كاميرا: بان أفقي أثناء استعراض الأوراق ثم زوم حاد على نافذة القبول عند 17.5s
  const camX = interpolate(frame, [0, 185, dur], [18, -14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const portalZoom = BRAND_EASES.expoOut(clamp01((absSec - 17.5) / 0.8)) * 0.025;
  const sealImpact = BRAND_EASES.expoOut(clamp01((absSec - 20.24) / 0.35)) * 0.02;
  const camScale =
    interpolate(frame, [0, dur], [1.0, 1.025], { extrapolateRight: "clamp" }) +
    portalZoom +
    sealImpact;

  // انتقال داخلي بين اللقطة A (الأوراق 3D) واللقطة B (بوابة القبول الرسمي) عند 17.5s
  const showPortalP = BRAND_EASES.expoOut(clamp01((absSec - 17.4) / 0.45));

  // تقدم شريط التحميل داخل البوابة من 17.8s إلى 20.24s
  const progressPct = Math.round(
    interpolate(absSec, [17.8, 20.2], [12, 100], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  const sealSpring = spring({
    frame: Math.max(0, Math.round((absSec - 20.24) * fps)),
    fps,
    config: { damping: 11, stiffness: 230, mass: 0.7 },
  });

  const cues: WordPopCue[] = [
    { startSec: 0.25, endSec: 3.1, text: "أول شيء بتجهّز أوراقك الأساسية" },
    { startSec: 3.1, endSec: 6.2, text: "شهادة البكالوريا السورية وجواز السفر" },
    { startSec: 6.2, endSec: 9.0, text: "بعدين بنقدّم على الجامعة المناسبة" },
    { startSec: 9.0, endSec: 12.6, text: "وبيطلع القبول الجامعي الرسمي باسمك بكل سهولة" },
  ];

  return (
    <BlurSnapTransition durationInFrames={dur} enableEnter={true} enableExit={true}>
      <ReelStage
        themePreset="campus-warm"
        surface="light"
        showChrome={false}
        applySafePadding={false}
      >
        <AbsoluteFill
          style={{
            direction: "rtl",
            fontFamily: ARABIC_FONT,
            transform: `translateX(${camX}px) scale(${camScale})`,
            transformOrigin: "center center",
          }}
        >
          <div style={{ padding: "135px 60px 0" }}>
            <KineticHeader
              eyebrow="الخطوتان 01 & 02 • التقديم الرسمي"
              lines={[
                { text: "من أوراقك" },
                { text: "إلى قبولك الجامعي", highlight: "قبولك الجامعي" },
              ]}
              align="start"
              mode="light"
              startFrame={4}
            />
          </div>

          {/* اللقطة A: بطاقتا الشهادة والجواز بزاوية 3D حية */}
          <AbsoluteFill
            style={{
              top: 470,
              padding: "0 64px",
              opacity: 1 - showPortalP,
              transform: `translateY(${interpolate(showPortalP, [0, 1], [0, -50])}px) scale(${interpolate(
                showPortalP,
                [0, 1],
                [1, 0.9],
              )})`,
              display: "flex",
              flexDirection: "column",
              gap: 32,
            }}
          >
            <PerspectiveCard3D
              mode="light"
              rotateX={2.5}
              rotateY={-4}
              startFrame={Math.round((13.0 - S2_START / fps) * fps)}
              padding="34px 36px"
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                  <div
                    style={{
                      width: 78,
                      height: 78,
                      borderRadius: 22,
                      background: "linear-gradient(135deg, #14213D 0%, #243B6B 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#EDC065",
                    }}
                  >
                    <GraduationCap size={40} />
                  </div>
                  <div>
                    <div style={{ fontSize: 38, fontWeight: 900, color: "#14213D" }}>
                      شهادة البكالوريا السورية
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 600, color: "#5A6578", marginTop: 4 }}>
                      مصدّقة ومترجمة أصولاً
                    </div>
                  </div>
                </div>
                <CheckCircle2 size={44} color="#15803D" />
              </div>
            </PerspectiveCard3D>

            <PerspectiveCard3D
              mode="light"
              rotateX={-2.2}
              rotateY={4.2}
              startFrame={Math.round((15.0 - S2_START / fps) * fps)}
              padding="34px 36px"
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                  <div
                    style={{
                      width: 78,
                      height: 78,
                      borderRadius: 22,
                      background: "linear-gradient(135deg, #EDC065 0%, #D4A13E 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#14213D",
                    }}
                  >
                    <FileCheck2 size={40} />
                  </div>
                  <div>
                    <div style={{ fontSize: 38, fontWeight: 900, color: "#14213D" }}>
                      جواز السفر ساري المفعول
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 600, color: "#5A6578", marginTop: 4 }}>
                      جاهز للتقديم الفوري بالجامعة
                    </div>
                  </div>
                </div>
                <CheckCircle2 size={44} color="#15803D" />
              </div>
            </PerspectiveCard3D>
          </AbsoluteFill>

          {/* اللقطة B: نافذة بوابة القبول الجامعي الرسمي (17.4s -> 23.93s) */}
          {absSec >= 17.35 && (
            <AbsoluteFill
              style={{
                top: 475,
                padding: "0 64px",
                opacity: showPortalP,
                transform: `translateY(${interpolate(showPortalP, [0, 1], [60, 0])}px) scale(${interpolate(
                  showPortalP,
                  [0, 1],
                  [0.92, 1],
                )})`,
              }}
            >
              <PerspectiveCard3D mode="dark" rotateX={2} rotateY={-2.5} startFrame={0} padding="38px 36px">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Sparkles size={28} color="#EDC065" />
                    <span style={{ fontSize: 26, fontWeight: 700, color: "#EDC065" }}>
                      بوابة القبول الجامعي • كازاخستان
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: 700,
                      padding: "6px 16px",
                      borderRadius: 999,
                      background: "rgba(237,192,101,0.16)",
                      color: "#EDC065",
                    }}
                  >
                    {progressPct}%
                  </span>
                </div>

                {/* شريط تقدم حيّ */}
                <div
                  style={{
                    width: "100%",
                    height: 16,
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.12)",
                    overflow: "hidden",
                    marginBottom: 30,
                  }}
                >
                  <div
                    style={{
                      width: `${progressPct}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: "linear-gradient(90deg, #EDC065 0%, #22C55E 100%)",
                    }}
                  />
                </div>

                <div style={{ fontSize: 34, fontWeight: 800, color: "#FAF8F4", marginBottom: 26 }}>
                  طلب التسجيل الجامعي الرسمي
                </div>

                {/* ختم القبول الجامعي */}
                {absSec >= 20.2 && (
                  <div
                    style={{
                      padding: "24px 28px",
                      borderRadius: 22,
                      background: "linear-gradient(135deg, #166534 0%, #15803D 100%)",
                      border: "2px solid #86EFAC",
                      boxShadow: "0 18px 42px rgba(21, 128, 61, 0.45)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 16,
                      transform: `scale(${interpolate(sealSpring, [0, 1], [1.45, 1])}) rotate(${interpolate(
                        sealSpring,
                        [0, 1],
                        [-4, 0],
                      )}deg)`,
                    }}
                  >
                    <CheckCircle2 size={40} color="#FFFFFF" />
                    <span style={{ fontSize: 36, fontWeight: 900, color: "#FFFFFF" }}>
                      صدر القبول الجامعي الرسمي باسمك ✓
                    </span>
                  </div>
                )}
              </PerspectiveCard3D>
            </AbsoluteFill>
          )}
        </AbsoluteFill>

        <WordPopCaptions cues={cues} mode="light" bottom={125} />
      </ReelStage>
    </BlurSnapTransition>
  );
};

/**
 * المشهد 3: تجميع ملف الفيزا داخل حافظة 3D وختم الجاهزية الصادم (23.93s - 33.67s)
 */
const Scene03VisaAssembly: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = S3_END - S3_START;

  // كاميرا تقترب تدريجياً ثم ترتد بقوة عند لحظة الختم (30.56s)
  const stampFrame = Math.round(30.56 * FPS) - S3_START;
  const baseScale = interpolate(frame, [0, stampFrame], [1.0, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stampPop =
    frame >= stampFrame
      ? interpolate(frame - stampFrame, [0, 5, 14], [0.09, -0.02, 0.04], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const shakeX =
    frame >= stampFrame && frame < stampFrame + 6
      ? Math.sin((frame - stampFrame) * 2.4) * 7
      : 0;

  const mergeStartFrame = Math.round(25.2 * FPS) - S3_START;
  const badgeSpring = spring({
    frame: Math.max(0, frame - stampFrame),
    fps,
    config: { damping: 10, stiffness: 260, mass: 0.65 },
  });

  const cues: WordPopCue[] = [
    { startSec: 0.27, endSec: 3.1, text: "الخطوة الثالثة هي الأهم للأهل" },
    { startSec: 3.1, endSec: 6.4, text: "ملف فيزا الدراسة بإشرافنا بالكامل" },
    { startSec: 6.4, endSec: 9.7, text: "لحتى تسافر وأنت وأهلك مطمئنين عالآخر" },
  ];

  return (
    <BlurSnapTransition durationInFrames={dur} enableEnter={true} enableExit={true}>
      <ReelStage
        themePreset="academic-navy"
        surface="dark"
        concentricRings={true}
        showChrome={false}
        applySafePadding={false}
      >
        <AbsoluteFill
          style={{
            direction: "rtl",
            fontFamily: ARABIC_FONT,
            transform: `translateX(${shakeX}px) scale(${baseScale + stampPop})`,
            transformOrigin: "center center",
          }}
        >
          <div style={{ padding: "135px 60px 0" }}>
            <KineticHeader
              eyebrow="الخطوة 03 • الأهم لراحة الأهل"
              lines={[
                { text: "ملف الفيزا" },
                { text: "بإشرافنا الكامل", highlight: "بإشرافنا الكامل" },
              ]}
              align="start"
              mode="dark"
              startFrame={4}
            />
          </div>

          <AbsoluteFill
            style={{
              top: 470,
              alignItems: "center",
              justifyContent: "flex-start",
              padding: "0 70px",
              gap: 36,
            }}
          >
            <PerspectiveCard3D mode="dark" rotateX={3} rotateY={-3.5} startFrame={6} padding="48px 36px">
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
                <div
                  style={{
                    width: 480,
                    height: 270,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: "scale(1.35)",
                  }}
                >
                  <DocumentFolderSVG
                    mergeStartFrame={mergeStartFrame}
                    stampFrame={stampFrame}
                    stampLabel="ملف الفيزا جاهز ✓"
                    mode="dark"
                  />
                </div>

                {frame >= stampFrame && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      padding: "18px 34px",
                      borderRadius: 999,
                      background: "linear-gradient(135deg, #EDC065 0%, #D9A744 100%)",
                      color: "#101B33",
                      fontSize: 34,
                      fontWeight: 900,
                      boxShadow: "0 18px 42px rgba(237,192,101,0.4)",
                      transform: `scale(${interpolate(badgeSpring, [0, 1], [1.35, 1])})`,
                    }}
                  >
                    <ShieldCheck size={34} />
                    <span>تجهيز كامل قبل السفر 100%</span>
                  </div>
                )}
              </div>
            </PerspectiveCard3D>
          </AbsoluteFill>
        </AbsoluteFill>

        <WordPopCaptions cues={cues} mode="dark" bottom={125} />
      </ReelStage>
    </BlurSnapTransition>
  );
};

/**
 * المشهد 4: مسار طيران جغرافي متحرك ثم بوابة الوصول للمطار والسكن (33.67s - 42.37s)
 */
const Scene04FlightAndArrival: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = (S4_START + frame) / fps;
  const dur = S4_END - S4_START;

  // انتقال داخلي عند 38.00s من الخريطة الجوية إلى بوابة الوصول والحرم الجامعي
  const arrivalP = BRAND_EASES.expoOut(clamp01((absSec - 37.9) / 0.45));

  const camX = interpolate(frame, [0, 125, dur], [22, -22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camScale = interpolate(frame, [0, dur], [1.0, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pin1P = spring({
    frame: Math.max(0, Math.round((absSec - 36.42) * fps)),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.7 },
  });
  const pin2P = spring({
    frame: Math.max(0, Math.round((absSec - 39.84) * fps)),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.7 },
  });

  const cues: WordPopCue[] = [
    { startSec: 0.0, endSec: 4.1, text: "والخطوة الرابعة من المطار للسكن" },
    { startSec: 4.1, endSec: 8.7, text: "فريقنا بيستقبلك وبيأمنلك السكن الجامعي من أول يوم" },
  ];

  return (
    <BlurSnapTransition durationInFrames={dur} enableEnter={true} enableExit={true}>
      <ReelStage
        themePreset="campus-warm"
        surface="light"
        showChrome={false}
        applySafePadding={false}
      >
        <AbsoluteFill
          style={{
            direction: "rtl",
            fontFamily: ARABIC_FONT,
            transform: `translateX(${camX}px) scale(${camScale})`,
            transformOrigin: "center center",
          }}
        >
          <div style={{ padding: "135px 60px 0" }}>
            <KineticHeader
              eyebrow="الخطوة 04 • لحظة الوصول"
              lines={[
                { text: "من المطار" },
                { text: "إلى سكنك الجامعي", highlight: "سكنك الجامعي" },
              ]}
              align="start"
              mode="light"
              startFrame={4}
            />
          </div>

          {/* اللقطة A: خريطة المسار الجغرافي المتحرك */}
          <AbsoluteFill
            style={{
              top: 470,
              padding: "0 48px",
              opacity: 1 - arrivalP,
              transform: `scale(${interpolate(arrivalP, [0, 1], [1, 0.92])})`,
            }}
          >
            <PerspectiveCard3D mode="light" rotateX={2} rotateY={-2} startFrame={4} padding="26px 20px">
              <GeoRouteSVG
                nodes={[
                  { id: "syria", label: "سوريا", sublabel: "انطلاق الرحلة" },
                  { id: "transit", label: "استقبال المطار", sublabel: "فريق الهلال" },
                  { id: "kz", label: "كازاخستان", sublabel: "السكن الجامعي" },
                ]}
                startFrame={8}
                endFrame={115}
                mode="light"
              />
            </PerspectiveCard3D>
          </AbsoluteFill>

          {/* اللقطة B: صورة الحرم الجامعي + شارات الوصول العائمة */}
          {absSec >= 37.85 && (
            <AbsoluteFill
              style={{
                top: 440,
                padding: "0 60px",
                opacity: arrivalP,
                transform: `translateY(${interpolate(arrivalP, [0, 1], [50, 0])}px)`,
                display: "flex",
                flexDirection: "column",
                gap: 24,
              }}
            >
              <IrisPortalReveal
                startFrame={Math.round((37.9 - S4_START / fps) * fps)}
                durationFrames={22}
                borderRadius={32}
                ringColor="rgba(20, 33, 61, 0.25)"
                style={{ width: 960, height: 500 }}
              >
                <Img
                  src={asset("brand-media/campus_editorial.jpg")}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${interpolate(frame, [120, dur], [1.05, 1.18])})`,
                  }}
                />
                <AbsoluteFill
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 48%, rgba(20, 33, 61, 0.85) 100%)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: 24,
                    right: 28,
                    fontSize: 32,
                    fontWeight: 900,
                    color: "#FAF8F4",
                  }}
                >
                  استقرار وأمان من أول يوم ✨
                </div>
              </IrisPortalReveal>

              <div style={{ display: "flex", gap: 18, justifyContent: "center" }}>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 12,
                    padding: "20px 22px",
                    borderRadius: 22,
                    background: "#14213D",
                    color: "#FAF8F4",
                    fontSize: 30,
                    fontWeight: 800,
                    transform: `scale(${interpolate(pin1P, [0, 1], [0.85, 1])})`,
                  }}
                >
                  <Plane size={30} color="#EDC065" />
                  <span>استقبال من المطار</span>
                </div>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 12,
                    padding: "20px 22px",
                    borderRadius: 22,
                    background: "#15803D",
                    color: "#FFFFFF",
                    fontSize: 30,
                    fontWeight: 800,
                    transform: `scale(${interpolate(pin2P, [0, 1], [0.78, 1])})`,
                  }}
                >
                  <Home size={30} />
                  <span>سكن جامعي جاهز</span>
                </div>
              </div>
            </AbsoluteFill>
          )}
        </AbsoluteFill>

        <WordPopCaptions cues={cues} mode="light" bottom={125} />
      </ReelStage>
    </BlurSnapTransition>
  );
};

/**
 * المشهد 5: ختام تفاعلي حيّ Comment-to-DM (42.37s - 49.20s)
 */
const Scene05InteractiveCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = VIDEO03_FRAMES - S5_START;

  const camScale = interpolate(frame, [0, dur], [1.0, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cues: WordPopCue[] = [
    { startSec: 0.0, endSec: 2.9, text: "احفظ الفيديو وشاركنا حلمك بالتعليقات" },
    { startSec: 2.9, endSec: 6.2, text: "واكتب كلمة كازاخستان لتوصلك التفاصيل فوراً" },
  ];

  return (
    <BlurSnapTransition durationInFrames={dur} enableEnter={true} enableExit={false}>
      <ReelStage
        themePreset="academic-navy"
        surface="dark"
        concentricRings={true}
        showChrome={false}
        applySafePadding={false}
      >
        <AbsoluteFill
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: 140,
            transform: `scale(${camScale})`,
            transformOrigin: "center center",
          }}
        >
          <CommentToDMCTA
            keyword="كازاخستان"
            commentPrompt="اكتب في التعليقات"
            title="توصلك كل التفاصيل فوراً"
            subtitle="ملف الجامعات المعترف بها + الأقساط + خطوات التسجيل"
            dmBadgeText="DM • LINK ✓ تم إرسال الدليل"
            startFrame={4}
            typeStartFrame={Math.round(2.5 * FPS)}
            framesPerChar={3}
            mode="dark"
            companyName="شركة الهلال التعليمية"
            accountHandle="@alhilal.education"
            width={880}
          />
        </AbsoluteFill>

        <WordPopCaptions cues={cues} mode="dark" bottom={95} fontSize={40} />
      </ReelStage>
    </BlurSnapTransition>
  );
};

export const Video03: React.FC = () => {
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: "#101B33" }}>
        {/* التعليق الصوتي الرئيسي المتصل المعتمد (48.46s) */}
        <Audio
          src={asset("assets/generated/video_03/audio/full_voiceover.mp3")}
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
          totalFrames={VIDEO03_FRAMES}
        />

        {/* مؤثرات صوتية متزامنة مع كل حركة وختم وانتقال */}
        {SFX_CUES.map((cue, idx) => (
          <Sequence
            key={`${cue.src}-${cue.atFrame}-${idx}`}
            from={Math.max(0, cue.atFrame)}
            durationInFrames={cue.durFrames}
          >
            <Audio src={asset(cue.src)} volume={cue.volume} />
          </Sequence>
        ))}

        {/* المشهد 1: 0 - 338 */}
        <Sequence from={0} durationInFrames={S1_END}>
          <Scene01KineticHook />
        </Sequence>

        {/* المشهد 2: 338 - 718 */}
        <Sequence from={S2_START} durationInFrames={S2_END - S2_START}>
          <Scene02DocsAndAcceptance />
        </Sequence>

        {/* المشهد 3: 718 - 1010 */}
        <Sequence from={S3_START} durationInFrames={S3_END - S3_START}>
          <Scene03VisaAssembly />
        </Sequence>

        {/* المشهد 4: 1010 - 1271 */}
        <Sequence from={S4_START} durationInFrames={S4_END - S4_START}>
          <Scene04FlightAndArrival />
        </Sequence>

        {/* المشهد 5: 1271 - 1476 */}
        <Sequence from={S5_START} durationInFrames={VIDEO03_FRAMES - S5_START}>
          <Scene05InteractiveCTA />
        </Sequence>
      </AbsoluteFill>
    </FontGate>
  );
};

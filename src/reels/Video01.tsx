import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { asset } from "../assets";
import { SAFE_MARGINS, THEME_PRESETS } from "../brand";
import { DrawIcon } from "../components/DrawIcon";
import { FontGate } from "../components/FontLoader";
import { ReelStage } from "../components/ReelStage";
import {
  MaskedLine,
  MaskedWordCascade,
  MoStampBurst,
  OversizedCursor,
  RoughStrike,
} from "../components/motionKit";
import { BRAND_EASES, BRAND_SPRINGS, motionProgress } from "../lib/motion";

export const VIDEO01_FRAMES = 1194; // 39.80s @ 30fps (مع Fade Out ناعم 39.0s -> 39.8s)

// حدود المشاهد المتزامنة بدقة مع إكمال نطق "بإشرافنا" وتنعيم Dissolve بين 03 و04
const S1_END = 185; // 6.17s
const S2_END = 580; // 19.33s
const S3_END = 962; // 32.07s (تأخير +0.34s عن 31.74s لاكتمال حرفي "ـنا" بالكامل)
const DISSOLVE_FRAMES = 12; // 0.40s Crossfade ناعم
const S4_SEQ_START = S3_END - 6; // 956 (31.87s)
const STAMP_FRAME_GLOBAL = 819; // 27.30s
const CTA_CLICK_FRAME_GLOBAL = 1038; // 34.60s

const NAVY = "#14213D";
const CREAM = "#F7F4EF";
const SLATE_BG = "#EEF2F6";
const GOLD = THEME_PRESETS["academic-navy"].primary; // #C99732
const GOLD_BRIGHT = "#EDC065";

type SfxCue = { src: string; atSec: number; volume: number; durSec?: number };

// مؤثرات خفيفة ومكتومة بدون أي صوت pop ذي همهمة؛ مقتصرة على ختم الاعتماد ونقرة زر واتساب
const SFX_CUES: SfxCue[] = [
  { src: "sfx/stamp_impact.mp3", atSec: 27.30, volume: 0.14, durSec: 1.5 },
  { src: "sfx/click.mp3", atSec: 34.60, volume: 0.12, durSec: 0.7 },
];

const GoldCarrierSeam: React.FC<{ frame: number }> = ({ frame }) => {
  const heightPct = interpolate(frame, [0, S1_END - 8, S1_END], [12, 92, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const isScene01 = frame < S1_END;
  const isScene04 = frame >= S3_END;

  if (!isScene01 && !isScene04) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        right: 46,
        width: 4,
        background: "rgba(237, 192, 101, 0.18)",
        pointerEvents: "none",
        zIndex: 25,
      }}
    >
      <div
        style={{
          width: "100%",
          height: isScene04 ? "100%" : `${heightPct}%`,
          background: `linear-gradient(180deg, ${GOLD} 0%, ${GOLD_BRIGHT} 100%)`,
          boxShadow: "0 0 12px rgba(237, 192, 101, 0.4)",
        }}
      />
    </div>
  );
};

const HookScene01: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgePop = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: BRAND_SPRINGS.snappy,
  });

  const pivotEnter = motionProgress(frame, 96, 16, BRAND_EASES.expoOut);
  const pivotRuleWidth = interpolate(pivotEnter, [0, 1], [0, 100]);

  return (
    <AbsoluteFill style={{ direction: "rtl" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 46%, rgba(10, 19, 40, 0.72) 0%, rgba(10, 19, 40, 0.88) 72%, rgba(8, 15, 32, 0.94) 100%)",
          pointerEvents: "none",
        }}
      />

      <AbsoluteFill
        style={{
          paddingTop: SAFE_MARGINS.contentTop + 8,
          paddingBottom: SAFE_MARGINS.contentBottom - 12,
          paddingLeft: SAFE_MARGINS.horizontal + 18,
          paddingRight: SAFE_MARGINS.horizontal + 18,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 42,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 30px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 28, 56, 0.88)",
            border: `2px solid ${GOLD_BRIGHT}`,
            boxShadow: "0 10px 26px rgba(0, 0, 0, 0.35)",
            transform: `scale(${interpolate(badgePop, [0, 1], [0.88, 1])})`,
            opacity: interpolate(badgePop, [0, 0.4, 1], [0, 1, 1]),
          }}
        >
          <span
            style={{
              fontFamily: '"IBM Plex Sans Arabic", sans-serif',
              fontSize: 33,
              fontWeight: 700,
              color: GOLD_BRIGHT,
            }}
          >
            • لطلاب البكالوريا السورية •
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
            width: "100%",
          }}
        >
          <MaskedLine frame={frame} start={3} dur={14}>
            <div
              style={{
                fontFamily: '"Alexandria", "IBM Plex Sans Arabic", sans-serif',
                fontSize: 74,
                fontWeight: 800,
                color: CREAM,
                lineHeight: 1.25,
                paddingBottom: 10,
              }}
            >
              أنت ما بدك
            </div>
          </MaskedLine>

          <MaskedLine frame={frame} start={18} dur={16} style={{ paddingTop: 6, paddingBottom: 18 }}>
            <div style={{ position: "relative", display: "inline-block", padding: "6px 8px" }}>
              <div
                style={{
                  display: "inline-block",
                  padding: "22px 48px 30px",
                  borderRadius: 26,
                  backgroundColor: "rgba(15, 28, 56, 0.85)",
                  border: `2.5px solid ${GOLD_BRIGHT}`,
                  boxShadow: "0 18px 40px rgba(0, 0, 0, 0.45)",
                  fontFamily: '"Alexandria", "IBM Plex Sans Arabic", sans-serif',
                  fontSize: 82,
                  fontWeight: 900,
                  color: GOLD_BRIGHT,
                  lineHeight: 1.26,
                }}
              >
                معدل أعلى
              </div>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "none",
                }}
              >
                <RoughStrike
                  frame={frame}
                  startFrame={44}
                  width={480}
                  height={136}
                  color="#FB7185"
                  strokeWidth={10}
                  doubleStroke={true}
                />
              </div>
            </div>
          </MaskedLine>

          <MaskedLine frame={frame} start={66} dur={16}>
            <div
              style={{
                fontFamily: '"IBM Plex Sans Arabic", sans-serif',
                fontSize: 50,
                fontWeight: 700,
                color: "#F1F5F9",
                lineHeight: 1.42,
                paddingBottom: 10,
              }}
            >
              لحتى تفوت طب أو صيدلة...
            </div>
          </MaskedLine>
        </div>

        <div
          style={{
            width: "100%",
            marginTop: 10,
            padding: "36px 38px",
            borderRadius: 30,
            background:
              "linear-gradient(135deg, rgba(16, 29, 58, 0.94) 0%, rgba(28, 42, 74, 0.92) 100%)",
            border: `2.5px solid ${GOLD_BRIGHT}`,
            boxShadow: "0 24px 52px rgba(0, 0, 0, 0.48)",
            opacity: pivotEnter,
            transform: `translateY(${interpolate(pivotEnter, [0, 1], [36, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: '"Alexandria", "IBM Plex Sans Arabic", sans-serif',
              fontSize: 52,
              fontWeight: 800,
              color: CREAM,
              lineHeight: 1.38,
              marginBottom: 18,
            }}
          >
            بدك تختار <span style={{ color: GOLD_BRIGHT }}>البلد والجامعة الصح</span>
          </div>
          <div
            style={{
              height: 5,
              width: `${pivotRuleWidth}%`,
              margin: "0 auto",
              borderRadius: 5,
              background: `linear-gradient(90deg, transparent, ${GOLD_BRIGHT}, transparent)`,
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const VisaStampScene03Overlay: React.FC = () => {
  const frame = useCurrentFrame(); // محلي داخل المشهد 03
  const { fps } = useVideoConfig();
  const triggerLocal = STAMP_FRAME_GLOBAL - S2_END; // 239 (عند 27.30s)

  const localSinceStamp = frame - triggerLocal;
  const stampVisible = localSinceStamp >= 0;

  const impactSpring = spring({
    frame: Math.max(0, localSinceStamp),
    fps,
    config: { damping: 12, stiffness: 215, mass: 0.72 },
  });

  // حركة ختم واضحة: Scale 1.32 -> 1.0 مع ارتداد فيزيائي
  const stampScale = interpolate(impactSpring, [0, 1], [1.32, 1]);
  const stampOpacity = interpolate(localSinceStamp, [0, 3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {stampVisible && (
        <div
          style={{
            position: "absolute",
            left: 84,
            right: 84,
            top: 1446,
            height: 122,
            borderRadius: 28,
            backgroundColor: "#FCF6E8",
            border: "4px solid #155E3B",
            boxShadow: "0 20px 38px rgba(21, 94, 59, 0.22)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            direction: "rtl",
            opacity: stampOpacity,
            transform: `scale(${stampScale})`,
            transformOrigin: "center center",
          }}
        >
          <svg
            width="42"
            height="42"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#155E3B"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <span
            style={{
              fontFamily: '"Alexandria", "IBM Plex Sans Arabic", sans-serif',
              fontSize: 40,
              fontWeight: 800,
              color: "#155E3B",
              lineHeight: 1.25,
            }}
          >
            تأشيرة معتمدة – ملف مكتمل
          </span>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          left: 540,
          top: 1507,
          width: 0,
          height: 0,
        }}
      >
        <MoStampBurst
          frame={frame}
          triggerFrame={triggerLocal}
          size={520}
          primaryColor={GOLD}
          secondaryColor="#155E3B"
        />
      </div>
    </AbsoluteFill>
  );
};

const FinaleCtaScene04: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localClickFrame = CTA_CLICK_FRAME_GLOBAL - S4_SEQ_START; // 82 (عند 34.60s)
  const clickDistance = frame - localClickFrame;
  const buttonPressScale =
    clickDistance >= 0 && clickDistance <= 14
      ? interpolate(clickDistance, [0, 4, 9, 14], [1, 0.94, 1.02, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const isClicked = frame >= localClickFrame + 2;
  const rippleP = motionProgress(frame, localClickFrame + 1, 20, BRAND_EASES.expoOut);

  const cursorOpacity = interpolate(
    frame,
    [localClickFrame + 12, localClickFrame + 24],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const cardEnter = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: BRAND_SPRINGS.snappy,
  });

  const commentEnter = motionProgress(frame, 94, 16, BRAND_EASES.expoOut);

  return (
    <AbsoluteFill
      style={{
        direction: "rtl",
        paddingTop: SAFE_MARGINS.contentTop + 8,
        paddingBottom: SAFE_MARGINS.contentBottom - 12,
        paddingLeft: SAFE_MARGINS.horizontal + 16,
        paddingRight: SAFE_MARGINS.horizontal + 16,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 40,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <MaskedLine frame={frame} start={8} dur={14}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "12px 26px",
              borderRadius: 999,
              backgroundColor: "rgba(237, 192, 101, 0.14)",
              border: `2px solid ${GOLD_BRIGHT}`,
              fontFamily: '"IBM Plex Sans Arabic", sans-serif',
              fontSize: 32,
              fontWeight: 700,
              color: GOLD_BRIGHT,
            }}
          >
            استشارة مجانية ومباشرة
          </div>
        </MaskedLine>

        {/* بدء دخول الكلمات بعد نصف التلاشي لتجنب أي قص بصري في أول إطار */}
        <MaskedWordCascade
          frame={frame}
          words={[
            { text: "احجز", startFrame: 10 },
            { text: "مقعدك", startFrame: 16 },
            { text: "الآن", startFrame: 22, highlight: true },
          ]}
          fontSize={72}
          fontFamily='"Alexandria", "IBM Plex Sans Arabic", sans-serif'
          textColor={CREAM}
          highlightColor={GOLD_BRIGHT}
          fontWeight={800}
          align="start"
        />

        <MaskedLine frame={frame} start={24} dur={14}>
          <div
            style={{
              fontFamily: '"IBM Plex Sans Arabic", sans-serif',
              fontSize: 38,
              fontWeight: 600,
              color: "#CBD5E1",
              lineHeight: 1.45,
            }}
          >
            فريقنا الاستشاري يجهز معك ملف كازاخستان من البداية
          </div>
        </MaskedLine>
      </div>

      {/* بطاقة واتساب التفاعلية تستجيب للنقر الملموس */}
      <div
        style={{
          position: "relative",
          transform: `translateY(${interpolate(cardEnter, [0, 1], [32, 0])}px) scale(${buttonPressScale})`,
          opacity: interpolate(cardEnter, [0, 0.4, 1], [0, 1, 1]),
          borderRadius: 32,
          padding: "38px 34px",
          background: isClicked
            ? "linear-gradient(135deg, #1E3A5F 0%, #155E3B 100%)"
            : "linear-gradient(135deg, #1B2C4D 0%, #0F1A32 100%)",
          border: `3px solid ${isClicked ? "#34D399" : GOLD_BRIGHT}`,
          boxShadow: isClicked
            ? "0 20px 54px rgba(52, 211, 153, 0.28)"
            : "0 20px 48px rgba(0, 0, 0, 0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 22,
        }}
      >
        {rippleP > 0 && rippleP < 1 && (
          <div
            style={{
              position: "absolute",
              inset: -8,
              borderRadius: 38,
              border: "4px solid #34D399",
              opacity: (1 - rippleP) * 0.75,
              transform: `scale(${1 + rippleP * 0.08})`,
              pointerEvents: "none",
            }}
          />
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div
            style={{
              width: 86,
              height: 86,
              borderRadius: 24,
              backgroundColor: isClicked ? "#10B981" : GOLD_BRIGHT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <DrawIcon
              name="MessageCircle"
              size={46}
              color={NAVY}
              start={30}
              strokeWidth={2.2}
              frame={frame}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div
              style={{
                fontFamily: '"Alexandria", "IBM Plex Sans Arabic", sans-serif',
                fontSize: 42,
                fontWeight: 800,
                color: CREAM,
              }}
            >
              تواصل معنا عبر واتساب
            </div>
            <div
              style={{
                fontFamily: '"IBM Plex Sans Arabic", sans-serif',
                fontVariantNumeric: "tabular-nums",
                fontSize: 40,
                fontWeight: 700,
                color: isClicked ? "#A7F3D0" : GOLD_BRIGHT,
                direction: "ltr",
                textAlign: "right",
                letterSpacing: "0.02em",
              }}
            >
              +90 534 732 8625
            </div>
          </div>
        </div>

        <div
          style={{
            padding: "12px 22px",
            borderRadius: 16,
            backgroundColor: isClicked
              ? "rgba(16, 185, 129, 0.25)"
              : "rgba(237, 192, 101, 0.16)",
            border: `1.5px solid ${isClicked ? "#6EE7B7" : GOLD_BRIGHT}`,
            fontFamily: '"IBM Plex Sans Arabic", sans-serif',
            fontSize: 31,
            fontWeight: 700,
            color: isClicked ? "#ECFDF5" : GOLD_BRIGHT,
            flexShrink: 0,
          }}
        >
          {isClicked ? "تم التوجيه ✓" : "راسلنا الآن"}
        </div>
      </div>

      {/* توجيه التعليق بالتخصص */}
      <div
        style={{
          padding: "26px 32px",
          borderRadius: 24,
          backgroundColor: "rgba(247, 244, 239, 0.08)",
          border: "1.5px solid rgba(237, 192, 101, 0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          opacity: commentEnter,
          transform: `translateY(${interpolate(commentEnter, [0, 1], [18, 0])}px)`,
        }}
      >
        <DrawIcon
          name="Send"
          size={34}
          color={GOLD_BRIGHT}
          start={96}
          strokeWidth={2}
          frame={frame}
        />
        <div
          style={{
            fontFamily: '"IBM Plex Sans Arabic", sans-serif',
            fontSize: 33,
            fontWeight: 700,
            color: CREAM,
          }}
        >
          أو اكتب تخصصك بالتعليقات لنساعدك بأول خطوة
        </div>
      </div>

      {cursorOpacity > 0 && (
        <div style={{ opacity: cursorOpacity, pointerEvents: "none" }}>
          <OversizedCursor
            frame={frame}
            enterStart={46}
            enterEnd={76}
            clickFrame={localClickFrame}
            from={{ x: 250, y: 1580 }}
            target={{ x: 185, y: 1020 }}
            size={94}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Video01: React.FC = () => {
  const frame = useCurrentFrame();

  const isScene01 = frame < S1_END;
  const isScene02 = frame >= S1_END && frame < S2_END;
  const isScene03 = frame >= S2_END && frame < S4_SEQ_START;
  const isScene04 = frame >= S3_END;

  const sceneBg = isScene02 ? CREAM : isScene03 ? SLATE_BG : NAVY;
  const lightChrome = isScene01 || isScene04;

  // موشن بلور فقط على انتقالي 01->02 و 02->03
  const inSeamWipe =
    (frame >= S1_END - 5 && frame <= S1_END + 7) ||
    (frame >= S2_END - 5 && frame <= S2_END + 7);

  const scene02WipeY =
    frame >= S1_END && frame < S1_END + 10
      ? interpolate(frame, [S1_END, S1_END + 10], [80, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // تلاشي ناعم متداخل (Crossfade / Dissolve 12 frames = 0.4s) بين المشهد 03 و04
  const scene03OutOpacity = interpolate(
    frame,
    [S4_SEQ_START, S4_SEQ_START + DISSOLVE_FRAMES],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const scene04InOpacity = interpolate(
    frame,
    [S4_SEQ_START, S4_SEQ_START + DISSOLVE_FRAMES],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const activeMedia = isScene01
    ? {
        src: "brand-media/campus_editorial.jpg",
        placement: "backdrop" as const,
        grade: "warm-editorial" as const,
        overlay: "full" as const,
        overlayStrength: 0.84,
        parallaxX: 16,
        parallaxY: -22,
        imageScale: 1.1,
      }
    : frame >= S4_SEQ_START
      ? {
          src: "brand-media/astana_bayterek.jpg",
          placement: "backdrop" as const,
          grade: "academic-navy" as const,
          overlay: "full" as const,
          overlayStrength: 0.88,
          parallaxX: -12,
          parallaxY: -18,
          imageScale: 1.08,
        }
      : undefined;

  return (
    <FontGate>
      <ReelStage
        themePreset="academic-navy"
        chromeMode="legacy-corners"
        sceneBg={sceneBg}
        textColor={lightChrome ? CREAM : NAVY}
        showChrome={true}
        lightChrome={lightChrome}
        media={activeMedia}
        overlay={{
          mode: lightChrome ? "dark" : "light",
          grainOpacity: 0.032,
          paperOpacity: 0.045,
          radialGlowColor: lightChrome ? GOLD_BRIGHT : GOLD,
          radialGlowOpacity: lightChrome ? 0.14 : 0.09,
        }}
        music={{
          src: "music/advisory_1.mp3",
          baseDb: -26,
          duckDb: -5,
          speechRangesSec: [
            [0, 5.86],
            [6.5, 19.32],
            [19.32, 31.88],
            [31.88, 38.28],
          ],
          silenceCuts: [
            { atSec: 26.95, durationSec: 0.35 },
          ],
        }}
        motionBlurActive={inSeamWipe}
        shutterAngle={120}
        applySafePadding={false}
      >
        {/* الصوت الرئيسي الماستر على -16 LUFS دون أي تعديل */}
        <Audio src={asset("assets/generated/video_01/audio/full_voiceover.mp3")} volume={1} />

        {/* 3 مؤثرات دقيقة وخافتة فقط (-18dB إلى -22dB تحت التعليق) بدون أي whoosh */}
        {SFX_CUES.map((cue, idx) => (
          <Sequence
            key={`${cue.src}-${idx}`}
            from={Math.round(cue.atSec * 30)}
            durationInFrames={Math.round((cue.durSec ?? 1.0) * 30)}
          >
            <Audio src={staticFile(cue.src)} volume={cue.volume} />
          </Sequence>
        ))}

        {/* المشهد 01: الهوك السينمائي */}
        <Sequence from={0} durationInFrames={S1_END}>
          <HookScene01 />
        </Sequence>

        {/* المشهد 02: مقارنة الأقساط الطبية */}
        <Sequence from={S1_END} durationInFrames={S2_END - S1_END}>
          <AbsoluteFill style={{ transform: `translateY(${scene02WipeY}px)` }}>
            <OffthreadVideo
              src={staticFile("reels/video_01/scene_02_tuition.mp4")}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AbsoluteFill>
        </Sequence>

        {/* المشهد 03: متابعة الفيزا + حركة الختم عند 27.3s مع امتداد حتى نهاية الـ Dissolve */}
        <Sequence from={S2_END} durationInFrames={S4_SEQ_START + DISSOLVE_FRAMES - S2_END}>
          <AbsoluteFill style={{ opacity: scene03OutOpacity }}>
            <OffthreadVideo
              src={staticFile("reels/video_01/scene_03_visa.mp4")}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <VisaStampScene03Overlay />
          </AbsoluteFill>
        </Sequence>

        {/* المشهد 04: يدخل بتلاشي ناعم 12 فريم (Crossfade) مع إبقاء الخلفية السينمائية مرئية */}
        <Sequence from={S4_SEQ_START} durationInFrames={VIDEO01_FRAMES - S4_SEQ_START}>
          <AbsoluteFill style={{ opacity: scene04InOpacity }}>
            <FinaleCtaScene04 />
          </AbsoluteFill>
        </Sequence>

        {/* خط الربط الذهبي المتصل */}
        <GoldCarrierSeam frame={frame} />
      </ReelStage>
    </FontGate>
  );
};

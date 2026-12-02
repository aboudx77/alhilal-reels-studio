import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "../BrandLogo";
import { OversizedCursor } from "../motionKit";
import { PerspectiveCard3D } from "./PerspectiveCard3D";
import { WHATSAPP_QR_PATH, WHATSAPP_QR_SIZE } from "./whatsappQrData";

export interface CompleteCTACardProps {
  /** عنوان الدعوة الرئيسي */
  headline?: string;
  /** وصف فرعي مختصر تحت العنوان */
  subtitle?: string;
  /** رقم الواتساب بصيغة LTR */
  whatsappNumber?: string;
  /** الحساب الرسمي */
  handle?: string;
  /** إطار نقرة المؤشر على كبسولة الواتساب (محلي داخل المشهد) */
  clickFrame?: number;
  /** إظهار المؤشر القيادي وتلاشيه بعد النقرة */
  showCursor?: boolean;
}

/**
 * بطاقة الختام المتكاملة (CompleteCTACard — صفر فراغ سفلي):
 * تملأ المنطقة داخل SAFE_MARGINS بتخطيط عمودي متوازن:
 * 1. الشعار الدائري لشركة الهلال + الاسم والشعار اللفظي.
 * 2. كبسولة الواتساب الخضراء التفاعلية (+90 534 732 8625 بـ LTR) مع استجابة لمسية وتلاشي المؤشر خلال 0.35s.
 * 3. سطر الحساب @alhilal.education + رمز QR Code حقيقي SVG نقي مُولَّد محلياً في الثلث السفلي.
 */
export const CompleteCTACard: React.FC<CompleteCTACardProps> = ({
  headline = "احجز استشارتك المجانية الآن",
  subtitle = "فريق الهلال يجهز قبولك وملف الفيزا خطوة بخطوة",
  whatsappNumber = "+90 534 732 8625",
  handle = "@alhilal.education",
  clickFrame = 36,
  showCursor = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 140, mass: 0.8 },
  });

  const qrSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 135, mass: 0.85 },
  });

  // استجابة لمسية عند النقرة
  const clickDist = frame - clickFrame;
  const pressScale =
    clickDist >= 0 && clickDist <= 14
      ? interpolate(clickDist, [0, 4, 9, 14], [1, 0.94, 1.02, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const isClicked = frame >= clickFrame + 2;

  // تلاشي المؤشر خلال 0.35s (≈ 11 فريم @ 30fps) بعد النقرة
  const fadeFrames = Math.max(1, Math.round(0.35 * fps));
  const cursorOpacity = interpolate(
    frame,
    [clickFrame + 4, clickFrame + 4 + fadeFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        direction: "rtl",
        gap: 44,
      }}
    >
      {/* 1. الشعار الدائري لشركة الهلال + الاسم والوصف */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 16,
          transform: `translate3d(0, ${interpolate(headerSpring, [0, 1], [16, 0])}px, 0)`,
          opacity: interpolate(headerSpring, [0, 0.3, 1], [0, 1, 1]),
        }}
      >
        <div
          style={{
            width: 132,
            height: 132,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 35% 30%, rgba(237, 192, 101, 0.24) 0%, rgba(20, 33, 61, 0.92) 72%)",
            border: "2.5px solid #EDC065",
            boxShadow: "0 16px 38px rgba(0, 0, 0, 0.42)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <BrandLogo size={76} variant="emblem" light={true} />
        </div>

        <div
          style={{
            fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
            fontSize: 34,
            fontWeight: 800,
            color: "#EDC065",
          }}
        >
          شركة الهلال التعليمية
        </div>

        <div
          style={{
            fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
            fontSize: 54,
            fontWeight: 900,
            color: "#FAF8F4",
            lineHeight: 1.24,
          }}
        >
          {headline}
        </div>

        <div
          style={{
            fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
            fontSize: 28,
            fontWeight: 500,
            color: "#CBD5E1",
            lineHeight: 1.4,
          }}
        >
          {subtitle}
        </div>
      </div>

      {/* 2. كبسولة الواتساب الخضراء التفاعلية (#1E8E5A) */}
      <div
        style={{
          width: "100%",
          transform: `scale(${pressScale})`,
        }}
      >
        <div
          style={{
            width: "100%",
            borderRadius: 28,
            padding: "28px 30px",
            backgroundColor: isClicked ? "#177A4D" : "#1E8E5A",
            border: `2.5px solid ${isClicked ? "#A7F3D0" : "#4ADE80"}`,
            boxShadow: isClicked
              ? "0 20px 50px rgba(30, 142, 90, 0.48)"
              : "0 18px 40px rgba(0, 0, 0, 0.42)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 18,
            boxSizing: "border-box",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                backgroundColor: "rgba(255, 255, 255, 0.16)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg
                width="38"
                height="38"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span
                style={{
                  fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 24,
                  fontWeight: 600,
                  color: "#DCFCE7",
                }}
              >
                تواصل مباشر عبر واتساب
              </span>
              <span
                style={{
                  fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 38,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  fontVariantNumeric: "tabular-nums",
                  direction: "ltr",
                  unicodeBidi: "isolate",
                  textAlign: "right",
                  letterSpacing: "0.02em",
                }}
              >
                {whatsappNumber}
              </span>
            </div>
          </div>

          <div
            style={{
              padding: "12px 22px",
              borderRadius: 16,
              backgroundColor: "#FFFFFF",
              color: "#155E3B",
              fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
              fontSize: 26,
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            {isClicked ? "تم التوجيه ✓" : "راسلنا الآن"}
          </div>
        </div>
      </div>

      {/* 3. الثلث السفلي: الحساب + رمز QR Code حقيقي SVG نقي */}
      <div
        style={{
          width: "100%",
          opacity: interpolate(qrSpring, [0, 0.3, 1], [0, 1, 1]),
          transform: `translate3d(0, ${interpolate(qrSpring, [0, 1], [20, 0])}px, 0)`,
        }}
      >
        <PerspectiveCard3D
          mode="dark"
          rotateX={1.6}
          rotateY={-1.8}
          animateTilt={false}
          padding="24px 28px"
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 10,
                flex: 1,
              }}
            >
              <span
                style={{
                  padding: "6px 16px",
                  borderRadius: 999,
                  backgroundColor: "rgba(237, 192, 101, 0.16)",
                  border: "1px solid rgba(237, 192, 101, 0.4)",
                  fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#EDC065",
                }}
              >
                امسح الرمز للمحادثة الفورية
              </span>

              <div
                style={{
                  fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 34,
                  fontWeight: 800,
                  color: "#FAF8F4",
                  direction: "ltr",
                  unicodeBidi: "isolate",
                }}
              >
                {handle}
              </div>

              <div
                style={{
                  fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 23,
                  color: "#CBD5E1",
                }}
              >
                أو اكتب تخصصك في التعليقات لنرشح لك الجامعة الأنسب
              </div>
            </div>

            {/* إطار أبيض أنيق لرمز QR Code حقيقي بصيغة SVG نقية */}
            <div
              style={{
                padding: 18,
                borderRadius: 24,
                backgroundColor: "#FFFFFF",
                boxShadow: "0 14px 32px rgba(0, 0, 0, 0.35)",
                border: "3px solid #EDC065",
                flexShrink: 0,
              }}
            >
              <svg
                width={196}
                height={196}
                viewBox={`0 0 ${WHATSAPP_QR_SIZE} ${WHATSAPP_QR_SIZE}`}
                shapeRendering="crispEdges"
              >
                <rect
                  width={WHATSAPP_QR_SIZE}
                  height={WHATSAPP_QR_SIZE}
                  fill="#FFFFFF"
                />
                <path d={WHATSAPP_QR_PATH} fill="#101B33" />
              </svg>
            </div>
          </div>
        </PerspectiveCard3D>
      </div>

      {/* مؤشر النقر التفاعلي يتلاشى خلال 0.35s بعد النقرة */}
      {showCursor && cursorOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: cursorOpacity,
          }}
        >
          <OversizedCursor
            frame={frame}
            enterStart={8}
            enterEnd={Math.max(12, clickFrame - 4)}
            clickFrame={clickFrame}
            from={{ x: 240, y: 1120 }}
            target={{ x: 170, y: 760 }}
            size={88}
          />
        </div>
      )}
    </div>
  );
};

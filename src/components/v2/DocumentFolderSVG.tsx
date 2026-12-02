import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../../brand";

export interface DocumentFolderSVGProps {
  /** أسماء الشارات على المستندات العائمة (3 إلى 5 مستندات) */
  documents?: string[];
  /** نص ختم الاعتماد بعد انغلاق المجلد */
  stampLabel?: string;
  /** إطار بدء تقارب المستندات داخل المجلد */
  mergeStartFrame?: number;
  /** إطار ظهور الختم النهائي */
  stampFrame?: number;
  mode?: "light" | "dark";
}

/**
 * مكوّن دمج المستندات داخل مجلد واحد (SVG نقي):
 * - 3 إلى 5 مستندات بشارات واضحة تتقارب وتندمج داخل المجلد.
 * - ينغلق المجلد ويظهر فوقه ختم اعتماد بارز مع نبضة دائرية نظيفة.
 */
export const DocumentFolderSVG: React.FC<DocumentFolderSVGProps> = ({
  documents = ["الشهادة", "جواز السفر", "الترجمة", "كشف الدرجات"],
  stampLabel = "ملفك جاهز ✓",
  mergeStartFrame = 6,
  stampFrame = 24,
  mode,
}) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedMode = mode ?? (brand.isDark ? "dark" : "light");
  const isLight = resolvedMode === "light";

  const docs = documents.slice(0, 5);
  const mergeP = spring({
    frame: Math.max(0, frame - mergeStartFrame),
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.78 },
  });

  // تقليص الفجوة الصامتة بين استقرار المستندات (~10-12 فريم بعد mergeStartFrame) وظهور الختم إلى 8 فريمات
  const flapP = spring({
    frame: Math.max(0, frame - (stampFrame - 6)),
    fps,
    config: { damping: 15, stiffness: 165, mass: 0.76 },
  });

  const stampP = spring({
    frame: Math.max(0, frame - stampFrame),
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.7 },
  });

  const pulseRadius = interpolate(stampP, [0, 1], [32, 132]);
  const pulseOpacity = interpolate(stampP, [0, 0.35, 1], [0, 0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const showStamp = frame >= stampFrame;
  const folderFill = isLight ? "#14213D" : "#1D315B";
  const folderFront = isLight ? "#1D315B" : "#243D70";
  const gold = "#EDC065";

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        direction: "rtl",
      }}
    >
      <svg
        width="100%"
        viewBox="0 0 880 340"
        style={{ maxWidth: 880, overflow: "visible" }}
      >
        <defs>
          <linearGradient id="folderFrontGradLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#264073" />
            <stop offset="55%" stopColor="#1D315B" />
            <stop offset="100%" stopColor="#12203E" />
          </linearGradient>
          <linearGradient id="folderFrontGradDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2D4B88" />
            <stop offset="55%" stopColor="#243D70" />
            <stop offset="100%" stopColor="#15264A" />
          </linearGradient>
        </defs>

        {/* جسم المجلد الخلفي */}
        <path
          d="M 250 118 L 370 118 L 402 144 L 630 144 Q 650 144 650 164 L 650 288 Q 650 308 630 308 L 250 308 Q 230 308 230 288 L 230 138 Q 230 118 250 118 Z"
          fill={folderFill}
          stroke={gold}
          strokeWidth={2.5}
        />

        {/* المستندات العائمة التي تتقارب نحو قلب المجلد */}
        {docs.map((label, idx) => {
          const mid = (docs.length - 1) / 2;
          const offsetIdx = idx - mid;
          const startX = 440 + offsetIdx * 175;
          const startY = 58 + Math.abs(offsetIdx) * 14;
          const startRot = offsetIdx * 6;

          const x = interpolate(mergeP, [0, 1], [startX, 440 + offsetIdx * 8]);
          const y = interpolate(mergeP, [0, 1], [startY, 178]);
          const rot = interpolate(mergeP, [0, 1], [startRot, 0]);
          const scale = interpolate(mergeP, [0, 1], [1, 0.82]);
          const docOpacity = interpolate(flapP, [0.4, 1], [1, 0.15], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          return (
            <g
              key={label}
              transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}
              opacity={docOpacity}
            >
              <rect
                x={-68}
                y={-46}
                width={136}
                height={92}
                rx={14}
                fill="#FFFFFF"
                stroke="#C99732"
                strokeWidth={2}
              />
              <rect
                x={-48}
                y={-26}
                width={96}
                height={10}
                rx={5}
                fill="#E2E8F0"
              />
              <rect
                x={-48}
                y={-8}
                width={64}
                height={8}
                rx={4}
                fill="#CBD5E1"
              />
              <rect
                x={-54}
                y={10}
                width={108}
                height={26}
                rx={9}
                fill="#14213D"
              />
              <text
                x={0}
                y={28}
                textAnchor="middle"
                fill="#EDC065"
                fontFamily="IBM Plex Sans Arabic, sans-serif"
                fontSize={16}
                fontWeight={700}
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* واجهة المجلد الأمامية (تنغلق مع انغلاق الغطاء مع تدرج وخط ثنية للعمق) */}
        <path
          d={`M 230 ${interpolate(flapP, [0, 1], [182, 148])} Q 440 ${interpolate(
            flapP,
            [0, 1],
            [176, 144]
          )} 650 ${interpolate(flapP, [0, 1], [182, 148])} L 650 288 Q 650 308 630 308 L 250 308 Q 230 308 230 288 Z`}
          fill={isLight ? "url(#folderFrontGradLight)" : "url(#folderFrontGradDark)"}
          stroke={gold}
          strokeWidth={2.5}
        />
        {/* خط ثنية علوي خفيف وإبراز ضوئي لزيادة العمق البصري */}
        <path
          d={`M 238 ${interpolate(flapP, [0, 1], [190, 156])} Q 440 ${interpolate(
            flapP,
            [0, 1],
            [184, 152]
          )} 642 ${interpolate(flapP, [0, 1], [190, 156])}`}
          fill="none"
          stroke="rgba(255, 255, 255, 0.22)"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <line
          x1="246"
          y1={interpolate(flapP, [0, 1], [202, 168])}
          x2="634"
          y2={interpolate(flapP, [0, 1], [202, 168])}
          stroke="rgba(10, 18, 36, 0.28)"
          strokeWidth={1.4}
          strokeLinecap="round"
        />

        {/* ختم الاعتماد + النبضة الدائرية النظيفة */}
        {showStamp && (
          <g transform="translate(440, 228)">
            <circle
              cx={0}
              cy={0}
              r={pulseRadius}
              fill="none"
              stroke="#34D399"
              strokeWidth={3}
              opacity={pulseOpacity}
            />
            <g
              transform={`scale(${interpolate(stampP, [0, 1], [1.26, 1])})`}
              opacity={interpolate(stampP, [0, 0.25, 1], [0, 1, 1])}
            >
              <rect
                x={-152}
                y={-36}
                width={304}
                height={72}
                rx={20}
                fill="#ECFDF5"
                stroke="#15803D"
                strokeWidth={3.5}
              />
              <text
                x={0}
                y={9}
                textAnchor="middle"
                fill="#155E3B"
                fontFamily="Alexandria, IBM Plex Sans Arabic, sans-serif"
                fontSize={30}
                fontWeight={800}
              >
                {stampLabel}
              </text>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};

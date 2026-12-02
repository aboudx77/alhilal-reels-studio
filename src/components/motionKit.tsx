import React, { useMemo } from "react";
import gsap from "gsap";
import rough from "roughjs";
import { interpolate } from "remotion";

// ===== 1. منحنيات التسارع الاحترافية من GSAP (Deterministic & Seek-Safe) =====
const _expoOut = gsap.parseEase("expo.out");
const _power4Out = gsap.parseEase("power4.out");
const _power4In = gsap.parseEase("power4.in");
const _power4InOut = gsap.parseEase("power4.inOut");
const _power3Out = gsap.parseEase("power3.out");
const _power3In = gsap.parseEase("power3.in");
const _backOut = gsap.parseEase("back.out(1.35)");

export const Eases = {
  expoOut: (t: number) => _expoOut(Math.max(0, Math.min(1, t))),
  power4Out: (t: number) => _power4Out(Math.max(0, Math.min(1, t))),
  power4In: (t: number) => _power4In(Math.max(0, Math.min(1, t))),
  power4InOut: (t: number) => _power4InOut(Math.max(0, Math.min(1, t))),
  power3Out: (t: number) => _power3Out(Math.max(0, Math.min(1, t))),
  power3In: (t: number) => _power3In(Math.max(0, Math.min(1, t))),
  backOut: (t: number) => _backOut(Math.max(0, Math.min(1, t))),
};

/**
 * Nudge Curve (منحنى الدفع الثلاثي من مهارة cut-the-curve §7):
 * - 0..0.20 وقت = 0..0.10 مسافة (power3.in)
 * - 0.20..0.38 وقت = 0.10..0.75 مسافة (linear burst)
 * - 0.38..1.00 وقت = 0.75..1.00 مسافة (power4.out tail)
 */
export const nudgeCurve = (rawT: number): number => {
  const t = Math.max(0, Math.min(1, rawT));
  if (t <= 0.2) {
    return 0.1 * Eases.power3In(t / 0.2);
  }
  if (t <= 0.38) {
    return 0.1 + 0.65 * ((t - 0.2) / 0.18);
  }
  return 0.75 + 0.25 * Eases.power4Out((t - 0.38) / 0.62);
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const prog = (
  frame: number,
  start: number,
  dur: number,
  easeFn: (t: number) => number = Eases.expoOut
): number => {
  if (dur <= 0) return frame >= start ? 1 : 0;
  const raw = clamp01((frame - start) / dur);
  return easeFn(raw);
};

// ===== 2. Masked Text Reveal (صعود حاد من وراء قناع دون قص نقاط الحروف العربية) =====
export const MaskedLine: React.FC<{
  frame: number;
  start: number;
  dur?: number;
  yOffset?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ frame, start, dur = 16, yOffset = 108, children, style }) => {
  const p = prog(frame, start, dur, Eases.expoOut);
  const visible = frame >= start ? 1 : 0;
  return (
    <div
      style={{
        overflow: "hidden",
        paddingTop: 18,
        marginTop: -18,
        paddingBottom: 28,
        marginBottom: -28,
        ...style,
      }}
    >
      <div
        style={{
          transform: `translate3d(0, ${(1 - p) * yOffset}%, 0)`,
          opacity: visible,
          willChange: p > 0 && p < 1 ? "transform" : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export interface TimedWord {
  text: string;
  startFrame: number;
  highlight?: boolean;
}

export const MaskedWordCascade: React.FC<{
  frame: number;
  words: TimedWord[];
  fontSize: number;
  fontFamily: string;
  textColor: string;
  highlightColor: string;
  wordDur?: number;
  fontWeight?: number;
  lineHeight?: number;
  align?: "center" | "start";
}> = ({
  frame,
  words,
  fontSize,
  fontFamily,
  textColor,
  highlightColor,
  wordDur = 14,
  fontWeight = 800,
  lineHeight = 1.28,
  align = "center",
}) => {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        gap: "0.04em 0.28em",
        fontFamily,
        fontWeight,
        fontSize,
        lineHeight,
        direction: "rtl",
      }}
    >
      {words.map((w, i) => {
        const p = prog(frame, w.startFrame, wordDur, Eases.expoOut);
        const visible = frame >= w.startFrame ? 1 : 0;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              overflow: "hidden",
              paddingTop: 16,
              marginTop: -16,
              paddingBottom: 24,
              marginBottom: -24,
            }}
          >
            <span
              style={{
                display: "inline-block",
                color: w.highlight ? highlightColor : textColor,
                transform: `translate3d(0, ${(1 - p) * 112}%, 0)`,
                opacity: visible,
                willChange: p > 0 && p < 1 ? "transform" : undefined,
              }}
            >
              {w.text}
            </span>
          </span>
        );
      })}
    </div>
  );
};

// ===== 3. Rough.js شطب يدوي متزامن مع الفريم =====
export const RoughStrike: React.FC<{
  frame: number;
  startFrame: number;
  width: number;
  height: number;
  color?: string;
  strokeWidth?: number;
  doubleStroke?: boolean;
}> = ({
  frame,
  startFrame,
  width,
  height,
  color = "#DC2626",
  strokeWidth = 6,
  doubleStroke = true,
}) => {
  const paths = useMemo(() => {
    const gen = rough.generator();
    const d1 = gen.line(8, height * 0.65, width - 8, height * 0.32, {
      seed: 108,
      stroke: color,
      strokeWidth,
      roughness: 1.6,
      bowing: 1.2,
    });
    const p1 = gen.toPaths(d1);
    if (!doubleStroke) return p1;
    const d2 = gen.line(12, height * 0.42, width - 12, height * 0.72, {
      seed: 214,
      stroke: color,
      strokeWidth: strokeWidth * 0.85,
      roughness: 1.8,
      bowing: 1.5,
    });
    return [...p1, ...gen.toPaths(d2)];
  }, [width, height, color, strokeWidth, doubleStroke]);

  const pStroke1 = prog(frame, startFrame, 10, Eases.power4Out);
  const pStroke2 = prog(frame, startFrame + 5, 10, Eases.power4Out);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      {paths.map((info, idx) => {
        const progress = idx < paths.length / (doubleStroke ? 2 : 1) ? pStroke1 : pStroke2;
        if (progress <= 0) return null;
        return (
          <path
            key={idx}
            d={info.d}
            fill="none"
            stroke={color}
            strokeWidth={info.strokeWidth || strokeWidth}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - progress}
          />
        );
      })}
    </svg>
  );
};

// ===== 4. mo.js-Engineered Stamp Burst (جزيئات وحلقة انفجار الختم بدقة الإطار) =====
export const MoStampBurst: React.FC<{
  frame: number;
  triggerFrame: number;
  size?: number;
  primaryColor?: string;
  secondaryColor?: string;
}> = ({
  frame,
  triggerFrame,
  size = 380,
  primaryColor = "#C99732",
  secondaryColor = "#14213D",
}) => {
  const local = frame - triggerFrame;
  if (local < 0 || local > 26) return null;

  const t = clamp01(local / 22);
  const easeT = Eases.expoOut(t);
  const fadeOut = interpolate(t, [0.45, 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cx = size / 2;
  const cy = size / 2;
  const ringR = 55 + easeT * (size * 0.42);
  const particleCount = 12;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      <circle
        cx={cx}
        cy={cy}
        r={ringR}
        fill="none"
        stroke={primaryColor}
        strokeWidth={Math.max(1, (1 - easeT) * 7)}
        opacity={fadeOut * 0.75}
      />
      {Array.from({ length: particleCount }).map((_, i) => {
        const angle = (i / particleCount) * Math.PI * 2 + (i % 2 ? 0.12 : 0);
        const dist = 70 + easeT * (i % 2 ? size * 0.42 : size * 0.34);
        const px = cx + Math.cos(angle) * dist;
        const py = cy + Math.sin(angle) * dist;
        const col = i % 2 === 0 ? primaryColor : secondaryColor;
        const lineLen = (1 - easeT) * 24 + 6;
        const x1 = cx + Math.cos(angle) * Math.max(40, dist - lineLen);
        const y1 = cy + Math.sin(angle) * Math.max(40, dist - lineLen);

        return (
          <g key={i} opacity={fadeOut}>
            <line
              x1={x1}
              y1={y1}
              x2={px}
              y2={py}
              stroke={col}
              strokeWidth={i % 2 === 0 ? 5 : 3.5}
              strokeLinecap="round"
            />
            {i % 3 === 0 && (
              <circle cx={px} cy={py} r={Math.max(2, (1 - easeT) * 6)} fill={primaryColor} />
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ===== 5. Oversized Cursor (مؤشر ماوس قيادي يحقق قوانين مهارة oversized-cursor) =====
export const OversizedCursor: React.FC<{
  frame: number;
  enterStart: number;
  enterEnd: number;
  clickFrame: number;
  from: { x: number; y: number };
  target: { x: number; y: number };
  exitTarget?: { x: number; y: number };
  size?: number;
}> = ({
  frame,
  enterStart,
  enterEnd,
  clickFrame,
  from,
  target,
  exitTarget,
  size = 86,
}) => {
  if (frame < enterStart) return null;

  const glideP = prog(frame, enterStart, enterEnd - enterStart, Eases.power3Out);
  let x = from.x + (target.x - from.x) * glideP;
  let y = from.y + (target.y - from.y) * glideP;

  if (exitTarget && frame > clickFrame + 14) {
    const exitP = prog(frame, clickFrame + 14, 18, Eases.power3Out);
    x = target.x + (exitTarget.x - target.x) * exitP;
    y = target.y + (exitTarget.y - target.y) * exitP;
  }

  let tapScale = 1;
  if (frame >= clickFrame && frame < clickFrame + 3) {
    const downP = clamp01((frame - clickFrame) / 3);
    tapScale = 1 - 0.16 * Eases.power3In(downP);
  } else if (frame >= clickFrame + 3 && frame < clickFrame + 10) {
    const upP = clamp01((frame - (clickFrame + 3)) / 7);
    tapScale = 0.84 + 0.16 * Eases.power3Out(upP);
  }

  const rippleLocal = frame - clickFrame;
  const rippleP = rippleLocal >= 0 && rippleLocal <= 18 ? Eases.expoOut(rippleLocal / 18) : -1;

  const tipOffsetX = size * (4 / 24);
  const tipOffsetY = size * (2 / 24);

  return (
    <div
      style={{
        position: "absolute",
        left: x - tipOffsetX,
        top: y - tipOffsetY,
        width: size,
        height: size,
        zIndex: 80,
        pointerEvents: "none",
        transform: `scale(${tapScale})`,
        transformOrigin: "17% 8%",
        willChange: "transform",
      }}
    >
      {rippleP >= 0 && (
        <div
          style={{
            position: "absolute",
            left: tipOffsetX - 50,
            top: tipOffsetY - 50,
            width: 100,
            height: 100,
            borderRadius: "50%",
            border: "3.5px solid #EDC065",
            opacity: 1 - rippleP,
            transform: `scale(${0.25 + rippleP * 1.15})`,
          }}
        />
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        style={{ filter: "drop-shadow(0 8px 14px rgba(0, 0, 0, 0.38))" }}
      >
        <path
          d="M4 2.5L19.5 10.2L12.6 12.1L9.6 19.2L4 2.5Z"
          fill="#FFFFFF"
          stroke="#14213D"
          strokeWidth={1.35}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

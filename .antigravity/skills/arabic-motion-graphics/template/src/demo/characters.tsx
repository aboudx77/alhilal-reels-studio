import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { clamp, ease, T } from "./kit";

// ===== شخصية "المصمم" — رسم SVG قابل للتحريك =====
// mood: 0 حزين → 1 مبسوط | typing: إيدين عم تكتب | tilt: ميلان الراس | drop: نزول الراس | lean: رجوع لورا
export const Designer: React.FC<{ mood?: number; typing?: boolean; tilt?: number; drop?: number; lean?: number; sweat?: boolean; size?: number; cup?: boolean }> =
  ({ mood = 0.5, typing = false, tilt = 0, drop = 0, lean = 0, sweat = false, size = 700, cup = false }) => {
  const f = useCurrentFrame();
  const blink = f % 70 > 66 ? 0.1 : 1;
  const mY = 212 + (mood * 2 - 1) * 16;
  const browIn = (1 - mood) * 10; // حزين: طرف الحاجب الداخلي لفوق
  const tapL = typing ? Math.max(0, Math.sin(f * 0.9)) * 10 : 0;
  const tapR = typing ? Math.max(0, Math.sin(f * 0.9 + 1.6)) * 10 : 0;
  const breathe = Math.sin(f / 14) * 2;
  const skin = "#F0C09A", hoodie = T.brand, dark = "#16201D";
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 400 460" style={{ overflow: "visible" }}>
      {/* ظل */}
      <ellipse cx={200} cy={452} rx={170} ry={10} fill="rgba(0,0,0,0.35)" />
      <g transform={`rotate(${lean * -8} 200 440)`}>
        {/* كرسي */}
        <rect x={112} y={190} width={176} height={200} rx={40} fill="#232B29" />
        {/* جسم */}
        <g transform={`translate(0 ${breathe})`}>
          <path d="M104,440 L112,300 Q116,236 200,232 Q284,236 288,300 L296,440 Z" fill={hoodie} />
          <path d="M170,236 Q200,262 230,236" fill="none" stroke="#027A5D" strokeWidth={6} strokeLinecap="round" />
          <line x1={186} y1={252} x2={184} y2={292} stroke="#E8F5F0" strokeWidth={3} strokeLinecap="round" />
          <line x1={214} y1={252} x2={216} y2={292} stroke="#E8F5F0" strokeWidth={3} strokeLinecap="round" />
          <rect x={184} y={214} width={32} height={26} fill="#D9A77F" />
          {/* راس */}
          <g transform={`translate(0 ${drop * 26}) rotate(${tilt} 200 220)`}>
            <circle cx={136} cy={176} r={14} fill={skin} /><circle cx={264} cy={176} r={14} fill={skin} />
            <circle cx={200} cy={170} r={64} fill={skin} />
            {/* لحية خفيفة */}
            <path d="M142,182 Q146,242 200,246 Q254,242 258,182 Q250,214 200,218 Q150,214 142,182Z" fill="#3A2A22" />
            {/* بيني */}
            <path d="M134,160 Q132,92 200,90 Q268,92 266,160 Z" fill={dark} />
            <rect x={130} y={146} width={140} height={24} rx={12} fill="#26302D" />
            <circle cx={244} cy={120} r={0} />
            {/* حواجب */}
            <line x1={166} y1={150 - browIn * 0} x2={188} y2={152 - browIn} stroke={dark} strokeWidth={6} strokeLinecap="round" />
            <line x1={234} y1={150} x2={212} y2={152 - browIn} stroke={dark} strokeWidth={6} strokeLinecap="round" />
            {/* عيون */}
            <ellipse cx={178} cy={176} rx={6} ry={7 * blink} fill={dark} />
            <ellipse cx={222} cy={176} rx={6} ry={7 * blink} fill={dark} />
            {/* نضارات */}
            <circle cx={178} cy={176} r={20} fill="rgba(255,255,255,0.08)" stroke={dark} strokeWidth={5} />
            <circle cx={222} cy={176} r={20} fill="rgba(255,255,255,0.08)" stroke={dark} strokeWidth={5} />
            <line x1={198} y1={174} x2={202} y2={174} stroke={dark} strokeWidth={5} />
            {/* تم */}
            <path d={`M182,208 Q200,${mY} 218,208`} fill={mood > 0.75 ? "#fff" : "none"} stroke={dark} strokeWidth={5} strokeLinecap="round" />
            {mood > 0.7 && <><circle cx={160} cy={200} r={9} fill="#FF8A7A" opacity={0.5} /><circle cx={240} cy={200} r={9} fill="#FF8A7A" opacity={0.5} /></>}
            {sweat && <path d={`M262,${130 + ((f * 2) % 40)} q8,14 0,20 q-8,-6 0,-20Z`} fill="#7FD3FF" opacity={1 - ((f * 2) % 40) / 40} />}
          </g>
        </g>
        {/* مكتب */}
        <rect x={20} y={372} width={360} height={24} rx={8} fill="#2E3835" />
        <rect x={40} y={396} width={16} height={60} fill="#232B29" /><rect x={344} y={396} width={16} height={60} fill="#232B29" />
        {/* لابتوب (من ورا) مع لوغو القوسين */}
        <path d="M116,372 L134,286 L266,286 L284,372 Z" fill="#C9D1CE" />
        <path d="M188,318 q0,-12 9,-12 q9,0 9,12 v18 l-18,-7Z M210,318 q0,-12 9,-12 q9,0 9,12 v18 l-18,-7Z" fill={T.brand} transform="translate(-9 0)" />
        {/* إيدين */}
        {cup ? (
          <g><rect x={96} y={300} width={40} height={80} rx={20} fill={hoodie} transform="rotate(-20 116 340)" />
            <path d="M92,270 h34 l-4,40 h-26z" fill="#fff" /><path d="M126,280 q14,0 12,12 q-2,10 -14,10" fill="none" stroke="#fff" strokeWidth={4} />
            <path d={`M100,${262 - (f % 30) / 3} q4,-8 0,-14`} stroke="rgba(255,255,255,0.5)" strokeWidth={3} fill="none" /></g>
        ) : <circle cx={106} cy={364 - tapL} r={20} fill={skin} />}
        <circle cx={294} cy={364 - tapR} r={20} fill={skin} />
      </g>
    </svg>
  );
};

// ساعة حيط، عقاربها بتلف بسرعة (ضغط الوقت)
export const Clock: React.FC<{ size: number; speed?: number }> = ({ size, speed = 12 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <circle cx={50} cy={50} r={46} fill="#F2F2EE" stroke="#2E3835" strokeWidth={6} />
      {[...Array(12)].map((_, i) => <line key={i} x1={50} y1={10} x2={50} y2={16} stroke="#2E3835" strokeWidth={3} transform={`rotate(${i * 30} 50 50)`} />)}
      <line x1={50} y1={50} x2={50} y2={26} stroke="#16201D" strokeWidth={5} strokeLinecap="round" transform={`rotate(${f * speed / 12} 50 50)`} />
      <line x1={50} y1={50} x2={50} y2={16} stroke={T.red} strokeWidth={3} strokeLinecap="round" transform={`rotate(${f * speed} 50 50)`} />
      <circle cx={50} cy={50} r={4} fill="#16201D" />
    </svg>
  );
};

// كاسة قهوة
export const Cup: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    <path d="M10,14 h34 l-4,40 h-26z" fill="#F2F2EE" /><rect x={10} y={24} width={34} height={12} fill={T.brand} />
    <path d="M44,22 q12,0 10,12 q-2,8 -12,8" fill="none" stroke="#F2F2EE" strokeWidth={4} />
  </svg>
);

// ===== رسم يدوي (scribbles) بيرسم حالو =====
export const Scribble: React.FC<{ kind: "circle" | "arrow" | "underline" | "x"; at: number; w: number; h: number; color?: string; dur?: number; style?: React.CSSProperties; flip?: boolean }> =
  ({ kind, at, w, h, color = T.neon, dur = 16, style, flip }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: ease });
  const paths: Record<string, string[]> = {
    circle: [`M${w * 0.55},${h * 0.04} C${w * 1.02},${h * 0.02} ${w * 1.04},${h * 0.9} ${w * 0.5},${h * 0.96} C${w * 0.02},${h} ${-w * 0.02},${h * 0.12} ${w * 0.42},${h * 0.06} L${w * 0.7},${h * 0.1}`],
    arrow: [`M${w * 0.05},${h * 0.1} C${w * 0.3},${h * 0.9} ${w * 0.7},${h * 0.95} ${w * 0.92},${h * 0.55}`, `M${w * 0.78},${h * 0.5} L${w * 0.93},${h * 0.54} L${w * 0.9},${h * 0.72}`],
    underline: [`M${w * 0.02},${h * 0.5} C${w * 0.25},${h * 0.2} ${w * 0.5},${h * 0.8} ${w * 0.75},${h * 0.4} S${w * 0.95},${h * 0.5} ${w},${h * 0.35}`],
    x: [`M${w * 0.1},${h * 0.1} L${w * 0.9},${h * 0.9}`, `M${w * 0.9},${h * 0.12} L${w * 0.12},${h * 0.88}`],
  };
  return (
    <svg width={w} height={h} style={{ overflow: "visible", position: "absolute", transform: flip ? "scaleX(-1)" : undefined, ...style }}>
      {paths[kind].map((d, i) => {
        const pp = interpolate(p, [i * 0.6 / paths[kind].length, Math.min(1, (i + 1) / paths[kind].length + 0.3)], [0, 1], clamp);
        return <path key={i} d={d} fill="none" stroke={color} strokeWidth={kind === "x" ? 16 : 7} strokeLinecap="round" strokeLinejoin="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pp} style={{ filter: `drop-shadow(0 0 8px ${color}66)` }} />;
      })}
    </svg>
  );
};

// بوب بسيط لأي عنصر
export const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; rot?: number }> = ({ at, children, style, rot = 0 }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f - at, fps: 30, config: { damping: 10, stiffness: 160 } });
  return <div style={{ position: "absolute", transform: `scale(${s}) rotate(${(1 - s) * rot}deg)`, opacity: s > 0.01 ? 1 : 0, ...style }}>{children}</div>;
};

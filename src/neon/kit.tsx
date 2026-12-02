import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand";
import { asset } from "../assets";
import { useFrame } from "../time";

/* ====== حركة ناعمة (بدون نطنطة) — easeOutExpo ====== */
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const prog = (frame: number, start: number, dur = 20) =>
  interpolate(frame, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
// دخول سينمائي: حركة ناعمة وسريعة مع تسريع عتادي
export const reveal = (p: number, o: { y?: number; blur?: number; scale?: number; x?: number } = {}): React.CSSProperties => {
  const { y = 46, blur = 0, scale = 0.94, x = 0 } = o;
  return {
    opacity: p,
    transform: `translate3d(${(1 - p) * x}px, ${(1 - p) * y}px, 0) scale(${scale + (1 - scale) * p})`,
    filter: blur > 0 && p < 1 ? `blur(${(1 - p) * blur}px)` : undefined,
    willChange: p < 1 ? "transform, opacity" : undefined,
  };
};
export const glow = (c: string, k = 1, isDark = false) =>
  isDark
    ? `0 0 ${12 * k}px ${alpha(c, 0.7)}, 0 0 ${28 * k}px ${alpha(c, 0.25)}`
    : `0 2px 10px ${alpha(c, 0.28)}`;
export const alpha = (hex: string, a: number) => (hex.length === 7 ? hex + Math.round(a * 255).toString(16).padStart(2, "0") : hex);

/* ====== الخلفية: متكيفة مع الثيم (فحمي داكن للـ luxury أو فاتح راقٍ) + خطوط إطار + أقواس رفيعة ====== */
export const NeonBackground: React.FC<{ blobs?: boolean; pattern?: "dots" | "grid" | "plain" }> = React.memo(({ blobs = true, pattern = "plain" }) => {
  const b = useBrand(); const { width: W, height: H } = useVideoConfig();
  const u = Math.min(W, H) / 1080;
  const line = b.isDark ? "#FFFFFF" : b.text;
  const gx = W * 0.07, gy = H * 0.045;
  const centerStop0 = b.isDark ? "#1A1F21" : "#FFFFFF";
  const centerStop1 = b.isDark ? "#000000" : b.bg;
  const vigColor = b.isDark ? "#000000" : b.text;
  const vigOpacity = b.isDark ? 0.7 : 0.03;

  return <AbsoluteFill style={{ backgroundColor: b.bg, overflow: "hidden", contain: "strict" }}>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="nb-center" cx="0.5" cy="0.42" r="0.75">
          <stop offset="0" stopColor={centerStop0} />
          <stop offset="0.55" stopColor={b.bg} />
          <stop offset="1" stopColor={centerStop1} />
        </radialGradient>
        <radialGradient id="nb-g1">
          <stop offset="0" stopColor={b.primary} stopOpacity={b.isDark ? 0.22 : 0.12} />
          <stop offset="1" stopColor={b.primary} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="nb-g2">
          <stop offset="0" stopColor={b.blob2} stopOpacity={b.isDark ? 0.18 : 0.10} />
          <stop offset="1" stopColor={b.blob2} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="nb-vig" cx="0.5" cy="0.5" r="0.72">
          <stop offset="0.6" stopColor={vigColor} stopOpacity={0} />
          <stop offset="1" stopColor={vigColor} stopOpacity={vigOpacity} />
        </radialGradient>
        <pattern id="nb-dots" width={46 * u} height={46 * u} patternUnits="userSpaceOnUse">
          <circle cx={23 * u} cy={23 * u} r={1.6 * u} fill={line} opacity={b.isDark ? 0.07 : 0.06} />
        </pattern>
        <pattern id="nb-grid" width={120 * u} height={120 * u} patternUnits="userSpaceOnUse">
          <path d={`M0 0H${120 * u}M0 0V${120 * u}`} stroke={line} strokeOpacity={b.isDark ? 0.05 : 0.05} strokeWidth={1.5} fill="none" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#nb-center)" />
      {pattern !== "plain" && <rect width={W} height={H} fill={`url(#nb-${pattern})`} />}
      {blobs && <>
        <circle cx={W * 0.14} cy={H * 0.86} r={620 * u} fill="url(#nb-g1)" />
        <circle cx={W * 0.90} cy={H * 0.18} r={520 * u} fill="url(#nb-g2)" />
      </>}
      {/* خطوط الإطار الرفيعة */}
      <g stroke={line} strokeOpacity={b.isDark ? 0.07 : 0.06} strokeWidth={1.5}>
        <line x1={gx} x2={gx} y1={0} y2={H} /><line x1={W - gx} x2={W - gx} y1={0} y2={H} />
        <line x1={0} x2={W} y1={gy} y2={gy} /><line x1={0} x2={W} y1={H - gy} y2={H - gy} />
      </g>
      <g stroke={line} strokeOpacity={b.isDark ? 0.22 : 0.16} strokeWidth={2}>
        {[[gx, gy], [W - gx, gy], [gx, H - gy], [W - gx, H - gy]].map(([x, y], i) => <path key={i} d={`M${x - 10} ${y}H${x + 10}M${x} ${y - 10}V${y + 10}`} />)}
      </g>
      {/* أقواس رفيعة أنيقة */}
      <g fill="none">
        <circle cx={W * 0.85} cy={H * 0.62} r={H * 0.42} stroke={b.primary} strokeOpacity={b.isDark ? 0.16 : 0.12} strokeWidth={2} strokeDasharray={`${H * 0.9} ${H * 3}`} />
      </g>
      <circle cx={W * 0.1} cy={H * 0.3} r={H * 0.36} fill="none" stroke={line} strokeOpacity={b.isDark ? 0.05 : 0.04} strokeWidth={1.5} />
      <rect width={W} height={H} fill="url(#nb-vig)" />
    </svg>
    {b.isDark && <Img src={asset("tex/grain-s.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.04 }} />}
  </AbsoluteFill>;
});

/* ====== أشكال ثلاثية الأبعاد بعمق ميدان (DOF): + و × ونجوم بتوهج ====== */
const PLUS = "M-0.2,-0.62 H0.2 V-0.2 H0.62 V0.2 H0.2 V0.62 H-0.2 V0.2 H-0.62 V-0.2 H-0.2 Z";
const Shape3D: React.FC<{ x: number; y: number; size: number; rot: number; blur: number; id: string; opacity?: number }> = ({ x, y, size, rot, blur, id, opacity = 1 }) => {
  const b = useBrand();
  // محاكاة عمق الميدان بطبقات خفيفة سريعة في المعالج الرسومي دون إبطاء المتصفح
  const dofOpacity = opacity * (blur > 8 ? 0.35 : blur > 3 ? 0.6 : 0.9);
  return <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={dofOpacity}>
    {/* البثق (الجانب الغامق) */}
    {[3, 2, 1].map((k) => <path key={k} d={PLUS} transform={`translate(${k * size * 0.018} ${k * size * 0.022}) scale(${size})`} fill={`url(#sh-side-${id})`} />)}
    <path d={PLUS} transform={`scale(${size})`} fill={`url(#sh-face-${id})`} />
    <path d={PLUS} transform={`scale(${size})`} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.5 / size} />
    <defs>
      <linearGradient id={`sh-face-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={alpha(b.primary, 1)} /><stop offset="0.5" stopColor={b.primary} /><stop offset="1" stopColor={b.blob2} /></linearGradient>
      <linearGradient id={`sh-side-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={b.blob2} /><stop offset="1" stopColor="#04210F" /></linearGradient>
    </defs>
  </g>;
};
const STAR = "M0,-1 C0.1,-0.1 0.1,-0.1 1,0 C0.1,0.1 0.1,0.1 0,1 C-0.1,0.1 -0.1,0.1 -1,0 C-0.1,-0.1 -0.1,-0.1 0,-1Z";
export const DepthDecor: React.FC<{ seed: string; amount: "full" | "light"; kind?: "depth" | "sparkles" }> = ({ seed, amount, kind = "depth" }) => {
  const b = useBrand(); const frame = useFrame(); const { width: W, height: H } = useVideoConfig();
  const u = Math.min(W, H) / 1080; const r = (k: string) => random(`${seed}-${k}`);
  const flip = r("flip") > 0.5; const X = (v: number) => (flip ? 1 - v : v) * W;
  const intro = prog(frame, 0, 34);
  // قريب جداً (كبير) + متوسط (شبه حاد) + بعيد (صغير)
  const shapes = kind === "depth" ? [
    { x: X(0.02), y: H * 0.06, s: 210, blur: 3, d: 1 },
    { x: X(0.9), y: H * 0.93, s: 330, blur: 14, d: -1 },
    ...(amount === "full" ? [{ x: X(0.96), y: H * 0.34, s: 90, blur: 7, d: 1 }] : []),
  ] : [];
  const stars = amount === "full" ? 3 : 2;
  return <AbsoluteFill style={{ pointerEvents: "none", contain: "strict" }}>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {shapes.map((s, i) => <Shape3D key={i} id={`${seed}-${i}`} x={s.x + Math.sin(frame / 60 + i) * 14 * u} y={s.y + (1 - intro) * 160 * s.d * u + Math.cos(frame / 70 + i) * 12 * u}
        size={s.s * u * (0.9 + intro * 0.1)} rot={r(`rot${i}`) * 60 - 30 + frame * 0.12 * s.d} blur={s.blur * u} opacity={intro} />)}
      {new Array(stars).fill(0).map((_, i) => {
        const x = X(0.12 + r(`sx${i}`) * 0.76), y = H * (i % 2 ? 0.08 + r(`sy${i}`) * 0.12 : 0.8 + r(`sy${i}`) * 0.1);
        const tw = 0.7 + Math.sin(frame / (7 + i * 2) + i * 3) * 0.3, sz = (16 + r(`ss${i}`) * 20) * u * tw * prog(frame, 6 + i * 4, 18);
        return <g key={i} transform={`translate(${x} ${y}) rotate(${frame * 0.5})`}>
          <path d={STAR} transform={`scale(${sz * 2.2})`} fill={b.primary} opacity={0.35} />
          <path d={STAR} transform={`scale(${sz})`} fill="#EFFFF5" />
        </g>;
      })}
    </svg>
  </AbsoluteFill>;
};

/* ====== الكلمة الشبحية الضخمة (خط رقعة) ====== */
export const Ghost: React.FC<{ text?: string }> = ({ text }) => {
  const frame = useCurrentFrame(); const { width: W, height: H } = useVideoConfig();
  if (!text) return null;
  const p = prog(frame, 0, 40);
  const size = Math.min(W * 0.9 / Math.max(2, text.length * 0.55), H * 0.26);
  return <AbsoluteFill style={{ pointerEvents: "none", justifyContent: "center", alignItems: "center", direction: "rtl" }}>
    <div style={{ fontFamily: `"Aref Ruqaa", "Alexandria", serif`, fontWeight: 700, fontSize: size, lineHeight: 1, color: "#FFFFFF", opacity: 0.06 * p,
      whiteSpace: "nowrap", transform: `translate(${(frame * 0.35) - 30}px, ${-H * 0.24}px) scale(${1.1 - p * 0.1})` }}>{text}</div>
  </AbsoluteFill>;
};

/* ====== مؤشر ماوس بيتحرك وبيكبس ====== */
export type CursorKey = { f: number; x: number; y: number };
export const Cursor: React.FC<{ keys: CursorKey[]; clicks?: number[] }> = ({ keys, clicks = [] }) => {
  const frame = useFrame();
  if (frame < keys[0].f - 1) return null;
  let x = keys[0].x, y = keys[0].y;
  for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], c = keys[i + 1];
    if (frame >= a.f) { const t = interpolate(frame, [a.f, c.f], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.65, 0, 0.35, 1) }); x = a.x + (c.x - a.x) * t; y = a.y + (c.y - a.y) * t; } }
  const press = clicks.reduce((m, c) => Math.max(m, frame >= c && frame < c + 8 ? Math.sin(((frame - c) / 8) * Math.PI) : 0), 0);
  const appear = prog(frame, keys[0].f, 10);
  return <div style={{ position: "absolute", left: x, top: y, opacity: appear, transform: `scale(${1 - press * 0.18})`, transformOrigin: "0 0", zIndex: 10 }}>
    {clicks.map((c, i) => frame >= c && frame < c + 22 && <div key={i} style={{ position: "absolute", left: -40, top: -40, width: 80, height: 80, borderRadius: "50%",
      border: "3px solid #fff", opacity: 1 - (frame - c) / 22, transform: `scale(${0.3 + (frame - c) / 22})` }} />)}
    <svg width={64} height={64} viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.6))" }}>
      <path d="M4 3l15 7.2-6.4 1.6L9.8 18z" fill="#fff" stroke="#111" strokeWidth={0.9} strokeLinejoin="round" />
    </svg>
  </div>;
};

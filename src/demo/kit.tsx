import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// ===== ثيم Editorial Dark =====
export const T = {
  bg: "#07090A", panel: "#101514", panel2: "#161D1B", line: "rgba(255,255,255,0.07)",
  text: "#EDEDE8", dim: "#7C8581", neon: "#2BE3A7", brand: "#03A07A", red: "#FF4D3D", warm: "#FFB547",
  ar: "Changa, 'IBM Plex Sans Arabic', sans-serif", body: "'IBM Plex Sans Arabic', sans-serif",
  en: "Anton, Impact, sans-serif", mono: "'JetBrains Mono', monospace",
};
export const glow = (c: string, k = 1) => `0 0 ${18 * k}px ${c}AA, 0 0 ${60 * k}px ${c}55, 0 0 ${120 * k}px ${c}33`;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ===== الجو العام: خلفية، شعاع ضو، شبكة، دائرة هندسية، نص meta، grain، vignette =====
export const Atmos: React.FC<{ logo?: boolean }> = ({ logo = false }) => {
  const f = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 18%, #17221E 0%, ${T.bg} 60%)`, overflow: "hidden" }}>
      {/* شعاع ضو مايل */}
      <div style={{ position: "absolute", left: -300, top: -400, width: 700, height: 2600,
        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)",
        transform: `rotate(${-28 + Math.sin(f / 60) * 3}deg)`, transformOrigin: "top left" }} />
      {/* شبكة */}
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${T.line} 1px, transparent 1px), linear-gradient(90deg, ${T.line} 1px, transparent 1px)`,
        backgroundSize: "180px 180px", backgroundPosition: "0 40px", opacity: 0.8 }} />
      {/* دائرة وخطوط هندسية */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <g transform={`rotate(${f * 0.08} ${width / 2} ${height * 0.46})`} stroke="rgba(255,255,255,0.10)" fill="none" strokeWidth={2}>
          <circle cx={width / 2} cy={height * 0.46} r={520} />
          <line x1={-100} y1={height * 0.46 - 700} x2={width + 100} y2={height * 0.46 + 700} />
          <line x1={width + 100} y1={height * 0.46 - 700} x2={-100} y2={height * 0.46 + 700} />
        </g>
      </svg>
      {/* نص meta بالزوايا */}
      {logo ? <Img src={staticFile("brand-kit/logo-white.png")} style={{ position: "absolute", top: 64, left: 60, height: 58 }} /> :
      <div style={{ position: "absolute", top: 70, left: 64, fontFamily: T.mono, fontSize: 24, color: T.dim, letterSpacing: 4 }}>
        @MED3BBAS<div style={{ width: 60, height: 3, background: T.neon, marginTop: 10 }} />
      </div>}
      <div style={{ position: "absolute", top: 70, right: 64, fontFamily: T.mono, fontSize: 24, color: T.dim, letterSpacing: 4, textAlign: "right" }}>
        MOTION / 2026<br /><span style={{ color: "#4A524F" }}>VOL. 01</span>
      </div>
      <div style={{ position: "absolute", bottom: 70, left: 64, fontFamily: T.mono, fontSize: 22, color: "#4A524F", letterSpacing: 3 }}>
        EST. 2026 — DESIGNED WITH CLAUDE
      </div>
      {/* crop marks */}
      {[[40, 40], [width - 40, 40], [40, height - 40], [width - 40, height - 40]].map(([x, y], i) => (
        <svg key={i} width={40} height={40} style={{ position: "absolute", left: x - 20, top: y - 20 }}>
          <path d="M20 0V40M0 20H40" stroke="rgba(255,255,255,0.18)" strokeWidth={2} />
        </svg>
      ))}
      {/* خط تقدم */}
      <div style={{ position: "absolute", bottom: 0, right: 0, height: 6, background: T.neon, boxShadow: glow(T.neon, 0.4),
        width: `${(f / durationInFrames) * 100}%` }} />
    </AbsoluteFill>
  );
};

export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("tex/grain.png")})`, backgroundSize: "400px 400px",
        backgroundPosition: `${(f * 137) % 400}px ${(f * 71) % 400}px`, mixBlendMode: "overlay", opacity: 0.22, pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65) 100%)", pointerEvents: "none" }} />
    </>
  );
};

// ===== لقطة: دخول من blur + زووم كاميرا بطيء + خروج =====
export const Shot: React.FC<{ d: number; children: React.ReactNode }> = ({ d, children }) => {
  const f = useCurrentFrame();
  const inP = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease });
  const outP = interpolate(f, [d - 10, d], [0, 1], clamp);
  const push = interpolate(f, [0, d], [1, 1.05]);
  return (
    <AbsoluteFill style={{ direction: "rtl", opacity: inP * (1 - outP),
      filter: `blur(${(1 - inP) * 14 + outP * 18}px)`, transform: `scale(${push * (1 + outP * 0.1) * (0.96 + inP * 0.04)})` }}>
      {children}
    </AbsoluteFill>
  );
};

// نص بيطلع من ورا قناع (reveal لفوق)
export const Reveal: React.FC<{ at?: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number }> =
  ({ at = 0, children, style, dur = 18 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ overflow: "hidden", paddingTop: 24, marginTop: -24, paddingBottom: 48, marginBottom: -48, ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * 105}%)`, opacity: p > 0 ? 1 : 0 }}>{children}</div>
    </div>
  );
};

// كلمة شبح ضخمة بالخلفية (outline)
export const Ghost: React.FC<{ text: string; top: number; size?: number; speed?: number }> = ({ text, top, size = 460, speed = 0.6 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: T.en, fontSize: size,
      lineHeight: 1, color: "transparent", WebkitTextStroke: "2px rgba(255,255,255,0.10)", whiteSpace: "nowrap",
      direction: "ltr", transform: `translateX(${-f * speed}px)`, letterSpacing: 10 }}>{text}</div>
  );
};

// ماوس بيتحرك بين نقاط
export const Cursor: React.FC<{ path: [number, number, number][]; clickAt?: number[] }> = ({ path, clickAt = [] }) => {
  const f = useCurrentFrame();
  const times = path.map((p) => p[0]);
  const x = interpolate(f, times, path.map((p) => p[1]), { ...clamp, easing: ease });
  const y = interpolate(f, times, path.map((p) => p[2]), { ...clamp, easing: ease });
  const click = clickAt.some((c) => f >= c && f < c + 6);
  const ring = clickAt.map((c) => (f - c) / 14).find((t) => t >= 0 && t <= 1);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: f < times[0] ? 0 : 1, zIndex: 50 }}>
      {ring !== undefined && <div style={{ position: "absolute", left: -40, top: -40, width: 80, height: 80, borderRadius: 40,
        border: `3px solid ${T.neon}`, opacity: 1 - ring, transform: `scale(${0.4 + ring})` }} />}
      <svg width={54} height={54} viewBox="0 0 24 24" style={{ transform: `scale(${click ? 0.85 : 1})`, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.5))" }}>
        <path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#000" strokeWidth={1.2} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// مربع تحديد بمقابض (ستايل فوتوشوب)
export const SelectBox: React.FC<{ at: number; x: number; y: number; w: number; h: number }> = ({ at, x, y, w, h }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 14], [0, 1], { ...clamp, easing: ease });
  const handles = [[0, 0], [0.5, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [0.5, 1], [1, 1]];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: p > 0 ? 1 : 0 }}>
      <div style={{ position: "absolute", inset: 0, border: `2px solid ${T.neon}`, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }} />
      {handles.map(([hx, hy], i) => {
        const s = spring({ frame: f - at - 6 - i, fps: 30, config: { damping: 12 } });
        return <div key={i} style={{ position: "absolute", left: hx * w - 9, top: hy * h - 9, width: 18, height: 18,
          background: "#fff", border: `2px solid ${T.neon}`, transform: `scale(${s})` }} />;
      })}
      <div style={{ position: "absolute", top: h + 14, right: 0, fontFamily: T.mono, fontSize: 22, color: T.bg, background: T.neon,
        padding: "4px 12px", opacity: p, direction: "ltr" }}>Text Layer · 330pt</div>
    </div>
  );
};

// نافذة زجاجية عامة
export const Panel: React.FC<{ title: string; w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ title, w, children, style }) => (
  <div style={{ width: w, background: `linear-gradient(180deg, ${T.panel2}, ${T.panel})`, borderRadius: 28,
    border: "1px solid rgba(255,255,255,0.10)", boxShadow: "0 60px 120px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)", overflow: "hidden", ...style }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "20px 26px", borderBottom: "1px solid rgba(255,255,255,0.07)", direction: "ltr" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
      <div style={{ fontFamily: T.mono, fontSize: 22, color: T.dim, marginLeft: 14 }}>{title}</div>
    </div>
    {children}
  </div>
);

// شارة دائرية بتلف (متل Slide this side)
export const Badge: React.FC<{ text: string; size: number }> = ({ text, size }) => {
  const f = useCurrentFrame();
  const r = size / 2 - 26;
  return (
    <div style={{ width: size, height: size, position: "relative", direction: "ltr" }}>
      <svg width={size} height={size} style={{ transform: `rotate(${f * 1.2}deg)` }}>
        <defs><path id="bp" d={`M ${size / 2},${size / 2} m -${r},0 a ${r},${r} 0 1,1 ${r * 2},0 a ${r},${r} 0 1,1 -${r * 2},0`} /></defs>
        <circle cx={size / 2} cy={size / 2} r={size / 2 - 2} fill={T.text} />
        <text fontFamily="JetBrains Mono" fontSize={26} fontWeight={700} fill={T.bg} letterSpacing={6}>
          <textPath href="#bp">{text}</textPath>
        </text>
      </svg>
      <div style={{ position: "absolute", inset: size * 0.3, borderRadius: "50%", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={size * 0.2} height={size * 0.2} viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8" stroke={T.neon} strokeWidth={2.6} fill="none" strokeLinecap="round" /></svg>
      </div>
    </div>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, random, spring, useVideoConfig } from "remotion";
import { useBrand } from "../brand";
import { useFrame } from "../time";

// عناصر زخرفية بـ SVG (بتطلع متطابقة بالسيرفر وبتصدير MP4 من المتصفح)
//  orbs     كرات زجاجية لامعة بتطفو بهدوء (افتراضي، فخم)
//  sparkles نجوم رباعية بتلمع
//  lines    خطوط editorial رفيعة: دوائر بتنرسم + علامات +
//  rings    حلقات بتنبض من الزوايا
//  confetti الأشكال الملونة القديمة (مرح)
export type DecorStyle = "orbs" | "sparkles" | "lines" | "rings" | "confetti" | "none";

const mix = (hex: string, to: string, t: number) => {
  const p = (h: string) => { const x = h.replace("#", ""); const v = x.length === 3 ? x.split("").map((c) => c + c).join("") : x.slice(0, 6); return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) || 0); };
  const a = p(hex), b = p(to);
  return "#" + a.map((c, i) => Math.round(c + (b[i] - c) * t).toString(16).padStart(2, "0")).join("");
};
// مواقع على أطراف الكادر حتى ما تغطي النص
const edgeSpots = (seed: string, n: number, w: number, h: number) => new Array(n).fill(0).map((_, i) => {
  const r = (k: string) => random(`${seed}-${i}-${k}`);
  const side = i % 4;
  const x = side === 0 ? 0.04 + r("x") * 0.2 : side === 1 ? 0.76 + r("x") * 0.2 : 0.1 + r("x") * 0.8;
  const y = side === 2 ? 0.05 + r("y") * 0.17 : side === 3 ? 0.78 + r("y") * 0.17 : 0.12 + r("y") * 0.76;
  return { x: x * w, y: y * h, r };
});

// زوايا الكادر فقط (بعيد عن النص)، وأول كرة كبيرة طالعة نصها برا الكادر
const CORNERS: [number, number, number][] = [[-0.04, 0.1, 1.5], [1.03, 0.9, 1.3], [0.9, 0.14, 0.55], [0.1, 0.86, 0.6], [0.82, 0.04, 0.35], [0.2, 0.97, 0.32]];
const Orbs: React.FC<{ seed: string; count: number }> = ({ seed, count }) => {
  const b = useBrand(); const frame = useFrame(); const { fps, width, height } = useVideoConfig();
  const colors = [b.primary, b.blob2, b.confetti[3] || b.primary, b.primary];
  const flip = random(seed + "flip") > 0.5, u = Math.min(width, height) / 1080;
  const spots = CORNERS.slice(0, count + 1).map(([x, y, sz], i) => ({ x: (flip ? 1 - x : x) * width + (random(`${seed}${i}x`) - 0.5) * 60 * u,
    y: (flip ? 1 - y : y) * height + (random(`${seed}${i}y`) - 0.5) * 60 * u, sz, r: (k: string) => random(`${seed}-${i}-${k}`) }));
  return <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
    <defs>{colors.map((c, i) => <React.Fragment key={i}>
      <radialGradient id={`orb-${seed}-${i}`} cx="0.36" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
        <stop offset="0.18" stopColor={mix(c, "#ffffff", 0.45)} />
        <stop offset="0.62" stopColor={c} />
        <stop offset="1" stopColor={mix(c, "#000000", 0.35)} />
      </radialGradient>
      <radialGradient id={`glow-${seed}-${i}`}><stop offset="0" stopColor={c} stopOpacity="0.35" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>
    </React.Fragment>)}</defs>
    {spots.map((s, i) => {
      const size = 110 * s.sz * u * (0.85 + s.r("s") * 0.3);
      const ci = i % colors.length;
      const p = spring({ frame: frame - Math.floor(s.r("d") * 10), fps, config: { damping: 14, stiffness: 90 } });
      const fy = Math.sin(frame / (38 + s.r("f") * 30) + i) * 16, fx = Math.cos(frame / (50 + s.r("g") * 30) + i) * 10;
      const cx = s.x + fx, cy = s.y + fy - (1 - p) * 80;
      return <g key={i} opacity={Math.min(1, p * 1.2)} transform={`translate(${cx} ${cy}) scale(${p})`}>
        <circle r={size * 1.9} fill={`url(#glow-${seed}-${ci})`} />
        <ellipse cy={size * 1.15} rx={size * 0.75} ry={size * 0.14} fill="#000" opacity={0.07} />
        <circle r={size} fill={`url(#orb-${seed}-${ci})`} />
        <ellipse cx={-size * 0.32} cy={-size * 0.4} rx={size * 0.28} ry={size * 0.16} fill="#fff" opacity={0.55} transform={`rotate(-30 ${-size * 0.32} ${-size * 0.4})`} />
      </g>;
    })}
  </svg>;
};

const STAR = "M0,-1 C0.12,-0.12 0.12,-0.12 1,0 C0.12,0.12 0.12,0.12 0,1 C-0.12,0.12 -0.12,0.12 -1,0 C-0.12,-0.12 -0.12,-0.12 0,-1Z";
const Sparkles: React.FC<{ seed: string; count: number }> = ({ seed, count }) => {
  const b = useBrand(); const frame = useFrame(); const { fps, width, height } = useVideoConfig();
  const colors = [b.primary, b.blob2, b.primary, mix(b.primary, "#ffffff", 0.3)];
  return <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
    {edgeSpots(seed, count + 2, width, height).map((s, i) => {
      const size = (18 + s.r("s") * 34) * (Math.min(width, height) / 1080);
      const p = spring({ frame: frame - Math.floor(s.r("d") * 14), fps, config: { damping: 9, stiffness: 160 } });
      const tw = 0.75 + Math.sin(frame / (6 + s.r("t") * 6) + i * 2) * 0.25;
      const c = colors[i % colors.length];
      return <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${frame * 0.6 + s.r("r") * 45}) scale(${size * p * tw})`}>
        <path d={STAR} fill={c} opacity={0.22} transform="scale(1.9)" />
        <path d={STAR} fill={c} />
      </g>;
    })}
  </svg>;
};

const Lines: React.FC<{ seed: string }> = ({ seed }) => {
  const b = useBrand(); const frame = useFrame(); const { width, height } = useVideoConfig();
  const r = (k: string) => random(`${seed}-${k}`);
  const draw = interpolate(frame, [0, 40], [0, 1], { extrapolateRight: "clamp" });
  const flip = r("f") > 0.5;
  const cx = flip ? width * 0.92 : width * 0.08, cy = height * (0.14 + r("y") * 0.1);
  const col = b.muted, acc = b.primary;
  const plus = (x: number, y: number, k: number) => <g key={k} transform={`translate(${x} ${y})`} opacity={draw} stroke={col} strokeWidth={2.5}><path d="M-14 0H14M0 -14V14" /></g>;
  return <svg width={width} height={height} style={{ position: "absolute", inset: 0 }} fill="none">
    {[260, 380, 500].map((rad, i) => <circle key={i} cx={cx} cy={cy} r={rad * (Math.min(width, height) / 1080)} stroke={i === 1 ? acc : col} strokeOpacity={i === 1 ? 0.55 : 0.28}
      strokeWidth={i === 1 ? 3 : 2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw * (0.55 + i * 0.12)} transform={`rotate(${frame * (0.15 + i * 0.05) * (i % 2 ? -1 : 1)} ${cx} ${cy})`} />)}
    <circle cx={cx} cy={cy} r={8} fill={acc} opacity={draw} />
    {plus(width * (flip ? 0.12 : 0.88), height * 0.82, 1)}{plus(width * (flip ? 0.2 : 0.8), height * 0.9, 2)}
    <line x1={width * 0.08} x2={width * 0.08 + width * 0.25 * draw} y1={height * 0.955} y2={height * 0.955} stroke={acc} strokeWidth={3} />
  </svg>;
};

const Rings: React.FC<{ seed: string }> = ({ seed }) => {
  const b = useBrand(); const frame = useFrame(); const { width, height } = useVideoConfig();
  const flip = random(seed) > 0.5;
  const origins = [[flip ? width : 0, height * 0.12], [flip ? 0 : width, height * 0.9]];
  return <svg width={width} height={height} style={{ position: "absolute", inset: 0 }} fill="none">
    {origins.map(([ox, oy], o) => [0, 1, 2, 3].map((k) => {
      const t = ((frame + k * 22 + o * 11) % 88) / 88;
      return <circle key={`${o}-${k}`} cx={ox} cy={oy} r={(120 + t * 520) * (Math.min(width, height) / 1080)} stroke={o ? b.blob2 : b.primary} strokeWidth={3} opacity={(1 - t) * 0.45} />;
    }))}
  </svg>;
};

// الأشكال القديمة (مرح)
type Kind = "circle" | "ring" | "tri" | "x" | "star" | "wave";
const KINDS: Kind[] = ["circle", "ring", "tri", "x", "star", "wave"];
const Confetti: React.FC<{ seed: string; count: number }> = ({ seed, count }) => {
  const b = useBrand(); const frame = useFrame(); const { fps, width, height } = useVideoConfig();
  return <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
    {edgeSpots(seed, count, width, height).map((s, i) => {
      const k = KINDS[Math.floor(s.r("k") * KINDS.length)], c = b.confetti[Math.floor(s.r("c") * b.confetti.length)], z = 18 + s.r("s") * 26;
      const p = spring({ frame: frame - Math.floor(s.r("d") * 12), fps, config: { damping: 11, stiffness: 140 } });
      const el = k === "circle" ? <circle r={z} fill={c} /> : k === "ring" ? <circle r={z} fill="none" stroke={c} strokeWidth={z * 0.35} />
        : k === "tri" ? <polygon points={`0,${-z} ${z},${z * 0.8} ${-z},${z * 0.8}`} fill={c} /> : k === "x" ? <path d={`M${-z} ${-z}L${z} ${z}M${z} ${-z}L${-z} ${z}`} stroke={c} strokeWidth={z * 0.45} strokeLinecap="round" />
        : k === "star" ? <path d={STAR} fill={c} transform={`scale(${z * 1.2})`} /> : <path d={`M${-z * 1.6} 0 Q${-z * 0.8} ${-z} 0 0 T${z * 1.6} 0`} fill="none" stroke={c} strokeWidth={z * 0.35} strokeLinecap="round" />;
      return <g key={i} opacity={p} transform={`translate(${s.x} ${s.y + Math.sin(frame * 0.06 + i) * 12}) scale(${p}) rotate(${s.r("r") * 360 + frame * (s.r("sp") - 0.5) * 1.4})`}>{el}</g>;
    })}
  </svg>;
};

export const Decor: React.FC<{ style: DecorStyle; seed: string; amount: "full" | "light" }> = ({ style, seed, amount }) => {
  const n = amount === "light" ? 3 : 5;
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    {style === "orbs" && <Orbs seed={seed} count={n} />}
    {style === "sparkles" && <Sparkles seed={seed} count={n} />}
    {style === "lines" && <Lines seed={seed} />}
    {style === "rings" && <Rings seed={seed} />}
    {style === "confetti" && <Confetti seed={seed} count={amount === "light" ? 7 : 12} />}
  </AbsoluteFill>;
};

import React from "react";
import { Img, interpolate, useVideoConfig } from "remotion";
import { useBrand } from "../brand";
import { useFrame } from "../time";
import { asset } from "../assets";
import { DrawIcon } from "../components/DrawIcon";
import { Cursor, EASE, alpha, glow, prog, reveal } from "./kit";
import { BrandLogo } from "../components/BrandLogo";
import type { Scene } from "../types";

const body = (b: any) => `"${b.fontBody || "IBM Plex Sans Arabic"}", "IBM Plex Sans Arabic", sans-serif`;
const disp = (b: any) => `"${b.font}", "Alexandria", "IBM Plex Sans Arabic", sans-serif`;

/* ===== عنوان بطبقات: eyebrow صغير ← عنوان ضخم كلمة كلمة مع إيقاع الحديث ← سطر صغير ===== */
export const Headline: React.FC<{ text?: string; highlight?: string[]; eyebrow?: string; sub?: string; size?: number; delay?: number; wordGap?: number; subDelay?: number; accent?: string; center?: boolean }> =
  ({ text = "", highlight = [], eyebrow, sub, size, delay = 0, wordGap = 16, subDelay, accent, center = true }) => {
  const b = useBrand(); const f = useFrame(); const neon = accent || b.primary;
  const words = text.split(/\s+/).filter(Boolean);
  const fs = size ?? (text.length > 34 ? 78 : text.length > 22 ? 92 : text.length > 12 ? 112 : 132);
  const endW = subDelay ?? (delay + 6 + words.length * wordGap);
  return <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: center ? "center" : "flex-start", textAlign: center ? "center" : "start" }}>
    {eyebrow && <div style={{ fontFamily: body(b), fontSize: 36, fontWeight: 500, color: b.muted, letterSpacing: 1, marginBottom: 18, ...reveal(prog(f, delay, 18), { y: 20 }) }}>
      <span style={{ color: neon, textShadow: glow(neon, 0.5, b.isDark) }}>● </span>{eyebrow}</div>}
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: center ? "center" : "flex-start", gap: "0 0.28em", fontFamily: disp(b), fontWeight: 800, fontSize: fs, lineHeight: 1.28 }}>
      {words.map((w, i) => {
        const hl = highlight.some((h) => h && w.includes(h));
        const wStart = delay + 6 + i * wordGap;
        const p = prog(f, wStart, 20);
        const isActive = f >= wStart && f < wStart + wordGap + 6;
        const activeScale = isActive ? 1.05 : 1;
        return <span key={i} style={{ display: "inline-block", color: hl ? neon : b.text, textShadow: hl ? glow(neon, 1, b.isDark) : "none",
          transform: `scale(${activeScale})`, transition: "transform 0.15s ease-out", ...reveal(p, { y: 10, scale: 0.98 }) }}>{w}</span>;
      })}
    </div>
    {sub && <div style={{ fontFamily: body(b), fontSize: 32, fontWeight: 400, color: b.muted, marginTop: 26, maxWidth: 720, lineHeight: 1.6, ...reveal(prog(f, endW, 20), { y: 20 }) }}>{sub}</div>}
  </div>;
};

const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; strong?: boolean }> = ({ children, style, strong }) => {
  const b = useBrand();
  const bg = b.isDark
    ? `linear-gradient(160deg, #FFFFFF14, #FFFFFF05 60%, ${alpha(b.primary, 0.06)})`
    : `linear-gradient(160deg, #FFFFFFFA, #FFFFFFF5 60%, ${alpha(b.primary, 0.04)})`;
  const border = b.isDark ? "1.5px solid #FFFFFF1C" : `1.5px solid ${b.cardBorder || "rgba(0,0,0,0.08)"}`;
  const shadow = b.isDark
    ? `inset 0 1px 0 #FFFFFF22, 0 30px 80px #0009${strong ? `, 0 0 60px ${alpha(b.primary, 0.18)}` : ""}`
    : `0 16px 40px rgba(15, 23, 42, 0.06), 0 2px 6px rgba(15, 23, 42, 0.04)${strong ? `, 0 0 30px ${alpha(b.primary, 0.12)}` : ""}`;
  return <div style={{ background: bg, border, borderRadius: 36, boxShadow: shadow, ...style }}>{children}</div>;
};
const NeonIcon: React.FC<{ name: string; size: number; start?: number; color?: string }> = ({ name, size, start = 0, color }) => {
  const b = useBrand(); const c = color || b.primary;
  return <div style={{ width: size, height: size, borderRadius: size * 0.3, display: "grid", placeItems: "center", flexShrink: 0,
    background: b.isDark ? `radial-gradient(circle at 50% 35%, ${alpha(c, 0.28)}, ${alpha(c, 0.06)} 70%)` : alpha(c, 0.14),
    border: `1.5px solid ${alpha(c, 0.45)}`, boxShadow: `0 4px 16px ${alpha(c, 0.15)}` }}>
    <DrawIcon name={name} size={size * 0.52} color={c} start={start} strokeWidth={2.2} />
  </div>;
};

/* ===== pop: كلمة ضخمة نيون تظهر كبطل المشهد بالتزامن مع الحديث ===== */
const NPop: React.FC<{ s: any }> = ({ s }) => {
  const b = useBrand(); const f = useFrame();
  const big = s.bgWord || "";
  // الكلمة الكبيرة تظهر عند ثانية 1.6 (فريم 48) بالتزامن مع عبارة "بتحلم فيه؟"
  const p = prog(f, 48, 22);
  const bs = big ? Math.min(250, Math.floor(1700 / Math.max(3, big.replace(/\s/g, "").length))) : 0;
  return <div style={{ width: "100%", textAlign: "center" }}>
    <Headline text={s.text} eyebrow={s.eyebrow} size={s.text.length > 22 ? 70 : 84} highlight={s.highlight} wordGap={14} />
    {big && <div style={{ fontFamily: disp(b), fontWeight: 900, fontSize: bs, lineHeight: 1.15, color: b.primary, marginTop: 10,
      textShadow: glow(b.primary, 1.2, b.isDark), ...reveal(p, { y: 28, scale: 1.14 }) }}>{big}</div>}
    {s.sub && <div style={{ fontFamily: body(b), fontSize: 32, color: b.muted, marginTop: 22, ...reveal(prog(f, 78, 20), { y: 16 }) }}>{s.sub}</div>}
  </div>;
};

/* ===== counter: رقم نيون ضخم داخل حلقة بتنرسم ===== */
const NCounter: React.FC<{ s: any }> = ({ s }) => {
  const b = useBrand(); const f = useFrame(); const { fps } = useVideoConfig();
  const t = interpolate(f, [6, fps * 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
  const from = s.from ?? 0; const v = from + (s.to - from) * t; const dec = Number.isInteger(s.to) ? 0 : 2;
  const R = 330, C = 2 * Math.PI * R;
  return <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
    {s.eyebrow && <Headline text="" eyebrow={s.eyebrow} />}
    <div style={{ position: "relative", width: 760, height: 760, display: "grid", placeItems: "center", ...reveal(prog(f, 0, 24), { y: 0, scale: 0.85 }) }}>
      <svg width={760} height={760} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
        <circle cx={380} cy={380} r={R} fill="none" stroke="#FFFFFF10" strokeWidth={3} />
        <circle cx={380} cy={380} r={R} fill="none" stroke={b.primary} strokeWidth={6} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - t * 0.78)} style={{ filter: `drop-shadow(0 0 14px ${b.primary})` }} />
      </svg>
      <div style={{ direction: "ltr", fontFamily: disp(b), fontWeight: 900, fontSize: 230, color: b.primary, textShadow: glow(b.primary, 1.2, b.isDark), fontVariantNumeric: "tabular-nums" }}>
        {s.prefix}{v.toFixed(dec)}{s.suffix}</div>
    </div>
    {s.label && <div style={{ fontFamily: disp(b), fontWeight: 700, fontSize: 66, color: b.text, marginTop: -10, ...reveal(prog(f, fps * 1.2, 20), { y: 24 }) }}>{s.label}</div>}
    {s.sub && <div style={{ fontFamily: body(b), fontSize: 32, color: b.muted, marginTop: 14, ...reveal(prog(f, fps * 1.4, 20), { y: 16 }) }}>{s.sub}</div>}
  </div>;
};

/* ===== list: صفوف زجاجية بأرقام mono وعلامات نيون ===== */
const NList: React.FC<{ s: any }> = ({ s }) => {
  const b = useBrand(); const f = useFrame(); const off = s.title ? 14 : 0;
  return <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 22 }}>
    {s.title && <div style={{ marginBottom: 20 }}><Headline text={s.title} eyebrow={s.eyebrow} size={96} highlight={s.highlight} /></div>}
    {s.items.map((it: string, i: number) => { const p = prog(f, off + i * 9, 24);
      return <div key={i}><Glass style={{ display: "flex", alignItems: "center", gap: 28, padding: "30px 36px", opacity: p,
        transform: `translate3d(${(1 - p) * -80}px, 0, 0)`, willChange: p < 1 ? "transform, opacity" : undefined }}>
        <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 30, color: b.muted, direction: "ltr" }}>0{i + 1}</span>
        <span style={{ flex: 1, fontFamily: disp(b), fontWeight: 700, fontSize: 58, color: b.text, lineHeight: 1.35 }}>{it}</span>
        <div style={{ width: 62, height: 62, borderRadius: 31, display: "grid", placeItems: "center", background: alpha(b.primary, 0.14), border: `1.5px solid ${alpha(b.primary, 0.6)}`, boxShadow: `0 0 26px ${alpha(b.primary, 0.5)}` }}>
          <svg width={30} height={30} viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke={b.primary} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(f, off + i * 9 + 10, 16)} /></svg></div>
      </Glass></div>; })}
  </div>;
};

/* ===== features: كروت زجاجية متزامنة مع الحديث وتبرز كل دولة على حدة ===== */
const NFeatures: React.FC<{ s: any }> = ({ s }) => {
  const b = useBrand(); const f = useFrame(); const cols = s.items.length === 3 ? 1 : 2;
  // أوقات ظهور كل وجهة متزامنة مع نطقها في الفويس أوفر (المشهد مدته 330 فريم / 11 ثانية):
  // 0-48 فريم: تمهيد الخيارات -> العنوان فقط
  // 48-138 فريم: تُركيا (1.6s - 4.6s)
  // 138-228 فريم: قُبرص (4.6s - 7.6s)
  // 228-320 فريم: كازاخستان (7.6s - 10.7s)
  const itemTimings = s.items.length === 3 ? [48, 138, 228] : s.items.map((_: any, i: number) => 12 + i * 24);
  const activeWindows = s.items.length === 3 ? [[48, 138], [138, 228], [228, 315]] : [];

  return <div style={{ width: "100%" }}>
    {s.title && <div style={{ marginBottom: 36 }}><Headline text={s.title} eyebrow={s.eyebrow} size={92} highlight={s.highlight} wordGap={14} /></div>}
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 24 }}>
      {s.items.map((it: any, i: number) => {
        const st = itemTimings[i] ?? (12 + i * 20);
        const p = prog(f, st, 22);
        if (p <= 0) return null; // لا تظهر البطاقة قبل بدء الحديث عنها
        const win = activeWindows[i];
        const isActive = win ? (f >= win[0] && f < win[1]) : false;
        const activeScale = isActive ? 1.025 : 1;
        const activeBorder = isActive ? `2px solid ${b.primary}` : (b.isDark ? "1.5px solid #FFFFFF1C" : `1.5px solid ${b.cardBorder || "rgba(0,0,0,0.08)"}`);
        const activeShadow = isActive ? `0 16px 40px rgba(201, 151, 50, 0.20), 0 4px 12px rgba(20, 33, 61, 0.08)` : undefined;

        return <div key={i} style={{ transform: `scale(${activeScale})`, transition: "transform 0.25s ease-out" }}>
          <Glass strong={isActive} style={{ padding: cols === 1 ? "26px 36px" : "40px 24px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "flex-start", gap: 28,
            border: activeBorder, boxShadow: activeShadow,
            opacity: p, transform: `translate3d(0, ${(1 - p) * 36}px, 0)`, willChange: p < 1 ? "transform, opacity" : undefined }}>
            <NeonIcon name={it.icon} size={cols === 1 ? 96 : 120} start={st + 2} color={isActive ? b.primary : undefined} />
            <div style={{ flex: 1, fontFamily: disp(b), fontWeight: isActive ? 800 : 700, fontSize: cols === 1 ? 52 : 46, color: isActive ? b.primary : b.text, textAlign: "start", lineHeight: 1.35, transition: "color 0.2s ease" }}>
              {it.label}
            </div>
          </Glass>
        </div>;
      })}
    </div>
    {s.sub && <div style={{ fontFamily: body(b), fontSize: 32, color: b.muted, marginTop: 28, textAlign: "center", ...reveal(prog(f, 255, 20), { y: 16 }) }}>{s.sub}</div>}
  </div>;
};

/* ===== icon: بلاطة زجاج نيون + حلقات نبض + عنوان ===== */
const NIcon: React.FC<{ s: any }> = ({ s }) => {
  const b = useBrand(); const f = useFrame(); const p = prog(f, 0, 26);
  return <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 80 }}>
    <div style={{ position: "relative", ...reveal(p, { y: 40, scale: 0.75 }) }}>
      {[0, 1, 2].map((k) => { const t = ((f - 10 + k * 16) % 48) / 48; return f > 10 && <div key={k} style={{ position: "absolute", inset: -30, borderRadius: 120, border: `2px solid ${b.primary}`, opacity: (1 - t) * 0.4, transform: `scale(${1 + t * 0.5})` }} />; })}
      <NeonIcon name={s.icon} size={330} start={8} />
    </div>
    <Headline text={s.text} highlight={s.highlight} eyebrow={s.eyebrow} sub={s.sub} delay={12} size={s.text.length > 24 ? 80 : 96} />
  </div>;
};

/* ===== alert: أحمر نيون مع glitch (فصل ألوان) وهزة ===== */
const NAlert: React.FC<{ s: any }> = ({ s }) => {
  const b = useBrand(); const f = useFrame(); const p = prog(f, 0, 14);
  const g = f > 4 && f < 26 && f % 5 < 2 ? 1 : 0; const shake = f > 6 && f < 24 ? Math.sin(f * 2.3) * (24 - f) * 1.1 : 0;
  const txt: React.CSSProperties = { fontFamily: disp(b), fontWeight: 900, fontSize: s.text.length > 22 ? 96 : 118, lineHeight: 1.3, textAlign: "center" };
  return <div style={{ width: "100%", position: "relative", transform: `translateX(${shake}px) scale(${1.4 - p * 0.4})`, opacity: p }}>
    {s.eyebrow && <div style={{ textAlign: "center" }}><Headline text="" eyebrow={s.eyebrow} accent={b.accent} /></div>}
    <div style={{ position: "relative" }}>
      {g ? <><div style={{ ...txt, position: "absolute", inset: 0, color: "#00E5FF", opacity: 0.7, transform: "translate(-10px, 3px)" }}>{s.text}</div>
        <div style={{ ...txt, position: "absolute", inset: 0, color: b.accent, opacity: 0.8, transform: "translate(10px, -3px)" }}>{s.text}</div></> : null}
      <div style={{ ...txt, position: "relative", color: b.accent, textShadow: glow(b.accent, 1.1, b.isDark) }}>{s.text}</div>
    </div>
    {s.sub && <div style={{ fontFamily: body(b), fontSize: 32, color: b.muted, marginTop: 22, textAlign: "center" }}>{s.sub}</div>}
  </div>;
};

/* ===== cta: شارة اللوغو الذكية + زر تفاعلي + ماوس متزامن مع الصوت ===== */
const NCta: React.FC<{ s: any }> = ({ s }) => {
  const b = useBrand(); const f = useFrame();
  const bp = prog(f, 6, 22);
  const click = 188; const hit = f >= click;
  const flash = hit ? Math.max(0, 1 - (f - click) / 18) : 0;
  const btnBg = hit ? b.primary : (b.isDark ? "#FFFFFF10" : "#FFFFFF");
  const btnColor = hit ? (b.isDark ? "#04150B" : "#FFFFFF") : b.text;
  return <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
    <div style={{ marginBottom: 24, ...reveal(bp, { y: 20 }) }}>
      <BrandLogo size={85} variant="full" />
    </div>
    {s.sub && (
      <div style={{ fontFamily: body(b), fontSize: 32, fontWeight: 500, color: b.muted, marginBottom: 20, maxWidth: 720, textAlign: "center", lineHeight: 1.5, ...reveal(prog(f, 18, 20), { y: 16 }) }}>
        {s.sub}
      </div>
    )}
    <Headline text={s.text} highlight={s.highlight} eyebrow={s.eyebrow} delay={76} wordGap={16} size={s.text.length > 20 ? 84 : 100} />
    <div style={{ marginTop: 38, position: "relative", ...reveal(prog(f, 145, 20), { y: 24, scale: 0.88 }) }}>
      <div style={{ direction: "rtl", fontFamily: disp(b), fontWeight: 800, fontSize: 50, color: btnColor, padding: "24px 60px", borderRadius: 100,
        background: btnBg, border: `2px solid ${b.isDark ? alpha(b.primary, 0.8) : b.primary}`,
        boxShadow: b.isDark ? `0 0 ${30 + flash * 50}px ${alpha(b.primary, 0.35 + flash * 0.4)}, inset 0 1px 0 #FFFFFF30` : `0 12px 30px rgba(0,0,0,0.06), 0 0 20px ${alpha(b.primary, 0.15)}`,
        transform: `translate3d(0, 0, 0) scale(${f >= click && f < click + 8 ? 0.94 : 1})`, textShadow: hit ? "none" : glow(b.primary, 0.5, b.isDark), willChange: "transform" }}>
        {s.button || s.sub || b.handle}
      </div>
      <Cursor keys={[{ f: 155, x: 520, y: 240 }, { f: 180, x: 330, y: 70 }, { f: 210, x: 350, y: 90 }]} clicks={[click]} />
    </div>
  </div>;
};

/* ===== image: إطار بطاقة مستقيمة وثابتة (التزاماً بالقاعدة 4 من edit-rules.md) ===== */
const NImage: React.FC<{ s: any }> = ({ s }) => {
  const b = useBrand(); const f = useFrame(); const p = prog(f, 0, 30);
  const img = <div style={{ width: "100%" }}><div style={{ borderRadius: 40, overflow: "hidden", border: "1.5px solid #FFFFFF24",
    boxShadow: `0 50px 120px #000C, 0 0 80px ${alpha(b.primary, 0.22)}`, opacity: p, filter: p < 1 ? `blur(${(1 - p) * 16}px)` : undefined,
    transform: `translateY(${(1 - p) * 40}px) scale(${0.96 + p * 0.04})` }}>
    <Img src={asset(s.src)} style={{ width: "100%", display: "block", maxHeight: 980, objectFit: s.mode === "float" ? "contain" : "cover" }} /></div></div>;
  const t = (s.text || s.eyebrow) ? <Headline text={s.text} highlight={s.highlight} eyebrow={s.eyebrow} sub={s.sub} delay={14} size={80} /> : null;
  return <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 60 }}>{s.textPosition === "top" && t}{img}{s.textPosition !== "top" && t}</div>;
};

/* ===== search: شريط بحث زجاجي بيكتب + ماوس بيكبس + عنوان ===== */
const NSearch: React.FC<{ s: any }> = ({ s }) => {
  const b = useBrand(); const f = useFrame(); const q: string = s.query || "";
  const n = Math.floor(Math.max(0, f - 12) / 1.4); const typed = q.slice(0, n); const doneAt = 12 + q.length * 1.4; const click = Math.round(doneAt + 14);
  const bp = prog(f, 0, 22); const hit = f >= click;
  return <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 70 }}>
    <div style={{ position: "relative", width: "100%", ...reveal(bp, { y: 40, blur: 16, scale: 0.9 }) }}>
      <Glass strong={hit} style={{ display: "flex", alignItems: "center", gap: 24, padding: "30px 40px", borderRadius: 100, border: `2px solid ${hit ? alpha(b.primary, 0.8) : "#FFFFFF33"}` }}>
        <span style={{ flex: 1, fontFamily: body(b), fontSize: 46, color: b.text, whiteSpace: "nowrap", overflow: "hidden" }}>{typed}
          <span style={{ opacity: f % 16 < 8 && f < click + 10 ? 1 : 0, color: b.primary }}>|</span></span>
        <div style={{ width: 76, height: 76, borderRadius: 38, display: "grid", placeItems: "center", background: hit ? b.primary : alpha(b.primary, 0.15), boxShadow: `0 0 ${hit ? 50 : 20}px ${alpha(b.primary, 0.6)}` }}>
          <DrawIcon name="Search" size={40} color={hit ? "#04150B" : b.primary} strokeWidth={2.4} /></div>
      </Glass>
      <Cursor keys={[{ f: Math.round(doneAt - 10), x: 420, y: 260 }, { f: click - 2, x: 70, y: 70 }, { f: click + 40, x: 90, y: 110 }]} clicks={[click]} />
    </div>
    {s.text && <Headline text={s.text} highlight={s.highlight} eyebrow={s.eyebrow} sub={s.sub} delay={click + 4} />}
  </div>;
};

/* ===== chart: خط نيون بيرسم حاله + قيمة ===== */
const NChart: React.FC<{ s: any }> = ({ s }) => {
  const b = useBrand(); const f = useFrame(); const pts: number[] = s.points?.length > 1 ? s.points : [2, 3, 2.5, 5, 4, 8];
  const W = 900, H = 520, mn = Math.min(...pts), mx = Math.max(...pts);
  const xy = pts.map((v, i) => [i / (pts.length - 1) * W, H - 40 - ((v - mn) / (mx - mn || 1)) * (H - 90)]);
  const d = xy.map(([x, y], i) => { if (!i) return `M${x},${y}`; const [px, py] = xy[i - 1]; const cx = (px + x) / 2; return `C${cx},${py} ${cx},${y} ${x},${y}`; }).join(" ");
  const t = prog(f, 8, 40); const last = xy[xy.length - 1];
  return <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 90 }}>
    {(s.title || s.eyebrow) && <Headline text={s.title || ""} eyebrow={s.eyebrow} size={88} highlight={s.highlight} />}
    <div style={{ position: "relative", width: W, height: H, ...reveal(prog(f, 0, 20), { y: 30, blur: 10 }) }}>
      <svg width={W} height={H} style={{ overflow: "visible" }}>
        <defs><linearGradient id="chfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={b.primary} stopOpacity="0.35" /><stop offset="1" stopColor={b.primary} stopOpacity="0" /></linearGradient>
          <filter id="chglow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
          <clipPath id="chclip"><rect width={W * t} height={H} /></clipPath></defs>
        {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={0} x2={W} y1={H * k} y2={H * k} stroke="#FFFFFF10" strokeWidth={1.5} />)}
        <g clipPath="url(#chclip)"><path d={`${d} L${W},${H} L0,${H} Z`} fill="url(#chfill)" /></g>
        <path d={d} fill="none" stroke={b.primary} strokeWidth={14} opacity={0.6} filter="url(#chglow)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
        <path d={d} fill="none" stroke={b.primary} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
        <circle cx={last[0]} cy={last[1]} r={14 + Math.sin(f / 5) * 3} fill={b.primary} opacity={t > 0.98 ? 1 : 0} style={{ filter: `drop-shadow(0 0 16px ${b.primary})` }} />
      </svg>
      <div style={{ position: "absolute", left: last[0] - 230, top: last[1] - 40, direction: "ltr", fontFamily: disp(b), fontWeight: 900, fontSize: 84, color: b.primary, textShadow: glow(b.primary), opacity: prog(f, 44, 16) }}>
        {s.prefix}{pts[pts.length - 1]}{s.suffix}</div>
    </div>
    {s.text && <Headline text={s.text} highlight={s.highlight} sub={s.sub} delay={40} size={72} />}
  </div>;
};

/* ===== burst: مجلد زجاجي + ماوس + كروت بتطير 3D ===== */
const NBurst: React.FC<{ s: any }> = ({ s }) => {
  const b = useBrand(); const f = useFrame(); const click = 22; const open = prog(f, click + 2, 16);
  const items: string[] = (s.items || []).slice(0, 10);
  return <div style={{ width: "100%", height: 1300, position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
    <div style={{ position: "absolute", left: "50%", bottom: 330, width: 0, height: 0, perspective: 1400 }}>
      {items.map((it, i) => { const st = click + 6 + i * 3.2; const t = interpolate(f, [st, st + 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
        if (t <= 0) return null; const ang = (i % 2 ? 1 : -1) * (6 + (i * 37) % 22); const dist = 380 + (i * 53) % 300;
        const x = Math.sin(ang * Math.PI / 180) * dist * 1.6 * t + ((i * 71) % 160 - 80) * t, y = -dist * t - Math.max(0, f - st - 46) * 1.2;
        return <div key={i} style={{ position: "absolute", left: -210, top: -60, width: 420, transform: `translate(${x}px, ${y}px) rotateZ(${ang * t * 0.9}deg) rotateY(${(1 - t) * 60 + ang}deg) scale(${0.4 + t * 0.6})`, opacity: Math.min(1, t * 3) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 22px", borderRadius: 18, background: `linear-gradient(120deg, ${alpha(b.primary, 0.5)}, ${alpha(b.blob2, 0.35)} 60%, #0B0F0DCC)`,
            border: `1.5px solid ${alpha(b.primary, 0.6)}`, boxShadow: `0 0 36px ${alpha(b.primary, 0.35)}, 0 20px 40px #000A` }}>
            <div style={{ width: 54, height: 54, borderRadius: 12, background: `linear-gradient(135deg, #FFFFFF40, #FFFFFF10)`, display: "grid", placeItems: "center" }}><DrawIcon name={s.icon} size={30} color="#fff" start={0} /></div>
            <span style={{ fontFamily: disp(b), fontWeight: 700, fontSize: 34, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it}</span>
          </div></div>; })}
    </div>
    <div style={{ position: "absolute", left: "50%", bottom: 250, transform: `translateX(-50%) scale(${f >= click && f < click + 8 ? 0.93 : 1})`, ...reveal(prog(f, 0, 22), { y: 60, blur: 18, scale: 0.8 }) }}>
      <div style={{ position: "absolute", inset: -80, borderRadius: "50%", background: `radial-gradient(circle, ${alpha(b.primary, 0.35 + open * 0.3)}, transparent 65%)` }} />
      <svg width={300} height={230} viewBox="0 0 300 230" style={{ position: "relative", overflow: "visible" }}>
        <defs><linearGradient id="fold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={alpha(b.primary, 0.35)} /><stop offset="1" stopColor={alpha(b.blob2, 0.12)} /></linearGradient></defs>
        <path d="M14 38 Q14 20 32 20 H112 L136 44 H268 Q286 44 286 62 V206 Q286 222 268 222 H32 Q14 222 14 206 Z" fill="url(#fold)" stroke={alpha(b.primary, 0.8)} strokeWidth={2.5} />
        <path d={`M14 ${84 - open * 18} Q14 ${72 - open * 18} 30 ${72 - open * 18} H270 Q286 ${72 - open * 18} 286 ${84 - open * 18} V206 Q286 222 268 222 H32 Q14 222 14 206 Z`} fill={alpha(b.primary, 0.18)} stroke="#FFFFFF33" strokeWidth={2} />
      </svg>
      <div style={{ position: "absolute", left: 110, top: 110 - open * 40, filter: `drop-shadow(0 0 18px ${b.primary})` }}><DrawIcon name={s.icon} size={80} color={b.primary} start={4} strokeWidth={2.2} /></div>
      <Cursor keys={[{ f: 4, x: 330, y: 330 }, { f: click - 2, x: 170, y: 150 }, { f: click + 50, x: 240, y: 260 }]} clicks={[click]} />
    </div>
    {s.text && <div style={{ position: "absolute", bottom: 0, width: "100%" }}><Headline text={s.text} highlight={s.highlight} eyebrow={s.eyebrow} delay={click + 30} size={80} /></div>}
  </div>;
};

export const renderNeon = (s: Scene): React.ReactNode => {
  const a: any = s;
  switch (s.type) {
    case "pop": return <NPop s={a} />;
    case "words": return <Headline text={a.text} highlight={a.highlight} eyebrow={a.eyebrow} sub={a.sub} wordGap={20} subDelay={135} />;
    case "counter": return <NCounter s={a} />;
    case "list": return <NList s={a} />;
    case "alert": return <NAlert s={a} />;
    case "cta": return <NCta s={a} />;
    case "icon": return <NIcon s={a} />;
    case "features": return <NFeatures s={a} />;
    case "image": return <NImage s={a} />;
    case "search": return <NSearch s={a} />;
    case "chart": return <NChart s={a} />;
    case "burst": return <NBurst s={a} />;
  }
};

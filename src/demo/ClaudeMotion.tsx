import React from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame } from "remotion";
import { FontGate } from "../components/FontLoader";
import { DrawIcon } from "../components/DrawIcon";
import { Atmos, Badge, clamp, Cursor, ease, Finish, Ghost, glow, Panel, Reveal, SelectBox, Shot, T } from "./kit";

const H1: React.CSSProperties = { fontFamily: T.ar, fontWeight: 800, color: T.text, lineHeight: 1.15, textAlign: "center" };
const Neon: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: T.neon, textShadow: glow(T.neon, 0.6) }}>{children}</span>;

// ---------- 1. الهوك ----------
export const S1: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const glowP = interpolate(f, [22, 40], [0, 1], clamp);
  return (
    <Shot d={d}>
      <Ghost text="MOTION MOTION" top={520} size={480} speed={1.2} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 360 }}>
        <Reveal at={4}><div style={{ fontFamily: T.body, fontSize: 54, color: T.dim, fontWeight: 500, letterSpacing: 2 }}>كيف بتعمل</div></Reveal>
        <Reveal at={10} dur={22}><div style={{ ...H1, fontSize: 330, lineHeight: 1.05, textShadow: glowP > 0 ? `0 0 ${40 * glowP}px ${T.neon}55` : "none" }}>موشن</div></Reveal>
        <Reveal at={18} dur={22}><div style={{ ...H1, fontSize: 250, lineHeight: 1.05, color: "transparent", WebkitTextStroke: `4px ${T.neon}`,
          filter: `drop-shadow(0 0 ${20 * glowP}px ${T.neon}88)` }}>غرافيك</div></Reveal>
        <Reveal at={34}><div style={{ fontFamily: T.body, fontSize: 58, color: T.text, fontWeight: 600, marginTop: 50 }}>
          بـ <span style={{ fontFamily: T.en, fontSize: 70, letterSpacing: 3 }}>CLAUDE</span> — وبدون After Effects</div></Reveal>
      </AbsoluteFill>
      <SelectBox at={44} x={70} y={455} w={940} h={300} />
      <Cursor path={[[40, 1000, 1500], [60, 1010, 755], [80, 1030, 780]]} clickAt={[62]} />
    </Shot>
  );
};

// ---------- 2. رسالة وحدة ----------
const PROMPT = "اعملي ريل موشن غرافيك عن أدوات الـ AI، بهوية براندي، 20 ثانية";
export const S2: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const chars = Math.floor(interpolate(f, [26, 70], [0, PROMPT.length], clamp));
  const tilt = interpolate(f, [0, 40], [1, 0], { ...clamp, easing: ease });
  const sent = f > 78;
  const reply = spring({ frame: f - 84, fps: 30, config: { damping: 14 } });
  return (
    <Shot d={d}>
      <Ghost text="PROMPT PROMPT" top={1180} size={420} speed={-1} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Reveal at={2}><div style={{ ...H1, fontSize: 130 }}>كل المطلوب منك</div></Reveal>
        <Reveal at={10}><div style={{ ...H1, fontSize: 150 }}><Neon>رسالة وحدة</Neon></div></Reveal>
        <div style={{ marginTop: 90, perspective: 1600 }}>
          <div style={{ transform: `rotateX(${tilt * 18}deg) rotateY(${tilt * -22}deg) translateY(${tilt * 200}px)`, opacity: 1 - tilt * 0.8 }}>
            <Panel title="claude.ai" w={900}>
              <div style={{ padding: 36, minHeight: 420, display: "flex", flexDirection: "column", gap: 28 }}>
                {sent && <div style={{ alignSelf: "flex-start", background: "#23302B", color: T.text, fontFamily: T.body, fontSize: 38,
                  padding: "20px 28px", borderRadius: 26, maxWidth: 700, lineHeight: 1.5 }}>{PROMPT}</div>}
                {sent && <div style={{ alignSelf: "flex-end", display: "flex", gap: 16, alignItems: "center", opacity: reply,
                  transform: `translateY(${(1 - reply) * 30}px)` }}>
                  <div style={{ fontFamily: T.body, fontSize: 36, color: T.text }}>تمام! عم جهّز المشاهد…</div>
                  <div style={{ transform: `rotate(${f * 4}deg)` }}><DrawIcon name="Sparkle" size={52} color={T.warm} start={84} strokeWidth={2.2} /></div>
                </div>}
                <div style={{ marginTop: "auto", background: "#0B0F0E", border: `2px solid ${f > 20 && !sent ? T.neon + "88" : "rgba(255,255,255,0.08)"}`,
                  borderRadius: 24, padding: "24px 28px", display: "flex", alignItems: "center", gap: 20 }}>
                  <div style={{ flex: 1, fontFamily: T.body, fontSize: 36, color: sent ? T.dim : T.text, lineHeight: 1.5, minHeight: 54 }}>
                    {sent ? "Reply to Claude…" : PROMPT.slice(0, chars)}
                    {!sent && <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: T.neon }}>|</span>}
                  </div>
                  <div style={{ width: 72, height: 72, borderRadius: 20, background: chars > 5 ? T.neon : "#2A3330", display: "flex",
                    alignItems: "center", justifyContent: "center", transform: `scale(${f > 74 && f < 80 ? 0.85 : 1})` }}>
                    <svg width={36} height={36} viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke={T.bg} strokeWidth={3} fill="none" strokeLinecap="round" /></svg>
                  </div>
                </div>
              </div>
            </Panel>
          </div>
        </div>
      </AbsoluteFill>
      <Cursor path={[[50, 900, 1700], [72, 150, 1125], [100, 700, 1750]]} clickAt={[75]} />
    </Shot>
  );
};

// ---------- 3. الكود ----------
type Tok = [string, string];
const K = "#C792EA", S = "#C3E88D", F = "#82AAFF", P = "#EDEDE8", C = "#546E7A", N = T.neon;
const CODE: Tok[][] = [
  [["import", K], [" { spring, useCurrentFrame } ", P], ["from", K], [' "remotion"', S]],
  [],
  [["export const", K], [" Hook ", F], ["= () => {", P]],
  [["  const", K], [" frame ", P], ["= ", P], ["useCurrentFrame", F], ["();", P]],
  [["  const", K], [" s ", P], ["= ", P], ["spring", F], ["({ frame, fps: ", P], ["30", N], [" });", P]],
  [["  // ", C], ["العنوان بيطلع من القناع", C]],
  [["  return", K], [" <", P], ["Title", F], [" scale", N], ["={s}>", P]],
  [["    ", P], ["موشن غرافيك", S]],
  [["  </", P], ["Title", F], [">;", P]],
  [["};", P]],
];
export const S3: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 30], [0, 1], { ...clamp, easing: ease });
  return (
    <Shot d={d}>
      <Ghost text="CODE CODE CODE" top={260} size={520} speed={1.4} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 330 }}>
        <Reveal at={2}><div style={{ ...H1, fontSize: 140 }}><span style={{ fontFamily: T.en, letterSpacing: 4 }}>Claude</span> بيكتب</div></Reveal>
        <Reveal at={9}><div style={{ ...H1, fontSize: 170 }}><Neon>الكود</Neon> عنك</div></Reveal>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 860, left: 70, perspective: 1800 }}>
        <div style={{ transform: `rotateY(${(1 - p) * 30 + 10}deg) rotateX(4deg) translateX(${(1 - p) * -300}px)`, opacity: p }}>
          <Panel title="Hook.tsx — remotion" w={940}>
            <div style={{ padding: "26px 0", fontFamily: T.mono, fontSize: 30, lineHeight: 1.75, direction: "ltr" }}>
              {CODE.map((line, i) => {
                const lp = interpolate(f, [14 + i * 5, 22 + i * 5], [0, 1], clamp);
                return (
                  <div key={i} style={{ display: "flex", opacity: lp, transform: `translateX(${(1 - lp) * -30}px)`,
                    background: i === 6 && f > 70 ? "rgba(43,227,167,0.08)" : "transparent" }}>
                    <span style={{ width: 70, textAlign: "right", color: "#3B4643", paddingRight: 24 }}>{i + 1}</span>
                    <span style={{ whiteSpace: "pre" }}>{line.map(([t, c], j) => <span key={j} style={{ color: c, direction: /[\u0600-\u06FF]/.test(t) ? "rtl" : "ltr", unicodeBidi: "isolate" }}>{t}</span>)}</span>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      </div>
      {/* لوحة أمامية مغبشة (عمق ميدان) */}
      <div style={{ position: "absolute", bottom: -60, right: -80, filter: "blur(10px)", opacity: 0.8,
        transform: `rotate(-12deg) translateY(${(1 - p) * 200}px)` }}>
        <Panel title="Layers" w={420}><div style={{ height: 300 }} /></Panel>
      </div>
    </Shot>
  );
};

// ---------- 4. التايملاين والرندر ----------
const TRACKS: [string, string, [number, number][]][] = [
  ["TEXT", T.neon, [[0, 0.3], [0.34, 0.62], [0.66, 1]]],
  ["ICONS", "#82AAFF", [[0.1, 0.45], [0.55, 0.9]]],
  ["BG", "#C792EA", [[0, 1]]],
  ["MUSIC", T.warm, [[0, 0.95]]],
];
export const S4: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const head = interpolate(f, [20, d - 10], [0.02, 0.98], clamp);
  const pct = Math.round(interpolate(f, [20, d - 14], [0, 100], clamp));
  return (
    <Shot d={d}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 330 }}>
        <Reveal at={2}><div style={{ ...H1, fontSize: 130 }}>و<span style={{ fontFamily: T.en, letterSpacing: 4 }}>Remotion</span></div></Reveal>
        <Reveal at={9}><div style={{ ...H1, fontSize: 150 }}>بيحوّله <Neon>لفيديو</Neon></div></Reveal>
        <Reveal at={16}><div style={{ fontFamily: T.en, fontSize: 90, color: "#2A3330", letterSpacing: 8, direction: "ltr", marginTop: 20 }}>1080 × 1920 · 30 FPS</div></Reveal>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 1000, left: 60, right: 60 }}>
        <Panel title="Timeline" w={960}>
          <div style={{ padding: "20px 26px 34px", direction: "ltr", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: T.mono, fontSize: 20, color: "#4A524F", marginLeft: 130, marginBottom: 14 }}>
              {["00:00", "00:05", "00:10", "00:15", "00:20"].map((t) => <span key={t}>{t}</span>)}
            </div>
            {TRACKS.map(([name, color, clips], i) => (
              <div key={name} style={{ display: "flex", alignItems: "center", height: 74 }}>
                <div style={{ width: 130, fontFamily: T.mono, fontSize: 22, color: T.dim }}>{name}</div>
                <div style={{ flex: 1, position: "relative", height: 52, background: "rgba(255,255,255,0.03)", borderRadius: 10 }}>
                  {clips.map(([a, b], j) => {
                    const cp = spring({ frame: f - 8 - i * 4 - j * 3, fps: 30, config: { damping: 15 } });
                    return <div key={j} style={{ position: "absolute", left: `${a * 100}%`, width: `${(b - a) * 100 * cp}%`, top: 4, bottom: 4,
                      background: `linear-gradient(180deg, ${color}CC, ${color}77)`, borderRadius: 8, border: `1px solid ${color}` }} />;
                  })}
                </div>
              </div>
            ))}
            <div style={{ position: "absolute", top: 50, bottom: 30, left: `calc(156px + ${head} * (100% - 182px))`, width: 3, background: T.red, boxShadow: glow(T.red, 0.3) }} />
          </div>
        </Panel>
        <div style={{ marginTop: 50, direction: "ltr" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: T.mono, fontSize: 30, color: T.dim, marginBottom: 16 }}>
            <span>{pct < 100 ? "Rendering…" : "✓ Done — video.mp4"}</span><span style={{ color: T.neon }}>{pct}%</span>
          </div>
          <div style={{ height: 14, background: "rgba(255,255,255,0.06)", borderRadius: 7, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${pct}%`, background: T.neon, boxShadow: glow(T.neon, 0.4) }} />
          </div>
        </div>
      </div>
    </Shot>
  );
};

// ---------- 5. الأرقام ----------
export const S5: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const strike = interpolate(f, [30, 42], [0, 1], { ...clamp, easing: ease });
  const cents = Math.round(interpolate(f, [50, 80], [0, 20], { ...clamp, easing: ease }));
  const mins = Math.round(interpolate(f, [60, 88], [0, 14], { ...clamp, easing: ease }));
  return (
    <Shot d={d}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Reveal at={2}><div style={{ fontFamily: T.body, fontSize: 50, color: T.dim, fontWeight: 500 }}>فيديو موشن عند مصمم</div></Reveal>
        <div style={{ position: "relative" }}>
          <Reveal at={8} dur={20}><div style={{ fontFamily: T.en, fontSize: 340, color: "#3A4441", lineHeight: 1.05, direction: "ltr" }}>$100</div></Reveal>
          <div style={{ position: "absolute", top: "52%", left: -30, right: -30, height: 16, background: T.red, borderRadius: 8,
            transform: `scaleX(${strike}) rotate(-6deg)`, transformOrigin: "left", boxShadow: glow(T.red, 0.4) }} />
        </div>
        <div style={{ width: 700, height: 2, background: "rgba(255,255,255,0.1)", margin: "40px 0" }} />
        <Reveal at={44}><div style={{ fontFamily: T.body, fontSize: 50, color: T.dim, fontWeight: 500 }}>نفس الفيديو بـ Claude</div></Reveal>
        <div style={{ display: "flex", gap: 70, alignItems: "flex-end", direction: "ltr", marginTop: 10 }}>
          <Reveal at={48}><div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: T.en, fontSize: 300, color: T.neon, lineHeight: 1.05, textShadow: glow(T.neon, 0.7) }}>{cents}¢</div>
            <div style={{ fontFamily: T.ar, fontSize: 56, color: T.text, fontWeight: 600 }}>تكلفة</div></div></Reveal>
          <div style={{ width: 2, height: 280, background: "rgba(255,255,255,0.1)", marginBottom: 30 }} />
          <Reveal at={58}><div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: T.en, fontSize: 300, color: T.text, lineHeight: 1.05 }}>{mins}</div>
            <div style={{ fontFamily: T.ar, fontSize: 56, color: T.text, fontWeight: 600 }}>دقيقة</div></div></Reveal>
        </div>
      </AbsoluteFill>
    </Shot>
  );
};

// ---------- 6. النتيجة على الموبايل ----------
export const S6: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const p = spring({ frame: f - 4, fps: 30, config: { damping: 16, stiffness: 80 } });
  const floaters: [string, number, number, number, string][] = [
    ["Heart", 150, 980, 30, T.red], ["MessageCircle", 880, 1120, 40, T.text], ["Send", 170, 1400, 50, T.neon], ["Bookmark", 900, 1560, 58, T.warm]];
  return (
    <Shot d={d}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Reveal at={2}><div style={{ ...H1, fontSize: 120 }}>والنتيجة؟</div></Reveal>
        <Reveal at={9}><div style={{ ...H1, fontSize: 130 }}><Neon>ريل جاهز</Neon> للنشر</div></Reveal>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 700, left: "50%", perspective: 2000, transform: "translateX(-50%)" }}>
        <div style={{ width: 520, height: 1060, borderRadius: 80, background: "#000", padding: 18, border: "3px solid #2A3330",
          boxShadow: `0 80px 160px rgba(0,0,0,0.8), 0 0 120px ${T.neon}22`,
          transform: `translateY(${(1 - p) * 700}px) rotateY(${(1 - p) * 25 - 8 + Math.sin(f / 30) * 3}deg) rotateX(6deg)` }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 64, overflow: "hidden", position: "relative", background: T.bg }}>
            <div style={{ width: 1080, height: 1920, transform: `scale(${484 / 1080})`, transformOrigin: "top left", position: "absolute", left: 0, top: 0 }}>
              <Sequence from={10} layout="none"><Atmos /><S1 d={400} /></Sequence>
            </div>
            <div style={{ position: "absolute", top: 20, left: "50%", width: 140, height: 38, borderRadius: 20, background: "#000", transform: "translateX(-50%)" }} />
          </div>
        </div>
      </div>
      {floaters.map(([icon, x, y, at, color], i) => {
        const s = spring({ frame: f - at, fps: 30, config: { damping: 9 } });
        return <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin((f + i * 20) / 16) * 12, transform: `scale(${s})`,
          width: 120, height: 120, borderRadius: 36, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
          display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(8px)" }}>
          <DrawIcon name={icon} size={60} color={color} start={at} strokeWidth={2.2} /></div>;
      })}
    </Shot>
  );
};

// ---------- 7. CTA ----------
export const S7: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const pill = spring({ frame: f - 26, fps: 30, config: { damping: 10 } });
  const b = spring({ frame: f - 40, fps: 30, config: { damping: 12 } });
  return (
    <Shot d={d}>
      <Ghost text="SKILL SKILL SKILL" top={1250} size={420} speed={1} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 420 }}>
        <Reveal at={2}><div style={{ ...H1, fontSize: 150 }}>بدك السكيل؟</div></Reveal>
        <Reveal at={12}><div style={{ fontFamily: T.body, fontSize: 64, color: T.text, fontWeight: 600, marginTop: 40 }}>اكتب بالكومنت</div></Reveal>
        <div style={{ marginTop: 40, transform: `scale(${pill})`, background: T.neon, color: T.bg, fontFamily: T.ar, fontWeight: 800,
          fontSize: 120, padding: "10px 90px 26px", borderRadius: 30, boxShadow: glow(T.neon, 0.8) }}>موشن</div>
        <Reveal at={34}><div style={{ fontFamily: T.body, fontSize: 48, color: T.dim, marginTop: 50 }}>وببعتلك ياها مجاناً</div></Reveal>
      </AbsoluteFill>
      <div style={{ position: "absolute", bottom: 240, left: 110, transform: `scale(${b}) rotate(${(1 - b) * -90}deg)` }}>
        <Badge text="CLAUDE • MOTION • SKILL • 2026 • " size={260} />
      </div>
      <div style={{ position: "absolute", bottom: 300, right: 110, fontFamily: T.mono, fontSize: 40, color: T.text, direction: "ltr", opacity: b }}>@med3bbas</div>
    </Shot>
  );
};

// ---------- التجميع ----------
export const SCENES: [React.FC<{ d: number }>, number][] = [[S1, 105], [S2, 125], [S3, 115], [S4, 110], [S5, 110], [S6, 105], [S7, 110]];
export const TOTAL = SCENES.reduce((a, [, d]) => a + d, 0);

export const ClaudeMotion: React.FC = () => {
  let from = 0;
  return (
    <FontGate>
      <AbsoluteFill style={{ background: T.bg }}>
        <Atmos />
        {SCENES.map(([C, d], i) => { const el = <Sequence key={i} from={from} durationInFrames={d}><C d={d} /></Sequence>; from += d; return el; })}
        <Finish />
      </AbsoluteFill>
    </FontGate>
  );
};

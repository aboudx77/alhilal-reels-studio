import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { FontGate } from "../components/FontLoader";
import { DrawIcon } from "../components/DrawIcon";
import { Atmos, Badge, clamp, ease, Finish, Ghost, glow, Panel, Reveal, Shot, T } from "./kit";
import { Clock, Cup, Designer, Pop, Scribble } from "./characters";

const H1: React.CSSProperties = { fontFamily: T.ar, fontWeight: 800, color: T.text, lineHeight: 1.15, textAlign: "center" };
const Neon: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: T.neon, textShadow: glow(T.neon, 0.6) }}>{children}</span>;
const Kicker: React.FC<{ children: React.ReactNode; at?: number }> = ({ children, at = 0 }) => (
  <Reveal at={at}><div style={{ fontFamily: T.mono, fontSize: 28, letterSpacing: 6, color: T.neon, direction: "ltr", textAlign: "center" }}>{children}</div></Reveal>
);

// صورة محمد المقصوصة مع حركة دخول وتنفس
const Me: React.FC<{ src: string; at?: number; width: number; style?: React.CSSProperties; from?: "bottom" | "right" | "left" }> =
  ({ src, at = 0, width, style, from = "bottom" }) => {
  const f = useCurrentFrame();
  const p = spring({ frame: f - at, fps: 30, config: { damping: 18, stiffness: 70 } });
  const off = (1 - p) * 500;
  const tr = from === "bottom" ? `translateY(${off}px)` : from === "right" ? `translateX(${off}px)` : `translateX(${-off}px)`;
  return <Img src={staticFile(`brand-kit/${src}`)} style={{ position: "absolute", width, opacity: p, transform: `${tr} scale(${1 + Math.sin(f / 40) * 0.006})`, ...style }} />;
};

// ---------- 1. الهوك: أنا + نص ضخم ورايي ----------
const S1: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const big = interpolate(f, [0, 30], [0, 1], { ...clamp, easing: ease });
  return (
    <Shot d={d}>
      {/* نص عملاق ورا الراس */}
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: T.en, fontSize: 330, lineHeight: 0.9,
        color: T.neon, direction: "ltr", letterSpacing: 6, opacity: big, transform: `scale(${1.15 - big * 0.15})`, textShadow: glow(T.neon, 0.5) }}>MOTION</div>
      {/* هالة ضو ورا */}
      <div style={{ position: "absolute", left: 140, top: 700, width: 800, height: 800, borderRadius: "50%",
        background: `radial-gradient(circle, ${T.neon}40 0%, transparent 65%)` }} />
      <Me src="mohamed-bw.png" width={900} at={6} style={{ left: 90, top: 780 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1350, height: 570, background: `linear-gradient(180deg, transparent, ${T.bg}F2 55%)` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
        <Kicker at={4}>CLAUDE × MY SKILL</Kicker>
        <Reveal at={10}><div style={{ ...H1, fontSize: 150, marginTop: 24 }}>موشن غرافيك</div></Reveal>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 1560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative" }}>
          <Reveal at={30}><div style={{ ...H1, fontSize: 104, padding: "0 30px" }}>بدون ولا <Neon>إضافة</Neon></div></Reveal>
          <Scribble kind="circle" at={44} w={320} h={160} style={{ left: -26, top: -12 }} />
        </div>
      </div>
      <Scribble kind="arrow" at={56} w={200} h={160} color="#fff" style={{ left: 760, top: 1370, transform: "rotate(160deg)" }} />
      <Pop at={64} style={{ left: 820, top: 1290 }}><div style={{ fontFamily: T.ar, fontSize: 60, color: "#fff", fontWeight: 700, transform: "rotate(-8deg)" }}>بسكيلي</div></Pop>
    </Shot>
  );
};

// ---------- 2. القصة: قبل ----------
const S2: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const days = Math.min(3, Math.floor(interpolate(f, [30, 80], [0, 3.99], clamp)));
  return (
    <Shot d={d}>
      <Ghost text="BEFORE BEFORE" top={240} size={380} speed={1} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
        <Kicker at={2}>CHAPTER 01 — قبل</Kicker>
        <Reveal at={8}><div style={{ ...H1, fontSize: 120, marginTop: 20 }}>فيديو <Neon>20 ثانية</Neon></div></Reveal>
        <Reveal at={16}><div style={{ ...H1, fontSize: 96, color: T.dim }}>كان ياخد مني</div></Reveal>
        <div style={{ fontFamily: T.en, fontSize: 250, color: T.red, lineHeight: 1, marginTop: 10, textShadow: glow(T.red, 0.5), whiteSpace: "nowrap" }}>
          {days}<span style={{ fontFamily: T.ar, fontSize: 110, fontWeight: 800, marginRight: 24 }}>أيام</span>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 190, top: 1110 }}><Designer mood={0.05} typing drop={interpolate(f, [60, 90], [0, 0.6], clamp)} tilt={-4} sweat size={700} /></div>
      <Pop at={20} style={{ left: 760, top: 1030 }} rot={-40}><Clock size={210} speed={30} /></Pop>
      {[0, 1, 2].map((i) => <Pop key={i} at={34 + i * 14} style={{ left: 120 + i * 20, top: 1360 - i * 70 }} rot={30}><Cup size={110} /></Pop>)}
      {/* تايملاين معقد طاير */}
      <Pop at={40} style={{ left: 640, top: 1330 }} rot={10}>
        <div style={{ transform: "rotate(6deg)" }}><Panel title="After Effects" w={360}>
          <div style={{ padding: 16, direction: "ltr" }}>{[...Array(6)].map((_, i) => (
            <div key={i} style={{ height: 14, margin: "8px 0", width: `${40 + ((i * 37) % 60)}%`, marginLeft: `${(i * 23) % 40}%`,
              background: ["#8E7CFF", "#FF6B57", "#FFC43D", "#2BE3A7"][i % 4], borderRadius: 4, opacity: 0.8 }} />))}</div>
        </Panel></div>
      </Pop>
    </Shot>
  );
};

// ---------- 3. الإضافات ----------
const PLUGINS: [string, string][] = [["Puzzle", "إضافات"], ["LayoutTemplate", "قوالب"], ["CreditCard", "اشتراكات"], ["Blocks", "بلجنز"]];
const S3: React.FC<{ d: number }> = ({ d }) => (
  <Shot d={d}>
    <Ghost text="PLUGINS PLUGINS" top={1350} size={380} speed={-1} />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 260 }}>
      <Kicker at={2}>CHAPTER 02 — الحل المعتاد</Kicker>
      <Reveal at={8}><div style={{ ...H1, fontSize: 130, marginTop: 20 }}>وكل الناس بتقلك</div></Reveal>
      <Reveal at={14}><div style={{ ...H1, fontSize: 130 }}><Neon>نزّل إضافة!</Neon></div></Reveal>
    </AbsoluteFill>
    <div style={{ position: "absolute", top: 800, left: 90, right: 90, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
      {PLUGINS.map(([icon, label], i) => (
        <div key={i} style={{ position: "relative", height: 330 }}>
          <Pop at={18 + i * 7} rot={i % 2 ? 25 : -25} style={{ inset: 0 }}>
            <div style={{ width: "100%", height: 330, background: `linear-gradient(180deg, ${T.panel2}, ${T.panel})`, borderRadius: 40,
              border: "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24,
              transform: `rotate(${[-4, 3, 5, -3][i]}deg)`, boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }}>
              <DrawIcon name={icon} size={120} color={T.text} start={20 + i * 7} />
              <div style={{ fontFamily: T.ar, fontSize: 64, fontWeight: 700, color: T.text }}>{label}</div>
            </div>
          </Pop>
          <Scribble kind="x" at={60 + i * 6} w={220} h={220} color={T.red} dur={10} style={{ left: 170, top: 50 }} />
        </div>
      ))}
    </div>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 1580 }}>
      <Reveal at={86}><div style={{ ...H1, fontSize: 72, color: T.dim }}>معقدة، غالية، وكلها شبه بعض</div></Reveal>
    </AbsoluteFill>
  </Shot>
);

// ---------- 4. التحول: أنا + ملف السكيل ----------
const S4: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const card = spring({ frame: f - 30, fps: 30, config: { damping: 11, stiffness: 120 } });
  return (
    <Shot d={d}>
      <Img src={staticFile("brand-kit/mohamed-halftone.png")} style={{ position: "absolute", width: 1100, left: -300, top: 520, opacity: 0.25 }} />
      <Me src="mohamed-duo.png" width={820} at={4} from="left" style={{ left: -170, top: 760 }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 260 }}>
        <Kicker at={2}>CHAPTER 03 — الفكرة</Kicker>
        <Reveal at={8}><div style={{ ...H1, fontSize: 108, marginTop: 20 }}>فأنا عملت شي تاني</div></Reveal>
        <Reveal at={16}><div style={{ ...H1, fontSize: 150 }}><Neon>سكيل</Neon> خاصة فيني</div></Reveal>
      </AbsoluteFill>
      {/* كرت ملف السكيل */}
      <div style={{ position: "absolute", right: 90, top: 900, transform: `scale(${card}) rotate(${(1 - card) * 30 + 6 + Math.sin(f / 20) * 2}deg)`, opacity: card > 0.01 ? 1 : 0 }}>
        <div style={{ width: 440, height: 560, borderRadius: 40, background: `linear-gradient(160deg, #1B2A25, ${T.panel})`, border: `2px solid ${T.neon}88`,
          boxShadow: `0 50px 100px rgba(0,0,0,0.6), 0 0 90px ${T.neon}33`, position: "relative", overflow: "hidden", direction: "ltr" }}>
          <div style={{ position: "absolute", top: 0, right: 0, width: 110, height: 110, background: `linear-gradient(225deg, ${T.bg} 50%, ${T.neon}AA 50%)` }} />
          <div style={{ padding: 44 }}>
            <Img src={staticFile("brand-kit/logo-white.png")} style={{ width: 220 }} />
            <div style={{ marginTop: 90, fontFamily: T.en, fontSize: 110, color: T.text, lineHeight: 1 }}>.SKILL</div>
            <div style={{ marginTop: 20, fontFamily: T.mono, fontSize: 24, color: T.dim, lineHeight: 1.6 }}>arabic-motion-<br />graphics</div>
            <div style={{ marginTop: 40, display: "flex", gap: 10 }}>{["JSON", "REMOTION", "BRAND"].map((t) =>
              <div key={t} style={{ fontFamily: T.mono, fontSize: 18, color: T.neon, border: `1px solid ${T.neon}66`, padding: "6px 12px", borderRadius: 20 }}>{t}</div>)}</div>
          </div>
        </div>
      </div>
      <Scribble kind="arrow" at={50} w={260} h={170} color="#fff" style={{ left: 480, top: 1560, transform: "rotate(-30deg)" }} />
      <Pop at={62} style={{ left: 600, top: 1720 }}><div style={{ fontFamily: T.ar, fontSize: 58, color: "#fff", fontWeight: 700, transform: "rotate(-6deg)" }}>ملف واحد بس</div></Pop>
    </Shot>
  );
};

// ---------- 5. كيف بتشتغل: 3 خطوات ----------
const STEPS: [string, string, string][] = [["01", "بتكتب الفكرة", "MessageSquareText"], ["02", "السكيل بتبني المشاهد", "Layers"], ["03", "بيطلع الفيديو جاهز", "Clapperboard"]];
const S5: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Shot d={d}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
        <Kicker at={2}>CHAPTER 04 — كيف بتشتغل</Kicker>
        <Reveal at={8}><div style={{ ...H1, fontSize: 130, marginTop: 20 }}>3 خطوات <Neon>وبس</Neon></div></Reveal>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 640, left: 80, right: 80 }}>
        {STEPS.map(([n, label, icon], i) => {
          const at = 16 + i * 26;
          const p = spring({ frame: f - at, fps: 30, config: { damping: 15, stiffness: 110 } });
          const active = f > at + 10;
          return (
            <div key={i} style={{ position: "relative", marginBottom: 90 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 40, background: `linear-gradient(90deg, ${T.panel2}, ${T.panel})`, borderRadius: 40,
                padding: "40px 50px", border: `1px solid ${active ? T.neon + "66" : "rgba(255,255,255,0.08)"}`,
                opacity: p, transform: `translateX(${(1 - p) * (i % 2 ? -400 : 400)}px) rotate(${i % 2 ? 1.5 : -1.5}deg)`,
                boxShadow: active ? `0 30px 80px rgba(0,0,0,0.5), 0 0 60px ${T.neon}22` : "0 30px 80px rgba(0,0,0,0.5)" }}>
                <div style={{ fontFamily: T.en, fontSize: 150, color: active ? T.neon : "#2A3330", lineHeight: 1, textShadow: active ? glow(T.neon, 0.4) : "none" }}>{n}</div>
                <div style={{ flex: 1, fontFamily: T.ar, fontSize: 70, fontWeight: 700, color: T.text, lineHeight: 1.3 }}>{label}</div>
                <DrawIcon name={icon} size={110} color={T.neon} start={at + 6} />
              </div>
              {i < 2 && <Scribble kind="arrow" at={at + 20} w={130} h={110} color="#fff" style={{ left: i % 2 ? 90 : 760, top: 210, transform: `rotate(${i % 2 ? 60 : 110}deg)` }} />}
            </div>
          );
        })}
      </div>
    </Shot>
  );
};

// ---------- 6. بعد ----------
const S6: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const likes = interpolate(f, [30, 90], [0, 12.4], { ...clamp, easing: ease });
  const mood = interpolate(f, [0, 16], [0.4, 1], clamp);
  return (
    <Shot d={d}>
      <Ghost text="AFTER AFTER" top={240} size={400} speed={1} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
        <Kicker at={2}>CHAPTER 05 — بعد</Kicker>
        <Reveal at={8}><div style={{ ...H1, fontSize: 120, marginTop: 20 }}>نفس الفيديو</div></Reveal>
        <div style={{ fontFamily: T.en, fontSize: 250, color: T.neon, lineHeight: 1, marginTop: 10, textShadow: glow(T.neon, 0.6), whiteSpace: "nowrap" }}>
          14<span style={{ fontFamily: T.ar, fontSize: 110, fontWeight: 800, marginRight: 24 }}>دقيقة</span>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 190, top: 1110 }}><Designer mood={mood} lean={interpolate(f, [0, 20], [0, 1], clamp)} cup size={700} /></div>
      {/* نجوم حول الراس */}
      {[[260, 1030], [760, 1060], [820, 1300]].map(([x, y], i) => (
        <Pop key={i} at={14 + i * 6} style={{ left: x, top: y + Math.sin((f + i * 10) / 10) * 10 }} rot={90}>
          <div style={{ transform: `rotate(${f * 3}deg)` }}><DrawIcon name="Sparkle" size={70} color={T.warm} start={14 + i * 6} strokeWidth={2.4} /></div>
        </Pop>))}
      {/* لايكات */}
      <Pop at={26} style={{ left: 640, top: 1510 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#fff", borderRadius: 60, padding: "20px 34px", direction: "ltr",
          boxShadow: "0 30px 60px rgba(0,0,0,0.5)", transform: "rotate(-4deg)" }}>
          <svg width={56} height={56} viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0112 6a5.5 5.5 0 019.5 6C19 16.5 12 21 12 21z" fill={T.red} /></svg>
          <div style={{ fontFamily: T.en, fontSize: 70, color: T.bg }}>{likes.toFixed(1)}K</div>
        </div>
      </Pop>
      <Scribble kind="underline" at={40} w={560} h={50} style={{ left: 260, top: 830 }} />
    </Shot>
  );
};

// ---------- 7. CTA ----------
const S7: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const pill = spring({ frame: f - 30, fps: 30, config: { damping: 10 } });
  const b = spring({ frame: f - 44, fps: 30, config: { damping: 12 } });
  return (
    <Shot d={d}>
      <Me src="mohamed-bw.png" width={760} at={2} style={{ left: 160, top: 1080, opacity: 0.9 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1080, height: 850, background: `linear-gradient(180deg, transparent 0%, ${T.bg} 85%)` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
        <Reveal at={2}><Img src={staticFile("brand-kit/logo-white.png")} style={{ width: 420 }} /></Reveal>
        <Reveal at={12}><div style={{ ...H1, fontSize: 140, marginTop: 70 }}>بدك السكيل؟</div></Reveal>
        <Reveal at={20}><div style={{ fontFamily: T.body, fontSize: 62, color: T.text, fontWeight: 600, marginTop: 30 }}>اكتب بالكومنت</div></Reveal>
        <div style={{ marginTop: 34, transform: `scale(${pill}) rotate(-3deg)`, background: T.neon, color: T.bg, fontFamily: T.ar, fontWeight: 800,
          fontSize: 120, padding: "6px 90px 24px", borderRadius: 30, boxShadow: glow(T.neon, 0.8) }}>موشن</div>
        <Reveal at={40}><div style={{ fontFamily: T.body, fontSize: 46, color: T.dim, marginTop: 36 }}>وببعتلك ياها مع طريقة الاستخدام</div></Reveal>
      </AbsoluteFill>
      <div style={{ position: "absolute", bottom: 200, right: 80, transform: `scale(${b}) rotate(${(1 - b) * -90}deg)` }}>
        <Badge text="MY SKILL • NO PLUGINS • CLAUDE • " size={250} />
      </div>
      <div style={{ position: "absolute", bottom: 150, left: 80, fontFamily: T.mono, fontSize: 38, color: T.text, direction: "ltr", opacity: b }}>@med3bbas</div>
    </Shot>
  );
};

export const STORY: [React.FC<{ d: number }>, number][] = [[S1, 120], [S2, 135], [S3, 130], [S4, 130], [S5, 125], [S6, 125], [S7, 125]];
export const STORY_TOTAL = STORY.reduce((a, [, d]) => a + d, 0);

export const SkillStory: React.FC = () => {
  let from = 0;
  return (
    <FontGate>
      <AbsoluteFill style={{ background: T.bg }}>
        <Atmos logo />
        {STORY.map(([C, d], i) => { const el = <Sequence key={i} from={from} durationInFrames={d}><C d={d} /></Sequence>; from += d; return el; })}
        <Finish />
      </AbsoluteFill>
    </FontGate>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Player, PlayerRef, Thumbnail } from "@remotion/player";
import { icons } from "lucide";
import { Main } from "../src/Main";
import { brand as DEFAULT_BRAND, NEON as NEON_BRAND } from "../src/brand";
import { FORMATS, FORMAT_INFO, Format, Scene, Sfx, VideoData, sceneStarts, totalFrames } from "../src/types";
import { SFX_LIBRARY, SFX_LABELS, autoSfx, sceneSfx, sfxSrc } from "../src/sfx";
import { FONT_LIST, googleCssUrl } from "../src/fonts";
import { loadThemeFont } from "../src/components/FontLoader";
import { asset } from "../src/assets";
import { renderMediaOnWeb, getEncodableVideoCodecs } from "@remotion/web-renderer";

/* ================= الحالة والأدوات ================= */
const W: any = window as any;
const ASSETS: Record<string, string> = (W.__ASSETS__ = W.__ASSETS__ || {});
const ORIGINAL: VideoData = W.__VIDEO__ || { fps: 30, scenes: [{ type: "pop", text: "اكتب الهوك هون", bgWord: "موشن" }] };
const KEY = "amg2:" + (W.__PROJECT__ || "default");
const ICON_NAMES = Object.keys(icons);
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;
const tc = (f: number, fps: number) => { const s = f / fps; return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}.${String(Math.floor(f % fps)).padStart(2, "0")}`; };
const COMMON_KEYS = ["eyebrow", "sub", "ghost", "duration", "sfx", "vo", "voSrc", "voDur", "voDelay", "voVolume", "color", "textColor", "bg", "scale", "offsetX", "offsetY", "rotate", "speed", "delay", "transition", "confetti"];
const sceneTitle = (s: any) => s.text || s.title || s.label || TYPES[s.type as Scene["type"]].label;

const TYPES: Record<Scene["type"], { label: string; icon: string }> = {
  pop: { label: "هوك", icon: "Sparkles" }, words: { label: "نص متحرك", icon: "Type" }, counter: { label: "عدّاد", icon: "Hash" },
  list: { label: "قائمة", icon: "ListChecks" }, alert: { label: "تحذير", icon: "TriangleAlert" }, cta: { label: "CTA", icon: "MousePointerClick" },
  icon: { label: "أيقونة", icon: "Shapes" }, features: { label: "مميزات", icon: "LayoutGrid" }, image: { label: "صورة", icon: "Image" },
  search: { label: "بحث + ماوس", icon: "Search" }, chart: { label: "رسم بياني", icon: "ChartSpline" }, burst: { label: "انفجار كروت", icon: "FolderOpen" },
};
const TEMPLATES: Record<Scene["type"], Scene> = {
  pop: { type: "pop", text: "جملة الهوك", bgWord: "كلمة" },
  words: { type: "words", text: "اكتب الجملة هون", highlight: [] },
  counter: { type: "counter", to: 100, suffix: "%", label: "وصف الرقم" },
  list: { type: "list", title: "العنوان", items: ["نقطة أولى", "نقطة تانية", "نقطة تالتة"] },
  alert: { type: "alert", text: "لا تفوّت هالفرصة" },
  cta: { type: "cta", text: "تابعني لتتعلم أكتر", sub: "@med3bbas" },
  icon: { type: "icon", icon: "Zap", text: "فكرة وحدة مع أيقونة", highlight: [] },
  features: { type: "features", title: "بتاخد", items: [{ icon: "Zap", label: "ميزة" }, { icon: "Palette", label: "ميزة" }] },
  image: { type: "image", src: "demo/dashboard.png", text: "وصف الصورة", mode: "card", textPosition: "bottom" },
  search: { type: "search", query: "كيف أعمل موشن غرافيك؟", text: "والجواب أبسط مما بتتخيل", highlight: [] },
  chart: { type: "chart", title: "النمو", points: [2, 3, 2.6, 4.2, 3.8, 6.5, 9], suffix: "x", highlight: [] },
  burst: { type: "burst", icon: "Sparkles", items: ["فكرة أولى", "فكرة تانية", "فكرة تالتة", "فكرة رابعة", "فكرة خامسة", "فكرة سادسة"], text: "كل شي بمكان واحد", highlight: [] },
};
const NEON_PRESETS: [string, string, string][] = [["أخضر", "#2EE87A", "#15A650"], ["أزرق", "#3D8BFF", "#1F4FD6"], ["بنفسجي", "#A66BFF", "#6A2FE0"], ["برتقالي", "#FF8A2E", "#D4520F"], ["زهري", "#FF3D8B", "#C2185B"], ["ذهبي", "#FFC23D", "#C98A0B"], ["سماوي", "#22D3EE", "#0E7490"]];
const PRESETS: { name: string; theme: Partial<typeof DEFAULT_BRAND> }[] = [
  { name: "الأصلي", theme: {} },
  { name: "ليلي", theme: { primary: "#2BE3A7", primarySoft: "#0F3B2F", text: "#F1F3F2", muted: "#7C8581", bg: "#0C1110", dot: "#1C2422", card: "#151C1A", blob2: "#2F5BEA" } },
  { name: "أزرق", theme: { primary: "#2F5BEA", primarySoft: "#DCE5FF", bg: "#F7F9FF", dot: "#E1E6F2", blob2: "#14B8C4" } },
  { name: "بنفسجي", theme: { primary: "#7B5CFF", primarySoft: "#E9E3FF", bg: "#FBFAFF", dot: "#E7E3F5", blob2: "#FF3D8B" } },
  { name: "برتقالي", theme: { primary: "#FF6B1A", primarySoft: "#FFE4D2", bg: "#FFFBF7", dot: "#F1E6DD", blob2: "#FFC43D" } },
  { name: "أسود/أصفر", theme: { primary: "#FFC43D", primarySoft: "#3A3320", text: "#FFFFFF", muted: "#9A9A9A", bg: "#111111", dot: "#262626", card: "#1B1B1B", blob2: "#FF6B57" } },
];
const VOICES: [string, string][] = [["ar-SY-LaithNeural", "ليث — سوري"], ["ar-SY-AmanyNeural", "أماني — سورية"], ["ar-SA-HamedNeural", "حامد — سعودي"], ["ar-EG-ShakirNeural", "شاكر — مصري"], ["ar-EG-SalmaNeural", "سلمى — مصرية"], ["ar-AE-HamdanNeural", "حمدان — إماراتي"]];

const readFile = (f: Blob) => new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(f); });
const putAsset = (path: string, uri: string) => {
  ASSETS[path] = uri;
  try { const u = JSON.parse(localStorage.getItem(KEY + ":files") || "{}"); u[path] = uri; localStorage.setItem(KEY + ":files", JSON.stringify(u)); } catch {}
  return path;
};
try { Object.assign(ASSETS, JSON.parse(localStorage.getItem(KEY + ":files") || "{}")); } catch {}
const upload = async (f: File) => putAsset(`uploads/${f.name.replace(/[^\w.\-\u0600-\u06FF]+/g, "_")}`, await readFile(f));
let SFX_MAP: Record<string, string> | undefined;
const sfxPath = (n: string) => sfxSrc(n, SFX_MAP);
let actx: AudioContext | null = null;
const ctx = () => (actx ||= new (W.AudioContext || W.webkitAudioContext)());
const playSound = (src: string, vol = 0.8) => { try { const a = new Audio(asset(src)); a.volume = Math.min(1, vol); a.play(); } catch {} };

// تحليل الصوت: المدة + شكل الموجة (مع كاش)
const audioCache: Record<string, Promise<{ dur: number; peaks: number[] }>> = {};
const analyze = (src: string) => (audioCache[src] ||= (async () => {
  try {
    const buf = await (await fetch(asset(src))).arrayBuffer();
    const a = await ctx().decodeAudioData(buf);
    const ch = a.getChannelData(0), N = Math.max(40, Math.round(a.duration * 40)), step = Math.max(1, Math.floor(ch.length / N)), peaks: number[] = [];
    for (let i = 0; i < N; i++) { let m = 0; for (let j = i * step; j < (i + 1) * step; j += 16) m = Math.max(m, Math.abs(ch[j] || 0)); peaks.push(m); }
    const mx = Math.max(...peaks, 0.01); return { dur: r2(a.duration), peaks: peaks.map((p) => p / mx) };
  } catch { return { dur: 0, peaks: [] }; }
})());
const useAudio = (src?: string) => {
  const [info, set] = useState<{ dur: number; peaks: number[] } | null>(null);
  useEffect(() => { let on = true; if (src) analyze(src).then((x) => on && set(x)); else set(null); return () => { on = false; }; }, [src]);
  return info;
};

// WAV من تسجيل المايك (مدته مضبوطة عكس webm)
const toWav = (a: AudioBuffer) => {
  const d = a.getChannelData(0), sr = a.sampleRate, buf = new ArrayBuffer(44 + d.length * 2), v = new DataView(buf);
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + d.length * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, d.length * 2, true);
  for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 0x7fff, true);
  return new Blob([buf], { type: "audio/wav" });
};

/* ================= أصوات Google AI Studio (Gemini TTS) ================= */
const GKEY = "amg:gemini-key";
const getKey = () => { try { return localStorage.getItem(GKEY) || ""; } catch { return ""; } };
const setKey = (k: string) => { try { k ? localStorage.setItem(GKEY, k) : localStorage.removeItem(GKEY); } catch {} };
const GEM_MODELS: [string, string][] = [["gemini-3.8-flash-tts", "3.8 Flash — أعلى جودة"], ["gemini-3.8-flash-lite-tts", "3.8 Flash-Lite — أسرع وأرخص"]];
const GEM_VOICES: [string, string][] = [
  ["Charon", "Charon — رجالي، واضح ومعلوماتي"], ["Puck", "Puck — رجالي، حيوي"], ["Fenrir", "Fenrir — رجالي، متحمس"], ["Orus", "Orus — رجالي، ثابت"],
  ["Iapetus", "Iapetus — رجالي، صافي"], ["Algieba", "Algieba — رجالي، ناعم"], ["Achird", "Achird — رجالي، ودود"], ["Sadaltager", "Sadaltager — رجالي، خبير"],
  ["Alnilam", "Alnilam — رجالي، حازم"], ["Umbriel", "Umbriel — رجالي، مريح"], ["Algenib", "Algenib — رجالي، خشن"], ["Rasalgethi", "Rasalgethi — رجالي، معلوماتي"],
  ["Enceladus", "Enceladus — رجالي، هادي"], ["Schedar", "Schedar — رجالي، متوازن"], ["Sadachbia", "Sadachbia — رجالي، نشيط"], ["Zubenelgenubi", "Zubenelgenubi — رجالي، عفوي"],
  ["Kore", "Kore — نسائي، حازم"], ["Zephyr", "Zephyr — نسائي، مشرق"], ["Leda", "Leda — نسائي، شبابي"], ["Aoede", "Aoede — نسائي، خفيف"],
  ["Autonoe", "Autonoe — نسائي، مشرق"], ["Despina", "Despina — نسائي، ناعم"], ["Erinome", "Erinome — نسائي، واضح"], ["Laomedeia", "Laomedeia — نسائي، حيوي"],
  ["Achernar", "Achernar — نسائي، رقيق"], ["Gacrux", "Gacrux — نسائي، ناضج"], ["Pulcherrima", "Pulcherrima — نسائي، جريء"], ["Vindemiatrix", "Vindemiatrix — نسائي، لطيف"],
  ["Sulafat", "Sulafat — نسائي، دافي"], ["Callirrhoe", "Callirrhoe — نسائي، مريح"],
];
const DEFAULT_STYLE = "energetic, warm and confident social-media narration, upbeat pace";
const b64bytes = (b: string) => { const s = atob(b); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
const findAudio = (o: any): { data: string; mime?: string } | null => {
  let hit: any = null;
  const walk = (x: any) => { if (!x || typeof x !== "object") return;
    if (x.type === "audio" && typeof x.data === "string") hit = { data: x.data, mime: x.mime_type || x.mimeType };
    if (x.inlineData?.data) hit = { data: x.inlineData.data, mime: x.inlineData.mimeType };
    Object.values(x).forEach(walk); };
  walk(o); return hit;
};
const pcmToWav = (pcm: Uint8Array, rate = 24000) => { const h = new DataView(new ArrayBuffer(44)); const w = (o: number, t: string) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); h.setUint32(4, 36 + pcm.length, true); w(8, "WAVEfmt "); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, "data"); h.setUint32(40, pcm.length, true);
  const out = new Uint8Array(44 + pcm.length); out.set(new Uint8Array(h.buffer)); out.set(pcm, 44); return out; };
// قص الصمت من الأول والآخر (مع هامش صغير) لحتى يركب التوقيت مع الحركة
const trimSilence = (a: AudioBuffer) => {
  const d = a.getChannelData(0), th = 0.012, pad = Math.round(a.sampleRate * 0.06);
  let st = 0, en = d.length - 1; while (st < d.length && Math.abs(d[st]) < th) st++; while (en > st && Math.abs(d[en]) < th) en--;
  st = Math.max(0, st - pad); en = Math.min(d.length - 1, en + pad);
  const out = ctx().createBuffer(1, en - st + 1, a.sampleRate); out.copyToChannel(d.slice(st, en + 1), 0); return out;
};
const geminiTTS = async (text: string, o: { voice?: string; style?: string; model?: string }) => {
  const key = getKey(); if (!key) throw new Error("حط مفتاح Google AI Studio أول (المشروع ← صوت التعليق)");
  const part: any = { type: "text", text };
  if (o.style?.trim()) part.annotations = [{ type: "speech_metadata", style: o.style.trim() }];
  let r: Response;
  try { r = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ model: o.model || GEM_MODELS[0][0], input: [{ type: "user_input", content: [part] }], response_format: { type: "audio" },
      generation_config: { speech_config: [{ voice: o.voice || "Charon" }] } }),
  }); } catch { throw new Error("ما قدرت أوصل لـ Google. إذا فاتح اللوحة جوّا Claude، نزّل ملف اللوحة وافتحه بـ Chrome — هيك بتشتغل الأصوات."); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.error?.message || `HTTP ${r.status}`);
  const au = findAudio(j); if (!au) throw new Error("Google ما رجّع صوت");
  let bytes = b64bytes(au.data);
  if (!(bytes[0] === 0x52 && bytes[1] === 0x49)) bytes = pcmToWav(bytes); // l16 خام → WAV
  const buf = trimSilence(await ctx().decodeAudioData(bytes.buffer.slice(0) as ArrayBuffer));
  return { uri: await readFile(toWav(buf)), dur: r2(buf.duration) };
};
const listArabicVoices = async (): Promise<{ id: string; label: string }[]> => {
  const key = getKey(); if (!key) throw new Error("no key");
  const q = ["ar-SY", "ar-LB", "ar-JO", "ar-PS", "ar-XA", "ar-SA", "ar-AE", "ar-EG", "ar"].map((c) => "language_code=" + c).join("&");
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/voices?${q}&page_size=200`, { headers: { "x-goog-api-key": key } });
  const j = await r.json(); if (!r.ok) throw new Error(j?.error?.message || `HTTP ${r.status}`);
  return (j.voices || []).map((v: any) => ({ id: v.id || v.name, label: `${v.display_name || v.displayName || v.id} — ${[v.accent, v.gender, v.language_code || v.languageCode].filter(Boolean).join(" · ")}` }));
};
const sceneVoText = (s: any) => s.vo || [s.text, s.bgWord, s.title, s.label].filter(Boolean).join(" ");

/* ================= عناصر الواجهة ================= */
const Ico: React.FC<{ n: string; s?: number }> = ({ n, s = 16 }) => {
  const def = (icons as any)[n] ?? (icons as any).Circle;
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {def[2].map(([t, a]: any, i: number) => React.createElement(t, { key: i, ...a }))}</svg>;
};
const Section: React.FC<{ title: string; icon: string; children: React.ReactNode; open?: boolean; badge?: string }> = ({ title, icon, children, open = true, badge }) => {
  const [o, setO] = useState(open);
  return <div className={"sec" + (o ? " open" : "")}><button className="sechead" onClick={() => setO(!o)}><Ico n={icon} s={15} /><span>{title}</span>{badge && <em>{badge}</em>}<Ico n="ChevronDown" s={14} /></button>{o && <div className="secbody">{children}</div>}</div>;
};
const Row: React.FC<{ label: string; children: React.ReactNode; hint?: string }> = ({ label, children, hint }) =>
  <div className="prow"><label title={hint}>{label}{hint && <small>{hint}</small>}</label><div className="pval">{children}</div></div>;
const TextIn: React.FC<{ v?: string; on: (v: string) => void; area?: boolean; ph?: string; ltr?: boolean }> = ({ v, on, area, ph, ltr }) =>
  area ? <textarea className="in" value={v ?? ""} placeholder={ph} dir={ltr ? "ltr" : "rtl"} rows={2} onChange={(e) => on(e.target.value)} />
       : <input className="in" value={v ?? ""} placeholder={ph} dir={ltr ? "ltr" : "rtl"} onChange={(e) => on(e.target.value)} />;
// رقم قابل للسحب متل برامج المونتاج: اسحب يمين/يسار، ضغطة = كتابة، دبل كليك = افتراضي
const Scrub: React.FC<{ v: number; on: (v: number) => void; step?: number; min?: number; max?: number; unit?: string; dflt?: number; label?: string }> = ({ v, on, step = 1, min = -Infinity, max = Infinity, unit = "", dflt, label }) => {
  const [edit, setEdit] = useState<string | null>(null);
  const clamp = (x: number) => Math.min(max, Math.max(min, Math.round(x / step) * step));
  const down = (e: React.PointerEvent) => {
    if (edit !== null) return;
    const x0 = e.clientX, v0 = v; let moved = false;
    const mv = (ev: PointerEvent) => { const dx = x0 - ev.clientX; if (Math.abs(dx) > 2) moved = true; if (moved) { document.body.classList.add("scrubbing"); on(r2(clamp(v0 - dx * step * (ev.shiftKey ? 10 : 1) * 0.5))); } };
    const up = () => { document.body.classList.remove("scrubbing"); removeEventListener("pointermove", mv); removeEventListener("pointerup", up); if (!moved) setEdit(String(v)); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
  };
  return <div className={"scrub" + (dflt !== undefined && v !== dflt ? " changed" : "")} onPointerDown={down} onDoubleClick={() => dflt !== undefined && on(dflt)} dir="ltr">
    {label && <i>{label}</i>}
    {edit !== null ? <input autoFocus value={edit} onChange={(e) => setEdit(e.target.value)} onBlur={() => { const n = parseFloat(edit); if (!isNaN(n)) on(clamp(n)); setEdit(null); }}
      onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") setEdit(null); }} />
      : <span>{r2(v)}<u>{unit}</u></span>}</div>;
};
const Slider: React.FC<{ v: number; on: (v: number) => void; min: number; max: number; step: number; fmt?: (v: number) => string; dflt?: number }> = ({ v, on, min, max, step, fmt, dflt }) =>
  <div className={"slider" + (dflt !== undefined && v !== dflt ? " changed" : "")}><input type="range" min={min} max={max} step={step} value={v} onChange={(e) => on(Number(e.target.value))} onDoubleClick={() => dflt !== undefined && on(dflt)}
    style={{ "--p": `${((v - min) / (max - min)) * 100}%` } as any} /><b dir="ltr">{fmt ? fmt(v) : v}</b></div>;
const Swatch: React.FC<{ v?: string; on: (v: string | undefined) => void; clear?: boolean; ph?: string }> = ({ v, on, clear, ph }) =>
  <div className="swatch"><label style={{ background: v || undefined }} className={v ? "" : "empty"}><input type="color" value={v && v.length === 7 ? v : "#03a07a"} onChange={(e) => on(e.target.value)} /></label>
    <input className="hex" dir="ltr" value={v ?? ""} placeholder={ph || "—"} onChange={(e) => /^#?[0-9a-f]{0,6}$/i.test(e.target.value) && on(e.target.value ? (e.target.value.startsWith("#") ? e.target.value : "#" + e.target.value) : undefined)} />
    {clear && v && <button className="ib" onClick={() => on(undefined)} title="رجوع للافتراضي"><Ico n="RotateCcw" s={13} /></button>}</div>;
const Seg: React.FC<{ v: string; opts: [string, string][]; on: (v: string) => void }> = ({ v, opts, on }) =>
  <div className="seg">{opts.map(([k, l]) => <button key={k} className={v === k ? "on" : ""} onClick={() => on(k)}>{l}</button>)}</div>;
const Toggle: React.FC<{ v: boolean; on: (v: boolean) => void }> = ({ v, on }) => <button className={"tg" + (v ? " on" : "")} onClick={() => on(!v)}><i /></button>;
const Sel: React.FC<{ v?: string; opts: [string, string][]; on: (v: string) => void }> = ({ v, opts, on }) =>
  <select className="in" value={v} onChange={(e) => on(e.target.value)}>{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>;
const FileBtn: React.FC<{ accept: string; label: string; icon?: string; onPick: (p: string) => void }> = ({ accept, label, icon = "Upload", onPick }) => {
  const r = useRef<HTMLInputElement>(null);
  return <><button className="btn sm" onClick={() => r.current?.click()}><Ico n={icon} s={14} />{label}</button>
    <input ref={r} type="file" accept={accept} hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) onPick(await upload(f)); e.target.value = ""; }} /></>;
};
const IconPick: React.FC<{ v: string; on: (v: string) => void }> = ({ v, on }) => {
  const [open, setOpen] = useState(false); const [q, setQ] = useState("");
  const list = useMemo(() => ICON_NAMES.filter((n) => n.toLowerCase().includes(q.toLowerCase())).slice(0, 140), [q]);
  return <div className="iconpick">
    <button className={"iconbtn" + ((icons as any)[v] ? "" : " bad")} onClick={() => setOpen(!open)}><span className="ig"><Ico n={v} s={16} /></span><span dir="ltr">{v}</span><Ico n="ChevronDown" s={13} /></button>
    {open && <div className="iconpop"><input className="in" autoFocus dir="ltr" placeholder="Search icons… rocket, heart, money" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="icongrid">{list.map((n) => <button key={n} title={n} className={n === v ? "on" : ""} onClick={() => { on(n); setOpen(false); }}><Ico n={n} s={18} /></button>)}</div></div>}
  </div>;
};
const Chips: React.FC<{ text: string; v?: string[]; on: (v: string[]) => void }> = ({ text, v = [], on }) =>
  <div className="chips">{text.split(/\s+/).filter(Boolean).map((w, i) => { const hit = v.some((h) => w.includes(h));
    return <button key={i} className={hit ? "on" : ""} onClick={() => on(hit ? v.filter((h) => !w.includes(h)) : [...v, w])}>{w}</button>; })}</div>;
const Wave: React.FC<{ peaks: number[] }> = ({ peaks }) =>
  <svg className="wave" viewBox={`0 0 ${Math.max(1, peaks.length)} 100`} preserveAspectRatio="none">{peaks.map((p, i) => <rect key={i} x={i + 0.15} width={0.7} y={50 - p * 46} height={Math.max(2, p * 92)} />)}</svg>;

/* ================= مسجّل المايك ================= */
const Recorder: React.FC<{ onDone: (path: string, dur: number) => void; idx: number }> = ({ onDone, idx }) => {
  const [st, setSt] = useState<"idle" | "rec" | "busy">("idle"); const [t, setT] = useState(0); const [lvl, setLvl] = useState(0);
  const rec = useRef<MediaRecorder | null>(null); const chunks = useRef<Blob[]>([]); const timer = useRef<any>(null);
  const start = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const an = ctx().createAnalyser(); ctx().createMediaStreamSource(s).connect(an); const arr = new Uint8Array(an.fftSize);
      const m = new MediaRecorder(s); chunks.current = []; m.ondataavailable = (e) => chunks.current.push(e.data);
      m.onstop = async () => {
        s.getTracks().forEach((x) => x.stop()); setSt("busy"); clearInterval(timer.current);
        const ab = await ctx().decodeAudioData(await new Blob(chunks.current).arrayBuffer());
        const p = putAsset(`uploads/rec-scene-${idx + 1}-${Date.now() % 100000}.wav`, await readFile(toWav(ab)));
        onDone(p, r2(ab.duration)); setSt("idle");
      };
      m.start(); rec.current = m; setSt("rec"); setT(0); const t0 = Date.now();
      timer.current = setInterval(() => { setT((Date.now() - t0) / 1000); an.getByteTimeDomainData(arr); let mx = 0; arr.forEach((x) => (mx = Math.max(mx, Math.abs(x - 128)))); setLvl(mx / 128); }, 60);
    } catch { alert("ما قدرت أوصل للمايك. اسمح للمتصفح يستخدمه — وإذا اللوحة مفتوحة جوّا Claude، نزّلها وافتحها كملف لحالها."); }
  };
  return st === "rec" ? <button className="btn sm rec on" onClick={() => rec.current?.stop()}><i className="dot" style={{ transform: `scale(${1 + lvl * 1.5})` }} />إيقاف {r1(t)}ث</button>
    : <button className="btn sm rec" disabled={st === "busy"} onClick={start}><Ico n="Mic" s={14} />{st === "busy" ? "عم يجهز…" : "سجّل بصوتك"}</button>;
};

/* ================= حقول المحتوى ================= */
const ContentFields: React.FC<{ s: any; set: (p: any) => void }> = ({ s, set }) => {
  const t = s.type as Scene["type"];
  const items = (arr: any[], render: (it: any, upd: (v: any) => void) => React.ReactNode, add: any, max: number) => <div className="items">
    {arr.map((it, i) => <div className="item" key={i}>
      <span className="grip">{i + 1}</span>{render(it, (v) => { const a = clone(arr); a[i] = v; set({ items: a }); })}
      <button className="ib" disabled={i === 0} title="لفوق" onClick={() => { const a = clone(arr); [a[i - 1], a[i]] = [a[i], a[i - 1]]; set({ items: a }); }}><Ico n="ArrowUp" s={13} /></button>
      <button className="ib danger" onClick={() => set({ items: arr.filter((_, k) => k !== i) })}><Ico n="X" s={13} /></button></div>)}
    {arr.length < max && <button className="btn sm ghost" onClick={() => set({ items: [...arr, add] })}><Ico n="Plus" s={14} />إضافة</button>}</div>;
  return <>
    {(t === "icon" || t === "burst") && <Row label="الأيقونة"><IconPick v={s.icon} on={(v) => set({ icon: v })} /></Row>}
    {t === "search" && <Row label="نص البحث" hint="بينكتب حرف حرف"><TextIn v={s.query} on={(v) => set({ query: v })} /></Row>}
    {t === "chart" && <>
      <Row label="النقاط" hint="أرقام مفصولة بفاصلة"><TextIn ltr v={(s.points || []).join(", ")} on={(v) => set({ points: v.split(/[,،\s]+/).map(Number).filter((x) => !isNaN(x)) })} /></Row>
      <Row label="رموز"><div className="pair"><TextIn v={s.prefix} ltr ph="قبل $" on={(v) => set({ prefix: v })} /><TextIn v={s.suffix} ltr ph="بعد x" on={(v) => set({ suffix: v })} /></div></Row></>}
    {t === "burst" && items(s.items, (it, u) => <TextIn v={it} on={u} />, "عنصر جديد", 10)}
    {["search", "chart", "burst"].includes(t) && <Row label="العنوان"><TextIn area v={s.text} on={(v) => set({ text: v || undefined })} /></Row>}
    {t === "chart" && <Row label="عنوان فوق"><TextIn v={s.title} on={(v) => set({ title: v || undefined })} /></Row>}
    {["pop", "words", "alert", "cta", "icon"].includes(t) && <Row label="النص"><TextIn area v={s.text} on={(v) => set({ text: v })} /></Row>}
    {t === "pop" && <Row label="الكلمة الضخمة" hint="≤9 حروف"><TextIn v={s.bgWord} on={(v) => set({ bgWord: v || undefined })} /></Row>}
    {t === "cta" && <Row label="الزر"><TextIn v={s.sub} ltr on={(v) => set({ sub: v })} /></Row>}
    {t === "counter" && <>
      <Row label="الرقم"><div className="pair"><Scrub label="من" v={s.from ?? 0} on={(v) => set({ from: v || undefined })} /><Scrub label="إلى" v={s.to} on={(v) => set({ to: v })} /></div></Row>
      <Row label="رموز"><div className="pair"><TextIn v={s.prefix} ltr ph="قبل $" on={(v) => set({ prefix: v })} /><TextIn v={s.suffix} ltr ph="بعد %" on={(v) => set({ suffix: v })} /></div></Row>
      <Row label="الوصف"><TextIn v={s.label} on={(v) => set({ label: v })} /></Row></>}
    {(t === "list" || t === "features") && <Row label="العنوان"><TextIn v={s.title} on={(v) => set({ title: v || undefined })} /></Row>}
    {t === "list" && items(s.items, (it, u) => <TextIn v={it} on={u} />, "نقطة جديدة", 5)}
    {t === "features" && items(s.items, (it, u) => <><IconPick v={it.icon} on={(v) => u({ ...it, icon: v })} /><TextIn v={it.label} on={(v) => u({ ...it, label: v })} /></>, { icon: "Sparkles", label: "ميزة" }, 4)}
    {t === "image" && <>
      <div className="imgbox">{s.src && <img src={asset(s.src)} />}<div>
        <Sel v={s.src} opts={Array.from(new Set([s.src, ...Object.keys(ASSETS).filter((k) => /\.(png|jpe?g|webp|gif)$/i.test(k))])).map((k) => [k, k.split("/").pop()!])} on={(v) => set({ src: v })} />
        <FileBtn accept="image/*" label="رفع صورة" onPick={(p) => set({ src: p })} /></div></div>
      <Row label="العرض"><Seg v={s.mode || "card"} opts={[["card", "كرت"], ["float", "طافي PNG"]]} on={(v) => set({ mode: v })} /></Row>
      <Row label="مكان النص"><Seg v={s.textPosition || "bottom"} opts={[["top", "فوق"], ["bottom", "تحت"]]} on={(v) => set({ textPosition: v })} /></Row>
      <Row label="النص"><TextIn area v={s.text} on={(v) => set({ text: v || undefined })} /></Row></>}
    {["words", "icon", "image", "search", "burst", "pop", "cta", "alert"].includes(t) && s.text && <Row label="تلوين كلمات" hint="اضغط الكلمة"><Chips text={s.text} v={s.highlight} on={(v) => set({ highlight: v })} /></Row>}
    {["list", "features", "chart"].includes(t) && s.title && <Row label="تلوين العنوان"><Chips text={s.title} v={s.highlight} on={(v) => set({ highlight: v })} /></Row>}
    <div className="extras"><span><Ico n="Layers" s={13} />طبقات النص (ستايل النيون)</span>
      <Row label="فوق العنوان" hint="eyebrow صغير"><TextIn v={s.eyebrow} ph="مثلاً: المشكلة" on={(v) => set({ eyebrow: v || undefined })} /></Row>
      {t !== "cta" && <Row label="تحت العنوان" hint="سطر شرح صغير"><TextIn v={s.sub} on={(v) => set({ sub: v || undefined })} /></Row>}
      {t === "cta" && <Row label="نص الزر"><TextIn ltr v={s.button ?? s.sub} on={(v) => set({ button: v || undefined })} /></Row>}
      <Row label="كلمة شبحية" hint="ضخمة بالخلفية"><TextIn v={s.ghost} ph="تلقائي" on={(v) => set({ ghost: v || undefined })} /></Row>
    </div>
  </>;
};

const GemButton: React.FC<{ s: Scene; i: number; data: VideoData; set: (p: any) => void }> = ({ s, i, data, set }) => {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const go = async () => {
    const text = sceneVoText(s); if (!text.trim()) return;
    setBusy(true); setErr("");
    try { const r = await geminiTTS(text, { voice: data.voice, style: (data as any).voiceStyle ?? DEFAULT_STYLE, model: (data as any).ttsModel });
      const p = putAsset(`uploads/gem-scene-${i + 1}-${Date.now() % 100000}.wav`, r.uri); set({ vo: text, voSrc: p, voDur: r.dur }); }
    catch (e: any) { setErr(String(e.message || e)); }
    setBusy(false);
  };
  return <><button className="btn sm gem" disabled={busy} onClick={go}><Ico n={busy ? "LoaderCircle" : "Sparkles"} s={14} />{busy ? "عم يولّد…" : s.voSrc ? "إعادة توليد Gemini" : "توليد بـ Gemini"}</button>
    {err && <p className="warn" style={{ width: "100%" }}><Ico n="TriangleAlert" s={13} />{err}</p>}</>;
};

const FormatPicker: React.FC<{ v: Format; on: (f: Format) => void; compact?: boolean }> = ({ v, on, compact }) =>
  <div className={"formats" + (compact ? " compact" : "")}>{(Object.keys(FORMATS) as Format[]).map((f) => { const [w, h] = FORMATS[f];
    return <button key={f} className={v === f ? "on" : ""} onClick={() => on(f)} title={FORMAT_INFO[f].use}>
      <i style={{ width: w > h ? 30 : 30 * w / h, height: w > h ? 30 * h / w : 30 }} /><span dir="ltr">{f}</span><b>{FORMAT_INFO[f].name}</b>{!compact && <em>{FORMAT_INFO[f].use}</em>}<small dir="ltr">{w}×{h}</small></button>; })}</div>;
const FormatMenu: React.FC<{ v: Format; on: (f: Format) => void }> = ({ v, on }) => {
  const [o, setO] = useState(false);
  useEffect(() => { if (!o) return; const c = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest(".fmenu")) setO(false); }; setTimeout(() => addEventListener("click", c), 0); return () => removeEventListener("click", c); }, [o]);
  return <div className="fmenu"><button className={"stat link fbtn" + (o ? " open" : "")} onClick={() => setO(!o)}><Ico n={FORMATS[v][0] > FORMATS[v][1] ? "RectangleHorizontal" : FORMATS[v][0] === FORMATS[v][1] ? "Square" : "RectangleVertical"} s={14} />
    <span>القياس</span><b dir="ltr">{v}</b><Ico n="ChevronDown" s={13} /></button>
    {o && <div className="fpop"><h5>قياس الفيديو</h5><FormatPicker v={v} on={(f) => { on(f); setO(false); }} /></div>}</div>;
};

/* ================= الإنسبكتور ================= */
const SceneInspector: React.FC<{ s: Scene; i: number; set: (p: any) => void; fps: number; dur: number; data: VideoData }> = ({ s, i, set, fps, dur, data }) => {
  const a = s as any; const vo = useAudio(s.voSrc);
  const sfxMode = s.sfx === "none" ? "none" : Array.isArray(s.sfx) ? "custom" : "auto";
  const list: Sfx[] = Array.isArray(s.sfx) ? s.sfx : [];
  const toCustom = () => set({ sfx: autoSfx(s, fps).map((x) => ({ name: x.name, at: r2(x.frame / fps), volume: x.volume })).filter((x, k, arr) => x.name !== "tick" || arr.findIndex((y) => y.name === "tick") === k) });
  const speak = () => { try { const u = new SpeechSynthesisUtterance(s.vo || ""); u.lang = "ar"; const v = speechSynthesis.getVoices().find((x) => x.lang.startsWith("ar")); if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} };
  return <>
    <div className="insphead"><span className="tbadge"><Ico n={TYPES[s.type].icon} s={14} />{TYPES[s.type].label}</span><b>المشهد {i + 1}</b>
      <div className="conv"><Sel v="" opts={[["", "تحويل…"], ...Object.entries(TYPES).filter(([k]) => k !== s.type).map(([k, x]) => [k, x.label])] as any} on={(t) => {
        if (!t) return; const keep: any = {}; COMMON_KEYS.forEach((k) => a[k] !== undefined && (keep[k] = a[k]));
        const tpl: any = clone(TEMPLATES[t as Scene["type"]]); if (a.text && "text" in tpl) tpl.text = a.text; set({ __replace: { ...tpl, ...keep } }); }} /></div></div>
    <Section title="المحتوى" icon="Type"><ContentFields s={s} set={set} /></Section>
    <Section title="الحركة والتوقيت" icon="Timer">
      <Row label="المدة"><div className="pair"><Scrub v={r1(dur / fps)} step={0.1} min={0.5} max={30} unit="ث" on={(v) => set({ duration: Math.round(v * fps) })} />
        <button className={"btn sm" + (s.duration ? "" : " on")} onClick={() => set({ duration: undefined })} title="حسب النص والتعليق"><Ico n="Wand2" s={13} />تلقائي</button></div></Row>
      <Row label="سرعة الحركة"><Slider v={s.speed ?? 1} min={0.4} max={2} step={0.05} dflt={1} fmt={(v) => v + "×"} on={(v) => set({ speed: v === 1 ? undefined : v })} /></Row>
      <Row label="تأخير الدخول"><Slider v={s.delay ?? 0} min={0} max={2} step={0.05} dflt={0} fmt={(v) => v + "ث"} on={(v) => set({ delay: v || undefined })} /></Row>
      <Row label="الخروج"><Seg v={s.transition || "zoom"} opts={[["zoom", "زووم"], ["fade", "تلاشي"], ["slide", "انزلاق"], ["none", "قطع"]]} on={(v) => set({ transition: v === "zoom" ? undefined : v })} /></Row>
    </Section>
    <Section title="التحويل" icon="Move">
      <Row label="الحجم"><Slider v={s.scale ?? 1} min={0.5} max={1.6} step={0.01} dflt={1} fmt={(v) => Math.round(v * 100) + "%"} on={(v) => set({ scale: v === 1 ? undefined : v })} /></Row>
      <Row label="الموضع"><div className="pair"><Scrub label="X" v={s.offsetX ?? 0} step={5} unit="px" dflt={0} on={(v) => set({ offsetX: v || undefined })} /><Scrub label="Y" v={s.offsetY ?? 0} step={5} unit="px" dflt={0} on={(v) => set({ offsetY: v || undefined })} /></div></Row>
      <Row label="دوران"><Slider v={s.rotate ?? 0} min={-30} max={30} step={0.5} dflt={0} fmt={(v) => v + "°"} on={(v) => set({ rotate: v || undefined })} /></Row>
    </Section>
    <Section title="الألوان" icon="Palette">
      <Row label="اللون المميز"><Swatch v={s.color} clear ph="من الهوية" on={(v) => set({ color: v })} /></Row>
      <Row label="لون النص"><Swatch v={s.textColor} clear ph="من الهوية" on={(v) => set({ textColor: v })} /></Row>
      <Row label="الخلفية"><Swatch v={s.bg} clear ph="من الهوية" on={(v) => set({ bg: v })} /></Row>
      <Row label="أشكال ملونة"><Toggle v={s.confetti !== false} on={(v) => set({ confetti: v ? undefined : false })} /></Row>
    </Section>
    <Section title="التعليق الصوتي" icon="Mic" badge={s.voSrc ? r1(s.voDur || 0) + "ث" : s.vo ? "بانتظار التوليد" : undefined}>
      <TextIn area v={s.vo} ph="شو بدك ينقال بهالمشهد…" on={(v) => set({ vo: v || undefined, ...(s.voSrc && (s.voSrc.startsWith("vo/") || s.voSrc.includes("/gem-")) ? { voSrc: undefined, voDur: undefined } : {}) })} />
      <div className="btnrow">
        <GemButton s={s} i={i} data={data} set={set} />
        <Recorder idx={i} onDone={(p, d) => set({ voSrc: p, voDur: d })} />
        <FileBtn accept="audio/*" label="رفع ملف" onPick={async (p) => set({ voSrc: p, voDur: (await analyze(p)).dur })} />
        {s.vo && <button className="btn sm ghost" onClick={speak} title="قراءة سريعة بصوت المتصفح"><Ico n="Volume2" s={14} />سماع النص</button>}
      </div>
      {s.voSrc && <div className="vofile">
        <button className="play" onClick={() => playSound(s.voSrc!, 1)}><Ico n="Play" s={13} /></button>
        <div className="vowave">{vo && <Wave peaks={vo.peaks} />}</div><span className="mono">{r1(s.voDur || 0)}ث</span>
        <button className="ib danger" onClick={() => set({ voSrc: undefined, voDur: undefined })}><Ico n="Trash2" s={13} /></button></div>}
      {s.voSrc && <>
        <Row label="يبدأ بعد"><Slider v={s.voDelay ?? 0.15} min={0} max={2} step={0.05} dflt={0.15} fmt={(v) => v + "ث"} on={(v) => set({ voDelay: v })} /></Row>
        <Row label="المستوى"><Slider v={s.voVolume ?? 1} min={0} max={2} step={0.05} dflt={1} fmt={(v) => Math.round(v * 100) + "%"} on={(v) => set({ voVolume: v === 1 ? undefined : v })} /></Row></>}
      {s.vo && !s.voSrc && <p className="hint"><Ico n="Info" s={13} />اضغط «توليد بـ Gemini» ليطلع الصوت هلق بصوت {data.voice || "Charon"}، أو سجّل بصوتك.</p>}
    </Section>
    <Section title="المؤثرات الصوتية" icon="AudioWaveform" badge={sfxMode === "none" ? "بدون" : String(sceneSfx(s, fps).length)}>
      <Seg v={sfxMode} opts={[["auto", "تلقائي"], ["custom", "مخصص"], ["none", "بدون"]]} on={(m) => m === "auto" ? set({ sfx: undefined }) : m === "none" ? set({ sfx: "none" }) : toCustom()} />
      {sfxMode === "auto" && <p className="hint"><Ico n="Info" s={13} />متزامنة مع الحركة: {autoSfx(s, fps).map((x) => SFX_LABELS[x.name] || x.name).filter((x, k, arr) => arr.indexOf(x) === k).join(" · ")}. اسحب أي مؤثر بالتايملاين ليصير مخصص.</p>}
      {sfxMode === "custom" && <div className="sfxlist">
        <div className="sfxh"><span /><span>الصوت</span><span>التوقيت</span><span>المستوى</span><span /></div>
        {list.map((x, k) => { const upd = (p: Partial<Sfx>) => { const l = clone(list); l[k] = { ...l[k], ...p }; set({ sfx: l }); };
          return <div className="sfxitem" key={k}>
            <button className="play" onClick={() => playSound(sfxPath(x.name), x.volume)}><Ico n="Play" s={12} /></button>
            <select className="in" value={x.name} onChange={(e) => upd({ name: e.target.value })}>
              {Array.from(new Set([x.name, ...SFX_LIBRARY, ...Object.keys(ASSETS).filter((q) => q.startsWith("uploads/") && /\.(mp3|wav|m4a|ogg)$/i.test(q))])).map((n) => <option key={n} value={n}>{SFX_LABELS[n] ? `${SFX_LABELS[n]} (${n})` : n.split("/").pop()}</option>)}</select>
            <Scrub v={x.at ?? 0} step={0.05} min={0} unit="ث" on={(v) => upd({ at: v })} />
            <Scrub v={Math.round((x.volume ?? 0.8) * 100)} step={5} min={0} max={200} unit="%" on={(v) => upd({ volume: v / 100 })} />
            <button className="ib danger" onClick={() => set({ sfx: list.filter((_, q) => q !== k) })}><Ico n="X" s={13} /></button></div>; })}
        <div className="btnrow"><button className="btn sm ghost" onClick={() => set({ sfx: [...list, { name: "pop", at: 0, volume: 0.8 }] })}><Ico n="Plus" s={14} />مؤثر</button>
          <FileBtn accept="audio/*" label="مؤثر خاص" onPick={(p) => set({ sfx: [...list, { name: p, at: 0, volume: 0.8 }] })} /></div>
      </div>}
    </Section>
  </>;
};

const gemFetch = async (url: string, init: RequestInit = {}) => {
  const key = getKey(); if (!key) throw new Error("حط مفتاح Google AI Studio أول");
  let r: Response; try { r = await fetch(url, { ...init, headers: { "Content-Type": "application/json", "x-goog-api-key": key, ...(init.headers || {}) } }); }
  catch { throw new Error("ما قدرت أوصل لـ Google. افتح ملف اللوحة من جهازك بـ Chrome (مش من جوّا Claude)."); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j?.error?.message || `HTTP ${r.status}`); return j;
};
const blobToB64 = async (b: Blob) => (await readFile(b)).split(",")[1];
const MiniRec: React.FC<{ label: string; onDone: (wav: Blob, dur: number) => void; done?: number }> = ({ label, onDone, done }) => {
  const [st, setSt] = useState<"idle" | "rec">("idle"); const [t, setT] = useState(0); const rec = useRef<MediaRecorder | null>(null); const tm = useRef<any>(null);
  const start = async () => { try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); const m = new MediaRecorder(s); const ch: Blob[] = [];
    m.ondataavailable = (e) => ch.push(e.data); m.onstop = async () => { s.getTracks().forEach((x) => x.stop()); clearInterval(tm.current); const ab = await ctx().decodeAudioData(await new Blob(ch).arrayBuffer()); onDone(toWav(ab), r1(ab.duration)); setSt("idle"); };
    m.start(); rec.current = m; setSt("rec"); const t0 = Date.now(); tm.current = setInterval(() => setT((Date.now() - t0) / 1000), 100); } catch { alert("اسمح للمتصفح باستخدام المايك."); } };
  return st === "rec" ? <button className="btn sm rec on" onClick={() => rec.current?.stop()}><i className="dot" />إيقاف {r1(t)}ث</button>
    : <button className="btn sm rec" onClick={start}><Ico n={done ? "CircleCheck" : "Mic"} s={14} />{done ? `${label} ✓ ${done}ث — إعادة` : label}</button>;
};
const CONSENT_EN = "I am the owner of this voice and I consent to Google using this voice to create a synthetic voice model.";
const VoiceStudio: React.FC<{ has: boolean; voice: string; model?: string; setVoice: (v: string) => void }> = ({ has, voice, model, setVoice }) => {
  const [tab, setTab] = useState<"" | "design" | "clone">("");
  const [desc, setDesc] = useState("A Syrian man in his early thirties, warm, confident and energetic voice, natural Levantine Damascene Arabic accent, fast and punchy delivery like a top social media content creator.");
  const [gender, setGender] = useState("male"); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  const [src, setSrc] = useState<{ b: Blob; d: number } | null>(null); const [con, setCon] = useState<{ b: Blob; d: number } | null>(null);
  const [mine, setMine] = useState<{ id: string; name: string }[]>([]);
  const create = async (voiceBody: any) => { setBusy(true); setMsg("");
    try { const j = await gemFetch("https://generativelanguage.googleapis.com/v1beta/voices", { method: "POST", body: JSON.stringify({ store: true, voice: { model: model || GEM_MODELS[0][0], ...voiceBody } }) });
      const v = j.voice || j; const id = v.id || v.name; if (!id) throw new Error("ما رجع ID");
      setVoice(id); setMsg("✓ الصوت جاهز وصار هو المختار: " + id);
      const sa = findAudio(v.sample_audio ? { x: { type: "audio", data: v.sample_audio.data } } : v); if (sa) playSound("data:audio/wav;base64," + sa.data, 1);
    } catch (e: any) { setMsg("⚠ " + e.message); } setBusy(false); };
  const loadMine = async () => { try { const j = await gemFetch("https://generativelanguage.googleapis.com/v1beta/voices?type=prompted&type=replicated&page_size=100"); setMine((j.voices || []).map((v: any) => ({ id: v.id || v.name, name: v.display_name || v.displayName || v.id }))); } catch (e: any) { setMsg("⚠ " + e.message); } };
  return <div className="vstudio">
    <div className="seg"><button className={tab === "design" ? "on" : ""} onClick={() => setTab(tab === "design" ? "" : "design")}><Ico n="Wand2" s={13} /> صمّم صوت</button>
      <button className={tab === "clone" ? "on" : ""} onClick={() => setTab(tab === "clone" ? "" : "clone")}><Ico n="UserRound" s={13} /> انسخ صوتك</button>
      <button onClick={loadMine} disabled={!has}><Ico n="List" s={13} /> أصواتي</button></div>
    {tab === "design" && <div className="vbox">
      <p className="hint">وصف الصوت بالإنجليزي أدق (العمر، الطبقة، اللهجة، الأسلوب). الصوت بينحفظ بحسابك وبترجعله بأي وقت.</p>
      <textarea className="in" dir="ltr" rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} />
      <Seg v={gender} opts={[["male", "رجالي"], ["female", "نسائي"]]} on={setGender} />
      <button className="btn primary wide" disabled={!has || busy} onClick={() => create({ type: "prompted", display_name: "Motion voice " + new Date().toLocaleDateString("en-GB"), gender, language_code: "ar-SY", prompted: { input: desc } })}>
        <Ico n={busy ? "LoaderCircle" : "Wand2"} s={15} />{busy ? "عم يصمم…" : "صمّم الصوت واسمعه"}</button></div>}
    {tab === "clone" && <div className="vbox">
      <p className="hint"><b>1.</b> سجّل 15–30 ثانية بتحكي فيهم بشكل طبيعي متل فيديوهاتك (بمكان هادي).</p>
      <MiniRec label="تسجيل العيّنة" done={src?.d} onDone={(b, d) => setSrc({ b, d })} />
      <p className="hint"><b>2.</b> سجّل جملة الموافقة بصوتك (شرط من Google):</p>
      <p className="consent" dir="ltr">{CONSENT_EN}</p>
      <MiniRec label="تسجيل الموافقة" done={con?.d} onDone={(b, d) => setCon({ b, d })} />
      <button className="btn primary wide" disabled={!has || busy || !src || !con} onClick={async () => create({ type: "replicated", display_name: "My voice " + new Date().toLocaleDateString("en-GB"),
        replicated: { source_audio: { mime_type: "audio/wav", data: await blobToB64(src!.b) }, consent_audio: { mime_type: "audio/wav", data: await blobToB64(con!.b) } } })}>
        <Ico n={busy ? "LoaderCircle" : "Copy"} s={15} />{busy ? "عم ينسخ صوتك…" : "انسخ صوتي"}</button></div>}
    {mine.length > 0 && <div className="mine">{mine.map((v) => <button key={v.id} className={voice === v.id ? "on" : ""} onClick={() => setVoice(v.id)}><Ico n="AudioLines" s={13} />{v.name}</button>)}</div>}
    {msg && <p className={msg.startsWith("⚠") ? "warn" : "info"}>{msg}</p>}
  </div>;
};

type GenState = { running: boolean; done: number; total: number; err?: string };
const GeminiPanel: React.FC<{ data: VideoData; setTop: (p: any) => void; genAll: () => void; gen: GenState }> = ({ data, setTop, genAll, gen }) => {
  const [key, setK] = useState(getKey()); const [show, setShow] = useState(false);
  const [ar, setAr] = useState<{ id: string; label: string }[] | null>(null); const [arErr, setArErr] = useState("");
  const [test, setTest] = useState(false);
  const d: any = data; const voice = data.voice && !data.voice.includes("Neural") ? data.voice : "Charon";
  const opts: [string, string][] = [...(ar || []).map((v) => [v.id, "🌐 " + v.label] as [string, string]), ...GEM_VOICES];
  if (!opts.find((o) => o[0] === voice)) opts.unshift([voice, voice]);
  const pending = data.scenes.filter((x) => x.vo && !x.voSrc).length;
  return <Section title="صوت التعليق — Google AI Studio" icon="AudioLines">
    <Row label="API Key" hint="بيضل بجهازك بس"><div className="pair">
      <input className="in" type={show ? "text" : "password"} dir="ltr" placeholder="AIza…" value={key} onChange={(e) => { setK(e.target.value.trim()); setKey(e.target.value.trim()); }} />
      <button className="ib" onClick={() => setShow(!show)}><Ico n={show ? "EyeOff" : "Eye"} s={14} /></button></div></Row>
    {!key && <p className="hint"><Ico n="Info" s={13} />جيب مفتاح مجاني من aistudio.google.com/apikey والصقه هون. ما بينحفظ بالمشروع ولا بينبعت لـ Claude.</p>}
    <Row label="الموديل"><Sel v={d.ttsModel || GEM_MODELS[0][0]} opts={GEM_MODELS} on={(v) => setTop({ ttsModel: v === GEM_MODELS[0][0] ? undefined : v })} /></Row>
    <Row label="الصوت"><div className="pair"><Sel v={voice} opts={opts} on={(v) => setTop({ voice: v })} />
      <button className="play" disabled={!key || test} title="جرّب الصوت" onClick={async () => { setTest(true); try { const r = await geminiTTS("أهلين، هاد صوتي بفيديوهات الموشن تبعك.", { voice, style: d.voiceStyle ?? DEFAULT_STYLE, model: d.ttsModel }); playSound(r.uri, 1); } catch (e: any) { alert(e.message); } setTest(false); }}><Ico n={test ? "LoaderCircle" : "Play"} s={13} /></button></div></Row>
    <div className="btnrow"><button className="btn sm ghost" disabled={!key} onClick={async () => { setArErr(""); try { const l = await listArabicVoices(); setAr(l); if (!l.length) setArErr("ما لقيت أصوات عربية إضافية — الأصوات الأساسية بتحكي عربي كمان."); } catch (e: any) { setArErr(e.message); } }}>
      <Ico n="Globe" s={14} />جيب الأصوات العربية من المكتبة</button>
      {ar && <span className="mono">{ar.length} صوت</span>}</div>
    {arErr && <p className="hint">{arErr}</p>}
    <VoiceStudio has={!!key} voice={voice} model={d.ttsModel} setVoice={(v) => setTop({ voice: v })} />
    <Row label="ID صوت" hint="voice_… من AI Studio"><TextIn v={voice.startsWith("voice") ? voice : ""} ltr ph="voice_…" on={(v) => setTop({ voice: v || undefined })} /></Row>
    <Row label="الأسلوب" hint="بالإنجليزي أفضل"><TextIn area ltr v={d.voiceStyle ?? DEFAULT_STYLE} on={(v) => setTop({ voiceStyle: v })} /></Row>
    <div className="stylechips">{[["حماسي", DEFAULT_STYLE], ["هادي وواثق", "calm, confident and trustworthy narration, medium pace"], ["سريع ومشوّق", "fast-paced, punchy, exciting hook delivery"], ["دافي وودود", "warm, friendly and conversational, smiling voice"]].map(([l, v]) =>
      <button key={l} className={(d.voiceStyle ?? DEFAULT_STYLE) === v ? "on" : ""} onClick={() => setTop({ voiceStyle: v })}>{l}</button>)}</div>
    <button className="btn primary wide" disabled={!key || gen.running} onClick={genAll}><Ico n={gen.running ? "LoaderCircle" : "Sparkles"} s={15} />
      {gen.running ? `عم يولّد ${gen.done}/${gen.total}…` : `توليد كل التعليقات (${data.scenes.filter((x) => sceneVoText(x).trim()).length} مشاهد)`}</button>
    {gen.err && <p className="warn"><Ico n="TriangleAlert" s={13} />{gen.err}</p>}
    {pending > 0 && !gen.running && <p className="hint"><Ico n="Mic" s={13} />{pending} مشاهد نصها جاهز وبدون صوت.</p>}
    <Row label="تسجيل كامل" hint="بدل تعليق لكل مشهد"><div className="btnrow">{data.voiceover && <><button className="play" onClick={() => playSound(data.voiceover!, 1)}><Ico n="Play" s={13} /></button><button className="ib danger" onClick={() => setTop({ voiceover: undefined })}><Ico n="Trash2" s={13} /></button></>}
      <FileBtn accept="audio/*" label="رفع" onPick={(p) => setTop({ voiceover: p })} /></div></Row>
  </Section>;
};

const FontPanel: React.FC<{ th: any; setTheme: (p: any) => void }> = ({ th, setTheme }) => {
  const [q, setQ] = useState(""); const [custom, setCustom] = useState("");
  useEffect(() => { // معاينة كل الخطوط (ملف CSS خفيف فيه بس حروف كلمة المعاينة)
    const href = googleCssUrl(FONT_LIST.map((f) => f.family).filter((f) => f !== "IBM Plex Sans Arabic"), "موشن غرافيك Motion 123");
    if (!document.querySelector(`link[href="${href}"]`)) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l); }
  }, []);
  const pick = (family: string) => { setTheme({ font: family, fontFile: undefined, fontFaces: undefined }); loadThemeFont({ family }); };
  const list = FONT_LIST.filter((f) => !q || (f.family + f.label + f.kind).toLowerCase().includes(q.toLowerCase()));
  return <Section title="الخط" icon="Type" badge={th.fontFile ? "ملف خاص" : th.font}>
    <input className="in" placeholder="ابحث… كوفي، مرح، Cairo" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="fonts">{list.map((f) => <button key={f.family} className={th.font === f.family && !th.fontFile ? "on" : ""} onClick={() => pick(f.family)}>
      <span className="fs" style={{ fontFamily: `"${f.family}", "IBM Plex Sans Arabic"` }}>موشن غرافيك</span><span className="fl">{f.label}<em>{f.kind}</em></span></button>)}</div>
    <Row label="أي خط Google" hint="اكتب الاسم متل fonts.google.com"><div className="pair"><TextIn v={custom} ltr ph="Noto Kufi Arabic" on={setCustom} />
      <button className="btn sm" disabled={!custom.trim()} onClick={() => pick(custom.trim())}>تطبيق</button></div></Row>
    <Row label="خط من جهازك" hint="ttf / otf / woff2"><div className="btnrow">
      <FileBtn accept=".ttf,.otf,.woff,.woff2" label={th.fontFile ? "تبديل الملف" : "رفع خط"} icon="Upload" onPick={async (p) => { const fam = "Custom-" + p.split("/").pop()!.replace(/\.[^.]+$/, "").replace(/[^\w]+/g, ""); await loadThemeFont({ family: fam, file: p }); setTheme({ font: fam, fontFile: p, fontFaces: undefined }); }} />
      {th.fontFile && <span className="mono">{th.fontFile.split("/").pop()}</span>}</div></Row>
    <p className="hint"><Ico n="Info" s={13} />الخطوط العربية بتختلف بالأوزان — إذا خط طلع رفيع أو عريض زيادة، جرّب غيره أو عدّل حجم النصوص.</p>
  </Section>;
};

const SfxLibrary: React.FC<{ data: VideoData; setTop: (p: any) => void }> = ({ data, setTop }) => {
  const map = data.sfxMap || {};
  return <Section title="مكتبة المؤثرات" icon="Library" badge={Object.keys(map).length ? `${Object.keys(map).length} مستبدل` : undefined} open={false}>
    <p className="hint"><Ico n="Info" s={13} />أصوات احترافية حرة الحقوق (CC0). بدك صوتك الخاص؟ اضغط «استبدال» جنب أي صوت، ورح ينستخدم بكل الفيديو.</p>
    <div className="sfxlib">{SFX_LIBRARY.map((n) => <div key={n} className={map[n] ? "mine" : ""}>
      <button className="play" onClick={() => playSound(sfxSrc(n, map), 0.9)}><Ico n="Play" s={11} /></button>
      <span>{SFX_LABELS[n] || n}<em dir="ltr">{map[n] ? map[n].split("/").pop() : n}</em></span>
      {map[n] ? <button className="ib" title="رجوع للأصلي" onClick={() => { const m = { ...map }; delete m[n]; setTop({ sfxMap: Object.keys(m).length ? m : undefined }); }}><Ico n="RotateCcw" s={13} /></button>
        : <FileBtn accept="audio/*" label="استبدال" icon="Replace" onPick={(p) => setTop({ sfxMap: { ...map, [n]: p } })} />}
    </div>)}</div>
  </Section>;
};

const ProjectInspector: React.FC<{ data: VideoData; setTop: (p: any) => void; setTheme: (p: any) => void; genAll: () => void; gen: GenState }> = ({ data, setTop, setTheme, genAll, gen }) => {
  const th = { ...DEFAULT_BRAND, ...((data.style ?? "neon") === "neon" ? NEON_BRAND : {}), ...(data.theme || {}) };
  const music = useAudio(data.music);
  return <>
    <Section title="القياس" icon="RectangleVertical">
      <FormatPicker v={(data.format || "9:16") as Format} on={(f) => setTop({ format: f === "9:16" ? undefined : f })} />
      <p className="hint"><Ico n="Info" s={13} />المحتوى بيتظبط لحاله على كل قياس. إذا شي عنصر طلع كبير، صغّره من المشهد ← التحويل ← الحجم.</p>
    </Section>
    <Section title="الستايل" icon="Wand2">
      <div className="styles">{([["neon", "نيون غامق", "فخم، توهج، عمق 3D"], ["light", "فاتح", "نظيف وبسيط"]] as const).map(([k, l, d2]) =>
        <button key={k} className={(data.style ?? "neon") === k ? "on" : ""} onClick={() => setTop({ style: k === "neon" ? undefined : k, ...(k === "light" && (data as any).decor === "depth" ? { decor: undefined } : {}) })}>
          <i className={k} /><b>{l}</b><em>{d2}</em></button>)}</div>
      {(data.style ?? "neon") === "neon" && <div className="neons">{NEON_PRESETS.map(([n, c1, c2]) => <button key={n} title={n} className={th.primary === c1 ? "on" : ""}
        onClick={() => setTheme({ primary: c1, blob2: c2, primarySoft: c1 + "26", confetti: [c1, c2, "#FFFFFF"] })} style={{ background: `radial-gradient(circle at 35% 30%, #fff8, ${c1} 40%, ${c2})`, boxShadow: `0 0 18px ${c1}88` }} />)}</div>}
    </Section>
    <Section title="الهوية والألوان" icon="Palette" open={(data.style ?? "neon") !== "neon"}>
      <div className="presets">{PRESETS.map((p) => { const t = { ...DEFAULT_BRAND, ...p.theme };
        return <button key={p.name} onClick={() => setTop({ theme: { ...clone(p.theme), handle: th.handle, wordmark: th.wordmark, font: th.font, textScale: th.textScale } })}>
          <span style={{ background: t.bg }}><i style={{ background: t.primary }} /><i style={{ background: t.text }} /><i style={{ background: t.blob2 }} /></span>{p.name}</button>; })}</div>
      {([["primary", "الأساسي"], ["primarySoft", "خلفية الهايلايت"], ["text", "النص"], ["muted", "نص ثانوي"], ["bg", "الخلفية"], ["card", "الكروت"], ["dot", "النقشة"], ["accent", "التحذير"], ["blob2", "الإضاءة"]] as const)
        .map(([k, l]) => <Row key={k} label={l}><Swatch v={(th as any)[k]} on={(v) => v && setTheme({ [k]: v })} /></Row>)}
      <Row label="ألوان الأشكال"><div className="dots">{th.confetti.map((c, i) => <label key={i} style={{ background: c }}><input type="color" value={c} onChange={(e) => { const a = [...th.confetti]; a[i] = e.target.value; setTheme({ confetti: a }); }} /></label>)}</div></Row>
    </Section>
    <FontPanel th={th} setTheme={setTheme} />
    <Section title="التوقيع" icon="AtSign">
      <Row label="حجم النصوص"><Slider v={th.textScale} min={0.7} max={1.3} step={0.01} dflt={1} fmt={(v) => Math.round(v * 100) + "%"} on={(v) => setTheme({ textScale: v })} /></Row>
      <Row label="اليوزر"><TextIn v={th.handle} ltr on={(v) => setTheme({ handle: v })} /></Row>
      <Row label="الاسم"><TextIn v={th.wordmark} ltr on={(v) => setTheme({ wordmark: v })} /></Row>
      <Row label="إظهار التوقيع"><Toggle v={data.watermark !== false} on={(v) => setTop({ watermark: v ? undefined : false })} /></Row>
    </Section>
    <Section title="العناصر الزخرفية" icon="Sparkles">
      <div className="decors">{([["depth", "أشكال 3D", "Plus"], ["orbs", "كرات زجاجية", "Circle"], ["sparkles", "نجوم لامعة", "Sparkle"], ["lines", "خطوط editorial", "Compass"], ["rings", "حلقات نابضة", "Radio"], ["confetti", "أشكال مرحة", "Shapes"], ["none", "بدون", "Ban"]] as const).map(([k, l, ic]) => {
        const cur = data.decor ?? (data.confetti === "none" ? "none" : (data.style ?? "neon") === "neon" ? "depth" : "orbs");
        return <button key={k} className={cur === k ? "on" : ""} onClick={() => setTop({ decor: k, ...(k !== "none" && data.confetti === "none" ? { confetti: undefined } : {}) })}><Ico n={ic} s={20} /><span>{l}</span></button>; })}</div>
      <Row label="الكمية"><Seg v={data.confetti === "light" ? "light" : "full"} opts={[["full", "عادي"], ["light", "قليل"]]} on={(v) => setTop({ confetti: v === "full" ? undefined : v })} /></Row>
    </Section>
    <Section title="الخلفية" icon="Layers">
      <Row label="النقشة"><Seg v={data.background || "dots"} opts={[["dots", "نقاط"], ["grid", "شبكة"], ["plain", "سادة"]]} on={(v) => setTop({ background: v === "dots" ? undefined : v })} /></Row>
      <Row label="إضاءة متحركة"><Toggle v={data.blobs !== false} on={(v) => setTop({ blobs: v ? undefined : false })} /></Row>
      <Row label="شريط التقدم"><Toggle v={data.progress !== false} on={(v) => setTop({ progress: v ? undefined : false })} /></Row>
    </Section>
    <Section title="الميكسر" icon="SlidersVertical">
      <div className="mixer">
        {([["voVolume", "تعليق", 1, "Mic", 1.5], ["sfxVolume", "مؤثرات", 0.7, "AudioWaveform", 1.5], ["musicVolume", "موسيقى", 0.35, "Music", 1]] as const).map(([k, l, d, ic, mx]) => { const val = (data as any)[k] ?? d;
          return <div key={k} className="fader"><b dir="ltr">{Math.round(val * 100)}%</b>
            <div className="ftrack"><input type="range" min={0} max={mx} step={0.05} value={val} onChange={(e) => setTop({ [k]: Number(e.target.value) })} onDoubleClick={() => setTop({ [k]: undefined })} /></div>
            <span><Ico n={ic} s={14} />{l}</span></div>; })}
      </div>
      <Row label="المؤثرات"><Toggle v={data.sfxEnabled !== false} on={(v) => setTop({ sfxEnabled: v ? undefined : false })} /></Row>
      <Row label="توطية الموسيقى" hint="وقت الكلام"><Toggle v={data.duck !== false} on={(v) => setTop({ duck: v ? undefined : false })} /></Row>
    </Section>
    <SfxLibrary data={data} setTop={setTop} />
    <Section title="الموسيقى" icon="Music">
      {data.music ? <div className="vofile"><button className="play" onClick={() => playSound(data.music!, 0.6)}><Ico n="Play" s={13} /></button>
        <div className="vowave">{music && <Wave peaks={music.peaks} />}</div><button className="ib danger" onClick={() => setTop({ music: undefined })}><Ico n="Trash2" s={13} /></button></div>
        : <p className="hint">ما في موسيقى خلفية.</p>}
      <FileBtn accept="audio/*" label={data.music ? "تبديل الموسيقى" : "رفع موسيقى"} icon="Music" onPick={(p) => setTop({ music: p })} />
    </Section>
    <GeminiPanel data={data} setTop={setTop} genAll={genAll} gen={gen} />
  </>;
};

/* ================= التايملاين ================= */
const LABEL_W = 96;
type Drag = { kind: "dur" | "sfx" | "vo" | "head"; i?: number; k?: number };
const Timeline: React.FC<{ data: VideoData; fps: number; frame: number; sel: number; zoom: number; setZoom: (z: number) => void;
  seek: (f: number) => void; select: (i: number) => void; setScene: (i: number) => (p: any) => void; begin: () => void; commit: () => void }> =
  ({ data, fps, frame, sel, zoom, setZoom, seek, select, setScene, begin, commit }) => {
  const starts = sceneStarts(data.scenes, fps); const total = totalFrames(data);
  const pps = zoom; const px = (f: number) => (f / fps) * pps;
  const ref = useRef<HTMLDivElement>(null);
  const music = useAudio(data.music);
  const toFrame = (clientX: number) => { const r = ref.current!.getBoundingClientRect(); return Math.max(0, Math.min(total - 1, Math.round(((clientX - r.left + ref.current!.scrollLeft - LABEL_W) / pps) * fps))); };
  const drag = (e: React.PointerEvent, d: Drag) => {
    e.stopPropagation(); e.preventDefault(); const x0 = e.clientX;
    if (d.kind !== "head") begin();
    const s: any = d.i !== undefined ? data.scenes[d.i] : null;
    const base = d.kind === "dur" ? starts[d.i!].d : d.kind === "vo" ? (s.voDelay ?? 0.15) : 0;
    const hits = d.kind === "sfx" ? (Array.isArray(s.sfx) ? clone(s.sfx) : autoSfx(s, fps).map((x) => ({ name: x.name, at: r2(x.frame / fps), volume: x.volume }))) : null;
    const at0 = hits ? hits[d.k!].at : 0;
    document.body.classList.add("dragging");
    const mv = (ev: PointerEvent) => {
      const ds = (ev.clientX - x0) / pps;
      if (d.kind === "head") seek(toFrame(ev.clientX));
      else if (d.kind === "dur") setScene(d.i!)({ duration: Math.max(Math.round(fps * 0.5), Math.round((base + ds * fps) / 3) * 3) });
      else if (d.kind === "vo") setScene(d.i!)({ voDelay: Math.max(0, r2(base + ds)) });
      else if (hits) { hits[d.k!].at = Math.max(0, r2(at0 + ds)); setScene(d.i!)({ sfx: clone(hits) }); }
    };
    const up = () => { document.body.classList.remove("dragging"); removeEventListener("pointermove", mv); removeEventListener("pointerup", up); if (d.kind !== "head") commit(); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
  };
  const ticks: number[] = []; const stepS = pps > 110 ? 0.5 : pps > 45 ? 1 : 2;
  for (let t = 0; t <= total / fps + 0.001; t += stepS) ticks.push(r1(t));
  useEffect(() => { const el = ref.current; if (!el) return; const x = px(frame) + LABEL_W; if (x < el.scrollLeft + LABEL_W || x > el.scrollLeft + el.clientWidth - 30) el.scrollLeft = Math.max(0, x - LABEL_W - 80); }, [frame, zoom]);
  const fit = () => { const el = ref.current; if (el) setZoom(Math.max(15, Math.min(220, Math.floor((el.clientWidth - LABEL_W - 20) / (total / fps))))); };
  useEffect(() => { fit(); }, []);
  const primary = data.theme?.primary ?? DEFAULT_BRAND.primary;
  return <div className="timeline">
    <div className="tlbar"><span className="tlt"><Ico n="Film" s={14} />التايملاين</span><em>اسحب طرف المشهد = المدة · اسحب ◆ المؤثرات والموجات = التوقيت · اضغط بأي مكان = انتقال</em>
      <div className="zoom"><button className="ib" onClick={fit} title="ملاءمة"><Ico n="Maximize2" s={13} /></button><Ico n="ZoomOut" s={14} /><input type="range" min={15} max={220} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} /><Ico n="ZoomIn" s={14} /></div></div>
    <div className="tlscroll" ref={ref} dir="ltr">
      <div className="tlinner" style={{ width: px(total) + LABEL_W + 60 }} onPointerDown={(e) => { if ((e.target as HTMLElement).closest(".blk,.sfxm,.voblk,.handle,.playhead")) return; seek(toFrame(e.clientX)); drag(e, { kind: "head" }); }}>
        <div className="ruler"><div className="rlabel" />{ticks.map((t) => <span key={t} style={{ left: LABEL_W + t * pps }} className={t % 1 ? "half" : ""}>{t % 1 ? "" : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`}</span>)}</div>
        <div className="track"><label><Ico n="Clapperboard" s={13} />المشاهد</label>
          {data.scenes.map((s, i) => <div key={i} className={"blk" + (sel === i ? " sel" : "")} style={{ left: LABEL_W + px(starts[i].from), width: Math.max(6, px(starts[i].d) - 2), "--c": (s as any).color || primary } as any}
            onPointerDown={(e) => { e.stopPropagation(); select(i); seek(starts[i].from + Math.min(Math.round(fps * 1.5), starts[i].d - 1)); }}>
            <span className="bn">{i + 1}</span><Ico n={TYPES[s.type].icon} s={12} /><span className="bt">{sceneTitle(s)}</span>
            <i className="handle" onPointerDown={(e) => { select(i); drag(e, { kind: "dur", i }); }} title="اسحب لتغيير المدة" /></div>)}</div>
        <div className="track vo"><label><Ico n="Mic" s={13} />التعليق</label>
          {!data.voiceover && data.scenes.map((s, i) => { if (!s.voSrc && !s.vo) return null;
            const est = s.voDur ?? Math.min(starts[i].d / fps - (s.voDelay ?? 0.15), Math.max(1, (s.vo || "").split(/\s+/).length / 2.4));
            return <VoBlock key={i} s={s} sel={sel === i} dashed={!s.voSrc} left={LABEL_W + px(starts[i].from + (s.voDelay ?? 0.15) * fps)} width={px(est * fps)}
              onDown={(e) => { e.stopPropagation(); select(i); if (s.voSrc) drag(e, { kind: "vo", i }); }} />; })}
          {data.voiceover && <div className="voblk full" style={{ left: LABEL_W, width: px(total) }}><span>تسجيل كامل</span></div>}</div>
        <div className="track sfx"><label><Ico n="AudioWaveform" s={13} />المؤثرات</label>
          {data.sfxEnabled !== false && data.scenes.flatMap((s, i) => s.sfx === "none" ? [] : (Array.isArray(s.sfx) ? s.sfx.map((x) => ({ name: x.name, f: Math.round((x.at ?? 0) * fps) })) : autoSfx(s, fps).map((x) => ({ name: x.name, f: x.frame })))
            .map((x: any, k: number) => x.name === "tick" && k % 5 ? null : <div key={i + "-" + k} className={"sfxm" + (sel === i ? " sel" : "") + (Array.isArray(s.sfx) ? " custom" : "")} title={x.name + " — اسحب لتحريكه"} style={{ left: LABEL_W + px(starts[i].from + x.f) }}
              onPointerDown={(e) => { select(i); drag(e, { kind: "sfx", i, k }); }}><i /><span>{x.name.split("/").pop()}</span></div>))}</div>
        <div className="track mus"><label><Ico n="Music" s={13} />الموسيقى</label>
          {data.music ? <div className="musblk" style={{ left: LABEL_W, width: px(total) }}>{music && <Wave peaks={music.peaks.slice(0, Math.max(1, Math.ceil(music.peaks.length * Math.min(1, total / fps / (music.dur || 1)))))} />}</div>
            : <span className="empty" style={{ left: LABEL_W + 8 }}>ارفع موسيقى من المشروع ← الموسيقى</span>}</div>
        <div className="playhead" style={{ left: LABEL_W + px(frame) }} onPointerDown={(e) => drag(e, { kind: "head" })}><i /></div>
      </div>
    </div>
  </div>;
};
const VoBlock: React.FC<{ s: Scene; left: number; width: number; dashed: boolean; sel: boolean; onDown: (e: React.PointerEvent) => void }> = ({ s, left, width, dashed, sel, onDown }) => {
  const a = useAudio(s.voSrc);
  return <div className={"voblk" + (dashed ? " dashed" : "") + (sel ? " sel" : "")} style={{ left, width: Math.max(8, width) }} onPointerDown={onDown} title={s.vo}>
    {a && a.peaks.length ? <Wave peaks={a.peaks} /> : <span>{s.vo}</span>}</div>;
};

/* ================= التطبيق ================= */
const App: React.FC = () => {
  const [data, setDataRaw] = useState<VideoData>(() => { try { const d = localStorage.getItem(KEY); if (d) return JSON.parse(d); } catch {} return clone(ORIGINAL); });
  const past = useRef<VideoData[]>([]); const future = useRef<VideoData[]>([]); const batching = useRef(false); const [, force] = useState(0);
  const [sel, setSel] = useState(0); const [side, setSide] = useState<"scene" | "project">("scene");
  const [frame, setFrame] = useState(0); const [playing, setPlaying] = useState(false); const [zoom, setZoom] = useState(60);
  const [loop, setLoop] = useState(false); const [muted, setMuted] = useState(false); const [exp, setExp] = useState(false); const [help, setHelp] = useState(false);
  const [toast, setToast] = useState(""); const [dragI, setDragI] = useState<number | null>(null); const [overI, setOverI] = useState<number | null>(null);
  const player = useRef<PlayerRef>(null);
  const [gen, setGen] = useState<GenState>({ running: false, done: 0, total: 0 });
  const genAll = async () => {
    const list = data.scenes.map((x, i) => ({ i, text: sceneVoText(x) })).filter((x) => x.text.trim());
    setGen({ running: true, done: 0, total: list.length }); snapshot();
    for (let k = 0; k < list.length; k++) {
      try { const r = await geminiTTS(list[k].text, { voice: data.voice && !data.voice.includes("Neural") ? data.voice : "Charon", style: (data as any).voiceStyle ?? DEFAULT_STYLE, model: (data as any).ttsModel });
        const p = putAsset(`uploads/gem-scene-${list[k].i + 1}-${Date.now() % 100000}.wav`, r.uri);
        batching.current = true; setScene(list[k].i)({ vo: list[k].text, voSrc: p, voDur: r.dur }); batching.current = false;
        setGen({ running: true, done: k + 1, total: list.length });
      } catch (e: any) { setGen({ running: false, done: k, total: list.length, err: String(e.message || e) }); return; }
    }
    setGen({ running: false, done: list.length, total: list.length }); flash("التعليقات جاهزة ✓");
  };
  const fps = data.fps ?? 30; const [cw, ch] = FORMATS[data.format || "9:16"] || FORMATS["9:16"];
  // المعاينة بتتمدد لتعبّي المساحة المتاحة مع الحفاظ على المقاس
  const canvasRef = useRef<HTMLDivElement>(null); const [box, setBox] = useState<[number, number]>([300, 533]);
  useEffect(() => { const el = canvasRef.current; if (!el) return;
    const fit = () => { const W0 = el.clientWidth - 36, H0 = el.clientHeight - 36; const k = Math.min(W0 / cw, H0 / ch); setBox([Math.max(100, Math.floor(cw * k)), Math.max(100, Math.floor(ch * k))]); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect(); }, [cw, ch]);
  const starts = useMemo(() => sceneStarts(data.scenes, fps), [data.scenes, fps]);
  const total = totalFrames(data);
  const cur = Math.max(0, starts.findIndex((x) => frame >= x.from && frame < x.from + x.d));

  useEffect(() => { const t = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} }, 300); return () => clearTimeout(t); }, [data]);
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2400); };
  const snapshot = () => { past.current = [...past.current.slice(-80), data]; future.current = []; force((x) => x + 1); };
  const update = useCallback((fn: (d: VideoData) => void) => setDataRaw((d) => { if (!batching.current) { past.current = [...past.current.slice(-80), d]; future.current = []; } const n = clone(d); fn(n); return n; }), []);
  const undo = () => { const p = past.current.pop(); if (p) { future.current.push(data); setDataRaw(p); force((x) => x + 1); } };
  const redo = () => { const f = future.current.pop(); if (f) { past.current.push(data); setDataRaw(f); force((x) => x + 1); } };
  const setScene = (i: number) => (p: any) => update((d) => { if (p.__replace) { d.scenes[i] = p.__replace; return; } const s: any = d.scenes[i]; if (!s) return; Object.entries(p).forEach(([k, v]) => (v === undefined ? delete s[k] : (s[k] = v))); });
  const setTop = (p: any) => update((d) => Object.entries(p).forEach(([k, v]) => (v === undefined ? delete (d as any)[k] : ((d as any)[k] = v))));
  const setTheme = (p: any) => update((d) => { d.theme = { ...(d.theme || {}), ...p }; });
  const seek = (f: number) => { player.current?.seekTo(f); setFrame(f); };
  const select = (i: number, jump = true) => { setSel(i); setSide("scene"); if (jump && starts[i]) { player.current?.pause(); seek(starts[i].from + Math.min(Math.round(fps * 1.5), starts[i].d - 1)); } };
  const addScene = (t: Scene["type"]) => { const at = Math.min(data.scenes.length, sel + 1); update((d) => { d.scenes.splice(at, 0, clone(TEMPLATES[t])); }); setSel(at); setSide("scene"); };
  const dup = (i: number) => { update((d) => { d.scenes.splice(i + 1, 0, clone(d.scenes[i])); }); setSel(i + 1); };
  const del = (i: number) => { if (data.scenes.length > 1) { update((d) => { d.scenes.splice(i, 1); }); setSel(Math.max(0, Math.min(i, data.scenes.length - 2))); } };
  const move = (from: number, to: number) => { if (from === to) return; update((d) => { const [x] = d.scenes.splice(from, 1); d.scenes.splice(to, 0, x); }); setSel(to); };

  useEffect(() => {
    const p = player.current; if (!p) return;
    const onF = (e: any) => setFrame(e.detail.frame); const onP = () => setPlaying(true); const onS = () => setPlaying(false);
    p.addEventListener("frameupdate", onF); p.addEventListener("play", onP); p.addEventListener("pause", onS); p.addEventListener("ended", onS);
    return () => { p.removeEventListener("frameupdate", onF); p.removeEventListener("play", onP); p.removeEventListener("pause", onS); p.removeEventListener("ended", onS); };
  }, [player.current]);
  useEffect(() => { if (playing && !loop) setSel(cur); }, [cur, playing]);
  useEffect(() => { if (!loop || !playing || !starts[sel]) return; const e = starts[sel].from + starts[sel].d - 1; if (frame >= e || frame < starts[sel].from) seek(starts[sel].from); }, [frame, loop, playing]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName; if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      else if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); }
      else if (mod && e.key.toLowerCase() === "d") { e.preventDefault(); dup(sel); }
      else if (e.key === " ") { e.preventDefault(); player.current?.toggle(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); const dir = e.key === "ArrowRight" ? 1 : -1; seek(Math.max(0, Math.min(total - 1, frame + dir * (e.shiftKey ? fps : 1)))); }
      else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); select(Math.max(0, Math.min(data.scenes.length - 1, sel + (e.key === "ArrowDown" ? 1 : -1)))); }
      else if (e.key === "Delete" || e.key === "Backspace") del(sel);
      else if (e.key.toLowerCase() === "l") setLoop((x) => !x);
      else if (e.key.toLowerCase() === "m") { muted ? player.current?.unmute() : player.current?.mute(); setMuted(!muted); }
      else if (e.key === "Home") seek(0);
      else if (e.key === "?") setHelp((x) => !x);
    };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  });

  const uploads = Object.keys(ASSETS).filter((k) => k.startsWith("uploads/") && JSON.stringify(data).includes(k));
  const json = JSON.stringify(data, null, 2);
  const copy = async () => {
    try { await navigator.clipboard.writeText(json); } catch { const t = document.createElement("textarea"); t.value = json; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
    flash("انسخ ✓ — الصقه بالمحادثة واكتب: رندر هاد");
  };
  const download = () => { let s = json; uploads.forEach((u) => (s = s.split(`"${u}"`).join(`"${ASSETS[u]}"`)));
    saveFile(new Blob([s], { type: "application/json" }), "video.json").catch(() => {}); };
  const s = data.scenes[sel];
  const pendingVo = data.scenes.filter((x) => x.vo && !x.voSrc).length;
  SFX_MAP = data.sfxMap;

  return <div className="app">
    <header>
      <div className="brandmark"><i /><b>Motion Studio</b><span>{data.theme?.handle ?? DEFAULT_BRAND.handle}</span></div>
      <div className="hmid">
        <button className="ib" title="تراجع (Ctrl+Z)" disabled={!past.current.length} onClick={undo}><Ico n="Undo2" /></button>
        <button className="ib" title="إعادة (Ctrl+Shift+Z)" disabled={!future.current.length} onClick={redo}><Ico n="Redo2" /></button>
        <span className="sep" />
        <span className="stat"><Ico n="Clapperboard" s={14} />{data.scenes.length} مشاهد</span>
        <span className="stat"><Ico n="Clock" s={14} /><span dir="ltr">{tc(total, fps)}</span></span>
        <FormatMenu v={(data.format || "9:16") as Format} on={(f) => setTop({ format: f === "9:16" ? undefined : f })} />
        {pendingVo > 0 && <button className="stat warnc" onClick={() => setSide("project")} title="ولّدها بـ Gemini"><Ico n="Mic" s={14} />{pendingVo} تعليق بدون صوت</button>}
      </div>
      <div className="hend">
        <button className="ib" title="الاختصارات (?)" onClick={() => setHelp(true)}><Ico n="Keyboard" /></button>
        <button className="btn ghost" onClick={() => { if (confirm("ترجع للنسخة الأصلية؟ تعديلاتك رح تنمسح.")) { snapshot(); setDataRaw(clone(ORIGINAL)); } }}><Ico n="RotateCcw" s={14} />الأصل</button>
        <button className="btn primary" onClick={() => setExp(true)}><Ico n="Film" s={14} />تصدير MP4</button>
      </div>
    </header>

    <div className="work">
      <aside className="scenes">
        <div className="phead"><b>المشاهد</b><AddMenu onAdd={addScene} /></div>
        <div className="slist">
          {data.scenes.map((sc, i) => <div key={i} className={"sitem" + (sel === i ? " sel" : "") + (cur === i && playing ? " live" : "") + (dragI === i ? " dragging" : "") + (overI === i && dragI !== null && dragI !== i ? " over" : "")}
            draggable onDragStart={() => setDragI(i)} onDragEnd={() => { setDragI(null); setOverI(null); }} onDragOver={(e) => { e.preventDefault(); setOverI(i); }} onDrop={() => { if (dragI !== null) move(dragI, i); setDragI(null); setOverI(null); }}
            onClick={() => select(i)}>
            <div className="thumb" style={{ aspectRatio: `${cw}/${ch}` }}>
              <Thumbnail component={Main as any} inputProps={data} compositionWidth={cw} compositionHeight={ch} durationInFrames={total} fps={fps}
                frameToDisplay={Math.min(total - 1, starts[i].from + Math.min(Math.round(fps * 1.6), starts[i].d - 2))} style={{ width: "100%", height: "100%" }} />
              <b>{i + 1}</b></div>
            <div className="smeta"><span className="t"><Ico n={TYPES[sc.type].icon} s={12} />{TYPES[sc.type].label}</span>
              <p>{sceneTitle(sc)}</p>
              <span className="d"><span dir="ltr">{r1(starts[i].d / fps)}s</span>{(sc.voSrc || sc.vo) && <Ico n="Mic" s={11} />}{sc.duration ? <em>يدوي</em> : null}</span></div>
            <div className="sacts" onClick={(e) => e.stopPropagation()}>
              <button className="ib" title="تكرار (Ctrl+D)" onClick={() => dup(i)}><Ico n="Copy" s={13} /></button>
              <button className="ib danger" title="حذف (Delete)" onClick={() => del(i)}><Ico n="Trash2" s={13} /></button></div>
          </div>)}
        </div>
      </aside>

      <section className="stage">
        <div className="canvas" ref={canvasRef}>
          <div className="pwrap" style={{ width: box[0], height: box[1] }}>
            <Player ref={player} component={Main as any} inputProps={data} durationInFrames={total} fps={fps} compositionWidth={cw} compositionHeight={ch}
              acknowledgeRemotionLicense numberOfSharedAudioTags={40} clickToPlay doubleClickToFullscreen style={{ width: "100%", height: "100%" }} />
          </div>
        </div>
        <div className="transport">
          <span className="time" dir="ltr">{tc(frame, fps)}<em> / {tc(total, fps)}</em></span>
          <div className="tbtns" dir="ltr">
            <button className="ib" title="المشهد السابق" onClick={() => select(Math.max(0, cur - 1))}><Ico n="SkipBack" /></button>
            <button className="ib" title="فريم لورا (←)" onClick={() => seek(Math.max(0, frame - 1))}><Ico n="StepBack" /></button>
            <button className="playbig" onClick={() => player.current?.toggle()} title="Space">{playing ? <Ico n="Pause" s={20} /> : <Ico n="Play" s={20} />}</button>
            <button className="ib" title="فريم لقدام (→)" onClick={() => seek(Math.min(total - 1, frame + 1))}><Ico n="StepForward" /></button>
            <button className="ib" title="المشهد التالي" onClick={() => select(Math.min(data.scenes.length - 1, cur + 1))}><Ico n="SkipForward" /></button>
          </div>
          <div className="tbtns">
            <button className={"ib" + (loop ? " on" : "")} title="تكرار المشهد المحدد (L)" onClick={() => setLoop(!loop)}><Ico n="Repeat1" /></button>
            <button className={"ib" + (muted ? " on" : "")} title="كتم (M)" onClick={() => { muted ? player.current?.unmute() : player.current?.mute(); setMuted(!muted); }}>{muted ? <Ico n="VolumeX" /> : <Ico n="Volume2" />}</button>
            <button className="ib" title="شاشة كاملة" onClick={() => player.current?.requestFullscreen()}><Ico n="Maximize" /></button>
          </div>
        </div>
      </section>

      <aside className="insp">
        <div className="itabs"><button className={side === "scene" ? "on" : ""} onClick={() => setSide("scene")}><Ico n="SquareMousePointer" s={14} />المشهد {sel + 1}</button>
          <button className={side === "project" ? "on" : ""} onClick={() => setSide("project")}><Ico n="Settings2" s={14} />المشروع</button></div>
        <div className="iscroll">
          {side === "scene" && s ? <SceneInspector key={sel} s={s} i={sel} set={setScene(sel)} fps={fps} dur={starts[sel].d} data={data} />
            : <ProjectInspector data={data} setTop={setTop} setTheme={setTheme} genAll={genAll} gen={gen} />}
        </div>
      </aside>
    </div>

    <Timeline data={data} fps={fps} frame={frame} sel={sel} zoom={zoom} setZoom={setZoom} seek={seek} select={(i) => select(i, false)} setScene={setScene}
      begin={() => { snapshot(); batching.current = true; }} commit={() => { batching.current = false; }} />

    {exp && <div className="modal" onClick={() => setExp(false)}><div className="mbox wide" onClick={(e) => e.stopPropagation()}>
      <button className="ib close" onClick={() => setExp(false)}><Ico n="X" /></button>
      <h3><Ico n="Film" />تصدير الفيديو</h3>
      <div className="expfmt"><label>القياس</label><FormatPicker compact v={(data.format || "9:16") as Format} on={(f) => setTop({ format: f === "9:16" ? undefined : f })} /></div>
      <Mp4Export key={data.format || "9:16"} data={data} fps={fps} total={total} pendingVo={pendingVo} onJson={() => { copy(); }} />
      <details><summary>إرسال لـ Claude (يولّد التعليق الصوتي بالـ AI ويرندر)</summary>
        {uploads.length > 0 && <p className="warn"><Ico n="Paperclip" s={14} />ارفع هالملفات مع الرسالة: {uploads.map((u) => u.split("/").pop()).join("، ")} — أو استخدم «تنزيل مشروع كامل».</p>}
        <div className="btnrow"><button className="btn sm" onClick={copy}><Ico n="Copy" s={14} />نسخ JSON</button><button className="btn sm" onClick={download}><Ico n="Download" s={14} />تنزيل مشروع كامل</button></div>
        <p className="hint">الصقه بالمحادثة واكتب «رندر هاد».</p>
        <RawJson data={data} apply={(d) => { snapshot(); setDataRaw(d); flash("تطبّق ✓"); }} /></details>
    </div></div>}
    {help && <div className="modal" onClick={() => setHelp(false)}><div className="mbox" onClick={(e) => e.stopPropagation()}>
      <button className="ib close" onClick={() => setHelp(false)}><Ico n="X" /></button>
      <h3><Ico n="Keyboard" />الاختصارات</h3>
      <div className="keys">{[["Space", "تشغيل / إيقاف"], ["← →", "فريم"], ["Shift + ← →", "ثانية"], ["↑ ↓", "المشهد السابق / التالي"], ["Home", "للبداية"], ["Ctrl+Z", "تراجع"], ["Ctrl+Shift+Z", "إعادة"], ["Ctrl+D", "تكرار المشهد"], ["Delete", "حذف المشهد"], ["L", "لوب على المشهد"], ["M", "كتم"], ["سحب الرقم", "تعديل سريع (Shift أسرع)"], ["دبل كليك", "القيمة الافتراضية"], ["سحب المشهد", "ترتيب"]]
        .map(([k, l]) => <div key={k}><kbd dir="ltr">{k}</kbd><span>{l}</span></div>)}</div>
    </div></div>}
    {toast && <div className="toast">{toast}</div>}
  </div>;
};

/* ================= تصدير MP4 من المتصفح ================= */
type ExpState = { phase: "idle" | "render" | "done" | "error"; p: number; eta?: number; msg?: string; blob?: Blob; codec?: string; ms?: number };
const saveFile = async (blob: Blob, filename: string) => {
  const cl = (window as any).claude;
  if (cl?.use) { const dl = await Promise.race([cl.use("downloads"), new Promise((r) => setTimeout(() => r(null), 3000))]) as any;
    if (dl) { await dl.save({ filename, data: blob }); return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
};
const Mp4Export: React.FC<{ data: VideoData; fps: number; total: number; pendingVo: number; onJson: () => void }> = ({ data, fps, total, pendingVo, onJson }) => {
  const [q, setQ] = useState<"high" | "medium">("high"); const [res, setRes] = useState<"1" | "0.667">("1");
  const [st, setSt] = useState<ExpState>({ phase: "idle", p: 0 }); const abort = useRef<AbortController | null>(null);
  const [cw, ch] = FORMATS[data.format || "9:16"] || FORMATS["9:16"];
  const name = (sceneTitle(data.scenes[0]) || "motion").replace(/[^\w\u0600-\u06FF]+/g, "-").slice(0, 40) + ".mp4";
  const go = async () => {
    const ac = new AbortController(); abort.current = ac; const t0 = performance.now();
    setSt({ phase: "render", p: 0 });
    try {
      let codec: any = null;
      try { const cs: string[] = await getEncodableVideoCodecs("mp4" as any) as any; codec = cs.includes("h264") ? "h264" : cs[0] ?? null; } catch {}
      const r = await renderMediaOnWeb({
        composition: { id: "Main", component: Main as any, width: cw, height: ch, fps, durationInFrames: total },
        inputProps: data as any, container: "mp4", videoCodec: codec, audioCodec: "aac", videoBitrate: q, scale: Number(res),
        licenseKey: "free-license", signal: ac.signal,
        onProgress: (x: any) => { const el = (performance.now() - t0) / 1000; setSt({ phase: "render", p: x.progress, eta: x.progress > 0.03 ? el / x.progress - el : undefined }); },
      } as any);
      const blob = await r.getBlob();
      setSt({ phase: "done", p: 1, blob, codec, ms: performance.now() - t0 });
    } catch (e: any) {
      if (ac.signal.aborted) setSt({ phase: "idle", p: 0 });
      else setSt({ phase: "error", p: 0, msg: String(e?.message || e).slice(0, 220) });
    }
  };
  const mb = (b: Blob) => (b.size / 1048576).toFixed(1) + "MB";
  return <div className="mp4">
    {st.phase === "idle" && <>
      <div className="opts">
        <Row label="الجودة"><Seg v={q} opts={[["high", "عالية"], ["medium", "متوسطة (أصغر)"]]} on={(v) => setQ(v as any)} /></Row>
        <Row label="الدقة"><Seg v={res} opts={[["1", `${cw}×${ch}`], ["0.667", `${Math.round(cw * 0.667)}×${Math.round(ch * 0.667)}`]]} on={(v) => setRes(v as any)} /></Row>
      </div>
      {pendingVo > 0 && <p className="warn"><Ico n="Mic" s={14} />{pendingVo} مشاهد فيها نص تعليق بدون صوت، ورح تطلع ساكتة. ولّدها بـ Gemini من المشروع ← صوت التعليق، أو سجّلها بصوتك.</p>}
      <button className="btn primary lg wide" onClick={go}><Ico n="Film" s={16} />تصدير MP4 — {r1(total / fps)} ثانية</button>
      <p className="hint"><Ico n="Info" s={13} />الرندر بيصير جوّا متصفحك (Chrome أو Edge أفضل). خلّي الصفحة مفتوحة لحتى يخلص.</p>
    </>}
    {st.phase === "render" && <div className="prog">
      <div className="pbar"><i style={{ width: `${Math.round(st.p * 100)}%` }} /></div>
      <div className="pinfo"><b dir="ltr">{Math.round(st.p * 100)}%</b><span>{st.eta !== undefined ? `باقي تقريباً ${Math.ceil(st.eta)} ثانية` : "عم يجهّز…"}</span>
        <button className="btn sm" onClick={() => abort.current?.abort()}><Ico n="X" s={13} />إلغاء</button></div>
    </div>}
    {st.phase === "done" && st.blob && <div className="done">
      <video src={URL.createObjectURL(st.blob)} controls playsInline style={{ aspectRatio: `${cw}/${ch}` }} />
      <div><h4><Ico n="CircleCheck" s={18} />الفيديو جاهز</h4><p className="mono" dir="ltr">{name} · {mb(st.blob)} · {st.codec || "auto"} · {r1((st.ms || 0) / 1000)}s</p>
        {st.codec && st.codec !== "h264" && <p className="warn"><Ico n="Info" s={13} />متصفحك ما بيدعم H.264، فطلع الفيديو بترميز {st.codec}. إذا منصة ما قبلته، صدّر من Chrome أو ابعته لـ Claude.</p>}
        <div className="btnrow"><button className="btn primary lg" onClick={() => saveFile(st.blob!, name).catch(() => {})}><Ico n="Download" s={16} />تنزيل MP4</button>
          <button className="btn" onClick={() => setSt({ phase: "idle", p: 0 })}><Ico n="RotateCcw" s={14} />تصدير من جديد</button></div></div>
    </div>}
    {st.phase === "error" && <div><p className="warn"><Ico n="TriangleAlert" s={14} />ما زبط الرندر بهالمتصفح: {st.msg}</p>
      <div className="btnrow"><button className="btn" onClick={go}>جرّب مرة تانية</button><button className="btn primary" onClick={onJson}><Ico n="Send" s={14} />ابعته لـ Claude يرندره</button></div></div>}
  </div>;
};

const AddMenu: React.FC<{ onAdd: (t: Scene["type"]) => void }> = ({ onAdd }) => {
  const [o, setO] = useState(false);
  useEffect(() => { if (!o) return; const c = () => setO(false); setTimeout(() => addEventListener("click", c), 0); return () => removeEventListener("click", c); }, [o]);
  return <div className="addm"><button className="btn sm primary" onClick={() => setO(!o)}><Ico n="Plus" s={14} />مشهد</button>
    {o && <div className="addpop">{(Object.keys(TYPES) as Scene["type"][]).map((t) =>
      <button key={t} onClick={() => { onAdd(t); setO(false); }}><span><Ico n={TYPES[t].icon} s={16} /></span>{TYPES[t].label}</button>)}</div>}</div>;
};
const RawJson: React.FC<{ data: VideoData; apply: (d: VideoData) => void }> = ({ data, apply }) => {
  const [t, setT] = useState(JSON.stringify(data, null, 2)); const [err, setErr] = useState("");
  return <><textarea className="in code" dir="ltr" rows={12} value={t} onChange={(e) => setT(e.target.value)} />
    {err && <p className="warn">{err}</p>}
    <button className="btn sm" onClick={() => { try { const d = JSON.parse(t); if (!Array.isArray(d.scenes)) throw new Error("scenes"); setErr(""); apply(d); } catch (e: any) { setErr("JSON فيه غلط: " + e.message); } }}>تطبيق</button></>;
};

createRoot(document.getElementById("root")!).render(<App />);

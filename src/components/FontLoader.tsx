import React, { useEffect, useRef, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { asset } from "../assets";
import { BUILTIN_FONTS, googleCssUrl } from "../fonts";

// IBM Plex Sans Arabic — أوزان 400 لـ 700 من public/fonts (أوفلاين)
const WEIGHTS: [string, string][] = [["400", "Regular"], ["500", "Medium"], ["600", "SemiBold"], ["700", "Bold"]];
const embedded = () => (globalThis as any).__ASSETS__;
const safeLoad = async (family: string, src: string, desc: FontFaceDescriptors) => {
  try { const f = new FontFace(family, `url("${src}")`, desc); await f.load(); (document.fonts as any).add(f); } catch (e) { console.warn("font skipped", family, src); }
};

let base: Promise<void> | null = null;
const loadBase = () => (base ||= (async () => {
  for (const [weight, name] of WEIGHTS) await safeLoad("IBM Plex Sans Arabic", asset(`fonts/IBMPlexSansArabic-${name}.ttf`), { weight });
  const extra: [string, string, string][] = [["Changa", "fonts/Changa.ttf", "200 800"], ["Anton", "fonts/Anton-Regular.ttf", "400"], ["JetBrains Mono", "fonts/JetBrainsMono.ttf", "100 800"]];
  for (const [family, file, weight] of extra) { if (embedded() && !embedded()[file]) continue; await safeLoad(family, asset(file), { weight }); }
  // خطوط ستايل النيون (Alexandria للعناوين، Aref Ruqaa للكلمة الشبحية، Playfair للإنجليزي)
  const AR = "U+0600-06FF,U+0750-077F,U+0870-08FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC", LA = "U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212";
  const neon: [string, string, string, string][] = [
    ...["400", "700", "800", "900"].flatMap((w) => [["Alexandria", `fonts/neon/alexandria-arabic-${w}-normal.woff2`, w, AR], ["Alexandria", `fonts/neon/alexandria-latin-${w}-normal.woff2`, w, LA]] as [string, string, string, string][]),
    ["Aref Ruqaa", "fonts/neon/aref-ruqaa-arabic-700-normal.woff2", "700", AR], ["Aref Ruqaa", "fonts/neon/aref-ruqaa-latin-700-normal.woff2", "700", LA],
    ["Playfair Display", "fonts/neon/playfair-display-latin-900-normal.woff2", "900", LA],
  ];
  for (const [family, file, weight, range] of neon) { if (embedded() && !embedded()[file]) continue; await safeLoad(family, asset(file), { weight, unicodeRange: range }); }
})());

export type ThemeFont = { family?: string; file?: string; faces?: { src: string; weight: string; range?: string }[] };
const cache: Record<string, Promise<void>> = {};
// خط الهوية: ملف مرفوع ← ملفات جاهزة (للرندر) ← Google Fonts (بالمتصفح/اللوحة)
export const loadThemeFont = (f: ThemeFont): Promise<void> => {
  const fam = f.family; if (!fam) return Promise.resolve();
  const key = JSON.stringify(f);
  return (cache[key] ||= (async () => {
    if (f.file) return safeLoad(fam, asset(f.file), { weight: "100 900" });
    if (f.faces && f.faces.length) { for (const x of f.faces) await safeLoad(fam, asset(x.src), { weight: x.weight, ...(x.range ? { unicodeRange: x.range } : {}) }); return; }
    if (BUILTIN_FONTS.includes(fam)) return;
    if (typeof document === "undefined") return;
    const href = googleCssUrl([fam]);
    if (!document.querySelector(`link[href="${href}"]`)) {
      const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l);
      await new Promise((r) => { l.onload = r; l.onerror = r; setTimeout(r, 6000); });
    }
    await Promise.race([Promise.all(["400", "700"].map((w) => document.fonts.load(`${w} 40px "${fam}"`, "عربي Aa"))), new Promise((r) => setTimeout(r, 6000))]);
  })());
};

// لفّ الفيديو فيه: ما بيبلش الرندر قبل ما الخطوط تتحمّل
export const FontGate = React.forwardRef<HTMLDivElement, { children: React.ReactNode; font?: ThemeFont }>(({ children, font = {} }, ref) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  const done = useRef(false); const [, force] = useState(0);
  const key = JSON.stringify(font);
  useEffect(() => { Promise.all([loadBase(), loadThemeFont(font)]).finally(() => { if (!done.current) { done.current = true; continueRender(handle); } }); }, []);
  useEffect(() => { if (done.current) loadThemeFont(font).then(() => force((x) => x + 1)); }, [key]);
  return <div ref={ref} style={{ width: "100%", height: "100%" }}>{children}</div>;
});

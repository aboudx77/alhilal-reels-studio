import { Scene } from "./types";

// مكتبة المؤثرات (public/sfx — CC0). بتقدر تستبدل أي اسم بملفك من "sfxMap" بالـ JSON أو من لوحة التحكم
export const SFX_LIBRARY = ["whoosh", "whoosh-slow", "swoosh", "whoosh-reverse", "whoosh-low", "sweep", "pop", "pop-soft", "click", "tap", "snap",
  "tick", "type", "ding", "glass", "success", "reveal", "impact", "impact-soft", "stamp_impact", "sub", "sub-drop", "riser", "riser-long", "swell", "glitch", "shutter"];
export const SFX_LABELS: Record<string, string> = {
  whoosh: "ووش سريع", "whoosh-slow": "ووش بطيء", swoosh: "ووش قصير", "whoosh-reverse": "ووش معكوس", "whoosh-low": "ووش عميق", sweep: "انتقال",
  pop: "بوب", "pop-soft": "بوب ناعم", click: "كليك", tap: "نقرة", snap: "طقة", tick: "تكّة", type: "كتابة", ding: "دينغ", glass: "زجاج",
  success: "نجاح", reveal: "كشف", impact: "ضربة قوية", "impact-soft": "ضربة ناعمة", stamp_impact: "ختم اعتماد", sub: "باص", "sub-drop": "سقوط باص", riser: "تصاعد قصير",
  "riser-long": "تصاعد طويل", swell: "انتفاخ", glitch: "غليتش", shutter: "كاميرا",
};
export type SfxHit = { src: string; frame: number; volume: number };

const path = (name: string, map?: Record<string, string>) => (map && map[name]) || (name.includes(".") ? name : `sfx/${name}.mp3`);

// المؤثرات التلقائية: متزامنة مع حركة كل نوع مشهد (أصوات ناعمة وخافتة لتتناسب مع التعليق الصوتي)
export const autoSfx = (s: Scene, fps: number): { name: string; frame: number; volume: number }[] => {
  const f = (sec: number) => Math.round(sec * fps);
  switch (s.type) {
    case "pop": {
      const n = s.text.split(/\s+/).length;
      const out = [{ name: "sub", frame: 0, volume: 0.25 }, { name: "whoosh", frame: 0, volume: 0.18 }];
      if (s.bgWord) out.push({ name: "reveal", frame: n * 4 + 4, volume: 0.22 });
      return out;
    }
    case "words": return [{ name: "swoosh", frame: 0, volume: 0.18 }];
    case "counter": {
      const end = Math.round(fps * 1.2);
      const ticks = [];
      for (let k = 4; k < end; k += 3) ticks.push({ name: "tick", frame: k, volume: 0.12 });
      return [{ name: "riser", frame: 0, volume: 0.15 }, ...ticks, { name: "ding", frame: end, volume: 0.22 }];
    }
    case "list": {
      const off = s.title ? 12 : 0;
      return [{ name: "whoosh", frame: 0, volume: 0.18 },
        ...s.items.map((_, i) => ({ name: "snap", frame: off + i * Math.round(fps * 0.5) + 3, volume: 0.2 }))];
    }
    case "alert": return [{ name: "impact", frame: 0, volume: 0.28 }, { name: "glitch", frame: 6, volume: 0.15 }];
    case "cta": return [{ name: "whoosh-slow", frame: 0, volume: 0.18 }, { name: "success", frame: 12, volume: 0.22 }];
    case "icon": return [{ name: "pop", frame: 0, volume: 0.22 }, { name: "glass", frame: f(0.35), volume: 0.15 }];
    case "features": return [{ name: "sweep", frame: 0, volume: 0.18 },
      ...s.items.map((_, i) => ({ name: "pop-soft", frame: 10 + i * 8, volume: 0.2 }))];
    case "image": return [{ name: "whoosh-low", frame: 0, volume: 0.2 }, { name: "shutter", frame: f(0.4), volume: 0.18 }];
    case "search": { const typeEnd = 10 + s.query.length * 1.4; const out: { name: string; frame: number; volume: number }[] = [{ name: "sweep", frame: 0, volume: 0.18 }];
      for (let k = 12; k < typeEnd; k += 3) out.push({ name: "type", frame: Math.round(k), volume: 0.12 });
      out.push({ name: "click", frame: Math.round(typeEnd + 14), volume: 0.25 }, { name: "reveal", frame: Math.round(typeEnd + 18), volume: 0.18 }); return out; }
    case "chart": return [{ name: "whoosh", frame: 0, volume: 0.18 }, { name: "riser", frame: 6, volume: 0.15 }, { name: "ding", frame: 40, volume: 0.22 }];
    case "burst": return [{ name: "whoosh-low", frame: 0, volume: 0.18 }, { name: "click", frame: 22, volume: 0.25 }, { name: "sub", frame: 26, volume: 0.22 }, { name: "swell", frame: 26, volume: 0.18 },
      ...s.items.slice(0, 6).map((_, i) => ({ name: "pop-soft", frame: 30 + i * 4, volume: 0.15 }))];
  }
};

export const sceneSfx = (s: Scene, fps: number, map?: Record<string, string>): SfxHit[] => {
  if (s.sfx === "none") return [];
  if (Array.isArray(s.sfx)) return s.sfx.map((x) => ({ src: path(x.name, map), frame: Math.round((x.at ?? 0) * fps), volume: x.volume ?? 0.8 }));
  return autoSfx(s, fps).map((x) => ({ src: path(x.name, map), frame: x.frame, volume: x.volume }));
};
export const sfxSrc = path;

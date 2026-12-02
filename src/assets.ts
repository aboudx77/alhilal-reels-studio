import { staticFile } from "remotion";

// سياق تحميل ملفات الصوت المولّدة في assets/generated/ عبر Webpack فقط (mp3/wav/ogg/m4a).
// ملاحظة معمارية مهمة (video_02+): الميديا المرئية (الصور، لقطات الشاشة، ومخرجات HyperFrames MP4/WebM)
// تُحفظ حصراً في public/reels/<video_id>/ أو public/brand-media/ وتُستدعى عبر staticFile() مباشرة.
let generatedAudioContext: any;
try {
  generatedAudioContext = (require as any).context("../assets/generated", true, /\.(mp3|wav|ogg|m4a)$/);
} catch {
  // في حال التشغيل خارج بيئة Webpack
}

// مسار ملف: data:/http/blob بيضل متل ما هو، ملفات لوحة التحكم المضمّنة من __ASSETS__، الأصول المولدة عبر Webpack، والباقي من public/
export const asset = (p: string): string => {
  if (!p) return p;
  if (/^(data:|https?:|blob:)/.test(p)) return p;
  const m = (globalThis as any).__ASSETS__;
  const k = p.replace(/^\/+/, "");
  if (m && m[k]) return m[k];

  // إذا كان الملف ضمن مجلد الأصول المولدة assets/generated/
  if (k.startsWith("assets/generated/")) {
    const sub = "./" + k.replace(/^assets\/generated\//, "");
    if (generatedAudioContext) {
      try {
        return generatedAudioContext(sub);
      } catch (e) {
        console.warn(`[asset] could not resolve generated asset: ${sub}`, e);
      }
    }
  }

  return staticFile(k);
};

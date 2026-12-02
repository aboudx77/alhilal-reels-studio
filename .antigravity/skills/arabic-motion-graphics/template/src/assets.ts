import { staticFile } from "remotion";

// مسار ملف: data:/http/blob بيضل متل ما هو، ملفات لوحة التحكم المضمّنة من __ASSETS__، والباقي من public/
export const asset = (p: string): string => {
  if (!p) return p;
  if (/^(data:|https?:|blob:)/.test(p)) return p;
  const m = (globalThis as any).__ASSETS__;
  const k = p.replace(/^\/+/, "");
  if (m && m[k]) return m[k];
  return staticFile(k);
};

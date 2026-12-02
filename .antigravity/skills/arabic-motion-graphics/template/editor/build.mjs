// يبني لوحة التحكم: ملف HTML واحد مستقل (المعاينة + كل الخطوط والمؤثرات والصور مضمّنة)
// الاستخدام (من مجلد العمل): node editor/build.mjs [video.json] [out/editor.html]
import { build } from "esbuild";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const jsonPath = path.resolve(process.argv[2] || path.join(root, "src/video.json"));
const outPath = path.resolve(process.argv[3] || path.join(root, "out/editor.html"));
const pub = path.join(root, "public");
const video = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

// 1) الكود (بينبني مرة وبيتخزّن)
const cache = path.join(root, "out/.editor-bundle.js");
const srcs = ["editor", "src"].flatMap((d) => fs.readdirSync(path.join(root, d), { recursive: true }).map((f) => path.join(root, d, f)))
  .filter((f) => /\.(tsx?|mjs)$/.test(f));
const newest = Math.max(...srcs.map((f) => fs.statSync(f).mtimeMs));
if (!fs.existsSync(cache) || fs.statSync(cache).mtimeMs < newest) {
  fs.mkdirSync(path.dirname(cache), { recursive: true });
  await build({ entryPoints: [path.join(root, "editor/Editor.tsx")], bundle: true, minify: true, format: "iife", outfile: cache,
    define: { "process.env.NODE_ENV": '"production"' }, jsx: "automatic", loader: { ".json": "json" }, logLevel: "warning", target: "es2020" });
}
const js = fs.readFileSync(cache, "utf8");

// 2) الملفات المضمّنة
const mime = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif",
  ".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/mp4", ".ogg": "audio/ogg", ".ttf": "font/ttf", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const assets = {};
const add = (rel) => {
  rel = rel.replace(/^\/+/, "");
  const f = path.join(pub, rel);
  if (assets[rel] || !fs.existsSync(f) || !fs.statSync(f).isFile()) return;
  assets[rel] = `data:${mime[path.extname(f).toLowerCase()] || "application/octet-stream"};base64,${fs.readFileSync(f).toString("base64")}`;
};
["Regular", "Medium", "SemiBold", "Bold"].forEach((w) => add(`fonts/IBMPlexSansArabic-${w}.ttf`));
add("fonts/Changa.ttf");
add("tex/grain-s.png");
if (fs.existsSync(path.join(pub, "fonts/neon"))) fs.readdirSync(path.join(pub, "fonts/neon")).filter((f) => f.endsWith(".woff2")).forEach((f) => add(`fonts/neon/${f}`));
fs.readdirSync(path.join(pub, "sfx")).forEach((f) => add(`sfx/${f}`));
if (fs.existsSync(path.join(pub, "brand-kit"))) fs.readdirSync(path.join(pub, "brand-kit")).forEach((f) => add(`brand-kit/${f}`));
const walk = (v, k) => {
  if (typeof v === "string" && /\.(png|jpe?g|webp|gif|svg|mp3|wav|m4a|ogg)$/i.test(v) && !/^(data:|https?:)/.test(v)) add(k === "name" && !v.includes("/") ? `sfx/${v}` : v);
  else if (Array.isArray(v)) v.forEach((x) => walk(x, k));
  else if (v && typeof v === "object") Object.entries(v).forEach(([kk, x]) => walk(x, kk));
};
walk(video);

// 3) HTML
const safe = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const fontCss = ["400:Regular", "500:Medium", "600:SemiBold", "700:Bold"].map((x) => { const [w, n] = x.split(":");
  return `@font-face{font-family:"IBM Plex Sans Arabic";font-weight:${w};src:url(${assets[`fonts/IBMPlexSansArabic-${n}.ttf`]}) format("truetype")}`; }).join("");
const css = fs.readFileSync(path.join(root, "editor/editor.css"), "utf8");
const id = crypto.createHash("md5").update(JSON.stringify(video)).digest("hex").slice(0, 10);
const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Motion Studio — لوحة تحكم الموشن</title><style>${fontCss}${css}</style></head>
<body><div id="root"></div>
<script>/* فتح الملف محلياً (file://): Remotion بيستخدم new URL(src, origin) */(function(){var N=window.URL;function S(u,b){try{return new N(u,b)}catch(e){return new N(u)}}S.prototype=N.prototype;Object.getOwnPropertyNames(N).forEach(function(k){try{if(!(k in S))S[k]=N[k]}catch(e){}});S.createObjectURL=N.createObjectURL.bind(N);S.revokeObjectURL=N.revokeObjectURL.bind(N);window.URL=S})();
window.__VIDEO__=${safe(video)};window.__ASSETS__=${safe(assets)};window.__PROJECT__=${safe(id)};</script>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script></body></html>`;
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html);
console.log(`EDITOR: ${outPath} (${(html.length / 1048576).toFixed(1)} MB)`);

---
name: video-director
description: Autonomous Code-to-Video & Motion Graphics Director using Remotion (React/TS @ 30fps), HyperFrames, Manim, and Al-Hilal Dual Brand Voices with Arabic RTL support.
---
# Video Production & Motion Graphics Workflow

1. **Audio-First Sync (الصوت أولاً):**
   - قبل كتابة أي كود حركة، احفظ السكربت في `assets/generated/<video_id>/script.json` وولّد التعليق الصوتي عبر `npm run vo -- assets/generated/<video_id>/script.json --video-id <video_id>` وفق الهوية الصوتية المزدوجة المعتمدة (`Male Influencer` أو `Female Advisor - Aoede` من [alhilal-voiceover](file:///d:/AlHilal-Reels-Studio/.antigravity/skills/alhilal-voiceover/SKILL.md)).
   - استخرج التوقيتات على مستوى الكلمة عبر `npm run timestamps -- --audio assets/generated/<video_id>/audio/full_voiceover.mp3 --out assets/generated/<video_id>/audio/timestamps.json` (`faster-whisper 1.2.1`) لتطابق الإطارات بمعدل **`30fps`**.

2. **Arabic Typography, V2 Surface & RTL Rules (قواعد النصوص العربية والـ V2):**
   - في **Remotion** و**HyperFrames**: استخدم دائماً `dir="rtl"` والخطوط المعتمدة `Alexandria` (للعناوين) و`IBM Plex Sans Arabic` (للنصوص الثانوية)، مع `paddingBottom` بالبكسل في أي حاوية `overflow: hidden` لحماية نقاط الحروف.
   - **النص البصري بلا تشكيل:** التشكيل مخصص لملف `ttsText` فقط؛ لا تضع أي حركات تشكيل على `visualText` على الشاشة، ودقّق الهمزات (`احجز` بهمزة وصل).
   - **قاعدة منع الفراغ (`Zero Dead-Canvas`) والكروم النظيف:** ابدأ بالعنصر المركزي (`src/components/v2/`) ظاهراً منذ الفريم الأول للمشهد، واستخدم `ReelStage` بوضع `chromeMode="clean"` افتراضياً مع أسطح `light` / `dark` / `alert`.
   - **الاختيار الثنائي للمسار:** التزم بمسار واحد (`advisory_ui` أو `fast_kinetic`) من `assets/references/INDEX.md` ولا تقرأ المجلدات المعزولة.
   - في **Manim**: استخدم مكتبات `arabic-reshaper` و`python-bidi` مع خط يدعم العربية.

3. **Motion Physics, Safe Margins & Hardware Optimization:**
   - استخدم منحنيات `BRAND_EASES` (`Expo Out` للدخول، `Cubic In` للخروج) من `src/lib/motion.ts` وابتعد عن الحركة الخطية الجامدة أو الـ Bounce العشوائي.
   - التزم إلزامياً بثابت **`SAFE_MARGINS`** في `src/brand.ts` (`top: 160`, `bottom: 320`, `horizontal: 64`, `contentTop: 260`, `contentBottom: 350`) لتفادي تغطية واجهات TikTok وReels.
   - **تحسين الأداء (`8GB RAM`):** يُخصَّص **`concurrency=2`** لريندر المعاينة بنصف الدقة (`npm run reel:preview` @ `540×960`)، بينما يُستخدم **`concurrency=1`** في الريندر النهائي الكامل **`1080×1920`** (`npm run reel:render`) حفاظاً على استقرار الذاكرة، مع `Config.setDelayRenderTimeoutInMilliseconds(90000)` وتوجيه الكاش إلى `.cache/tmp` على قرص `D:`.

4. **Visual Self-Verification & Gate 3 (الفحص البصري وبوابة المراجعة):**
   - بعد البناء واجتياز `npm run typecheck`، التقط إطارات مرجعية عبر `npx remotion still`، ثم شغّل ريندر المعاينة السريع (`npm run reel:preview -- -Composition <VideoXX> -VideoId <video_id>`) لإخراج `assets/generated/<video_id>/preview.mp4`، وتوقّف عند **بوابة 3** دون تشغيل الريندر النهائي الكامل (`npm run reel:render` / `1080×1920`) حتى صدور الموافقة الصريحة.

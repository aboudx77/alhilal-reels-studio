---
name: arabic-motion-graphics
description: الدليل الهندسي والمعماري لإنتاج ريلزات شركة الهلال التعليمية (Studio Engine V2 — 1080x1920، 30fps) بالتكامل الهجين بين Remotion و HyperFrames و Real SFX و faster-whisper مع الالتزام الصارم بهوية academic-navy وبوابات المراجعة.
---

# استوديو ريلز شركة الهلال التعليمية — Studio Engine V2 (SSOT Router)

> ⚠️ **مراجع الحقيقة الوحيدة (Single Source of Truth — تُقرأ قبل أي خطوة):**
> - **دستور التحرير وقواعد V2:** [edit-rules.md](file:///d:/AlHilal-Reels-Studio/assets/brand/edit-rules.md)
> - **فهرس المراجع المعزول:** [INDEX.md](file:///d:/AlHilal-Reels-Studio/assets/references/INDEX.md)
> - **مصفوفة الهوكات الـ 30 والربط الصوتي:** [hooks_matrix.md](file:///d:/AlHilal-Reels-Studio/assets/brand/hooks_matrix.md)
> - **قواعد السكربت واللهجة الشامية:** [alhilal-scriptwriting](file:///d:/AlHilal-Reels-Studio/.antigravity/skills/alhilal-scriptwriting/SKILL.md)
> - **الهوية الصوتية المزدوجة والماسترينغ:** [alhilal-voiceover](file:///d:/AlHilal-Reels-Studio/.antigravity/skills/alhilal-voiceover/SKILL.md)
> - **مكدس التقنيات الـ 12 وقاعدة الأداة/الأداتين:** [video_tools_stack.md](file:///d:/AlHilal-Reels-Studio/assets/brand/video_tools_stack.md)

---

## 1. الاختيار الثنائي للمسار وعزل المراجع
- قبل التخطيط لأي ريل جديد بدءاً من `video_02`، يختار المخرج **مساراً واحداً فقط** من [INDEX.md](file:///d:/AlHilal-Reels-Studio/assets/references/INDEX.md):
  1. **`advisory_ui`** (`30–50s`: الأقساط، الفيزا، المعادلة، الجامعات) ➔ `assets/references/advisory_ui/`
  2. **`fast_kinetic`** (`15–30s`: أخطاء شائعة، نصائح سريعة، هوك خاطف كل `2s`) ➔ `assets/references/fast_kinetic/`
- **حظر صارم:** يُمنع على أي وكيل أو مهارة قراءة أو محاكاة ملفات `_archived_non_remotion/` أو `_rejected_do_not_use/`.
- **المهارات الحركية المعتمدة:** `reference-to-motion`، `charles-ux-animation`، `charles-unslop`، `charles-polish`، و`motion-doctrine`، `cut-the-curve`، `oversized-cursor`، `seam-craft`.

---

## 2. المعمارية البرمجية الإلزامية (`Studio Engine V2` لـ `video_02+`)
- **عزل كل ريلز جديد (`src/reels/`):**
  - يُبنى كل ريلز في `src/reels/VideoXX.tsx` فوق [ReelStage.tsx](file:///d:/AlHilal-Reels-Studio/src/components/ReelStage.tsx) بوضع **`chromeMode="clean"`** افتراضياً وبأسطح **`surface="light" | "dark" | "alert"`** (لا يُمرَّر `chromeMode="legacy-corners"` إلا في `Video01.tsx` فقط).
  - يُسجّل كـ `<Composition>` مستقل في `src/Root.tsx` بمقاس `1080×1920` ومعدل **`30fps`**.
- **مكتبة مكوّنات الحركة V2.5 (`src/components/v2/`):**
  - `PerspectiveCard3D`، `KineticHeader`، `StatefulHeroWindow`، `GeoRouteSVG`، `DocumentFolderSVG`، `DepthCarousel`، `SkeletonSlotCards`، `ObjectionGuardSVG`، `CompleteCTACard`، `CommentToDMCTA`، و**مكوّنات V2.5 الجديدة:** `BlurSnapTransition`، `KineticScrollWheel`، `LivePhraseReveal`، و`IrisPortalReveal`.
- **التحرر من ملل البطاقات (`Anti-Card-Fatigue`) و`Zero Static Beats` (`video_03+`):**
  - يُمنع اعتماد البطاقات المتشابهة في أكثر من مشهد متتالٍ؛ يجب التنويع بين `Polarity Flips` (`#FAF8F4` ↔ `#101B33` ↔ `#0B1221`)، `KineticScrollWheel`، `Wireframe Focus`، و`IrisPortalReveal`، مع انتقالات `BlurSnapTransition`.
  - يُلزم ربط الشروح القصيرة والعبارات المفتاحية بتوقيتات `timestamps.json` عبر `LivePhraseReveal` (بحيث لا يمر أكثر من `1.2s` من الكلام دون حركة بصرية) مع حركة كاميرا دقيقة مستمرة (`1.00 -> 1.03`).
- **اختيار الختام والـ `Zero Dead-Canvas`:**
  - يُحدد نوع الختام حسب هدف الريل: **`CompleteCTACard`** للتحويل المباشر إلى واتساب مقابل **`CommentToDMCTA`** لريلز التعليق والتفاعل.
- **قاعدة منع الفراغ الانتظاري (`Zero Dead-Canvas Rule`):**
  - ممنوع بقاء أكثر من `35%` من الشاشة فارغاً بانتظار دخول العناصر؛ العنصر المركزي يبدأ ظاهراً وممتلئاً منذ الفريم الأول للمشهد (`frame 0`).
- **قاعدة النص البصري مقابل نص الـ TTS (`visualText` vs `ttsText`):**
  - التشكيل الكامل مخصص حصراً لملف النطق (`ttsText`).
  - **ممنوع وضع أي حركات تشكيل على النصوص الظاهرة على الشاشة (`visualText`)**، مع تدقيق الهمزات (مثل `احجز` بهمزة وصل)، ومنع تسرّب أي ملاحظات إخراجية إلى الشارات البصرية.
- **فصل مسارات الأصول (`asset()` مقابل `staticFile()`):**
  - `asset()` في [src/assets.ts](file:///d:/AlHilal-Reels-Studio/src/assets.ts) لملفات الصوت في `assets/generated/<video_id>/audio/`.
  - الميديا المرئية ومخرجات `HyperFrames` (`npm run hf:export`) تُحفظ حصراً في `public/reels/<video_id>/` أو `public/brand-media/` وتُقرأ بـ `staticFile()` وبنفس الخطوط (`Alexandria`, `IBM Plex Sans Arabic`) وألوان V2 (`#FAF8F4`, `#101B33`, `#0B1221`, `#14213D`, `#8F6514`, `#EDC065`).

---

## 3. الانضباط الصوتي الصارم (`Strict Audio Hygiene`) وتدفق الصوتيات
1. **التعليق الصوتي والتوقيت:**
   - `npm run vo -- assets/generated/<video_id>/script.json --video-id <video_id>` (`-16 LUFS`).
   - `npm run timestamps -- --audio assets/generated/<video_id>/audio/full_voiceover.mp3 --out assets/generated/<video_id>/audio/timestamps.json` (`faster-whisper 1.2.1`).
2. **مصفوفة الصوت ذات الـ 4 طبقات (`4-Tier Audio Design` — `Studio V2.5`):**
   - **حظر نهائي** لصوت `whoosh.mp3` القديم المزعج ومؤثرات الفقاعات المكررة (`ov_soft_pop_1.mp3`)، وممنوع تشغيل أي مؤثر فوق نطق الأرقام والأسعار.
   - موسيقى خلفية آلية نقية (`Pure Instrumental`) متصلة طوال الفيديو عبر `SmartMusicBed.tsx` تحت `Auto-Ducking` (بدون `Silence Cuts` طويلة مفاجئة) + تلاشي ناعم `Fade Out` لمدة `0.8s` في الختام.
   - **الطبقات الأربع (`public/sfx/`):**
     1. **`Micro-Ticks`** (`wheel_tick.mp3` / `click.mp3` / `type.mp3` بمدة `30–60ms` @ **`-18..-16 dB`**): لكتابة العناوين الفرعية، درجات `KineticScrollWheel`، ونقرة القلب/الزر (`±1 frame` بلا صدى).
     2. **`Filtered Soft Air-Swoosh`** (`soft_air_transition.mp3` بمدة `180–240ms` @ **`-16..-14 dB`**): حصراً على `BlurSnapTransition` بـ `Pre-roll` يسبق القطع بـ `2–3` فريمات.
     3. **`Sub-Bass Thump`** (`sub_thump.mp3` بتردد `50–110Hz` @ **`-13..-11 dB`**): على الفريم `0` للانقلابات اللونية الكبرى و`IrisPortalReveal`.
     4. **`Short Riser`** (`short_riser.mp3` بمدة `400–550ms` @ **`-16 dB`**): مرة واحدة فقط كحد أقصى قبل الكشف الأهم وينقطع فجأة لحظة ضربة الـ `Sub-Bass`.
   - ممنوع تشغيل `Real SFX mix.py --duck` على فيديو مرندَر من `Remotion`.

---

## 4. دورة العمل وبوابات التوقف الإلزامية
1. **بوابة 1 (اعتماد السكربت):** صياغة السكربت في `assets/generated/<video_id>/script.json` مع الفصل الصارم بين `ttsText` (مشكّل) و`visualText` (بلا تشكيل)، بعد فحص `hooks_matrix.md` و`reels_registry.json`، والتوقف لموافقة المدير.
2. **توليد الصوت والمزامنة وتصدير `HyperFrames`:** توليد التعليق والتوقيتات، وتصدير مشاهد `HyperFrames` (إن وُجدت) عبر `npm run hf:export -- -VideoId <video_id> -SceneName <scene>`.
3. **بوابة 2 (خطة المخرج):** تحديد المسار المختار (`advisory_ui` أو `fast_kinetic`)، 1–2 أداة مختارة، توزيع `Remotion`/`HyperFrames`، الأسطح (`light`/`dark`/`alert`)، ومكوّنات V2 + الأصول الحقيقية قبل كتابة كود المشاهد.
4. **بوابة 3 (ريندر المعاينة السريع `540×960`):** فحص `npm run typecheck` و`remotion still`، ثم تشغيل `npm run reel:preview -- -Composition <VideoXX> -VideoId <video_id>` لإخراج `assets/generated/<video_id>/preview.mp4` (وحظر الريندر النهائي الكامل `1080×1920` حتى الاعتماد الصريح).

---
name: alhilal-voiceover
description: Dual Brand Voice Identity, generation recipes, mastering chains, and persona selection rules for Al-Hilal Educational Services reels.
---

# Al-Hilal Educational Services — Voiceover Skill & Dual Voice Identity

This skill governs all voiceover generation, performance steering, audio engineering, and persona selection for Al-Hilal reels.

---

## 1. Approved Dual Brand Voices (الهوية الصوتية المزدوجة)

All future reels must strictly and exclusively use the following dual brand voice library:

| Persona | Voice ID / Name | Approved Model | Master Reference Asset | Primary Usage & Character |
| :--- | :--- | :--- | :--- | :--- |
| **Female Educational Advisor** | `Aoede` | `gemini-2.5-pro-preview-tts` *(fallback: `gemini-2.5-flash-preview-tts`)* | `assets/brand/voices/approved_female_advisor.mp3` | **مستشارة تعليمية دافئة، واثقة، وهادئة:** مخصصة للشروحات الأكاديمية، خطوات التسجيل، إرشادات الأهالي، وتوجيه الطلاب. |
| **Male Content Creator / Influencer** | `ar-001-commercial-3` | `gemini-2.5-pro-preview-tts` *(fallback: `gemini-2.5-flash-preview-tts`)* | `assets/brand/voices/approved_male_influencer.mp3` | **صانع محتوى ومستشار شاب وحيوي:** مخصص للخطافات الصادمة، الإعلانات السريعة، العروض والمنح العاجلة، والدعوات المباشرة للفعل. |

---

## 2. Automatic Persona Selection Rule (قاعدة الاختيار التلقائي لكل ريلز)

Before generating voiceover for any new reel, the agent MUST evaluate the reel's concept, tone, and script, then automatically select:

1. **الصوت الرجالي (`Male Influencer` - `ar-001-commercial-3`):**
   - عندما تكون فكرة الريلز إعلانية ترويجية سريعة (Fast Promotional).
   - عندما يبدأ الفيديو بخطاف صادم أو استغراب عاجل (Shock / Urgency Hook).
   - عند الإعلان عن منح عاجلة، فرص استثنائية، أو مقاعد محدودة.
   - عند التحفيز المباشر لاتخاذ إجراء فوري (Direct CTA: تواصل الآن، لا تضيع وقتك).

2. **الصوت الأنثوي (`Female Advisor` - `Aoede`):**
   - عندما تكون فكرة الريلز تعليمية توجيهية (Educational / Explainer).
   - عند شرح إجراءات الأوراق، معادلة الشهادات، أو خطوات التقديم على الفيزا والسكن.
   - عند تقديم نصائح أكاديمية ومقارنات تفصيلية بين التخصصات والجامعات.
   - عند مخاطبة الأهالي والطلاب بمحتوى يتطلب طمأنينة، مصداقية، وهدوءاً صوتياً.

---

## 3. دستور المشاعر والنبرة والوقفات (Emotion, Tone & Pauses Directives)

Every voiceover generation must strictly adhere to these delivery, punctuation, and phonetic rules:
- **المشاعر وأسلوب الإلقاء أولاً (Per-Scene Emotion & Delivery Arc):** يجب تحديد حقل `"delivery"` لكل مشهد داخل `script.json` وتمريره لمحرك TTS:
  - **الهوك:** نبرة تقريرية جازمة، واثقة، وحاسمة تكسر الحيرة — هبوط صوتي واثق في نهاية الجملة (**ممنوع نبرة السؤال أو التردد**).
  - **الشرح والأرقام:** نبرة واضحة، متأنية، ومطمئنة تشرح الحقائق بثقة.
  - **نقطة القوة (الفيزا/الضمان):** نبرة دافئة ومؤكدة تخاطب قلق الأهالي وتمنحهم الأمان.
  - **الـ CTA:** نبرة دعوة مباشرة وحسم ودّي مشجّع دون صراخ دعائي.
- **التحكم بالنبرة وعلامات الترقيم (`Statement vs. Question`):** يُحظر وضع علامة `!` في نهاية الجمل العامية التي تبدأ بأفعال توكيدية مثل *(بدك / لازم / رح / فيك)*؛ لأن محرك TTS يقلبها تلقائياً إلى سؤال صاعد. تُستخدم النقطة الحاسمة `.` مع تعليمات إلقاء صريحة.
- **الوقفات الدرامية المحسوبة (`0.3s–0.45s`) وحظر `auto-editor`:** وضع وقفة تنفّس مقصودة في النص قبل الأرقام المفصلية وقبل كشف الحل أو ضمان الفيزا، مع **حظر تشغيل `auto-editor` نهائياً على مسار التعليق الصوتي**؛ لأنه يقص نهايات الحروف العربية ويسبب التقطيع. الاعتماد حصراً على الوقفات الطبيعية في النص والماسترينغ القياسي `-16 LUFS`.
- **إلزامية التوليد المتصل الواحد (`Single Continuous Synthesis`):** يُمنع تقسيم السكربت إلى مكالمات TTS منفصلة لكل مشهد؛ يُولَّد التعليق كاملاً في استدعاء واحد متصل للحفاظ على وحدة الخامة الصوتية ومنع تغيّر النبرة بين المشاهد.
- **توجيه النماذج ونظافة الترددات (`Aoede` vs `Male`):** يُوجَّه الصوت الأنثوي `Aoede` إلى `gemini-2.5-flash-preview-tts` (عند تجاوز حد `2.5-pro`) مع `highpass=95Hz` وتخفيف `220Hz` لمنع الجهورية الزائدة، بينما يُوجَّه `ar-001-commercial-3` إلى `gemini-3.8-flash-tts`، وتُستبدل أي كلمة يلتبس نطقها الآلي (مثل `فيزا الدراسة` بدل `التأشيرة` عند اللزوم).
- **اللهجة والتشكيل الإجباري:** لهجة سورية شامية بيضاء بدون تنوين فصيح، مع نطق القاف بوضوح تام (`قُبرص`، `القُبول`، `مَقعدك`)، والتشكيل الإجباري للكلمات الحساسة مثل: **`الصَّيْدَلَة`**، **`المُعْتَمَدَة`**، **`التَّأْشِيرَة`**، **`بِكازاخِستان`**.

---

## 4. Mandatory Studio Mastering Chain (`FFmpeg`)

Every generated voice track must strictly pass through this mastering chain:
```bash
ffmpeg -y -loglevel error -i input.wav -af \
  "silenceremove=start_periods=1:start_threshold=-45dB,areverse,\
   silenceremove=start_periods=1:start_threshold=-45dB,areverse,\
   equalizer=f=150:width_type=h:width=100:g=2,\
   equalizer=f=6500:width_type=h:width=1500:g=-2.5,\
   loudnorm=I=-16:TP=-1.5" \
  -ar 44100 -b:a 128k output.mp3
```

- **Warmth Boost:** `+2.0 dB @ 150 Hz` (عرض حزمة 100 Hz) لإعطاء دفء وعمق إذاعي مريح.
- **De-essing / Sibilance Taming:** `-2.5 dB @ 6500 Hz` (عرض حزمة 1500 Hz) لتنعيم حدة حرفي السين والصاد.
- **Smart Silence Trim:** إزالة الصمت الزائد في البداية والنهاية دون تغيير السرعة الطبيعية (Speed: 1.0x).
- **Loudness Normalization:** توحيد الشدة الصوتية على المعيار القياسي لمنصات التواصل الاجتماعي (`-16 LUFS` و `True Peak -1.5 dB`).
- **Format:** `44.1 kHz`, `128 kbps stereo AAC/MP3`.

---

## 5. Storage Architecture & Cleanliness
- **Reference Assets:** Preserved permanently in `assets/brand/voices/`.
- **Per-Video Audio:** Generated strictly into `assets/generated/<video_id>/audio/`.
- **Auto-Purge Rule:** Any new generation automatically purges previous temporary test files in that video's audio directory to prevent clutter.

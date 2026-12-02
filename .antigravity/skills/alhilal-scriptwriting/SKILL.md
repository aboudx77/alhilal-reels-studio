---
name: alhilal-scriptwriting
description: Rules and workflow for drafting Al-Hilal Educational Services reels scripts using the 30 Approved Hooks Matrix, Syrian white dialect, and automatic voice persona binding.
---

# Al-Hilal Educational Services — Scriptwriting & Hooks Skill

This skill governs all scriptwriting, hook selection, linguistic polishing, and automatic voice persona binding for Al-Hilal reels.

---

## 1. The 30 Approved Hooks Matrix Binding (`assets/brand/hooks_matrix.md`)

Before writing any new reel script, the agent **MUST** read `assets/brand/hooks_matrix.md` and select an appropriate hook based on the video objective:

1. **Cold Audience & Awareness (جمهور بارد / كسر التمرير):**
   - Select from **Group 1 (Hooks 1–10)** to stop the scroll, address hidden pain points, or highlight common student mistakes.
2. **Social Proof & Success Stories (إثبات مصداقية / منح وقصص نجاح):**
   - Select from **Group 2 (Hooks 11–20)** to build confidence, show proof, and demonstrate ease of admission.
3. **Conversion & CTA (مبيعات / كسر اعتراض التكلفة / دعوة للتسجيل):**
   - Select from **Group 3 (Hooks 21–30)** to push decision-making, compare country budgets, and drive immediate WhatsApp/comment contact.

> [!IMPORTANT]
> **Anti-Repetition Rule:** Do not reuse a hook that was already used in recent reels. Always check previous scripts to ensure diverse angles and fresh hooks.

---

## 2. Automatic Voice Persona Binding (الربط التلقائي بالصوت)

Every hook in the matrix is strictly paired with a specific voice persona. The agent must automatically inherit this persona and pass it directly to `assets/generated/<video_id>/script.json` and `scripts/voiceover.py`:

- **`(رجالي حيوي)` → `Male Influencer` (`ar-001-commercial-3`):**
  - Paired with urgent, warning, shocking, comparative, or high-energy motivational hooks.
  - Generates the male persona with rapid pacing and bold delivery.
- **`(أنثوي Aoede)` → `Female Advisor - Aoede` (`Aoede`):**
  - Paired with empathetic, reassuring, educational, social proof, or step-by-step advisory hooks.
  - Generates the female persona with warmth, authority, and confidence.

---

## 3. Linguistic Standards & Phonetic Guardrails

All scripts must strictly adhere to the following language standards:
1. **White Syrian Dialect (لهجة سورية بيضاء):**
   - Natural, conversational, and understood across all Arab countries without regional obscurity.
   - **Zero Nunation (منع التنوين الفصيح قطعي):** Never write or pronounce nunation (write `فورا` / `مباشرة` دون تنوين ناصب).
2. **Phonetic Clarity, Tashkeel (`ttsText` vs `visualText`) & Tone Control:**
   - **حرف القاف الصريح:** Must be written and preserved clearly (`قُبرص`، `القُبول`، `مَقعدك`) and never converted to hamza.
   - **فصل التشكيل الصارم (`ttsText` مقابل `visualText`):** التشكيل الكامل مخصص لملف النطق فقط (`ttsText` / `vo`) مثل **`الصَّيْدَلَة`**، **`المُعْتَمَدَة`**، **`التَّأْشِيرَة`**، **`بِكازاخِستان`**، **`المُناسبة`**؛ أما **النصوص البصرية الظاهرة على الشاشة (`visualText`) فيُمنع وضع أي حركات تشكيل عليها نهائياً**، مع تدقيق الهمزات (مثل `احجز` بهمزة وصل)، ومنع تسرّب أي ملاحظات إخراجية (مثل *"كسر حاجز المعدل"* أو *"اطمئنان الأهل"*) إلى الشارات البصرية.
   - **Statement vs. Question Rule:** NEVER end declarative Syrian statements starting with *(بدك / لازم / رح / فيك)* with `!` (which triggers upward question intonation in TTS); always end with `.` and write an explicit `"delivery"` cue per scene (`الهوك: تقريرية جازمة بهبوط واثق`, `الأرقام: متأنية مع وقفة 0.35s قبلها`, `الفيزا: دافئة مطمئنة للأهل`, `CTA: حسم ودّي مباشر`).
3. **Anti-AI Clichés:**
   - Strictly avoid generic AI phrases (*"ليست مجرد جامعة..."*، *"وداعاً للقلق..."*، *"هل تساءلت يوماً..."*).
   - Enter directly into real student issues: grades, tuition costs, language requirements, housing, and visas.

---

## 3.5. هندسة اللهجة المنطوقة والمشاعر (`Spoken Rhythm & Emotion Rules` — `Gemini TTS`)
تُطبّق هذه القواعد الثمانية على حقل النطق (`ttsText` / `vo`) مع إبقاء النصوص البصرية (`visualText`) نظيفة وبلا تشكيل:
1. **اكتب كما تتكلم لا كما تكتب:** لهجة سورية بيضاء طبيعية 100% خالية من الروابط الفصحى الجامدة ونبرة نشرات الأخبار.
2. **جملة واحدة = فكرة واحدة:** تقطيع السكربت إلى جمل قصيرة متماسكة لتجنّب النطق المسطح بنفَس واحد.
3. **علامات الترقيم كإيقاع (`Punctuation as Rhythm`):** الفاصلة `،` لوقفة قصيرة، الثلاث نقاط `…` لوقفة تشويق/تأمل أطول، النقطة `.` لهبوط جازم في الجمل التقريرية، وعلامة `؟` لرفع النبرة في السؤال الحقيقي فقط.
4. **تشكيل انتقائي لا عشوائي:** في `ttsText` تُشكّل فقط الكلمات التي قد تُقرأ خطأً أو يتغير معناها بدون تشكيل (مثل `اُكْتُبْ`، `علِّق`، `بِكازاخِستان`)، دون إثقال النص كله بالتشكيل.
5. **نطق الإنجليزية والأرقام في `ttsText` فقط:** كتابة الاختصارات والكلمات الإنجليزية بحروف عربية كما تُنطق (مثل `الإيه آي` بدل `AI`)، وكتابة الأرقام بالكلمات المنطوقة (`تلات ميزات` بدل `3 ميزات`) داخل `ttsText`، مع إبقاء الأرقام والرموز القياسية نظيفة في `visualText`.
6. **توجيه المشاعر والطاقة بدون وسوم إنجليزية داخل النص:** يُمنع وضع وسوم ElevenLabs الإنجليزية مثل `[whispers]` أو `[laughs]` داخل `ttsText` حتى لا يقرأها `Gemini TTS` ككلمات؛ ويُوجَّه الأداء والطاقة وتغيير المشاعر بدقة عبر حقل **`"delivery"`** لكل مشهد (`system_instruction` + إيقاع الترقيم).
7. **تدقيق ملاءمة الجمهور المستهدف (`Audience Context Check`):** التحقق قبل اعتماد أي سكربت من توافق المصطلحات مع واقع بلد الجمهور المستهدف (مثلاً: عدم ذكر امتحان «اليوس» عند مخاطبة الطلاب السوريين حول الدراسة في كازاخستان، واستبداله بـ «شهادة البكالوريا مباشرة»).
8. **بروتوكول إصلاح النطق (`Audio Fix Mode`):** إذا جاء الصوت آلياً أو سريعاً أو فصيحاً أو انزلقت اللهجة في أي جملة، يتم تشخيص السبب (طول الجملة، مفردة فصيحة، غياب وقفة `…`، أو كلمة بحاجة لتشكيل) وإعادة صياغة السكربت المنطوق بالكامل بسلاسة بدل الترقيع الجزئي.

---

## 4. Reel Script Structure (Flexible 4–6 Scene Blueprint)

Each reel script is composed of **4 to 6 dynamic scenes** (flexible pacing based on the concept, typically `20–40s` total):
- **Scene 1 (Hook):** The hook from `hooks_matrix.md` (3–6 words on screen, 1–2 spoken sentences, ~3.5–4.5s).
- **Scenes 2–5 (Solution, Destinations/Steps, Proof, or Support):** Tailored freely to the reel angle (e.g., direct admission, Turkey/Cyprus/Kazakhstan comparison, visa/housing steps, or scholarship story).
- **Final Scene (CTA):** Single, focused call to action (WhatsApp link or comment for free academic evaluation).

---

## 5. Output Verification
When drafting is complete:
- Save the structured script into `assets/generated/<video_id>/script.json`.
- Explicitly include `"voicePersona": "male" | "female"` in `script.json` matching the hook's assigned persona, and log the used hook number in `assets/generated/reels_registry.json` to prevent repetition.
- Stop at **Gate 1** (Script Approval Gate) to present the script and get user approval before voice synthesis.

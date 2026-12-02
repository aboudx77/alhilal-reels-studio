#!/usr/bin/env python3
"""تعليق صوتي عربي لكل مشهد + مزامنة مدة المشهد مع طول الصوت.

الاستخدام:
  python3 scripts/voiceover.py video.json [--engine auto|elevenlabs|edge|espeak] [--voice NAME] [--rate +5%] [--auto-text]

- بياخد نص التعليق من حقل "vo" بكل مشهد. مع --auto-text: المشاهد اللي ما فيها vo بياخد نصها المعروض.
- بيحفظ الملفات بـ <مجلد العمل>/public/vo/ وبيكتب voSrc و voDur جوّا video.json نفسه.
- المحركات:
  gemini      Google AI Studio (Gemini TTS) — أفضل جودة للعربي. بدو GEMINI_API_KEY كمتغير بيئة.
              الصوت من "voice" بالـ JSON (Charon, Puck, Kore… أو voice_… مخصص)، والأسلوب من "voiceStyle".
  elevenlabs  أفضل جودة. بدو ELEVENLABS_API_KEY (و ELEVENLABS_VOICE_ID اختياري) كمتغيرات بيئة.
  edge        مجاني وجودته ممتازة (pip install edge-tts). أصوات: ar-SY-LaithNeural (سوري ذكر، افتراضي)،
              ar-SY-AmanyNeural (سورية أنثى)، ar-SA-HamedNeural، ar-EG-ShakirNeural، ar-AE-HamdanNeural.
  piper       صوت عصبي عربي أوفلاين (كريم) — بيشتغل بدون خدمات خارجية، بيتنزّل مرة وحدة من GitHub (~65MB).
  espeak      أوفلاين بس صوته آلي — آخر حل.
  auto        gemini إذا GEMINI_API_KEY موجود، وإلا elevenlabs إذا في مفتاح، وإلا edge، وإذا ما في وصول: piper، وإلا espeak.
"""
import argparse, asyncio, json, os, shutil, subprocess, sys, urllib.request

# تحميل متغيرات .env تلقائياً
for env_p in [".env", os.path.join(os.path.dirname(__file__), "..", ".env"), os.path.join(os.path.dirname(__file__), ".env")]:
    if os.path.exists(env_p):
        with open(env_p, "r", encoding="utf-8") as _ef:
            for _l in _ef:
                if "=" in _l and not _l.strip().startswith("#"):
                    _k, _v = _l.strip().split("=", 1)
                    if _k not in os.environ:
                        os.environ[_k] = _v

cwd = os.getcwd()
default_work = cwd if os.path.exists(os.path.join(cwd, "public")) else os.path.expanduser("~/motion-work")
WORK = os.environ.get("WORK_DIR", default_work)


def scene_text(s):
    t = s.get("type")
    if t == "counter":
        return " ".join(str(x) for x in [s.get("prefix", ""), s.get("to", ""), s.get("suffix", ""), s.get("label", "")] if x != "")
    if t == "list":
        return "، ".join([s.get("title", "")] + s.get("items", [])).strip("، ")
    if t == "features":
        return "، ".join([s.get("title", "")] + [i["label"] for i in s.get("items", [])]).strip("، ")
    parts = [s.get("text", ""), s.get("bgWord", ""), s.get("sub", "") if t != "cta" else ""]
    return " ".join(p for p in parts if p)


def dur(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True).stdout.strip()
    return round(float(out), 2)


def clean(src, dst):
    # قص الصمت من الأول والآخر + توحيد الصوت
    af = ("silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
          "silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-af", af, "-ar", "44100", "-b:a", "128k", dst], check=True)


def tts_elevenlabs(text, out, voice):
    key = os.environ["ELEVENLABS_API_KEY"]
    vid = voice if voice and "Neural" not in voice else os.environ.get("ELEVENLABS_VOICE_ID", "pNInz6obpgDQGcFmaJgB")
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{vid}",
        data=json.dumps({"text": text, "model_id": "eleven_multilingual_v2",
                         "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.3}}).encode(),
        headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    with urllib.request.urlopen(req, timeout=90) as r, open(out, "wb") as f:
        f.write(r.read())


def tts_gemini(text, out, voice, style, model):
    import base64
    key = os.environ["GEMINI_API_KEY"]
    part = {"type": "text", "text": text}
    if style: part["annotations"] = [{"type": "speech_metadata", "style": style}]
    body = {"model": model or "gemini-3.8-flash-tts", "input": [{"type": "user_input", "content": [part]}],
            "response_format": {"type": "audio"},
            "generation_config": {"speech_config": [{"voice": voice if voice and "Neural" not in voice else "Charon"}]}}
    req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", data=json.dumps(body).encode(),
                                 headers={"x-goog-api-key": key, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        j = json.loads(r.read())
    hit = []
    def walk(x):
        if isinstance(x, dict):
            if x.get("type") == "audio" and isinstance(x.get("data"), str): hit.append(x["data"])
            if isinstance(x.get("inlineData"), dict): hit.append(x["inlineData"].get("data"))
            for v in x.values(): walk(v)
        elif isinstance(x, list):
            for v in x: walk(v)
    walk(j)
    if not hit: raise RuntimeError("no audio in Gemini response")
    raw = base64.b64decode(hit[-1]); wav = out + ".wav"
    if raw[:4] != b"RIFF":  # PCM خام 24kHz
        import wave
        with wave.open(wav, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(raw)
    else:
        open(wav, "wb").write(raw)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, out], check=True); os.remove(wav)


def tts_edge(text, out, voice, rate):
    import edge_tts  # noqa
    async def go():
        await edge_tts.Communicate(text, voice or "ar-SY-LaithNeural", rate=rate).save(out)
    asyncio.run(go())


PIPER_URL = "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-ar_JO-kareem-medium.tar.bz2"
PIPER_DIR = os.path.expanduser("~/.cache/amg-voices/vits-piper-ar_JO-kareem-medium")


def tts_piper(text, out, voice, rate):
    import wave
    try:
        from piper import PiperVoice, SynthesisConfig
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "piper-tts", "--break-system-packages"], check=True)
        from piper import PiperVoice, SynthesisConfig
    model = os.path.join(PIPER_DIR, "ar_JO-kareem-medium.onnx")
    if not os.path.exists(model):
        os.makedirs(os.path.dirname(PIPER_DIR), exist_ok=True)
        tmp = PIPER_DIR + ".tar.bz2"
        print("  downloading piper voice (~65MB)…")
        urllib.request.urlretrieve(PIPER_URL, tmp)
        subprocess.run(["tar", "xjf", tmp, "-C", os.path.dirname(PIPER_DIR)], check=True); os.remove(tmp)
    global _PIPER
    if "_PIPER" not in globals():
        _PIPER = PiperVoice.load(model)
    pct = int(rate.strip("%+-") or 0) * (-1 if rate.startswith("-") else 1)
    cfg = SynthesisConfig(length_scale=max(0.5, 0.88 / (1 + pct / 100)), noise_scale=0.6, noise_w_scale=0.75)
    wav = out + ".wav"
    with wave.open(wav, "wb") as w:
        _PIPER.synthesize_wav(text, w, syn_config=cfg)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, out], check=True)
    os.remove(wav)


def tts_espeak(text, out, voice, rate):
    wav = out + ".wav"
    subprocess.run(["espeak-ng", "-v", "ar", "-s", "145", "-w", wav, text], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, out], check=True)
    os.remove(wav)


def pick_engine(engine):
    if engine != "auto":
        return engine
    if os.environ.get("GEMINI_API_KEY"):
        return "gemini"
    if os.environ.get("ELEVENLABS_API_KEY"):
        return "elevenlabs"
    try:
        import edge_tts  # noqa
        return "edge"
    except ImportError:
        r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "edge-tts", "--break-system-packages"])
        if r.returncode == 0:
            return "edge"
    return "piper"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("json")
    ap.add_argument("--engine", default="auto")
    ap.add_argument("--voice", default=None)
    ap.add_argument("--rate", default="+0%")
    ap.add_argument("--auto-text", action="store_true")
    ap.add_argument("--public", default=os.path.join(WORK, "public"))
    a = ap.parse_args()

    data = json.load(open(a.json, encoding="utf-8"))
    voice = a.voice or data.get("voice")
    engine = pick_engine(a.engine)
    os.makedirs(a.public, exist_ok=True)
    if engine == "edge":  # جرّب الاتصال مرة وحدة بدل ما يفشل بكل مشهد
        try:
            tts_edge("مرحبا", os.path.join(a.public, ".probe.mp3"), voice, "+0%")
        except Exception:
            print("  ! edge-tts unreachable here — using piper (offline neural voice)"); engine = "piper"
    outdir = os.path.join(a.public, "vo"); os.makedirs(outdir, exist_ok=True)
    chain = [engine] + [e for e in ["edge", "piper", "espeak"] if e != engine]
    print(f"engine: {engine}  voice: {voice or 'default'}")

    for i, s in enumerate(data["scenes"]):
        text = s.get("vo") or (scene_text(s) if a.auto_text else "")
        if not text.strip():
            continue
        raw = os.path.join(outdir, f"raw-{i+1:02d}.mp3"); final = os.path.join(outdir, f"scene-{i+1:02d}.mp3")
        for e in chain:
            try:
                if e == "gemini": tts_gemini(text, raw, voice, data.get("voiceStyle", "energetic, warm and confident social-media narration, upbeat pace"), data.get("ttsModel"))
                elif e == "elevenlabs": tts_elevenlabs(text, raw, voice)
                elif e == "edge": tts_edge(text, raw, voice, a.rate)
                elif e == "piper": tts_piper(text, raw, voice, a.rate)
                else:
                    if not shutil.which("espeak-ng"): raise RuntimeError("espeak-ng not installed")
                    tts_espeak(text, raw, voice, a.rate)
                if e != engine: print(f"  ! scene {i+1}: {engine} failed, used {e}")
                if e == "espeak": print("  ! espeak صوته آلي — للتجربة بس. استخدم edge أو elevenlabs للنسخة النهائية")
                break
            except Exception as ex:
                print(f"  ! {e} failed: {str(ex)[:120]}")
        else:
            sys.exit("كل محركات الصوت فشلت. تأكد من الإنترنت أو ارفع تسجيل صوتي.")
        clean(raw, final); os.remove(raw)
        s["vo"] = text
        s["voSrc"] = f"vo/scene-{i+1:02d}.mp3"
        s["voDur"] = dur(final)
        s.pop("duration", None)  # خلّي المدة تتبع الصوت
        print(f"  scene {i+1}: {s['voDur']}s  «{text}»")

    json.dump(data, open(a.json, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("DONE:", a.json)


if __name__ == "__main__":
    main()

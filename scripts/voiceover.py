#!/usr/bin/env python3
"""تعليق صوتي عربي متصل للريلز وفق الهوية الصوتية المزدوجة لشركة الهلال.
يحفظ المخرجات في: assets/generated/<video_id>/audio/full_voiceover.mp3
يستخدم gemini-2.5-pro-preview-tts (والاحتياطي المباشر gemini-2.5-flash-preview-tts)
مع تحويل دقيق لصيغة PCM الخام (24kHz mono) وماسترينغ -16 LUFS بدون auto-editor.

الاستخدام:
  python scripts/voiceover.py assets/generated/<video_id>/script.json --video-id <video_id> [--persona auto|male|female]
"""
import argparse
import base64
import json
import os
import re
import subprocess
import sys
import time
import requests

# تحميل متغيرات .env تلقائياً
for env_p in [
    ".env",
    os.path.join(os.path.dirname(__file__), "..", ".env"),
    os.path.join(os.path.dirname(__file__), ".env"),
]:
    if os.path.exists(env_p):
        with open(env_p, "r", encoding="utf-8") as _ef:
            for _l in _ef:
                if "=" in _l and not _l.strip().startswith("#"):
                    _k, _v = _l.strip().split("=", 1)
                    if _k not in os.environ:
                        os.environ[_k] = _v.strip("'\"")

cwd = os.getcwd()

VOICE_CONFIGS = {
    "female": {
        "id": "female_advisor",
        "voice_name": "Aoede",
        "name_ar": "المستشارة التعليمية (Aoede)",
        "profile": (
            "Young Syrian female educational advisor (Aoede). Warm, poised, trustworthy, "
            "and crystal-clear White Syrian Arabic dialect without MSA nunation (تنوين)."
        ),
        "hook_style": "Declarative, confident downward inflection on periods; no question tone.",
        "body_style": "Clear, reassuring, warm advisory delivery with natural brief pauses before numbers.",
        "notes": (
            "Speak strictly in female voice Aoede in natural White Syrian Arabic (لهجة سورية شامية بيضاء) "
            "without Classical Arabic nunation. Use firm downward cadence at the end of Scene 1 (no question tone). "
            "Keep exact pronunciation of masculine-addressed words (تفوت، تختار) and diacritized words "
            "(الصَّيْدَلَة، المُعْتَمَدَة، التَّأْشِيرَة، بِكازاخِستان، القُبول، مَقعدك)."
        ),
    },
    "male": {
        "id": "male_influencer",
        "voice_name": "ar-001-commercial-3",
        "name_ar": "صانع المحتوى والمستشار (Male Influencer)",
        "profile": (
            "Energetic young Syrian male educational advisor and content creator. "
            "Crisp White Syrian Arabic dialect without MSA nunation (تنوين)."
        ),
        "hook_style": "Bold, decisive downward cadence on declarative periods; no hesitation.",
        "body_style": "Confident, engaging, well-paced delivery with brief pauses before key numbers.",
        "notes": (
            "Speak in natural White Syrian Arabic (لهجة سورية شامية بيضاء) without Classical Arabic nunation. "
            "Articulate Qaf clearly (قُبرص، القُبول، مَقعدك) and follow per-scene delivery cues."
        ),
    },
}

def models_for_voice(voice_name):
    if voice_name.startswith("ar-"):
        return ["gemini-2.5-pro-preview-tts", "gemini-3.8-flash-tts"]
    return ["gemini-2.5-pro-preview-tts", "gemini-2.5-flash-preview-tts", "gemini-3.8-flash-tts"]


def purge_audio_dir(audio_dir):
    """تنظيف ملفات الاختبار المؤقتة قبل التوليد مع حماية المخرجات المعتمدة."""
    if os.path.exists(audio_dir):
        for item in os.listdir(audio_dir):
            p = os.path.join(audio_dir, item)
            if item.startswith("test_") or item.startswith("raw_"):
                try:
                    if os.path.isfile(p) or os.path.islink(p):
                        os.unlink(p)
                except Exception as e:
                    print(f"  ! Warning deleting {p}: {e}")
    else:
        os.makedirs(audio_dir, exist_ok=True)


def auto_detect_persona(full_text):
    """اختيار احتياطي للصوت عند غياب التحديد الصريح في CLI أو script.json."""
    text_lower = full_text.lower()
    promo_triggers = ["مفاضلتك", "لا تضيع", "فرصة", "سجل فورا", "احجز", "عرض", "خصم", "سارع", "مباشر", "بتحلم"]
    educational_triggers = ["خطوات", "أوراق", "معادلة", "نصائح", "للأهالي", "مقارنة", "شروط", "كيفية", "شرح", "تسجيل", "فيزا", "سكن"]

    promo_score = sum(1 for w in promo_triggers if w in text_lower)
    edu_score = sum(1 for w in educational_triggers if w in text_lower)

    if promo_score > edu_score:
        return "male", "فكرة إعلانية ترويجية سريعة (Male Influencer)"
    return "female", "نبرة استشارية واضحة ومطمئنة للأهل والطلاب (Female Advisor - Aoede)"


def dur(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True, text=True,
    ).stdout.strip()
    return round(float(out), 2)


def decode_raw_audio_to_wav(raw_bytes, mime_type, out_wav):
    """تحويل خرج Gemini TTS (خصوصاً PCM L16 24kHz mono) إلى WAV قياسي بدون تشويش."""
    mime_lower = (mime_type or "").lower()
    if "pcm" in mime_lower or "l16" in mime_lower:
        rate_match = re.search(r"rate=(\d+)", mime_lower)
        sample_rate = rate_match.group(1) if rate_match else "24000"
        pcm_path = out_wav + ".pcm"
        with open(pcm_path, "wb") as f:
            f.write(raw_bytes)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", sample_rate, "-ac", "1", "-i", pcm_path, out_wav],
            check=True,
        )
        os.remove(pcm_path)
    else:
        tmp_in = out_wav + ".bin"
        with open(tmp_in, "wb") as f:
            f.write(raw_bytes)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp_in, out_wav], check=True)
        os.remove(tmp_in)


def apply_mastering_chain(src_wav, dst_mp3, persona_key="female"):
    """سلسلة الماسترينغ القياسية (-16 LUFS، بدون تضخيم جهوري للصوت الأنثوي)."""
    warmth_eq = (
        "equalizer=f=150:width_type=h:width=100:g=1.5,"
        if persona_key == "male"
        else "highpass=f=95,equalizer=f=220:width_type=h:width=120:g=-1.0,"
    )
    pre_af = (
        "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
        "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
        + warmth_eq
        + "equalizer=f=6500:width_type=h:width=1500:g=-2.5"
    )
    eq_wav = src_wav + ".eq.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src_wav, "-af", pre_af, eq_wav], check=True)

    # قياس تمرير أول لـ loudnorm (Two-Pass True Peak & -16 LUFS) لضمان نقاء الإشارة ومنع التشويش
    probe_proc = subprocess.run(
        ["ffmpeg", "-y", "-i", eq_wav, "-af", "loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    stderr = probe_proc.stderr
    json_match = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", stderr, re.S)
    if json_match:
        stats = json.loads(json_match.group(0))
        ln_filter = (
            f"loudnorm=I=-16:TP=-1.5:LRA=7:linear=true:"
            f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}"
        )
    else:
        ln_filter = "loudnorm=I=-16:TP=-1.5:LRA=7"

    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", eq_wav, "-af", ln_filter, "-ar", "44100", "-b:a", "192k", dst_mp3],
        check=True,
    )
    if os.path.exists(eq_wav):
        os.remove(eq_wav)


def build_tts_prompt(scenes, cfg):
    vo_scenes = [s for s in scenes if s.get("vo", "").strip()]
    transcript = "\n".join(s["vo"].strip() for s in vo_scenes)
    scene_notes = "\n".join(
        f"- Scene {i+1}: {s.get('delivery', cfg['hook_style'] if i == 0 else cfg['body_style'])}"
        for i, s in enumerate(vo_scenes)
    )
    return (
        f"# AUDIO PROFILE: {cfg['voice_name']}\n"
        f"{cfg['profile']}\n\n"
        f"### DIRECTOR'S NOTES\n"
        f"{cfg['notes']}\n"
        f"Per-scene pacing & emotion:\n{scene_notes}\n\n"
        f"#### TRANSCRIPT\n"
        f"{transcript}\n"
    )


def synthesize_single_prompt(prompt_text, voice_name, out_wav):
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is missing in .env")

    payload = {
        "contents": [{"parts": [{"text": prompt_text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": voice_name}
                }
            },
        },
    }

    candidate_models = models_for_voice(voice_name)
    for model_name in candidate_models:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
        for attempt in range(3):
            try:
                r = requests.post(url, json=payload, timeout=90)
                if r.status_code == 200:
                    parts = r.json().get("candidates", [{}])[0].get("content", {}).get("parts", [])
                    for p in parts:
                        inline = p.get("inlineData")
                        if inline and inline.get("data"):
                            raw_bytes = base64.b64decode(inline["data"])
                            mime_type = inline.get("mimeType", "audio/L16;codec=pcm;rate=24000")
                            print(f"  Received {len(raw_bytes)} bytes ({mime_type}) from {model_name} [voice={voice_name}]")
                            decode_raw_audio_to_wav(raw_bytes, mime_type, out_wav)
                            return model_name
                    print(f"  ! {model_name} returned 200 without audio data (attempt {attempt+1})")
                elif r.status_code in (400, 429):
                    msg = r.text[:160].replace("\n", " ")
                    print(f"  ! {model_name} HTTP {r.status_code}: {msg}")
                    break
                else:
                    print(f"  ! {model_name} HTTP {r.status_code} (attempt {attempt+1}): {r.text[:180]}")
                    time.sleep(3)
            except Exception as exc:
                print(f"  ! {model_name} exception (attempt {attempt+1}): {exc}")
                time.sleep(3)

    raise RuntimeError(f"Failed to generate voiceover with voice={voice_name} across models {candidate_models}")


def generate_gemini_voiceover(scenes, persona_key, raw_wav_path, expressive_scenes=False):
    cfg = VOICE_CONFIGS[persona_key]
    voice_name = cfg["voice_name"]

    if not expressive_scenes:
        prompt_text = build_tts_prompt(scenes, cfg)
        return synthesize_single_prompt(prompt_text, voice_name, raw_wav_path)

    vo_scenes = [s for s in scenes if s.get("vo", "").strip()]
    temp_clips = []
    out_dir = os.path.dirname(raw_wav_path)
    last_model = None
    for idx, s in enumerate(vo_scenes):
        cue = s.get("deliveryEn") or s.get("delivery") or (cfg["hook_style"] if idx == 0 else cfg["body_style"])
        prompt = (
            f"Say the following White Syrian Arabic line naturally and expressively. "
            f"Performance direction: {cue} "
            f"Speak ONLY the Arabic text below, with natural pauses at '...':\n\n"
            f"{s['vo'].strip()}"
        )
        clip_raw = os.path.join(out_dir, f"raw_scene_{idx+1}.wav")
        clip_trimmed = os.path.join(out_dir, f"raw_scene_{idx+1}_trim.wav")
        last_model = synthesize_single_prompt(prompt, voice_name, clip_raw)
        pause_after = float(s.get("pauseAfterSec", 0.36 if idx < len(vo_scenes) - 1 else 0.0))
        pad_filter = f",apad=pad_dur={pause_after:.2f}" if pause_after > 0 else ""
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-i", clip_raw,
                "-af", f"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse{pad_filter}",
                "-ar", "24000", "-ac", "1", clip_trimmed,
            ],
            check=True,
        )
        temp_clips.append(clip_trimmed)
        if os.path.exists(clip_raw):
            os.remove(clip_raw)

    concat_list = os.path.join(out_dir, "raw_concat.txt")
    with open(concat_list, "w", encoding="utf-8") as cf:
        for p in temp_clips:
            cf.write(f"file '{p.replace(chr(92), '/')}'\n")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", concat_list, "-c", "copy", raw_wav_path],
        check=True,
    )
    for p in temp_clips:
        if os.path.exists(p):
            os.remove(p)
    if os.path.exists(concat_list):
        os.remove(concat_list)
    return last_model


def main():
    ap = argparse.ArgumentParser(description="Al-Hilal Dual Voiceover Generator (Pro/Flash Preview TTS only)")
    ap.add_argument("json", nargs="?", help="Path to script json (default: assets/generated/<video-id>/script.json)")
    ap.add_argument("--video-id", default="video_01", help="Video output folder name (e.g. video_01)")
    ap.add_argument("--persona", default="auto", choices=["auto", "male", "female"], help="Voice persona")
    a = ap.parse_args()

    json_path = a.json or os.path.join("assets", "generated", a.video_id, "script.json")
    if not os.path.isfile(json_path):
        sys.exit(f"Error: Script JSON not found: {json_path}")

    with open(json_path, encoding="utf-8") as jf:
        data = json.load(jf)
    scenes = data.get("scenes", [])
    if not scenes:
        sys.exit("Error: No scenes found in script json.")

    full_text = " ".join(s.get("vo", "").strip() for s in scenes if s.get("vo"))

    # إجبار الصوت الأنثوي Aoede عند تمرير --persona female أو وجود "voicePersona": "female" في script.json
    json_persona = str(data.get("voicePersona", "")).strip().lower()
    if a.persona in ("male", "female"):
        chosen_persona = a.persona
        print(f"Forced Persona (CLI): {chosen_persona.upper()} -> {VOICE_CONFIGS[chosen_persona]['voice_name']}")
    elif json_persona in ("male", "female"):
        chosen_persona = json_persona
        print(f"Forced Persona (script.json voicePersona): {chosen_persona.upper()} -> {VOICE_CONFIGS[chosen_persona]['voice_name']}")
    else:
        chosen_persona, reason = auto_detect_persona(full_text)
        print(f"Automatic Persona Selection: {chosen_persona.upper()} -> {VOICE_CONFIGS[chosen_persona]['voice_name']}")
        print(f"Reason: {reason}")

    outdir = os.path.join(cwd, "assets", "generated", a.video_id, "audio")
    purge_audio_dir(outdir)

    raw_wav = os.path.join(outdir, "raw_voiceover.wav")
    final_mp3 = os.path.join(outdir, "full_voiceover.mp3")

    print(f"Generating master voiceover for [{a.video_id}] using [{VOICE_CONFIGS[chosen_persona]['voice_name']}]...")
    expressive_scenes = bool(data.get("expressiveScenes", False))
    engine_used = generate_gemini_voiceover(scenes, chosen_persona, raw_wav, expressive_scenes=expressive_scenes)
    print(f"Audio synthesized via: {engine_used}")

    print("Applying Al-Hilal Two-Pass Mastering Chain (Trim Edges + EQ + -16 LUFS, NO auto-editor)...")
    apply_mastering_chain(raw_wav, final_mp3, chosen_persona)

    if os.path.exists(raw_wav):
        os.remove(raw_wav)

    total_dur = dur(final_mp3)
    print(f"✓ Master Voiceover Ready: {final_mp3} ({total_dur}s)")

    fps = data.get("fps", 30)
    total_words = sum(len(s.get("vo", "").split()) for s in scenes if s.get("vo"))
    if total_words > 0:
        cur_sec = 0.0
        for s in scenes:
            w_count = len(s.get("vo", "").split())
            ratio = w_count / total_words
            s_dur = max(2.5, round(ratio * total_dur, 2))
            s["duration"] = round(s_dur * fps)
            s["voDur"] = s_dur
            s["voStartSec"] = round(cur_sec, 2)
            cur_sec += s_dur

    data["voiceover"] = f"assets/generated/{a.video_id}/audio/full_voiceover.mp3"
    data["voVolume"] = 1.0
    data["voicePersona"] = chosen_persona

    with open(json_path, "w", encoding="utf-8") as jf:
        json.dump(data, jf, ensure_ascii=False, indent=2)
    print(f"SUCCESS: Synchronized scenes in {json_path}")


if __name__ == "__main__":
    main()

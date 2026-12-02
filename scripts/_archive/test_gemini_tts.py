import base64
import json
import os
import subprocess
import requests

api_key = None
with open(".env", "r", encoding="utf-8") as f:
    for line in f:
        if line.startswith("GEMINI_API_KEY="):
            api_key = line.split("=", 1)[1].strip().strip("'\"")

system_instruction = (
    "تحدث بصوت مستشار تعليمي سوري هادئ وواثق. اقرأ النص التالي بلهجة شامية بيضاء طبيعية ومفهومة، "
    "بدون تنوين أو تشكيل فصيح، وبإيقاع متزن ومقنع. اقرأ النص حرفياً دون أي زيادة أو مقدمة."
)

text_to_read = (
    "مفاضلتك ما جابتلك الفرع اللي بتحلم فيه؟ لا تضيع سنة من عمرك! "
    "بشهادة البكالوريا السورية، بتسجل مباشرة بأقوى الجامعات المعتمدة، بدون فحوصات معقدة. "
    "وعندك تلات خيارات: تركيا للقرب والأجواء القريبة من أهلنا، قبرص للمنح والدراسة بالإنجليزي، وكازاخستان للأقساط المريحة. "
    "فريق شركة الهلال بيأمنلك القبول والسكن والفيزا. "
    "اكتبلنا معدلك وتخصصك بالتعليقات لتقييم مجاني!"
)

out_dir = os.path.join("assets", "generated", "video_01", "audio")
os.makedirs(out_dir, exist_ok=True)
raw_audio = os.path.join(out_dir, "raw_gemini.audio")
final_mp3 = os.path.join(out_dir, "test_google.mp3")

audio_bytes = None
selected_model = None

# Attempt 1: Interactions API with gemini-3.8-flash-tts
print("Trying Interactions API (gemini-3.8-flash-tts, voice Charon)...")
int_url = f"https://generativelanguage.googleapis.com/v1beta/interactions?key={api_key}"
int_payload = {
    "model": "gemini-3.8-flash-tts",
    "input": [{
        "type": "user_input",
        "content": [{
            "type": "text",
            "text": text_to_read,
            "annotations": [{
                "type": "speech_metadata",
                "style": system_instruction
            }]
        }]
    }],
    "response_format": {
        "type": "audio",
        "mime_type": "audio/wav",
        "sample_rate": 24000
    },
    "generation_config": {
        "speech_config": [
            {"voice": "Charon"}
        ]
    }
}

try:
    resp = requests.post(int_url, json=int_payload, timeout=60)
    print("Interactions response code:", resp.status_code)
    if resp.status_code == 200:
        data = resp.json()
        audio_b64 = data.get("output_audio", {}).get("data")
        if audio_b64:
            audio_bytes = base64.b64decode(audio_b64)
            selected_model = "gemini-3.8-flash-tts (Interactions)"
            print(f"SUCCESS with Interactions! Audio bytes: {len(audio_bytes)}")
    else:
        print("Interactions error:", resp.text[:300])
except Exception as e:
    print("Interactions exception:", e)

# Attempt 2: generateContent API with candidate models
if not audio_bytes:
    tts_models = [
        "gemini-3.8-flash-tts",
        "gemini-3.1-flash-tts-preview",
        "gemini-2.5-flash-preview-tts",
        "gemini-2.5-pro-preview-tts",
        "gemini-3.8-flash"
    ]
    for model in tts_models:
        print(f"Trying generateContent with {model}...")
        gc_url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        gc_payload = {
            "contents": [
                {
                    "parts": [
                        {"text": f"{system_instruction}\n\nالنص المطلوب قراءته:\n{text_to_read}"}
                    ]
                }
            ],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {
                    "voiceConfig": {
                        "prebuiltVoiceConfig": {
                            "voiceName": "Charon"
                        }
                    }
                }
            }
        }
        try:
            resp = requests.post(gc_url, json=gc_payload, timeout=60)
            if resp.status_code == 200:
                data = resp.json()
                parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
                for part in parts:
                    if "inlineData" in part:
                        audio_b64 = part["inlineData"].get("data")
                        if audio_b64:
                            audio_bytes = base64.b64decode(audio_b64)
                            selected_model = model
                            print(f"SUCCESS with {model}! Audio bytes: {len(audio_bytes)}")
                            break
                if audio_bytes:
                    break
            else:
                print(f"  ! {model} failed ({resp.status_code}): {resp.text[:250]}")
        except Exception as e:
            print(f"  ! Error with {model}: {e}")

if not audio_bytes:
    print("Could not generate audio.")
    exit(1)

with open(raw_audio, "wb") as f:
    f.write(audio_bytes)

print(f"Normalizing with FFmpeg -> {final_mp3}")
af = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw_audio, "-af", af, "-ar", "44100", "-b:a", "128k", final_mp3], check=True)

if os.path.exists(raw_audio):
    os.remove(raw_audio)

dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", final_mp3], capture_output=True, text=True).stdout.strip()
print(f"ALL DONE! File: {final_mp3} ({dur}s) using {selected_model}")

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

out_dir = os.path.join("assets", "generated", "video_01", "audio")
os.makedirs(out_dir, exist_ok=True)

# النص المضبوط بتشكيل سوري دقيق لمنع التنوين وإعطاء اللكنة الحية
script_text = (
    "مفاضلتك ما جابتلك الفرع اللي بتحلم فيه؟ لا تضيع سنة من عمرك! "
    "بشهادة البكالوريا السورية، بتسجل مباشرة بأقوى الجامعات المعتمدة، وبدون أي تعقيدات. "
    "وعندك تلات خيارات مدروسة: تركيا للقرب والأجواء القريبة من أهلنا، قبرص للمنح والدراسة بالإنجليزي، وكازاخستان للأقساط المريحة. "
    "فريق شركة الهلال بيأمنلك القبول والسكن والفيزا. "
    "اكتبلنا معدلك وتخصصك بالتعليقات لتقييم مجاني!"
)

# اتجاه الأداء الفني
style_instruction = (
    "تحدث بصوت مستشار تعليمي سوري شاب وودود (بين 25 و 32 سنة). "
    "النبرة أخوية، دافئة، متفاعلة وحماسية، تماماً كصانع محتوى ريلز محترف يتحدث مع طلاب البكالوريا. "
    "اقرأ النص بلهجة سورية شامية بيضاء دون أي تنوين فصيح، مع وقفات طبيعية ذكية تشد الانتباه."
)

variations = [
    {
        "id": "charon_warm",
        "voice": "Charon",
        "name": "Charon (Enhanced Syrian Mentor)",
        "desc": "صوت Charon المطور مع توجيه حركي أدفأ وتشكيل شامي متقن"
    },
    {
        "id": "arabic_influencer",
        "voice": "ar-001-commercial-3",
        "name": "Arabic Commercial 3 (Native Arabic Voice)",
        "desc": "الصوت العربي الأصيل المخصص للإعلانات والريلز من مكتبة جوجل (شبابي وواثق)"
    },
    {
        "id": "arabic_advisor",
        "voice": "ar-001-advisor-2",
        "name": "Arabic Advisor 2 (Warm Educational Consultant)",
        "desc": "صوت المستشار العربي الدافئ والمتفاعل هاتفياً (أخوي ومقنع)"
    },
    {
        "id": "fenrir_energetic",
        "voice": "Fenrir",
        "name": "Fenrir (Dynamic & Authoritative)",
        "desc": "صوت Fenrir العميق والحركي المناسب للخطافات السريعة"
    }
]

url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key={api_key}"

generated_files = []

for var in variations:
    vid = var["id"]
    voice_name = var["voice"]
    out_file = os.path.join(out_dir, f"test_google_{vid}.mp3")
    raw_file = os.path.join(out_dir, f"raw_{vid}.audio")
    
    print(f"Generating variation: {var['name']} ({voice_name})...")
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": f"{style_instruction}\n\nالنص المطلوب:\n{script_text}"}
                ]
            }
        ],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {
                        "voiceName": voice_name
                    }
                }
            }
        }
    }
    
    try:
        resp = requests.post(url, json=payload, timeout=60)
        if resp.status_code == 200:
            data = resp.json()
            parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
            audio_b64 = None
            for p in parts:
                if "inlineData" in p:
                    audio_b64 = p["inlineData"].get("data")
                    break
            if audio_b64:
                with open(raw_file, "wb") as f:
                    f.write(base64.b64decode(audio_b64))
                
                # المعالجة عبر FFmpeg: قص الصمت + معالجة إذاعية ناعمة + -16 LUFS
                af = (
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                    "equalizer=f=120:width_type=o:w=1.2:g=1.5,"
                    "equalizer=f=3500:width_type=o:w=1.5:g=1.2,"
                    "loudnorm=I=-16:TP=-1.5"
                )
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw_file, "-af", af, "-ar", "44100", "-b:a", "128k", out_file], check=True)
                if os.path.exists(raw_file):
                    os.remove(raw_file)
                
                dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out_file], capture_output=True, text=True).stdout.strip()
                print(f"  -> Generated {out_file} ({dur}s)")
                var["path"] = out_file
                var["dur"] = dur
                generated_files.append(var)
            else:
                print(f"  ! No audio data returned for {voice_name}")
        else:
            print(f"  ! Failed ({resp.status_code}): {resp.text[:200]}")
    except Exception as e:
        print(f"  ! Error: {e}")

print("Summary of generated variations:")
for g in generated_files:
    print(f" - {g['name']}: {g['dur']}s ({g['path']})")

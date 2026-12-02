import base64
import os
import shutil
import subprocess
import time
import requests

out_dir = os.path.join("assets", "generated", "video_01", "audio")
os.makedirs(out_dir, exist_ok=True)

# 1. قراءة مفتاح Gemini API
api_key = None
with open(".env", "r", encoding="utf-8") as f:
    for line in f:
        if line.startswith("GEMINI_API_KEY="):
            api_key = line.split("=", 1)[1].strip().strip("'\"")

if not api_key:
    raise RuntimeError("GEMINI_API_KEY is missing in .env")

# 2. التأكد من بقاء الصوت الرجالي المعتمد
approved_male = os.path.join(out_dir, "approved_male_influencer.mp3")
if not os.path.exists(approved_male):
    print("WARNING: approved_male_influencer.mp3 not found!")
else:
    print(f"Verified approved male voice exists: {approved_male} ({os.path.getsize(approved_male)} bytes)")

# 3. إعداد التوجيه الفني والنص بدقة (مرحلتين: هوك استغرابي/تعاطفي، ثم متن مشرق ومتفائل)
hook_text = "مفاضلتك ما جابتلك الفرع اللي بتحلم فيه؟ لا تضيع سنة من عمرك! <short pause>"
hook_style = (
    "تحدثي بصوت مستشارة تعليمية سورية شابة، دافئة وواثقة، بلهجة سورية شامية بيضاء طبيعية ومفهومة بدون أي تنوين فصيح. "
    "نبرة استغراب وتعاطف وصدمة خفيفة وودودة."
)

body_text = (
    "بشهادة البكالوريا السورية، بتسجّل فوراً بأقوى الجامعات المعتمدة، وبدون أي تعقيدات. "
    "وعندك تلات خيارات مدروسة: تُركيا للقُرب والأجواء القريبة من أهلنا، قُبرص للمنح والدراسة بالإنجليزي، "
    "وكازاخستان للأقساط المريحة. فريق شركة الهلال بيأمّنلك القُبول والسكن والفيزا. "
    "اكتبلنا معدلك وتخصصك بالتعليقات، لتقييم مجاني!"
)
body_style = (
    "نبرة مشرقة، متفائلة، وبابتسامة صوتية واضحة ومقنعة. "
    "التزمي بنطق حرف القاف بوضوح تام في كلمتي (قُبرص) و(القُبول) وعدم قلبه همزة أبداً."
)

voices = [
    ("Leda", "test_female_pro_leda.mp3"),
    ("Aoede", "test_female_pro_aoede.mp3"),
    ("Zephyr", "test_female_pro_zephyr.mp3")
]

url = f"https://generativelanguage.googleapis.com/v1beta/interactions?key={api_key}"

generated_results = []

for idx, (voice_name, filename) in enumerate(voices):
    if idx > 0:
        print("Waiting 12 seconds between requests to avoid rate limits...")
        time.sleep(12)
        
    print(f"\n[{idx+1}/{len(voices)}] Generating voice: {voice_name} -> {filename}...")
    
    payload = {
        "model": "gemini-3.8-flash-lite-tts",
        "input": [{
            "type": "user_input",
            "content": [
                {
                    "type": "text",
                    "text": hook_text,
                    "annotations": [{
                        "type": "speech_metadata",
                        "style": hook_style
                    }]
                },
                {
                    "type": "text",
                    "text": body_text,
                    "annotations": [{
                        "type": "speech_metadata",
                        "style": body_style
                    }]
                }
            ]
        }],
        "response_format": {
            "type": "audio"
        },
        "generation_config": {
            "speech_config": [
                {"voice": voice_name}
            ]
        }
    }
    
    success = False
    for attempt in range(3):
        try:
            resp = requests.post(url, json=payload, timeout=60)
            if resp.status_code == 200:
                data = resp.json()
                steps = data.get("steps", [])
                audio_bytes = None
                for s in steps:
                    for c in s.get("content", []):
                        if c.get("type") == "audio":
                            b64 = c.get("data")
                            if b64:
                                audio_bytes = base64.b64decode(b64)
                                break
                    if audio_bytes:
                        break
                        
                if audio_bytes:
                    raw_wav = os.path.join(out_dir, f"raw_{voice_name}.wav")
                    final_mp3 = os.path.join(out_dir, filename)
                    with open(raw_wav, "wb") as f:
                        f.write(audio_bytes)
                        
                    # معالجة استوديو احترافية عبر FFmpeg:
                    # قص الصمت من البداية والنهاية + Normalize إلى -16 LUFS + 44.1kHz
                    af = (
                        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                        "loudnorm=I=-16:TP=-1.5"
                    )
                    cmd = [
                        "ffmpeg", "-y", "-loglevel", "error",
                        "-i", raw_wav,
                        "-af", af,
                        "-ar", "44100",
                        "-b:a", "128k",
                        final_mp3
                    ]
                    subprocess.run(cmd, check=True)
                    
                    if os.path.exists(raw_wav):
                        os.remove(raw_wav)
                        
                    dur = subprocess.run(
                        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", final_mp3],
                        capture_output=True, text=True
                    ).stdout.strip()
                    
                    size_kb = round(os.path.getsize(final_mp3) / 1024, 1)
                    print(f"  ✓ Successfully created {filename} (Duration: {float(dur):.2f}s, Size: {size_kb} KB)")
                    generated_results.append({
                        "voice": voice_name,
                        "file": filename,
                        "path": final_mp3,
                        "duration": f"{float(dur):.2f}s",
                        "size": f"{size_kb} KB"
                    })
                    success = True
                    break
                else:
                    print(f"  Attempt {attempt+1}: No audio content found in response")
            elif resp.status_code == 429:
                print(f"  Attempt {attempt+1}: Rate limit (429). Retrying in 15 seconds...")
                time.sleep(15)
            else:
                print(f"  Attempt {attempt+1}: HTTP {resp.status_code} - {resp.text[:200]}")
                time.sleep(5)
        except Exception as e:
            print(f"  Attempt {attempt+1} exception: {e}")
            time.sleep(5)
            
    if not success:
        print(f"  ✗ Failed to generate voice {voice_name}")

print("\n=== SUMMARY OF GENERATED FEMALE SAMPLES ===")
for r in generated_results:
    print(f"• Voice: {r['voice']} | File: {r['file']} | Duration: {r['duration']} | Size: {r['size']}")

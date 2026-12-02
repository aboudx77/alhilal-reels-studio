import base64
import json
import os
import subprocess
import sys
import urllib.request

# Load .env
env_paths = [".env", os.path.join(os.path.dirname(__file__), "..", ".env")]
for ep in env_paths:
    if os.path.exists(ep):
        with open(ep, "r", encoding="utf-8") as f:
            for line in f:
                if "=" in line and not line.strip().startswith("#"):
                    k, v = line.strip().split("=", 1)
                    os.environ[k] = v.strip("'\"")

api_key = os.environ.get("ELEVENLABS_API_KEY")
if not api_key:
    sys.exit("Error: ELEVENLABS_API_KEY not found in .env")

voice_id = "JBFqnCBsd6RMkjVDRZzb"  # George

scenes_text = [
    {
        "id": "scene-01",
        "text": "إذا مُفاضَلتك ما جابِتلك الفرع اللي بتِحلَم فيه؟! لا تضيّع سِنة كاملة من عُمرك، مشان كم علامة!"
    },
    {
        "id": "scene-02",
        "text": "شهادة البكالوريا السورية اللي بإيدك، هِيِّي مفتاح قُبولك المُباشر بأقوى الجامعات المُعتمدة، وبدون أي تعقيدات أو فحوصات صعبة!"
    },
    {
        "id": "scene-03",
        "text": "وعندك تلات وجهات مدروسة صح: بِتُركيا، قِرْب جُغرافي وأجواءْ قريبة من أهلنا. وبِقُبْرُص، مِنَح قوية ودِراسِة كاملة بالإنجليزي. وبِكازاخستان، أقساطْ سنوية مريحة بتناسب ميزانيّتَك!"
    },
    {
        "id": "scene-04",
        "text": "وفريق شركة الهلال واقِفْ معك خُطوةْ بِخُطوة، من مُعادلة أوراقك واختيار التخصص الأنسب، لتأمين السكن والفيزا."
    },
    {
        "id": "scene-05",
        "text": "احفظ الفيديو وشاركه مع رِفقاتَك، وِكْتِبِلنا بالتعليقات مُعدّلك والتخصص اللي ببالك، أو ابعتلنا على الواتساب لنعملك تقييم مجاني لِشَهادْتَك، ونختار الأنسب لَإِلَك، ولحِلمَك!"
    }
]

full_text = " ".join([s["text"] for s in scenes_text])
print("Full script text length:", len(full_text))

url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"
payload = {
    "text": full_text,
    "model_id": "eleven_multilingual_v2",
    "voice_settings": {
        "stability": 0.35,
        "similarity_boost": 0.80,
        "style": 0.45,
        "use_speaker_boost": True
    }
}

print(f"Calling ElevenLabs with voice George ({voice_id})...")
req = urllib.request.Request(
    url,
    data=json.dumps(payload).encode("utf-8"),
    headers={"xi-api-key": api_key, "Content-Type": "application/json"}
)

try:
    with urllib.request.urlopen(req, timeout=120) as r:
        resp = json.loads(r.read())
except Exception as e:
    sys.exit(f"ElevenLabs API Error: {e}")

audio_bytes = base64.b64decode(resp["audio_base64"])
alignment = resp.get("alignment", {})

out_dir = os.path.join(os.getcwd(), "public", "voiceover")
os.makedirs(out_dir, exist_ok=True)

raw_path = os.path.join(out_dir, "george_raw.mp3")
with open(raw_path, "wb") as f:
    f.write(audio_bytes)

ts_path = os.path.join(out_dir, "full_voiceover_timestamps.json")
with open(ts_path, "w", encoding="utf-8") as f:
    json.dump(alignment, f, ensure_ascii=False, indent=2)

def get_dur(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True).stdout.strip()
    return round(float(out), 2)

raw_dur = get_dur(raw_path)
print(f"Raw ElevenLabs duration: {raw_dur}s")

# Target is 38-42s.
# We first trim excessive silences between sentences:
# silenceremove reduces long pauses while keeping natural rhythm.
# Then normalize volume to -16 LUFS.
final_path = os.path.join(out_dir, "full_voiceover.mp3")

# Check if duration needs slight speedup or if silence trimming is sufficient
# Let's test a clean silence filter:
filter_chain = (
    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
    "loudnorm=I=-16:TP=-1.5"
)

# Test intermediate normalized
temp_clean = os.path.join(out_dir, "george_clean.mp3")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw_path, "-af", filter_chain, "-ar", "44100", "-b:a", "128k", temp_clean], check=True)
clean_dur = get_dur(temp_clean)
print(f"Cleaned duration: {clean_dur}s")

speed_factor = 1.0
if clean_dur > 42.5:
    # Calculate exact speed factor to bring to ~40.0s
    speed_factor = round(clean_dur / 40.5, 3)
    # Clamp speed_factor to reasonable range (1.05 to 1.15)
    speed_factor = min(1.15, max(1.05, speed_factor))
    print(f"Pacing optimization: applying subtle reel tempo factor {speed_factor}x to reach ~40s target...")
    af_final = f"atempo={speed_factor},loudnorm=I=-16:TP=-1.5"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", temp_clean, "-af", af_final, "-ar", "44100", "-b:a", "128k", final_path], check=True)
else:
    import shutil
    shutil.copy2(temp_clean, final_path)

if os.path.exists(temp_clean):
    os.remove(temp_clean)

final_dur = get_dur(final_path)
print(f"Final master voiceover: {final_path} ({final_dur}s)")

# Now recalculate scene durations based on timestamps & speed_factor
fps = 30
chars = alignment.get("characters", [])
starts = alignment.get("character_start_times_seconds", [])
ends = alignment.get("character_end_times_seconds", [])
full_str = "".join(chars)

# Load src/video.json
vjson_path = os.path.join(os.getcwd(), "src", "video.json")
with open(vjson_path, "r", encoding="utf-8") as f:
    video_data = json.load(f)

cur_pos = 0
for i, s_info in enumerate(scenes_text):
    text_s = s_info["text"]
    words = text_s.split()
    first_w = words[0]
    last_w = words[-1]
    
    pos = full_str.find(first_w, cur_pos)
    if pos == -1:
        pos = cur_pos
    end_pos = full_str.find(last_w, pos)
    if end_pos != -1:
        end_pos += len(last_w) - 1
    else:
        end_pos = min(len(ends) - 1, pos + len(text_s))
        
    t_start = (starts[pos] if pos < len(starts) else 0.0) / speed_factor
    t_end = (ends[end_pos] if end_pos < len(ends) else ends[-1]) / speed_factor
    
    # Add small breathing padding between scenes
    s_dur = max(2.5, t_end - t_start + 0.25)
    frames = max(75, round(s_dur * fps))
    
    if i < len(video_data["scenes"]):
        vs = video_data["scenes"][i]
        vs["vo"] = text_s
        vs["duration"] = frames
        vs["voDur"] = round(s_dur, 2)
        vs["voStartSec"] = round(t_start, 2)
        vs.pop("voSrc", None)
        print(f"  Scene {i+1}: {t_start:.2f}s -> {t_end:.2f}s ({s_dur:.2f}s | {frames} frames)")
    cur_pos = end_pos

video_data["voiceover"] = "voiceover/full_voiceover.mp3"
video_data["voVolume"] = 1.0

with open(vjson_path, "w", encoding="utf-8") as f:
    json.dump(video_data, f, ensure_ascii=False, indent=2)

print("SUCCESS: Updated src/video.json with synchronized timings and new script text!")

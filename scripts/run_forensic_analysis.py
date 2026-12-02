import os
import subprocess
import json
import re

ref_dir = "assets/references"
files = sorted([f for f in os.listdir(ref_dir) if f.endswith(".mp4")])
print(f"Total videos to analyze: {len(files)}")

results = []

for idx, f in enumerate(files, 1):
    fp = os.path.join(ref_dir, f)
    
    # 1. ffprobe basic stream info
    cmd_probe = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration,size,bit_rate:stream=codec_name,codec_type,width,height,r_frame_rate,sample_rate,channels",
        "-of", "json", fp
    ]
    p_res = subprocess.run(cmd_probe, capture_output=True, text=True)
    probe_data = json.loads(p_res.stdout) if p_res.stdout else {}
    
    streams = probe_data.get("streams", [])
    fmt = probe_data.get("format", {})
    
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), {})
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), {})
    
    dur = float(fmt.get("duration", 0.0))
    r_fps = v_stream.get("r_frame_rate", "30/1")
    if "/" in r_fps:
        num, den = r_fps.split("/")
        fps_eval = float(num) / float(den) if float(den) != 0 else 30.0
    else:
        fps_eval = float(r_fps) if r_fps else 30.0
        
    width = int(v_stream.get("width", 0))
    height = int(v_stream.get("height", 0))
    
    # 2. Scene cut detection using ffmpeg select filter
    # gt(scene,0.3) is standard cut detection threshold
    cmd_cuts = [
        "ffmpeg", "-nostats", "-i", fp,
        "-filter:v", "select='gt(scene,0.35)',showinfo",
        "-f", "null", "-"
    ]
    c_res = subprocess.run(cmd_cuts, capture_output=True, text=True)
    
    cut_times = []
    for line in c_res.stderr.splitlines():
        if "showinfo" in line and "pts_time:" in line:
            m = re.search(r"pts_time:([0-9.]+)", line)
            if m:
                cut_times.append(float(m.group(1)))
                
    num_cuts = len(cut_times)
    num_shots = num_cuts + 1
    asl = dur / num_shots if num_shots > 0 else dur
    asl_frames = round(asl * fps_eval)
    
    # 3. Audio volume analysis
    cmd_vol = [
        "ffmpeg", "-nostats", "-i", fp,
        "-af", "volumedetect",
        "-f", "null", "-"
    ]
    vol_res = subprocess.run(cmd_vol, capture_output=True, text=True)
    mean_vol = None
    max_vol = None
    for line in vol_res.stderr.splitlines():
        if "mean_volume:" in line:
            mean_vol = line.split("mean_volume:")[1].strip()
        if "max_volume:" in line:
            max_vol = line.split("max_volume:")[1].strip()
            
    item = {
        "id": idx,
        "filename": f,
        "duration_sec": round(dur, 2),
        "width": width,
        "height": height,
        "aspect_ratio": f"{width}:{height}",
        "fps": round(fps_eval, 2),
        "shots_count": num_shots,
        "cuts_count": num_cuts,
        "cut_timestamps": [round(t, 2) for t in cut_times],
        "avg_shot_length_sec": round(asl, 2),
        "avg_shot_length_frames": asl_frames,
        "has_audio": bool(a_stream),
        "audio_codec": a_stream.get("codec_name", "none"),
        "audio_sample_rate": a_stream.get("sample_rate", "none"),
        "audio_mean_volume": mean_vol,
        "audio_max_volume": max_vol
    }
    results.append(item)
    print(f"[{idx:02d}/24] {f[:36]}... | Dur: {item['duration_sec']}s | Shots: {num_shots:02d} | ASL: {item['avg_shot_length_sec']}s ({asl_frames}f) | Res: {width}x{height}")

# Save technical results
os.makedirs("workspace", exist_ok=True)
with open("workspace/tech_audit_raw.json", "w", encoding="utf-8") as out_f:
    json.dump(results, out_f, ensure_ascii=False, indent=2)
print("\nSuccessfully saved raw technical audit to workspace/tech_audit_raw.json")

import os
import subprocess
from PIL import Image

ref_dir = "assets/references"
out_dir = "workspace/temp_frames"
os.makedirs(out_dir, exist_ok=True)

files = sorted([f for f in os.listdir(ref_dir) if f.endswith(".mp4")])
print(f"Generating contact sheets for {len(files)} videos...")

for idx, f in enumerate(files, 1):
    fp = os.path.join(ref_dir, f)
    
    # get duration
    cmd_dur = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", fp]
    dur = float(subprocess.run(cmd_dur, capture_output=True, text=True).stdout.strip() or 10.0)
    
    t_hook = min(2.0, dur * 0.1)
    t_body = dur * 0.5
    t_cta = max(0.5, dur - 2.5)
    
    f_hook = os.path.join(out_dir, f"vid_{idx:02d}_1_hook.jpg")
    f_body = os.path.join(out_dir, f"vid_{idx:02d}_2_body.jpg")
    f_cta = os.path.join(out_dir, f"vid_{idx:02d}_3_cta.jpg")
    
    # Extract frames
    for t, out_path in [(t_hook, f_hook), (t_body, f_body), (t_cta, f_cta)]:
        if not os.path.exists(out_path):
            subprocess.run(["ffmpeg", "-y", "-ss", str(t), "-i", fp, "-vframes", "1", "-q:v", "2", out_path], capture_output=True)
            
    # Combine into a horizontal 3-panel contact sheet (Hook | Body | CTA)
    sheet_path = os.path.join(out_dir, f"sheet_{idx:02d}.jpg")
    if os.path.exists(f_hook) and os.path.exists(f_body) and os.path.exists(f_cta) and not os.path.exists(sheet_path):
        im1 = Image.open(f_hook).resize((360, 640))
        im2 = Image.open(f_body).resize((360, 640))
        im3 = Image.open(f_cta).resize((360, 640))
        sheet = Image.new("RGB", (360 * 3, 640))
        sheet.paste(im1, (0, 0))
        sheet.paste(im2, (360, 0))
        sheet.paste(im3, (720, 0))
        sheet.save(sheet_path, quality=85)
        
    print(f"[{idx:02d}/24] Extracted frames & sheet for {f[:30]}...")

print("\nContact sheets generation complete in workspace/temp_frames/")

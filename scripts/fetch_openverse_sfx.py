import os
import json
import urllib.request
import urllib.parse
import subprocess
import time

CATEGORIES = {
    "whoosh": ["whoosh transition", "quick whoosh", "air whoosh"],
    "soft_pop": ["soft pop", "bubble pop", "clean pop"],
    "ui_click": ["mouse click", "button click", "keyboard click"],
    "deep_impact": ["sub impact", "heavy impact", "stamp hit", "thud"],
    "notification_chime": ["notification chime", "bell ding", "success chime", "clean chime"]
}

OUTPUT_DIR = os.path.join("public", "sfx")
os.makedirs(OUTPUT_DIR, exist_ok=True)
CREDITS_PATH = os.path.join(OUTPUT_DIR, "credits.json")

HEADERS = {
    "User-Agent": "AlHilalStudio/1.0 (Educational Video Production; contact@alhilal.education)"
}

def search_openverse(query, max_results=5):
    encoded = urllib.parse.urlencode({"q": query, "license": "cc0", "page_size": 10})
    url = f"https://api.openverse.org/v1/audio/?{encoded}"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=12) as response:
            data = json.loads(response.read().decode('utf-8'))
            return data.get("results", [])
    except Exception as e:
        print(f"Error searching for '{query}': {e}")
        return []

def download_audio(url, target_path):
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=15) as response, open(target_path, 'wb') as out_file:
            out_file.write(response.read())
        return True
    except Exception as e:
        print(f"Failed to download {url}: {e}")
        return False

def get_audio_duration(file_path):
    try:
        cmd = [
            "ffprobe", "-v", "error", "-show_entries",
            "format=duration", "-of", "default=noprint_wrappers=1:nokey=1",
            file_path
        ]
        out = subprocess.check_output(cmd).decode().strip()
        return float(out)
    except Exception:
        return 999.0

def trim_if_needed(file_path, max_duration=2.0):
    dur = get_audio_duration(file_path)
    if dur > max_duration:
        temp_path = file_path + ".trimmed.mp3"
        cmd = [
            "ffmpeg", "-y", "-i", file_path, "-t", str(max_duration),
            "-c:a", "libmp3lame", "-b:a", "192k", temp_path
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if os.path.exists(temp_path) and os.path.getsize(temp_path) > 0:
            os.replace(temp_path, file_path)
            return max_duration
    return dur

def main():
    credits = []
    if os.path.exists(CREDITS_PATH):
        try:
            with open(CREDITS_PATH, 'r', encoding='utf-8') as f:
                credits = json.load(f)
        except Exception:
            credits = []

    existing_files = {c.get("filename") for c in credits if "filename" in c}

    for cat_name, queries in CATEGORIES.items():
        print(f"\nFetching for category: {cat_name}")
        downloaded_count = 0
        for q in queries:
            if downloaded_count >= 2:
                break
            results = search_openverse(q)
            time.sleep(0.5)
            for item in results:
                if downloaded_count >= 2:
                    break
                audio_url = item.get("url")
                if not audio_url:
                    continue
                
                title = item.get("title") or f"{cat_name}_{downloaded_count+1}"
                creator = item.get("creator") or "Unknown"
                source_url = item.get("foreign_landing_url") or item.get("detail_url") or audio_url
                license_type = item.get("license") or "cc0"
                
                # Check license is cc0
                if license_type.lower() != "cc0":
                    continue

                filename = f"ov_{cat_name}_{downloaded_count+1}.mp3"
                target_file = os.path.join(OUTPUT_DIR, filename)

                print(f"Downloading: {title} ({audio_url}) -> {filename}")
                if download_audio(audio_url, target_file):
                    # verify file with ffprobe and trim if > 2.0s
                    final_dur = trim_if_needed(target_file, 2.0)
                    downloaded_count += 1
                    
                    credits.append({
                        "filename": filename,
                        "category": cat_name,
                        "title": title,
                        "creator": creator,
                        "license": "CC0",
                        "source_url": source_url,
                        "audio_url": audio_url,
                        "duration_sec": round(final_dur, 2)
                    })

    # Save credits
    with open(CREDITS_PATH, 'w', encoding='utf-8') as f:
        json.dump(credits, f, indent=2, ensure_ascii=False)
    print(f"\nDone! Downloaded SFX and saved credits to {CREDITS_PATH}")

if __name__ == "__main__":
    main()

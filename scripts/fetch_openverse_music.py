import json
import os
import subprocess
import urllib.request

OUTPUT_DIR = os.path.join("public", "music")
os.makedirs(OUTPUT_DIR, exist_ok=True)
CREDITS_PATH = os.path.join(OUTPUT_DIR, "credits.json")

HEADERS = {
    "User-Agent": "AlHilalStudio/1.0 (Educational Video Production; contact@alhilal.education)"
}

# مقاطع موسيقية مختارة بعناية عبر Openverse API برخصة CC0 الصريحة فقط (بدون غناء - Instrumental)
SELECTED_TRACKS = [
    {
        "filename": "upbeat_1.mp3",
        "mood": "upbeat_editorial",
        "usage": "ريلزات تحفيزية سريعة مع الصوت الرجالي الحيوي",
        "openverse_id": "12966e50-f725-443d-a146-711479619b0b",
        "fallback_q": "upbeat loop",
        "match_title": "Upbeat loop",
    },
    {
        "filename": "upbeat_2.mp3",
        "mood": "upbeat_editorial",
        "usage": "ريلزات تحفيزية وإعلانية حديثة مع الصوت الرجالي الحيوي",
        "openverse_id": "bb46c681-4090-4a8e-a1de-c5ee2e1bc85f",
        "fallback_q": "electro-pop 01 loop",
        "match_title": "electro-pop 01 loop",
    },
    {
        "filename": "advisory_1.mp3",
        "mood": "warm_minimal_advisory",
        "usage": "ريلزات استشارية وتوعوية دافئة مع الصوت الأنثوي Aoede",
        "openverse_id": "abd773f5-5c9e-4c6f-a3ef-2e8e4bc1a2b1",
        "fallback_q": "Peaceful Acoustic",
        "match_title": "Peaceful Acoustic 1",
    },
    {
        "filename": "advisory_2.mp3",
        "mood": "warm_minimal_advisory",
        "usage": "ريلزات استشارية وعميقة مع الصوت الأنثوي Aoede",
        "openverse_id": "2ede71c8-d991-4582-9a25-7a05d19d8e52",
        "fallback_q": "Chill Lofi Melody Loop",
        "match_title": "Chill Lofi Melody Loop",
    },
]


def search_openverse_exact(query: str, title_prefix: str):
    import urllib.parse

    url = "https://api.openverse.org/v1/audio/?" + urllib.parse.urlencode(
        {"q": query, "license": "cc0", "page_size": 10}
    )
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=15) as r:
        data = json.loads(r.read().decode("utf-8"))
        for item in data.get("results", []):
            if (item.get("license") or "").lower() != "cc0":
                continue
            if title_prefix.lower() in (item.get("title") or "").lower():
                return item
    return None


def download_file(url: str, target_path: str) -> bool:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp, open(target_path, "wb") as f:
        f.write(resp.read())
    return os.path.exists(target_path) and os.path.getsize(target_path) > 10000


def get_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        stderr=subprocess.DEVNULL,
    ).decode().strip()
    return float(out)


def normalize_music(src_path: str, dst_path: str):
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            src_path,
            "-t",
            "60",
            "-af",
            "loudnorm=I=-18:TP=-1.5:LRA=7",
            "-ar",
            "44100",
            "-ac",
            "2",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            dst_path,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main():
    credits = []
    for spec in SELECTED_TRACKS:
        item = search_openverse_exact(spec["fallback_q"], spec["match_title"])
        if not item:
            raise RuntimeError(f"Openverse CC0 item not found for {spec['match_title']}")
        if (item.get("license") or "").lower() != "cc0":
            raise RuntimeError(f"Non-CC0 license rejected for {item.get('title')}")

        audio_url = item["url"]
        raw_tmp = os.path.join(OUTPUT_DIR, "_raw_" + spec["filename"])
        final_path = os.path.join(OUTPUT_DIR, spec["filename"])

        print(f"Downloading CC0: {item.get('title')} -> {spec['filename']}")
        if not download_file(audio_url, raw_tmp):
            raise RuntimeError(f"Failed download for {audio_url}")

        normalize_music(raw_tmp, final_path)
        os.remove(raw_tmp)
        dur = round(get_duration(final_path), 2)

        credits.append(
            {
                "filename": spec["filename"],
                "mood": spec["mood"],
                "usage": spec["usage"],
                "title": item.get("title"),
                "creator": item.get("creator") or "Unknown",
                "license": "CC0",
                "source_url": item.get("foreign_landing_url") or item.get("detail_url") or audio_url,
                "audio_url": audio_url,
                "duration_sec": dur,
            }
        )
        print(f"Verified & Saved: {spec['filename']} ({dur}s, CC0)")

    with open(CREDITS_PATH, "w", encoding="utf-8") as f:
        json.dump(credits, f, indent=2, ensure_ascii=False)
    print(f"\nAll {len(credits)} CC0 instrumental tracks saved to {OUTPUT_DIR}")


if __name__ == "__main__":
    main()

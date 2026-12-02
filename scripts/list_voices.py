import os
import requests

api_key = None
with open(".env", "r", encoding="utf-8") as f:
    for line in f:
        if line.startswith("GEMINI_API_KEY="):
            api_key = line.split("=", 1)[1].strip().strip("'\"")

r = requests.get(f"https://generativelanguage.googleapis.com/v1beta/voices?key={api_key}")
data = r.json()
voices = data.get("voices", [])

print("=== ARABIC VOICES ===")
arabic_voices = []
for v in voices:
    lang = v.get("language_code", "")
    accent = v.get("accent", "")
    desc = v.get("description", "")
    if lang.startswith("ar") or "Arab" in accent or "Syria" in desc or "Levant" in desc:
        arabic_voices.append(v)
        print(f"ID: {v['id']} | Name: {v.get('display_name')} | Accent: {accent} | Gender: {v.get('gender')} | Pitch: {v.get('pitch')}")
        print(f"   Desc: {desc}\n")

print(f"Total Arabic voices: {len(arabic_voices)}")

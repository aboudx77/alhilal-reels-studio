import os
import requests

api_key = None
with open(".env", "r", encoding="utf-8") as f:
    for line in f:
        if line.startswith("GEMINI_API_KEY="):
            api_key = line.split("=", 1)[1].strip().strip("'\"")

if not api_key:
    print("No GEMINI_API_KEY")
    exit(1)

url = f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}"
r = requests.get(url)
if r.status_code != 200:
    print(f"Error {r.status_code}: {r.text}")
    exit(1)

data = r.json()
models = data.get("models", [])
print(f"Total models returned: {len(models)}")
for m in models:
    name = m.get("name", "")
    methods = m.get("supportedGenerationMethods", [])
    if any(k in name for k in ["flash", "tts", "gemini-3", "gemini-2", "audio"]):
        print(f"  {name} -> {methods}")

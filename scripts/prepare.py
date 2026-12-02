#!/usr/bin/env python3
"""قبل الرندر: بيطلّع الملفات المضمّنة (data:) من JSON لوحة التحكم لملفات بـ public/uploads،
وبيدوّر على أي ملف ناقص بمجلد رفع المستخدم وبينسخه. الاستخدام: prepare.py video.json public_dir"""
import base64, json, mimetypes, os, re, shutil, sys

src, pub = sys.argv[1], sys.argv[2]
data = json.load(open(src, encoding="utf-8"))
up = os.path.join(pub, "uploads"); os.makedirs(up, exist_ok=True)
SEARCH = ["/mnt/user-data/uploads", os.getcwd(), os.path.dirname(os.path.abspath(src))]
n = [0]

def fix(v, key=""):
    if isinstance(v, str) and v.startswith("data:"):
        m = re.match(r"data:([^;,]+)?(;base64)?,(.*)", v, re.S)
        ext = mimetypes.guess_extension(m.group(1) or "") or ".bin"
        ext = {".jpe": ".jpg", ".mpga": ".mp3", ".oga": ".ogg"}.get(ext, ext)
        n[0] += 1; name = f"file-{n[0]:02d}{ext}"
        raw = base64.b64decode(m.group(3)) if m.group(2) else m.group(3).encode()
        open(os.path.join(up, name), "wb").write(raw)
        return f"uploads/{name}"
    if isinstance(v, str) and key in ("src", "voSrc", "music", "voiceover", "name") and "." in v:
        # إذا كان الملف موجوداً بالفعل داخل assets/generated أو جذر المشروع، لا ننسخه إلى public
        if v.startswith("assets/") or os.path.exists(v):
            return v
        if not os.path.exists(os.path.join(pub, v)):
            base = os.path.basename(v)
            for d in SEARCH:
                p = os.path.join(d, base)
                if os.path.exists(p):
                    os.makedirs(os.path.dirname(os.path.join(pub, v)), exist_ok=True)
                    shutil.copy(p, os.path.join(pub, v)); print("  copied", base); break
            else:
                print(f"  ! missing file: {v}")
    if isinstance(v, dict): return {k: fix(x, k) for k, x in v.items()}
    if isinstance(v, list): return [fix(x, key) for x in v]
    return v

data = fix(data)

# خط Google غير مضمّن؟ نزّله من npm (@fontsource) لحتى الرندر يطلع بنفس الخط
BUILTIN = {"IBM Plex Sans Arabic", "Changa", "Anton", "JetBrains Mono"}
th = data.get("theme") or {}
fam = th.get("font")
if fam and fam not in BUILTIN and not th.get("fontFile") and not th.get("fontFaces"):
    import subprocess, tarfile, tempfile, glob
    fid = re.sub(r"\s+", "-", fam.strip().lower())
    dest = os.path.join(pub, "fonts", "gf", fid); os.makedirs(dest, exist_ok=True)
    try:
        tmp = tempfile.mkdtemp()
        subprocess.run(["npm", "pack", f"@fontsource/{fid}", "--silent", "--pack-destination", tmp], check=True, capture_output=True, timeout=120)
        tarfile.open(glob.glob(os.path.join(tmp, "*.tgz"))[0]).extractall(tmp)
        pkg = os.path.join(tmp, "package"); faces = []
        for w in ["400", "500", "600", "700", "800"]:
            css = os.path.join(pkg, f"{w}.css")
            if not os.path.exists(css): continue
            for block in re.findall(r"@font-face\s*{([^}]*)}", open(css).read()):
                m = re.search(r"url\(\./files/([^)]+?\.woff2)\)", block); rng = re.search(r"unicode-range:\s*([^;]+);", block)
                if not m or not re.search(r"-(arabic|latin|latin-ext)-", m.group(1)): continue
                shutil.copy(os.path.join(pkg, "files", m.group(1)), os.path.join(dest, m.group(1)))
                faces.append({"src": f"fonts/gf/{fid}/{m.group(1)}", "weight": w, **({"range": rng.group(1).strip()} if rng else {})})
        if faces:
            th["fontFaces"] = faces; data["theme"] = th; print(f"  font: {fam} ({len(faces)} files)")
        else:
            print(f"  ! font {fam}: no arabic/latin files found")
    except Exception as e:
        print(f"  ! font {fam} download failed: {str(e)[:120]}")
json.dump(data, open(src, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

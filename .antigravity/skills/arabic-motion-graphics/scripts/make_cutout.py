"""قص خلفية أي صورة شخص + نسخ ستايل (أبيض وأسود، دوتون أخضر، هافتون)
الاستخدام: python3 scripts/make_cutout.py photo.jpg name  → template/public/brand-kit/name-*.png
يحتاج: pip install rembg onnxruntime (أول مرة بينزّل موديل u2net_human_seg)"""
import sys, os
import numpy as np
from PIL import Image, ImageOps, ImageEnhance, ImageDraw
from rembg import remove, new_session

src, name = sys.argv[1], sys.argv[2]
out = os.path.join(os.path.dirname(__file__), "..", "template", "public", "brand-kit")
os.makedirs(out, exist_ok=True)
c = remove(Image.open(src).convert("RGB"), session=new_session("u2net_human_seg"), alpha_matting=True,
           alpha_matting_foreground_threshold=240, alpha_matting_background_threshold=15, alpha_matting_erode_size=8)
c = c.crop(c.getbbox()); c.save(f"{out}/{name}-cutout.png")
alpha = c.split()[3]
g = ImageEnhance.Brightness(ImageEnhance.Contrast(ImageOps.grayscale(c.convert("RGB"))).enhance(1.35)).enhance(1.1)
Image.merge("RGBA", (g, g, g, alpha)).save(f"{out}/{name}-bw.png")
a = np.array(g).astype(float) / 255
lo, hi = np.array([4, 18, 14]), np.array([120, 245, 200])   # ألوان الدوتون
duo = (lo * (1 - a[..., None]) + hi * a[..., None]).astype("uint8")
Image.fromarray(np.dstack([duo, np.array(alpha)])).save(f"{out}/{name}-duo.png")
small = g.resize((c.width // 10, c.height // 10)); sa = np.array(small) / 255
aa = np.array(alpha.resize(small.size)) / 255
ht = Image.new("RGBA", c.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ht)
for y in range(small.height):
    for x in range(small.width):
        r = sa[y, x] ** 0.8 * 6.2
        if aa[y, x] >= 0.5 and r >= 0.6:
            d.ellipse([x * 10 + 5 - r, y * 10 + 5 - r, x * 10 + 5 + r, y * 10 + 5 + r], fill=(43, 227, 167, 255))
ht.save(f"{out}/{name}-halftone.png")
print("done:", name)

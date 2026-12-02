// خطوط عربية من Google Fonts جاهزة للاختيار (أو أي اسم خط Google، أو ملف خط مرفوع)
export const FONT_LIST: { family: string; label: string; kind: string }[] = [
  { family: "IBM Plex Sans Arabic", label: "IBM Plex", kind: "عصري" },
  { family: "Cairo", label: "القاهرة Cairo", kind: "عصري" },
  { family: "Tajawal", label: "تجوال Tajawal", kind: "عصري" },
  { family: "Almarai", label: "المراعي Almarai", kind: "نظيف" },
  { family: "Readex Pro", label: "Readex Pro", kind: "تقني" },
  { family: "Alexandria", label: "Alexandria", kind: "جريء" },
  { family: "Rubik", label: "Rubik", kind: "دائري" },
  { family: "Noto Kufi Arabic", label: "Noto Kufi", kind: "كوفي" },
  { family: "Noto Sans Arabic", label: "Noto Sans", kind: "نظيف" },
  { family: "Vazirmatn", label: "Vazirmatn", kind: "نظيف" },
  { family: "Zain", label: "زين Zain", kind: "أنيق" },
  { family: "Beiruti", label: "بيروتي Beiruti", kind: "عصري" },
  { family: "Changa", label: "Changa", kind: "عناوين" },
  { family: "Baloo Bhaijaan 2", label: "Baloo Bhaijaan", kind: "مرح" },
  { family: "Lemonada", label: "Lemonada", kind: "مرح" },
  { family: "Marhey", label: "مرحي Marhey", kind: "مرح" },
  { family: "Playpen Sans Arabic", label: "Playpen", kind: "خط يد" },
  { family: "El Messiri", label: "المسيري", kind: "أنيق" },
  { family: "Reem Kufi", label: "ريم كوفي", kind: "كوفي" },
  { family: "Kufam", label: "Kufam", kind: "كوفي" },
  { family: "Lalezar", label: "لاله‌زار", kind: "عناوين" },
  { family: "Rakkas", label: "رقّاص", kind: "عناوين" },
  { family: "Jomhuria", label: "جمهورية", kind: "عناوين" },
  { family: "Amiri", label: "أميري", kind: "كلاسيكي" },
  { family: "Noto Naskh Arabic", label: "نسخ", kind: "كلاسيكي" },
  { family: "Markazi Text", label: "مركزي", kind: "كلاسيكي" },
  { family: "Aref Ruqaa", label: "رقعة", kind: "خط عربي" },
  { family: "Mada", label: "مدى Mada", kind: "نظيف" },
];
export const BUILTIN_FONTS = [
  "IBM Plex Sans Arabic",
  "Alexandria",
  "Changa",
  "Aref Ruqaa",
  "Cairo",
  "Anton",
  "JetBrains Mono",
];
export const fontsourceId = (family: string) => family.trim().toLowerCase().replace(/\s+/g, "-");
export const googleCssUrl = (families: string[], text?: string) =>
  "https://fonts.googleapis.com/css2?" + families.map((f) => "family=" + encodeURIComponent(f).replace(/%20/g, "+") + (text ? "" : ":wght@400;500;600;700")).join("&") + "&display=block" + (text ? "&text=" + encodeURIComponent(text) : "");

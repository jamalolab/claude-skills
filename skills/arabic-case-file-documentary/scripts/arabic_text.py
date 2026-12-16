"""دعم الكتابة العربية (RTL) لمحركات الرسم — لازم يتعمله import قبل أي رسم نص.

ليه الملف ده مهم؟
Pillow لوحده بيرسم الحروف العربي "منفصلة ومعكوسة" لو مفيش libraqm + FriBiDi شغالين مع بعض.
على Windows بالذات Pillow بييجي فيه raqm من غير fribidi.dll، فيبان إن raqm موجود بس الاتجاه والتشكيل مش بيشتغلوا.

اللي الملف ده بيعمله:
1. بيختار وضع التشكيل:
   - "raqm"    : لو raqm و fribidi الاتنين شغالين فعلًا.
   - "reshape" : غير كده (الوضع الآمن على أي جهاز): arabic_reshaper + python-bidi
                 وبيجبر Pillow على Layout.BASIC عشان ميحصلش تشكيل مرتين.
   ممكن تجبر وضع معين: ARABIC_TEXT_MODE=reshape أو raqm
2. لو المكتبات ناقصة بيحاول ينزلها بـ pip تلقائي.
3. بيعمل patch لـ ImageDraw.text و ImageFont.truetype و getbbox/getlength/getmask،
   فأي كود بيرسم بـ Pillow بعد الـ import بيطلع عربي صح من غير أي تعديل.
4. بينزل Amiri (عناوين) ويجهز CaseFileKufi = Noto Kufi Arabic + Noto Sans (تاجات) في ~/.fonts أول مرة بس.

فحص سريع:  python3 arabic_text.py   → بيطبع الوضع ويطلع arabic_check.png
الاستخدام:  from arabic_text import SERIF, MONO, LATIN_MONO, rtl_x, is_ar, text_w, to_digits
ممنوع: cv2.putText لأي نص عربي (OpenCV مبيعرفش عربي خالص).
"""
import os, re, sys, subprocess, urllib.request
from PIL import Image, ImageDraw, ImageFont, features

# ---------------- الخطوط ----------------
# مهم: في وضع reshape الخط لازم يكون فيه:
#   1) Arabic Presentation Forms-B كاملة (U+FE80–FEFC) — وإلا حروف تطلع مربعات (Tajawal و Cairo و Almarai ناقصهم 36 حرف).
#   2) علامات الترقيم اللاتيني ( . : · — ) — Noto Kufi Arabic لوحده مفيهوش، فبندمجه مع Noto Sans Bold.
# الخطين النهائيين: Amiri Bold (عناوين) و CaseFileKufi-Bold = Noto Kufi Arabic + Noto Sans (تاجات وملاحظات).
FONT_DIR = os.path.expanduser("~/.fonts")
URLS = {
    "Amiri-Bold.ttf": "https://github.com/google/fonts/raw/main/ofl/amiri/Amiri-Bold.ttf",
    "NotoKufiArabic-Bold.ttf": "https://github.com/notofonts/notofonts.github.io/raw/main/fonts/NotoKufiArabic/hinted/ttf/NotoKufiArabic-Bold.ttf",
    "NotoSans-Bold.ttf": "https://github.com/notofonts/notofonts.github.io/raw/main/fonts/NotoSans/hinted/ttf/NotoSans-Bold.ttf",
}
LATIN_MONO = "/usr/share/fonts/truetype/freefont/FreeMonoBold.ttf"


def _pip(*pkgs):
    for extra in ([], ["--user"], ["--break-system-packages"]):
        if subprocess.run([sys.executable, "-m", "pip", "install", "-q", *pkgs] + extra,
                          capture_output=True).returncode == 0:
            return


def _get(name):
    p = os.path.join(FONT_DIR, name)
    if not os.path.exists(p):
        os.makedirs(FONT_DIR, exist_ok=True)
        urllib.request.urlretrieve(URLS[name], p)
    return p


def font_ok(path):
    """True لو الخط فيه كل أشكال الحروف المتشكلة + الترقيم الأساسي. أي خط عربي تاني تستخدمه لازم يعدي الفحص ده."""
    try:
        from fontTools.ttLib import TTFont
    except ImportError:
        return True
    c = TTFont(path, fontNumber=0).getBestCmap()
    need = [x for x in range(0xFE80, 0xFEFD) if x != 0xFE75] + [ord(ch) for ch in ".:,-()0123456789·—"]
    return all(x in c for x in need)


def _label_font():
    out = os.path.join(FONT_DIR, "CaseFileKufi-Bold.ttf")
    if os.path.exists(out):
        return out
    try:
        try:
            from fontTools.merge import Merger
        except ImportError:
            _pip("fonttools"); from fontTools.merge import Merger
        Merger().merge([_get("NotoKufiArabic-Bold.ttf"), _get("NotoSans-Bold.ttf")]).save(out)
        return out
    except Exception as e:   # لو الدمج فشل لأي سبب: Amiri فيه كل حاجة
        print("arabic_text: label font merge failed, using Amiri:", e)
        return _get("Amiri-Bold.ttf")


SERIF = _get("Amiri-Bold.ttf")   # Amiri Bold: عناوين، سنين، أسماء، الأطروحة، الأختام
MONO = _label_font()             # Noto Kufi Arabic + Noto Sans: التاجات، الورق المكتوب، الملاحظات
if not os.path.exists(LATIN_MONO):
    LATIN_MONO = MONO

# ---------------- أدوات ----------------
AR = re.compile(r"[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]")
def is_ar(s): return bool(AR.search(s or ""))

EASTERN = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
def to_digits(s, eastern=False):
    """eastern=True يحوّل 1914 إلى ١٩١٤."""
    return s.translate(EASTERN) if eastern else s

# ---------------- اختيار وضع التشكيل ----------------
def _flag(name):
    try:
        return bool(features.check(name))
    except Exception:
        return False

def _ensure_reshaper():
    try:
        import arabic_reshaper, bidi.algorithm  # noqa
    except ImportError:
        _pip("arabic-reshaper", "python-bidi")
    import arabic_reshaper  # noqa
    from bidi.algorithm import get_display  # noqa

# الافتراضي "reshape" على أي جهاز (Windows / Mac / Linux) لأنه بيطلع نفس النتيجة في كل مكان.
# raqm بس لو اتطلب صراحة ARABIC_TEXT_MODE=raqm وكان raqm + fribidi شغالين.
_forced = os.environ.get("ARABIC_TEXT_MODE", "").strip().lower()
MODE = "raqm" if (_forced == "raqm" and _flag("raqm") and _flag("fribidi")) else "reshape"

if MODE == "reshape":
    _ensure_reshaper()
    import arabic_reshaper
    from bidi.algorithm import get_display

    class _Shaped(str):
        pass

    BASE_AR = re.compile(r"[\u0621-\u064A\u0671-\u06D3]")   # حروف عربي لسه متشكلتش
    def shape(s):
        # Pillow بيحوّل النص لـ str عادي جوه، فلازم نعرف النص المتشكل من محتواه:
        # النص المتشكل كله presentation forms ومفيهوش حروف أساسية → منشكلهوش تاني (التشكيل مرتين بيعكسه)
        if not isinstance(s, str) or isinstance(s, _Shaped) or not BASE_AR.search(s):
            return s
        return _Shaped("\n".join(get_display(arabic_reshaper.reshape(line)) for line in s.split("\n")))

    # Layout.BASIC إجباري عشان raqm (لو موجود ناقص) ميعكسش النص تاني
    _BASIC = getattr(getattr(ImageFont, "Layout", None), "BASIC", getattr(ImageFont, "LAYOUT_BASIC", 0))
    _truetype = ImageFont.truetype
    def _patched_truetype(font=None, size=10, index=0, encoding="", layout_engine=None, **k):
        return _truetype(font, size, index, encoding, layout_engine=_BASIC, **k)
    ImageFont.truetype = _patched_truetype

    _text = ImageDraw.ImageDraw.text
    def _patched_text(self, xy, text, *a, **k):
        return _text(self, xy, shape(text), *a, **k)
    ImageDraw.ImageDraw.text = _patched_text

    if hasattr(ImageDraw.ImageDraw, "textbbox"):
        _tb = ImageDraw.ImageDraw.textbbox
        def _patched_tb(self, xy, text, *a, **k):
            return _tb(self, xy, shape(text), *a, **k)
        ImageDraw.ImageDraw.textbbox = _patched_tb
    if hasattr(ImageDraw.ImageDraw, "textlength"):
        _tl = ImageDraw.ImageDraw.textlength
        def _patched_tl(self, text, *a, **k):
            return _tl(self, shape(text), *a, **k)
        ImageDraw.ImageDraw.textlength = _patched_tl

    def _wrap(orig):
        def f(self, text, *a, **k):
            return orig(self, shape(text), *a, **k)
        return f
    for _name in ("getbbox", "getlength", "getmask", "getmask2"):
        if hasattr(ImageFont.FreeTypeFont, _name):
            setattr(ImageFont.FreeTypeFont, _name, _wrap(getattr(ImageFont.FreeTypeFont, _name)))
else:
    def shape(s):
        return s


def text_w(font, s):
    return font.getbbox(s)[2] if s else 0


def rtl_x(x_left, full_text, partial_text, font):
    """أثناء الكتابة التدريجية (typing): النص العربي بيكبر من اليمين للشمال.
    بيرجع x اللي يخلي الجزء المكتوب لازق في يمين مساحة النص الكامل."""
    if not is_ar(full_text):
        return x_left
    return x_left + text_w(font, full_text) - text_w(font, partial_text)


def self_test(out="arabic_check.png"):
    im = Image.new("RGB", (1200, 260), (20, 20, 20)); d = ImageDraw.Draw(im)
    s1, s2 = "الساعة 7:50 مساءً — طائرة الإنقاذ", "سري للغاية · ديسمبر 1945"
    f1, f2 = ImageFont.truetype(SERIF, 64), ImageFont.truetype(MONO, 48)
    d.text((1160 - text_w(f1, s1), 40), s1, font=f1, fill=(240, 230, 210))
    d.text((1160 - text_w(f2, s2), 150), s2, font=f2, fill=(208, 49, 45))
    im.save(out)
    print(f"MODE={MODE} raqm={_flag('raqm')} fribidi={_flag('fribidi')} -> {out}")
    print(f"SERIF={os.path.basename(SERIF)} ok={font_ok(SERIF)} · MONO={os.path.basename(MONO)} ok={font_ok(MONO)}")
    print("افتح الصورة: لازم تقرا 'الساعة 7:50 مساءً — طائرة الإنقاذ' متوصلة ومن اليمين.")


if __name__ == "__main__":
    self_test()

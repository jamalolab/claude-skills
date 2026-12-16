# دليل المحركات

## arabic_text.py (دعم العربي — إجباري في أي سكريبت بيرسم نص)
- بيدوّر على **Amiri Bold** (`SERIF`) و **CaseFileKufi Bold (Noto Kufi Arabic + Noto Sans)** (`MONO`) ولو مش موجودين بينزلهم مرة واحدة في `~/.fonts`.
- الوضع الافتراضي `reshape` على أي جهاز (Windows/Mac/Linux): بيعمل patch لـ `ImageDraw.text` و `getbbox/getlength` و `ImageFont.truetype` باستخدام `arabic_reshaper` + `python-bidi` (بيتنزلوا تلقائي لو ناقصين) ويجبر Layout.BASIC. وضع raqm بس لو `ARABIC_TEXT_MODE=raqm`.
- `font_ok(path)`: بيتأكد إن الخط فيه كل أشكال الحروف والترقيم.
- `python3 arabic_text.py`: فحص سريع بيطلع `arabic_check.png`.
- `rtl_x(x_left, full_text, partial_text, font)`: أثناء الكتابة التدريجية بيخلي النص العربي يكبر من اليمين للشمال.
- `is_ar(s)`، `text_w(font, s)`، `to_digits(s, eastern=True)` للأرقام المشرقية.
- **مهم:** اكتب النص العربي بترتيبه الطبيعي (logical order) — متقلبهوش بإيدك أبدًا.

## board_engine.py
- **الإحداثيات:** مساحة العالم `WWxWH` (5000x4100). الكاميرا بتحوّل من العالم للشاشة عن طريق `world_M` (مركز، زووم، دوران). الكروت متخزنة بـ `R=2` بكسل لكل وحدة عالم.
- **الداتا بلوكس اللي بتتعدل لكل فيديو:**
  - `A` و `IMG`: فولدر الأصول ومساراتها.
  - `build_bg()`: لون الخلفية ومكان الخريطة الاختياري (`MAP(x,y)` بيحوّل إحداثيات صورة الخريطة لإحداثيات العالم؛ ارسم شبكة مرقمة على الخريطة الأول وظبط الـ scale/offset لكل خريطة جديدة).
  - `K`: مفاتيح الكاميرا `(t, cx, cy, zoom, rot)`. استخدمها أزواج: مفتاح حركة قصير، وبعده مفتاح drift طويل وبطيء. الانتقال eased، والزووم في log space.
  - `TAGS`: `(world anchor, text, t0, screen offset)`. بتتكتب بسرعة 22 حرف/ث من اليمين، وبتختفي عند t0+7، وكلها بترجع في الختام.
  - `LINES`: خيوط حمرا `(A, B, t0, dur, "string")`.
  - `ELLS`: دواير مرسومة باليد `(centre, rx, ry, t0, dur)`.
  - `ROUTE`: مسار متقطع.
  - `screen_overlays()`: نافذة كارت السنة، نافذة الأطروحة، وعنوان النهاية (كلها RTL جاهزة).
  - `build()`: `add(make_card(path, width_world), cx, cy, rot, appear_t)`، و `make_paper_tracked(lines, w, h)` للملاحظات المكتوبة بإحداثيات سطور دقيقة (العربي بيتحاذى يمين تلقائي)، و `make_stamp(text)` (أختام عربي زي "فشلت"، "مرفوض"، "سري للغاية").
  - `EASTERN_DIGITS`: True للأرقام المشرقية.
  - الاهتزازات والفلاشات: قوايم `for st in (...)` جوه `render`.
- **تثبيت دقيق وخطوط من غير انحراف (استخدمهم دايمًا):**
  - `card_anchor(cd, u, v)`: بيرجع نقطة `(x, y)` في العالم على الكارت `cd` بعد الدوران، و `u, v` نسب في `[-0.5, +0.5]` على جسم الورقة (من غير الضل). `u=0, v=-0.46` دبوس فوق في النص، `u=0.47, v=0` دبوس على الحافة اليمين... عشان الخيوط تتوصل بحواف الصور من غير ما تعدي على وش أو كلام.
  - `make_paper_tracked(lines, wworld, hworld)`: بيرجع `(bgra_img, meta)` و `meta["lines"][idx]` فيه الـ bbox الدقيق `(x0, y0, x1, y1)` لكل سطر.
  - `text_underline_world(cd, meta, line_idx, y_pad=6)`: نقطتين `(A, B)` لاصقين في baseline السطر بنفس زاوية الكارت. للعربي ارسم الخط من B لـ A (يمين ← شمال).
  - `text_circle_world(cd, meta, line_idx, pad_x=18, pad_y=12)`: مركز وأنصاف أقطار `(cx, cy, rx, ry)` بتحاوط السطر بمسافة مريحة.
- **الأوضاع:** `stills t1,t2,...` بيطلع `stills.mp4` (فريم لكل توقيت)؛ `full START END out.mp4` بيرندر رينج فريمات.
- الفريمات **BGR**. ألوان الخلفية بـ BGR.

## vintage_engine.py
- `T0, T1`: رينج اللقطة بالثواني (متظبط على الفريم). `S2`: بداية المشهد الجانبي.
- `map_scene(t)`: الخريطة التخطيطية. عدّل السواحل/الشوارع، الأسامي (عربي)، المسار، والدايرة الحمرا. العنوان بيتحاذى يمين.
- `street(t)`: المشهد الجانبي متحرك على اتنين (12 fps) بخطوط بتغلي؛ 30 fps للحظة الاصطدام.
- `intertitle(t)`: بطاقة نص سيبيا على أسود بإطار مزدوج ونقط حمرا — النص العربي متوسّط.
- `frame(fi)`: بيختار المشهد، ويطبّق التحريك على اتنين، `film()`، فلاش الاصطدام، والـ iris.
- شغّل `python3 vintage_engine.py stills t1,t2,...` للمراجعة، وبعدين `python3 vintage_engine.py full`.

## align_timing.py
`python3 align_timing.py script.txt vo.mp3` — جملة في كل سطر. بيحسب المدة بـ ffprobe، وبيقدّر وزن الكلمة العربي بعدد الحروف، وبيعمل snap لأقرب نهاية سكتة.

## sound_bed.py
مفاتيح cues: `pop`، `type`، `thud`، `shot`، `scratch`، `tension`، `film`، `engine`. مفيش whoosh (أي مفتاح `whoosh` قديم بيتحول pop ناعم).

## الأداء
فريم اللوحة 1080p بياخد حوالي 0.15–0.3 ث على كور واحد. قسّم على الكورز. الماستر CRF 18، والتسليم CRF 24 (حوالي 90 ميجا لكل 90 ث).

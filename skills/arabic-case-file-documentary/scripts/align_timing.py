"""تقدير بداية كل جملة من السكريبت + silencedetect (لو faster-whisper مش متاح).
Usage: python3 align_timing.py script.txt vo.mp3
script.txt = جملة في كل سطر (أو مفصولة بـ |). بيشتغل مع العربي والإنجليزي.
"""
import re, subprocess, json, sys
txt = open(sys.argv[1], encoding="utf-8").read()
S = [x.strip() for x in re.split(r"[|\n]+", txt) if x.strip()]
vo = sys.argv[2]
D = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vo],
                         capture_output=True, text=True).stdout.strip())
o = subprocess.run(["ffmpeg", "-i", vo, "-af", "silencedetect=n=-35dB:d=0.2", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", o)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", o)]
sil = list(zip(st, en))
speech = []; t = 0
for a, b in sil: speech.append((t, a)); t = b
speech.append((t, D))
tot = sum(b-a for a, b in speech)
AR = re.compile(r"[\u0600-\u06FF]")
def weight(w):
    """وزن تقريبي لمدة نطق الكلمة. العربي: عدد الحروف/2 (الحركات مش مكتوبة). الإنجليزي: عدد المقاطع."""
    if AR.search(w):
        n = len(re.findall(r"[\u0621-\u064A]", w)); base = max(1, round(n/2))
    else:
        base = max(1, len(re.findall(r"[aeiouy]+", w.lower())))
    return base + (3 if re.search(r"[\d\u0660-\u0669]", w) else 0)   # الأرقام بتتنطق أطول
Wt = [sum(weight(w) for w in s.split()) for s in S]; T = sum(Wt)
def m(frac):
    x = frac*tot
    for a, b in speech:
        if x <= b-a: return a+x
        x -= b-a
    return D
c = 0; starts = []
for w in Wt:
    t = m(c/T)
    near = min(en+[0.0], key=lambda e: abs(e-t))   # snap لأقرب نهاية سكتة
    starts.append(round(near if abs(near-t) < 1.2 else t, 2)); c += w
print(json.dumps({"duration": round(D, 2), "starts": starts}, ensure_ascii=False))
print(sil)

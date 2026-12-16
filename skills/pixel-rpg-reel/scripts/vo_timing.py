#!/usr/bin/env python3
"""Speech segments + lip-flap keys from a voiceover (needs ffmpeg).
usage: python3 vo_timing.py voiceover.mp3 [noise_db=-35] [min_silence=0.18]
Prints the speech segments (map them, in order, to the script phrases) and
writes timing.json: {"duration":..,"segments":[[start,end],..],"flap":[[t,0|1],..]}"""
import sys, re, json, subprocess, numpy as np
src = sys.argv[1]; nd = sys.argv[2] if len(sys.argv) > 2 else "-35"; ms = sys.argv[3] if len(sys.argv) > 3 else "0.18"
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src]).decode().strip())
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", f"silencedetect=noise={nd}dB:d={ms}", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", log)]; en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", log)]
segs, cur = [], 0.0
for s, e in zip(st, en):
    if s - cur > 0.05: segs.append([round(cur, 2), round(s, 2)])
    cur = e
if dur - cur > 0.05: segs.append([round(cur, 2), round(dur, 2)])
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
a = np.frombuffer(raw, np.int16).astype(float) / 32768; fps = 12; n = 16000 // fps
r = np.array([np.sqrt((a[i*n:(i+1)*n] ** 2).mean()) for i in range(len(a) // n)])
th = np.percentile(r[r > 0.01], 45) if (r > 0.01).any() else 1
flap, p = [[0.0, 0]], 0
for i, v in enumerate((r > th).astype(int)):
    if v != p: flap.append([round(i / fps, 3), int(v)]); p = v
json.dump({"duration": round(dur, 2), "segments": segs, "flap": flap}, open("timing.json", "w"))
print(f"duration {dur:.2f}s  segments {len(segs)}")
for i, s in enumerate(segs): print(i + 1, s)

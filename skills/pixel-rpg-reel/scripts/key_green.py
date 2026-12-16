#!/usr/bin/env python3
"""Chroma-key #00FF00 images to transparent PNGs with despill.
usage: python3 key_green.py OUT_DIR in1.png:01_neutral in2.png:02_talk ...
Also writes OUT_DIR/_keycheck.png (all results on a dark background) for visual QA."""
import sys, os, numpy as np
from PIL import Image
out = sys.argv[1]; os.makedirs(out, exist_ok=True); done = []
for arg in sys.argv[2:]:
    src, name = arg.rsplit(":", 1)
    a = np.asarray(Image.open(src).convert("RGB")).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = g - np.maximum(r, b)
    alpha = np.clip(1 - (d - 40) / 80, 0, 1)
    g2 = np.minimum(g, np.maximum(r, b) + 10)
    im = Image.fromarray(np.dstack([r, np.where(alpha < 1, g2, g), b, alpha * 255]).astype(np.uint8), "RGBA")
    im.save(os.path.join(out, name + ".png")); done.append(im); print(name, im.size)
if done:
    t = 300; sheet = Image.new("RGBA", (t * min(4, len(done)), t * ((len(done) + 3) // 4)), (30, 30, 30, 255))
    for i, im in enumerate(done):
        sheet.alpha_composite(im.resize((t, t)), ((i % 4) * t, (i // 4) * t))
    sheet.save(os.path.join(out, "_keycheck.png"))

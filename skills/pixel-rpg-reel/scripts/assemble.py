#!/usr/bin/env python3
"""Inject reel_config.json into the AE template and write the runnable .jsx (UTF-8 with BOM).
usage: python3 assemble.py reel_config.json OUT_DIR [timing.json]
If timing.json is given and the config has no "flap", the flap keys are taken from it.
OUT_DIR must contain (or will receive) an assets/ folder next to the .jsx."""
import sys, os, json, shutil, subprocess
here = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(sys.argv[1], encoding="utf-8")); out = sys.argv[2]
if len(sys.argv) > 3 and not cfg.get("flap"):
    cfg["flap"] = json.load(open(sys.argv[3]))["flap"]
req = ["brand", "duration", "lines", "expr", "bigWindows", "scenes"]
miss = [k for k in req if k not in cfg]
if miss: sys.exit("config missing: " + ", ".join(miss))
for k in ["name", "handle", "bg", "panel", "card", "accent", "text", "muted", "alert", "fontMain", "fontPixel", "fontPixel2"]:
    if k not in cfg["brand"]: sys.exit("brand missing: " + k)
tpl = open(os.path.join(here, "..", "templates", "build_reel.jsx"), encoding="utf-8").read()
js = tpl.replace("/*__CONFIG__*/", json.dumps(cfg, ensure_ascii=False))
os.makedirs(out, exist_ok=True)
name = cfg.get("scriptFile", "Build_Pixel_RPG_Reel.jsx")
open(os.path.join(out, name), "w", encoding="utf-8-sig").write(js)
try:
    r = subprocess.run(["node", "-e", "const s=require('fs').readFileSync(process.argv[1],'utf8').replace(/^\\uFEFF/,'');new Function(s);console.log('syntax ok')", os.path.join(out, name)], capture_output=True, text=True)
    print(r.stdout.strip() or r.stderr.strip())
except FileNotFoundError:
    print("node not found: syntax check skipped")
print("wrote", os.path.join(out, name))

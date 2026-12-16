# usage: python3 make_build.py plan.json engine.jsx out.jsx   -> writes UTF-8-BOM jsx with PLAN injected
import json,sys
plan=json.load(open(sys.argv[1],encoding='utf-8'))
src=open(sys.argv[2],encoding='utf-8').read().replace('__PLAN__',json.dumps(plan,ensure_ascii=False))
open(sys.argv[3],'w',encoding='utf-8-sig').write(src); print('wrote',sys.argv[3])

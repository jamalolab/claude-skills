# usage: python3 gfx.py assets/ [theme]     theme = preset name (classic|royal|ember) or path to a theme.json
# writes bg_main.png, bg_alt.png, smoke_main.png, smoke_alt.png, badge_<icon>.png  (+ theme.json echo for the plan)
import sys,json,os,asyncio,numpy as np,cv2
from PIL import Image
OUT=sys.argv[1].rstrip('/')+'/'
PRESETS={
 # main = calm/default mood, alt = tension/problem mood. [light, mid, dark, glow] ; accent = emblem/keyword/badge ring
 'classic':{'main':['#0b67aa','#0a5797','#042848','#46a5eb'],'alt':['#7e070b','#3d0205','#1c0102','#be141a'],'accent':'#f4f8ff','badgeFill':'#05264e'},
 'royal':  {'main':['#3a1f6e','#25124a','#0f0721','#9b6bff'],'alt':['#5a3a05','#2e1d02','#120b00','#ffb020'],'accent':'#ffd479','badgeFill':'#1b0e33','glow':[.4,.6]},
 'ember':  {'main':['#0f3d3a','#0a2826','#041110','#2ee6c9'],'alt':['#5a1f06','#2e0f03','#120500','#ff6a1f'],'accent':'#ffffff','badgeFill':'#08201e','glow':[.35,.6]}}
arg=sys.argv[2] if len(sys.argv)>2 else 'classic'
T=json.load(open(arg)) if os.path.exists(arg) else PRESETS[arg]
def rgb(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def rgba(h,a): r,g,b=rgb(h); return f'rgba({r},{g},{b},{a})'
rng=np.random.default_rng(11)
def fbm(h,w,oct=4,base=3):
    acc=np.zeros((h,w),np.float32); amp=1; tot=0
    for o in range(oct):
        f=base*2**o; n=rng.random((int(h*f/w)+2,f+2)).astype(np.float32); acc+=amp*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC); tot+=amp; amp*=0.5
    acc=cv2.GaussianBlur(acc/tot,(0,0),18); return (acc-acc.min())/(acc.max()-acc.min())
H,W=2200,1400; yy,xx=np.mgrid[0:H,0:W]; r=np.sqrt(((xx-W/2)/(W/2))**2+((yy-H/2)/(H/2))**2); fall=np.clip(1.25-r,0,1)**0.8
for name,key in [('smoke_main','main'),('smoke_alt','alt')]:
    col=np.array(rgb(T[key][3]),np.float32)*0.75
    n=fbm(H,W); a=np.clip((n-0.25)*2.0,0,1)**1.1*np.clip(fall*1.6,0,1)
    img=np.zeros((H,W,3),np.float32)+col; img*=0.55+0.7*n[...,None]
    Image.fromarray(np.dstack([np.clip(img,0,255),a*255]).astype(np.uint8),'RGBA').save(OUT+name+'.png')
ICONS={'wallet':'<path d="M10 20h40a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z"/><path d="M10 20l30-10 4 10"/><path d="M54 32H42a5 5 0 0 0 0 10h12"/>',
 'cpu':'<rect x="16" y="16" width="32" height="32" rx="4"/><rect x="25" y="25" width="14" height="14" rx="2"/><path d="M24 8v8M32 8v8M40 8v8M24 48v8M32 48v8M40 48v8M8 24h8M8 32h8M8 40h8M48 24h8M48 32h8M48 40h8"/>',
 'gpu':'<rect x="6" y="18" width="52" height="28" rx="4"/><circle cx="22" cy="32" r="8"/><circle cx="42" cy="32" r="8"/><path d="M12 46v6M20 46v6"/>',
 'ram':'<path d="M6 22h52v18H34v4h-4v-4H6z"/><path d="M14 28v6M24 28v6M40 28v6M50 28v6"/>',
 'ssd':'<rect x="8" y="22" width="48" height="22" rx="3"/><path d="M14 30h14M14 36h10"/><circle cx="46" cy="33" r="3"/>',
 'check':'<path d="M14 33l12 12 24-26"/>','x':'<path d="M18 18l28 28M46 18L18 46"/>','clock':'<circle cx="32" cy="32" r="22"/><path d="M32 18v15l10 6"/>',
 'star':'<path d="M32 8l7 16 17 2-13 11 4 17-15-9-15 9 4-17L8 26l17-2z"/>','money':'<rect x="6" y="18" width="52" height="28" rx="4"/><circle cx="32" cy="32" r="7"/><path d="M14 26v12M50 26v12"/>',
 'chart':'<path d="M10 54h44"/><path d="M16 46V34M28 46V24M40 46V30M52 46V14"/>','user':'<circle cx="32" cy="22" r="10"/><path d="M12 54c2-12 10-18 20-18s18 6 20 18"/>',
 'heart':'<path d="M32 52S10 38 10 24a11 11 0 0 1 22-4 11 11 0 0 1 22 4c0 14-22 28-22 28z"/>','bolt':'<path d="M36 6L14 36h16l-4 22 22-30H32z"/>',
 'phone':'<rect x="18" y="6" width="28" height="52" rx="5"/><path d="M28 50h8"/>','home':'<path d="M8 30L32 10l24 20"/><path d="M14 26v28h36V26"/><path d="M27 54V40h10v14"/>',
 'idea':'<path d="M24 42c-6-4-9-10-9-16a17 17 0 0 1 34 0c0 6-3 12-9 16v6H24z"/><path d="M26 56h12"/>','target':'<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="12"/><circle cx="32" cy="32" r="3"/>'}
# extra icons: add an SVG path (viewBox 0 0 64, stroke only) to ICONS
m,a=T['main'],T['alt']; acc=T['accent']; bf=T.get('badgeFill','#05264e')
badges=''.join(f'<div class="badge" id="b_{k}"><div class="c"><svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">{v}</svg></div></div>' for k,v in ICONS.items())
html=f'''<html><head><meta charset="utf-8"><style>body{{margin:0;background:transparent}}.bg{{width:1620px;height:2880px}}
#main{{background:radial-gradient(70% 45% at 28% 18%,{rgba(m[3],T.get('glow',[.45,.85])[0])},{rgba(m[3],0)} 70%),radial-gradient(80% 60% at 75% 85%,{rgba(m[2],.8)},{rgba(m[2],0)} 70%),linear-gradient(165deg,{m[0]} 0%,{m[1]} 45%,{m[2]} 100%)}}
#alt{{background:radial-gradient(60% 40% at 50% 38%,{rgba(a[3],T.get('glow',[.45,.85])[1])},{rgba(a[3],0)} 75%),radial-gradient(90% 70% at 50% 50%,{a[0]} 0%,{a[1]} 70%,{a[2]} 100%)}}
.badge{{width:400px;height:400px;position:relative}}.badge .c{{position:absolute;left:100px;top:100px;width:200px;height:200px;border-radius:50%;background:{rgba(bf,.92)};border:8px solid {acc};box-sizing:border-box;box-shadow:0 0 28px {rgba(acc,.75)},0 0 80px {rgba(m[3],.55)};display:flex;align-items:center;justify-content:center}}.badge svg{{width:108px;height:108px}}</style></head>
<body><div class="bg" id="main"></div><div class="bg" id="alt"></div>{badges}</body></html>'''
import tempfile; HT=os.path.join(tempfile.mkdtemp(),'gfx.html'); open(HT,'w').write(html)
from playwright.async_api import async_playwright
async def run():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1700,'height':3000}); await pg.goto('file://'+HT); await pg.wait_for_timeout(400)
        for i in ['main','alt']: await (await pg.query_selector('#'+i)).screenshot(path=OUT+f'bg_{i}.png')
        for k in ICONS: await (await pg.query_selector('#b_'+k)).screenshot(path=OUT+f'badge_{k}.png',omit_background=True)
        await b.close()
asyncio.run(run())
json.dump({'accent':acc,'text':'#ffffff'},open(OUT+'theme_for_plan.json','w')); print('gfx ok — put {"theme":{"accent":"%s"}} in plan.json'%acc)

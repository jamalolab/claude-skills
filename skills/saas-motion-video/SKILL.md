---
name: "saas-motion-video"
description: "Build a polished SaaS/app promo motion video (kinetic Arabic/English captions, app-UI story, cursor demo, logo end card, synced sound) rendered to MP4 from code."
---

# SaaS Motion Video

Turns a brief about any app (Notion, a CRM, a booking tool, a fintech app…) into a finished promo video: vertical 1080×1920 by default, 20–30 s at 60 fps, with sound. Everything is code: an HTML page whose `render(t)` sets every element as a pure function of time, rendered frame-by-frame with Playwright, then muxed with a synthesized soundtrack by ffmpeg. No AI footage is needed; generated shots are optional.

The proven story formula is **«من فكرة مبعثرة… لمشروع واضح»** (scattered → clear): the product's value is explained by the motion itself, because the same elements that were chaos become ordered parts of the product UI.

## 0. Inputs (ask only for what's missing — one AskUserQuestion max)
- **Product + the one value to sell** (e.g. "Notion gathers notes, files, tasks in one project page").
- **UI reference**: a screen recording / screenshots of the real product (or the public site). Needed to match the UI style honestly.
- **Style references** (optional videos): extract contact sheets to read their language.
- **Fonts** (user-supplied OTF/TTF, e.g. ITF Rayat for Arabic). Latin fallback: Inter (pre-installed).
- **Logo**: ask for the official SVG/PNG. Never draw a brand's logo yourself. If none is supplied, crop it from the user's own footage (see §6) and say it is a placeholder.
- **Language/dialect** of captions (match the user — e.g. Levantine: «بس كيف بتجمع كل تفاصيلها؟»), aspect ratio, duration, accent color (default: the product's primary color).

## 1. Analyze the inputs (silent)
```bash
U=<uploads dir>; S=<scratchpad>; mkdir -p $S/frames
for f in $U/*.mp4; do ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,duration -of compact "$f"; done
ffmpeg -v error -i ui.mp4 -vf "fps=1/1.5,scale=1280:-1,tile=3x4" -frames:v 1 $S/frames/ui_sheet.jpg     # product UI
ffmpeg -v error -i ref.mp4 -vf "fps=1,scale=240:-1,tile=8x2" -frames:v 1 $S/frames/ref_sheet.jpg        # each reference
ffmpeg -v error -ss 15.5 -i ui.mp4 -frames:v 1 $S/frames/ui_full.png                                     # one full-res UI frame
python3 -c "from fontTools.ttLib import TTFont; t=TTFont('font.otf'); c=t.getBestCmap(); print(len(c), ord('A') in c)"  # glyph coverage
```
Read the sheets. Note from the UI: layout (sidebar/topbar/board/list), radius, pills, spacing, what views really exist. From references: caption style, pacing, depth/blur, 3D tilt.

## 2. Script → send it to the user before building
Default 25 s structure (scale times proportionally for other durations):

| t (s) | Beat | Caption (example, Levantine) | Motion |
|---|---|---|---|
| 0–4 | **Chaos** | «ملاحظة هون…» → «موعد هونيك…» → «وملفات بكل مكان.» | 6–9 real-life fragments (note, deadline, PDF, design file, chat msg "وين وصلنا؟", checklist, voice memo, moodboard) fly in from all sides on notification pings; idle drift; shake at 2.9–3.9 |
| 4–7 | **Focus** | «كل مشروع / بيبدأ بفكرة…» (idea word in accent) | everything blurs back (DOF); the ONE hero card (accent stripe) takes center, accent glow |
| 7–12 | **Assembly** | «بس كيف بتجمع / كل تفاصيلها؟» | hero card becomes the page title; the app window opens out of it (clip-path); **a cursor drags the first fragment** into its field, then each fragment un-blurs and flies into its block |
| 12–18 | **Proof (real feature)** | «تصميم. كتابة. مراجعة.» → «وكل خطوة… / بتشوف وين وصلت.» | camera scrolls to the core feature; rows appear synced with caption words; cursor switches a real view (List → Board); cursor drags the hero task to Done ✓, counters update |
| 18–22 | **Reveal** | «من فكرة مبعثرة… / لمشروع واضح.» (caption only AFTER the camera settles) | camera pulls back with 3D tilt (rx≈16°, ry≈-15°) to reveal the whole app; a progress value ticks up; rhythm calms |
| 22–25 | **Logo** | «خلّي فكرتك تاخد شكل.» + url | the whole window collapses into the logo position, logo pops, wordmark wipes, tagline word-by-word, accent underline under the last word |

Rules that make it read as premium and honest:
- Neutral black/white UI + **one accent color**, used only for the idea/hero task (and one caption word).
- Captions: ≤4 words per line, 2 lines max, Black weight ~104 px, top band (y≈165–465). One idea per beat.
- **Organization is user-driven** (cursor drag, view switch, click) unless you show a real automation feature. Never imply the product auto-organizes if it doesn't.
- Only show features the product really has (check the UI footage / site). User content (page names, tasks, property names) can be in the caption language; don't invent a translated app chrome the product doesn't ship — use icons for chrome.
- Transitions are continuous: the same object changes role (card → title, chip → property value, window → logo).

## 3. Design system (tokens in `:root`)
`--ink #191919`, `--ui #37352F`, `--mute #8C8B87`, `--line rgba(55,53,47,.10)`, `--bg #F5F4F0` (warm off-white, dot grid 36 px), `--acc` = product color. Cards: white, radius 22, 1px hairline, layered soft shadow. Grain overlay 4.5 % multiply + light vignette. Pills: todo `#EFEFED`, doing `#E6E5E1`, done = black/white.

## 4. Build (`proj/index.html`)
Project layout: `proj/index.html`, `proj/fonts/*`, `proj/logo.png`, `render.py`, `audio.py`.

Architecture (all in the scaffold below):
- **Canvas** 1080×1920. Layers: bg → `#cam` (perspective) → `#world` (app window in *world px*, 1400×1980) → `#chaos` (floating cards in canvas px) → `#cap` → `#end` → `#cursor` → vignette/grain.
- **Camera** `CK` keyframes `{t,fx,fy,px,py,s,rx,ry}`: maps world point (fx,fy) to canvas (px,py). Interpolate eased, scale in log space. `proj(c,wx,wy)` converts world→canvas (valid when rx=ry=0) — use it every frame to aim flights/cursor at world targets so they stay correct while the camera moves.
- **Chaos items** `IT`: rest pose, entry (`tin`, from-pose, back-ease), drift, shake, recede (blur 14, opacity .4), push-to-edges, flight to world target (`fa..fb`, arc, scale to target width, crossfade out at 80 %). The matching block reveals at `fb-0.16 … fb+0.12`.
- **Hero card** → title: measure, don't guess. Anchor the card text's right edge/middle to the title's; verify with `getBoundingClientRect` (§5). Fade card chrome first, then crossfade text at the very end of the flight.
- **Window open**: `clip-path: inset()` from the title rect to full.
- **List→Board**: one element per task whose rect lerps between list and board layouts (FLIP); crossfade inner list-content/board-content. Card height must fit name + pill (≥114 world px).
- **Focus dim**: while the camera is on the feature, dim + blur (opacity .16, blur 3px) everything above it so the caption stays readable.
- **End card**: window collapse (camera s→0.11 at logo position, border-radius→300, white fade), then logo / wordmark / tagline / underline / url.

The scaffold is a compact ~18 s demo of the engine (2 fragments, no feature beat, end card at `T0=15.62`). For the full 25 s plan: add fragments to `IT` + their target blocks, add the feature section (tasks/board) with its own camera keys, extend `CAPS`, and move the collapse keys and `T0` to ~22.6.

### Scaffold (tested; replace content, keep the engine)
```html
<!doctype html>
<html lang="ar">
<head>
<meta charset="utf-8">
<title>SaaS Motion</title>
<style>
/* ===== 1. FONTS: copy the user's font files into proj/fonts/ (fallback: Inter is installed) ===== */
@font-face{font-family:Brand;src:url(fonts/brand-regular.otf);font-weight:400}
@font-face{font-family:Brand;src:url(fonts/brand-bold.otf);font-weight:700}
@font-face{font-family:Brand;src:url(fonts/brand-black.otf);font-weight:900}
/* ===== 2. TOKENS: neutral UI + ONE accent (the product's primary color) ===== */
:root{--ink:#191919;--ui:#37352F;--mute:#8C8B87;--line:rgba(55,53,47,.10);--acc:#2383E2;--bg:#F5F4F0;--side:#F8F8F6}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:var(--bg)}
body{font-family:Brand,Inter,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
.lat{font-family:Inter,sans-serif}
#stage{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:var(--bg)}
#shake{position:absolute;inset:0}
#bgdots{position:absolute;inset:-60px;background-image:radial-gradient(rgba(25,25,25,.10) 1.6px,transparent 1.8px);background-size:36px 36px}
#bgglow{position:absolute;inset:0;background:radial-gradient(70% 45% at 50% 52%,rgba(255,255,255,.95),rgba(255,255,255,0) 70%)}
#accglow{position:absolute;left:540px;top:1000px;width:1200px;height:1200px;margin:-600px 0 0 -600px;border-radius:50%;background:radial-gradient(closest-side,rgba(35,131,226,.20),rgba(35,131,226,0));opacity:0}
#endbg{position:absolute;inset:0;background:#fff;opacity:0}
/* captions */
#cap{position:absolute;left:40px;right:40px;top:165px;height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;direction:rtl;z-index:40}
.capline{display:flex;justify-content:center;gap:0 26px;white-space:nowrap;line-height:1.22}
.w{display:inline-block;font-weight:900;font-size:104px}
.w.acc{color:var(--acc)}
/* 3D camera + world (the app window lives in WORLD px) */
#cam{position:absolute;inset:0;perspective:2400px;perspective-origin:540px 1000px;z-index:10}
#world{position:absolute;left:0;top:0;width:1400px;height:1980px;transform-origin:0 0;transform-style:preserve-3d}
#win{position:absolute;left:0;top:0;width:1400px;height:1980px;background:#fff;border-radius:26px;overflow:hidden;border:1px solid rgba(0,0,0,.07);
  box-shadow:0 30px 60px -20px rgba(20,20,20,.22),0 80px 160px -40px rgba(20,20,20,.25)}
#winfade{position:absolute;inset:0;background:#fff;opacity:0;z-index:30}
.wa{position:absolute}
#topbar{left:0;top:0;width:1400px;height:64px;border-bottom:1px solid var(--line)}
#side{left:0;top:64px;width:330px;height:1916px;background:var(--side);border-right:1px solid var(--line)}
#ptitle{right:70px;top:352px;font-size:78px;font-weight:700;direction:rtl;white-space:nowrap;line-height:1.2}
.block{left:400px;width:930px;direction:rtl;font-size:30px;line-height:1.6;color:var(--ui)}
/* floating "chaos" cards (canvas px) */
#chaos{position:absolute;inset:0;z-index:20}
.item{position:absolute;left:0;top:0;background:#fff;border-radius:22px;border:1px solid rgba(0,0,0,.08);direction:rtl;
  box-shadow:0 2px 4px rgba(0,0,0,.04),0 18px 40px -12px rgba(20,20,20,.22);display:flex;align-items:center;padding:0 26px;font-size:32px;font-weight:700}
#hero{width:470px;height:170px;background:transparent;border:none;box-shadow:none;z-index:25;padding:0}
#hero .chrome{position:absolute;inset:0;background:#fff;border-radius:24px;border:1px solid rgba(0,0,0,.08);box-shadow:0 24px 50px -14px rgba(20,20,20,.28);overflow:hidden}
#hero .chrome:after{content:"";position:absolute;right:0;top:0;bottom:0;width:10px;background:var(--acc)}
#hero .ring{position:absolute;inset:-10px;border-radius:32px;border:3px solid var(--acc);opacity:0}
#hero .tt{position:absolute;right:40px;top:66px;font-size:47px;font-weight:700;white-space:nowrap}
/* cursor + end card */
#cursor{position:absolute;left:0;top:0;width:58px;height:58px;z-index:60;opacity:0;transform-origin:8px 6px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.25))}
#end{position:absolute;inset:0;z-index:50;transform-origin:540px 960px}
#logo{position:absolute;left:262px;top:722px;width:176px;height:176px;opacity:0;object-fit:contain}
#wmwrap{position:absolute;left:462px;top:722px;height:176px;width:460px;overflow:hidden}
#wm{position:absolute;left:0;top:0;line-height:176px;font:700 120px Inter;letter-spacing:-4px;color:#111;opacity:0}
#tag{position:absolute;left:40px;right:40px;top:1000px;display:flex;justify-content:center;gap:0 24px;direction:rtl;white-space:nowrap}
#tag .w{font-size:96px}
#uline{position:absolute;height:9px;border-radius:5px;background:var(--acc);transform-origin:100% 50%;transform:scaleX(0)}
#url{position:absolute;left:0;right:0;top:1190px;text-align:center;font:500 34px Inter;color:#8a8984;opacity:0}
#grain{position:absolute;inset:0;z-index:90;pointer-events:none;opacity:.045;mix-blend-mode:multiply;
 background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.4 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}
#vig{position:absolute;inset:0;z-index:89;pointer-events:none;background:radial-gradient(120% 80% at 50% 50%,transparent 60%,rgba(0,0,0,.07))}
</style>
</head>
<body>
<div id="stage"><div id="shake">
  <div id="bgdots"></div><div id="bgglow"></div><div id="accglow"></div><div id="endbg"></div>
  <div id="cam"><div id="world"><div id="win">
    <div class="wa" id="topbar"></div>
    <div class="wa" id="side"></div>
    <div class="wa" id="ptitle">إطلاق الموقع</div>
    <!-- landing targets: one block per chaos item; ids referenced in IT[].block -->
    <div class="wa block" id="bA" style="top:500px">نص الفكرة يهبط هنا</div>
    <div class="wa block" id="bB" style="top:620px">ملف يهبط هنا</div>
  </div><div id="winfade"></div></div></div>
  <div id="chaos">
    <div class="item" id="cA" style="width:380px;height:110px">ملاحظة</div>
    <div class="item" id="cB" style="width:380px;height:110px">ملف PDF</div>
    <div class="item" id="hero"><div class="ring"></div><div class="chrome"></div><div class="tt">إطلاق الموقع</div></div>
  </div>
  <div id="cap"></div>
  <div id="end"><img id="logo" src="logo.png" onerror="this.style.display='none'"><div id="wmwrap"><div id="wm">Product</div></div><div id="tag"></div><div id="uline"></div><div id="url">product.com</div></div>
  <svg id="cursor" viewBox="0 0 32 32"><path d="M5 3l20 12.5-9 1.6-4.6 8.4z" fill="#111" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg>
</div><div id="vig"></div><div id="grain"></div></div>
<script>
// ===================== ENGINE (keep) =====================
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), seg=(t,a,b)=>clamp((t-a)/(b-a)), lerp=(a,b,p)=>a+(b-a)*p;
const eOutC=p=>1-Math.pow(1-p,3), eOutQ=p=>1-Math.pow(1-p,5), eInC=p=>p*p*p;
const eInOutC=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2, eInOutQ=p=>p<.5?16*Math.pow(p,5):1-Math.pow(-2*p+2,5)/2;
const eOutBack=(p,s=1.7)=>1+(s+1)*Math.pow(p-1,3)+s*Math.pow(p-1,2);
const $=id=>document.getElementById(id);
const nz=(t,i)=>Math.sin(t*1.7+i*12.9)*.5+Math.sin(t*2.9+i*4.1)*.3+Math.sin(t*5.3+i*7.7)*.2;

// ---- captions: word-by-word blur/rise; `times` = explicit per-word start (sync to actions) ----
const CAPS=[
 {a:0.12,b:1.70,lines:[["ملاحظة","هون…"]]},
 {a:1.76,b:3.88,lines:[["وملفات","بكل","مكان."]]},
 {a:4.15,b:6.90,lines:[["كل","مشروع"],["بيبدأ","بفكرة…"]],acc:["بفكرة…"]},
 {a:7.05,b:11.25,lines:[["بس","كيف","بتجمع"],["كل","تفاصيلها؟"]]},
];
let capIdx=-1,capWords=[];
function renderCap(t){
  let i=-1; CAPS.forEach((c,k)=>{ if(t>=c.a-0.01&&t<c.b+0.3) i=k; });
  if(i!==capIdx){capIdx=i; const el=$('cap'); el.innerHTML=''; capWords=[];
    if(i>=0) CAPS[i].lines.forEach(line=>{const d=document.createElement('div'); d.className='capline';
      line.forEach(w=>{const s=document.createElement('span'); s.className='w'+((CAPS[i].acc||[]).includes(w)?' acc':''); s.textContent=w; d.appendChild(s); capWords.push(s);}); el.appendChild(d);});}
  if(i<0) return; const c=CAPS[i], pout=seg(t,c.b,c.b+0.28);
  capWords.forEach((w,k)=>{const st=c.times?c.times[k]:c.a+k*0.085, p=seg(t,st,st+0.5), e=eOutQ(p);
    w.style.opacity=clamp(p*2.2)*(1-pout);
    w.style.transform=`translateY(${lerp(56,0,e)-eInC(pout)*36}px) scale(${lerp(1.12,1,e)})`;
    const bl=lerp(16,0,eOutC(p))+pout*10; w.style.filter=bl>.05?`blur(${bl}px)`:'none';});
}

// ---- camera: world point (fx,fy) -> canvas (px,py), scale s, tilt rx/ry (deg). Keys are eased; s in log space ----
const CK=[
 {t:7.0, fx:880,fy:690, px:540,py:1185,s:0.97,rx:0,ry:0},
 {t:11.25,fx:880,fy:700,px:540,py:1185,s:1.02,rx:0,ry:0},
 {t:13.0,fx:700,fy:990, px:540,py:1150,s:0.585,rx:16,ry:-15},   // pull-back reveal
 {t:15.0,fx:700,fy:990, px:540,py:1140,s:0.62,rx:12,ry:-9},
 {t:15.85,fx:700,fy:990,px:350,py:810,s:0.112,rx:0,ry:0},       // collapse into logo
];
function cam(t){
  if(t<=CK[0].t) return {...CK[0]};
  for(let i=0;i<CK.length-1;i++){const A=CK[i],B=CK[i+1]; if(t<=B.t){const p=eInOutC(seg(t,A.t,B.t)), o={};
    for(const k of ['fx','fy','px','py','rx','ry']) o[k]=lerp(A[k],B[k],p);
    o.s=Math.exp(lerp(Math.log(A.s),Math.log(B.s),p)); return o;}}
  return {...CK[CK.length-1]};
}
const proj=(c,wx,wy)=>[c.px+c.s*(wx-c.fx), c.py+c.s*(wy-c.fy)]; // valid while rx=ry=0

// ---- chaos items: enter (tin) -> drift -> shake -> recede (blur) -> push to edges -> fly to world target (fa..fb) ----
const IT=[
 {id:'cA',w:380,h:110,x:300,y:700, r:-7,fx:-420,fy:620, fr:-30,tin:0.18,tgt:[1060,530],tw:540,fa:8.6,fb:9.3,arc:-120,block:'bA',drag:true},
 {id:'cB',w:380,h:110,x:760,y:1300,r:5, fx:1500,fy:1500,fr:25, tin:0.95,tgt:[1100,650],tw:420,fa:9.1,fb:9.8,arc:90, block:'bB'},
];
IT.forEach((o,i)=>{o.el=$(o.id);o.i=i;});
const CEN=[540,1060];
function chaosBase(o,t){
  const pe=seg(t,o.tin,o.tin+0.62), eb=eOutBack(pe,1.25);
  let x=lerp(o.fx,o.x,eb), y=lerp(o.fy,o.y,eb), r=lerp(o.fr,o.r,eOutC(pe)), sc=lerp(.7,1,eOutBack(pe,2.2)), op=seg(t,o.tin,o.tin+.12), bl=0;
  const amp=clamp((t-o.tin-0.4)/1.0); x+=Math.sin(t*0.9+o.i*1.7)*7*amp; y+=Math.cos(t*0.75+o.i*2.3)*9*amp; r+=Math.sin(t*0.6+o.i)*1.1*amp;
  const sh=seg(t,2.85,3.6)*(1-seg(t,3.85,4.1)); x+=nz(t*9,o.i)*7*sh; y+=nz(t*9,o.i+5)*7*sh; r+=nz(t*7,o.i+9)*1.8*sh;
  const rp=eInOutC(seg(t,3.95,4.85)); x+=(x-CEN[0])*0.22*rp; y+=(y-CEN[1])*0.22*rp; sc*=lerp(1,.84,rp); bl+=14*rp; op*=lerp(1,.4,rp);
  const qp=eInOutC(seg(t,7.0,7.9))*(o.drag?0.25:1); x+=(x-CEN[0])*0.38*qp; y+=(y-CEN[1])*0.30*qp; sc*=lerp(1,.9,qp); bl+=6*qp; op*=lerp(1,.75,qp);
  return {x,y,r,sc,op,bl};
}
function chaosState(o,t,c){
  let s=chaosBase(o,t);
  if(o.drag){const hp=eOutC(seg(t,o.fa-0.24,o.fa)); s.bl*=(1-hp); s.op=lerp(s.op,1,hp); s.sc*=lerp(1,1.06,hp);}
  if(t>=o.fa){const raw=seg(t,o.fa,o.fb), fp=o.drag?eInOutC(raw):eInOutQ(raw), T=proj(c,o.tgt[0],o.tgt[1]), ts=o.tw*c.s/o.w;
    const dx=T[0]-s.x, dy=T[1]-s.y, L=Math.hypot(dx,dy)||1, arc=Math.sin(Math.PI*fp)*o.arc;
    s.x=lerp(s.x,T[0],fp)+(-dy/L)*arc; s.y=lerp(s.y,T[1],fp)+(dx/L)*arc; s.sc=lerp(s.sc,ts,fp); s.r=lerp(s.r,0,eOutC(raw));
    s.bl*=1-seg(raw,0,.35); s.op=lerp(s.op,1,seg(raw,0,.3))*(1-seg(raw,.8,1));}
  return s;
}
function applyItem(o,s){o.el.style.transform=`translate(${s.x-o.w/2}px,${s.y-o.h/2}px) rotate(${s.r}deg) scale(${s.sc})`;
  o.el.style.opacity=s.op; o.el.style.filter=s.bl>.1?`blur(${s.bl}px)`:'none'; o.el.style.visibility=s.op<.003?'hidden':'visible';}
function rev(el,p,dy=14){el.style.opacity=p; el.style.transform=p<1?`translateY(${(1-eOutC(p))*dy}px)`:'none';}

// ---- hero card (the ONE accent element): pops in, takes center, then becomes the page title ----
const HERO={el:$('hero'),w:470,h:170,ANCHOR:[195,10]}; // ANCHOR = title-text right/middle relative to card center (measure!)
function hero(t,c){
  const pe=seg(t,2.62,3.3); let x=540, y=lerp(2150,1190,eOutBack(pe,1.1)), r=lerp(14,-3,eOutC(pe)), sc=lerp(.6,1,eOutBack(pe,1.8)), op=seg(t,2.62,2.72);
  const cp=eInOutQ(seg(t,3.95,5.0)); x=lerp(x,540,cp); y=lerp(y,1060,cp); r=lerp(r,0,cp); sc=lerp(sc,1.62,cp); sc*=lerp(1,1.07,eInOutC(seg(t,5.0,7.05)));
  let chrome=1, glow=eOutC(seg(t,4.3,5.4));
  if(t>=7.1){const fp=eInOutQ(seg(t,7.1,7.9)), T=proj(c,1330,402), ts=78*c.s/47;
    x=lerp(x,T[0]-HERO.ANCHOR[0]*ts,fp); y=lerp(y,T[1]-HERO.ANCHOR[1]*ts,fp); sc=lerp(sc,ts,fp);
    chrome=1-seg(t,7.35,7.75); glow*=1-seg(t,7.1,7.6); op*=1-seg(t,7.88,7.99);}
  HERO.el.style.transform=`translate(${x-HERO.w/2}px,${y-HERO.h/2}px) rotate(${r}deg) scale(${sc})`; HERO.el.style.opacity=op;
  HERO.el.querySelector('.chrome').style.opacity=chrome; HERO.el.querySelector('.ring').style.opacity=glow*.9*chrome; $('accglow').style.opacity=glow*.9;
}

// ---- page: window opens from the title rect (clip-path), blocks reveal when their item lands ----
function page(t,c){
  const show=t>=7.45; $('world').style.display=show?'block':'none'; if(!show) return;
  const rp=eInOutQ(seg(t,7.6,8.4)), ins=[lerp(338,0,rp),lerp(60,0,rp),lerp(1520,0,rp),lerp(880,0,rp)];
  $('win').style.clipPath=rp<1?`inset(${ins[0]}px ${ins[1]}px ${ins[2]}px ${ins[3]}px round ${lerp(16,26,rp)}px)`:'none';
  $('ptitle').style.opacity=seg(t,7.84,7.95);
  $('world').style.transform=`translate(${c.px}px,${c.py}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) scale(${c.s}) translate(${-c.fx}px,${-c.fy}px)`;
  IT.forEach(o=>rev($(o.block),seg(t,o.fb-0.16,o.fb+0.12)));
  // collapse into logo
  $('winfade').style.opacity=seg(t,15.1,15.6); $('win').style.borderRadius=lerp(26,300,eInC(seg(t,15.0,15.85)))+'px'; $('world').style.opacity=1-seg(t,15.72,15.92);
}

// ---- cursor: piecewise path; grab point follows the dragged element ----
function cursor(t,c){
  let x=1020,y=1800,op=0,pr=0; const d=IT[0];
  if(t>=d.fa-0.4&&t<d.fb+1.6){ op=seg(t,d.fa-0.4,d.fa-0.25)*(1-seg(t,d.fb+1.2,d.fb+1.5));
    const g=s=>[s.x-60*s.sc,s.y-10*s.sc];
    if(t<d.fa-0.05){const p=eInOutC(seg(t,d.fa-0.4,d.fa-0.05)), G=g(chaosState(d,d.fa,c)); x=lerp(1040,G[0],p); y=lerp(1820,G[1],p);}
    else if(t<d.fb){[x,y]=g(chaosState(d,t,c));}
    else {const G=g(chaosState(d,d.fb-0.001,c)), p=eInOutC(seg(t,d.fb+0.05,d.fb+0.7)); x=lerp(G[0],930,p); y=lerp(G[1],1640,p);}
    pr=seg(t,d.fa-0.08,d.fa)*(1-seg(t,d.fb-0.02,d.fb+0.06));}
  $('cursor').style.opacity=op; $('cursor').style.transform=`translate(${x-8}px,${y-6}px) scale(${1-pr*0.14})`;
}

// ---- end card: logo pop, wordmark wipe, tagline words, accent underline under last word ----
const TAG=["خلّي","فكرتك","تاخد","شكل."], T0=15.62;
TAG.forEach(w=>{const s=document.createElement('span'); s.className='w'; s.textContent=w; $('tag').appendChild(s);});
let ulSet=false;
function endcard(t){
  $('endbg').style.opacity=eInOutC(seg(t,T0-0.5,T0+0.1));
  const lp=seg(t,T0,T0+0.58); $('logo').style.opacity=seg(t,T0,T0+0.18); $('logo').style.transform=`scale(${lerp(.55,1,eOutBack(lp,2.2))}) rotate(${lerp(-10,0,eOutC(lp))}deg)`;
  const wp=eOutQ(seg(t,T0+0.33,T0+0.93)); $('wm').style.opacity=seg(t,T0+0.33,T0+0.48); $('wm').style.transform=`translateX(${lerp(-200,0,wp)}px)`; $('wm').style.filter=wp<1?`blur(${(1-wp)*8}px)`:'none';
  const words=document.querySelectorAll('#tag .w');
  words.forEach((w,k)=>{const st=T0+0.68+k*0.12, p=seg(t,st,st+0.5), e=eOutQ(p); w.style.opacity=clamp(p*2.2); w.style.transform=`translateY(${lerp(50,0,e)}px) scale(${lerp(1.12,1,e)})`; w.style.filter=p<1?`blur(${lerp(14,0,eOutC(p))}px)`:'none';});
  if(!ulSet&&t>=T0){const r=words[words.length-1].getBoundingClientRect(), u=$('uline'); u.style.left=(r.left+4)+'px'; u.style.width=(r.width-8)+'px'; u.style.top=(1000+r.height-6)+'px'; ulSet=true;}
  $('uline').style.transform=`scaleX(${eInOutC(seg(t,T0+1.4,T0+1.85))})`;
  const up=seg(t,T0+1.55,T0+2.0); $('url').style.opacity=up; $('url').style.transform=`translateY(${(1-eOutC(up))*14}px)`;
  $('end').style.transform=`scale(${lerp(1,1.03,seg(t,T0,T0+2.4))})`;
}

// ---- master: everything is a pure function of t ----
function render(t){
  const c=cam(t), sh=seg(t,2.9,3.6)*(1-seg(t,3.85,4.05));
  $('shake').style.transform=`translate(${nz(t*14,1)*6*sh}px,${nz(t*14,2)*6*sh}px)`;
  $('bgdots').style.transform=`translate(${-t*6}px,${-t*10}px)`; $('bgdots').style.opacity=1-seg(t,T0-0.6,T0);
  IT.forEach(o=>applyItem(o,chaosState(o,t,c)));
  hero(t,c); page(t,c); cursor(t,c); renderCap(t); endcard(t);
}
window.render=render;
window.ready=document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.complete?1:new Promise(r=>{i.onload=r;i.onerror=r;}))));
render(0);
</script>
</body>
</html>
```

## 5. QA before the full render
```bash
python3 render.py stills stills 0.6,2.0,3.3,5.5,7.5,8.5,9.8,11.2,12.9,14.4,15.7,16.8,19.0,21.0,22.5,24.8
python3 -c "from PIL import Image;import glob;f=sorted(glob.glob('stills/t*.png'));s=Image.new('RGB',(270*8,480*2),'white')
[s.paste(Image.open(p).resize((270,480)),((i%8)*270,(i//8)*480)) for i,p in enumerate(f)];s.save('stills/sheet.png')"
```
Read the sheet, then full-res frames for every transition. Known bugs to check:
- Caption overlapping the window top or a moving camera → move `#cap` up / camera `py` down / start the caption after the camera settles.
- **Cumulative style bugs**: never multiply a style by its own previous value (`el.style.opacity *= …`) unless you reset it every frame — render must be a pure function of t.
- Doubled text on crossfades → measure both rects in a probe: `render(t); el.getBoundingClientRect()`.
- Pills overlapping names in board cards → taller cards.
- Fragments flying too large (scale >2) and covering the page → reduce target `tw`.
- Arabic: one word per span (shaping), `direction:rtl`, `white-space:nowrap`.

## 6. Logo from footage (placeholder only)
```python
from PIL import Image, ImageFilter; import numpy as np
im=Image.open('ui_full.png').convert('L'); c=im.crop((x0,y0,x1,y1))           # tight crop around the logo
big=c.resize((704,704),Image.BICUBIC).filter(ImageFilter.GaussianBlur(2.2))
d=1-np.asarray(big)/255; d=1/(1+np.exp(-(d-0.5)*14)); d=(d-d.min())/(d.max()-d.min()); d[d<0.04]=0
rgba=np.zeros((704,704,4),np.uint8); rgba[...,:3]=17; rgba[...,3]=(d*255).astype(np.uint8)
Image.fromarray(rgba).save('proj/logo.png')
```
Works for a dark mark on a light background. Always tell the user to send the official SVG for a crisp version.

## 7. Render frames (60 fps, 2 workers, ~4–6 min for 25 s on 2 CPUs)
```python
import sys, os, asyncio
from playwright.async_api import async_playwright

PROJ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'proj', 'index.html')

async def worker(times, outdir, fmt):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--disable-gpu-vsync', '--font-render-hinting=none'])
        pg = await b.new_page(viewport={'width': 1080, 'height': 1920}, device_scale_factor=1)
        msgs = []
        pg.on('console', lambda m: msgs.append(m.text))
        pg.on('pageerror', lambda e: msgs.append('ERR ' + str(e)))
        await pg.goto('file://' + PROJ)
        await pg.evaluate('window.ready')
        await pg.wait_for_timeout(300)
        for name, t in times:
            await pg.evaluate(f'render({t})')
            await pg.screenshot(path=os.path.join(outdir, name), type=fmt, **({'quality': 96} if fmt == 'jpeg' else {}))
        for m in msgs: print(m)
        await b.close()

async def main():
    mode = sys.argv[1]
    outdir = sys.argv[2]
    os.makedirs(outdir, exist_ok=True)
    if mode == 'stills':
        ts = [float(x) for x in sys.argv[3].split(',')]
        await worker([(f't{t:05.2f}.png', t) for t in ts], outdir, 'png')
    else:
        fps = int(sys.argv[3]); dur = float(sys.argv[4]); nw = int(sys.argv[5]); wi = int(sys.argv[6])
        n = int(round(fps * dur))
        a0=int(os.environ.get('A',0)); a1=int(os.environ.get('B',n))
        frames = [(f'f{i:05d}.jpg', i / fps) for i in range(a0,a1) if i % nw == wi]
        await worker(frames, outdir, 'jpeg')

asyncio.run(main())
```
```bash
mkdir -p frames60
for w in 0 1; do python3 render.py video frames60 60 25 2 $w & done; wait
# partial re-render after a fix (frame range):  A=1075 B=1260 python3 render.py video frames60 60 25 2 0 & ... 1 & wait
```
Start the full render in the background, and build the audio while it runs.

## 8. Sound (`audio.py <duration>` → `mix.wav`)
Synthesized, so there are no licensing issues: music sections (tension plucks + clock → breath pads + riser → groove kick/hats/arp F-Am-Bb-C at 120 BPM → calm pads → final Fmaj9 hit) plus SFX for every on-screen action (entrance pings, recede swell, riser, page-open thump, cursor clicks, drag whooshes, ascending landing pops, success chime, pull-back whoosh, logo hit). **Edit only the section/event times so they match the HTML timeline.**
```python
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 48000
import sys
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 25.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
music = np.zeros((N, 2))
sfx = np.zeros((N, 2))

def add(buf, sig, t, pan=0.0, gain=1.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[:N - i]
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    if sig.ndim == 1:
        buf[i:i + len(sig), 0] += sig * gain * l * 1.414
        buf[i:i + len(sig), 1] += sig * gain * r * 1.414
    else:
        buf[i:i + len(sig)] += sig * gain

def tt(d): return np.arange(int(d * SR)) / SR
def hz(n): return 440 * 2 ** ((n - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)

# ---------- instruments ----------
def pluck(f, d=0.9, bright=1.0):
    t = tt(d); s = np.zeros_like(t)
    for k in range(1, 7):
        s += np.sin(2 * np.pi * f * k * t) * (1 / k ** 1.6) * np.exp(-t * (3.5 + k * 2.5 / bright))
    s *= np.minimum(1, t / 0.004)
    return s * 0.5

def pad(freqs, d, att=0.6, rel=0.8, cut=1400):
    t = tt(d); s = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0, 0.11):
            ff = f * 2 ** (det / 12)
            ph = rng.uniform(0, 2 * np.pi)
            for k in range(1, 12):
                s += np.sin(2 * np.pi * ff * k * t + ph * k) / k
    s = lp(s, cut, 2)
    env = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel)
    return s * env / (len(freqs) * 6)

def kick(g=1.0):
    t = tt(0.45)
    f = 42 + 80 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 7.5)
    s += hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 300) * 0.15
    return s * g

def hat(g=1.0, d=0.05):
    t = tt(0.12)
    return hp(rng.standard_normal(len(t)), 7000, 4) * np.exp(-t / d * 3) * 0.25 * g

def ping(f, d=0.6):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 18) \
        + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 30)
    return s * np.minimum(1, t / 0.002) * 0.45

def pop(f, d=0.35):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 16) + 0.3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 45)
    return s * np.minimum(1, t / 0.001) * 0.5

def click(g=1.0):
    t = tt(0.04)
    s = bp(rng.standard_normal(len(t)), 1800, 5000) * np.exp(-t * 260) * 0.6
    s += np.sin(2 * np.pi * 1400 * t) * np.exp(-t * 200) * 0.3
    return s * g

def sweep_noise(d, f0, f1, env, q=0.6):
    """noise with a band-pass center moving f0->f1 (log), overlap-add chunks"""
    n = int(d * SR); x = rng.standard_normal(n + 4096)
    out = np.zeros(n + 4096); hop = 512; win = np.hanning(1024)
    for i in range(0, n, hop):
        p = i / max(1, n)
        fc = f0 * (f1 / f0) ** p
        lo, hi = max(40, fc * (1 - q / 2)), min(SR / 2 - 100, fc * (1 + q / 2))
        seg = bp(x[i:i + 1024], lo, hi, 2) * win
        out[i:i + 1024] += seg
    out = out[:n]
    tn = np.linspace(0, 1, n)
    return out * env(tn) / (np.max(np.abs(out)) + 1e-9)

def whoosh(d=0.6, f0=400, f1=3000, g=0.5, shape=None):
    env = shape or (lambda p: np.sin(np.pi * p) ** 1.5)
    return sweep_noise(d, f0, f1, env) * g

def thump(g=1.0):
    t = tt(0.5); f = 55 + 60 * np.exp(-t * 20)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * g

def stereo_reverb(x, secs=1.6, wet=0.22):
    n = int(secs * SR); t = np.arange(n) / SR
    out = np.zeros_like(x)
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-t * 4.2)
        ir = lp(ir, 5000)
        ir[:int(0.012 * SR)] = 0
        ir /= np.sqrt(np.sum(ir ** 2))
        out[:, ch] = fftconvolve(x[:, ch], ir)[:len(x)]
    return x + out * wet

# ================= EDIT FROM HERE (all times in seconds, synced to the HTML timeline) =================
BPM = 120; B = 60 / BPM
# --- MUSIC SECTIONS: tension -> breath -> groove -> calm -> final chord ---
TENSION = (0.0, 3.95)    # muted D-minor plucks + accelerating clock ticks
BREATH  = (3.95, 7.0)    # pads only (under the "every project starts with an idea" beat)
GROOVE  = (7.0, 18.0)    # kick + offbeat hats + arpeggio (product demo)
CALM    = (18.0, 22.6)   # pads, sparse plucks (pull-back reveal)
FINAL   = 22.6           # Fmaj9 hit on the logo

pat = [50, 50, 57, 50, 53, 50, 57, 60]
i = 0
while i * B / 2 < TENSION[1] - 0.05:
    add(music, lp(pluck(hz(pat[i % 8]), 0.35, 0.6), 2200), i * B / 2, pan=(-0.3 if i % 2 else 0.3), gain=0.55); i += 1
add(music, pad([hz(38), hz(50)], TENSION[1], att=1.5, rel=0.2, cut=500), 0.0, gain=0.6)
tk = TENSION[1] - 2.0
while tk < TENSION[1] - 0.05:
    add(music, hat(0.9, 0.02), tk, pan=0.2); tk += max(0.07, 0.25 - (tk - (TENSION[1] - 2.0)) * 0.09)
h = (BREATH[1] - BREATH[0]) / 2
add(music, pad([hz(50), hz(57), hz(64), hz(65)], h + 0.2, att=0.5, rel=0.6, cut=1100), BREATH[0], gain=1.0)
add(music, pad([hz(46), hz(58), hz(62), hz(65), hz(69)], h + 0.2, att=0.6, rel=0.3, cut=1500), BREATH[0] + h, gain=1.0)
PROG = [(41, [65, 69, 72, 76]), (45, [64, 67, 69, 72]), (46, [62, 65, 69, 74]), (48, [64, 67, 69, 72])]  # F Am Bb C
st = GROOVE[0]; k = 0
while st < GROOVE[1] - 0.01:
    bass, ar = PROG[k % 4]; dur = min(2.0, GROOVE[1] - st)
    add(music, pad([hz(bass + 12)] + [hz(n) for n in ar[:3]], dur + 0.4, att=0.15, rel=0.4, cut=1300), st, gain=0.55)
    add(music, lp(pluck(hz(bass), 1.6, 0.5), 600) * 1.4, st, gain=0.8)
    for j, q in enumerate([0, 2, 1, 3, 2, 1, 3, 2]):
        if st + j * B / 2 < GROOVE[1]: add(music, pluck(hz(ar[q] + 12), 0.5, 1.0), st + j * B / 2, pan=(-0.35 if j % 2 else 0.35), gain=0.32)
    st += 2.0; k += 1
b = GROOVE[0]
while b < GROOVE[1] - 0.01:
    add(music, kick(0.75), b); add(music, hat(0.6), b + B / 2, pan=0.25); b += B
h = (CALM[1] - CALM[0]) / 2
add(music, pad([hz(46), hz(58), hz(62), hz(65), hz(69)], h + 0.3, att=0.4, rel=0.8, cut=1600), CALM[0], gain=1.0)
add(music, pad([hz(48), hz(60), hz(64), hz(67), hz(72)], h + 0.5, att=0.6, rel=1.0, cut=1600), CALM[0] + h, gain=1.0)
for j, n in enumerate([77, 74, 72, 69, 72, 76, 79, 76]):
    if CALM[0] + j * B < CALM[1]: add(music, pluck(hz(n), 0.9, 0.8), CALM[0] + j * B, pan=(-0.4 if j % 2 else 0.4), gain=0.22)
add(music, pad([hz(41), hz(53), hz(60), hz(64), hz(67), hz(69)], DUR - FINAL, att=0.03, rel=1.8, cut=2400), FINAL, gain=1.25)
for j, n in enumerate([65, 69, 72, 76, 79, 84]):
    add(music, pluck(hz(n + 12), 1.6, 1.2), FINAL + 0.02 + j * 0.06, pan=-0.5 + j * 0.2, gain=0.3)
add(music, lp(pluck(hz(29), 2.2, 0.4), 300) * 2, FINAL, gain=0.9)

# --- SFX EVENTS: one line per on-screen action. Types: ping(midi) pop(midi) click whoosh(d,f0,f1,g) swell_down riser(d) thump(g) chime ---
ENTRIES = [(0.18, -0.6), (0.55, -0.5), (0.95, 0.6), (1.30, -0.4), (1.78, 0.5), (2.02, -0.6), (2.24, 0.6), (2.44, 0.3)]  # chaos card entrances (tin, pan)
LANDINGS = [9.7, 9.9, 10.1, 10.3, 10.5, 10.7, 10.95]   # item lands in page (fb) -> ascending pops
CLICKS = [8.15, 8.98, 13.88, 15.22]                     # cursor press/release/click
DRAGS = [(8.2, 0.75), (15.28, 0.9)]                     # (start, dur)
SUCCESS = 16.22                                          # task -> done
EVENTS = [  # (time, kind, params)
    (2.85, 'thump', 0.5), (3.93, 'swell_down', None), (3.95, 'thump', 0.7), (5.6, 'riser', 1.45),
    (7.08, 'whoosh', (0.8, 600, 3500, 0.35)), (7.95, 'thump', 0.6), (7.95, 'pop', 81),
    (11.3, 'whoosh', (1.0, 300, 1800, 0.3)), (13.98, 'whoosh', (0.8, 800, 4000, 0.25)), (16.17, 'thump', 0.5),
    (17.95, 'pullback', 2.0), (21.42, 'riser', 1.2), (22.62, 'thump', 1.0), (22.62, 'logo', None),
]
notes = [88, 91, 84, 93, 86, 89, 95, 90]
for k, (t0, pn) in enumerate(ENTRIES):
    add(sfx, whoosh(0.28, 900, 4000, 0.18), t0 - 0.05, pan=pn); add(sfx, ping(hz(notes[k % 8])), t0 + 0.14, pan=pn, gain=0.55)
if ENTRIES:  # notification flurry before the recede
    tk = TENSION[1] - 1.05; k = 0
    while tk < TENSION[1] - 0.1:
        add(sfx, ping(hz([96, 91, 98, 93, 100][k % 5]), 0.3), tk, pan=float(rng.uniform(-0.8, 0.8)), gain=0.22 + 0.15 * (tk - TENSION[1] + 1.05))
        tk += max(0.06, 0.2 - (tk - TENSION[1] + 1.05) * 0.15); k += 1
for k, t0 in enumerate(LANDINGS):
    add(sfx, whoosh(0.4, 700, 3000, 0.10), t0 - 0.45, pan=float(rng.uniform(-0.5, 0.5)))
    add(sfx, pop(hz([81, 84, 86, 88, 91, 93, 96, 98][k % 8])), t0 - 0.05, gain=0.5)
for t0 in CLICKS: add(sfx, click(1.0), t0, pan=0.3)
for t0, d in DRAGS: add(sfx, whoosh(d, 450, 2400, 0.25), t0, pan=0.2)
if SUCCESS: add(sfx, ping(hz(84), 0.9), SUCCESS, gain=0.45); add(sfx, ping(hz(91), 1.0), SUCCESS + 0.1, gain=0.45)
for t0, kind, p in EVENTS:
    if kind == 'thump': add(sfx, thump(p), t0)
    elif kind == 'pop': add(sfx, pop(hz(p)), t0, gain=0.45)
    elif kind == 'whoosh': add(sfx, whoosh(*p), t0)
    elif kind == 'swell_down': add(sfx, whoosh(1.0, 5000, 300, 0.45, lambda q: np.exp(-q * 3) * np.minimum(1, q * 30)), t0)
    elif kind == 'riser':
        add(sfx, whoosh(p, 300, 7000, 0.4, lambda q: q ** 2.2 * np.minimum(1, (1 - q) * 40)), t0)
        tr = tt(p); f = 200 * 2 ** (tr / p * 2)
        add(sfx, np.sin(2 * np.pi * np.cumsum(f) / SR) * (tr / p) ** 2 * 0.08 * np.minimum(1, (p - tr) * 40), t0)
    elif kind == 'pullback': add(sfx, whoosh(p, 2500, 250, 0.35, lambda q: np.sin(np.pi * q) ** 1.2), t0)
    elif kind == 'logo': add(sfx, ping(hz(89), 1.6), t0, gain=0.4); add(sfx, ping(hz(96), 1.6), t0 + 0.04, gain=0.3)

# ================= MIX (keep) =================
music = stereo_reverb(music, 1.8, 0.28); sfx = stereo_reverb(sfx, 1.2, 0.18)
music /= np.max(np.abs(music)) + 1e-9; sfx /= np.max(np.abs(sfx)) + 1e-9
mix = music * 0.42 + sfx * 0.75
fi = int(0.02 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]
fo = int(0.8 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
mix = np.tanh(mix * 1.3) / np.tanh(1.3); mix /= np.max(np.abs(mix)) / 0.89
wavfile.write('mix.wav', SR, (mix * 32767).astype(np.int16)); print('mix.wav', mix.shape)
```
Check loudness with `ffmpeg -i mix.wav -af loudnorm=print_format=summary -f null -`.

## 9. Encode + deliver
```bash
ffmpeg -y -framerate 60 -i frames60/f%05d.jpg -i mix.wav -af "loudnorm=I=-14:TP=-1:LRA=11" \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -profile:v high -movflags +faststart \
  -c:a aac -b:a 256k -ar 48000 -shortest out/<Product>_Motion_1080x1920.mp4
ffmpeg -v error -y -i out/<file>.mp4 -vf "fps=2,scale=216:384,tile=10x5" -frames:v 1 out/check_sheet.jpg   # final review
```
Review the final contact sheet (especially camera moves under captions), fix, re-render only the affected frame range, then re-encode. Send the MP4 with SendUserFile. In the reply, cover: the beat summary (1 line each), the logo placeholder note, and an optional music-generation prompt in case the user wants to replace the synth bed:
> Minimal modern tech commercial music, 120 BPM, <dur> seconds. 0–4s tense muted plucks and ticking clock; 4–7s airy pad with rising swell; 7–18s light four-on-the-floor kick, soft plucky arpeggios in F major, optimistic; 18–22s calm, drums out, warm pads; final soft hit with shimmering Fmaj9 chord, fade. No vocals.

Offer other aspect ratios: for 4:5 (1080×1350) or 16:9 (1920×1080), change the stage size, caption band, camera `px/py/s`, and chaos rest positions.
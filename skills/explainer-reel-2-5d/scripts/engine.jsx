/* 2.5D Explainer Reel — After Effects build engine (data-driven).
   Run: File > Scripts > Run Script File… with "assets/" next to this file.
   Needs: the caption font installed + Preferences > Type > "South Asian and Middle Eastern" engine. */
(function () {
var PLAN = __PLAN__;
var LOG = [];
function log(s){ LOG.push(s); }
var ROOT = File($.fileName).parent;
var A = ROOT.fsName + "/assets/";
var W = 1080, H = 1920, FPS = PLAN.fps || 30, DUR = PLAN.dur;
var FONT = PLAN.font || "Almarai-ExtraBold", FONT_BIG = PLAN.fontBig || FONT, FONT_SYM = PLAN.fontSym || "Arial-BoldMT";
var WHITE=[1,1,1], BLACK=[0,0,0], FONTWARN={};
function HX(h){ h=String(h).replace("#",""); return [parseInt(h.substr(0,2),16)/255,parseInt(h.substr(2,2),16)/255,parseInt(h.substr(4,2),16)/255]; }
var TH = PLAN.theme || {}; var ACC = HX(TH.accent || "#f4f8ff"), TXT = HX(TH.text || "#ffffff");
function isAr(s){ return /[\u0600-\u06FF]/.test(s); }
var CAMD = 2000;

app.beginUndoGroup("Build " + PLAN.title);
try{ if(app.project) app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES); }catch(e){}
var P = app.newProject();
var fA = P.items.addFolder("01_Assets"), fS = P.items.addFolder("02_Scenes");

/* ---------- helpers ---------- */
var I = {};
function imp(n){
  if(I[n]) return I[n];
  var f = new File(A + n);
  if(!f.exists){ log("MISSING asset: " + n); return null; }
  var it = P.importFile(new ImportOptions(f)); it.parentFolder = fA; I[n] = it; return it;
}
function img(key){ return imp(key.indexOf(".") > 0 ? key : key + ".png"); }
function TR(L){ return L.property("ADBE Transform Group"); }
function dims(p){ var t=p.propertyValueType; if(t==PropertyValueType.TwoD||t==PropertyValueType.TwoD_SPATIAL) return 2; if(t==PropertyValueType.ThreeD||t==PropertyValueType.ThreeD_SPATIAL) return 3; return 1; }
function easeArr(p,inf){ var n=(p.propertyValueType==PropertyValueType.TwoD_SPATIAL||p.propertyValueType==PropertyValueType.ThreeD_SPATIAL)?1:dims(p); var a=[]; for(var i=0;i<n;i++) a.push(new KeyframeEase(0,inf)); return a; }
/* KK(prop, [[t, value, inInfluence, outInfluence], ...])  — per-key easing (75/75 = smooth) */
function KK(p, keys){
  if(!p || !keys || !keys.length) return;
  for(var i=0;i<keys.length;i++) p.setValueAtTime(keys[i][0], keys[i][1]);
  for(var i=0;i<keys.length;i++){
    try{ var j = p.nearestKeyIndex(keys[i][0]);
      var a = keys[i].length>2 ? keys[i][2] : 75, b = keys[i].length>3 ? keys[i][3] : 75;
      p.setTemporalEaseAtKey(j, easeArr(p,a), easeArr(p,b)); }catch(e){}
  }
}
/* K(prop, times, values, mode) mode: "io" | "acc" (speeds into last key) | "dec" (fast start, settles) | "lin" */
function K(p, t, v, mode){
  var ks=[]; mode = mode || "io";
  for(var i=0;i<t.length;i++){
    var a=75,b=75;
    if(mode=="acc"){ if(i==0) b=88; if(i==t.length-1) a=8; }
    if(mode=="dec"){ if(i==0) b=8; if(i==t.length-1) a=88; }
    if(mode=="lin"){ a=0.1; b=0.1; }
    ks.push([t[i], v[i], a, b]);
  }
  KK(p, ks);
}
function pairs(p, arr, mode){ if(!arr || !arr.length) return; var t=[],v=[]; for(var i=0;i<arr.length;i++){ t.push(arr[i][0]); v.push(arr[i][1]); } K(p,t,v,mode); }
function fx(L, mn){ try{ return L.property("ADBE Effect Parade").addProperty(mn); }catch(e){ log("effect fail "+mn+": "+e); return null; } }
function setP(eff, mn, v){ if(!eff) return; try{ eff.property(mn).setValue(v); }catch(e){ log("prop fail "+mn+": "+e); } }
function best(L){ try{ L.quality = LayerQuality.BEST; }catch(e){} try{ L.samplingQuality = LayerSamplingQuality.BICUBIC; }catch(e){} }
function glow(L, thr, rad, inten){ var g = fx(L, "ADBE Glo2"); if(!g) return; setP(g,"ADBE Glo2-0002",thr); setP(g,"ADBE Glo2-0003",rad); setP(g,"ADBE Glo2-0004",inten); }
function gblur(L){ var g = fx(L, "ADBE Gaussian Blur 2"); if(g){ try{ g.property("ADBE Gaussian Blur 2-0003").setValue(1);}catch(e){} return g.property("ADBE Gaussian Blur 2-0001"); } return null; }
function txt(c, s, font, size, x, y, col){
  var L = c.layers.addText(s);
  var p = L.property("ADBE Text Properties").property("ADBE Text Document");
  var td = p.value;
  try{ td.resetCharStyle(); }catch(e){}
  td.font = font; td.fontSize = size; td.applyFill = true; td.fillColor = col || TXT; td.applyStroke = false; td.tracking = 0;
  td.justification = ParagraphJustification.CENTER_JUSTIFY;
  if(isAr(s)){ try{ td.direction = ParagraphDirection.DIRECTION_RIGHT_TO_LEFT; }catch(e){} }
  p.setValue(td);
  try{ if(p.value.font != font && !FONTWARN[font]){ FONTWARN[font]=1; log("FONT NOT FOUND: " + font + " (got " + p.value.font + ")"); } }catch(e){}
  TR(L).property("ADBE Position").setValue([x,y]);
  L.name = s.replace(/\r/g," ").substr(0,28);
  return L;
}

/* ---------- scene: comp + 2D bg + one-node camera with DOF + FOCUS null ---------- */
function scene(sc){
  var c = P.items.addComp(sc.id, W, H, 1, DUR, FPS); c.parentFolder = fS;
  c.motionBlur = true; try{ c.shutterAngle = 180; c.motionBlurSamplesPerFrame = 16; c.motionBlurAdaptiveSampleLimit = 128; }catch(e){}
  var bgi = img(sc.bg || "bg_main");
  if(bgi){ var b = c.layers.add(bgi); b.name = "BG"; var bs = 1.05 * Math.max(W/bgi.width, H/bgi.height) * 100; TR(b).property("ADBE Scale").setValue([bs,bs]); best(b); }
  var f = c.layers.addNull(); f.name = "FOCUS"; f.threeDLayer = true; TR(f).property("ADBE Position").setValue([540,960,0]); f.enabled = false;
  var cam = c.layers.addCamera("CAM", [540,960]);
  try{ cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT; }catch(e){ log("autoOrient: "+e); }
  TR(cam).property("ADBE Position").setValue([540,960,-CAMD]);
  var o = cam.property("ADBE Camera Options Group");
  o.property("ADBE Camera Zoom").setValue(CAMD);
  try{
    o.property("ADBE Camera Depth of Field").setValue(1);
    o.property("ADBE Camera Aperture").setValue(sc.aperture || 180);
    o.property("ADBE Camera Blur Level").setValue(100);
    o.property("ADBE Camera Focus Distance").expression = 'thisComp.layer("FOCUS").transform.position[2] - transform.position[2]';
  }catch(e){ log("DOF "+sc.id+": "+e); }
  TR(cam).property("ADBE Position").dimensionsSeparated = true;
  var S = { c:c, cx:TR(cam).property("ADBE Position_0"), cy:TR(cam).property("ADBE Position_1"), cz:TR(cam).property("ADBE Position_2"), fz:TR(f).property("ADBE Position") };
  var cm = sc.cam || {};
  pairs(S.cx, cm.x); pairs(S.cy, cm.y); pairs(S.cz, cm.z);
  var fk = sc.focus || [[0,0]]; var fv=[]; for(var i=0;i<fk.length;i++) fv.push([fk[i][0],[540,960,fk[i][1]]]); pairs(S.fz, fv);
  return S;
}
/* layer: {a, sx,sy,z,h,rot}  (screen space as seen from resting camera)  or {a, world:[x,y,z], wh} */
function layer(S, d){
  var it = img(d.a); if(!it) return null;
  var L = S.c.layers.add(it); L.name = d.name || d.a; L.threeDLayer = true; L.motionBlur = true; best(L);
  if(d.world){
    var s = d.wh / it.height * 100; TR(L).property("ADBE Scale").setValue([s,s,s]);
    TR(L).property("ADBE Position").setValue(d.world);
  } else {
    var z = d.z || 0, k = (CAMD + z) / CAMD, s2 = d.h / it.height * 100 * k;
    TR(L).property("ADBE Scale").setValue([s2,s2,s2]);
    TR(L).property("ADBE Position").setValue([540 + (d.sx-540)*k, 960 + (d.sy-960)*k, z]);
  }
  if(d.rot) TR(L).property("ADBE Rotate Z").setValue(d.rot);
  var base = TR(L).property("ADBE Position").value, bsc = TR(L).property("ADBE Scale").value;
  if(d.pop != null){ var t=d.pop, du=d.popDur||0.45;
    K(TR(L).property("ADBE Scale"), [t, t+du*0.65, t+du], [[0,0,0],[bsc[0]*1.08,bsc[1]*1.08,bsc[2]*1.08], bsc]);
    K(TR(L).property("ADBE Opacity"), [t, t+du*0.4], [0,100]); }
  if(d.out != null){ var o=d.out, od=d.outDur||0.5; var op=TR(L).property("ADBE Opacity");
    op.setValueAtTime(o,100); op.setValueAtTime(o+od,0); }
  if(d.posKeys){ var pk=[]; for(var i=0;i<d.posKeys.length;i++){ var q=d.posKeys[i]; pk.push([q[0],[base[0]+q[1][0], base[1]+q[1][1], base[2]+(q[1][2]||0)]]); } pairs(TR(L).property("ADBE Position"), pk); }
  if(d.rotKeys) pairs(TR(L).property("ADBE Rotate Z"), d.rotKeys);
  if(d.opKeys) pairs(TR(L).property("ADBE Opacity"), d.opKeys);
  if(d.drift != null){ var sd=d.drift, am=d.driftAmp||1;
    if(!d.posKeys) TR(L).property("ADBE Position").expression = "value + [Math.sin(time*0.7+"+sd+")*"+(10*am)+", Math.sin(time*0.9+"+(sd*1.7)+")*"+(16*am)+", Math.cos(time*0.6+"+sd+")*"+(30*am)+"]";
    TR(L).property("ADBE Rotate Z").expression = "value + Math.sin(time*0.5+"+sd+")*"+(3*am); }
  if(d.bob) TR(L).property("ADBE Position").expression = "value + [0, Math.sin(time*1.3+"+d.bob+")*6, 0]";
  return L;
}
/* emblem: glowing ring + glyph (e.g. ؟) */
function emblem(S, e){
  var ring = S.c.layers.addShape(); ring.name = "EMBLEM ring"; ring.threeDLayer = true;
  var g = ring.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
  g.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([e.size||330, e.size||330]);
  var st = g.addProperty("ADBE Vector Graphic - Stroke"); st.property("ADBE Vector Stroke Color").setValue(ACC); st.property("ADBE Vector Stroke Width").setValue(9);
  TR(ring).property("ADBE Position").setValue([540, e.y||900, 0]); glow(ring, 30, 40, 1.6);
  var items=[ring];
  if(e.glyph){ var q = txt(S.c, e.glyph, FONT_BIG, e.glyphSize||230, 540, (e.y||900)+85); q.threeDLayer = true; glow(q, 30, 40, 1.4); items.push(q); }
  for(var i=0;i<items.length;i++){
    var sp = TR(items[i]).property("ADBE Scale");
    K(sp, [e.t, e.t+0.43], [[135,135,135],[100,100,100]], "dec");
    sp.expression = "var p=1+0.025*Math.sin(time*5.2); value*p";
    K(TR(items[i]).property("ADBE Opacity"), [e.t, e.t+0.28], [0, 100]);
  }
}

/* =================== SCENE PRECOMPS =================== */
var SC = [];
for(var si=0; si<PLAN.scenes.length; si++){
  var sc = PLAN.scenes[si];
  try{
    var S = scene(sc); S.def = sc;
    var Ls = sc.layers || [];
    for(var li=0; li<Ls.length; li++){ try{ layer(S, Ls[li]); }catch(e){ log(sc.id+" layer "+Ls[li].a+": "+e+" line "+e.line); } }
    if(sc.emblem) emblem(S, sc.emblem);
    SC.push(S);
  }catch(e){ log("scene "+sc.id+": "+e+" line "+e.line); }
}

/* =================== MAIN =================== */
var M = P.items.addComp(PLAN.title.replace(/[^A-Za-z0-9_]/g,"_") + "_MAIN", W, H, 1, DUR, FPS);
M.motionBlur = true; try{ M.shutterAngle = 180; M.motionBlurSamplesPerFrame = 16; M.motionBlurAdaptiveSampleLimit = 128; }catch(e){}
var WHIPS = [];
function shakeExpr(T){ return "var T=["+T.join(",")+"];var a=0;for(var i=0;i<T.length;i++){var d=time-T[i];if(d>=0&&d<0.45){var k=1-d/0.45;a=16*k*k;}} value+[a*Math.sin(time*97.1)+a*0.5*Math.sin(time*151.3), a*Math.cos(time*83.7)+a*0.5*Math.sin(time*127.9)]"; }
/* add precomps last→first so scene 1 ends on top */
for(var si=SC.length-1; si>=0; si--){
  var S = SC[si], d = S.def;
  try{
    var L = M.layers.add(S.c); L.inPoint = d.tin; L.outPoint = d.tout; L.motionBlur = true; best(L);
    var pos = [], scl = [], opa = [], blr = [];
    var en = d.enter || {type:"cut"}, ex = d.exit || {type:"none"};
    var et = en.t != null ? en.t : d.tin, ed = en.d || 0.34;
    var xt = ex.t, xd = ex.d || 0.34;
    if(en.type=="whip"){ pos.push([et,[540+(en.dist||760),960],75,8]); pos.push([et+ed,[540,960],88,75]); }
    if(en.type=="zoom"){ scl.push([et,[78,78],75,8]); scl.push([et+ed,[100,100],88,75]); opa.push([et,0]); opa.push([et+ed*0.8,100]); blr.push([et,20]); blr.push([et+ed,0]); }
    if(en.type=="blurin"){ scl.push([et,[112,112],75,8]); scl.push([et+ed,[100,100],88,75]); opa.push([et,0]); opa.push([et+ed*0.85,100]); blr.push([et,24]); blr.push([et+ed,0]); }
    if(ex.type=="whip"){ pos.push([xt,[540,960],75,88]); pos.push([xt+xd,[540-(ex.dist||760),960],8,75]); WHIPS.push([xt,xd]); }
    if(ex.type=="zoomthrough"){ scl.push([xt,[100,100],75,88]); scl.push([xt+xd,[155,155],8,75]); opa.push([xt,100]); opa.push([xt+xd,0]); blr.push([xt,0]); blr.push([xt+xd,22]); }
    if(ex.type=="shrink"){ scl.push([xt,[100,100],75,88]); scl.push([xt+xd,[68,68],8,75]); opa.push([xt,100]); opa.push([xt+xd,0]); blr.push([xt,0]); blr.push([xt+xd,16]); }
    if(ex.type=="blurout"){ scl.push([xt,[100,100],75,88]); scl.push([xt+xd,[110,110],8,75]); opa.push([xt,100]); opa.push([xt+xd,0]); blr.push([xt,0]); blr.push([xt+xd,26]); }
    KK(TR(L).property("ADBE Position"), pos); KK(TR(L).property("ADBE Scale"), scl);
    var ov=[]; for(var k=0;k<opa.length;k++) ov.push([opa[k][0],opa[k][1]]); KK(TR(L).property("ADBE Opacity"), ov);
    if(blr.length){ var gb = gblur(L); var bv=[]; for(var k=0;k<blr.length;k++) bv.push([blr[k][0],blr[k][1]]); KK(gb, bv); }
    if(d.shake && d.shake.length) TR(L).property("ADBE Position").expression = shakeExpr(d.shake);
  }catch(e){ log("main "+d.id+": "+e+" line "+e.line); }
}

/* smoke transitions: [{t0,t1, from:"smoke_red", to:"smoke_blue"}] */
var SM = PLAN.smoke || [];
for(var i=0;i<SM.length;i++){
  try{ var s0=SM[i].t0, s1=SM[i].t1, mid=(s0+s1)/2;
    var a = M.layers.add(img(SM[i].from)); a.name="SMOKE from"; a.inPoint=s0-0.05; a.outPoint=s1+0.05;
    K(TR(a).property("ADBE Opacity"), [s0, s0+(s1-s0)*0.32, mid, s1-(s1-s0)*0.22], [0,90,85,0]);
    K(TR(a).property("ADBE Position"), [s0, s1], [[540,1460],[540,810]], "lin"); K(TR(a).property("ADBE Scale"), [s0, s1], [[75,75],[100,100]], "lin");
    var b = M.layers.add(img(SM[i].to)); b.name="SMOKE to"; b.inPoint=s0-0.05; b.outPoint=s1+0.05;
    K(TR(b).property("ADBE Opacity"), [s0, mid, s1], [0,85,0]);
    K(TR(b).property("ADBE Position"), [s0+0.15, s1], [[540,1660],[540,710]], "lin"); K(TR(b).property("ADBE Scale"), [s0, s1], [[80,80],[110,110]], "lin");
  }catch(e){ log("smoke: "+e); }
}

/* whip FX (directional blur + light streak) + impact flashes */
try{
  if(WHIPS.length){
    var adj = M.layers.addSolid(WHITE, "WHIP directional blur", W, H, 1); adj.adjustmentLayer = true;
    var db = fx(adj, "ADBE Motion Blur");
    if(db){ setP(db, "ADBE Motion Blur-0001", 90); var tt=[], vv=[];
      for(var i=0;i<WHIPS.length;i++){ tt.push(WHIPS[i][0], WHIPS[i][0]+WHIPS[i][1]*0.5, WHIPS[i][0]+WHIPS[i][1]); vv.push(0,90,0); }
      K(db.property("ADBE Motion Blur-0002"), tt, vv); }
    var stk = M.layers.addShape(); stk.name = "WHIP light streak";
    var sg2 = stk.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    sg2.addProperty("ADBE Vector Shape - Rect").property("ADBE Vector Rect Size").setValue([420,2600]);
    sg2.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([0.86,0.94,1]);
    TR(stk).property("ADBE Rotate Z").setValue(14);
    var g3 = fx(stk, "ADBE Gaussian Blur 2"); setP(g3, "ADBE Gaussian Blur 2-0001", 140);
    stk.blendingMode = BlendingMode.ADD;
    var wl=[]; for(var i=0;i<WHIPS.length;i++) wl.push("["+WHIPS[i][0]+","+WHIPS[i][1]+"]");
    var WJ = "var W=["+wl.join(",")+"];";
    TR(stk).property("ADBE Position").expression = WJ + "var x=-900;for(var i=0;i<W.length;i++){var a=W[i][0],d=W[i][1];if(time>=a&&time<=a+d){x=linear((time-a)/d,0,1,1500,-500);}}[x,960]";
    TR(stk).property("ADBE Opacity").expression = WJ + "var o=0;for(var i=0;i<W.length;i++){var a=W[i][0],d=W[i][1];if(time>=a&&time<=a+d){o=85*Math.sin(Math.PI*(time-a)/d);}}o";
  }
  var FL = PLAN.flashes || [];
  if(FL.length){ var fl = M.layers.addSolid(WHITE, "IMPACT flash", W, H, 1); fl.blendingMode = BlendingMode.ADD;
    var parts=[]; for(var i=0;i<FL.length;i++) parts.push("pk("+FL[i][0]+","+(FL[i][2]||0.12)+","+FL[i][1]+")");
    TR(fl).property("ADBE Opacity").expression = "function pk(t,w,a){return Math.max(0,1-Math.abs(time-t)/w)*a;} " + parts.join("+"); }
}catch(e){ log("whip/flash fx: " + e + " line " + e.line); }

/* vignette + grain (BELOW captions so text stays pure white) */
try{
  var vg = M.layers.addSolid(WHITE, "VIGNETTE", W, H, 1);
  var rp2 = fx(vg, "ADBE Ramp"); if(rp2){ rp2.property(1).setValue([540,960]); rp2.property(2).setValue(WHITE); rp2.property(3).setValue([540,2050]); rp2.property(4).setValue([0.25,0.25,0.3]); rp2.property(5).setValue(2); }
  vg.blendingMode = BlendingMode.MULTIPLY; TR(vg).property("ADBE Opacity").setValue(70);
  var gr = M.layers.addSolid(WHITE, "GRAIN", W, H, 1); gr.adjustmentLayer = true;
  setP(fx(gr, "ADBE Noise"), "ADBE Noise-0001", 3);
}catch(e){ log("vignette/grain: " + e); }

/* ---------- captions: word-by-word (Expression Selector, Based On = Words) ---------- */
function wordReveal(L, T){
  var TP = function(){ return L.property("ADBE Text Properties").property("ADBE Text Animators"); };
  TP().addProperty("ADBE Text Animator");
  var an = function(){ return TP().property(TP().numProperties); };
  an().name = "Word Reveal";
  var AP = function(){ return an().property("ADBE Text Animator Properties"); };
  AP().addProperty("ADBE Text Opacity"); AP().property("ADBE Text Opacity").setValue(0);
  AP().addProperty("ADBE Text Blur"); AP().property("ADBE Text Blur").setValue([14,14]);
  AP().addProperty("ADBE Text Position 3D"); AP().property("ADBE Text Position 3D").setValue([0,28,0]);
  AP().addProperty("ADBE Text Scale 3D"); AP().property("ADBE Text Scale 3D").setValue([82,82,100]);
  an().property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
  var sels = an().property("ADBE Text Selectors"), sel = null;
  for(var i=1;i<=sels.numProperties;i++){ if(sels.property(i).matchName=="ADBE Text Expressible Selector") sel = sels.property(i); }
  if(!sel){ log("no expr selector on " + L.name); return; }
  try{ sel.property("ADBE Text Range Type2").setValue(3); }catch(e){ log("basedOn: " + e); }
  var tl = []; for(var j=0;j<T.length;j++) tl.push(T[j].toFixed(3));
  sel.property("ADBE Text Expressible Amount").expression =
    "var T=[" + tl.join(",") + "];var i=textIndex-1;var t0=(i<T.length)?T[i]:T[T.length-1];" +
    "var p=linear(time,t0-0.04,t0+0.22,1,0);p=p*p*(3-2*p);[100*p,100*p,100*p]";
}
var CAPS = PLAN.caps || [];
for(var ci=0; ci<CAPS.length; ci++){
  try{
    var c = CAPS[ci], big = c.size > 100;
    var L = txt(M, c.text, big ? FONT_BIG : FONT, c.size, 540, c.y + c.size*0.95);
    var out = c.out;
    L.inPoint = Math.max(0, c.T[0]-0.12); L.outPoint = Math.min(DUR, out + 0.26);
    wordReveal(L, c.T);
    glow(L, 55, big ? 34 : 22, big ? 1.1 : 0.75);
    var ds = fx(L, "ADBE Drop Shadow"); setP(ds,"ADBE Drop Shadow-0001",[0,0,0]); setP(ds,"ADBE Drop Shadow-0002",90); setP(ds,"ADBE Drop Shadow-0004",4); setP(ds,"ADBE Drop Shadow-0005",14);
    if(out < DUR - 0.1){
      K(TR(L).property("ADBE Opacity"), [out, out+0.22], [100, 0], "acc");
      var pv = TR(L).property("ADBE Position").value; K(TR(L).property("ADBE Position"), [out, out+0.22], [pv, [pv[0], pv[1]-24]], "acc");
      K(gblur(L), [out, out+0.22], [0, 10], "acc");
    }
  }catch(e){ log("caption " + CAPS[ci].name + ": " + e + " line " + e.line); }
}

/* ---------- keyword hits: [{text, size, x, y, tin, tout, s0, sym}] ---------- */
var KW = PLAN.keywords || [];
for(var i=0;i<KW.length;i++){
  try{ var k = KW[i];
    var L = txt(M, k.text, k.sym ? FONT_SYM : FONT_BIG, k.size || 120, k.x || 540, k.y, k.accent ? ACC : TXT);
    L.inPoint = k.tin - 0.02; L.outPoint = k.tout + 0.25;
    K(TR(L).property("ADBE Scale"), [k.tin, k.tin+0.26], [[k.s0||150,k.s0||150],[100,100]], "dec");
    K(TR(L).property("ADBE Opacity"), [k.tin, k.tin+0.12, k.tout, k.tout+0.2], [0,100,100,0]);
    K(gblur(L), [k.tin, k.tin+0.26, k.tout, k.tout+0.2], [16,0,0,12]);
    glow(L, 40, 45, 1.3);
  }catch(e){ log("keyword "+i+": " + e); }
}

/* end fade */
try{ if(PLAN.endFade){ var dk = M.layers.addSolid(BLACK, "END darken", W, H, 1); dk.inPoint = PLAN.endFade[0]-0.1; K(TR(dk).property("ADBE Opacity"), [PLAN.endFade[0], DUR], [0, PLAN.endFade[1]||38]); } }catch(e){}

/* audio stems */
var AU = PLAN.audio || ["vo.wav","sfx_words.wav","sfx_fx.wav"];
for(var i=0;i<AU.length;i++){ try{ var it = imp(AU[i]); if(it){ var al = M.layers.add(it); al.name = AU[i]; } }catch(e){ log("audio "+AU[i]+": "+e); } }

/* markers */
try{ for(var i=0;i<PLAN.scenes.length;i++) M.markerProperty.setValueAtTime(Math.max(0,PLAN.scenes[i].tin), new MarkerValue(PLAN.scenes[i].id)); }catch(e){}

/* render queue → H.264 mp4 next to the script */
try{
  var rq = P.renderQueue.items.add(M); var om = rq.outputModule(1); var tp = om.templates, pick = null;
  for(var i=0;i<tp.length;i++){ if(tp[i].indexOf("H.264") >= 0){ pick = tp[i]; if(tp[i].indexOf("Match") >= 0) break; } }
  if(pick) om.applyTemplate(pick); else log("No H.264 template — use Composition > Add to Adobe Media Encoder Queue.");
  om.file = new File(ROOT.fsName + "/" + PLAN.title + (pick ? ".mp4" : ""));
}catch(e){ log("render queue: " + e); }

M.openInViewer();
app.endUndoGroup();
try{ P.save(new File(ROOT.fsName + "/" + PLAN.title + ".aep")); }catch(e){ log("save: " + e); }
var lf = new File(ROOT.fsName + "/build_log.txt"); lf.encoding = "UTF-8"; lf.open("w"); lf.write(LOG.length ? LOG.join("\n") : "OK — no errors"); lf.close();
})();

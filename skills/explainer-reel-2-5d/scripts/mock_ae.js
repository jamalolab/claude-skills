// Dry-run an ExtendScript build against a fake AE API: catches typos / undefined vars / bad data. Usage: node mock_ae.js build.jsx
const fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8').replace(/^﻿/,'');
function mk(n){const f=function(){};return new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>1;
 if(k==='value')return[100,100,100];if(k==='height'||k==='width')return 1000;if(k==='numKeys'||k==='numProperties')return 1;if(k==='length')return 0;
 if(k==='matchName')return'ADBE Text Expressible Selector';if(k==='templates')return['H.264 - Match Render Settings - 15 Mbps'];if(k==='exists')return true;
 if(k==='fsName')return'/x';if(k==='write')return s=>console.log('LOG>>',s);return mk(n+'.'+String(k));},set(){return true;},apply(){return mk(n+'()');},construct(){return mk('new '+n);}});}
const g={app:mk('app'),File:function(){return mk('File');},ImportOptions:function(){},KeyframeEase:function(){},MarkerValue:function(){},
 PropertyValueType:{TwoD:2,TwoD_SPATIAL:22,ThreeD:3,ThreeD_SPATIAL:33,OneD:1},KeyframeInterpolationType:{LINEAR:1,HOLD:2},LayerQuality:{BEST:1},
 LayerSamplingQuality:{BICUBIC:1},AutoOrientType:{NO_AUTO_ORIENT:0},ParagraphJustification:{CENTER_JUSTIFY:1},ParagraphDirection:{DIRECTION_RIGHT_TO_LEFT:1},
 BlendingMode:{ADD:1,MULTIPLY:2},CloseOptions:{DO_NOT_SAVE_CHANGES:2},alert:m=>console.log('ALERT',m),$:{fileName:'/x/build.jsx'}};
new Function(...Object.keys(g),src)(...Object.values(g));
console.log('dry run finished');

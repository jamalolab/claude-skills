// Smoke test: runs a generated .jsx against a mock After Effects object model to catch
// syntax and ReferenceErrors before delivery. usage: node smoke_test.js Build_X.jsx
const fs=require('fs');
function mk(name){const f=function(){};return new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='exists')return true;if(k==='width'||k==='height')return 1254;if(k==='index')return 1;return mk(name+'.'+String(k));},set(){return true},apply(){return mk(name+'()')},construct(){return mk('new '+name)}});}
const g={app:mk('app'),File:mk('File'),ImportOptions:mk('IO'),KeyframeEase:mk('KE'),Shape:mk('Shape'),ParagraphJustification:mk('PJ'),ParagraphDirection:mk('PD'),PropertyValueType:mk('PVT'),KeyframeInterpolationType:mk('KIT'),BlendingMode:mk('BM'),alert:(m)=>{throw new Error('alert:'+m)},$:{fileName:'/x/y.jsx'}};
const src=fs.readFileSync(process.argv[2],'utf8').replace(/^﻿/,'');
new Function(...Object.keys(g),src)(...Object.values(g));console.log('mock run ok');

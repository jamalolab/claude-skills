/* Saves full-quality PNG stills of the *_MAIN comp into ./qa/  (times from qa_times.txt "1.2,3.4,..." or every 1.5 s) */
(function(){
var ROOT=File($.fileName).parent; var Q=new Folder(ROOT.fsName+"/qa"); if(!Q.exists) Q.create();
var comp=null; for(var i=1;i<=app.project.numItems;i++){ var it=app.project.item(i); if(it.typeName=="Composition" && /_MAIN$/.test(it.name)) comp=it; }
if(!comp){ alert("No *_MAIN comp in the open project"); return; }
var T=[], tf=new File(ROOT.fsName+"/qa_times.txt");
if(tf.exists){ tf.open("r"); var s=tf.read(); tf.close(); var p=s.split(","); for(var j=0;j<p.length;j++){ var v=parseFloat(p[j]); if(!isNaN(v)) T.push(v); } }
if(!T.length) for(var t=0.5;t<comp.duration;t+=1.5) T.push(Math.round(t*100)/100);
for(var j=0;j<T.length;j++){ var n=("000"+Math.round(T[j]*100)).slice(-4); comp.saveFrameToPng(T[j], new File(Q.fsName+"/f_"+n+".png")); }
})();

/* Renders the render queue (H.264 mp4 next to the script) and writes render_log.txt */
(function(){
var ROOT=File($.fileName).parent; var rq=app.project.renderQueue; var log=[];
if(rq.numItems<1){ alert("Render queue empty"); return; }
for(var i=1;i<=rq.numItems;i++){ var it=rq.item(i); log.push("item "+i+" -> "+it.outputModule(1).file.fsName); }
var t0=new Date().getTime();
try{ rq.render(); log.push("done in "+Math.round((new Date().getTime()-t0)/1000)+"s"); }catch(e){ log.push("render error: "+e); }
var f=new File(ROOT.fsName+"/render_log.txt"); f.encoding="UTF-8"; f.open("w"); f.write(log.join("\n")); f.close();
})();

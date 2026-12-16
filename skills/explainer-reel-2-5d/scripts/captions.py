# Word timings WITHOUT transcription: split VO at pauses, map pauses to script phrases, spread words by length.
# usage: python3 captions.py vo.wav phrases.json  -> prints detected speech chunks (step 1)
#        python3 captions.py vo.wav phrases.json --build caps.json  (step 2, after phrases.json has times)
# phrases.json: [{"g":"g1","y":290,"size":80,"out":null,"lines":["بعض الناس،","لما يقرروا يشتروا بي سي…"],
#                 "parts":[[t0,t1,"بعض الناس،"],[t0,t1,"لما يقرروا يشتروا بي سي…"]]}, ...]
import sys,json,re,subprocess
vo=sys.argv[1]
if '--build' not in sys.argv:
    r=subprocess.run(['ffmpeg','-i',vo,'-af','silencedetect=n=-36dB:d=0.08','-f','null','-'],capture_output=True,text=True).stderr
    s=[float(x) for x in re.findall(r'silence_start: ([0-9.]+)',r)]; e=[float(x) for x in re.findall(r'silence_end: ([0-9.]+)',r)]
    dur=float(re.search(r'Duration: (\d+):(\d+):([0-9.]+)',r).group(3))+60*int(re.search(r'Duration: (\d+):(\d+)',r).group(2))
    t=0.0; chunks=[]
    for a,b in zip(s,e+[dur]):
        if a-t>0.05: chunks.append((round(t,2),round(a,2)))
        t=b
    if dur-t>0.05: chunks.append((round(t,2),round(dur,2)))
    for c in chunks: print(f"speech {c[0]:6.2f} – {c[1]:6.2f}  ({c[1]-c[0]:.2f}s)")
    print("pauses >=0.25s are phrase breaks; short ones (0.08–0.2) are commas/… inside a phrase")
    sys.exit()
P=json.load(open(sys.argv[2],encoding='utf-8')); out=[]
for gi,g in enumerate(P):
    T=[]
    for a,b,txt in g['parts']:
        ws=txt.split(); L=[len(re.sub(r'[ً-ْ…،.؟?!,]','',w))+1.5 for w in ws]; tot=sum(L); t=a
        for l in L: T.append(round(t,3)); t+=(b-a)*l/tot
    text='\r'.join(g['lines']); assert len(text.split())==len(T),(g['g'],'line words != part words')
    o=g.get('out'); o=o if o is not None else (P[gi+1]['parts'][0][0]-0.06 if gi+1<len(P) else 999)
    out.append(dict(name=g['g'],y=g['y'],size=g['size'],text=text,T=T,out=round(o,3),big=g['size']>100))
json.dump(out,open(sys.argv[sys.argv.index('--build')+1],'w',encoding='utf-8'),ensure_ascii=False,indent=1); print(len(out),'caption layers')

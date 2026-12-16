import json, subprocess, sys, numpy as np
# usage: python3 mix.py <voiceover.mp3> <sfx_dir_with_sfx_*.mp3> [end_seconds]
SR=48000
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).reshape(-1,2).copy()
D=sys.argv[2].rstrip('/')+'/sfx_'
S={n:load(D+n+'.mp3') for n in ['whoosh','pop','scratch','impact','ding','typing','riser']}
# synthesized click (Magnific click came back silent)
t=np.arange(int(.06*SR))/SR
c=(np.sin(2*np.pi*2400*t)*np.exp(-t*90)+np.random.randn(len(t))*np.exp(-t*400)*.5)
S['click']=np.stack([c,c],1).astype(np.float32)
for k,v in S.items():
    pk=np.abs(v).max() or 1; S[k]=v/pk*0.7   # normalize each to -3 dB
vo=load(sys.argv[1])
L=int(float(sys.argv[3] if len(sys.argv)>3 else 48.6)*SR); out=np.zeros((L,2),np.float32)
out[:min(L,len(vo))]+=vo[:L]
fx=np.zeros_like(out)
for c in json.load(open('cues.json')):
    s=S[c['n']]; i=int(c['t']*SR); j=min(L,i+len(s)); fx[i:j]+=s[:j-i]*min(c['v'],0.45)*0.5
# light ducking of SFX under the voice
env=np.abs(out[:,0]); k=int(.05*SR); env=np.convolve(env,np.ones(k)/k,'same')
duck=1-0.35*np.clip(env/ (env.max()*0.3),0,1)
out+=fx*duck[:,None]
out/=max(1,np.abs(out).max()/0.95)
fade=int(.6*SR); out[-fade:]*=np.linspace(1,0,fade)[:,None]
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','pcm_s16le','public/mix.wav'],input=out.tobytes())
print('vo len',len(vo)/SR,'cues',len(json.load(open('cues.json'))))

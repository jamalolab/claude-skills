# usage: python3 audio.py plan.json voiceover.(mp3|wav) assets/
# writes assets/vo.wav, assets/sfx_words.wav (one pop per caption word, heavier hit on big captions), assets/sfx_fx.wav (plan["sfx"])
import sys,json,subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
plan=json.load(open(sys.argv[1],encoding='utf-8')); VO=sys.argv[2]; OUT=sys.argv[3].rstrip('/')+'/'
SR=48000; DUR=plan['dur']; N=int(SR*DUR); rng=np.random.default_rng(5); buf=np.zeros((N,2))
def add(sig,t,pan=0.0,gain=1.0):
    i=int(t*SR)
    if i>=N: return
    if i<0: sig=sig[-i:]; i=0
    sig=sig[:N-i]; l=np.cos((pan+1)*np.pi/4)*1.414; r=np.sin((pan+1)*np.pi/4)*1.414
    if sig.ndim==1: buf[i:i+len(sig),0]+=sig*gain*l; buf[i:i+len(sig),1]+=sig*gain*r
    else: buf[i:i+len(sig)]+=sig*gain
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],'bandpass',fs=SR,output='sos'),x)
def lp(x,f): return sosfilt(butter(2,f,'lowpass',fs=SR,output='sos'),x)
def hp(x,f): return sosfilt(butter(2,f,'highpass',fs=SR,output='sos'),x)
IR=rng.standard_normal(int(SR*1.6))*np.exp(-np.linspace(0,7,int(SR*1.6))); IR=lp(IR,6000); IR/=np.abs(IR).sum()**0.5*8
def verb(x,wet=0.35): y=fftconvolve(x,IR); z=np.zeros(len(y)); z[:len(x)]=x; return z*(1-wet)+y*wet
def nrm(y): return y/(np.abs(y).max()+1e-9)
def sweep(n,fn):
    x=rng.standard_normal(n); out=np.zeros(n); ch=1024
    for i in range(0,n,ch):
        lo,hi=fn(i/n); f=sosfilt(butter(2,[max(60,lo),min(20000,hi)],'bandpass',fs=SR,output='sos'),x[max(0,i-512):i+ch]); out[i:i+ch]=f[-len(x[i:i+ch]):]
    return out
def whoosh(d=0.7,peak=0.4,lo=300,hi=4500):
    n=int(SR*d); t=np.linspace(0,1,n)
    def band(p):
        c=lo*(hi/lo)**(np.sin(np.pi*min(1,p/(2*peak)))**1.5 if p<peak else 1-(p-peak)/(1-peak)*0.6); return c*0.5,c*1.6
    y=sweep(n,band)*np.where(t<peak,(t/peak)**2.2,np.exp(-(t-peak)/(1-peak)*5)); y=nrm(y)
    pan=np.clip((t-peak)*2.2,-1,1); return np.stack([y*np.cos((pan+1)*np.pi/4),y*np.sin((pan+1)*np.pi/4)],1)*1.3
def impact(d=2.2):
    n=int(SR*d); t=np.arange(n)/SR
    y=np.sin(2*np.pi*(38+70*np.exp(-t*9))*t)*np.exp(-t*2.8)+lp(rng.standard_normal(n),900)*np.exp(-t*9)*0.7+hp(rng.standard_normal(n),3000)*np.exp(-t*60)*0.5
    return nrm(verb(y,0.3)[:n])
def riser(d=0.9):
    n=int(SR*d); t=np.linspace(0,1,n)
    y=nrm(sweep(n,lambda p:(400*12**p*0.6,400*12**p*1.5)))+np.sin(2*np.pi*np.cumsum(180*(4**t))/SR)*0.25
    return nrm(y*t**2.5)
def shimmer(d=1.6,base=880):
    n=int(SR*d); t=np.arange(n)/SR; y=sum(np.sin(2*np.pi*f*t+k)*np.exp(-t*(2.5+k*0.6))*0.9**k for k,f in enumerate([base,base*1.5,base*2,base*2.5,base*3]))
    return nrm(verb(y*(1-np.exp(-t*80)),0.5)[:n])
def pop(f0=900):
    n=int(SR*0.18); t=np.arange(n)/SR
    y=np.sin(2*np.pi*np.cumsum(f0*np.exp(-t*18)+260)/SR)*np.exp(-t*28)+hp(rng.standard_normal(n),4000)*np.exp(-t*200)*0.3
    return verb(nrm(y),0.15)[:int(SR*0.4)]
def drone(d=4):
    n=int(SR*d); t=np.arange(n)/SR; y=sum(np.sin(2*np.pi*f*t)*a for f,a in [(55,1),(82.4,.6),(110,.4),(164.8,.25)])
    return nrm(lp(y+0.05*rng.standard_normal(n),700)*np.minimum(1,t/1.5)*np.minimum(1,(d-t)/1.2))
def wordpop(f=1150):
    n=int(SR*0.14); t=np.arange(n)/SR
    y=np.sin(2*np.pi*np.cumsum(f*np.exp(-t*30)+f*0.55)/SR)*np.exp(-t*45)*0.8+bp(rng.standard_normal(n),3000,11000)*np.exp(-t*90)*0.55
    return nrm(verb(y,0.12)[:int(SR*0.3)])
def bigword():
    n=int(SR*0.6); t=np.arange(n)/SR
    y=np.sin(2*np.pi*(60+120*np.exp(-t*25))*t)*np.exp(-t*9)+0.5*whoosh(0.6,0.15,500,7000)[:n,0]
    return nrm(y)
# words
for c in plan.get('caps',[]):
    for w in c['T']:
        if c.get('size',80)>100: add(bigword(),w-0.05,gain=0.55)
        else: add(wordpop(1150*rng.uniform(0.88,1.15)),w-0.03,pan=rng.uniform(-.25,.25),gain=0.32)
for k in plan.get('keywords',[]):
    if not k.get('sym'): add(bigword(),k['tin']-0.02,gain=0.45)
words=buf.copy(); buf[:]=0
# fx events: {"type":"whoosh|whoosh_soft|whoosh_long|impact|riser|shimmer|pop|drone","t":..,"gain":..,"d":..,"f":..}
GEN={'whoosh':lambda e:whoosh(0.7,0.4),'whoosh_soft':lambda e:whoosh(1.0,0.55,200,2500),'whoosh_long':lambda e:whoosh(1.8,0.6,150,1800),
     'whoosh_short':lambda e:whoosh(0.5,0.5,300,3500),'impact':lambda e:impact(e.get('d',2.2)),'riser':lambda e:riser(e.get('d',0.85)),
     'shimmer':lambda e:shimmer(e.get('d',1.6),e.get('f',880)),'pop':lambda e:pop(e.get('f',900)),'drone':lambda e:drone(e.get('d',4))}
for e in plan.get('sfx',[]): add(GEN[e['type']](e),e['t'],pan=e.get('pan',0),gain=e.get('gain',0.5))
fx=buf.copy()
def wr(name,x,peak): wavfile.write(OUT+name,SR,(x/(np.abs(x).max()+1e-9)*peak*32767).astype(np.int16))
wr('sfx_words.wav',words,0.5); wr('sfx_fx.wav',fx,0.8)
subprocess.run(['ffmpeg','-v','error','-y','-i',VO,'-ar','48000','-ac','2',OUT+'vo.wav'],check=True); print('audio stems ok')

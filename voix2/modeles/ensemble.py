# Une classe qui parle vraiment ensemble : chaque élève est calé, son par son, sur celui qui parle le plus clairement (le meneur)
import numpy as np, librosa, soundfile as sf, subprocess, re, sys
SR=24000; H=240 # 10 ms
def lire(f): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).copy()
def nette(x,avant=.03,apres=.12):
    e=np.convolve(np.abs(x),np.ones(480)/480,"same"); q=np.where(e>max(.004,e.max()*.025))[0]; a,b=max(0,q[0]-int(avant*SR)),min(len(x),q[-1]+int(apres*SR)); x=x[a:b].copy(); n=min(300,len(x)//4); x[:n]*=np.linspace(0,1,n); x[-n*3:]*=np.linspace(1,0,n*3); return x
def fort(x): return float(re.search(r'"input_i" : "([^"]*)"',subprocess.run(["ffmpeg","-hide_banner","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af","loudnorm=print_format=json","-f","null","-"],input=np.tile(x,3 if len(x)<SR*3.2 else 1).astype(np.float32).tobytes(),capture_output=True).stderr.decode())[1])
def traits(x): # le timbre au fil du temps (sans la hauteur ni le volume), et le volume à part
    M=librosa.feature.mfcc(y=x,sr=SR,n_mfcc=14,hop_length=H,n_fft=1024,n_mels=40,fmax=7500); d=librosa.feature.delta(M,width=5); e=librosa.feature.rms(y=x,hop_length=H,frame_length=1024); e=np.log(e+1e-3); n=min(M.shape[1],e.shape[1])
    Z=lambda A:(A-A.mean(1,keepdims=True))/(A.std(1,keepdims=True)+1e-6); return np.vstack([Z(M[1:,:n]),.6*Z(d[1:,:n]),2.2*Z(e[:,:n])])
def chemin(a,b): # pour chaque instant du meneur, l'instant correspondant chez l'élève (lissé, sans marche arrière)
    D,W=librosa.sequence.dtw(traits(a),traits(b),metric="euclidean",step_sizes_sigma=np.array([[1,1],[1,2],[2,1]]),weights_mul=np.array([1.,1.6,1.6])); W=W[::-1]; na=1+len(a)//H; t=np.interp(np.arange(na),W[:,0],W[:,1]); k=np.hanning(9); k/=k.sum(); t=np.convolve(np.pad(t,4,"edge"),k,"valid"); return np.maximum.accumulate(t)
def etirer(x,t,n): # WSOLA : relit x en suivant t (en pas de 10 ms), sans changer la hauteur
    L=720; S=L//2; w=np.hanning(L); y=np.zeros(n+L,np.float32); g=np.zeros(n+L,np.float32); x=np.pad(x,(L,2*L)); prec=None
    for i in range(0,n,S):
        c=int(np.interp(i/H,np.arange(len(t)),t)*H)+L; 
        if prec is None: d=c
        else:
            R=220; att=x[prec+S:prec+S+L]; a=max(0,c-R); b=min(len(x)-L,c+R)
            if len(att)<L or b<=a: d=min(c,len(x)-L)
            else: z=np.correlate(x[a:b+L],att,"valid"); e=np.sqrt(np.convolve(x[a:b+L]**2,np.ones(L),"valid")+1e-6); d=a+int(np.argmax(z/e))
        y[i:i+L]+=x[d:d+L]*w; g[i:i+L]+=w; prec=d
    return y[:n]/np.maximum(g[:n],.3)
def ensemble(meneur,autres,volumes,decalages):
    a=nette(lire(meneur)); a=a*10**((-24-fort(a))/20); n=len(a); T=[a]; V=[1.]; C=[0.]
    for f,v,d in zip(autres,volumes,decalages): b=nette(lire(f)); b=b*10**((-24-fort(b))/20); T.append(etirer(b,chemin(a,b),n)); V.append(v); C.append(d)
    y=np.zeros(n+int(.12*SR),np.float32)
    for x,v,d in zip(T,V,C): k=int(d*SR); y[k:k+len(x)]+=x*v
    return y

# Fait dire de nouvelles phrases aux personnages, à partir de leur voix modèle (les .flac et textes.json, à côté de ce fichier).
# Moteur libre et gratuit : Qwen3-TTS 1.7B Base. Usage : python fabrique.py phrases.json [essais] ; phrases.json = {"nom_du_fichier": ["personnage", "texte"]}
# Chaque phrase est réécoutée par la machine (mots, hauteur) et refaite si elle est ratée. « Aarone » dans le texte = Aaron bien prononcé.
import json, sys, time, re, os, unicodedata, difflib, warnings, numpy as np, torch, soundfile as sf; warnings.filterwarnings("ignore")
from qwen_tts import Qwen3TTSModel
from faster_whisper import WhisperModel
M=os.path.dirname(os.path.abspath(__file__))+"/"; os.makedirs("prises",exist_ok=True)
HAUT={"praline":356,"flocon":421,"filou":330,"maitresse":235,"lapinouchou":320,"piquou":381}
def plat(t): t=unicodedata.normalize("NFD",t.lower().replace("œ","oe").replace("aarone","aaron")); return re.sub(r"[^a-z]","","".join(c for c in t if unicodedata.category(c)!="Mn"))
def a16(x,sr): n=int(len(x)*16000/sr); return np.interp(np.arange(n)*sr/16000,np.arange(len(x)),x).astype(np.float32)
def f0(x):
    R=[]; n=640
    for i in range(0,len(x)-n,320):
        y=x[i:i+n]*np.hanning(n)
        if np.sqrt((y**2).mean())<.02: continue
        r=np.correlate(y,y,"full")[n-1:]; a,b=16000//460,16000//70; k=a+int(np.argmax(r[a:b]))
        if r[k]>.45*r[0]: R.append(16000/k)
    return (float(np.median(R)),float(np.std(np.log2(np.array(R)/np.median(R)))*12)) if R else (1.,0.)
def chute(x): # la voix monte (+) ou descend (-) à la toute fin, en demi-tons : une exclamation qui monte s'entend comme une question
    R=[]; n=640
    for i in range(0,len(x)-n,160):
        y=x[i:i+n]*np.hanning(n)
        if np.sqrt((y**2).mean())<.012: continue
        r=np.correlate(y,y,"full")[n-1:]; a,b=16000//600,16000//80; k=a+int(np.argmax(r[a:b]))
        if r[k]>.45*r[0]: R.append(16000/k)
    if len(R)<25: return 0.
    v=np.array(R); return float(12*np.log2(np.median(v[-6:])/np.median(v[-45:-12] if len(v)>50 else v[:-6])))
def ton(txt,c): return c>-2.5 if txt.rstrip().endswith("?") else c<3 # une question monte, le reste non
if __name__=="__main__":
    T=json.load(open(sys.argv[1],encoding="utf-8")); N=int(sys.argv[2]) if len(sys.argv)>2 else 4; REF=json.load(open(M+"textes.json",encoding="utf-8")); J="prises/notes.json"; notes=json.load(open(J)) if os.path.exists(J) else {}
    torch.set_num_threads(2); m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base",device_map="cpu",dtype=torch.bfloat16); w=WhisperModel("small",device="cpu",compute_type="int8"); Q={}; print("prêt",flush=True)
    for nom,(qui,txt) in T.items():
        if qui not in Q: Q[qui]=m.create_voice_clone_prompt(ref_audio=M+qui+".flac",ref_text=REF[qui])
        for g in range(1,N+1):
            k=f"{nom}_{g}"
            if k not in notes:
                torch.manual_seed(g); t=time.time(); s,sr=m.generate_voice_clone(text=txt,language="French",voice_clone_prompt=Q[qui],max_new_tokens=150); x=a16(s[0],sr); sf.write(f"prises/{k}.wav",s[0],sr)
                seg,_=w.transcribe(x,language="fr",beam_size=5); dit=" ".join(q.text.strip() for q in seg); h,v=f0(x); r=difflib.SequenceMatcher(None,plat(txt),plat(dit)).ratio(); e=abs(12*np.log2(h/HAUT[qui])); note=float(r*3-max(0,e-3)*.08+min(v,4)*.06); e=float(e)
                notes[k]={"note":round(note,2),"mots":round(r,2),"haut":round(h),"vie":round(v,1),"duree":round(len(x)/16000,1),"dit":dit}; json.dump(notes,open(J,"w"),ensure_ascii=False,indent=0); print(k,notes[k],f"{time.time()-t:.0f} s",flush=True)
            n=notes[k]
            if "fin" not in n: y,sr=sf.read(f"prises/{k}.wav"); n["fin"]=round(chute(a16(y,sr)),1); n["note"]=round(n["note"]-(0 if ton(txt,n["fin"]) else .4),2); json.dump(notes,open(J,"w"),ensure_ascii=False,indent=0); print("   ",k,"fin",n["fin"],"" if ton(txt,n["fin"]) else "  <- intonation à refaire",flush=True)
            if ton(txt,n["fin"]) and n["mots"]>=.94 and abs(12*np.log2(n["haut"]/HAUT[qui]))<4.5 and n["vie"]>1.2: break
    print("FINI",flush=True)

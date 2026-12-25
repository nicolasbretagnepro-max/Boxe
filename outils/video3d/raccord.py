"""Raccord de la boucle : quand le corps est immobile à la fin, le short n'a pas exactement les mêmes plis qu'au départ et saute au redémarrage.
Les dernières images immobiles fondent vers la première. Sans effet sur un geste répété (la fin bouge) ni sur un raccord déjà bon.
python raccord.py <vidéo.mp4> [...] : applique le fondu à des vidéos déjà montées."""
import sys,os,subprocess,numpy as np
L,H=720,1280; MAX=12
def ecart(a,b): d=np.abs(a[60:860:4,::4].astype(np.int16)-b[60:860:4,::4]).max(2).ravel(); return float(np.sort(d)[-400:].mean())   # vue corps, les 400 points qui changent le plus
def raccord(fin,debut,mini=6):
    """fin : dernières images (tableaux), debut : première image. Renvoie les images fondues et le nombre d'images touchées."""
    if ecart(fin[-1],debut)<8: return fin,0
    n=1
    while n<min(MAX,len(fin)) and ecart(fin[-n-1],fin[-1])<6: n+=1
    if n<mini: return fin,0
    out=list(fin); a=debut.astype(np.float32)
    for i in range(n):
        u=(i+1)/(n+1); u=u*u*(3-2*u); k=len(fin)-n+i; out[k]=np.rint(fin[k]*(1-u)+a*u).astype(np.uint8)
    return out,n
def encode(dst,crf=21): return subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{L}x{H}','-framerate','24','-i','-','-c:v','libx264','-crf',str(crf),'-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',dst],stdin=subprocess.PIPE)
def lit(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout,np.uint8).reshape(-1,H,L,3)
if __name__=='__main__':
    plein='--plein' in sys.argv   # l'adversaire finit plus loin : 7 images de fondu en plus, comme pour les pivots
    milieu=[int(x[9:]) for x in sys.argv if x.startswith('--milieu=')]   # --milieu=<image> : raccorde aussi la reprise au ralenti, qui commence à cette image
    for p in [x for x in sys.argv[1:] if x[:2]!='--']:
        A=lit(p)
        if milieu:
            m=milieu[0]; f,n=raccord(list(A[m-MAX:m]),A[m],4); nom=os.path.basename(p)
            if not n: print(f'{nom:28s} milieu inchangé (écart {ecart(A[m-1],A[m]):.0f})'); continue
            t=os.path.join(os.path.dirname(p),'.m_'+nom); E=encode(t,18); E.stdin.write(A[:m-MAX].tobytes()); [E.stdin.write(x.tobytes()) for x in f]; E.stdin.write(A[m:].tobytes()); E.stdin.close(); assert E.wait()==0
            B=lit(t); assert len(B)==len(A); perte=max(float(np.abs(B[k].astype(np.int16)-A[k]).mean()) for k in list(range(0,m-MAX,20))+list(range(m,len(A),20))); assert perte<1.5,(nom,perte)
            s=os.path.getsize; print(f'{nom:28s} milieu {ecart(A[m-1],A[m]):.0f} -> {ecart(B[m-1],B[m]):.0f} sur {n} images, fin {ecart(B[-1],B[0]):.0f}, perte {perte:.2f}/255, {s(p)/1e6:.2f} -> {s(t)/1e6:.2f} Mo'); os.replace(t,p); continue
        if plein:
            t=p[:-4]+'.r.mp4'; E=encode(t,18); E.stdin.write(A.tobytes()); [E.stdin.write(np.rint(A[-1]*(1-q/8)+A[0]*(q/8.)).astype(np.uint8).tobytes()) for q in range(1,8)]; E.stdin.close(); assert E.wait()==0; os.replace(t,p); print(os.path.basename(p),'fondu plein'); continue
        fin,n=raccord(list(A[-MAX:]),A[0]); nom=os.path.basename(p); av=ecart(A[-1],A[0])
        if not n: print(f'{nom:28s} inchangée (écart {av:.0f})'); continue
        t=os.path.join(os.path.dirname(p),'.r_'+nom); E=encode(t,18); E.stdin.write(A[:len(A)-MAX].tobytes()); [E.stdin.write(x.tobytes()) for x in fin]; E.stdin.close(); assert E.wait()==0
        B=lit(t); assert len(B)==len(A); perte=max(float(np.abs(B[k].astype(np.int16)-A[k]).mean()) for k in range(0,len(A)-MAX,20)); assert perte<1.5,(nom,perte)
        s=os.path.getsize; print(f'{nom:28s} écart {av:.0f} -> {ecart(B[-1],B[0]):.0f} sur {n} images, perte {perte:.2f}/255, {s(p)/1e6:.2f} -> {s(t)/1e6:.2f} Mo'); os.replace(t,p)

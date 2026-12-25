# sauts isolés au milieu d'une vidéo (image n très différente de la précédente alors que les voisines ne bougent pas) : python verif_saut.py <mp4...>
import sys,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor as X
def f(p):
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',p,'-vf','crop=720:816:0:0,scale=240:-1','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout; A=np.frombuffer(r,np.uint8).reshape(-1,272,240).astype(float); d=np.abs(np.diff(A,axis=0)).mean((1,2)); v=np.maximum(np.r_[0,d[:-1]],np.r_[d[1:],0]); k=[i for i in range(1,len(d)-1) if d[i]>1. and d[i]>2.5*v[i]]
    return p.split('/')[-1],len(A),[(i+1,round(float(d[i]),1),round(float(v[i]),1)) for i in k]
with X(3) as e:
    for n,L,k in e.map(f,sys.argv[1:]):
        if k: print(n,L,'images',k)

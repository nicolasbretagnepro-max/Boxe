# le corps passe-t-il derrière le nom affiché ? python verif_titre.py <mp4...>
import sys,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor as X
def f(p):
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',p,'-vf','crop=520:200:0:0','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout; A=np.frombuffer(r,np.uint8).reshape(-1,200,520)
    m=A.min(0)>165; ys,xs=np.where(m)
    if len(ys)<50: return p.split('/')[-1],None
    y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); B=A[:,y0:y1+1,x0:x1+4].astype(int); d=np.abs(B-np.median(B,0))>70; n=d.sum((1,2)); return p.split('/')[-1],int(n.max()),int((n>60).sum()),int(n.argmax()),(x0,y0,x1,y1)
with X(3) as e:
    for r in e.map(f,sys.argv[1:]):
        if r[1] is None or r[1]>60: print(*r)

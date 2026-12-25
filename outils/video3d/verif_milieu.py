"""Coupure entre le passage rapide et le ralenti (à raccorder : python raccord.py <mp4> --milieu=<image>). Toutes les vidéos de gestes.txt."""
import sys,importlib,subprocess,numpy as np; sys.path.insert(0,'.')
from concurrent.futures import ThreadPoolExecutor as X
from raccord import ecart
G=[l.split()[:2] for l in open('gestes.txt') if l.strip() and l[0]!='#']; V='../../public/videos/'; J=[]
import os
for g,n in G:
    if g=='garde' or not os.path.exists(V+n+'.mp4'): continue
    try: c=importlib.import_module(g)
    except Exception as e: print('import',g,e); continue
    if getattr(c,'CYCLE',0) or not getattr(c,'BOUCLE',True): continue
    J.append((g,n,4+int(round(c.END*24))+5))
def f(j):
    g,n,m=j; a=max(0,m-8); r=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',V+n+'.mp4','-vf',f"select='between(n,{a},{m+1})'",'-fps_mode','vfr','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout
    A=np.frombuffer(r,np.uint8).reshape(-1,1280,720,3); k=m-a; return g,n,m,round(ecart(A[k-1],A[k]),1),round(ecart(A[k-5],A[k-1]),1),round(ecart(A[k],A[k+1]),1)
with X(3) as e: R=sorted(e.map(f,J),key=lambda r:-r[3])
for r in R:
    print(('A RACCORDER ' if r[3]>=8 else 'ok          ')+'%-16s %-20s image %3d  coupure %5.1f  avant %5.1f  après %5.1f'%r)

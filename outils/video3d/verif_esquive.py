"""Une esquive montre-t-elle le coup qui passe ? Distance entre son gant et ma tête au plus près : « avant » proche de 0 = le coup va jusqu’à la tête, « cote » 20 = il passe à côté. Usage : verif_esquive.py <geste…>"""
import sys,importlib,numpy as np; sys.path.insert(0,'.')
from duo import tete
for g in sys.argv[1:]:
    try:
        b=importlib.import_module(g); best={}
        for t in np.arange(0,b.END,.01):
            o=b.pose(t)[1]; a=b.adv(t); T=tete(o)
            for m in 'LR':
                d=a['fist'+m]-T; r=np.linalg.norm(d)
                if m not in best or r<best[m][0]: best[m]=(r,t,d,T)
        for m,(r,t,d,T) in best.items():
            if r<.45: print(f"{g:12s} gant {m} {t:.2f}s dist {r*100:.0f} | cote {d[0]*100:.0f} avant {-d[1]*100:.0f} haut {d[2]*100:.0f} | tete deplacee de {100*(T-tete(b.pose(0)[1]))[0]:.0f} cm de cote")
    except Exception as e: print(g,type(e).__name__,e)

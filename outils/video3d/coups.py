"""Briques communes des coups : bas du corps d'un coup arrière ou avant, trajectoire du poing, retour en garde."""
import jab,direct,hook
from depl import *
GR=np.array(direct.G,float)
def avec(base,END,**mod):
    """pistes d'un geste existant, avec remplacements"""
    T={n:f for n,f in base.items() if n not in('lfk','rfk')}; T.update({n:(v if isinstance(v,K) else K(v)) for n,v in mod.items()}); return T
def chemin(G0,pts,END):
    """poignet : garde, points de passage, retour en garde"""
    d={0:tuple(G0)}; d.update(pts); d[END]=tuple(G0); return K(d)

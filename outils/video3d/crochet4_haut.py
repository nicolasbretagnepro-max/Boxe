"""Crochet arrière de l'adversaire, à hauteur de tempe, puis un pas arrière (il sort après avoir manqué)."""
import crochet4
from combo import *
END=2.3; COUPS=crochet4.COUPS; MAIN='R'; IMP=crochet4.IMP; PAS=-.27
T=enchaine([(crochet4,0,dict(ajout=dict(rw={0:(0,0,0),.30:(0,0,.010),.50:(0,0,.05),.84:(0,0,.05),1.03:(.01,.10,-.18),1.20:(0,.06,-.26),1.45:(-.05,.03,-.16),1.70:(-.06,0,-.10),2.0:(0,0,0)},lw={0:(0,0,0),.90:(0,0,0),1.10:(.05,-.02,-.17),1.28:(.06,-.02,-.19),1.50:(.06,0,-.08),1.72:(.05,0,-.05),2.0:(0,0,0)})))],END,[('r',1.16,1.34,0,PAS),('l',1.30,1.50,0,PAS)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)

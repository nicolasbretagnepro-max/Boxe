"""Direct de l'adversaire en avançant : il pousse fort, le pied arrière suit, il rentre dans la distance."""
import direct
from combo import *
END=1.9; COUPS=direct.COUPS; MAIN='R'; IMP=.60; PAS=.31
T=enchaine([(direct,0,dict(ajout=dict(rw={0:(0,0,0),.60:(0,0,0),.80:(0,.02,0),1.0:(-.02,.06,0),1.3:(-.03,.05,-.02),1.6:(0,0,0)})))],END,[('l',.30,.54,0,PAS),('r',.60,.86,0,PAS)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)

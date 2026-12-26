"""Crochet avant, direct, puis pivot : deux coups courts, les mains reviennent, puis tout le corps tourne de 45° sur le pied avant."""
import hook,direct,pivot
from combo import *
D2=.49; DP=1.20; IMP=.60+D2; END=2.55; MAIN='R'; PAS=0; BOUCLE=False; ANGLE=45; C0=(.165,-.25); COUPS=[(.28,.60,'L','C','l'),(.27+D2,.60+D2,'R')]; POUSSE=[(a+DP,b+DP,s) for a,b,s in pivot.POUSSE]; FENETRE=(.20,1.90)
T=enchaine([(hook,0,dict(ajout=dict(lw={.62:(0,0,0),.75:(.11,-.10,-.04),.86:(.13,-.06,-.05),.95:(.09,-.05,-.04),1.12:(0,0,0)}))),(direct,D2,dict(signe=-1,signew=0)),(pivot,DP,dict(pieds=1))],END)
A=lambda t:pivot.A(t-DP)
def raw(t): P={n:f(t) for n,f in T.items()}; P["A"]=A(t); return P
def pose(t): P,o=resout(T,t); P["A"]=A(t); return P,tourne(o,A(t),C0)

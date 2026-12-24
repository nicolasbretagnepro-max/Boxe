"""Parade, direct : la même main dévie son jab, puis part en direct par-dessus son bras, sans revenir à la joue."""
import parade,direct
from combo import *; from duo import *
D2=.47; IMP=.60+D2; END=1.85; MAIN='R'; CONTACT=1; COUPS=[(.31+D2,.60+D2,'R')]; COURT=[]; COTE='droite'; AZ=70; FENETRE=(.46,1.17); RALENTI=4.0
T=enchaine([(parade,0,{}),(direct,D2,dict(signe=-1,signew=0))],END)
ligne(T,'R',.31+D2,IMP)
VERT=[(.54,.78,('brasR','epauleR'))]
_f=resout(T,IMP)[1]['fistR']
adv=adversaire('jab',.19,VISAGE,.55,'L',retouche=dict(rw={0:(-.035,0,0),1.5:(-.035,0,0)},lw={0:(0,0,0),.50:(0,0,0),.575:(-.080,-.01,-.125),.66:(-.095,-.02,-.150),.80:(-.095,-.02,-.150),1.25:(0,0,0),1.5:(0,0,0)}),temps={0:0,.19:0,.80:.61,1.16:.70,1.55:1.15,1.85:1.45},face=(_f,IMP))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)

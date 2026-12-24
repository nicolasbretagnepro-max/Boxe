"""Esquive à gauche, crochet avant : son direct passe à l'extérieur, la hanche déjà chargée à gauche repart et emmène le crochet."""
import esquive,hook
from combo import *; from duo import *
D3=.46; IMP=.60+D3; END=1.90; MAIN='L'; COUPS=[(.28+D3,.60+D3,'L','C','l')]; COTE='gauche'; DESCENTE=.17; FENETRE=(.36,1.20)
T=enchaine([(esquive,0,dict(jusque=1.00,fondu=.32,ajout=dict(rw={0:(0,0,0),.44:(0,0,0),.62:(0.045,0.02,-0.02),.92:(0.045,0.02,-0.02),1.12:(0,0,0),1.3:(0,0,0)}))),(hook,D3,dict(lance=1,signe=1,signew=-1))],END)
VERT=[(.38,.68,('piedL','cuisseL')),(.44,.72,('centre','buste'))]
_f=resout(T,IMP)[1]['fistL']
adv=adversaire('direct',.14,VISAGE,.60,'R',retouche=dict(lw={0:(0,0,0),.60:(0,0,0),.68:(.085,-.05,0),.80:(.085,-.05,0),1.0:(0,0,0),1.25:(0,0,0)},rw={0:(0,0,0),.605:(0,0,0),.635:(-.01,-0.105,-0.072),.665:(0.010,-0.255,-0.204),.70:(0.010,-0.300,-0.240),.80:(0.008,-0.165,-0.192),.92:(0,0,-0.072),1.05:(0,0,0),1.25:(0,0,0)}),
 temps={0:0,.14:0,.74:.60,1.08:.70,1.50:1.00,1.90:1.25},face=(_f+np.array([-0.055,0,0]),IMP))   # sa main revient pendant que son corps est encore engagé : le crochet entre là
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)

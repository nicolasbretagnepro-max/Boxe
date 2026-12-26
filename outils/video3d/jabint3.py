"""Jab, esquive intérieure, crochet : tu jabes, il jabe aussi ; la tête passe à gauche de son bras, la hanche chargée emmène le crochet."""
import jab,esquive,hook
from combo import *; from duo import *
DE=.52; D3=.48+DE; IMP=.60+D3; END=2.70; MAIN='L'; COUPS=[(.28,.55,'L'),(.28+D3,.60+D3,'L','C','l')]; COTE='gauche'; AZ=60; PAS=.13; DESCENTE=.17; ADVSIM=1; SOL_SOMBRE=1; FENETRE=(.22,1.76); RALENTI=3.4
T=enchaine([(jab,0,{}),(esquive,DE,dict(jusque=1.00+DE,fondu=.32)),(hook,D3,dict(lance=1,signe=1,signew=-1))],END,[('l',.40+DE,.62+DE,0,PAS),('r',.60+DE,.80+DE,0,PAS),('r',1.56+DE,1.76+DE,0,-PAS),('l',1.73+DE,1.94+DE,0,-PAS)])
VERT=[(.38+DE,.68+DE,('piedL','cuisseL')),(.44+DE,.72+DE,('centre','buste'))]
adv=adversaire('jab',0,VISAGE,.55,'L',recul=.08,retouche=dict(lw={0:(0,0,0),.55:(0,0,0),.64:(.055,0,0),.70:(.06,0,-.02),.80:(.06,-.07,-.19),1.12:(.06,-.07,-.19),1.36:(0,0,0),1.5:(0,0,0)},rw={0:(0,0,0),.40:(0,0,0),.62:(-.05,.02,-.17),1.05:(-.05,.02,-.17),1.35:(0,0,0),1.5:(0,0,0)}),temps={0:0,.19+DE:0,.74+DE:.55,1.08+DE:.76,1.50+DE:1.15,1.95+DE:1.50,END:1.50},
 reel=dict(lw={0:(0,0,0),.22:(0,0,0),.44:(.06,0,-.16),.62:(.05,0,-.13),.78:(0,0,0),9:(0,0,0)},w={0:0.,.50:0.,.62:-.05,.80:-.03,.95:0.,9:0.}))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)

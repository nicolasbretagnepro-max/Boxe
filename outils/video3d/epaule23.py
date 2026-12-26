"""Touche épaule, direct, crochet : son poing glisse sur l'épaule, le direct part ; il avance quand même, la hanche avant chargée l'accueille d'un crochet."""
import epaule,direct,hook,epaule2
from combo import *; from duo import *
D2=epaule2.D2; D3=D2+.42; IMP=.60+D2; END=2.50; ADVSIM=1; MAIN='R'; EPAULE=1; T_EPAULE=.74; COUPS=[(.30+D2,.60+D2,'R'),(.31+D3,.60+D3,'L','C','l')]; COTE='droite'; AZ=80; DESCENTE=.10; FENETRE=(.34,1.72); PASADV=.20; PAS=.00
T=enchaine([(epaule,0,dict(jusque=.96,fondu=.34)),(direct,D2,dict(signe=-1,signew=1)),(hook,D3,dict(lance=1,signe=1,signew=-1))],END,[('l',1.18,1.36,0,PAS),('r',1.30,1.46,0,PAS),('r',1.92,2.08,0,-PAS),('l',2.06,2.22,0,-PAS)] if PAS else [])
_w=T['w']; T['w']=lambda t:_w(t)+.05*float(np.clip((t-1.16)/.16,0,1))*float(np.clip((1.95-t)/.3,0,1))   # le poids reste un peu en retrait : la tête ne passe pas devant le genou
ligne(T,'R',.34+D2,IMP)
VERT=epaule2.VERT
adv=adversaire('direct',.14,VISAGE,.60,'R',recul=.065,retouche=dict(rw=epaule2._devie(),lw=epaule2.LW_),temps={0:0,.14:0,.20:.06,.40:.26,.60:.46,.70:.56,.78:.64,.86:.72,1.14:1.04,1.60:1.20,2.00:1.25,2.50:1.25},
 reel=dict(rw={0:(0,0,0),1.02:(0,0,0),1.26:(-.05,.02,-.19),2.02:(-.05,.02,-.19),2.42:(0,0,0),9:(0,0,0)},lw={0:(0,0,0),1.10:(0,0,0),1.34:(.05,-.02,-.12),2.02:(.05,-.02,-.12),2.42:(0,0,0),9:(0,0,0)},**pas_adv(('l',1.17,1.35,-PASADV),('r',1.30,1.48,-PASADV),('r',1.62,1.80,PASADV),('l',1.76,1.94,PASADV))))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)

"""Touche épaule, direct : son poing glisse sur l'épaule, la hanche droite déjà tournée repart et le direct sort."""
import epaule,direct
from combo import *; from duo import *
D2=.54; IMP=.60+D2; END=2.00; MAIN='R'; EPAULE=1; T_EPAULE=.74; COUPS=[(.30+D2,.60+D2,'R')]; COTE='droite'; AZ=80; DESCENTE=.10; FENETRE=(.34,1.28)
T=enchaine([(epaule,0,dict(jusque=.96,fondu=.34)),(direct,D2,dict(signe=-1,signew=1))],END)
ligne(T,'R',.34+D2,IMP)
VERT=[(.38,.64,('piedR','cuisseR')),(.43,.71,('centre','buste')),(.48,.86,('epauleL',))]
LW_={0:(0,0,0),.66:(0,0,0),.90:(.075,-.05,-.13),1.12:(.075,-.05,-.13),1.25:(0,0,0)}   # sa main avant est descendue : le direct passe par là
_mk=lambda d:adversaire('direct',.14,VISAGE,.60,'R',recul=.065,retouche=dict(rw=d,lw=LW_),temps={0:0,.14:0,.20:.06,.40:.26,.60:.46,.70:.56,.78:.64,.86:.72,1.14:1.04,1.55:1.20,2.00:1.25})
def _devie(tours=5,r=.123):
    # même réglage que dans la touche épaule seule : son gant glisse sur l'avant puis le dessus de mon épaule
    E_={t:np.zeros(3) for t in epaule.CIBLE}; mk=lambda:{0:(0,0,0),.505:(0,0,0),**{t-.14:tuple(v) for t,v in E_.items()},.80:tuple(E_[.775]*.45),1.02:(0,0,0),1.25:(0,0,0)}
    for _ in range(tours):
        A_=_mk(mk())
        for t,u in epaule.CIBLE.items():
            e=resout(T,t)[1]['SL']+r*np.array(u)/np.linalg.norm(u)-A_(t)['fistR']; E_[t]=E_[t]+[-e[0],e[1],e[2]]
    return mk()
adv=_mk(_devie())
TG=T
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)

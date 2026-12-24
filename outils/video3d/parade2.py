"""Parade, direct : la même main dévie son jab, puis part en direct par-dessus son bras, sans revenir à la joue."""
import parade,direct
from combo import *; from duo import *
D2=.47; IMP=.60+D2; END=1.85; MAIN='R'; CONTACT=1; COUPS=[(.31+D2,.60+D2,'R')]; COURT=[]; COTE='droite'; AZ=70; FENETRE=(.46,1.17); RALENTI=4.0
T=enchaine([(parade,0,{}),(direct,D2,dict(signe=-1,signew=0))],END)
VERT=[(.54,.78,('brasR','epauleR'))]
_f=resout(T,IMP)[1]['fistR']
adv=adversaire('jab',.19,VISAGE,.55,'L',retouche=dict(rw={0:(-.035,0,0),1.5:(-.035,0,0)},lw={0:(0,0,0),.50:(0,0,0),.575:(-.080,-.01,-.125),.66:(-.095,-.02,-.150),.80:(-.095,-.02,-.150),1.25:(0,0,0),1.5:(0,0,0)}),temps={0:0,.19:0,.80:.61,1.16:.70,1.55:1.15,1.85:1.45},face=(_f,IMP))
TOUCHE=('R','L',.690,.765)   # ma main, la sienne, début et fin du contact : vérifié par verif3d.py
_ec=K({.665:.015,.690:-.004,.765:-.004,.80:.004})   # la main arrive par le côté, touche, accompagne, puis lâche
rejoint(T,adv,'R',[.665,.690,.701,.712,.738,.765],lambda o,A,t:A['fistL']+(2*RG+_ec(t))*nz(np.array([-.72,.18,.66])),.52,.95)   # il est plus loin que dans la parade seule : la main va chercher son gant
_lw=T['lw']; _ga=K({0:0,.56:0,.70:1,.86:1,1.05:0,END:0}); T['lw']=lambda t:np.asarray(_lw(t),float)+_ga(t)*np.array([-.025,-.015,.0])   # le gant avant laisse passer l'autre
ligne(T,'R',.31+D2,IMP)
TG=dict(T,lgd=lambda t:np.array([1.,.6,0.]))   # quand l'épaule vient trop près, le gant avant s'écarte par là : le coup adverse passe à côté
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)

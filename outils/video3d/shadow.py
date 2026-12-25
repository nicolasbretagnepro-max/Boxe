"""Shadow : six secondes et demie d'un round, à vitesse réelle. Avance, jab, pas de côté, 1-2, esquive et crochet, puis deux pas pour ressortir. Jamais arrêté, les mains reviennent après chaque coup."""
import jab,direct,esquive,hook
from combo import *
END=6.60; CYCLE=END; TOURS=2; RALENTI=1; LENTS=0; IMP=2.65; MAIN='L'; PAS=.12; DESCENTE=.19; AZ=-38; LIBRE=1; MPIEDS=.11
J1,J2,D2,ES,H3=.65,2.10,2.45,3.25,3.71
COUPS=[(.28+J1,.55+J1,'L'),(.28+J2,.55+J2,'L'),(.62+J2,.60+D2,'R'),(.28+H3,.60+H3,'L','C','l')]
PASS=[('l',.18,.35,0,.15),('r',.32,.50,0,.15),('l',.95,1.15,0,.10),('r',1.21,1.36,0,.10),('l',1.68,1.85,.17,0),('r',1.82,2.00,.17,0),('l',2.40,2.60,0,.12),('r',2.66,2.81,0,.12),
 ('r',4.86,5.05,-.04,-.19),('l',5.02,5.22,-.04,-.19),('r',5.40,5.59,-.13,-.18),('l',5.56,5.76,-.13,-.18)]
POUSSE=[(.10,.35,'R'),(1.60,1.85,'R'),(4.78,5.05,'L'),(5.32,5.59,'L')]
VERT=[(.38+ES,.68+ES,('piedL','cuisseL')),(.44+ES,.72+ES,('centre','buste'))]
T=enchaine([(jab,J1,{}),(jab,J2,{}),(direct,D2,dict(signe=-1,signew=0)),(esquive,ES,dict(jusque=1.00+ES,fondu=.32)),(hook,H3,dict(lance=1,signe=1,signew=-1))],END,PASS,lever=.014)
_pz=T['pz']; _calme=K({0:1,.12:1,.60:1,.88:0,1.45:0,1.60:1,2.05:1,2.30:0,3.35:0,3.60:0,4.70:0,4.95:1,END:1})
T['pz']=lambda t:float(_pz(t))-.011*float(_calme(t))*(1-np.cos(2*np.pi*t/.55))/2   # les genoux ne se figent jamais
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)

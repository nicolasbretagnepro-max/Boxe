"""Le carré : avant, à gauche, arrière, à droite. Toujours face au même mur, même écart de pieds, le pied du côté où l'on va part en premier."""
from depl import *
S=.74; END=3.55; IMP=.46; MAIN='L'; COUPS=[]; PAS=.16; LIBRE=1; MPIEDS=.125; BOUCLE=True
def etape(k,p,q,dx,dy): d=k*S; return [(p,.30+d,.46+d,dx,dy),(q,.43+d,.60+d,dx,dy)]
POUSSE=[(.22+k*S,.46+k*S,x) for k,x in enumerate('RRLL')]; FENETRE=(.14,3.10)
def piste(n,av,ar):
    """valeurs d'un pas qui part du pied avant (av) ou du pied arrière (ar), répétées sur les quatre côtés"""
    b=float(np.atleast_1d(GARDE[n])[0]) if n not in('w','pz') else {'w':.5,'pz':.985}[n]; q={0:b,.12:b}
    for k,v in enumerate((av,av,ar,ar)): q.update({round(t+k*S,3):x for t,x in v.items()})
    q[END]=b; return K(q)
T=corps(dict(trajet(etape(0,'l','r',0,PAS)+etape(1,'l','r',PAS,0)+etape(2,'r','l',0,-PAS)+etape(3,'r','l',-PAS,0),END),
 w=piste('w',{.22:.46,.34:.44,.46:.52,.60:.51,.76:.5},{.22:.54,.34:.56,.46:.48,.60:.49,.76:.5}),
 pz=piste('pz',{.22:.972,.38:.965,.60:.974,.76:.980},{.22:.972,.38:.965,.60:.974,.76:.980}),
 rfh=piste('rfh',{.22:.040,.34:.070,.44:.080,.60:.050,.76:.045},{.22:.045,.36:.055,.46:.050,.60:.045,.76:.045}),
 lfh=piste('lfh',{.22:.006,.30:.012,.46:.004,.60:.004,.76:.004},{.22:.008,.34:.030,.44:.040,.60:.008,.76:.004})),END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)

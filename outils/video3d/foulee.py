"""Un pas dans un enchaînement : le pied qui va dans le sens du pas part en premier, l'autre suit de la même distance ; le poids, les talons et la hauteur accompagnent.
foulee([(sens, instant, distance)]) : sens = avant, arriere, gauche, droite ; instant = quand le premier pied part. Donne les pas pour enchaine, puis accompagne le corps."""
from combo import *
SUITE=.20; DUR=.23
_AV=dict(w={-.12:0,-.02:-.05,.07:-.06,.23:.025,.38:.01,.54:0},pz={-.12:0,-.02:-.014,.11:-.020,.36:-.012,.54:0},rfh={-.10:0,-.02:.004,.08:.028,.19:.034,.40:.005,.52:0},lfh={-.10:0,0:.008,.22:0})
_AR=dict(w={-.14:0,0:.05,.14:.04,.26:-.03,.40:-.03,.58:0},pz={-.14:0,.02:-.014,.24:-.020,.44:-.010,.62:0},rfh={-.08:0,.04:.022,.16:.016,.28:0},lfh={-.06:0,.12:.030,.24:.036,.44:.006,.58:0})
_GA=dict(w={-.12:0,-.02:-.05,.08:-.07,.24:.04,.42:.02,.58:0},pz={-.12:0,-.02:-.016,.12:-.026,.42:-.012,.60:0},rfh={-.10:0,.08:.026,.18:.034,.42:.005,.54:0},lfh={-.10:0,0:.008,.22:0},pll={-.02:0,.12:1.8,.44:0})
_DR=dict(w={-.12:0,-.02:.05,.08:.07,.24:-.04,.42:-.02,.58:0},pz={-.12:0,-.02:-.016,.12:-.026,.42:-.012,.60:0},rfh={-.06:0,.10:.010,.22:0},lfh={-.06:0,.12:.030,.22:.038,.42:.005,.56:0},pll={-.02:0,.12:-1.8,.44:0})
_S=dict(avant=(_AV,'lr',0,1),arriere=(_AR,'rl',0,-1),gauche=(_GA,'lr',1,0),droite=(_DR,'rl',-1,0))
class foulee:
    def __init__(s,L):
        s.L=L; s.pas=[]
        for sens,t,d in L:
            _,p,x,y=_S[sens]; s.pas+=[(p[0],t,t+DUR,x*d,y*d),(p[1],t+SUITE,t+SUITE+DUR,x*d,y*d)]
    def pousse(s): return [(t-.06,t+.20,dict(avant='R',arriere='L',gauche='R',droite='L')[q]) for q,t,_ in s.L]
    def accompagne(s,T):
        for sens,t0,d in s.L:
            for n,q in _S[sens][0].items():
                f=K({-9.:0.,**{t0+a:v for a,v in q.items()},99.:0.}); b=T[n]; T[n]=(lambda b,f:lambda t:b(t)+f(t))(b,f)
        for n in('lfh','rfh'): T[n]=(lambda f:lambda t:max(0.,f(t)))(T[n])
        return T

"""Le jab de l’adversaire : il vient toucher avec un petit pas : le pied avant glisse, l'arrière suit, puis retour à la place de départ. Temps en secondes à vitesse réelle, impact à 0.55 ; aller 0,25 s, retour 0,27 s (relevés filmés)."""
from motion import *
IMP=.55; END=1.5; PAS=.14; MAIN='L'; COUPS=[(.28,.55,'L')]
k=K
G=(.157,.296,-.174)                       # garde : poignet avant (gauche, avant, haut) par rapport à la tête
T=dict(
 lfx=k({0:.165}),lfy=k({0:-.25,.30:-.25,.50:-.25-PAS,1.14:-.25-PAS,1.34:-.25,END:-.25}),lfz=k({0:0,.30:0,.40:.012,.50:0,1.14:0,1.24:.012,1.34:0,END:0}),rfx=k({0:-.165}),rfy=k({0:.30,.56:.30,.76:.30-PAS,1.00:.30-PAS,1.20:.30,END:.30}),rfz=k({0:0,.56:0,.66:.010,.76:0,1.00:0,1.10:.010,1.20:0,END:0}),
 lfa=k({0:15}),lfh=k({0:.004,.28:.012,.45:0,.7:0,.95:.004,END:.004}),
 # pied arrière : il pousse, le talon monte jusqu'à l'impact puis redescend avec le bras
 rfa=k({0:50,.27:50,.55:43,.64:43,.95:50,END:50}),
 rfh=k({0:.045,.24:.036,.38:.058,.50:.080,.56:.085,.64:.080,.92:.045,END:.045}),
 pel=k({0:40,.24:37,.34:41,.44:49,.52:53,.58:54,.66:52,.92:40,END:40}),
 tho=k({0:42,.26:38,.36:42,.46:55,.53:64,.58:66,.66:62,.94:42,END:42}),
 plf=k({0:5,.25:6,.55:6,.95:5}),pll=k({0:0}),
 tlf=k({0:8,.25:8,.55:11,.62:11,.95:8}),tll=k({0:0,.55:-1,.95:0}),
 pz=k({0:.985,.24:.968,.55:.972,.95:.985}),
 w=k({0:.5,.24:.47,.40:.52,.55:.58,.62:.58,.95:.5}),lat=k({0:0}),
 hyaw=k({0:8,.55:5,.95:8}),hpitch=k({0:19,.55:25,.64:25,.95:19}),hroll=k({0:0}),
 lcp=k({0:12,.30:12,.55:26,.60:26,.92:12}),lce=k({0:7,.30:8,.46:18,.55:26,.60:26,.92:7}),
 rcp=k({0:14,.55:18,.95:14}),rce=k({0:4,.55:6,.95:4}),
 # le poing part droit de la garde vers la cible, sans s'armer, et revient par le même chemin
 lw=k({0:G,.30:G,0.36:(np.float64(0.1433), np.float64(0.3374), np.float64(-0.1658)),0.42:(np.float64(0.1104), np.float64(0.4368), np.float64(-0.1461)),0.48:(np.float64(0.0638), np.float64(0.5777), np.float64(-0.1182)),0.53:(np.float64(0.0268), np.float64(0.6895), np.float64(-0.0961)),0.55:(np.float64(0.02), np.float64(0.7103), np.float64(-0.092)),0.59:(np.float64(0.0207), np.float64(0.7082), np.float64(-0.0924)),0.66:(np.float64(0.0584), np.float64(0.5943), np.float64(-0.115)),0.74:(np.float64(0.1104), np.float64(0.4368), np.float64(-0.1461)),0.81:(np.float64(0.146), np.float64(0.3291), np.float64(-0.1674)),.88:G,END:G}),
 # coude : sous le poing pendant l'aller, il ne s'ouvre qu'à la toute fin
 le=k({0:(.25,.1,-1),.42:(.22,.1,-1),.50:(.42,.05,-.9),.55:(.8,0,-.6),.60:(.8,0,-.6),.74:(.25,.1,-1),END:(.25,.1,-1)}),
 lb=k({0:(.8,.6,.1),.38:(.8,.5,.25),.46:(.6,.35,.7),.55:(.05,.2,1),.60:(.05,.2,1),.72:(.6,.45,.6),.86:(.8,.6,.1),END:(.8,.6,.1)}),
 rw=k({0:(-.143,.118,-.125)}),re=k({0:(-.35,.25,-1)}),rb=k({0:(-.85,.5,.1)}),
)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t):
    P=raw(t); P.update(px=0,py=0,upmix=.6); return balanced(P)

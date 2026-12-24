"""Squat, puis deux jabs légers, mains vides : on descend, on remonte, et la main avant touche deux fois. Pieds de face, talons au sol."""
from gym import *; mains()
END=3.0; LIBRE=1; MAIN='L'; IMP=1.98; AZ=-48; RALENTI=1.; MIROIR=(.90,1.06); FENETRE=(0,END); COUPS=[(1.76,1.98,'L'),(2.22,2.44,'L')]
B0,B1,H0_,H1=.12,.92,1.04,1.72
f=lambda a,b:K({0:a,B0:a,B1:b,H0_:b,H1:a,END:a}); g=lambda a,m,b:K({0:a,B0:a,.50:m,B1:b,H0_:b,1.40:m,H1:a,END:a})
PZ=f(Z0-.022,Z0-.470); PLF=g(3,19,32); TLF=g(4,19,28); CY=f(-.055,-.050); HP=g(8,11,9)
G=(.128,.225,-.150); D1=(1.76,1.84,1.91,1.98,2.02,2.18); D2=(2.22,2.30,2.37,2.44,2.48,2.68)
def coup(a,m1,m2,v): return {t:x for D in(D1,D2) for t,x in zip(D,(a,m1,m2,v,v,a))}
k=lambda a,m1,m2,v:K({0:a,**coup(a,m1,m2,v),END:a})
LW=k(G,(.105,.375,-.135),(.062,.510,-.115),(.018,.640,-.100)); LE=k((.35,.2,-1),(.26,.12,-1),(.42,.05,-.9),(.75,0,-.65)); LB=k((.8,.6,.1),(.75,.5,.35),(.45,.35,.75),(.08,.2,1))
PEL=k(0.,3.,7.,9.); THO=k(0.,8.,17.,23.); CP=k(12.,14.,20.,24.); CE=k(6.,9.,16.,22.); HR=k(.004,.012,.024,.030)
VERT=[(.30,B1,('cuisseL','cuisseR')),(1.10,1.66,('cuisseL','cuisseR','centre')),(1.78,2.06,('epauleL','brasL')) ,(2.24,2.52,('epauleL','brasL'))]
def raw(t):
    return dict(DEB,lfx=.185,rfx=-.185,lfa=-15.,rfa=15.,lka=-17.,rka=17.,rfh=HR(t),pz=PZ(t),plf=PLF(t),tlf=TLF(t),hpitch=HP(t),cy=CY(t),pel=PEL(t),tho=THO(t),lcp=CP(t),lce=CE(t),rcp=12.,rce=6.,lw=tuple(LW(t)),le=tuple(LE(t)),lb=tuple(LB(t)),rw=(-.120,.190,-.135),re=(-.35,.2,-1),rb=(-.8,.6,.1))
def pose(t): return resoutl(raw(t))

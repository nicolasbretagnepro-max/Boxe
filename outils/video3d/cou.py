"""Cou, tout en douceur : regarde à gauche, à droite, puis penche l'oreille vers chaque épaule. Les épaules ne bougent pas. Jamais de grand cercle vers l'arrière."""
from gym import *; mains()
T=8.0; END=T; CYCLE=T; TOURS=1; RALENTI=1; LENTS=0; COUPS=[]; MAIN='R'; IMP=1.1; AZ=-14; HAUT=2; PROFIL=172; TETE=1
Y=KP({0:0,.10:0,.95:48,1.30:48,2.0:0,2.10:0,2.95:-48,3.30:-48,4.0:0,7.9:0},T); R_=KP({0:0,4.0:0,4.10:0,4.95:26,5.30:26,6.0:0,6.10:0,6.95:-26,7.30:-26,7.95:0},T)
VERT=[(.15,1.95,('cou',)),(2.15,3.95,('cou',)),(4.15,5.95,('cou',)),(6.15,7.92,('cou',))]
REP=(16.,-76.,164.,10.)
def raw(t): return dict(DEB,lfx=.13,rfx=-.13,lfa=-9.,rfa=9.,pz=Z0-.002,hyaw=Y(t),hroll=R_(t),hpitch=4.,cy=.088,lcp=1.,rcp=1.,lce=-1.,rce=-1.,lfk=REP,rfk=REP,upmix=0.)
def pose(t): return resoutl(raw(t))

"""Goblet squat : haltère à la verticale contre la poitrine, dos droit, coudes qui passent entre les genoux."""
import squat as Q; from gym import *; mains('_ouvertes')
END=Q.END; LIBRE=1; COUPS=[]; MAIN='R'; IMP=1.35; AZ=-46; RALENTI=1.; MIROIR=Q.MIROIR; FENETRE=Q.FENETRE; VERT=[(.35,2.60,('cuisseL','cuisseR','centre'))]; CONTACT=1
GL=repere((-.10,-.62,.78),(1,-.05,.1)); GR=repere((.10,-.62,.78),(-1,-.05,.1))
def pose(t):
    P=dict(Q.raw(t)); P.update(lfx=.20,rfx=-.20,plf=P['plf']*.9,tlf=P['tlf']*.72,lcp=6.,rcp=6.,le=(.55,.1,-1),re=(-.55,.1,-1),cy=P['cy']+.024); P.pop('lb');P.pop('rb'); P['lb']=(1,.1,0);P['rb']=(-1,.1,0)
    for k_ in range(2):
        P,o=resoutl(P,3 if k_==0 else 1); n=(o['SL']+o['SR'])/2; A=o['D']['spine01'] if 'spine01' in o['D'] else np.eye(3); c=n+A@np.array([0,-.158,-.115])
        for k,G,sg in(('l',GL,1),('r',GR,-1)): P[k+'gh']=G; P[k+'ww']=c+np.array([sg*.049,0,0])-G[:,2]*.085+G[:,1]*.022
    P,o=resoutl(P,1); o['halt']=c; return P,o
def objet(o,t): c=o['halt'] if 'halt' in o else (paume(o,'L')[0]+paume(o,'R')[0])/2; return dict(halteres=[(c-np.array([0,0,.09]),(0,-.10,1))])
def raw(t): return pose(t)[0]

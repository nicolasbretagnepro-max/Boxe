"""mesures.py : ce que montre vraiment chaque vidéo (pas, coups, hauteur, tête, rotation, adversaire), dans mesures.json.
L'app s'en sert pour vérifier que chaque consigne correspond à sa vidéo. Seul ou avec une liste de gestes à remesurer."""
import sys,os,json,hashlib,importlib,numpy as np
ICI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,ICI); os.chdir(ICI)
import re
from multiprocessing import Pool
def signature(g):
    """empreinte du geste et de tous les fichiers qu'il nomme, de proche en proche : si le jab change, le 1-2 est à remesurer. Même calcul dans src/data/mesures.test.ts"""
    vus,file=set(),[g]
    while file:
        f=file.pop()
        if f in vus or not os.path.exists(f+'.py'): continue
        vus.add(f); file+=set(re.findall(r'[A-Za-z_0-9]+',open(f+'.py',encoding='utf8').read()))
    h=hashlib.sha1()
    for f in sorted(vus): h.update(open(f+'.py','rb').read())
    return h.hexdigest()[:10]
def mesure(l):
    g,nom=l
    try:
        c=importlib.import_module(g); T=getattr(c,'CYCLE',0) or c.END; ts=np.arange(0,T+1e-6,float(os.environ.get('PASM',.04))); R=[c.pose(float(t)) for t in ts]; O=[r[1] for r in R]; P0=[r[0] for r in R]
        d={'geste':g,'sig':signature(g),'duree':round(float(T),2)}; pied={}
        for s,n in(('L','avant'),('R','arriere')):
            B=np.array([o['ball'+s] for o in O]); f=-100*(B[:,1]-B[0,1]); x=100*(B[:,0]-B[0,0]); pied[n]=dict(av=round(max(0,f.max())),rec=round(max(0,-f.min())),g=round(max(0,x.max())),d=round(max(0,-x.min())),leve=round(100*(B[:,2].max()-B[:,2].min())))
        d['pied']=pied; A=[p.get('A',0) for p in P0 if isinstance(p,dict)]; d['tourne']=round(float(max(A,key=abs))) if A else 0
        h=np.array([o['pos']['head'] for o in O]); mil=np.array([(o['ballL']+o['ballR'])/2 for o in O]); r=h-mil; r=r-r[0]
        d['tete']=dict(g=round(100*max(0,r[:,0].max())),d=round(100*max(0,-r[:,0].min())),bas=round(100*max(0,-(h[:,2]-h[0,2]).min())))
        d['talon']=round(100*max(o['heelR'][2]-O[0]['heelR'][2] for o in O)) if 'heelR' in O[0] else None
        S=np.array([o['SL'][:2]-o['SR'][:2] for o in O]); a=np.degrees(np.unwrap(np.arctan2(S[:,1],S[:,0]))); d['buste']=round(float(a.max()-a.min()))
        C=[]
        for k in getattr(c,'COUPS',[]) or []:
            t,s=k[1],k[2]; o=c.pose(float(t))[1]; hz=o['fist'+s][2]; C.append(dict(t=round(float(t),2),main='gauche' if s=='L' else 'droite',type=(k[3] if len(k)>3 else 'D'),haut=round(100*float(hz)),cible='corps' if hz<O[0]['pos']['head'][2]-.22 else 'visage',portee=round(100*float(np.linalg.norm((o['fist'+s]-o['pos']['head'])[:2])))))
        d['coups']=C; adv=getattr(c,'adv',None)
        if adv:
            M=[]; 
            for t,o in zip(ts,O):
                q=adv(float(t)); H=o['pos']['head']+o['D']['head']@np.array([0,-.030,.085]); M.append([np.linalg.norm(q['fist'+s]-H) for s in 'LR']+[np.linalg.norm(q['fist'+s]-o['fist'+u]) for s in 'LR' for u in 'LR']+[q['pos']['head'][1],q['ballL'][1]])
            M=np.array(M); d['adv']=dict(clip=getattr(adv,'nom','?'),gaucheTete=[round(100*M[:,0].min()),round(float(ts[M[:,0].argmin()]),2)],droiteTete=[round(100*M[:,1].min()),round(float(ts[M[:,1].argmin()]),2)],gantTouche=round(100*M[:,2:6].min()),avance=round(100*(M[:,7]-M[0,7]).max()),recule=round(-100*(M[:,7]-M[0,7]).min()))
        return nom,d
    except Exception as e: return nom,dict(geste=g,erreur=f'{type(e).__name__} {e}')
if __name__=='__main__':
    F=os.environ.get('GESTES') or 'gestes.txt'; L=[l.split()[:2] for l in open(F) if l.strip() and l[0]!='#']; J={}
    if len(sys.argv)>1 and os.path.exists('mesures.json'): J=json.load(open('mesures.json')); L=[l for l in L if l[0] in sys.argv[1:]]
    with Pool(int(os.environ.get('N',4))) as p: J.update(dict(p.imap_unordered(mesure,L,chunksize=2)))
    json.dump(dict(sorted(J.items())),open('mesures.json','w'),ensure_ascii=False,indent=0,separators=(',',':')); print(len(J),'vidéos mesurées',[k for k,v in J.items() if 'erreur' in v],[v['erreur'] for v in J.values() if 'erreur' in v][:3])

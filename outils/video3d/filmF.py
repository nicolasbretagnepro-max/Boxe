"""Vidéo finale d'un geste, au format de l'app : 720x1280, trois vues synchronisées, style futuriste.
filmF.py <geste> [images...]  -> out/F_<geste>/ (reprise possible). ECH=n : échantillons."""
import sys,os,time,importlib,json
os.environ['LIEN']='1'
from lookD import *; from PIL import Image
c=sys.argv[1]; clip=importlib.import_module(c); FPS=24; END=clip.END; D=os.path.abspath(f'out/F_{c}')+'/'; os.makedirs(D,exist_ok=True)
def ral(a,b,k): n=int(round((b-a)*FPS*k)); return [a+(b-a)*i/n for i in range(n)]
PO=getattr(clip,'POUSSE',[]); BC=getattr(clip,'BOUCLE',True)
if c=='garde': TS=ral(0,END,1)
else:
    CP=clip.COUPS or [(a,b) for a,b,_ in PO]; a=max(0,CP[0][0]-.06); z=CP[-1][1]+(.10 if clip.COUPS else .16); a,z=getattr(clip,'FENETRE',(a,z)); k=getattr(clip,'RALENTI',4.6 if z-a<.9 else 3.4)
    TS=[0]*4+ral(0,END,1)+[END]*5+ral(0,a,1.5)+ral(a,z,k)+ral(z,END,2.1 if k>4 else 1.5)+[END]*6
TS=[round(float(t),5) for t in TS]; first={}; plan=[]
for i,t in enumerate(TS): k=(t,i) if c=='garde' else t; first.setdefault(k,i); plan.append(first[k])
# geste qui ne revient pas à sa place (pivot) : fondu court au lieu d'un saut
json.dump(dict(plan=plan,step=[0]*len(TS),t=TS,fondu=[] if BC else [i for i in range(1,len(TS)+1) if TS[i-1]==END and TS[i%len(TS)]==0]),open(D+'plan.json','w'))
# caméras : (position, visée, focale)
droite=dict(corps=((-3.75,-3.45,1.35),(-.02,-.20,.91),80),pieds=((-1.62,-2.02,.66),(.015,-.05,.135),70),dessus=((0,-.34,6),101))
gauche=dict(corps=((3.75,-3.45,1.33),(.02,-.17,.905),80),pieds=((2.72,-.95,.60),(.0,-.04,.125),84),dessus=None)
CAM=dict(garde=dict(corps=None,pieds=((1.75,-2.15,.62),(.02,.0,.12),92),dessus=((.0,-.06,6),140)),
 pas=dict(corps=((-4.3,-2.7,1.30),(0,-.07,.905),81),pieds=((-2.0,-1.75,.62),(.0,-.07,.125),74),dessus=((0,-.12,6),138)),
 lateral=dict(corps=((-1.2,-5.0,1.32),(.07,-.05,.905),80),pieds=((-.75,-2.65,.70),(.08,-.05,.125),74),dessus=((.07,-.06,6),134)),
 pivot=dict(corps=((1.9,-4.75,1.32),(.08,-.05,.905),80),pieds=((1.35,-2.5,.80),(.10,-.02,.115),74),dessus=((.08,-.08,6),134)),
 uppercut5=gauche,corps3=gauche,hook=dict(corps=((.95,-5.,1.3),(-.03,-.02,.915),84),pieds=gauche['pieds'],dessus=None))
FIXE=('jab','direct','undeux','garde')   # cadrages déjà validés
def cadre_dessus():
    """vue de dessus calée sur la course réelle du geste, sans jamais grossir plus que le crochet validé (140)"""
    B=[]
    for t in np.arange(0,END+.001,.03):
        o=clip.pose(t)[1]; X=np.array(list(o['pos'].values())+[o['fistL'],o['fistR']]); k=6/(6-X[:,2]); B+=[(X[:,0]*k).min(),(X[:,0]*k).max()],[(X[:,1]*k).min(),(X[:,1]*k).max()]
    B=np.array(B).reshape(-1,2,2); a,b=B[:,:,0].min(0),B[:,:,1].max(0); m=(a+b)/2; d=b-a+.36; m[1]+=.045   # .32 : gants et épaisseur du corps ; décalage : le dos dépasse des articulations
    return (float(m[0]),float(m[1]),6),float(min(140,6*36/max(d[0]*458/357,d[1])))
V=dict(getattr(clip,'CAM',None) or CAM.get(c,droite))
if c not in FIXE: V['dessus']=cadre_dessus()
def orbite(i): a=np.radians(-38+360*i/len(TS)); return ((5.15*np.sin(a),-5.15*np.cos(a),1.32),(-.02,-.0,.905),84)
if __name__=='__main__':
    todo=[int(x) for x in sys.argv[2:]] or sorted(set(plan)); sc=reset(); cycles(sc,8,720,1280); F=buildW(sc,c,clip,'F'); sc.cycles.samples=int(os.environ.get('ECH',10))
    gd=bpy.data.materials.get('gantD'); installe(F,gd); A=activation2(clip,TS)
    if os.environ.get('REFAIRE'):   # REFAIRE=buste : recalcule seulement les images où cette zone est allumée (reprise possible)
        k=CAN.index(os.environ['REFAIRE']); vu=D+'refait_'+os.environ['REFAIRE']+'.txt'; deja=set(open(vu).read().split()) if os.path.exists(vu) else set()
        todo=[i for i in sorted(set(plan)) if A[i,k]>.03 and str(i) not in deja]; print('à refaire :',len(todo),flush=True)
    c1=cam(sc,(0,-5,1),(0,0,1),80); c2=cam(sc,V['pieds'][0],V['pieds'][1],V['pieds'][2]); c3=cam(sc,(0,0,1),(0,0,0),80); c3.location=V['dessus'][0]; c3.rotation_euler=(0,0,np.pi); c3.data.lens=V['dessus'][1]; last=None
    for i in todo:
        f=f'{D}{i:04d}.png'
        if os.path.exists(f) and not sys.argv[2:] and not os.environ.get('REFAIRE'): continue
        t=TS[i]; t0=time.time()
        if t!=last: F.set(clip.pose(t)[1],t); last=t
        allumer(F,A[i]); p,l,z=V['corps'] or orbite(i); aim(c1,p,l); c1.data.lens=z; im=Image.new('RGB',(720,1280),DIV['F'])
        for q,(w,h),pos in((c1,(720,816),(0,0)),(c2,(357,458),(0,822)),(c3,(357,458),(363,822))):
            sc.camera=q; sc.render.resolution_x=w; sc.render.resolution_y=h; g=f'/tmp/bF_{c}.png'; sc.render.filepath=g; bpy.ops.render.render(write_still=True); im.paste(Image.open(g).convert('RGB'),pos)
        im.save(f+'.tmp.png'); os.rename(f+'.tmp.png',f); os.environ.get('REFAIRE') and open(vu,'a').write(f'{i}\n'); print(i,t,round(time.time()-t0,1),flush=True)

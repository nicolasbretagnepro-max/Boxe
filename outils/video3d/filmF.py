"""Vidéo finale d'un geste, au format de l'app : 720x1280, trois vues synchronisées, style futuriste.
filmF.py <geste> [images...]  -> out/F_<geste>/ (reprise possible). ECH=n : échantillons."""
import sys,os,time,importlib,json
os.environ['LIEN']='1'
from lookD import *; from PIL import Image
c=sys.argv[1]; clip=importlib.import_module(c); FPS=24; END=clip.END; D=os.path.abspath(f'out/F_{c}')+'/'; os.makedirs(D,exist_ok=True)
def ral(a,b,k): n=int(round((b-a)*FPS*k)); return [a+(b-a)*i/n for i in range(n)]
if c=='garde': TS=ral(0,END,1)
else:
    a=max(0,clip.COUPS[0][0]-.06); z=clip.COUPS[-1][1]+.10
    TS=[0]*4+ral(0,END,1)+[END]*5+ral(0,a,1.5)+ral(a,z,4.6)+ral(z,END,2.1)+[END]*6
TS=[round(float(t),5) for t in TS]; first={}; plan=[]
for i,t in enumerate(TS): k=(t,i) if c=='garde' else t; first.setdefault(k,i); plan.append(first[k])
json.dump(dict(plan=plan,step=[0]*len(TS),t=TS),open(D+'plan.json','w'))
# caméras : (position, visée, focale)
droite=dict(corps=((-3.75,-3.45,1.35),(-.02,-.20,.91),80),pieds=((-1.62,-2.02,.66),(.015,-.05,.135),70),dessus=((0,-.34,6),101))
CAM=dict(garde=dict(corps=None,pieds=((1.75,-2.15,.62),(.02,.0,.12),92),dessus=((.0,-.06,6),140)))
V=CAM.get(c,droite)
def orbite(i): a=np.radians(-38+360*i/len(TS)); return ((5.15*np.sin(a),-5.15*np.cos(a),1.32),(-.02,-.0,.905),84)
if __name__=='__main__':
    todo=[int(x) for x in sys.argv[2:]] or sorted(set(plan)); sc=reset(); cycles(sc,8,720,1280); F=buildW(sc,c,clip,'F'); sc.cycles.samples=int(os.environ.get('ECH',10))
    gd=bpy.data.materials.get('gantD'); installe(F,gd); A=activation2(clip,TS)
    c1=cam(sc,(0,-5,1),(0,0,1),80); c2=cam(sc,V['pieds'][0],V['pieds'][1],V['pieds'][2]); c3=cam(sc,(0,0,1),(0,0,0),80); c3.location=V['dessus'][0]; c3.rotation_euler=(0,0,np.pi); c3.data.lens=V['dessus'][1]; last=None
    for i in todo:
        f=f'{D}{i:04d}.png'
        if os.path.exists(f) and not sys.argv[2:]: continue
        t=TS[i]; t0=time.time()
        if t!=last: F.set(clip.pose(t)[1],t); last=t
        allumer(F,A[i]); p,l,z=V['corps'] or orbite(i); aim(c1,p,l); c1.data.lens=z; im=Image.new('RGB',(720,1280),DIV['F'])
        for q,(w,h),pos in((c1,(720,816),(0,0)),(c2,(357,458),(0,822)),(c3,(357,458),(363,822))):
            sc.camera=q; sc.render.resolution_x=w; sc.render.resolution_y=h; g=f'/tmp/bF_{c}.png'; sc.render.filepath=g; bpy.ops.render.render(write_still=True); im.paste(Image.open(g).convert('RGB'),pos)
        im.save(f+'.tmp.png'); os.rename(f+'.tmp.png',f); print(i,t,round(time.time()-t0,1),flush=True)

"""Montages. film.py <A|B|C> <morceau> <nb morceaux> [pas] -> images dans out/<A|B|C>/ (reprise possible)"""
import sys,os,time,importlib,json
which,sh,ns=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); step=int(sys.argv[4]) if len(sys.argv)>4 else 1
from lookC import *
from lookV import buildV,STY
from lookW import buildW,DIV
clipn=os.environ.get('CLIP','hook'); clip=importlib.import_module(clipn); FPS=24
D=os.environ.get('OUT','out/')+which+'/'; os.makedirs(D,exist_ok=True)
sm=lambda x:(lambda x:x*x*(3-2*x))(np.clip(x,0,1)); mixv=lambda a,b,s:tuple(np.asarray(a)*(1-s)+np.asarray(b)*s)
END=clip.END; IMP=clip.IMP
def seg(a,b,sec): n=int(round(sec*FPS)); return [a+(b-a)*i/n for i in range(n)]
def orb(az,rad,z,lz=.92): return ((rad*np.sin(r(az)),-rad*np.cos(r(az)),z),(0,-.03,lz))
S=[]   # liste d'images : dict(t, cam=(pos,look,lens), ...)
if which=='A':
    c0=orb(11,4.7,1.25)
    for t in [0]*5+seg(0,END,END)+[END]*3: S.append(dict(t=t,cam=(*c0,72)))
    n=int(3.0*FPS)
    for i in range(n): S.append(dict(t=IMP*i/n,cam=(*orb(11+6*sm(i/n),4.7-.35*sm(i/n),1.25),72)))
    n=int(4.2*FPS)
    for i in range(n):
        s=sm(i/(n-1)); dip=np.sin(np.pi*s)**2; S.append(dict(t=IMP,cam=(*orb(17+138*s,4.35-.35*dip,1.25-.62*dip,.92-.20*dip),72)))
    cb=orb(155,4.35,1.25)
    for t in seg(IMP,END,1.5)+[END]*5+seg(0,END,3.0)+[END]*5: S.append(dict(t=t,cam=(*cb,72)))
elif which[0] in 'BVF':
    for t in [0]*4+seg(0,END,END)+[END]*5+seg(0,END,5.6)+[END]*6: S.append(dict(t=t))
else:
    full=((.9,-5.,1.3),(0,-.02,.93),80); legs=((1.5,-4.75,1.1),(.0,-.02,.88),84); foot=((1.75,-2.35,1.45),(.09,-.07,.27),84); bust=((.75,-4.95,1.25),(-.05,-.02,.925),84)
    def add(ts,a,b,step,frac=.75):
        n=len(ts)
        for i,t in enumerate(ts):
            s=sm(i/(n*frac)); S.append(dict(t=t,cam=tuple([mixv(a[0],b[0],s),mixv(a[1],b[1],s),a[2]*(1-s)+b[2]*s]),step=step))
    hold=lambda sec:[None]*int(sec*FPS)
    def H(sec): S.extend([dict(S[-1]) for _ in range(int(sec*FPS))])
    add([0]*4+seg(0,END,END)+[END]*4,full,full,0); add(seg(0,.25,1.1),full,legs,1); H(.7); add(seg(.25,.50,1.3),legs,foot,2); H(.8); add(seg(.50,IMP,1.4),foot,bust,3); H(1.0); add(seg(IMP,END,1.7),bust,full,4); H(.4); add(seg(0,END,END)+[END]*5,full,full,0)
key=lambda d:json.dumps(d,default=float,sort_keys=True)
first={}; plan=[]
for i,d in enumerate(S): k=key(d); first.setdefault(k,i); plan.append(first[k])
json.dump(dict(plan=plan,step=[d.get('step',0) for d in S],t=[float(d['t']) for d in S]),open(D+'plan.json','w'))
if __name__=='__main__' and sh>=0:
    todo=[i for i in sorted(set(plan)) if (i in map(int,os.environ['IMGS'].split(',')) if 'IMGS' in os.environ else i%step==0)][sh::ns]
    sc=reset(); cycles(sc,8,720,1280)
    if which=='A':
        F=build(sc,clipn); sc.view_settings.look='AgX - Medium High Contrast'; sc.camera=cam(sc,(0,0,0),(0,0,1),72); dof=sc.camera.data.dof; dof.use_dof=True; dof.aperture_fstop=3.5
    elif which[0] in 'BVF':
        if which=='B': F=buildB(sc,clipn,clip); sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=-.5
        elif which in DIV: F=buildW(sc,clipn,clip,which); sc.cycles.samples=10
        else: F=buildV(sc,clipn,clip,which)
        A=activation(clip,[d['t'] for d in S]); c1=cam(sc,(.95,-5.,1.3),(-.03,-.02,.915),84); c2=cam(sc,(1.75,-2.15,.62),(.06,-.12,.125),122); c3=cam(sc,(0,0,1),(0,0,0),80); c3.location=(.045,-.13,6); c3.rotation_euler=(0,0,np.pi); c3.data.lens=140
    else:
        F=buildC(sc,clipn,clip); sc.cycles.use_denoising=False; sc.cycles.samples=16; sc.camera=cam(sc,(0,0,0),(0,0,1),80)
        tt=np.arange(0,IMP+.09,.01); PO=[clip.pose(t)[1] for t in tt]; fist=np.array([o['fistL'] for o in PO]); heel=np.array([o['heelL'] for o in PO]); red=emi('trait',hexc('#E23B2E')); trails=[]
    last=None
    for i in todo:
        f=f'{D}{i:04d}.png'
        if os.path.exists(f): continue
        d=S[i]; t=d['t']; t0=time.time()
        if last!=t: o=clip.pose(t)[1]; F.set(o,t); last=t
        if which=='A':
            p,l,z=d['cam']; aim(sc.camera,p,l); sc.camera.data.lens=z; dof.focus_distance=(mathutils.Vector(p)-mathutils.Vector((0,-.1,p[2]))).length; sc.render.filepath=f; bpy.ops.render.render(write_still=True)
        elif which[0] in 'BVF':
            from PIL import Image
            F.act(A[i]); im=Image.new('RGB',(720,1280),STY[which]['div'] if which in STY else DIV.get(which,(12,15,21)))
            
            old='out/B_v1/%04d.png'%i; part=which=='B' and os.path.exists(old) and not(.56<=t<=.86)   # retouche : seule la vue de dessus change hors impact
            if part: im=Image.open(old).convert('RGB')
            for c,(w,h),pos in((c1,(720,816),(0,0)),(c2,(357,458),(0,822)),(c3,(357,458),(363,822)))[2 if part else 0:]:
                sc.camera=c; sc.render.resolution_x=w; sc.render.resolution_y=h; g=f'/tmp/b{which}{sh}.png'; sc.render.filepath=g; bpy.ops.render.render(write_still=True); im.paste(Image.open(g).convert('RGB'),pos)
            im.save(f+'.tmp.png'); os.rename(f+'.tmp.png',f)
        else:
            p,l,z=d['cam']; aim(sc.camera,p,l); sc.camera.data.lens=z; F.cast(o,t,F.sm)
            for q in trails: bpy.data.objects.remove(q)
            trails=[]; st=d['step']
            if st==2:   # arc du talon, tracé juste à l'extérieur du pied, avec sa pointe de flèche
                k=(tt>=.27)&(tt<=min(t,IMP)+1e-6); b=np.array(o['ballL'][:2]); Q=b+1.62*(heel[k][:,:2]-b); L=np.linalg.norm(np.diff(Q,axis=0),axis=1).sum() if len(Q)>1 else 0
                if L>.03:
                    trails.append(ribbon('talon',Q,.034,red,z=.006,closed=False)); d_=nz(np.append(Q[-1]-Q[-4],0))[:2]; n_=np.array([-d_[1],d_[0]]); e_=Q[-1]
                    trails.append(mesh('pointe',[(*(e_+n_*.05),.007),(*(e_-n_*.05),.007),(*(e_+d_*.085),.007)],[(0,1,2)],red,smooth=False))
            sc.render.filepath=f; bpy.ops.render.render(write_still=True)
        print(i,round(t,3),round(time.time()-t0,1),flush=True)

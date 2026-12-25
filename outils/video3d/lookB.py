"""Décryptage : mannequin mat, la partie du corps qui travaille s'allume. Trois vues synchronisées."""
from lookA import *
GROUPS=dict(pied=['foot.L','toe','lowerleg'],bassin=['pelvis','upperleg','root','spine05','spine04'],buste=['spine03','spine02','spine01','clavicle','shoulder01'],bras=['upperarm','lowerarm','wrist'])
def gweights(part):
    q=C['parts'][part]; g=np.zeros((len(q['v']),4))
    for i,n in enumerate(names):
        for k,(nm,l) in enumerate(GROUPS.items()):
            if any(n.startswith(p) for p in l) and not n.endswith('.R'): g[:,k]+=q['w'][:,i]
    return g
def activation(clip,ts):
    """vitesse de chaque segment, rapportée à son propre pic, sur l'aller seulement"""
    tt=np.arange(0,clip.END+.001,.01); P=[clip.raw(t) for t in tt]; F=np.array([clip.pose(t)[1]['fistL'] for t in tt])
    s=[np.abs(np.gradient([p[k] for p in P],.01)) for k in('lfa','pel','tho')]+[np.linalg.norm(np.gradient(F,.01,axis=0),axis=1)]
    g=1/(1+np.exp(-(tt-.30)/.02))*1/(1+np.exp((tt-.76)/.025))
    a=np.array([np.clip(x*g/(x*g).max(),0,1)**1.7 for x in s]).T
    i=int(a[:,3].argmax()); h=(tt>=tt[i])&(tt<=clip.IMP+.035); a[h,3]=1; j=tt>clip.IMP+.035; a[j,3]=np.exp(-((tt[j]-clip.IMP-.035)/.05)**2)   # le bras reste allumé jusqu'à l'impact, puis s'éteint
    return np.stack([np.interp(ts,tt,a[:,k]) for k in range(4)],1)
def glowmat(name,base,rough=.6):
    m,nt,b=pbr(name,None,rough); a=node(nt,'ShaderNodeVertexColor'); a.layer_name='act'; s=node(nt,'ShaderNodeSeparateColor'); nt.links.new(a.outputs[0],s.inputs[0])
    cr=node(nt,'ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].color=(*base,1); e[1].color=(.90,.085,.0,1); m1=e.new(.12); m1.color=tuple(.75*x+.25*y for x,y in zip(base,(.95,.42,.08)))+(1,); m2=e.new(.5); m2.color=(.95,.27,.015,1)
    nt.links.new(s.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color'])
    b.inputs['Emission Color'].default_value=(1,.10,.004,1); mu=node(nt,'ShaderNodeMath',operation='MULTIPLY'); mu.inputs[1].default_value=.55; nt.links.new(s.outputs[0],mu.inputs[0]); nt.links.new(mu.outputs[0],b.inputs['Emission Strength']); return m
def sole_outline(side,o,z=.004,w=.011):
    """contour de la semelle au sol dans la pose o"""
    q=C['parts']['sole']; v=skin(o,'sole'); n=360; base=0 if side=='L' else 720; ny=9; idx=[i*ny for i in range(40)]+[39*ny+j for j in range(1,ny)]+[i*ny+ny-1 for i in range(38,-1,-1)]+[j for j in range(ny-2,0,-1)]
    return v[base:base+360][idx][:,:2]
def ribbon(name,P,w,mat,z=.004,closed=True):
    P=np.asarray(P); d=np.roll(P,-1,0)-np.roll(P,1,0) if closed else np.gradient(P,axis=0); d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-9); n=np.c_[-d[:,1],d[:,0]]; k=len(P)
    v=[(*p,z) for p in P-n*w/2]+[(*p,z) for p in P+n*w/2]; f=[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k if closed else k-1)]; return mesh(name,v,f,mat,smooth=False)
def emi(name,col,s=1.,alpha=1.):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); e=node(nt,'ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=s; o=node(nt,'ShaderNodeOutputMaterial'); 
    if alpha<1:
        t=node(nt,'ShaderNodeBsdfTransparent'); mx=node(nt,'ShaderNodeMixShader'); mx.inputs[0].default_value=alpha; nt.links.new(t.outputs[0],mx.inputs[1]); nt.links.new(e.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],o.inputs[0])
    else: nt.links.new(e.outputs[0],o.inputs[0])
    return m
class Decrypt(FighterSim):
    def __init__(s,mats,clip,cm): 
        super().__init__(mats,clip); s.gw={p:gweights(p) for p in('body','boots','sole')}; s.gw['short']=None; s.cm=cm
        for p in('body','boots','sole'): s.o[p].data.color_attributes.new('act','FLOAT_COLOR','POINT')
        s.sh.data.color_attributes.new('act','FLOAT_COLOR','POINT')
        rest=subdiv_rest(C['parts']['shorts']['v'],C['parts']['shorts']['f'],0,0); from scipy.spatial import cKDTree; _,i=cKDTree(C['parts']['shorts']['v']).query(rest,k=3); g=gweights('shorts'); s.gw['short']=g[i].mean(1)
    def act(s,a):
        for p,g in s.gw.items():
            ob=s.sh if p=='short' else s.o[p]; x=np.clip(g@a,0,1); ob.data.color_attributes['act'].data.foreach_set('color',np.c_[x,x,x,x*0+1].astype(np.float32).ravel())
        nt=s.cm.node_tree; n=nt.nodes['Principled BSDF']; n.inputs['Emission Strength'].default_value=float(a[3])*.6
BG=(.020,.026,.038)
def buildB(sc,clipname,clip):
    gm=pbr('gantG',(.42,.12,.05),.5)[0]; gm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.10,.004,1)
    M=dict(body=glowmat('corps',(.50,.53,.57)),eye=pbr('oeil',(.42,.45,.5),.5)[0],boots=glowmat('bottes',(.10,.115,.14)),sole=glowmat('semelle',(.8,.82,.85)),shorts=glowmat('short',(.12,.14,.175)),gloveL=gm,gloveR=pbr('gantD',(.16,.34,.52),.5)[0],cuff=pbr('m',(.6,.63,.67),.6)[0],strap=pbr('st',(.06,.07,.09),.6)[0])
    F=Decrypt(M,clipname,gm)
    m,nt,b=pbr('sol',None,.85); tc=node(nt,'ShaderNodeTexCoord'); br=node(nt,'ShaderNodeTexBrick'); br.offset=0; br.inputs['Color1'].default_value=(.030,.038,.052,1); br.inputs['Color2'].default_value=(.030,.038,.052,1); br.inputs['Mortar'].default_value=(.075,.09,.115,1); br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=.003; br.inputs['Brick Width'].default_value=.25; br.inputs['Row Height'].default_value=.25
    nt.links.new(tc.outputs['Object'],br.inputs['Vector']); nt.links.new(br.outputs[0],b.inputs['Base Color'])
    ge=node(nt,'ShaderNodeNewGeometry'); ln=node(nt,'ShaderNodeVectorMath',operation='LENGTH'); nt.links.new(ge.outputs['Position'],ln.inputs[0]); mr=node(nt,'ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs['From Min'].default_value=1.2; mr.inputs['From Max'].default_value=5.; nt.links.new(ln.outputs['Value'],mr.inputs['Value'])
    fg=node(nt,'ShaderNodeEmission'); fg.inputs[0].default_value=(*BG,1); ms=node(nt,'ShaderNodeMixShader'); nt.links.new(mr.outputs[0],ms.inputs[0]); nt.links.new(b.outputs[0],ms.inputs[1]); nt.links.new(fg.outputs[0],ms.inputs[2]); nt.links.new(ms.outputs[0],nt.nodes['Material Output'].inputs[0]); mesh('sol',[(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[(0,1,2,3)],m,smooth=False)
    o0=clip.pose(0)[1]; wm=emi('trace',(.62,.68,.76),.75)
    for S in 'LR': ribbon('empreinte'+S,sole_outline(S,o0),.009,wm)
    world(sc,BG,1.); area((-2.2,-3.2,3.4),(0,0,.9),2.6,230,(1,.97,.93)); area((3.2,-1.5,2.2),(0,0,1),1.5,60,(.7,.82,1)); area((1.8,3.2,2.8),(0,0,1.1),1.2,170,(.75,.86,1)); area((-2.8,2.4,2.2),(0,0,1.1),1.,90,(.8,.88,1))
    return F

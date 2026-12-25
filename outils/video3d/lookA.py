from scene import *
import pickle
def node(nt,t,**k):
    n=nt.nodes.new(t)
    for a,b in k.items():
        if a.startswith('_'): n.inputs[a[1:].replace('_',' ')].default_value=b
        else: setattr(n,a,b)
    return n
def pbr(name,base,rough=.5,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    if base is not None: b.inputs['Base Color'].default_value=(*base,1)
    for a,v in k.items(): b.inputs[a].default_value=v
    return m,nt,b
def skinmat(tex):
    m,nt,b=pbr('peau',None,.54); im=node(nt,'ShaderNodeTexImage'); im.image=bpy.data.images.load(tex); 
    hs=node(nt,'ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=1.02; hs.inputs['Value'].default_value=.62
    nt.links.new(im.outputs[0],hs.inputs['Color']); nt.links.new(hs.outputs[0],b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value=.12; b.inputs['Subsurface Radius'].default_value=(.012,.004,.002); b.inputs['Subsurface Scale'].default_value=1.
    b.inputs['Coat Weight'].default_value=.03; b.inputs['Coat Roughness'].default_value=.3
    n=node(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=420; bp=node(nt,'ShaderNodeBump'); bp.inputs['Strength'].default_value=.06; bp.inputs['Distance'].default_value=.002
    nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal']); return m
def leather(name,col,rough=.32):
    m,nt,b=pbr(name,col,rough); b.inputs['Coat Weight'].default_value=.35; b.inputs['Coat Roughness'].default_value=.18
    tc=node(nt,'ShaderNodeTexCoord'); n=node(nt,'ShaderNodeTexVoronoi'); n.inputs['Scale'].default_value=260; bp=node(nt,'ShaderNodeBump'); bp.inputs['Strength'].default_value=.10; bp.inputs['Distance'].default_value=.001
    n2=node(nt,'ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=22; b2=node(nt,'ShaderNodeBump'); b2.inputs['Strength'].default_value=.25; b2.inputs['Distance'].default_value=.004
    nt.links.new(tc.outputs['Object'],n.inputs['Vector']); nt.links.new(tc.outputs['Object'],n2.inputs['Vector']); nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(n2.outputs[0],b2.inputs['Height']); nt.links.new(b2.outputs[0],bp.inputs['Normal']); nt.links.new(bp.outputs[0],b.inputs['Normal']); return m
def shortsmat(main,trim):
    m,nt,b=pbr('satin',None,.55); b.inputs['Sheen Weight'].default_value=.5; b.inputs['Specular IOR Level'].default_value=.35
    a=node(nt,'ShaderNodeVertexColor'); a.layer_name='zone'; mx=node(nt,'ShaderNodeMix'); mx.data_type='RGBA'; s=node(nt,'ShaderNodeSeparateColor'); g=node(nt,'ShaderNodeMath',operation='GREATER_THAN'); g.inputs[1].default_value=.5
    nt.links.new(a.outputs[0],s.inputs[0]); nt.links.new(s.outputs[0],g.inputs[0]); nt.links.new(g.outputs[0],mx.inputs['Factor']); mx.inputs['A'].default_value=(*main,1); mx.inputs['B'].default_value=(*trim,1); nt.links.new(mx.outputs['Result'],b.inputs['Base Color'])
    n=node(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=9; n.inputs['Detail'].default_value=3; bp=node(nt,'ShaderNodeBump'); bp.inputs['Strength'].default_value=.10; bp.inputs['Distance'].default_value=.02; tc=node(nt,'ShaderNodeTexCoord'); nt.links.new(tc.outputs['Generated'],n.inputs['Vector']); nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal']); return m
def makeskin(out):
    """cheveux ras plus foncés et sourcils peints sur la texture CC0"""
    from PIL import Image,ImageDraw,ImageFilter
    im=Image.open('skin2.jpg').convert('RGB'); S=im.size[0]/800
    a=Image.open('skin.jpg').convert('RGB'); x,y=np.asarray(im,float),np.asarray(a,float)
    d=np.clip((y-x).mean(2)/45,0,1); d=np.asarray(Image.fromarray((d*255).astype('uint8')).filter(ImageFilter.GaussianBlur(5*S/2.56)),float)/255
    x=x*(1-.62*np.clip(d*1.6,0,1)[...,None])
    im=Image.fromarray(x.clip(0,255).astype('uint8')); mk=Image.new('L',im.size,0); dr=ImageDraw.Draw(mk); rng=np.random.default_rng(3)
    for sgn in(-1,1):
        for i in range(420):
            u=rng.random(); yy=412.5+sgn*(9+u*31); xx=648-6*np.sin(u*np.pi*.8)+u*5+rng.normal(0,2.2*(1-.6*u)); 
            dr.line([(xx*S,yy*S),((xx-2.2)*S,(yy+sgn*4)*S)],fill=int(150+80*rng.random()),width=2)
    mk=mk.filter(ImageFilter.GaussianBlur(1.1)); im.paste((58,36,24),mask=mk); im.save(out)
class FighterSim(Fighter):
    """short simulé au lieu du short déformé"""
    def __init__(s,mats,clip,sub=1):
        super().__init__(mats,sub); bpy.data.objects.remove(s.o['shorts']); s.sim=pickle.load(open(f'sim_{clip}.pkl','rb')); v0=s.sim['v'][0]
        s.sh=mesh('short',v0,s.sim['f'],mats['shorts'],sub=1); t=s.sh.modifiers.new('t','SOLIDIFY'); t.thickness=.005; t.offset=0
        # zones : ceinture (haut) et bande latérale, d'après la pose de repos
        me=s.sh.data; c=me.color_attributes.new('zone','FLOAT_COLOR','POINT'); q=C['parts']['shorts']; 
        from collections import defaultdict
        rest=subdiv_rest(q['v'],q['f'],len(v0),s.sim['f']); z=rest[:,2]; h=(z.max()-z)/(z.max()-z.min()); ang=np.degrees(np.arctan2(np.abs(rest[:,0]),-(rest[:,1]+.005)))
        s.h=h; band=np.clip(.5+(.135-h)*14,0,1); side=np.clip(.5+(11-np.abs(ang-93))*.06,0,1); hem=np.clip(.5+(h-.955)*20,0,1); val=np.maximum(np.maximum(band,side),hem)
        c.data.foreach_set('color',np.c_[val,h,side,np.ones(len(h))].astype(np.float32).ravel())
    PARTS=Fighter.PARTS
    def set(s,o,t):
        for p in s.PARTS:
            if p!='shorts': setv(s.o[p],skin(o,p))
        for (S,n),ob in s.g.items():
            c,Gf=o['G'+S]; M=np.eye(4); M[:3,:3]=Gf; M[:3,3]=c+Gf[:,2]*.045; ob.matrix_world=mathutils.Matrix(M.tolist())
        f=np.clip(t*s.sim['fps'],0,len(s.sim['v'])-1); i=int(f); j=min(i+1,len(s.sim['v'])-1); a=f-i; setv(s.sh,s.sim['v'][i]*(1-a)+s.sim['v'][j]*a)
def subdiv_rest(v,f,n,_):
    m=bpy.data.meshes.new('r'); m.from_pydata([tuple(x) for x in v],[],[tuple(int(i) for i in q) for q in f]); o=bpy.data.objects.new('r',m); bpy.context.scene.collection.objects.link(o); s=o.modifiers.new('s','SUBSURF'); s.levels=1; bpy.context.view_layer.update()
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); a=np.empty(len(e.vertices)*3,np.float32); e.vertices.foreach_get('co',a); bpy.data.objects.remove(o); return a.reshape(-1,3)
def area(loc,look,size,power,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=col; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); bpy.context.scene.collection.objects.link(o); aim(o,loc,look); return o
def cycles(sc,spp,rx,ry):
    sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.use_adaptive_sampling=False; c.max_bounces=4; c.diffuse_bounces=2; c.glossy_bounces=2; c.transparent_max_bounces=6; c.caustics_reflective=False; c.caustics_refractive=False
    sc.render.resolution_x=rx; sc.render.resolution_y=ry; sc.render.use_persistent_data=True; sc.render.image_settings.file_format='PNG'
def world(sc,col,s):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*col,1); w.node_tree.nodes['Background'].inputs[1].default_value=s
def build(sc,clip):
    import os
    tex='skinA.png'
    if not os.path.exists(tex): makeskin(tex)
    e,nt,b=pbr('oeil',None,.12); im=node(nt,'ShaderNodeTexImage'); im.image=bpy.data.images.load('eyeb.png'); nt.links.new(im.outputs[0],b.inputs['Base Color'])
    M=dict(body=skinmat(tex),eye=e,boots=leather('cuirN',(.018,.018,.022),.38),sole=pbr('semelle',(.75,.74,.72),.6)[0],shorts=shortsmat((.012,.013,.018),(.52,.018,.02)),glove=leather('rouge',(.42,.008,.012)),cuff=leather('blanc',(.62,.6,.57),.45),strap=leather('noir',(.02,.02,.024),.5))
    F=FighterSim(M,clip)
    # tapis de ring
    m,nt,b=pbr('tapis',None,.82); n=node(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.2; n.inputs['Detail'].default_value=7; cr=node(nt,'ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(.045,.058,.085,1); cr.color_ramp.elements[1].color=(.085,.105,.145,1); cr.color_ramp.elements[0].position=.3;cr.color_ramp.elements[1].position=.75
    n3=node(nt,'ShaderNodeTexNoise'); n3.inputs['Scale'].default_value=300; bp=node(nt,'ShaderNodeBump'); bp.inputs['Strength'].default_value=.25; bp.inputs['Distance'].default_value=.003; nt.links.new(n3.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal']); tc=node(nt,'ShaderNodeTexCoord')
    for q in(n,n3): nt.links.new(tc.outputs['Object'],q.inputs['Vector'])
    nt.links.new(n.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color'])
    R=6.2; mesh('tapis',[(-R-.6,-R-.6,0),(R+.7,-R-.6,0),(R+.7,R+.6,0),(-R-.6,R+.6,0)],[(0,1,2,3)],m,smooth=False)
    dk=pbr('fond',(.012,.014,.02),.9)[0]; mesh('sol2',[(-20,-20,-.9),(20,-20,-.9),(20,20,-.9),(-20,20,-.9)],[(0,1,2,3)],dk,smooth=False)
    rc=[pbr('c1',(.5,.02,.02),.45)[0],pbr('c2',(.65,.65,.66),.45)[0],pbr('c3',(.03,.09,.4),.45)[0]]
    def tube(a,b,rad,mat):
        bpy.ops.mesh.primitive_cylinder_add(radius=rad,depth=1,vertices=20); o=bpy.context.object; a,b=mathutils.Vector(a),mathutils.Vector(b); o.location=(a+b)/2; o.scale=(1,1,(b-a).length); o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); o.data.materials.append(mat); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
    for z,mt in((.45,rc[0]),(.85,rc[1]),(1.25,rc[0])):
        for a,b in(((-R,-R),(R,-R)),((R,-R),(R,R)),((R,R),(-R,R)),((-R,R),(-R,-R))): tube((*a,z),(*b,z),.026,mt)
    pm=pbr('poteau',(.05,.05,.06),.35)[0]
    for sx in(-1,1):
        for sy in(-1,1): tube((sx*(R+.12),sy*(R+.12),-.9),(sx*(R+.12),sy*(R+.12),1.45),.055,pm); bpy.ops.mesh.primitive_cube_add(size=1,location=(sx*(R-.02),sy*(R-.02),.85)); o=bpy.context.object; o.scale=(.16,.16,.98); o.rotation_euler=(0,0,.785); bv=o.modifiers.new('b','BEVEL'); bv.width=.04; bv.segments=3; o.data.materials.append(rc[0] if sx*sy>0 else rc[2])
    world(sc,(.05,.07,.11),.35)
    area((-.4,-1.6,4.2),(0,0,.9),2.2,190,(1,.95,.88)); area((-3.4,-2.6,2.3),(0,0,1.1),1.4,95,(1,.93,.85),2.2)
    area((3.0,2.8,2.6),(0,0,1.1),.9,190,(.72,.84,1),2.4); area((-2.7,3.0,2.4),(0,0,1.),.7,120,(1,.62,.42),2.2)
    return F

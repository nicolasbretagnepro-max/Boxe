"""Trois ambiances du mannequin : F futuriste, R rétro, N naturel."""
from lookV import *
def attr_rest(ob,v):
    a=ob.data.attributes.new('rest','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',np.asarray(v,np.float32).ravel())
def bois(name,c1,c2,rough=.5,sc=(1,1,1),veine=14):
    """bois accroché au corps : les veines suivent la peau, pas l'espace"""
    m,nt,b=pbr(name,None,rough); a=node(nt,'ShaderNodeAttribute'); a.attribute_name='rest'; mp=node(nt,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=sc; nt.links.new(a.outputs['Vector'],mp.inputs[0])
    w=node(nt,'ShaderNodeTexWave'); w.bands_direction='X'; w.inputs['Scale'].default_value=veine; w.inputs['Distortion'].default_value=2.6; w.inputs['Detail'].default_value=2; w.inputs['Detail Scale'].default_value=.8; nt.links.new(mp.outputs[0],w.inputs['Vector'])
    n=node(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=60; n.inputs['Detail'].default_value=4; m2=node(nt,'ShaderNodeMapping'); m2.inputs['Scale'].default_value=(1,1,.06); nt.links.new(a.outputs['Vector'],m2.inputs[0]); nt.links.new(m2.outputs[0],n.inputs['Vector'])
    ad=node(nt,'ShaderNodeMath',operation='MULTIPLY_ADD'); ad.inputs[1].default_value=.38; nt.links.new(w.outputs[1],ad.inputs[0]); mu=node(nt,'ShaderNodeMath',operation='MULTIPLY'); mu.inputs[1].default_value=.62; nt.links.new(n.outputs[0],mu.inputs[0]); nt.links.new(mu.outputs[0],ad.inputs[2])
    cr=node(nt,'ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(*c1,1); cr.color_ramp.elements[1].color=(*c2,1); cr.color_ramp.elements[0].position=.12; cr.color_ramp.elements[1].position=.85; nt.links.new(ad.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color']); return m
def toile(name,c,k=420,f=.12):
    m,nt,b=pbr(name,c,.9); b.inputs['Sheen Weight'].default_value=.4; a=node(nt,'ShaderNodeAttribute'); a.attribute_name='rest'; n=node(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=k; bp=node(nt,'ShaderNodeBump'); bp.inputs['Strength'].default_value=f*2; bp.inputs['Distance'].default_value=.003; nt.links.new(a.outputs['Vector'],n.inputs['Vector']); nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal']); return m
def nacre(name,c,rough=.3,metal=.5,coat=.5):
    m,nt,b=pbr(name,c,rough); b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.12
    if 'Thin Film Thickness' in b.inputs: b.inputs['Thin Film Thickness'].default_value=430; b.inputs['Thin Film IOR'].default_value=1.38
    return m
VIEW=dict(F=('AgX','AgX - Punchy',.45),R=('Standard','None',-.1),N=('AgX','AgX - Medium High Contrast',.55))
DIV=dict(F=(8,7,18),R=(246,232,204),N=(240,234,222))
def appui_sol(clip,S,o0):
    """pose qui donne l'empreinte du pied S : celle du départ s'il est au sol, sinon celle où il se pose (genoux, talons-fesses, marche : le pied est en l'air au départ)"""
    h=lambda o:o['ball'+S][2]+max(0,o['heel'+S][2]-.02)
    if min(o0['ball'+S][2],o0['heel'+S][2])<.035: return o0
    o=min((clip.pose(t)[1] for t in np.arange(0,clip.END,.01)),key=h); return o if o['ball'+S][2]<.025 else o0
def buildW(sc,clipname,clip,k):
    vt,lk,ex=VIEW[k]; sc.view_settings.view_transform=vt; sc.view_settings.look=lk; sc.view_settings.exposure=ex; L=lin
    if k=='F':
        g,es=L('#a4ff00'),.42; corps=(.46,.44,.60); nuit=(.018,.014,.050); gb=(.10,.07,.26); gm=nacre('gantG',gb,.25,.6)
        M=dict(body=allume(nacre('corps',corps,.34,.55),g,es),eye=nacre('oeil',corps),boots=allume(nacre('bottes',nuit,.25,.6),g,es),sole=allume(pbr('semelle',(.55,.5,.8),.4)[0],g,es),shorts=allume(nacre('short',nuit,.38,.55),g,es),gloveL=gm,gloveR=nacre('gantD',(.10,.07,.26),.25,.6),cuff=nacre('m',(.5,.48,.65),.3),strap=nacre('st',(.02,.015,.05),.3))
        bg=L('#0b0820'); m,nt,b=grille((.010,.008,.030),(.24,.09,.58) if os.environ.get('LIEN') else (.16,.09,.55),.30); b.inputs['Metallic'].default_value=0; b.inputs['Specular IOR Level'].default_value=.22; fondu(m,nt,b,bg,1.3,4.8); trace=emi('trace',L('#59e6ff'),1.2)
        world(sc,bg,1.); cle=area((-1.8,-3.2,3.2),(0,0,1),1.8,130,(.93,.92,1)); cy=area((-2.6,2.0,2.9),(0,0,1.),1.,350,(.12,.65,1),2.4); area((-2.6,2.0,2.9),(0,0,1.),1.,38,(.12,.55,1),2.4); mg=area((2.8,2.1,2.),(0,0,1.05),1.,360,(.95,.14,.85),2.4); area((3.0,-2.4,1.2),(0,0,.8),1.5,45,(.45,.30,1))
    elif k=='R':
        g,es=L('#e23c14'),.10; creme=L('#ecdcbc'); pet=L('#1d5c63'); brun=L('#5b2e1b'); gb=brun; gm=pbr('gantG',gb,.42)[0]
        M=dict(body=allume(pbr('corps',creme,.55)[0],g,es),eye=pbr('oeil',creme,.5)[0],boots=allume(pbr('bottes',brun,.5)[0],g,es),sole=allume(pbr('semelle',creme,.6)[0],g,es),shorts=allume(shortsmat(pet,creme),g,es),gloveL=gm,gloveR=pbr('gantD',pet,.42)[0],cuff=pbr('m',creme,.6)[0],strap=pbr('st',L('#d99a2b'),.6)[0])
        sol=L('#dcc190'); m,nt,b=grille(sol,L('#bf9f68'),.9); trace=emi('trace',L('#5b2e1b'),1.)
        # mur uni, un ton plus soutenu que le mannequin pour qu'il se détache
        w=pbr('mur',L(os.environ.get('MUR','#e2b878')),.95)[0]; mesh('mur',[(-12,3.4,-.1),(12,3.4,-.1),(12,3.4,9),(-12,3.4,9)],[(0,1,2,3)],w,smooth=False)
        world(sc,(1,.96,.90),.55); area((-2.4,-3.0,3.6),(0,0,.95),1.1,185,(1,.95,.87)); area((2.8,-1.2,2.2),(0,0,1),1.8,45,(1,.85,.68)); area((0,1.2,4.2),(0,3.4,1.6),2.5,60,(1,.92,.8))
    else:
        g,es=L('#3d5a1e'),.0; b1,b2=L('#b07c4a'),L('#cf9f69'); lin_=L('#efe7d6'); cuir=L('#7a4526'); gb=cuir; gm=leather('gantG',gb,.5)
        M=dict(body=allume(bois('corps',b1,b2,.46,(1,1,.16),17),g,es),eye=pbr('oeil',b2,.5)[0],boots=allume(leather('bottes',L('#5a3a24'),.55),g,es),sole=allume(pbr('semelle',L('#e6d9c0'),.7)[0],g,es),shorts=allume(toile('short',lin_),g,es),gloveL=gm,gloveR=leather('gantD',L('#a98a62'),.5),cuff=pbr('m',L('#e6d9c0'),.8)[0],strap=pbr('st',L('#5a3a24'),.7)[0])
        bg=L('#e9e0d0'); m,nt,b=grille(L('#bfb095'),L('#a08e6d'),.95); n=node(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=90; n.inputs['Detail'].default_value=6; bp=node(nt,'ShaderNodeBump'); bp.inputs['Strength'].default_value=.25; bp.inputs['Distance'].default_value=.006; tc=node(nt,'ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
        trace=emi('trace',L('#fffaf0'),1.); mesh('mur',[(-12,3.0,-.1),(12,3.0,-.1),(12,3.0,9),(-12,3.0,9)],[(0,1,2,3)],pbr('mur',L('#c9c3ae'),.95)[0],smooth=False)
        world(sc,(.90,.95,1),.55)
        l=bpy.data.lights.new('soleil','SUN'); l.energy=4.2; l.color=(1,.90,.74); l.angle=.018; o=bpy.data.objects.new('soleil',l); sc.collection.objects.link(o); aim(o,(-3.2,-3.6,4.4),(0,0,.9))
        # feuillage hors champ : ombres de feuilles sur le mur, jamais sur le boxeur
        rng=np.random.default_rng(5); fv,ff=[],[]; d=mathutils.Vector((3.2,3.6,-3.5)).normalized(); fm=pbr('feuille',(.1,.3,.05),.8)[0]
        for i in range(150):
            hit=mathutils.Vector((rng.choice([-1.9,1.75])+rng.normal(0,.42),3.0,2.5+rng.normal(0,.55))); c=hit-d*1.6; a=rng.uniform(0,6.28); u=mathutils.Vector((np.cos(a),0,np.sin(a))); vv=mathutils.Vector((-np.sin(a),0,np.cos(a))); s=rng.uniform(.10,.19); j=len(fv)
            fv+=[tuple(c+u*s),tuple(c+u*s*.35+vv*s*.30),tuple(c-u*s*.5+vv*s*.22),tuple(c-u*s),tuple(c-u*s*.5-vv*s*.22),tuple(c+u*s*.35-vv*s*.30)]; ff.append(tuple(range(j,j+6)))
        fo=bpy.data.meshes.new('f'); fo.from_pydata(fv,[],ff); fo.materials.append(fm); fob=bpy.data.objects.new('feuilles',fo); sc.collection.objects.link(fob); fob.visible_camera=False; fob.visible_diffuse=False; fob.visible_glossy=False
        area((2.6,-2.6,1.8),(0,0,.9),2.,40,(.85,.93,1))
    if k=='N':   # teinture : le grain du bois reste visible sous la couleur
        for q in('body',):
            nt=M[q].node_tree
            for n in nt.nodes:
                if n.type=='MAP_RANGE': n.inputs['To Max'].default_value=.84
    F=Var(M,clipname,gm); F.gb,F.gl,F.es=gb,g,es; gm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(*g,1); mesh('sol',[(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[(0,1,2,3)],m,smooth=False)
    for q in sc.objects:
        if q.type=='LIGHT': q.visible_camera=False
    if k=='F':   # le contre-jour bleu n'éclaire que le mannequin : sinon il brûle le sol dans la vue des pieds
        co=bpy.data.collections.new('mannequin')
        for q in list(F.o.values())+[F.sh]+list(F.g.values()):
            try: co.objects.link(q)
            except (ReferenceError,RuntimeError): pass
        cy.light_linking.receiver_collection=co
        if os.environ.get('LIEN'):   # vues de la droite ou tournantes : aucune lampe ne se reflète dans le sol, le quadrillage garde sa teinte violette
            mg.light_linking.receiver_collection=co; cle.light_linking.receiver_collection=co
            if os.environ.get('LIEN')=='2':   # caméra qui tourne ou placée derrière : les lampes d'appoint non plus
                for q in sc.objects:
                    if q.type=='LIGHT' and q not in (mg,cle,cy): q.light_linking.receiver_collection=co
            cs=area((-1.8,-3.2,3.2),(0,0,1),1.8,130,(.93,.92,1)); cs.visible_camera=False; cs.visible_glossy=False; so=bpy.data.collections.new('sol'); so.objects.link(bpy.data.objects['sol']); cs.light_linking.receiver_collection=so
            br=[n for n in nt.nodes if n.type=='TEX_BRICK'][0]; nt.links.new(br.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=float(os.environ.get('GRILLE',.30))
    for p in('body','boots','sole'): attr_rest(F.o[p],C['parts'][p]['v'])
    attr_rest(F.sh,subdiv_rest(C['parts']['shorts']['v'],C['parts']['shorts']['f'],0,0)); o0=clip.pose(0)[1]
    for S in getattr(clip,'EMPREINTES','LR'): ribbon('empreinte'+S,sole_outline(S,appui_sol(clip,S,o0)),.009,trace)   # EMPREINTES='R' : l'autre pied ne touche jamais le sol
    return F

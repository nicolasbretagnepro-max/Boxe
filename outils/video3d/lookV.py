"""Déclinaisons du décryptage : V1 boxeur réaliste (vert d'eau), V2 studio clair (rouge)."""
from lookB import *
lin=lambda h:tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in(int(h[i:i+2],16)/255 for i in(1,3,5)))
STY=dict(V1=dict(glow=lin('#08c49c'),es=.20,div=(12,12,15),view=('AgX','AgX - Medium High Contrast',.25)),
         V2=dict(glow=lin('#ee1c2b'),es=.10,div=(255,255,255),view=('Standard','None',0.)))
def allume(m,glow,es,soft=(.22,.70)):
    """pose l'allumage par-dessus n'importe quelle matière, sans perdre son relief"""
    nt=m.node_tree; b=nt.nodes['Principled BSDF']; a=node(nt,'ShaderNodeVertexColor'); a.layer_name='act'; s=node(nt,'ShaderNodeSeparateColor'); nt.links.new(a.outputs[0],s.inputs[0])
    r=node(nt,'ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs['From Min'].default_value=soft[0]; r.inputs['From Max'].default_value=soft[1]; nt.links.new(s.outputs[0],r.inputs['Value'])
    mx=node(nt,'ShaderNodeMix'); mx.data_type='RGBA'; nt.links.new(r.outputs[0],mx.inputs['Factor']); inp=b.inputs['Base Color']
    if inp.is_linked: nt.links.new(inp.links[0].from_socket,mx.inputs['A'])
    else: mx.inputs['A'].default_value=inp.default_value[:]
    mx.inputs['B'].default_value=(*glow,1); nt.links.new(mx.outputs['Result'],inp)
    mu=node(nt,'ShaderNodeMath',operation='MULTIPLY'); mu.inputs[1].default_value=es; nt.links.new(r.outputs[0],mu.inputs[0]); b.inputs['Emission Color'].default_value=(*glow,1); nt.links.new(mu.outputs[0],b.inputs['Emission Strength']); return m
class Var(Decrypt):
    def act(s,a):
        for p,g in s.gw.items():
            ob=s.sh if p=='short' else s.o[p]; x=np.clip(g@a,0,1); ob.data.color_attributes['act'].data.foreach_set('color',np.c_[x,x,x,x*0+1].astype(np.float32).ravel())
        x=float(np.clip((a[3]-.22)/.48,0,1)); x=x*x*(3-2*x); n=s.cm.node_tree.nodes['Principled BSDF']; n.inputs['Emission Strength'].default_value=x*s.es; n.inputs['Base Color'].default_value=(*(np.array(s.gb)*(1-x)+np.array(s.gl)*x),1)
def fondu(m,nt,b,bg,r0,r1):
    ge=node(nt,'ShaderNodeNewGeometry'); ln=node(nt,'ShaderNodeVectorMath',operation='LENGTH'); nt.links.new(ge.outputs['Position'],ln.inputs[0]); mr=node(nt,'ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs['From Min'].default_value=r0; mr.inputs['From Max'].default_value=r1; nt.links.new(ln.outputs['Value'],mr.inputs['Value'])
    fg=node(nt,'ShaderNodeEmission'); fg.inputs[0].default_value=(*bg,1); ms=node(nt,'ShaderNodeMixShader'); nt.links.new(mr.outputs[0],ms.inputs[0]); nt.links.new(b.outputs[0],ms.inputs[1]); nt.links.new(fg.outputs[0],ms.inputs[2]); nt.links.new(ms.outputs[0],nt.nodes['Material Output'].inputs[0])
def ciel(sc,vu,amb,s):
    world(sc,amb,s); nt=sc.world.node_tree; bg=nt.nodes['Background']; b2=node(nt,'ShaderNodeBackground'); b2.inputs[0].default_value=(*vu,1); lp=node(nt,'ShaderNodeLightPath'); mx=node(nt,'ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); nt.links.new(bg.outputs[0],mx.inputs[1]); nt.links.new(b2.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],nt.nodes['World Output'].inputs[0])
def grille(base,trait,rough=.85):
    m,nt,b=pbr('sol',None,rough); tc=node(nt,'ShaderNodeTexCoord'); br=node(nt,'ShaderNodeTexBrick'); br.offset=0
    for k,c in(('Color1',base),('Color2',base),('Mortar',trait)): br.inputs[k].default_value=(*c,1)
    br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=.003; br.inputs['Brick Width'].default_value=.25; br.inputs['Row Height'].default_value=.25; nt.links.new(tc.outputs['Object'],br.inputs['Vector']); nt.links.new(br.outputs[0],b.inputs['Base Color']); return m,nt,b
def buildV(sc,clipname,clip,k):
    st=STY[k]; g,es=st['glow'],st['es']; vt,lk,ex=st['view']; sc.view_settings.view_transform=vt; sc.view_settings.look=lk; sc.view_settings.exposure=ex
    if k=='V1':
        e,nt,b=pbr('oeil',None,.12); im=node(nt,'ShaderNodeTexImage'); im.image=bpy.data.images.load(os.path.abspath('eyeb.png')); nt.links.new(im.outputs[0],b.inputs['Base Color'])
        gb=(.50,.012,.018); gm=leather('gantG',gb,.36)
        M=dict(body=allume(skinmat(os.path.abspath('skinA.png')),g,es),eye=e,boots=allume(leather('bottes',(.018,.018,.022),.4),g,es),sole=allume(pbr('semelle',(.75,.74,.72),.6)[0],g,es),shorts=allume(shortsmat((.014,.015,.020),(.50,.018,.022)),g,es),gloveL=gm,gloveR=leather('gantD',(.030,.032,.040),.36),cuff=leather('m',(.62,.6,.57),.45),strap=leather('st',(.02,.02,.024),.5))
        bg=lin('#0c0c0f'); m,nt,b=grille((.011,.0115,.0145),(.045,.047,.056),.8); fondu(m,nt,b,bg,1.1,4.6); trace=emi('trace',(.75,.77,.80),.8,.8)
        world(sc,bg,1.); area((-1.9,-3.0,3.6),(0,0,1),1.7,235,(1,.95,.89)); area((-3.4,-.4,1.6),(0,0,.9),1.3,60,(1,.9,.8)); area((2.7,2.6,2.6),(0,0,1.1),1.0,300,(.72,.86,1),2.2); area((-2.4,2.9,2.4),(0,0,1.),.9,190,(.80,.92,1),2.2); area((3.2,-2.2,1.4),(0,0,.8),1.6,38,(.8,.88,1))
    else:
        blanc=(.60,.605,.62); gb=(.030,.030,.036); gm=pbr('gantG',gb,.42)[0]
        M=dict(body=allume(pbr('corps',blanc,.55)[0],g,es),eye=pbr('oeil',(.70,.70,.71),.5)[0],boots=allume(pbr('bottes',(.030,.030,.036),.5)[0],g,es),sole=allume(pbr('semelle',(.80,.80,.81),.6)[0],g,es),shorts=allume(pbr('short',(.030,.030,.036),.62)[0],g,es),gloveL=gm,gloveR=pbr('gantD',(.33,.35,.39),.42)[0],cuff=pbr('m',(.80,.80,.81),.6)[0],strap=pbr('st',(.12,.12,.135),.6)[0])
        bg=lin('#e9ebef'); m,nt,b=grille((.72,.735,.765),(.50,.52,.56),.9); fondu(m,nt,b,bg,.75,3.6); trace=emi('trace',lin('#626877'),1.)
        ciel(sc,bg,(.80,.86,1),.42); area((-2.3,-2.8,3.4),(0,0,.95),1.5,150,(1,.98,.95)); area((2.8,2.6,2.6),(0,0,1.1),1.3,70,(.85,.92,1))
    F=Var(M,clipname,gm); F.gb,F.gl,F.es=gb,g,es; mesh('sol',[(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[(0,1,2,3)],m,smooth=False)
    gm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(*g,1); o0=clip.pose(0)[1]
    for S in 'LR': ribbon('empreinte'+S,sole_outline(S,o0),.009,trace)
    return F

"""Planche illustrée : aplats, contour encré, fond papier."""
from lookB import *
def hexc(h): 
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)
LD=nz(np.array([-.55,-.62,.72]))
def cel(name,lit,sh,thr=.12,attr=None,lit2=None,sh2=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); g=node(nt,'ShaderNodeNewGeometry'); d=node(nt,'ShaderNodeVectorMath',operation='DOT_PRODUCT'); d.inputs[1].default_value=tuple(LD); nt.links.new(g.outputs['Normal'],d.inputs[0])
    c=node(nt,'ShaderNodeMath',operation='GREATER_THAN'); c.inputs[1].default_value=thr; nt.links.new(d.outputs['Value'],c.inputs[0])
    def mix(a,b,fac):
        x=node(nt,'ShaderNodeMix'); x.data_type='RGBA'; nt.links.new(fac,x.inputs['Factor'])
        for k,v in(('A',a),('B',b)):
            if isinstance(v,tuple): x.inputs[k].default_value=(*v,1)
            else: nt.links.new(v,x.inputs[k])
        return x.outputs['Result']
    out=mix(sh,lit,c.outputs[0])
    if attr:
        a=node(nt,'ShaderNodeVertexColor'); a.layer_name=attr; s=node(nt,'ShaderNodeSeparateColor'); nt.links.new(a.outputs[0],s.inputs[0]); h=node(nt,'ShaderNodeMath',operation='GREATER_THAN'); h.inputs[1].default_value=.5; nt.links.new(s.outputs[0],h.inputs[0]); out=mix(out,mix(sh2,lit2,c.outputs[0]),h.outputs[0])
    e=node(nt,'ShaderNodeEmission'); nt.links.new(out,e.inputs[0]); o=node(nt,'ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0],o.inputs[0]); return m
def inkmat(col):
    m=bpy.data.materials.new('encre'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); g=node(nt,'ShaderNodeNewGeometry'); lp=node(nt,'ShaderNodeLightPath'); e=node(nt,'ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); t=node(nt,'ShaderNodeBsdfTransparent'); mx=node(nt,'ShaderNodeMixShader'); o=node(nt,'ShaderNodeOutputMaterial')
    nt.links.new(g.outputs['Backfacing'],mx.inputs[0]); nt.links.new(t.outputs[0],mx.inputs[1]); nt.links.new(e.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],o.inputs[0]); return m
class Planche(FighterSim):
    def __init__(s,mats,clip,ink,th=.0065):
        super().__init__(mats,clip); s.ink=[]
        s.sh.modifiers.remove(s.sh.modifiers['t'])
        for ob in [s.o['body'],s.o['boots'],s.o['sole'],s.sh]+list(s.g.values()):
            md=ob.data.copy(); md.materials.clear(); md.materials.append(ink); k=bpy.data.objects.new('encre_'+ob.name,md); bpy.context.scene.collection.objects.link(k)
            if ob.modifiers.get('s'): q=k.modifiers.new('s','SUBSURF'); q.render_levels=1; q.levels=1
            q=k.modifiers.new('d','DISPLACE'); q.strength=th; q.mid_level=0; q.direction='NORMAL'
            s.ink.append((k,ob))
        s.shadow=None
    def set(s,o,t):
        super().set(o,t)
        for k,ob in s.ink:
            k.matrix_world=ob.matrix_world.copy()
            if ob.name[:4] not in('glov','cuff','stra'):
                a=np.empty(len(ob.data.vertices)*3,np.float32); ob.data.vertices.foreach_get('co',a); setv(k,a)
    def verts(s,o,t):
        """tous les sommets et faces (pour ombre portée et silhouettes)"""
        V=[];F=[];n=0
        f=min(int(t*s.sim['fps']),len(s.sim['v'])-1)
        L=[(skin(o,p),C['parts'][p]['f']) for p in('body','boots','sole')]+[(s.sim['v'][f],s.sim['f'])]
        for (S,nm),ob in s.g.items():
            v,fc=C['gl'][nm]; v=v.copy(); v[:,0]*=(-1 if S=='L' else 1); c,G=o['G'+S]; L.append((v@G.T+c+G[:,2]*.045,fc))
        for v,fc in L: V.append(v); F+= [tuple(int(i)+n for i in q) for q in fc]; n+=len(v)
        return np.concatenate(V),F
    def cast(s,o,t,mat):
        V,F=s.verts(o,t); k=V[:,2:]/LD[2]; W=V-k*LD; W[:,2]=.003
        if s.shadow is None: s.shadow=mesh('ombre',W,F,mat,smooth=False)
        else: setv(s.shadow,W)
PAPER='#EFE6D6'; INK='#1B1A22'
def buildC(sc,clipname,clip):
    M=dict(body=cel('peau',hexc('#D79A6C'),hexc('#A9653F')),eye=cel('oeil',hexc('#F6EEE2'),hexc('#CDBFA8')),boots=cel('bottes',hexc('#2C2D3A'),hexc('#1C1C26')),sole=cel('semelle',hexc('#FFFDF6'),hexc('#D9CDB8')),shorts=cel('short',hexc('#23406B'),hexc('#172B4B'),attr='zone',lit2=hexc('#F4B63F'),sh2=hexc('#C98A1F')),gloveL=cel('gantG',hexc('#E23B2E'),hexc('#A9211D')),gloveR=cel('gantD',hexc('#23406B'),hexc('#172B4B')),cuff=cel('manch',hexc('#FFF8EA'),hexc('#D9CDB8')),strap=cel('sangle',hexc('#2C2D3A'),hexc('#1C1C26')))
    F=Planche(M,clipname,inkmat(hexc(INK)))
    mesh('sol',[(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[(0,1,2,3)],emi('papier',hexc('#E4D8C3')),smooth=False); world(sc,hexc(PAPER),1.)
    o0=clip.pose(0)[1]
    for S in 'LR': ribbon('empreinte'+S,sole_outline(S,o0),.012,emi('emp',hexc('#FFFDF6')),z=.005)
    F.sm=emi('ombre',hexc('#CBBBA0')); sc.view_settings.view_transform='Standard'; return F

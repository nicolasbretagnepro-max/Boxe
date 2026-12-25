"""Objets tenus : corde à sauter, haltères. place(o,t) les met à jour."""
from scene import *
def neon(nom,col,f):
    m=bpy.data.materials.new(nom); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=f; b.inputs['Roughness'].default_value=.35; m.diffuse_color=(*col,1); return m
def tube(sc,nom,n,r_,mat,res=3):
    c=bpy.data.curves.new(nom,'CURVE'); c.dimensions='3D'; c.bevel_depth=r_; c.bevel_resolution=res; c.use_fill_caps=True; s=c.splines.new('POLY'); s.points.add(n-1); c.materials.append(mat); o=bpy.data.objects.new(nom,c); sc.collection.objects.link(o); return o
def maj(o,P):
    s=o.data.splines[0]; s.points.foreach_set('co',np.c_[P,np.ones(len(P))].astype(np.float32).ravel()); o.data.update_tag()
def objets(sc,clip):
    q=clip.objet(clip.pose(0)[1],0); H={}
    if 'corde' in q: H['corde']=tube(sc,'corde',len(q['corde']),.0045,neon('corde',(.10,.95,.80),1.6))
    if 'poignees' in q: H['pL'],H['pR']=[tube(sc,'poignee'+S,2,.0145,neon('poignee'+S,(.45,.36,.80),.30)) for S in 'LR']
    if 'halteres' in q:   # une barre claire et deux disques turquoise, comme la corde et la serviette : en noir, l'haltère disparaît sur le fond et sur le short. halteres : [(milieu, axe)]
        B_=neon('barre',(.62,.64,.72),.05); B_.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.7; N=neon('disque',(.03,.42,.38),.35); N.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.3; F=neon('lisere',(.10,.95,.80),1.6)
        H['hal']=[[tube(sc,f'barre{i}',2,.014,B_,6)]+[tube(sc,f'disque{i}{k}',2,.046,N,10) for k in(0,1)]+[tube(sc,f'lisere{i}{k}',2,.0475,F,10) for k in(0,1)] for i in range(len(q['halteres']))]
    if 'chaise' in q:   # assise, quatre pieds et dossier sur le côté
        x,y,h,l=q['chaise'][:4]; av=len(q['chaise'])>4; av_=-1 if not av or q['chaise'][4]>0 else 1;   # 5e valeur : 1 dossier devant, -1 dossier derrière
        N=neon('chaise',(.20,.165,.46),.16); F=neon('liseretC',(.10,.95,.80),1.2)   # violet de la grille, un peu éclairé : en noir, on ne voyait que le liseré
        def boite(nom,c,d,m,b=.012):
            bpy.ops.mesh.primitive_cube_add(size=1,location=c); e=bpy.context.object; e.name=nom; e.scale=d; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); w=e.modifiers.new('b','BEVEL'); w.width=b; w.segments=3; e.data.materials.append(m)
            for f in e.data.polygons: f.use_smooth=True
        boite('assise',(x,y,h-.02),(l,l,.04),N); k=l/2-.022
        for i,(a,b) in enumerate(((1,1),(1,-1),(-1,1),(-1,-1))): boite(f'pied{i}',(x+a*k,y+b*k,((h-.04) if (b*av_<0 if av else a<0) else h+.40)/2),(.032,.032,(h-.04) if (b*av_<0 if av else a<0) else h+.40),N,.008)
        boite('dossier',(x,y+av_*k,h+.33) if av else (x+k,y,h+.33),(l,.024,.13) if av else (.024,l,.13),N)
        maj(tube(sc,'bordC',5,.004,F),np.array([[x+a*l/2,y+b*l/2,h-.02] for a,b in((-1,-1),(1,-1),(1,1),(-1,1),(-1,-1))]))
    if 'mur' in q:   # panneau vertical, liseré turquoise
        x,y,l,h=q['mur']; N=neon('mur',(.035,.030,.085),0); N.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.5; F=neon('lisereM',(.10,.95,.80),1.0)
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x-.03,y,h/2)); e=bpy.context.object; e.scale=(.06,l,h); e.data.materials.append(N)
        maj(tube(sc,'bordM',4,.005,F),np.array([[x+.002,y-l/2,0],[x+.002,y-l/2,h],[x+.002,y+l/2,h],[x+.002,y+l/2,0]]))
    if 'murF' in q:   # le même panneau, en face du corps
        x,y,l,h=q['murF']; N=neon('murF',(.035,.030,.085),0); N.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.5; F=neon('lisereF',(.10,.95,.80),1.0)
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y-.03,h/2)); e=bpy.context.object; e.scale=(l,.06,h); e.data.materials.append(N)
        maj(tube(sc,'bordF',4,.005,F),np.array([[x-l/2,y+.002,0],[x-l/2,y+.002,h],[x+l/2,y+.002,h],[x+l/2,y+.002,0]]))
    if 'murD' in q:   # le même panneau, derrière le corps
        x,y,l,h=q['murD']; N=neon('murD',(.035,.030,.085),0); N.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.5; F=neon('lisereD',(.10,.95,.80),1.0)
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y+.03,h/2)); e=bpy.context.object; e.scale=(l,.06,h); e.data.materials.append(N)
        maj(tube(sc,'bordD',4,.005,F),np.array([[x-l/2,y-.002,0],[x-l/2,y-.002,h],[x+l/2,y-.002,h],[x+l/2,y-.002,0]]))
    if 'serviette' in q: H['serviette']=tube(sc,'serviette',len(q['serviette']),.013,neon('serviette',(.10,.95,.80),.55))
    def place(o,t):
        q=clip.objet(o,t)
        if 'corde' in H: maj(H['corde'],q['corde'])
        if 'serviette' in H: maj(H['serviette'],q['serviette'])
        if 'pL' in H:
            for S in 'LR': maj(H['p'+S],np.array(q['poignees'][S][:2]))
        if 'hal' in H:
            for (m,a),(b,d0,d1,l0,l1) in zip(q['halteres'],H['hal']):
                m,a=np.array(m,float),nz(np.array(a,float)); maj(b,np.array([m-a*.07,m+a*.07]))
                for sg,d,l in((-1,d0,l0),(1,d1,l1)): maj(d,np.array([m+a*sg*.062,m+a*sg*.118])); maj(l,np.array([m+a*sg*.087,m+a*sg*.093]))
    return place

"""Objets tenus : corde à sauter, haltères. place(o,t) les met à jour."""
from scene import *
def neon(nom,col,f):
    m=bpy.data.materials.new(nom); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=f; b.inputs['Roughness'].default_value=.35; m.diffuse_color=(*col,1); return m
def tube(sc,nom,n,r_,mat):
    c=bpy.data.curves.new(nom,'CURVE'); c.dimensions='3D'; c.bevel_depth=r_; c.bevel_resolution=3; c.use_fill_caps=True; s=c.splines.new('POLY'); s.points.add(n-1); c.materials.append(mat); o=bpy.data.objects.new(nom,c); sc.collection.objects.link(o); return o
def maj(o,P):
    s=o.data.splines[0]; s.points.foreach_set('co',np.c_[P,np.ones(len(P))].astype(np.float32).ravel()); o.data.update_tag()
def objets(sc,clip):
    q=clip.objet(clip.pose(0)[1],0); H={}
    if 'corde' in q: H['corde']=tube(sc,'corde',len(q['corde']),.0045,neon('corde',(.10,.95,.80),1.6))
    if 'poignees' in q: H['pL'],H['pR']=[tube(sc,'poignee'+S,2,.0125,neon('poignee'+S,(.03,.03,.06),0)) for S in 'LR']
    def place(o,t):
        q=clip.objet(o,t)
        if 'corde' in H: maj(H['corde'],q['corde'])
        if 'pL' in H:
            for S in 'LR': maj(H['p'+S],np.array(q['poignees'][S][:2]))
    return place

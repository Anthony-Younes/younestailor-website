"""Quick honest pictures of a sewn piece, path-traced. python3 look.py name [angles]"""
import bpy, numpy as np, sys, math
from mathutils import Vector
def mesh(name,x,t,col,rough=.9,sub=1,smooth=True):
    m=bpy.data.meshes.new(name); m.from_pydata([(p[0],-p[2],p[1]) for p in x],[],[tuple(map(int,f)) for f in t]); o=bpy.data.objects.new(name,m); bpy.context.scene.collection.objects.link(o)
    if smooth: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    if sub: q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub
    M=bpy.data.materials.new(name); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Sheen Weight'].default_value=.25 if rough>.6 else 0; m.materials.append(M); return o
def out(x,t,part): # turn every piece the same way: neighbours over a seam must agree
    t=t.copy(); from collections import defaultdict; E=defaultdict(list)
    for i,f in enumerate(t):
        for k in range(3): a,b=f[k],f[(k+1)%3]; E[(min(a,b),max(a,b))].append((i,a<b))
    vote=defaultdict(int)
    for o in E.values():
        if len(o)==2 and part[o[0][0]]!=part[o[1][0]]: vote[(part[o[0][0]],part[o[1][0]])]+=1 if o[0][1]==o[1][1] else -1
    flip={0:False}; go=True
    while go:
        go=False
        for (a,b),v in vote.items():
            for p,q in ((a,b),(b,a)):
                if p in flip and q not in flip: flip[q]=flip[p]^(v>0); go=True
    for p,f in flip.items():
        if f: t[part==p]=t[part==p][:,::-1]
    m=part==0; n=np.cross(x[t[m,1]]-x[t[m,0]],x[t[m,2]]-x[t[m,0]])[:,2].sum(); return t if n>0 else t[:,::-1]
def scene(res=(620,820),samples=40):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.max_bounces=4; s.render.resolution_x,s.render.resolution_y=res; s.view_settings.view_transform='Standard'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.64,.68,1); w.node_tree.nodes['Background'].inputs[1].default_value=.32
    def area(loc,size,e,to=(0,0,30)):
        l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=e; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o)
    area((-170,-95,120),45,3.0e5); area((170,-60,80),90,3.2e4); area((60,160,150),60,1.2e5); return s
def shoot(s,out,angles,target=(0,0,28),dist=235,lens=80,elev=6):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o; r=[]
    for i,a in enumerate(angles):
        t=math.radians(a); e=math.radians(elev); p=Vector(target)+Vector((math.sin(t)*math.cos(e),-math.cos(t)*math.cos(e),math.sin(e)))*dist; o.location=p; o.rotation_euler=(Vector(target)-p).to_track_quat('-Z','Y').to_euler(); f=f'/tmp/look{i}.png'; s.render.filepath=f; bpy.ops.render.render(write_still=True); r.append(f)
    from PIL import Image
    I=[Image.open(f).convert('RGB') for f in r]; W=Image.new('RGB',(sum(i.width for i in I),I[0].height)); x=0
    for i in I: W.paste(i,(x,0)); x+=i.width
    W.save(out,quality=88)
if __name__=='__main__':
    n=sys.argv[1]; A=[float(a) for a in sys.argv[2].split(',')] if len(sys.argv)>2 else [0,40,180]; s=scene(); D=np.load(f'{n}_sim.npz'); idx=D['idx']; mesh('cloth',D['x'],out(D['x'],idx[D['tri']],D['part'][D['tri'][:,0]]),(.045,.075,.19)); F=np.load('form.npz'); mesh('form',F['v'],F['t'],(.62,.57,.49),sub=0); CLOSE=len(sys.argv)>3; shoot(s,f'{n}.jpg',A,**(dict(target=tuple(map(float,sys.argv[3].split(','))),dist=float(sys.argv[4]),elev=float(sys.argv[5])) if CLOSE else {}))

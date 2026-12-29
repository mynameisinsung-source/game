"""render.py out.png a.glb [b.glb ...]  - contact sheet, three-quarter view, Cycles CPU"""
import bpy,sys,math,os
from mathutils import Vector as V
a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]; out=a[0]; az=float(os.environ.get('AZ','-28')); el=float(os.environ.get('EL','16')); N=int(os.environ.get('COLS','4')); px=int(os.environ.get('PX','420')); clip=os.environ.get('CLIP'); fr=int(os.environ.get('FRAME','0'))
from PIL import Image
ims=[]
for g in a[1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=g); sc=bpy.context.scene
    if clip:
        for o in bpy.data.objects:
            if o.animation_data:
                for t in o.animation_data.nla_tracks: t.mute=t.name!=clip
                o.animation_data.action=None
        sc.frame_set(fr)
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); P=[]
    for o in bpy.data.objects:
        if o.type=='MESH' and not o.name.startswith('Icosphere'):
            e=o.evaluated_get(dg); P+=[e.matrix_world@V(c) for c in e.bound_box]
        elif o.type=='MESH': o.hide_render=True
    lo=V([min(p[i] for p in P) for i in range(3)]);hi=V([max(p[i] for p in P) for i in range(3)]);c=(lo+hi)/2;r=(hi-lo).length/2
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.68,.78,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
    d=V((math.sin(math.radians(az))*math.cos(math.radians(el)),-math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el))))
    cd=bpy.data.cameras.new('c');cd.lens=60;co=bpy.data.objects.new('c',cd);sc.collection.objects.link(co);co.location=c+d*r*3.55;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();sc.camera=co
    for e,rot,cl in((3.6,(50,10,-35),(1,.9,.75)),(1.2,(60,0,130),(.6,.75,1))):
        l=bpy.data.lights.new('l','SUN');l.energy=e;l.color=cl;l.angle=.15;lo_=bpy.data.objects.new('l',l);lo_.rotation_euler=[math.radians(x) for x in rot];sc.collection.objects.link(lo_)
    bpy.ops.mesh.primitive_plane_add(size=r*60,location=(c.x,c.y,lo.z-.001));m=bpy.data.materials.new('f');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.36,.34,.31,1);bpy.context.object.data.materials.append(m)
    sc.render.engine='CYCLES';sc.cycles.samples=int(os.environ.get('SPP','32'));sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX';sc.render.resolution_x=sc.render.resolution_y=px;sc.render.filepath='/tmp/_r%d.png'%os.getpid();bpy.ops.render.render(write_still=True);ims.append(Image.open(sc.render.filepath).convert('RGB'))
n=len(ims);N=min(N,n);s=Image.new('RGB',(N*px,((n+N-1)//N)*px))
for i,x in enumerate(ims): s.paste(x,(i%N*px,i//N*px))
s.save(out)

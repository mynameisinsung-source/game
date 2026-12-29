"""Small modelling kit on top of bpy: primitives with world-scale UVs, baked vertex AO + edge wear, GLB export.
Blender space: Z up, model faces -Y. glTF space after export: Y up, model faces +Z. 1 unit = 1 m."""
import numpy as np, bpy, bmesh, math, random, os, json
from mathutils import Vector as V, Matrix as M, Euler
from mathutils.bvhtree import BVHTree
HERE=os.path.dirname(os.path.abspath(__file__)); TEX=os.environ.get('TEX',HERE+'/textures'); PRE=os.environ.get('PRE',''); OUT=os.environ.get('OUT',HERE+'/../models')
pi=math.pi; rad=math.radians; LOD=[1.0]  # LOD[0]<1 = coarser primitives for parts buried in a heap
UVS={'oak':1.1,'pine':1.1,'driftwood':1.1,'stone':.9,'millstone':1.0,'canvas':1.6,'redsail':1.6,'whitecloth':2.2,'linen':2.6,'navycloth':1.8,'leather':2.2,'floured':2.4,'brass':1.3,'moss':2.}
FLAT={ # name: (color, metal, rough, emission strength, alpha)
 'dark':((.015,.013,.012),0,.9,0,1),'amber':((1,.33,.04),0,.35,1.5,1),'amberglow2':((1,.72,.32),0,.4,1.8,1),'wax':((.42,.25,.10),0,.45,0,1),'amberglass':((1,.62,.25),0,.12,1.2,1),'signalgreen':((.05,1,.28),0,.4,1.7,1),'red':((1,.05,.02),0,.4,1.7,1),'white':((.9,.9,.85),0,.6,0,1),
 'glass':((.8,.95,1),0,.04,0,.10),'water':((.16,.42,.5),0,.08,0,.72),'sunstone':((1,.62,.12),0,.3,2.2,1),'coal':((.03,.028,.03),0,.8,0,1),'leaf':((.13,.24,.05),0,.85,0,1),
 'sunglow':((1,.80,.36),0,.4,2.2,1),'petal':((.95,.8,.55),0,.8,0,1),'flour':((.9,.87,.8),0,1,0,1),'mirror':((.93,.92,.88),1,.06,0,1),'apricot':((.86,.5,.32),0,.95,0,1),'yellow':((.95,.68,.1),0,.8,0,1),'cyanglow':((.35,.75,1),0,.4,3,1),'wool':((.90,.86,.76),0,1,0,1),'wool_dark':((.20,.15,.13),0,.9,0,1),'horn':((.55,.45,.30),0,.6,0,1),'paint':((1,1,1),0,.72,0,1),'gloss':((1,1,1),0,.18,0,1),'paper':((.93,.90,.82),0,.9,0,1),'crust':((.62,.33,.12),0,.75,0,1),'crumb':((.90,.72,.45),0,.9,0,1),'foliage':((.17,.30,.07),0,.85,0,1),'foliage2':((.10,.23,.09),0,.85,0,1),'plaster':((.80,.71,.56),0,.95,0,1),'slate':((.23,.29,.33),0,.75,0,1),'grain':((.75,.52,.2),0,.9,0,1),'glassgreen':((.35,.8,.65),0,.05,0,.34)}
SHARP=42; SETTLE=('wind_down','press','slam','attack')
def lin(c):
    c=c.lstrip('#'); return tuple((lambda x:x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4)(int(c[i:i+2],16)/255) for i in(0,2,4))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n):
    m=bpy.data.materials.get(n)
    if m: return m
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; L=nt.links.new
    vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='Col'
    mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
    if n in FLAT:
        c,me,ro,em,al=FLAT[n]; mx.inputs[6].default_value=(*c,1); L(vc.outputs[0],mx.inputs[7]); L(mx.outputs[2],b.inputs['Base Color'])
        b.inputs['Metallic'].default_value=me; b.inputs['Roughness'].default_value=ro
        if em: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=em
        if al<1: b.inputs['Alpha'].default_value=al; m.surface_render_method='BLENDED'
        return m
    def img(s,nc=False):
        t=nt.nodes.new('ShaderNodeTexImage'); f=[f'{TEX}/{n}_{s}.{e}' for e in('jpg','png') if os.path.exists(f'{TEX}/{n}_{s}.{e}')][0]
        t.image=bpy.data.images.load(f,check_existing=True)
        if nc: t.image.colorspace_settings.name='Non-Color'
        return t
    L(img('color').outputs[0],mx.inputs[6]); L(vc.outputs[0],mx.inputs[7]); L(mx.outputs[2],b.inputs['Base Color'])
    sp=nt.nodes.new('ShaderNodeSeparateColor'); L(img('orm',1).outputs[0],sp.inputs[0]); L(sp.outputs[1],b.inputs['Roughness']); L(sp.outputs[2],b.inputs['Metallic'])
    nm=nt.nodes.new('ShaderNodeNormalMap'); L(img('normal',1).outputs[0],nm.inputs[1]); L(nm.outputs[0],b.inputs['Normal'])
    return m
def TR(loc=(0,0,0),rot=(0,0,0),scale=(1,1,1)): return M.LocRotScale(V(loc),Euler([rad(a) for a in rot]),V(scale if not isinstance(scale,(int,float)) else (scale,)*3))
AX={'x':M.Rotation(pi/2,4,'Y'),'y':M.Rotation(-pi/2,4,'X'),'z':M.Identity(4)}
NB=[0]
class Part:
    """One node of the exported model. Everything is given in the part's own space; `at` is its pivot in the parent."""
    all=[]
    def __init__(s,name,parent=None,at=(0,0,0),rot=(0,0,0),bone=None):
        s.name=name;s.parent=parent;s.local=TR(at,rot);s.world=(parent.world if parent else M.Identity(4))@s.local
        s.bm=bmesh.new(); s.uv=s.bm.loops.layers.uv.new('UVMap'); s.tint=s.bm.verts.layers.float.new('tint'); s.rgb=s.bm.verts.layers.float_vector.new('rgb'); s.mats=[]; s.stack=[M.Identity(4)]; s.info={}; Part.all.append(s)
    def mi(s,m):
        if m not in s.mats:s.mats.append(m)
        return s.mats.index(m)
    def clear(s): s.bm.free(); s.bm=bmesh.new(); s.uv=s.bm.loops.layers.uv.new('UVMap'); s.tint=s.bm.verts.layers.float.new('tint'); s.rgb=s.bm.verts.layers.float_vector.new('rgb'); s.mats=[]
    def push(s,loc=(0,0,0),rot=(0,0,0),scale=1): s.stack.append(s.stack[-1]@TR(loc,rot,scale)); return s
    def __enter__(s): return s
    def __exit__(s,*a): s.stack.pop()
    def add(s,bm,m,T,grain=None,uvkeep=False,tint=None,smooth=True,uvs=1,col=None):
        """merge a temp bmesh. grain = local axis index the texture U runs along."""
        T=s.stack[-1]@T; mi=s.mi(m); k=UVS.get(m,1.3)*uvs; bm.normal_update()
        t=random.uniform(.86,1.) if tint is None else tint; ou,ov=random.random(),random.random()
        bb=[max(v.co[i] for v in bm.verts)-min(v.co[i] for v in bm.verts) for i in range(3)] if bm.verts else [1]*3
        g=bb.index(max(bb)) if grain is None else grain
        uvl=bm.loops.layers.uv.active; vm={}
        flip=T.to_3x3().determinant()<0
        for v in bm.verts: n=s.bm.verts.new(T@v.co); n[s.tint]=t; n[s.rgb]=lin(col) if col else (1,1,1); vm[v]=n
        for f in bm.faces:
            ls=list(f.loops)
            if flip: ls=ls[::-1]
            try: nf=s.bm.faces.new([vm[l.vert] for l in ls])
            except ValueError: continue
            nf.material_index=mi; nf.smooth=smooth
            n=f.normal; a=max(range(3),key=lambda i:abs(n[i])*(1. if i!=g else .999))
            if a==g: ax=[(g+1)%3,(g+2)%3]
            else: ax=[g,3-g-a]
            for l,nl in zip(ls,nf.loops):
                if uvkeep and uvl: u=l[uvl].uv; nl[s.uv].uv=(u[0]*k+ou,u[1]*k+ov)
                else: nl[s.uv].uv=(l.vert.co[ax[0]]*k+ou,l.vert.co[ax[1]]*k+ov)
        bm.free(); return s
    # ---- primitives
    def box(s,size,at=(0,0,0),m='oak',rot=(0,0,0),bev=None,seg=2,taper=None,jit=0,**k):
        # boxes that share a face would flicker: each one is a hair smaller than the last, in a cycle of three
        NB[0]+=1; size=tuple(q-(.0022*(NB[0]%3) if min(size)>.035 else 0) for q in size)
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts:
            v.co=V([v.co[i]*size[i] for i in range(3)])
            if taper and v.co.z>0: v.co.x*=taper[0]; v.co.y*=taper[1]
            if jit: v.co+=V([random.uniform(-jit,jit) for _ in range(3)])
        b=min(size)*.16 if bev is None else bev; b=min(b,min(size)*.45)
        if b>0: bmesh.ops.bevel(bm,geom=bm.edges[:]+bm.verts[:],offset=b,segments=1 if LOD[0]<1 else seg,affect='EDGES',profile=.6)
        for i in range(3): # loop cuts along long beams
            n=min(16,int(size[i]/max(.14,sorted(size)[1]*1.2)))
            for c in range(1,n):
                x=-size[i]/2+size[i]*c/n; co=[0,0,0]; co[i]=x; no=[0,0,0]; no[i]=1; bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no)
        return s.add(bm,m,TR(at,rot),**k)
    def lathe(s,prof,at=(0,0,0),m='brass',axis='z',seg=32,rot=(0,0,0),arc=360,**k):
        """prof = [(radius, height)...] bottom to top on the outside"""
        if LOD[0]<1 and seg>8: seg=max(8,round(seg*LOD[0]))
        q=[prof[0]]; st=(1/LOD[0])*max(.10,max(p[0] for p in prof)*.45)
        for a,b in zip(prof,prof[1:]):
            c=max(1,min(24,round(abs(b[1]-a[1])/st)))
            if a[0]<1e-6 or b[0]<1e-6: c=1
            q+=[(a[0]+(b[0]-a[0])*i/c,a[1]+(b[1]-a[1])*i/c) for i in range(1,c+1)]
        prof=q
        bm=bmesh.new(); uv=bm.loops.layers.uv.new('u'); full=arc>=360; n=seg if full else seg+1; rings=[]; R=max(p[0] for p in prof)
        L=[0]
        for a,b in zip(prof,prof[1:]): L.append(L[-1]+math.dist(a,b))
        for r,h in prof:
            if r<1e-6: rings.append([bm.verts.new((0,0,h))]*n)
            else: rings.append([bm.verts.new((r*math.cos(rad(arc)*i/seg),r*math.sin(rad(arc)*i/seg),h)) for i in range(n)])
        C=max(1,round(2*pi*R*UVS.get(m,1.3)))/UVS.get(m,1.3)
        wood=m in('oak','pine','driftwood')
        for j in range(len(prof)-1):
            for i in range(seg):
                i2=(i+1)%n; q=[(rings[j][i],i,j),(rings[j][i2],i+1,j),(rings[j+1][i2],i+1,j+1),(rings[j+1][i],i,j+1)]
                qq=[]; 
                for x in q:
                    if x[0] not in [y[0] for y in qq]: qq.append(x)
                if len(qq)<3: continue
                f=bm.faces.new([x[0] for x in qq])
                for l,x in zip(f.loops,qq): a_,b_=x[1]/seg*C*arc/360,L[x[2]]; l[uv].uv=(b_,a_) if wood else (a_,b_)
        return s.add(bm,m,TR(at,rot)@AX[axis],uvkeep=True,**k)
    def cyl(s,r,h,at=(0,0,0),m='brass',axis='z',seg=24,bev=None,r2=None,rot=(0,0,0),**k):
        b=min(r,h)*.12 if bev is None else bev; r2=r if r2 is None else r2
        return s.lathe([(0,-h/2),(r-b,-h/2),(r-b*.3,-h/2+b*.3),(r,-h/2+b),(r2,h/2-b),(r2-b*.3,h/2-b*.3),(r2-b,h/2),(0,h/2)],at,m,axis,seg,rot,**k)
    def ring(s,r,ri,h,at=(0,0,0),m='brass',axis='z',seg=32,bev=None,rot=(0,0,0),**k):
        b=min(r-ri,h)*.15 if bev is None else bev
        return s.lathe([(ri,-h/2+b),(ri+b,-h/2),(r-b,-h/2),(r,-h/2+b),(r,h/2-b),(r-b,h/2),(ri+b,h/2),(ri,h/2-b),(ri,-h/2+b)],at,m,axis,seg,rot,**k)
    def sphere(s,r,at=(0,0,0),m='brass',seg=24,squash=1,rot=(0,0,0),axis='z',lo=-90,hi=90,**k):
        n=max(4,seg//2); return s.lathe([(max(0,r*math.cos(rad(lo+(hi-lo)*i/n))) if 0<i<n or abs(lo if i==0 else hi)<90 else 0,r*squash*math.sin(rad(lo+(hi-lo)*i/n))) for i in range(n+1)],at,m,axis,seg,rot,**k)
    def torus(s,R,r,at=(0,0,0),m='brass',axis='z',seg=32,ms=10,rot=(0,0,0),arc=360,**k):
        return s.lathe([(R-r*math.cos(2*pi*i/ms),-r*math.sin(2*pi*i/ms)) for i in range(ms+1)],at,m,axis,seg,rot,arc,**k)
    def tube(s,pts,r,m='brass',seg=10,sub=6,closed=False,flat=1,at=(0,0,0),rot=(0,0,0),r2=None,**k):
        """swept tube through points (Catmull-Rom)"""
        P=[V(p) for p in pts]; C=[]; n=len(P)
        if sub>1 and n>2:
            for i in range(n if closed else n-1):
                a=P[(i-1)%n] if closed or i>0 else P[0]*2-P[1]; b=P[i]; c=P[(i+1)%n]; d=P[(i+2)%n] if closed or i+2<n else P[-1]*2-P[-2]
                for j in range(sub):
                    t=j/sub; C.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
            if not closed: C.append(P[-1])
        else: C=P
        bm=bmesh.new(); uv=bm.loops.layers.uv.new('u'); N=len(C); rs=[]; ln=[0]
        t=(C[1]-C[0]).normalized(); up=V((0,0,1)) if abs(t.z)<.9 else V((1,0,0)); nrm=(up-t*up.dot(t)).normalized()
        for i,c in enumerate(C):
            if closed: t=(C[(i+1)%N]-C[i-1]).normalized()
            else: t=(C[min(i+1,N-1)]-C[max(i-1,0)]).normalized()
            nrm=(nrm-t*nrm.dot(t)).normalized(); bi=t.cross(nrm); q=r if r2 is None else r+(r2-r)*i/(N-1)
            rs.append([bm.verts.new(c+q*(math.cos(2*pi*j/seg)*nrm*flat+math.sin(2*pi*j/seg)*bi)) for j in range(seg)])
            if i: ln.append(ln[-1]+(C[i]-C[i-1]).length)
        for i in range(N if closed else N-1):
            for j in range(seg):
                f=bm.faces.new([rs[i][j],rs[i][(j+1)%seg],rs[(i+1)%N][(j+1)%seg],rs[(i+1)%N][j]])
                l0,l1=ln[i],(ln[i+1] if i+1<N else ln[i]+.05)
                for l,(a,b) in zip(f.loops,((l0,j),(l0,j+1),(l1,j+1),(l1,j))): l[uv].uv=(a,b/seg*2*pi*r)
        if not closed: bm.faces.new(rs[0][::-1]); bm.faces.new(rs[-1])
        return s.add(bm,m,TR(at,rot),uvkeep=True,**k)
    def prism(s,poly,h,at=(0,0,0),m='brass',axis='z',rot=(0,0,0),bev=0,holes=None,**k):
        """extruded polygon, centred on its height"""
        bm=bmesh.new(); vs=[bm.verts.new((x,y,-h/2)) for x,y in poly]; f=bm.faces.new(vs)
        r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,h),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        if bev:
            e=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-6]; bmesh.ops.bevel(bm,geom=e,offset=bev,segments=1,affect='EDGES')
        return s.add(bm,m,TR(at,rot)@AX[axis],**k)
    def cloth(s,fn,nu,nv,m='canvas',thick=.012,at=(0,0,0),rot=(0,0,0),uvscale=(1,1),**k):
        """two-sided sheet from fn(u,v)->xyz"""
        bm=bmesh.new(); uv=bm.loops.layers.uv.new('u'); P=[[V(fn(i/nu,j/nv)) for j in range(nv+1)] for i in range(nu+1)]
        def nr(i,j): 
            a=P[min(i+1,nu)][j]-P[max(i-1,0)][j]; b=P[i][min(j+1,nv)]-P[i][max(j-1,0)]; c=a.cross(b); return c.normalized() if c.length>1e-9 else V((0,0,1))
        A=[[bm.verts.new(P[i][j]+nr(i,j)*thick/2) for j in range(nv+1)] for i in range(nu+1)]; B=[[bm.verts.new(P[i][j]-nr(i,j)*thick/2) for j in range(nv+1)] for i in range(nu+1)]
        def q(vs,uvs):
            f=bm.faces.new(vs)
            for l,u in zip(f.loops,uvs): l[uv].uv=u
        U=lambda i,j:(i/nu*uvscale[0],j/nv*uvscale[1])
        for i in range(nu):
            for j in range(nv):
                c=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]; q([A[a][b] for a,b in c],[U(*x) for x in c]); c=c[::-1]; q([B[a][b] for a,b in c],[U(*x) for x in c])
        ed=[(i,0) for i in range(nu)]+[(nu,j) for j in range(nv)]+[(i,nv) for i in range(nu,0,-1)]+[(0,j) for j in range(nv,0,-1)]
        for a,b in zip(ed,ed[1:]+ed[:1]): q([B[a[0]][a[1]],B[b[0]][b[1]],A[b[0]][b[1]],A[a[0]][a[1]]],[U(*a),U(*b),U(*b),U(*a)])
        return s.add(bm,m,TR(at,rot),uvkeep=True,**k)
    # ---- compound details
    def rivets(s,R,n,r=.012,at=(0,0,0),m='brass',axis='z',off=0,**k):
        if LOD[0]<1: return s
        s.stack.append(s.stack[-1]@TR(at)@AX[axis])
        for i in range(n): a=2*pi*i/n+off; s.sphere(r,(R*math.cos(a),R*math.sin(a),0),m,seg=8,squash=.6,lo=0,**k)
        s.stack.pop(); return s
    def bolt(s,at,r=.025,m='iron',axis='z',h=None,rot=(0,0,0)):
        h=h or r*.8; s.cyl(r*1.5,h*.35,at,'iron' if m!='iron' else 'steel',axis,14,rot=rot); s.stack.append(s.stack[-1]@TR(at,rot)@AX[axis]); s.prism([(r*math.cos(pi/3*i),r*math.sin(pi/3*i)) for i in range(6)],h,(0,0,h*.55),m,bev=r*.15); s.stack.pop(); return s
    def gear(s,R,teeth,w,at=(0,0,0),m='brass',axis='z',hub=None,spokes=5,rim=None,bore=0,tooth=None,rot=(0,0,0),hubm=None):
        """spur gear; R = pitch radius. Tooth size is 2*pi*R/teeth so gears of equal pitch mesh."""
        p=2*pi*R/teeth; add=tooth or p*.27; ro=R+add; rr=R-add*1.1; rim=rim or max(p*.7,R*.13); hub=hub or R*.26; poly=[]
        s.stack.append(s.stack[-1]@TR(at,rot)@AX[axis])
        for i in range(teeth):
            a=2*pi*i/teeth; w0=.29*2*pi/teeth; w1=.17*2*pi/teeth
            for r,d in((rr,-w0),(R,-w0*.86),(ro-add*.15,-w1),(ro,-w1*.8),(ro,w1*.8),(ro-add*.15,w1),(R,w0*.86),(rr,w0)): poly.append((r*math.cos(a+d),r*math.sin(a+d)))
        ri=rr-rim; N=len(poly); bm=bmesh.new(); bv=w*.08
        solid=ri<hub*1.35 or spokes==0
        if solid: ri=hub*.6
        inn=[]
        for x,y in poly: a=math.atan2(y,x); inn.append((ri*math.cos(a),ri*math.sin(a)))
        def sh(p,d): r=math.hypot(*p); return (p[0]*(r-d)/r,p[1]*(r-d)/r)
        lv=[[(sh(q,bv),-w/2) for q in poly],[(q,-w/2+bv) for q in poly],[(q,w/2-bv) for q in poly],[(sh(q,bv),w/2) for q in poly],[(sh(q,-bv),w/2) for q in inn],[(q,w/2-bv) for q in inn],[(q,-w/2+bv) for q in inn],[(sh(q,-bv),-w/2) for q in inn]]
        vs=[[bm.verts.new((*q,z)) for q,z in l] for l in lv]
        for a in range(8):
            for i in range(N): bm.faces.new([vs[a][i],vs[a][(i+1)%N],vs[(a+1)%8][(i+1)%N],vs[(a+1)%8][i]])
        s.add(bm,m,M.Identity(4),grain=0)
        if not solid:
            for i in range(spokes):
                a=360/spokes*i; L=ri-hub*.8+.02; s.box((L,max(rim*.8,hub*.45),w*.6),(math.cos(rad(a))*(hub*.8+L/2),math.sin(rad(a))*(hub*.8+L/2),0),m,(0,0,a),bev=w*.12,seg=1,tint=.93)
            s.ring(ri+rim*.35,ri-rim*.05,w*1.08,m=m,seg=max(24,teeth),tint=.9)
        else: s.ring(rr*.86,rr*.74,w*1.12,m=m,tint=.88)
        hm=hubm or m
        s.lathe([(0,-w*.75),(hub*.9,-w*.75),(hub,-w*.66),(hub,w*.66),(hub*.9,w*.75),(0,w*.75)],m=hm,seg=24); s.rivets(hub*.7,6,hub*.09,(0,0,w*.75),'steel'); s.stack.pop(); return s
    def spring(s,R,r,h,turns,at=(0,0,0),m='steel',axis='z',seg=8):
        s.stack.append(s.stack[-1]@TR(at)@AX[axis]); n=int(turns*14); s.tube([(R*math.cos(2*pi*turns*i/n),R*math.sin(2*pi*turns*i/n),-h/2+h*i/n) for i in range(n+1)],r,m,seg,1); s.stack.pop(); return s
    def bell(s,r,h,at=(0,0,0),m='brass',rot=(0,0,0),seg=40,clap=False,crack=False,thick=.08):
        p=[(1,0),(.985,.03),(.93,.09),(.80,.20),(.70,.36),(.64,.55),(.60,.72),(.54,.85),(.42,.94),(.24,.99),(0,1)]; t=thick
        out=[(a*r,b*h) for a,b in p]; inn=[(max(0,a-t)*r,b*h*(1-t)) for a,b in p[::-1]]
        s.push(at,rot); s.lathe(inn+[(r*.96,-.012*h)]+out,m=m,seg=seg)
        for z,q in((.115,.905),(.15,.86),(.80,.575)): s.torus(q*r,r*.018,(0,0,z*h),m,seg=seg,ms=8)
        s.tube([(-r*.16,0,h*.98),(-r*.17,0,h*1.12),(0,0,h*1.22),(r*.17,0,h*1.12),(r*.16,0,h*.98)],r*.05,m)
        if crack:
            z=[(.96,.02),(.02,.10),(.90,.12),(-.05,.24),(.03,.33),(-.03,.42)]
            pts=[]; 
            for d,zz in((.0,.0),(.05,.08),(-.03,.17),(.06,.27),(-.02,.36),(.03,.46)):
                rr=[a for a,b in p if b<=zz+.001][-1] if zz>0 else 1
                rr=__import__('numpy').interp(zz,[b for a,b in p],[a for a,b in p]); pts.append((rr*r*1.003*math.sin(d),-rr*r*1.003*math.cos(d),zz*h))
            s.tube(pts,r*.03,'dark',6,2,r2=r*.004)
        if clap: s.tube([(0,0,h*.9),(0,0,h*.2)],r*.04,'iron',sub=1); s.sphere(r*.16,(0,0,h*.12),'iron',16)
        s.stack.pop(); return s
def boxy(x0,x1,y0,y1,z0,z1): return dict(size=(x1-x0,y1-y0,z1-z0),at=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2))
def shade(ao_dist=.35,rays=28,ground=True,wear=True):
    """vertex colour = plank tint * ambient occlusion * edge wear"""
    vs=[];fs=[]
    for p in Part.all:
        o=len(vs); p.bm.verts.index_update(); vs+= [p.world@v.co for v in p.bm.verts]; fs+=[[v.index+o for v in f.verts] for f in p.bm.faces if p.mats[f.material_index] not in('glass','water','glassgreen')]
    if ground and vs:
        z=min(v.z for v in vs)-.002; o=len(vs); vs+=[V((x,y,z)) for x,y in((-50,-50),(50,-50),(50,50),(-50,50))]; fs.append([o,o+1,o+2,o+3])
    T=BVHTree.FromPolygons(vs,fs); rnd=random.Random(3); D=[]
    while len(D)<rays:
        d=V([rnd.gauss(0,1) for _ in range(3)]).normalized(); D.append(d)
    for p in Part.all:
        p.bm.normal_update(); R=p.world.to_3x3(); p.col={}
        for v in p.bm.verts:
            n=(R@v.normal).normalized(); o=p.world@v.co+n*.004; occ=0;w=0;back=0;tot=0
            for d in D:
                c=d.dot(n)
                if c<0: d=-d; c=-c
                h=T.ray_cast(o,d,ao_dist)
                w+=c
                if h[0] is not None:
                    occ+=c*(1-h[3]/ao_dist)**.7; back+=h[1].dot(d)>0
                tot+=1
            ao=1-.85*occ/max(w,1e-6)
            e=0
            if wear:
                a=[ed.calc_face_angle_signed(0) for ed in v.link_edges if len(ed.link_faces)==2]
                if a: e=max(0,min(1,max(a)/.9))
            soft=p.name=='skin_head'; p.col[v.index]=None if (back>tot*.33 or ao<.26) and not soft else max(.80 if soft else .42,min(1,(1-.35*(1-ao) if soft else ao)*v[p.tint]*(.95 if soft else .84+.16*e)))
        for _ in range(12): # vertices buried in other solids borrow their neighbours' shade
            bad=[v for v in p.bm.verts if p.col[v.index] is None]
            if not bad: break
            nw={}
            for v in bad:
                q=[p.col[o] for o in (e.other_vert(v).index for e in v.link_edges) if p.col[o] is not None]
                if q: nw[v.index]=sum(q)/len(q)
            p.col.update(nw)
        for v in p.bm.verts:
            if p.col[v.index] is None: p.col[v.index]=.55
        for v in p.bm.verts:
            if p.col[v.index] is None: p.col[v.index]=.5*v[p.tint]
def build(ao=.35,rays=28,ground=True):
    shade(ao,rays,ground); objs={}
    for p in Part.all:
        if p.bm.verts:
            me=bpy.data.meshes.new(p.name); p.bm.verts.index_update(); p.bm.to_mesh(me)
            for m in p.mats: me.materials.append(mat(m))
            ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT')
            rg=me.attributes['rgb'].data; H=[tuple(x.vector) for x in rg]
            for i,c in p.col.items(): g=c**1.6; h=H[i]; ca.data[i].color=(g*h[0],g*h[1],g*h[2],1)
            me.attributes.remove(me.attributes['rgb'])
            me.color_attributes.active_color=ca; me.attributes.remove(me.attributes['tint']) if 'tint' in me.attributes else None
            me.set_sharp_from_angle(angle=rad(SHARP)); ob=bpy.data.objects.new(p.name,me)
        else: ob=bpy.data.objects.new(p.name,None); ob.empty_display_size=.1
        bpy.context.scene.collection.objects.link(ob); objs[p.name]=ob
        if p.parent: ob.parent=objs[p.parent.name]
        ob.matrix_local=p.local
        if ob.type=='MESH': 
            w=ob.modifiers.new('wn','WEIGHTED_NORMAL'); w.keep_sharp=True; w.weight=60
    return objs
def export(path,anim=False):
    os.makedirs(os.path.dirname(path),exist_ok=True)
    kw=dict(filepath=path,export_format='GLB',export_yup=True,export_apply=not anim,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_image_format='AUTO',export_extras=True,export_animations=anim,export_tangents=False)
    if anim: kw.update(export_animation_mode='ACTIONS',export_force_sampling=True,export_optimize_animation_size=True)
    bpy.ops.export_scene.gltf(**kw)
def rescale(k):
    for p in Part.all:
        p.bm.transform(M.Scale(k,4)); p.local=M.Translation(p.local.translation*k)@p.local.to_3x3().to_4x4(); p.world=(p.parent.world if p.parent else M.Identity(4))@p.local
def build_rigged(name,clips,fps=30,ao=.3,ground=True,lk=1):
    """one skinned mesh + armature. Every Part is a bone, vertices follow their part 100% (rigid machine joints)."""
    shade(ao,28,ground); sc=bpy.context.scene; sc.render.fps=fps
    ad=bpy.data.armatures.new(name+'_rig'); ar=bpy.data.objects.new(name,ad); sc.collection.objects.link(ar); bpy.context.view_layer.objects.active=ar; bpy.ops.object.mode_set(mode='EDIT')
    skins=[p for p in Part.all if getattr(p,'skin',None)]; bones=[p for p in Part.all if p not in skins]
    for p in bones:
        b=ad.edit_bones.new(p.name); h=p.world.translation; b.head=h; b.tail=h+V((0,0,.12)); b.roll=0
        if p.parent: b.parent=ad.edit_bones[p.parent.name]
    bpy.ops.object.mode_set(mode='OBJECT'); obs=[]
    for p in Part.all:
        if not p.bm.verts: continue
        p.bm.transform(p.world); me=bpy.data.meshes.new(p.name); p.bm.verts.index_update(); p.bm.to_mesh(me)
        for m in p.mats: me.materials.append(mat(m))
        ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT')
        H=[tuple(x.vector) for x in me.attributes['rgb'].data]
        for i,c in p.col.items(): g=c**1.6; h=H[i]; ca.data[i].color=(g*h[0],g*h[1],g*h[2],1)
        me.attributes.remove(me.attributes['rgb']); me.attributes.remove(me.attributes['tint']); me.set_sharp_from_angle(angle=rad(SHARP)); ob=bpy.data.objects.new(p.name+'_m',me); sc.collection.objects.link(ob)
        if p in skins:
            T=sum(p.skin.values())+1e-9
            for b,w in p.skin.items():
                vg=ob.vertex_groups.new(name=b); w=np.round(w/T,3)
                for j in np.nonzero(w>.004)[0]: vg.add([int(j)],float(w[j]),'REPLACE')
        else: ob.vertex_groups.new(name=p.name).add(range(len(me.vertices)),1,'REPLACE')
        obs.append(ob)
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in obs: o.select_set(True)
    ob=obs[0]; bpy.context.view_layer.objects.active=ob; bpy.ops.object.join(); ob.name=ob.data.name=name+'_mesh'; ob.data.color_attributes.active_color=ob.data.color_attributes['Col']
    w=ob.modifiers.new('wn','WEIGHTED_NORMAL'); w.keep_sharp=True; w.weight=60; bpy.ops.object.modifier_apply(modifier='wn')
    ob.parent=ar; ob.modifiers.new('arm','ARMATURE').object=ar; ar.animation_data_create(); names={p.name for p in bones}
    pts={p.name:np.array([tuple(v.co) for v in p.bm.verts]) for p in bones if p.bm.verts}; sk=[(np.array([tuple(v.co) for v in p.bm.verts]),{b:w/(sum(p.skin.values())+1e-9) for b,w in p.skin.items()}) for p in skins]; rest={b.name:b.matrix_local.inverted() for b in ad.bones}
    for cn,(L,fn) in clips.items():
        ac=bpy.data.actions.new(cn); ac.use_fake_user=True; ar.animation_data.action=ac; n=max(2,round(L*fps)); step=2; used=set(); fr=list(range(0,n,step))+[n]
        poses=[fn(f/n) for f in fr]
        for q in poses: used|=set(q)
        bad=used-names
        used&=names
        for f,q in zip(fr,poses):
            for bn in used:
                pb=ar.pose.bones[bn]; pb.rotation_mode='QUATERNION'; r,l=q.get(bn,((0,0,0),(0,0,0))) if bn in q else ((0,0,0),(0,0,0))
                B=pb.bone.matrix_local.to_3x3(); R=Euler([rad(a) for a in r]).to_matrix(); nq=(B.inverted()@R@B).to_quaternion()
                if f and nq.dot(pb.rotation_quaternion)<0: nq=-nq
                pb.rotation_quaternion=nq; pb.location=B.inverted()@(V(l)*lk)
                pb.keyframe_insert('rotation_quaternion',frame=f); 
                if any(any(x[bn][1]) for x in poses if bn in x): pb.keyframe_insert('location',frame=f)
            if cn in SETTLE and 'root' in names: # keep the whole body on the ground while it folds up
                rb=ar.pose.bones['root']; base=V(q['root'][1])*lk if 'root' in q else V((0,0,0)); B=rb.bone.matrix_local.to_3x3().inverted(); rb.location=B@base; bpy.context.view_layer.update()
                low=min((float((P@np.array(ar.pose.bones[bn].matrix@rest[bn])[2,:3]+(ar.pose.bones[bn].matrix@rest[bn])[2][3]).min()) for bn,P in pts.items()),default=0)
                for P,w in sk:
                    z=0
                    for b,x in w.items(): m=np.array(ar.pose.bones[b].matrix@rest[b]); z=z+x*(P@m[2,:3]+m[2,3])
                    low=min(low,float(np.min(z)))
                rb.location=B@(base+V((0,0,max(0,-low)))); rb.keyframe_insert('location',frame=f)
        for pb in ar.pose.bones: pb.rotation_quaternion=(1,0,0,0); pb.location=(0,0,0)
    ar.animation_data.action=None
    return ar
def machine(folder,name,ao=.4,ground=True,**info):
    n=tris(); lo=[1e9]*3; hi=[-1e9]*3
    for p in Part.all:
        for v in p.bm.verts:
            c=p.world@v.co
            for i in range(3): lo[i]=min(lo[i],c[i]); hi[i]=max(hi[i],c[i])
    parts={p.name:p.info for p in Part.all if p.info}; ob=build(ao,24,ground)
    for k,v in parts.items():
        for a,b in v.items(): ob[k][a]=b
    export(f'{OUT}/{folder}/{name}.glb'); print('TRIS',name,n,[round(hi[i]-lo[i],2) for i in range(3)])
def new(seed=1): reset(); Part.all=[]; random.seed(seed)
def tris(): return sum(sum(len(f.verts)-2 for f in p.bm.faces) for p in Part.all if p.bm.is_valid)

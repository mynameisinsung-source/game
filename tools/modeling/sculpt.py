"""Soft sculpting: smooth-blended distance fields -> marching cubes -> decimated, vertex-painted, smoothly skinned meshes.
Used for people (skin, hair, clothes, boots) so that nothing looks like separate doll parts."""
from lib import *
import numpy as np
from skimage.measure import marching_cubes
A3=lambda *v: np.array(v,np.float32)
def L3(h): return A3(*lin(h))
def sm(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Field:
    def __init__(s,lo,hi,h):
        s.lo=A3(*lo); s.h=h; s.n=[int(math.ceil((hi[i]-lo[i])/h))+1 for i in range(3)]; s.D=np.full(s.n,.08,np.float32); s.C=np.zeros((*s.n,3),np.float32)+.5
    def _box(s,lo,hi,pad):
        a=[max(0,int((lo[i]-pad-s.lo[i])/s.h)) for i in range(3)]; b=[min(s.n[i],int((hi[i]+pad-s.lo[i])/s.h)+2) for i in range(3)]
        if any(y-x<1 for x,y in zip(a,b)): return None,None
        sl=tuple(slice(x,y) for x,y in zip(a,b)); g=np.meshgrid(*[s.lo[i]+s.h*np.arange(a[i],b[i],dtype=np.float32) for i in range(3)],indexing='ij'); return sl,g
    def op(s,f,lo,hi,k=.01,col=None,cut=False):
        sl,g=s._box(lo,hi,max(k,.012)+2*s.h)
        if sl is None: return s
        d=f(*g).astype(np.float32); D=s.D[sl]
        if cut:
            h=np.clip(.5-.5*(D+d)/k,0,1); s.D[sl]=D*(1-h)-d*h+k*h*(1-h)
        else:
            h=np.clip(.5+.5*(D-d)/k,0,1); s.D[sl]=D*(1-h)+d*h-k*h*(1-h)
        if col is not None: s.C[sl]=s.C[sl]*(1-h[...,None])+L3(col)*h[...,None]
        return s
    def ell(s,c,r,k=.01,col=None,rot=(0,0,0),cut=False):
        R=np.array(Euler([rad(a) for a in rot]).to_matrix().inverted(),np.float32); m=max(r); r=[max(x,1e-4) for x in r]
        def f(x,y,z):
            x,y,z=x-c[0],y-c[1],z-c[2]; q=[(R[i,0]*x+R[i,1]*y+R[i,2]*z) for i in range(3)]; a=np.sqrt(sum((q[i]/r[i])**2 for i in range(3))); b=np.sqrt(sum((q[i]/r[i]**2)**2 for i in range(3)))+1e-6; return a*(a-1)/b
        return s.op(f,[c[i]-m for i in range(3)],[c[i]+m for i in range(3)],k,col,cut)
    def chain(s,pts,rs,k=.01,col=None,cut=False,sq=(1,1,1),sub=0):
        """tapered capsule chain; sq squashes space per axis (for flat things)"""
        P=[A3(*p) for p in pts]; rs=list(rs) if hasattr(rs,'__len__') else [rs]*len(P)
        if sub:
            Q=[];q=[];n=len(P)
            for i in range(n-1):
                a=P[i-1] if i else 2*P[0]-P[1]; d=P[i+2] if i+2<n else 2*P[-1]-P[-2]; b,c=P[i],P[i+1]
                for j in range(sub): t=j/sub; Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)); q.append(rs[i]+(rs[i+1]-rs[i])*t)
            P=Q+[P[-1]]; rs=q+[rs[-1]]
        m=max(rs)/min(sq); lo=np.min(P,0)-m; hi=np.max(P,0)+m; w=A3(*sq); ms=min(sq)
        def f(x,y,z):
            o=None
            for a,b,r0,r1 in zip(P,P[1:],rs,rs[1:]):
                ba=(b-a)*w; X,Y,Z=(x-a[0])*w[0],(y-a[1])*w[1],(z-a[2])*w[2]; t=np.clip((X*ba[0]+Y*ba[1]+Z*ba[2])/(ba@ba+1e-9),0,1); d=(np.sqrt((X-t*ba[0])**2+(Y-t*ba[1])**2+(Z-t*ba[2])**2)-(r0+(r1-r0)*t))/max(ms,.5); o=d if o is None else np.minimum(o,d)
            return o
        return s.op(f,lo,hi,k,col,cut)
    def warp(s,f): # add a displacement field, only near the surface
        g=np.meshgrid(*[s.lo[i]+s.h*np.arange(s.n[i],dtype=np.float32) for i in range(3)],indexing='ij'); s.D+=f(*g).astype(np.float32)*(np.abs(s.D)<.05); return s
    def mesh(s,tris_,paint=None,smooth=1):
        D=np.pad(s.D,1,constant_values=.08); v,f,_,_=marching_cubes(D,0.,spacing=(s.h,)*3); v=v-s.h+s.lo; f=f[:,::-1]
        me=bpy.data.meshes.new('t'); me.from_pydata(v.tolist(),[],f.tolist()); ob=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(ob)
        if smooth: q=ob.modifiers.new('s','SMOOTH'); q.factor=.5; q.iterations=smooth
        if len(f)>tris_: d=ob.modifiers.new('d','DECIMATE'); d.ratio=tris_/len(f)
        dg=bpy.context.evaluated_depsgraph_get(); bm=bmesh.new(); bm.from_mesh(ob.evaluated_get(dg).to_mesh()); bpy.data.objects.remove(ob); bm.normal_update()
        if bm.calc_volume(signed=True)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
        V_=np.array([tuple(q.co) for q in bm.verts],np.float32); u=(V_-s.lo)/s.h; i=np.clip(np.floor(u).astype(int),0,np.array(s.n)-2); t=(u-i)[...,None]; C=0
        for a in(0,1):
            for b in(0,1):
                for c in(0,1): C=C+(t[:,0] if a else 1-t[:,0])*(t[:,1] if b else 1-t[:,1])*(t[:,2] if c else 1-t[:,2])*s.C[i[:,0]+a,i[:,1]+b,i[:,2]+c]
        if paint is not None: C=paint(V_,C,np.array([tuple(q.normal) for q in bm.verts],np.float32))
        return bm,V_,C
def mixc(C,col,w): w=np.clip(w,0,1)[:,None]; return C*(1-w)+(L3(col) if isinstance(col,str) else col)*w
def blob(P,c,r): return np.exp(-(((P-A3(*c))/A3(*r))**2).sum(1))
def put(name,bm,C,mat_,w,pos=None,at=None):
    """w: {bone: array}. at = Part whose local space the mesh was sculpted in"""
    p=Part(name); W=at.world if at else M.Identity(4)
    if pos is not None:
        for v,q in zip(bm.verts,pos): v.co=V(q.tolist())
    n=len(bm.verts); p.add(bm,mat_,W,tint=1); lay=p.rgb
    for v,c in zip(p.bm.verts,C): v[lay]=c.tolist()
    p.skin={b:np.broadcast_to(np.asarray(x,np.float32),(n,)).copy() for b,x in w.items()}; return p

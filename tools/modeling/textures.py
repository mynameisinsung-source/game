"""Tileable hand-painted-looking PBR textures, generated from nothing but numpy.
Writes <name>_color.jpg, <name>_orm.jpg (occlusion/roughness/metal), <name>_normal.png"""
import numpy as np, sys, os
from PIL import Image
S=1024; OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(7)
fy=np.fft.fftfreq(S)*S; fx=np.fft.fftfreq(S)*S; FX,FY=np.meshgrid(fx,fy)
def noise(sx,sy=None,seed=None):
    """periodic gaussian noise, feature frequency sx (cycles across) by sy, normalised 0..1"""
    sy=sy or sx; r=np.random.default_rng(seed) if seed is not None else rng
    f=np.fft.fft2(r.standard_normal((S,S)))*np.exp(-((FX/sx)**2+(FY/sy)**2))
    n=np.real(np.fft.ifft2(f)); n=(n-n.mean())/n.std(); return np.clip(n*.2+.5,0,1)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t):
    a=np.asarray(a,float);b=np.asarray(b,float)
    if a.ndim==1:a=a[None,None]
    if b.ndim==1:b=b[None,None]
    return a*(1-t[...,None])+b*t[...,None]
def hexc(h): return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
def warp(img,dx,dy):
    y,x=np.mgrid[0:S,0:S]; return img[(y+dy).astype(int)%S,(x+dx).astype(int)%S]
def save(n,c,h,rough,metal,bump=3.0):
    Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save(f'{OUT}/{n}_color.jpg',quality=90)
    o=np.stack([np.ones((S,S)),np.broadcast_to(rough,(S,S)),np.broadcast_to(metal,(S,S))],-1)
    Image.fromarray((np.clip(o,0,1)*255).astype('u1')).save(f'{OUT}/{n}_orm.jpg',quality=88)
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*bump*S/256; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*bump*S/256
    N=np.stack([-gx,gy,np.ones_like(h)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True)
    Image.fromarray(((N*.5+.5)*255).astype('u1')).save(f'{OUT}/{n}_normal.jpg',quality=88)

def scratches(n,seed,lmin=20,lmax=160):
    from PIL import ImageDraw
    r=np.random.default_rng(seed); im=Image.new('L',(S,S)); d=ImageDraw.Draw(im)
    for _ in range(n):
        x,y=r.integers(0,S,2); a=r.uniform(0,np.pi); l=r.uniform(lmin,lmax)
        for ox in(-S,0,S):
            for oy in(-S,0,S):
                d.line([x+ox,y+oy,x+ox+l*np.cos(a),y+oy+l*np.sin(a)],fill=int(r.integers(90,255)),width=1)
    return np.asarray(im)/255.

def wood(n,dark,mid,light,seed,rough=.72):
    y=np.arange(S)[:,None]/S
    w=(noise(2,3,seed)-.5)*90
    rings=warp(np.broadcast_to(.5+.5*np.sin(2*np.pi*(y*14)+4*np.sin(2*np.pi*y*3)),(S,S)),0*w,w)
    grain=noise(3,130,seed+1); fine=noise(8,330,seed+2); blot=noise(3,5,seed+3)
    v=.45*rings+.35*sm(.25,.75,grain)+.2*blot
    c=mix(dark,mid,sm(.15,.55,v)); c=mix(c,light,sm(.55,.95,v)*.7)
    crack=sm(.80,.9,fine)*sm(.45,.65,noise(5,40,seed+4)); c=mix(c,dark*.55,crack*.8)
    stroke=noise(12,40,seed+5); c=c*(.90+.2*stroke[...,None])
    save(n,c,.5*v+.25*grain-.6*crack,rough+.12*(blot-.5)+.1*crack,0.,2.2)
def metal(n,base,hi,dirt,spot,seed,rough=.38,m=.9,dirtamt=.5,scr=260):
    b=noise(5,seed=seed); b2=noise(18,seed=seed+1); f=noise(90,seed=seed+2)
    c=mix(base*.86,base*1.1,b); s=scratches(scr,seed); c=mix(c,hi,s*.45)
    d=sm(1-dirtamt,1-dirtamt+.4,.6*b+.4*b2+.1*(f-.5)); c=mix(c,dirt,d*.75)
    sp=sm(.7,.82,noise(26,seed=seed+3))*sm(.56,.7,noise(4,seed=seed+4)); c=mix(c,spot,sp*.8)
    ham=noise(24,seed=seed+5)
    save(n,c,.35*ham+.06*f-.12*s+.12*sp,rough+.28*d+.35*sp-.08*s+.1*(f-.5),m*(1-.55*d)*(1-.9*sp),1.5)
h=hexc
wood('oak',h('3a2417'),h('6b452b'),h('996a41'),11)
wood('pine',h('6d4526'),h('a5753f'),h('cfa063'),31)
wood('driftwood',h('3a3029'),h('6d6054'),h('958875'),51,.85)
metal('brass',h('b98a3c'),h('f3d58a'),h('5e4422'),h('4f8a74'),101,.36,.92,.46)
metal('copper',h('b0623c'),h('eba27a'),h('4b2a20'),h('4fa08a'),141,.38,.92,.5)
metal('iron',h('63676d'),h('a9b0b7'),h('3b3b3e'),h('7a4326'),181,.52,.85,.5)
metal('steel',h('8b9197'),h('dfe5ea'),h('4a4c50'),h('7d5a3c'),221,.32,.92,.4,420)
metal('rust',h('9a4a22'),h('d5803f'),h('4a2415'),h('d0702c'),261,.85,.25,.5,60)
metal('navy',h('25355a'),h('6f83ad'),h('151d33'),h('8a6b3a'),301,.5,.35,.42,120)
# stone
a=noise(6,seed=401);b=noise(22,seed=402);f=noise(160,seed=403);p=sm(.66,.74,noise(60,seed=404))
c=mix(h('6f6a62'),h('a39c8f'),.6*a+.4*b); c=c*(.86+.28*f[...,None]); c=mix(c,h('4a463f'),p*.7)
c=mix(c,h('77804f'),sm(.62,.75,noise(5,seed=405))*sm(.4,.7,b)*.45); save('stone',c,.5*b+.25*f-.4*p,.9-.05*a,0.,2.6)
# grinding stone (paler)
c=mix(h('9b9080'),h('cfc4b0'),.5*a+.5*b); c=c*(.86+.28*f[...,None]); c=mix(c,h('6d6457'),p*.6); save('millstone',c,.35*b+.35*f-.5*p,.88,0.,2.8)
# cloths
yy,xx=np.mgrid[0:S,0:S]*2*np.pi/S
def cloth(n,c0,c1,seed,k=96):
    wv=.5+.25*np.sin(xx*k)*np.sign(np.sin(yy*k/2))+.25*np.sin(yy*k)*np.sign(np.sin(xx*k/2))
    a=noise(4,seed=seed);b=noise(40,seed=seed+1); c=mix(c0,c1,.65*a+.35*b)*(.82+.24*wv[...,None])
    st=sm(.45,1.,noise(7,seed=seed+2)); c=mix(c,c0*.7,st*.4); save(n,c,.5*wv+.4*a,.95,0.,1.6)
cloth('canvas',h('b7a581'),h('e6d9b8'),501); cloth('redsail',h('8f2f22'),h('c9573a'),521); cloth('whitecloth',h('c5beb0'),h('f4efe4'),541)
cloth('navycloth',h('1d2a49'),h('33466f'),561); cloth('linen',h('d8d5d0'),h('ffffff'),621); cloth('moss',h('4b5a28'),h('8fa24c'),581,40)
# leather
cr=noise(70,seed=601); cc=np.abs(cr-.5)*2; c=mix(h('3d2416'),h('7c4f2f'),.6*noise(5,seed=602)+.4*sm(0,.5,cc)); c=mix(c,h('a87a4e'),scratches(200,603,10,70)*.4)
save('leather',c,sm(0,.35,cc),.62+.12*(noise(8,seed=604)-.5),0.,1.6)
# brass dusted with flour
br=np.asarray(Image.open(f'{OUT}/brass_color.jpg'))/255.; t=sm(.30,.66,.62*noise(7,seed=701)+.28*noise(40,seed=702)+.10*noise(200,seed=703)+.05)
save('floured',mix(br,h('efe9da'),t*.95),.2*t+.1*noise(120,seed=704),.45+.5*t,.85*(1-t),1.2)
if len(sys.argv)>2: # smaller copies for models that are drawn by the hundred
    os.makedirs(sys.argv[2],exist_ok=True)
    for f in os.listdir(OUT): Image.open(f'{OUT}/{f}').resize((512,512),Image.LANCZOS).save(f'{sys.argv[2]}/{f}',quality=86)

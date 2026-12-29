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

def wood(n,dark,mid,light,seed,rough=.66,knots=3):
    """long, calm grain: growth lines that bend round a few knots, soft broad colour changes, hair-thin pores"""
    y,x=np.mgrid[0:S,0:S]/S; r=np.random.default_rng(seed)
    bend=(noise(1.6,2.2,seed)-.5)*.16; kn=np.zeros((S,S)); ring=np.zeros((S,S))
    for i in range(knots):
        cx,cy=r.random(),(i+.2+.6*r.random())/knots; dx=(x-cx+.5)%1-.5; dy=(y-cy+.5)%1-.5; q=(dx/.085)**2+(dy/.022)**2
        bend=bend+.030*np.sign(dy)*np.exp(-(dx/.13)**2-(np.abs(dy)/.055)**1.3)*(1-np.exp(-(dy/.01)**2)); g=np.exp(-q*1.4); kn=np.maximum(kn,g); ring=np.where(q<2.2,.5+.5*np.cos(np.sqrt(q)*11),ring)
    v=y+bend; saw=(v*13+.35*np.sin(2*np.pi*v*3))%1; line=sm(.45,.97,saw)*(1-sm(.97,1.,saw)); saw2=(v*39+.4*np.sin(2*np.pi*v*7))%1; line2=sm(.6,.95,saw2)*(1-sm(.95,1.,saw2))
    broad=noise(2,5,seed+3); fib=noise(4,150,seed+1); pore=sm(.76,.86,noise(9,300,seed+2))*sm(.4,.7,noise(4,30,seed+4))
    t=.50+.55*(broad-.5)-.30*line*(.6+.8*noise(3,9,seed+6))-.10*line2+.34*(fib-.5)
    c=mix(dark,mid,sm(.0,.5,t)); c=mix(c,light,sm(.45,.95,t)*.85); c=mix(c,dark*.75,pore*.45); c=mix(c,dark*.8,kn*(.45+.35*ring))
    save(n,c,.45*t+.10*fib-.35*pore-.12*line,rough+.16*(line-.3)*.5+.1*pore,0.,1.7)
def metal(n,base,hi,dirt,spot,seed,rough=.34,m=.95,dirtamt=.5,scr=150,ham=1.):
    """cast and rubbed metal: broad soft tarnish, faint hammer marks, pinprick verdigris only where the tarnish is deepest"""
    b=noise(3,seed=seed); b2=noise(11,seed=seed+1); f=noise(120,seed=seed+2); br=noise(5,220,seed+7)
    c=mix(base*.90,base*1.10,b); c=mix(c,hi,sm(.5,.95,b2)*.22); s=scratches(scr,seed,14,90); c=mix(c,hi,s*.22); c=c*(.975+.05*br[...,None])
    d=sm(.56,1.12,(.65*b2+.35*noise(28,seed=seed+8))+(dirtamt-.5)); c=mix(c,dirt,d*.55)
    sp=sm(.74,.84,noise(46,seed=seed+3))*sm(.60,.72,noise(5,seed=seed+4)); c=mix(c,spot,sp*.4)
    hm=noise(17,seed=seed+5)
    save(n,c,.30*ham*hm+.03*f-.05*s+.05*sp,rough+.24*d+.3*sp+.05*(br-.5)+.06*(hm-.5),m*(1-.35*d)*(1-.8*sp),1.2)
h=hexc
wood('oak',h('46291a'),h('7a4c2e'),h('a4703f'),11)
wood('pine',h('85552c'),h('bd8748'),h('e0b06c'),31)
wood('driftwood',h('4a4036'),h('7d7061'),h('a89a85'),51,.82)
metal('brass',h('c99a49'),h('f6de9c'),h('6e4d22'),h('5d9079'),101,.30,.96,.50)
metal('copper',h('bf6a42'),h('f3ae86'),h('5a3022'),h('5ca18d'),141,.32,.96,.52)
metal('iron',h('585e67'),h('a3adb8'),h('363a40'),h('7a4a30'),181,.48,.88,.5,120,1.3)
metal('steel',h('8b9197'),h('dfe5ea'),h('4a4c50'),h('7d5a3c'),221,.26,.95,.42,240,.5)
metal('rust',h('9a4a22'),h('d5803f'),h('4a2415'),h('d0702c'),261,.85,.25,.5,60)
metal('navy',h('25355a'),h('6f83ad'),h('151d33'),h('8a6b3a'),301,.5,.35,.42,120)
# stone
a=noise(6,seed=401);b=noise(22,seed=402);f=noise(160,seed=403);p=sm(.66,.80,noise(34,seed=404))*sm(.45,.7,noise(5,seed=406))
c=mix(h('6f6a62'),h('a39c8f'),.6*a+.4*b); c=c*(.94+.12*f[...,None]); c=mix(c,h('5c574f'),p*.55)
c=mix(c,h('77804f'),sm(.62,.75,noise(5,seed=405))*sm(.4,.7,b)*.45); save('stone',c,.6*b+.10*f-.35*p,.9-.05*a,0.,2.2)
# grinding stone (paler)
c=mix(h('9b9080'),h('cfc4b0'),.5*a+.5*b); c=c*(.93+.14*f[...,None]); c=mix(c,h('857b6b'),p*.6); save('millstone',c,.35*b+.35*f-.5*p,.88,0.,2.8)
# cloths
yy,xx=np.mgrid[0:S,0:S]*2*np.pi/S
def cloth(n,c0,c1,seed,k=96):
    wv=.5+.25*np.sin(xx*k)*np.sign(np.sin(yy*k/2))+.25*np.sin(yy*k)*np.sign(np.sin(xx*k/2))
    a=noise(4,seed=seed);b=noise(40,seed=seed+1); c=mix(c0,c1,.65*a+.35*b)*(.82+.24*wv[...,None])
    st=sm(.45,1.,noise(7,seed=seed+2)); c=mix(c,c0*.7,st*.4); save(n,c,.5*wv+.4*a,.95,0.,1.6)
cloth('canvas',h('b7a581'),h('e6d9b8'),501); cloth('redsail',h('8f2f22'),h('c9573a'),521); cloth('whitecloth',h('c5beb0'),h('f4efe4'),541)
cloth('navycloth',h('1d2a49'),h('33466f'),561); cloth('linen',h('d8d5d0'),h('ffffff'),621); cloth('moss',h('4b5a28'),h('8fa24c'),581,40)
# leather
cr=noise(70,seed=601); cc=np.abs(cr-.5)*2; c=mix(h('523220'),h('80522f'),.75*noise(5,seed=602)+.25*sm(0,.5,cc)); c=mix(c,h('a87a4e'),scratches(120,603,10,60)*.22)
save('leather',c,.45*sm(0,.35,cc),.62+.12*(noise(8,seed=604)-.5),0.,1.6)
# brass dusted with flour
br=np.asarray(Image.open(f'{OUT}/brass_color.jpg'))/255.; t=sm(.30,.66,.62*noise(7,seed=701)+.28*noise(40,seed=702)+.10*noise(200,seed=703)+.05)
save('floured',mix(br,h('efe9da'),t*.95),.2*t+.1*noise(120,seed=704),.45+.5*t,.85*(1-t),1.2)
if len(sys.argv)>2: # smaller copies for models that are drawn by the hundred
    os.makedirs(sys.argv[2],exist_ok=True)
    for f in os.listdir(OUT): Image.open(f'{OUT}/{f}').resize((512,512),Image.LANCZOS).save(f'{sys.argv[2]}/{f}',quality=86)

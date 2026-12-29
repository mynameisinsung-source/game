"""Shared animation clips for clockwork people. fn(t in 0..1) -> {bone: ((rx,ry,rz) deg, (x,y,z) m)}
-X swings a limb forward, +X bends the knee; .L is the character's left (+X)."""
import math
S=lambda t,k=1,p=0: math.sin(2*math.pi*(k*t+p))
Z=(0,0,0)
def ease(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def keys(t,ks):
    """[(time,value)...] smooth interpolation"""
    if t<=ks[0][0]: return ks[0][1]
    for (a,x),(b,y) in zip(ks,ks[1:]):
        if t<=b: u=ease((t-a)/(b-a)); return x+(y-x)*u if not isinstance(x,tuple) else tuple(i+(j-i)*u for i,j in zip(x,y))
    return ks[-1][1]
def gears(t,turns): return {'gear.L':((360*turns*t,0,0),Z),'gear.R':((-360*turns*t,0,0),Z),'key':((0,360*turns*t,0),Z)}
def idle(amp=1,arm=6):
    def f(t):
        b=S(t); return {'spine':((1.5*b*amp,0,0),(0,0,.006*b)),'head':((-1.5*S(t,1,-.1),0,5*S(t,1,.2)*amp),Z),'upper_arm.L':((2*b,-arm-1.5*b,0),Z),'upper_arm.R':((2*b,arm+1.5*b,0),Z),'fore_arm.L':((-12-2*b,0,0),Z),'fore_arm.R':((-12-2*b,0,0),Z),**gears(t,1)}
    return f
def walk(st=26,arm=24,bob=.02,lean=3,out=6,turns=1,knee=42):
    def f(t):
        r={'hips':((0,0,4*S(t)),(0,0,bob*(abs(S(t,1))-.5)*-1)),'spine':((lean,2.5*S(t),-7*S(t)),Z),'head':((-lean,-2*S(t),3*S(t)),Z),**gears(t,turns)}
        for s,p,o in(('L',0,-1),('R',.5,1)):
            th=-st*S(t,1,p); sw=max(0,S(t,1,p+.25)); r['thigh.'+s]=((th-8*sw,0,0),Z); r['shin.'+s]=((6+knee*sw,0,0),Z); r['foot.'+s]=((-(th-8*sw)-(6+knee*sw)+18*sw*.6 if sw<.3 else -(th-8*sw)*.6-(6+knee*sw)*.55,0,0),Z)
            r['upper_arm.'+s]=((arm*S(t,1,p),o*out,0),Z); r['fore_arm.'+s]=((-20-10*S(t,1,p+.5),0,0),Z)
        return r
    return f
def run(): return walk(42,46,.05,12,10,2,78)
def attack(side='R'):
    def f(t):
        a=keys(t,[(0,0.),(.35,-165.),(.5,-40.),(.7,-30.),(1,0.)]); tw=keys(t,[(0,0.),(.35,-22.),(.5,26.),(.7,18.),(1,0.)]); o=1 if side=='R' else -1
        return {'spine':((keys(t,[(0,0.),(.35,-8.),(.5,24.),(.7,18.),(1,0.)]),0,-tw*o),Z),'upper_arm.'+side:((a,o*8,0),Z),'fore_arm.'+side:((keys(t,[(0,-12.),(.35,-55.),(.5,-8.),(1,-12.)]),0,0),Z),'thigh.L':((-14*ease(t*3)*(1-ease(t*2-1)),0,0),Z),'shin.L':((14*ease(t*3)*(1-ease(t*2-1)),0,0),Z),'head':((keys(t,[(0,0.),(.5,-14.),(1,0.)]),0,0),Z),**gears(t,2)}
    return f
def hit(t):
    k=keys(t,[(0,0.),(.2,1.),(1,0.)]); return {'spine':((-20*k,0,10*k),(0,.04*k,0)),'head':((-14*k,0,-10*k),Z),'upper_arm.L':((20*k,-26*k,0),Z),'upper_arm.R':((20*k,26*k,0),Z)}
def wind_down(drop=.0,sit=True):
    """the runaway worker stops: bows its head and sits down. Nobody dies in this game."""
    def f(t):
        k=ease(t*1.25); j=.03*S(t,9)*(1-k); d=drop*k
        r={'hips':((8*k,0,0),(0,.10*k*bool(sit),-d)),'spine':((26*k+60*j,0,0),Z),'head':((28*k,0,40*j),Z),'gear.L':((420*ease(t**.6),0,0),Z),'gear.R':((-420*ease(t**.6),0,0),Z)}
        for s,o in(('L',-1),('R',1)):
            r['upper_arm.'+s]=((-22*k,o*5,0),Z); r['fore_arm.'+s]=((-12-14*k,0,0),Z)
            if sit: r['thigh.'+s]=((-86*k,0,o*-9*k),Z); r['shin.'+s]=((78*k,0,0),Z); r['foot.'+s]=((0,0,0),Z)
        return r
    return f
def talk(t):
    r=idle()(t); r['upper_arm.R']=((-38+8*S(t,2),14,0),Z); r['fore_arm.R']=((-62+14*S(t,3),0,0),Z); r['head']=((4*S(t,2),0,7*S(t,1)),Z); r['spine']=((3,0,-5+3*S(t)),Z); return r

"""Machines sized for the block game: one 1x1x1 cell, origin at its centre, front / shaft axis = +X.
Node names follow the game's loader: spin_* turns about X, partN_* moves like piece N of the built-in placeholder.
Here `X` is forward, so a wall facing the player side (front) sits at x=+.5. z is up (glTF y), glTF z = -y."""
import sys; from lib import *; from machines import shaft,bevel,sunstone_cluster
def P(n,at=(0,0,0),par=None): return Part(n,par,at)
def rod(p,L=1.0,r=.085): shaft(p,L,r)
def ports(p,axes='xy',z=0):
    for s in(-1,1):
        if 'x' in axes: p.ring(.165,.09,.07,(s*.465,0,z),'brass','x',24); p.cyl(.09,.04,(s*.46,0,z),'dark','x',16)
        if 'y' in axes: p.ring(.165,.09,.07,(0,s*.465,z),'brass','y',24); p.cyl(.09,.04,(0,s*.46,z),'dark','y',16)
def frame(p,m='oak',cm='brass',t=.10,c=True):
    e=.5-t/2
    for a in(-e,e):
        for b in(-e,e): p.box((t,t,1-t),(a,b,0),m,bev=.014); p.box((1-t,t,t),(0,a,b),m,bev=.014); p.box((t,1-t,t),(a,0,b),m,bev=.014)
        if c:
            for b in(-e,e):
                for d in(-e,e): p.box((t*1.2,)*3,(a*.985,b*.985,d*.985),cm,bev=.018)
def panel(p,face,m='pine',n=4,ins=.05,s=.82,h=None):
    """plank wall on one face: 'x','-x','y','-y'"""
    h=h or s; sg=-1 if face[0]=='-' else 1; ax=face[-1]; o=sg*(.5-ins)
    for i in range(n):
        w=s/n; q=-s/2+w*(i+.5); z=(w-.006,.035,h) if ax=='y' else (.035,w-.006,h); p.box(z,((q,o,0) if ax=='y' else (o,q,0)),m,bev=.008,tint=random.uniform(.74,1))
def mouth(p,face,w=.42,h=.36,z=0,m='brass'):
    sg=-1 if face[0]=='-' else 1; ax=face[-1]; o=sg*.478
    def b(sz,q,zz,mm,d=.05): p.box((d,sz[0],sz[1]) if ax=='x' else (sz[0],d,sz[1]),(o,q,z+zz) if ax=='x' else (q,o,z+zz),mm,bev=.008)
    b((w,h),0,0,'dark',.03)
    for s in(-1,1): b((w+.08,.045),0,s*(h/2+.01),m); b((.045,h+.06),s*(w/2+.01),0,m)
def arrow(p,z,m='brass',x=.12): p.prism([(.20,0),(.02,.13),(.02,.05),(-.18,.05),(-.18,-.05),(.02,-.05),(.02,-.13)],.022,(x,0,z),m,bev=.004)
def shaft_(): s=P('spin_shaft'); rod(s); s.ring(.105,.06,.04,m='iron',axis='x')
def cog(): g=P('part0_cog'); g.push(rot=(22.5,0,0)); g.gear(.5,8,.22,axis='x',m='pine',hubm='brass',spokes=4,hub=.17); g.ring(.335,.29,.24,m='iron',axis='x',seg=32); g.stack.pop(); rod(g)
def big_cog(): g=P('part0_cog'); g.push(rot=(11.25,0,0)); g.gear(.955,16,.24,axis='x',m='pine',hubm='brass',spokes=6,hub=.2); g.ring(.80,.74,.26,m='iron',axis='x',seg=48); g.stack.pop(); rod(g)
def gearbox():
    b=P('case'); frame(b); ports(b); [ (b.ring(.165,.09,.07,(0,0,s*.465),'brass',seg=24),b.cyl(.09,.04,(0,0,s*.46),'dark')) for s in(-1,1)]
    for f in('x','-x','y','-y'): panel(b,f,'pine',5,.07)
    b.box((.82,.82,.03),(0,0,.42),'iron',bev=.006); b.box((.82,.82,.03),(0,0,-.42),'iron',bev=.006); [b.sphere(.016,(x,y,.437),'brass',8) for x in(-.33,.33) for y in(-.33,.33)]
def crank():
    b=P('base'); b.box((.72,.72,.14),(0,0,-.43),'stone',bev=.03); [b.box((.13,.30,.52),(x,0,-.14),'oak',bev=.025,taper=(1,.7)) for x in(-.22,.22)]; [b.ring(.15,.09,.14,(x,0,0),'brass','x',24) for x in(-.22,.22)]; b.box((.40,.10,.09),(0,0,-.30),'oak'); [b.bolt((x*1.32,0,-.27),.022,'steel','x') for x in(.22,)]
    c=P('spin_crank'); rod(c); c.cyl(.12,.07,(.36,0,0),'brass','x'); c.box((.055,.085,.44),(.36,0,.20),'iron',bev=.015); c.cyl(.025,.22,(.46,0,.40),'steel','x'); c.lathe([(0,-.10),(.03,-.1),(.045,-.04),(.048,.04),(.03,.1),(0,.1)],(.50,0,.40),'pine','x',18); c.gear(.15,10,.06,axis='x',spokes=0)
def waterwheel():
    w=P('spin_wheel'); rod(w,1.0,.10); R=1.24; w.cyl(.2,.78,m='oak',axis='x',seg=12,bev=.02); [w.ring(.225,.15,.05,(x,0,0),'iron','x',28) for x in(-.33,0,.33)]
    for x in(-.34,.34):
        w.lathe([(R*.90,-.035),(R*.985,-.035),(R*.985,.035),(R*.90,.035),(R*.90,-.035)],(x,0,0),'pine','x',36); w.ring(R*.56,R*.49,.05,(x,0,0),'oak','x',30); w.ring(R,R*.965,.025,(x,0,0),'iron','x',36)
        for i in range(6): w.push((x,0,0),(60*i+15,0,0)); w.box((.06,.09,R*.80),(0,0,R*.52),'oak',bev=.012); w.bolt((.03*(1 if x>0 else -1),0,R*.53),.02,'steel','x'); w.stack.pop()
    for i in range(12): w.push(rot=(30*i,0,0)); w.box((.74,.035,.36),(0,-.03,R*.94),'driftwood',(18,0,0),bev=.01); w.box((.74,.20,.035),(0,.06,R*.79),'driftwood',bev=.008); [w.box((.045,.05,.14),(x,.05,R*.84),'iron',bev=.006) for x in(-.2,.2)]; w.stack.pop()
def windmill():
    r=P('spin_rotor'); rod(r); r.lathe([(0,-.18),(.20,-.18),(.27,-.08),(.27,.10),(.20,.20),(.09,.32),(0,.35)],(.32,0,0),'brass','x',32); r.rivets(.272,12,.018,(.33,0,0),'steel','x')
    for i in range(6):
        r.push((.30,0,0),(60*i,0,0)); r.box((.09,.11,3.2),(0,0,1.72),'pine',bev=.015,taper=(.55,.55)); 
        r.cloth(lambda u,v:(.05+.16*math.sin(pi*v)*(.5+.5*u)-.10*v,.04+(.42+.40*u)*v*(1-.06*math.sin(pi*u)),.72+2.52*u),14,7,'canvas' if i%2 else 'redsail',.012,uvscale=(1.6,.45)); [r.box((.045,.50+.34*k,.05),(.03,.25+.17*k,.74+2.46*k),'oak',bev=.008) for k in(0,.5,1)]; r.tube([(.0,.80,3.18),(.10,.62,1.9),(.02,.42,.75)],.010,'canvas',6); [r.torus(.075,.014,(0,0,.45+.05*j),'canvas',seg=14,ms=6) for j in range(3)]; r.stack.pop()
def steam_engine():
    b=P('body'); b.box((1,1,.18),(0,0,-.41),'stone',bev=.03); b.cyl(.35,.84,(-.02,0,.03),'copper','x',40); [b.ring(.38,.33,.07,(x,0,.03),'brass','x',40) for x in(-.40,-.12,.16)]; [b.rivets(.38,16,.013,(x,0,.03),'steel','x') for x in(-.40,.16)]; [b.box((.12,.62,.16),(x,0,-.28),'iron',bev=.02) for x in(-.3,.12)]
    b.cyl(.10,.44,(-.24,0,.56),'iron'); b.ring(.14,.08,.07,(-.24,0,.78),'brass'); b.push((-.02,-.36,-.04)); b.box((.32,.10,.24),m='iron',bev=.03); b.box((.24,.03,.15),(0,-.05,-.01),'amber',bev=.01); [b.box((.02,.03,.17),(-.08+.08*i,-.062,-.01),'dark',bev=.003) for i in range(3)]; b.stack.pop()
    b.cyl(.075,.05,(.02,-.12,.40),'white'); b.ring(.09,.07,.07,(.02,-.12,.40),'brass'); b.tube([(.10,.2,.32),(.2,.34,.34),(.3,.40,.15),(.3,.36,-.1)],.035,'copper',12)
    w=P('spin_wheel'); rod(w); w.ring(.36,.28,.09,(.42,0,0),'iron','x',44,bev=.014); w.ring(.12,.06,.12,(.42,0,0),'brass','x'); [w.box((.05,.05,.60),(.42,0,0),'iron',(45*i,0,0),bev=.01) for i in range(4)]
def belt():
    b=P('frame')
    for d in(-1,1): b.box((1.0,.085,.24),(0,d*.43,-.18),'oak',bev=.014); b.box((1.0,.10,.035),(0,d*.43,-.045),'brass',bev=.008); [b.box((.10,.10,.24),(x,d*.42,-.38),'oak',bev=.014) for x in(-.4,.4)]; [b.box((.055,.018,.25),(x,d*.478,-.18),'iron',bev=.005) for x in(-.2,.2)]; b.ring(.08,.045,.04,(0,d*.485,-.2),'brass','y',20)
    b.box((1.0,.74,.05),(0,0,-.255),'dark',bev=0); [b.cyl(.065,.78,(x,0,-.225),'iron','y',14) for x in(-.375,-.125,.125,.375)]
    for i in range(4): s=P(f'part{i+1}_slat'); s.box((.235,.74,.035),(0,0,-.155),'leather',bev=.008,seg=1); s.box((.05,.72,.022),(.03,0,-.13),'pine',bev=.006,seg=1); [s.sphere(.013,(.03,y,-.12),'brass',8) for y in(-.3,.3)]
def chest():
    b=P('body'); [ [b.box((.225,.04,.62),(-.33+.22*i,s*.42,-.16),'pine',bev=.01,tint=random.uniform(.76,1)) for i in range(4)] for s in(-1,1)]; [[b.box((.04,.205,.62),(s*.42,-.31+.207*i,-.16),'pine',bev=.01,tint=random.uniform(.76,1)) for i in range(4)] for s in(-1,1)]; b.box((.86,.86,.05),(0,0,-.46),'oak'); 
    b.push((0,0,.15)); b.prism([(.45*math.cos(rad(a)),.30*math.sin(rad(a))) for a in range(0,181,15)],.90,(0,0,0),'pine',rot=(90,0,0)); [b.prism([(.47*math.cos(rad(a)),.32*math.sin(rad(a))) for a in range(0,181,12)],.07,(0,y,0),'iron',rot=(90,0,0),bev=.006) for y in(-.30,.30)]; b.stack.pop()
    [b.box((.96,.07,.05),(0,s*.415,.14),'oak',bev=.012) for s in(-1,1)]; [b.box((.07,.90,.05),(s*.44,0,.14),'oak',bev=.012) for s in(-1,1)]; [b.box((.10,.10,.12),(x,y,z),'brass',bev=.02) for x in(-.41,.41) for y in(-.41,.41) for z in(-.43,.10)]; [b.box((.02,.07,.6),(s*.445,y,-.16),'iron',bev=.005) for s in(-1,1) for y in(-.3,.3)]; b.box((.05,.18,.20),(.455,0,.10),'brass',bev=.018); b.cyl(.022,.03,(.482,0,.10),'dark','x',14); b.box((.03,.014,.06),(.478,0,.075),'dark',bev=0); [b.torus(.07,.013,(0,s*.46,-.08),'iron','y',20,8) for s in(-1,1)]
def funnel():
    b=P('body'); f=lambda s0,s1,x0,x1,z0,z1,m:[b.cloth(lambda u,v,i=i:(x0+(x1-x0)*v,)+tuple((lambda c0,c1,h:(c0[0]*h+c1[0]*(1-h),c0[1]*h+c1[1]*(1-h)+z0+(z1-z0)*v))(*[[(q[0]*(s0+(s1-s0)*v),q[1]*(s0+(s1-s0)*v)) for q in((-1,-1),(1,-1),(1,1),(-1,1))][(i+j)%4] for j in(0,1)],1-u)),5,6,m,.035,uvscale=(.9,.6)) for i in range(4)]
    f(.40,.17,-.44,.10,.02,-.08,'copper'); f(.165,.165,.08,.42,-.08,-.10,'copper')
    for x,s,z in((-.465,.86,.02),(.06,.42,-.075),(.45,.42,-.10)):
        for d in(-1,1): b.box((.06,s,.06),(x,0,z+d*(s/2-.03)),'brass',bev=.012); b.box((.06,.06,s),(x,d*(s/2-.03),z),'brass',bev=.012)
    b.box((.02,.76,.76),(-.44,0,.02),'dark',bev=0); b.box((.02,.32,.32),(.40,0,-.10),'dark',bev=0); [b.box((.10,.10,.24),(x,y,-.38),'oak',bev=.015) for x in(-.30,.30) for y in(-.2,.2)]; b.box((.74,.52,.05),(0,0,-.475),'oak'); [b.box((.62,.05,.05),(0,y,-.32),'oak') for y in(-.2,.2)]; arrow(b,.12,x=.24); b.box((.40,.10,.14),(.24,0,.075),'iron',bev=.01)
def splitter():
    b=P('body'); frame(b,'oak','copper'); [mouth(b,f,z=-.04) for f in('x','y','-y','-x')]; [b.box((.80,.80,.03),(0,0,z),'pine',bev=.005) for z in(.32,-.42)]; [panel(b,f,'pine',4,.09,.80) for f in('x','-x','y','-y')]; b.ring(.36,.30,.04,(0,0,.345),'iron',seg=36)
    r=P('part1_rotor'); r.cyl(.30,.05,(0,0,.36),'brass',seg=32); r.lathe([(.10,0),(.09,.06),(.04,.09),(0,.09)],(0,0,.385),'copper',seg=24); r.prism([(.32,0),(.14,.12),(.14,.045),(-.2,.045),(-.2,-.045),(.14,-.045),(.14,-.12)],.04,(0,0,.405),'brass',bev=.006); r.rivets(.25,8,.014,(0,0,.385),'steel')
def sorter():
    b=P('body'); frame(b,'oak','brass'); mouth(b,'x',m='copper',z=-.04); [mouth(b,f,z=-.04) for f in('y','-y')]; mouth(b,'-x',z=-.04); [panel(b,f,'navy',4,.09,.80) for f in('x','-x','y','-y')]; b.box((.82,.82,.03),(0,0,.40),'navy',bev=.005); b.box((.82,.82,.03),(0,0,-.42),'oak'); b.ring(.27,.21,.06,(-.10,0,.43),'brass',seg=36); [b.cyl(.009,.44,(-.10,-.15+.05*i,.43),'steel','x',8) for i in range(7)]; [b.cyl(.009,.44,(-.25+.05*i,0,.42),'steel','y',8) for i in range(7)]; arrow(b,.43,'copper',x=.30); b.sphere(.045,(.485,0,.27),'cyanglow',18); b.ring(.06,.04,.03,(.48,0,.27),'brass','x',20)
def lift():
    b=P('frame'); [b.box((.72,.09,1.0),(0,s*.43,0),'pine',bev=.012) for s in(-1,1)]; [b.box((.07,.11,1.0),(x,s*.43,0),'oak',bev=.012) for x in(-.35,.35) for s in(-1,1)]; [b.box((.05,.187,1.0),(-.37,-.28+.187*i,0),'oak',bev=.008,tint=random.uniform(.76,1)) for i in range(4)]; [b.box((.80,.115,.07),(0,s*.432,z),'iron',bev=.01) for s in(-1,1) for z in(-.40,.40)]; [b.ring(.15,.085,.07,(0,s*.475,0),'brass','y',24) for s in(-1,1)]; [b.cyl(.085,.05,(0,s*.47,0),'dark','y') for s in(-1,1)]
    [b.tube([(-.30,s*.34,-.5),(-.30,s*.34,.5)],.014,'steel',6,1) for s in(-1,1)]; [b.torus(.030,.009,(-.30,s*.34,-.48+.06*i),'iron','y' if i%2 else 'x',10,6) for s in(-1,1) for i in range(17)]
    for i in(1,2): p=P(f'part{i}_tray'); p.box((.60,.74,.04),(.02,0,0),'pine',bev=.01); p.box((.04,.74,.10),(.30,0,.03),'copper',bev=.01); [p.box((.60,.03,.07),(.02,s*.36,.02),'copper',bev=.006) for s in(-1,1)]
def trade_box():
    b=P('body'); frame(b,'oak','brass'); [panel(b,f,'redsail',4,.075,.82) for f in('x','-x','y','-y')]; b.box((.82,.82,.04),(0,0,.40),'pine'); b.box((.5,.5,.02),(0,0,.425),'dark',bev=0); [b.box((.56,.05,.05),(0,s*.27,.43),'brass',bev=.01) for s in(-1,1)]; [b.box((.05,.5,.05),(s*.27,0,.43),'brass',bev=.01) for s in(-1,1)]; b.box((.82,.82,.04),(0,0,-.42),'oak')
    for s in(-1,1): b.cyl(.21,.05,(s*.462,0,0),'brass','x',40); b.torus(.18,.012,(s*.487,0,0),'copper','x',36,8); b.box((.02,.07,.07),(s*.485,0,0),'dark',(45,0,0),bev=.004)
    for y in(-.40,.40): b.tube([(-.35,y,.52),(0,y,.60),(.35,y,.52)],.02,'iron',8); 
def furnace():
    b=P('body'); q=random.Random(3); b.box((.86,.86,.98),m='dark',bev=.02)
    for r in range(6):
        for f in range(4):
            n=3; off=(r%2)*.16
            for i in range(-1,n+1):
                c=-.32+.32*i+off-.08; w=.305; lo,hi=max(-.49,c-w/2),min(.49,c+w/2)
                if hi-lo<.06: continue
                m=(lo+hi)/2; z=-.415+.166*r
                if f==0 and abs(m)<.34 and -.36<z<.12: continue
                b.push(rot=(0,0,90*f)); b.box((.085,hi-lo-.008,.155),(.455+q.uniform(-.008,.008),m,z),'stone',bev=.022,seg=2,tint=q.uniform(.62,1)); b.stack.pop()
    [b.box((1.02,1.02,.07),(0,0,z),'iron',bev=.015) for z in(.485,-.485)]; b.box((.10,.66,.12),(.47,0,.17),'stone',bev=.03,tint=1); [b.box((.10,.12,.50),(.47,s*.29,-.14),'stone',bev=.03,tint=.9) for s in(-1,1)]; b.box((.14,.50,.05),(.47,0,-.39),'iron'); [b.cyl(.012,.44,(.49,-.16+.08*i,-.15),'iron',seg=8) for i in range(5)]
    b.box((.34,.34,.32),(-.2,0,.64),'stone',bev=.03); b.box((.42,.42,.08),(-.2,0,.80),'iron',bev=.02); b.ring(.12,.07,.05,(-.49,0,0),'brass','x'); mouth(b,'-x',.36,.34,0,'iron')
    f=P('part1_fire'); [f.lathe([(0,0),(.055,.02),(.06,.09),(.03,.18),(0,.26+.05*(i%2))],(.42,-.15+.075*i,-.36),'amber',seg=10) for i in range(5)]; f.box((.03,.44,.36),(.432,0,-.18),'amberglow' if False else 'red',bev=.01); 
def millstone():
    b=P('base'); frame_h=.30; [b.box((.10,.10,.44),(x,y,-.28),'oak',bev=.014) for x in(-.44,.44) for y in(-.44,.44)]; [b.box((.98,.08,.10),(0,s*.45,z),'oak') for s in(-1,1) for z in(-.12,-.42)]; [b.box((.08,.98,.10),(s*.45,0,z),'oak') for s in(-1,1) for z in(-.12,-.42)]; [panel(b,f,'pine',5,.08,.82,.26) for f in()]
    b.push((0,0,-.27)); [b.box((.80,.03,.22),(0,s*.42,0),'pine') for s in(-1,1)]; [b.box((.03,.80,.22),(s*.42,0,0),'pine') for s in(-1,1)]; b.stack.pop(); ports(b,'xy',-.0) if False else [ (b.ring(.13,.075,.05,(s*.485,0,-.27),'brass','x',22),b.ring(.13,.075,.05,(0,s*.485,-.27),'brass','y',22)) for s in(-1,1)]
    b.lathe([(.40,0),(.455,0),(.47,.10),(.455,.20),(.43,.20),(.43,.03),(.40,.03),(.40,0)],(0,0,-.10),'pine',seg=28); b.ring(.478,.45,.03,(0,0,.02),'iron',seg=36); b.cyl(.42,.12,(0,0,-.03),'millstone',seg=36)
    s=P('part1_stone'); s.push((0,0,.15)); s.lathe([(.07,-.10),(.37,-.10),(.40,-.07),(.40,.08),(.37,.11),(.12,.09),(.07,.05),(.07,-.10)],m='millstone',seg=40); s.ring(.415,.385,.04,(0,0,.0),'iron',seg=40); [s.box((.22,.024,.02),(.25*math.cos(rad(36*i)),.25*math.sin(rad(36*i)),.10),'stone',(0,3,36*i+22),bev=.004,tint=.6) for i in range(10)]; s.box((.42,.06,.04),(0,0,.12),'iron'); s.cyl(.045,.26,(0,0,.14),'iron'); s.cyl(.032,.20,(.30,0,.20),'pine'); s.cyl(.055,.05,(0,0,.28),'brass'); s.stack.pop()
def press():
    b=P('body'); b.box((1,1,.22),(0,0,-.39),'stone',bev=.035); b.box((.62,.62,.10),(0,0,-.24),'iron',bev=.02); [b.box((.22,.12,.82),(0,s*.42,.10),'copper',bev=.02) for s in(-1,1)]; [b.box((.26,.15,.07),(0,s*.42,z),'iron',bev=.012) for s in(-1,1) for z in(-.24,.16)]; b.box((.42,1.0,.17),(0,0,.42),'copper',bev=.03); [b.bolt((x,s*.42,.50),.026,'steel') for x in(-.11,.11) for s in(-1,1)]; b.ring(.13,.085,.12,(0,0,.44),'brass'); b.gear(.17,12,.05,(.24,0,.42),axis='x',spokes=0); [ (b.ring(.14,.08,.05,(s*.485,0,-.38),'brass','x',22),b.cyl(.08,.03,(s*.485,0,-.38),'dark','x')) for s in(-1,1)]
    h=P('part1_head'); h.cyl(.075,.44,(0,0,.30),'steel',seg=20); h.box((.50,.50,.13),(0,0,.10),'iron',bev=.025); h.box((.42,.42,.05),(0,0,.02),'steel',bev=.01); h.ring(.13,.07,.06,(0,0,.18),'brass')
def drill():
    b=P('body'); frame(b,'oak','brass'); [panel(b,f,'copper',2,.08,.82) for f in('y','-y')]; b.box((.03,.82,.82),(.40,0,0),'iron'); b.box((.03,.82,.82),(-.42,0,0),'iron'); [b.box((.82,.82,.03),(0,0,z),'copper',bev=.005) for z in(-.42,.42)]; mouth(b,'-x',.38,.34); [ (b.ring(.165,.09,.07,(0,s*.465,0),'brass','y',24),b.cyl(.09,.05,(0,s*.46,0),'dark','y')) for s in(-1,1)]; b.ring(.36,.28,.08,(.45,0,0),'brass','x',36); b.rivets(.32,12,.016,(.49,0,0),'steel','x')
    d=P('part1_bit'); d.cyl(.27,.12,(.46,0,0),'iron','x',32); d.lathe([(0,0),(.25,0),(.24,.05),(.17,.22),(.08,.36),(0,.43)],(.50,0,0),'steel','x',28)
    for k in range(3): d.tube([((.51+.40*t),(.25-.235*t)*math.cos(rad(120*k+300*t)),(.25-.235*t)*math.sin(rad(120*k+300*t))) for t in[i/14 for i in range(15)]],.034,'iron',8,1,r2=.010)
def assembler():
    b=P('body'); frame(b,'oak','brass'); [ (b.ring(.14,.08,.05,(s*.485,0,-.28),'brass','x',22),b.ring(.14,.08,.05,(0,s*.485,-.28),'brass','y',22)) for s in(-1,1)]; [b.box((.82,.03,.30),(0,s*.42,-.28),'pine') for s in(-1,1)]; [b.box((.03,.82,.30),(s*.42,0,-.28),'pine') for s in(-1,1)]; b.box((.86,.86,.05),(0,0,-.12),'iron',bev=.01); b.box((.40,.40,.04),(0,0,-.085),'oak',bev=.01); b.torus(.13,.01,(0,0,-.062),'brass',seg=28,ms=6); [b.box((.05,.05,.03),(x,y,-.08),'brass',bev=.006) for x in(-.34,.34) for y in(-.34,.34)]
    a=P('part1_arm'); a.box((.80,.09,.07),(0,0,.36),'steel',bev=.015); a.cyl(.055,.30,(0,0,.20),'brass'); a.box((.18,.12,.06),(0,0,.07),'iron',bev=.012); [a.box((.035,.08,.14),(x,0,.0),'iron',bev=.01) for x in(-.07,.07)]; [a.cyl(.03,.16,(x,0,.27),'copper') for x in(-.32,.32)]; g=P('part2_gear'); g.gear(.18,10,.07,axis='x',spokes=0)
def turret():
    b=P('base'); b.box((.92,.92,.14),(0,0,-.43),'stone',bev=.03); b.lathe([(0,0),(.38,0),(.40,.04),(.34,.14),(.24,.20),(.24,.26),(0,.26)],(0,0,-.36),'iron',seg=32); b.ring(.41,.36,.05,(0,0,-.32),'brass',seg=36); [ (b.ring(.12,.07,.05,(s*.44,0,-.42),'brass','x',20),b.ring(.12,.07,.05,(0,s*.44,-.42),'brass','y',20)) for s in(-1,1)]
    t=P('part1_gun'); t.gear(.24,16,.04,(0,0,-.07),spokes=0); t.box((.42,.36,.30),(-.02,0,.12),'oak',bev=.04); [t.box((.46,.05,.34),(-.02,s*.19,.12),'brass',bev=.02) for s in(-1,1)]; [(t.cyl(.055,.52,(.40,s*.09,.15),'iron','x',20),t.ring(.075,.04,.05,(.64,s*.09,.15),'brass','x',22),t.ring(.068,.05,.04,(.36,s*.09,.15),'copper','x',22)) for s in(-1,1)]; t.box((.26,.20,.12),(-.04,0,.32),'redsail',bev=.03); t.cyl(.03,.12,(-.28,0,.15),'steel','x'); t.push((-.36,0,.15)); [t.torus(.06,.018,(0,s*.07,0),'brass','x',20,8) for s in(-1,1)]; t.box((.03,.06,.05),m='brass'); t.stack.pop()
A=dict(shaft=shaft_,cog=cog,big_cog=big_cog,gearbox=gearbox,crank=crank,waterwheel=waterwheel,windmill=windmill,steam_engine=steam_engine,belt=belt,chest=chest,funnel=funnel,splitter=splitter,sorter=sorter,lift=lift,trade_box=trade_box,furnace=furnace,millstone=millstone,press=press,drill=drill,assembler=assembler,turret=turret)
if __name__=='__main__':
    for n in sys.argv[1:]: new(n); A[n](); machine('game',n,ao=.3,ground=False)

"""Machines sized for the block game: one 1x1x1 cell, origin at its centre, front / shaft axis = +X.
Node names follow the game's loader: spin_* turns about X, partN_* moves like piece N of the built-in placeholder.
Here `X` is forward, so a wall facing the player side (front) sits at x=+.5. z is up (glTF y), glTF z = -y."""
import sys; from lib import *; from machines import shaft,bevel,sunstone_cluster
def P(n,at=(0,0,0),par=None): return Part(n,par,at)
def rod(p,L=1.0,r=.085): shaft(p,L,r)
def port(p,at,axis):
    """bearing plate for a shaft: flange, six bolts, polished race, dark bore"""
    s=1 if sum(at)>0 or at==(0,0,0) else -1; i='xyz'.index(axis); d=lambda k: tuple(c+(s*k if j==i else 0) for j,c in enumerate(at))
    p.ring(.172,.10,.045,at,'brass',axis,32); p.ring(.128,.088,.07,at,'brass',axis,32); p.ring(.102,.074,.055,at,'steel',axis,28); p.cyl(.085,.03,d(-.012),'dark',axis,20)
    p.push(d(.018)); [p.sphere(.0145,tuple(0 if j==i else .150*(math.cos if j==(i+1)%3 else math.sin)(rad(60*k+30)) for j in range(3)),'steel',8) for k in range(6)]; p.stack.pop()
def ports(p,axes='xy',z=0):
    for s in(-1,1):
        if 'x' in axes: port(p,(s*.465,0,z),'x')
        if 'y' in axes: port(p,(0,s*.465,z),'y')
def frame(p,m='oak',cm='brass',t=.10,c=True):
    """timber frame: posts run through, rails sit a hair behind them, each corner held by a folded strap with bolts"""
    e=.5-t/2
    for a in(-e,e):
        for b in(-e,e): p.box((t,t,1-t if c else 1),(a,b,0),m,bev=.016,seg=3); p.box((1-t,t*.95,t*.95),(0,a*.996,b*.996),m,bev=.014,tint=.93); p.box((t*.95,1-t,t*.95),(a*.996,0,b*.996),m,bev=.014,tint=.96)
        for b in(-e,e):
            for d in(-1,1):
                z=d*e
                if c: p.box((t*1.16,)*3,(a*.99,b*.99,z*.99),cm,bev=.022,seg=3)
                g=.5; u=lambda v:math.copysign(1,v)
                for k,L in((0,.17),(1,.17)): # straps along the rails and down the post, on both outside faces
                    n=(u(a)*g,b,0) if k==0 else (a,u(b)*g,0); f=.012; w=t*.62
                    p.box((f,w,L) if k==0 else (w,f,L),(n[0],n[1],z-d*(L/2-.01)),cm,bev=.004); 
                    q=(n[0],b-u(b)*(L/2),z) if k==0 else (a-u(a)*(L/2),n[1],z); p.box((f*.6,L,w) if k==0 else (L,f*.6,w),q,cm,bev=.003)
                    r=[(n[0],n[1],z-d*.125),(n[0],b-u(b)*.125,z) if k==0 else (a-u(a)*.125,n[1],z)]
                    for o in r: p.sphere(.0135,(o[0]+(u(a)*.006 if k==0 else 0),o[1]+(u(b)*.006 if k else 0),o[2]),'steel' if cm!='steel' else 'iron',8)
def panel(p,face,m='pine',n=4,ins=.05,s=.82,h=None):
    """plank wall on one face: 'x','-x','y','-y'"""
    h=h or s; sg=-1 if face[0]=='-' else 1; ax=face[-1]; o=sg*(.5-ins)
    for i in range(n):
        w=s/n; q=-s/2+w*(i+.5); z=(w-.006,.035,h) if ax=='y' else (.035,w-.006,h); p.box(z,((q,o,0) if ax=='y' else (o,q,0)),m,bev=.011,tint=random.uniform(.80,1))
        if m in('pine','oak','driftwood') and h>.4: [p.sphere(.0105,(q,o+sg*.0175,k*(h/2-.09)) if ax=='y' else (o+sg*.0175,q,k*(h/2-.09)),'iron',8) for k in(-1,1)]
def mouth(p,face,w=.42,h=.36,z=0,m='brass'):
    sg=-1 if face[0]=='-' else 1; ax=face[-1]; o=sg*.478
    def b(sz,q,zz,mm,d=.05): p.box((d,sz[0],sz[1]) if ax=='x' else (sz[0],d,sz[1]),(o,q,z+zz) if ax=='x' else (q,o,z+zz),mm,bev=.008)
    b((w,h),0,0,'dark',.03)
    for s in(-1,1): b((w+.08,.045),0,s*(h/2+.01),m); b((.045,h+.06),s*(w/2+.01),0,m)
def arrow(p,z,m='brass',x=.12): p.prism([(.20,0),(.02,.13),(.02,.05),(-.18,.05),(-.18,-.05),(.02,-.05),(.02,-.13)],.022,(x,0,z),m,bev=.004)
def shaft_(): s=P('spin_shaft'); rod(s); s.ring(.105,.06,.04,m='iron',axis='x')
def cog(): g=P('part0_cog'); g.push(rot=(22.5,0,0)); g.gear(.5,8,.22,axis='x',m='pine',hubm='brass',spokes=4,hub=.17); g.ring(.335,.29,.24,m='iron',axis='x',seg=32); [g.sphere(.017,(x,.3125*math.cos(rad(45*i)),.3125*math.sin(rad(45*i))),'brass',8) for i in range(8) for x in(-.12,.12)]; [g.box((.236,.085,.03),(0,0,0),'brass',bev=.008) for i in range(0)]; g.stack.pop(); rod(g)
def big_cog(): g=P('part0_cog'); g.push(rot=(11.25,0,0)); g.gear(.955,16,.24,axis='x',m='pine',hubm='brass',spokes=6,hub=.2); g.ring(.80,.74,.26,m='iron',axis='x',seg=48); g.stack.pop(); rod(g)
def gearbox():
    b=P('case'); frame(b); ports(b); [port(b,(0,0,s*.465),'z') for s in(-1,1)]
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
    for d in(-1,1): b.box((1.0,.085,.24),(0,d*.43,-.18),'oak',bev=.014); b.box((1.0,.10,.035),(0,d*.43,-.045),'brass',bev=.008); [b.box((.10,.10,.24),(x,d*.42,-.38),'oak',bev=.014) for x in(-.4,.4)]; [b.box((.055,.018,.25),(x,d*.478,-.18),'iron',bev=.005) for x in(-.2,.2)]; [(b.ring(.062,.03,.03,(x,d*.478,-.225),'brass','y',20),b.cyl(.032,.036,(x,d*.478,-.225),'steel','y',14)) for x in(-.375,.375)]; [b.sphere(.012,(x,d*.488,z),'steel',8) for x in(-.2,.2) for z in(-.27,-.09)]
    b.box((1.0,.74,.05),(0,0,-.255),'dark',bev=0); [b.cyl(.065,.78,(x,0,-.225),'iron','y',14) for x in(-.375,-.125,.125,.375)]
    for i in range(4): s=P(f'part{i+1}_slat'); s.box((.235,.74,.035),(0,0,-.155),'leather',bev=.008,seg=1); s.box((.05,.72,.022),(.03,0,-.13),'pine',bev=.006,seg=1); [s.sphere(.013,(.03,y,-.12),'brass',8) for y in(-.3,.3)]
def chest():
    b=P('body'); [ [b.box((.225,.04,.62),(-.33+.22*i,s*.42,-.16),'pine',bev=.01,tint=random.uniform(.76,1)) for i in range(4)] for s in(-1,1)]; [[b.box((.04,.205,.62),(s*.42,-.31+.207*i,-.16),'pine',bev=.01,tint=random.uniform(.76,1)) for i in range(4)] for s in(-1,1)]; b.box((.86,.86,.05),(0,0,-.46),'oak'); 
    b.push((0,0,.15)); N=9
    for i in range(N): # nine staves round the lid
        a0,a1=rad(180*i/N+.8),rad(180*(i+1)/N-.8); pt=lambda a,k: (.45*k*math.cos(a),.30*k*math.sin(a)+(0 if k==1 else .0)); b.prism([pt(a0,1),pt((a0+a1)/2,1.012),pt(a1,1),pt(a1,.86),pt(a0,.86)],.90,(0,0,0),'pine',rot=(90,0,0),bev=.006,tint=random.uniform(.80,1))
    b.prism([(.41*math.cos(rad(a)),.27*math.sin(rad(a))) for a in range(0,181,15)],.88,(0,0,0),'oak',rot=(90,0,0))
    for y in(-.30,.30): [b.sphere(.014,(.472*math.cos(rad(a)),y,.322*math.sin(rad(a))),'steel',8) for a in range(18,170,24)]
    [b.prism([(.47*math.cos(rad(a)),.32*math.sin(rad(a))) for a in range(0,181,12)],.07,(0,y,0),'iron',rot=(90,0,0),bev=.006) for y in(-.30,.30)]; b.stack.pop()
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
    b=P('base'); frame_h=.30; [b.box((.108,.108,.45),(x,y,-.28),'oak',bev=.014) for x in(-.44,.44) for y in(-.44,.44)]; [b.box((.98,.08,.10),(0,s*.45,z),'oak') for s in(-1,1) for z in(-.12,-.42)]; [b.box((.08,.98,.10),(s*.45,0,z),'oak') for s in(-1,1) for z in(-.12,-.42)]; [panel(b,f,'pine',5,.08,.82,.26) for f in()]
    b.push((0,0,-.27)); [b.box((.80,.03,.22),(0,s*.42,0),'pine') for s in(-1,1)]; [b.box((.03,.80,.22),(s*.42,0,0),'pine') for s in(-1,1)]; b.stack.pop(); ports(b,'xy',-.0) if False else [ (port(b,(s*.485,0,-.27),'x'),port(b,(0,s*.485,-.27),'y')) for s in(-1,1)]
    b.lathe([(.40,0),(.455,0),(.47,.10),(.455,.20),(.43,.20),(.43,.03),(.40,.03),(.40,0)],(0,0,-.10),'pine',seg=28); b.ring(.478,.45,.03,(0,0,.02),'iron',seg=36); b.cyl(.42,.12,(0,0,-.03),'millstone',seg=36)
    s=P('part1_stone'); s.push((0,0,.15)); s.lathe([(.07,-.10),(.37,-.10),(.40,-.07),(.40,.08),(.37,.11),(.12,.09),(.07,.05),(.07,-.10)],m='millstone',seg=40); s.ring(.415,.385,.04,(0,0,.0),'iron',seg=40); [s.box((.22,.024,.02),(.25*math.cos(rad(36*i)),.25*math.sin(rad(36*i)),.10),'stone',(0,3,36*i+22),bev=.004,tint=.6) for i in range(10)]; s.box((.42,.06,.04),(0,0,.12),'iron'); s.cyl(.045,.26,(0,0,.14),'iron'); s.cyl(.032,.20,(.30,0,.20),'pine'); s.cyl(.055,.05,(0,0,.28),'brass'); s.stack.pop()
def press():
    b=P('body'); b.box((1,1,.22),(0,0,-.39),'stone',bev=.035); b.box((.62,.62,.10),(0,0,-.24),'iron',bev=.02); [b.box((.22,.12,.82),(0,s*.42,.10),'copper',bev=.02) for s in(-1,1)]; [b.box((.26,.15,.07),(0,s*.42,z),'iron',bev=.012) for s in(-1,1) for z in(-.24,.16)]; b.box((.42,1.0,.17),(0,0,.42),'copper',bev=.03); [b.bolt((x,s*.42,.50),.026,'steel') for x in(-.11,.11) for s in(-1,1)]; b.ring(.13,.085,.12,(0,0,.44),'brass'); b.gear(.17,12,.05,(.24,0,.42),axis='x',spokes=0); [ (port(b,(s*.485,0,-.38),'x'),b.cyl(.08,.03,(s*.485,0,-.38),'dark','x')) for s in(-1,1)]
    h=P('part1_head'); h.cyl(.075,.44,(0,0,.30),'steel',seg=20); h.box((.50,.50,.13),(0,0,.10),'iron',bev=.025); h.box((.42,.42,.05),(0,0,.02),'steel',bev=.01); h.ring(.13,.07,.06,(0,0,.18),'brass')
def drill():
    b=P('body'); frame(b,'oak','brass'); [panel(b,f,'copper',2,.08,.82) for f in('y','-y')]; b.box((.03,.82,.82),(.40,0,0),'iron'); b.box((.03,.82,.82),(-.42,0,0),'iron'); [b.box((.82,.82,.03),(0,0,z),'copper',bev=.005) for z in(-.42,.42)]; mouth(b,'-x',.38,.34); [ (port(b,(0,s*.465,0),'y'),b.cyl(.09,.05,(0,s*.46,0),'dark','y')) for s in(-1,1)]; b.ring(.36,.28,.08,(.45,0,0),'brass','x',36); b.rivets(.32,12,.016,(.49,0,0),'steel','x')
    d=P('part1_bit'); d.cyl(.27,.12,(.46,0,0),'iron','x',32); d.lathe([(0,0),(.25,0),(.24,.05),(.17,.22),(.08,.36),(0,.43)],(.50,0,0),'steel','x',28)
    for k in range(3): d.tube([((.51+.40*t),(.25-.235*t)*math.cos(rad(120*k+300*t)),(.25-.235*t)*math.sin(rad(120*k+300*t))) for t in[i/14 for i in range(15)]],.034,'iron',8,1,r2=.010)
def assembler():
    b=P('body'); frame(b,'oak','brass'); [ (port(b,(s*.485,0,-.28),'x'),port(b,(0,s*.485,-.28),'y')) for s in(-1,1)]; [b.box((.82,.03,.30),(0,s*.42,-.28),'pine') for s in(-1,1)]; [b.box((.03,.82,.30),(s*.42,0,-.28),'pine') for s in(-1,1)]; b.box((.86,.86,.05),(0,0,-.12),'iron',bev=.01); b.box((.40,.40,.04),(0,0,-.085),'oak',bev=.01); b.torus(.13,.01,(0,0,-.062),'brass',seg=28,ms=6); [b.box((.05,.05,.03),(x,y,-.08),'brass',bev=.006) for x in(-.34,.34) for y in(-.34,.34)]
    a=P('part1_arm'); a.box((.80,.09,.07),(0,0,.36),'steel',bev=.015); a.cyl(.055,.30,(0,0,.20),'brass'); a.box((.18,.12,.06),(0,0,.07),'iron',bev=.012); [a.box((.035,.08,.14),(x,0,.0),'iron',bev=.01) for x in(-.07,.07)]; [a.cyl(.03,.16,(x,0,.27),'copper') for x in(-.32,.32)]; g=P('part2_gear'); g.gear(.18,10,.07,axis='x',spokes=0)
def turret():
    b=P('base'); b.box((.92,.92,.14),(0,0,-.43),'stone',bev=.03); b.lathe([(0,0),(.38,0),(.40,.04),(.34,.14),(.24,.20),(.24,.26),(0,.26)],(0,0,-.36),'iron',seg=32); b.ring(.41,.36,.05,(0,0,-.32),'brass',seg=36); [ (b.ring(.12,.07,.05,(s*.44,0,-.42),'brass','x',20),b.ring(.12,.07,.05,(0,s*.44,-.42),'brass','y',20)) for s in(-1,1)]
    t=P('part1_gun'); t.gear(.24,16,.04,(0,0,-.07),spokes=0); t.box((.42,.36,.30),(-.02,0,.12),'oak',bev=.04); [t.box((.46,.05,.34),(-.02,s*.19,.12),'brass',bev=.02) for s in(-1,1)]; [(t.cyl(.055,.52,(.40,s*.09,.15),'iron','x',20),t.ring(.075,.04,.05,(.64,s*.09,.15),'brass','x',22),t.ring(.068,.05,.04,(.36,s*.09,.15),'copper','x',22)) for s in(-1,1)]; t.box((.26,.20,.12),(-.04,0,.32),'redsail',bev=.03); t.cyl(.03,.12,(-.28,0,.15),'steel','x'); t.push((-.36,0,.15)); [t.torus(.06,.018,(0,s*.07,0),'brass','x',20,8) for s in(-1,1)]; t.box((.03,.06,.05),m='brass'); t.stack.pop()
# ---- act 2, the windy cliffs
def fan():
    b=P('body'); frame(b,'oak','brass'); [panel(b,f,'pine',4,.08,.82) for f in('y','-y')]; [b.box((.82,.82,.03),(0,0,z),'pine',bev=.005) for z in(-.42,.42)]
    b.ring(.43,.375,.16,(.40,0,0),'copper','x',44); b.rivets(.402,16,.014,(.485,0,0),'steel','x'); b.torus(.20,.010,(.487,0,0),'iron','x',30,6); [b.cyl(.010,.80,(.487,0,0),'iron','z' ,8,rot=(a,0,0)) for a in(22,67,112,157)]; port(b,(-.465,0,0),'x'); [b.box((.02,.10,.62),(-.45,-.30+.10*i,0),'copper',(0,24,0),bev=.004) for i in(0,1,5,6)]
    w=P('spin_blades'); w.cyl(.05,.92,(-.02,0,0),'iron','x',16); w.lathe([(0,-.07),(.10,-.07),(.11,.02),(.07,.10),(0,.12)],(.32,0,0),'brass','x',24)
    for i in range(6): w.push((.30,0,0),(60*i,0,0)); w.cloth(lambda u,v:(-.055+.11*v-.02*math.sin(pi*v),(-.085+.17*v)*(.55+.55*u),.08+.275*u),6,6,'canvas' if i%2 else 'redsail',.008,uvscale=(.3,.2)); w.box((.018,.018,.29),(-.004,0,.22),'oak',bev=.004); w.stack.pop()
def flywheel():
    w=P('spin_wheel'); rod(w); w.ring(1.04,.80,.26,m='iron',axis='x',seg=60,bev=.03); w.ring(1.052,1.03,.10,m='brass',axis='x',seg=60); w.ring(.80,.755,.13,m='brass',axis='x',seg=48); w.ring(.23,.08,.34,m='brass',axis='x',seg=32); w.ring(.27,.20,.12,m='iron',axis='x',seg=32); [w.rivets(.92,18,.026,(x,0,0),'steel','x') for x in(-.13,.13)]; [w.bolt((s*.172,.155*math.cos(a),.155*math.sin(a)),.022,'steel','x') for s in(-1,1) for a in[pi/3*i for i in range(6)]]
    for i in range(6): a=rad(60*i); e=rad(60*i+10); w.tube([(0,math.sin(a)*.2,math.cos(a)*.2),(0,math.sin(e)*.5,math.cos(e)*.5),(0,math.sin(a)*.79,math.cos(a)*.79)],.055,'iron',12,8)
def spinlamp():
    b=P('body'); [b.lathe([(0,0),(.40,0),(.42,.03),(.36,.08),(.30,.11),(0,.11)],(0,0,s*.5),'brass',seg=40,rot=(0 if s<0 else 180,0,0)) for s in(-1,1)]; b.cyl(.305,.74,(0,0,0),'glass',seg=40); [b.cyl(.016,.80,(.335*math.cos(t),.335*math.sin(t),0),'copper',seg=10) for t in[pi/3*i for i in range(6)]]; [b.ring(.355,.318,.035,(0,0,z),'brass',seg=40) for z in(-.20,.20)]; [b.rivets(.39,12,.012,(0,0,s*.462),'steel') for s in(-1,1)]; [port(b,(s*.475,0,-.43),'x') for s in(-1,1)]; [b.box((.16,.13,.09),(s*.39,0,-.44),'copper',bev=.02) for s in(-1,1)]
    b.cyl(.05,.16,(0,0,-.34),'iron'); b.cyl(.05,.16,(0,0,.34),'iron'); g=P('part1_glow'); g.lathe([(0,-.26),(.06,-.25),(.13,-.12),(.15,.02),(.12,.15),(.05,.25),(0,.26)],m='amberglow2',seg=28); [g.torus(.155-.02*abs(i),.008,(0,0,.085*i),'amberglow2',seg=28,ms=6) for i in(-1,0,1)]
def mast(): # stands on the bottom of its own cell and is taller than it
    b=P('body'); b.box((.80,.80,.12),(0,0,-.44),'stone',bev=.03); b.box((.34,.34,.30),(0,0,-.26),'oak',bev=.03); [b.box((.38,.38,.05),(0,0,z),'iron',bev=.01) for z in(-.36,-.15)]; b.cyl(.105,2.35,(0,0,.80),'pine',seg=20,r2=.075); [b.ring(.112-.006*i,.07,.05,(0,0,.1+.55*i),'iron',seg=24) for i in range(4)]
    [b.box((.05,.05,.52),(.20*math.cos(t),.20*math.sin(t),-.02),'oak',(24*math.sin(t),-24*math.cos(t),0),bev=.01) for t in(0,pi/2,pi,3*pi/2)]; [b.torus(.105,.013,(0,0,.45+.026*i),'canvas',seg=20,ms=6) for i in range(5)]; [b.cyl(.016,.32,(0,0,.78+.26*i),'iron','y',10) for i in range(4)]
    for y in(-.075,.075): b.box((.46,.035,.13),(.10,y,1.93),'iron',bev=.012)
    b.box((.13,.20,.14),(-.06,0,1.96),'oak',bev=.02); b.lathe([(0,0),(.07,0),(.055,.05),(.02,.10),(0,.11)],(-.06,0,2.02),'brass',seg=20); b.cloth(lambda u,v:(-.10-.44*u,.03*math.sin(6*u)*u,1.78+.02*u-(.20-.17*u)*v),12,5,'redsail',.007,uvscale=(.4,.2))
    p=P('part1_pulley',(.24,0,1.93)); p.lathe([(.03,-.05),(.15,-.05),(.155,-.035),(.115,-.012),(.115,.012),(.155,.035),(.15,.05),(.03,.05),(.03,-.05)],m='brass',axis='y',seg=32); p.cyl(.026,.20,m='steel',axis='y',seg=12); [p.box((.035,.112,.035),(.075*math.cos(t),0,.075*math.sin(t)),'dark',bev=.004) for t in[2*pi/5*i for i in range(5)]]
def winch():
    b=P('base'); b.box((.84,.90,.10),(-.07,0,-.45),'stone',bev=.03)
    for x in(-.33,.20): b.box((.12,.62,.12),(x,0,-.35),'oak',bev=.02); [b.box((.11,.11,.46),(x,d*.15,-.17),'oak',(d*28,0,0),bev=.018) for d in(-1,1)]; b.ring(.15,.09,.15,(x,0,0),'brass','x',26); b.box((.13,.30,.08),(x,0,-.11),'iron',bev=.012)
    b.box((.50,.05,.07),(-.065,-.22,-.30),'iron',bev=.01); b.box((.045,.20,.05),(.28,-.20,-.11),'steel',(30,0,0),bev=.01)
    c=P('spin_handle'); c.cyl(.06,.92,(-.02,0,0),'steel','x',18); c.cyl(.15,.40,(-.065,0,0),'pine','x',28); [c.ring(.24,.06,.04,(x,0,0),'iron','x',32) for x in(-.255,.125)]; [c.torus(.168,.020,(-.225+.040*i,0,0),'canvas','x',24,8) for i in range(9)]; c.gear(.21,16,.05,(.285,0,0),axis='x',spokes=0)
    c.cyl(.09,.08,(.42,0,0),'brass','x',22)
    for i in range(4): c.push((.42,0,0),(90*i,0,0)); c.box((.05,.055,.34),(0,0,.19),'oak',bev=.012); c.lathe([(0,0),(.035,0),(.042,.05),(.036,.13),(0,.14)],(0,0,.335),'leather',seg=14); c.stack.pop()
def recorder():
    b=P('body'); b.box((.96,.80,.10),(0,0,-.45),'oak',bev=.02); b.box((.90,.74,.16),(0,0,-.33),'pine',bev=.02); [b.box((.04,.76,.18),(x,0,-.33),'iron',bev=.008) for x in(-.40,.40)]; [b.prism([(-.24,0),(.24,0),(.13,.38),(-.13,.38)],.07,(x,0,-.29),'iron',rot=(90,0,90),bev=.01) for x in(-.36,.36)]; [b.ring(.11,.06,.10,(x,0,0),'brass','x',24) for x in(-.36,.36)]
    b.cyl(.018,.78,(0,-.27,.02),'steel','x',12); [b.box((.05,.05,.32),(x,-.27,-.14),'oak',bev=.01) for x in(-.36,.36)]; b.box((.10,.09,.09),(.06,-.27,.02),'brass',bev=.015); b.box((.02,.10,.015),(.06,-.215,.02),'steel',bev=.002)
    b.lathe([(.022,0),(.03,.10),(.055,.20),(.11,.29),(.19,.345),(.20,.36),(.18,.352),(.10,.30),(.045,.20),(.02,.10),(.012,0)],(.06,-.27,.04),'copper',seg=32,rot=(32,0,0)); b.box((.20,.012,.09),(0,-.375,-.33),'brass',bev=.004); [b.box((.014,.012,.05),(-.06+.03*i,-.382,-.33),'dark',bev=0) for i in range(5)]
    c=P('spin_drum'); c.cyl(.05,.94,m='steel',axis='x',seg=16); c.lathe([(0,-.27),(.205,-.27)]+[(.205+(.010 if j%2 else -.006),-.255+.017*j) for j in range(31)]+[(.205,.27),(0,.27)],m='wax',axis='x',seg=36); [c.ring(.225,.05,.03,(x,0,0),'brass','x',36) for x in(-.285,.285)]; c.gear(.13,12,.04,(.44,0,0),axis='x',spokes=0); q=random.Random(5); [c.box((.05+.05*q.random(),.012,.012),(q.uniform(-.2,.2),.213*math.cos(a),.213*math.sin(a)),'dark',(math.degrees(a)+90,0,0),bev=0) for a in[q.uniform(0,6.28) for _ in range(34)]]
def lockbox():
    b=P('body'); b.box((.84,.84,.62),(0,0,-.17),'oak',bev=.03); [b.box((.88,.88,.07),(0,0,z),'iron',bev=.014) for z in(-.45,.12)]; [b.box((.10,.10,.62),(x,y,-.17),'brass',bev=.018) for x in(-.40,.40) for y in(-.40,.40)]; [b.box((.02,.09,.55),(s*.425,y,-.17),'iron',bev=.004) for s in(-1,1) for y in(-.24,.24)]
    b.lathe([(0,0),(.40,0),(.40,.05),(.34,.13),(.20,.20),(0,.22)],(0,0,.15),'copper',seg=4,rot=(0,0,45),smooth=False); b.torus(.10,.022,(0,0,.38),'iron','y',24,8)
    b.cyl(.25,.06,(.435,0,-.15),'brass','x',40); b.torus(.225,.014,(.468,0,-.15),'copper','x',36,8); b.gear(.12,12,.035,(.475,-.03,-.10),axis='x',spokes=5); b.gear(.075,8,.030,(.475,.115,-.215),axis='x',m='copper',spokes=0); b.box((.02,.045,.10),(.492,-.02,-.235),'dark',bev=.004); [b.box((.012,.012,.035),(.468,.20*math.cos(a),-.15+.20*math.sin(a)),'dark',(math.degrees(a)+90,0,0),bev=0) for a in[pi/6*i for i in range(12)]]; [b.torus(.08,.014,(0,s*.435,-.12),'iron','y',20,8) for s in(-1,1)]
def signpost():
    b=P('post'); b.cyl(.22,.10,(0,0,-.45),'stone',seg=9,smooth=False); [b.sphere(.10,(.21*math.cos(t),.21*math.sin(t),-.45),'stone',8,smooth=False) for t in(0,1.3,2.6,3.9,5.2)]; b.box((.13,.13,1.88),(0,0,.44),'oak',bev=.02); b.box((.17,.17,.04),(0,0,1.36),'iron',bev=.01); b.lathe([(0,0),(.11,0),(.02,.14),(0,.14)],(0,0,1.38),'brass',seg=4,rot=(0,0,45))
    for z,a in((1.16,90),(.90,205),(.64,-20)): b.push((0,0,z),(0,0,a)); b.push((0,-.085,0)); b.prism([(-.14,-.095),(.46,-.095),(.60,0),(.46,.095),(-.14,.095)],.04,m='pine',rot=(90,0,0),bev=.006); [b.box((.03+.02*(j%3),.004,.022),(.02+.08*j,-.023,.006*(j%2)),'dark',bev=0) for j in range(5)]; [b.sphere(.012,(x,-.024,0),'brass',8) for x in(-.09,.40)]; b.stack.pop(); b.stack.pop()
    b.cloth(lambda u,v:(.075+.34*u,.03*math.sin(6*u)*u,1.33-.015*u-(.13-.09*u)*v),10,4,'redsail',.006,uvscale=(.3,.15))
# ---- act 3, the scrapyard
def crusher():
    b=P('body'); b.box((1.0,1.0,.10),(0,0,-.45),'iron',bev=.02); [b.box((.10,.10,.86),(x,y,-.05),'oak',bev=.016) for x in(-.44,.44) for y in(-.44,.44)]; [b.box((.80,.05,.50),(0,d*.44,.06),'iron',bev=.012) for d in(-1,1)]; b.box((.05,.80,.62),(-.44,0,0),'iron',bev=.012); b.rivets(.30,10,.016,(-.468,0,0),'steel','-x' if False else 'x'); b.ring(.15,.09,.05,(-.475,0,0),'brass','x',24)
    b.box((.10,.90,.10),(.447,0,.33),'brass',bev=.02); b.box((.08,.90,.09),(.455,0,-.34),'brass',bev=.02); [b.ring(.10,.05,.07,(.45,d*.205,0),'brass','x',24) for d in(-1,1)]; b.box((.045,.86,.055),(.45,0,0),'iron',bev=.01); [b.box((.80,.028,.34),(0,d*.33,-.27),'copper',(d*-38,0,0),bev=.006) for d in(-1,1)]; [b.sphere(.017,(x,d*.467,z),'steel',8) for x in(-.30,-.1,.1,.30) for d in(-1,1) for z in(-.14,.26)]
    for d in(-1,1): b.box((.96,.035,.25),(0,d*.43,.44),'pine',(d*-24,0,0),bev=.01); b.box((.035,.96,.25),(d*.43,0,.44),'pine',(0,d*24,0),bev=.01)
    b.box((.40,.30,.03),(.33,0,-.385),'steel',(0,12,0),bev=.006)
    for k,(n,y) in enumerate((('spin_rollerA',-.205),('spin_rollerB',.205))):
        r=P(n,(0,y,0)); r.cyl(.115,.74,(-.02,0,0),'iron','x',20); r.cyl(.045,.98,(0,0,0),'steel','x',14)
        for j in range(5):
            for i in range(7): r.push((-.30+.14*j,0,0),(360/7*i+j*22+k*25.7,0,0)); r.box((.085,.075,.105),(0,0,.150),'steel',bev=.012,taper=(.5,.4)); r.stack.pop()
        r.gear(.10,8,.035,(.492,0,0),axis='x',spokes=0)
def gripper():
    b=P('base'); b.box((.96,.96,.14),(0,0,-.43),'stone',bev=.03); b.cyl(.38,.12,(0,0,-.31),'iron',seg=32); b.ring(.40,.35,.045,(0,0,-.27),'brass',seg=36); b.rivets(.335,12,.018,(0,0,-.25),'steel'); [b.ring(.12,.07,.05,(s*.46,0,-.40),'brass','x',20) for s in(-1,1)]; [b.ring(.12,.07,.05,(0,s*.46,-.40),'brass','y',20) for s in(-1,1)]; [b.box((.10,.10,.05),(x,y,-.345),'brass',bev=.015) for x in(-.41,.41) for y in(-.41,.41)]
    a=P('part1_arm'); a.gear(.29,20,.05,(0,0,-.225),spokes=0); a.box((.32,.34,.26),(0,0,-.08),'oak',bev=.03); [a.box((.24,.045,.46),(0,d*.18,.08),'brass',bev=.02) for d in(-1,1)]; a.cyl(.085,.48,(0,0,.20),'steel','y',22); [a.bolt((0,d*.25,.20),.04,'iron','y') for d in(-1,1)]
    a.box((.22,.26,.20),(-.24,0,.02),'iron',bev=.03); a.cyl(.05,.10,(-.24,0,.15),'copper',seg=16)
    A=(0,.20);B=(.30,.98);D=(.95,.92)
    def beam(p,q,y,w,m): dx,dz=q[0]-p[0],q[1]-p[1]; L=math.hypot(dx,dz); a.push(((p[0]+q[0])/2,y,(p[1]+q[1])/2),(0,math.degrees(math.atan2(dx,dz)),0)); a.box((w,.05,L+.08),m=m,bev=.016); [a.box((w*1.25,.065,.05),(0,0,z),'iron',bev=.008) for z in(-L*.3,L*.3)]; a.stack.pop()
    [beam(A,B,y,.12,'oak') for y in(-.10,.10)]; [beam(B,D,y,.10,'pine') for y in(-.045,.045)]; a.cyl(.085,.30,(B[0],0,B[1]),'brass','y',24); [a.bolt((B[0],d*.16,B[1]),.035,'steel','y') for d in(-1,1)]; a.cyl(.055,.18,(D[0],0,D[1]),'brass','y',20); a.tube([(-.10,0,.12),(.06,0,.50),(.17,0,.74)],.030,'copper',12,1); a.tube([(.0,0,.35),(.17,0,.74),(.24,0,.86)],.017,'steel',10,1); a.tube([(-.06,.14,.05),(-.04,.17,.55),(.24,.13,1.08),(.60,.09,1.04),(.92,.05,.95)],.014,'leather',8,8)
    a.cyl(.035,.16,(.95,0,.83),'steel',seg=14); a.lathe([(0,-.05),(.10,-.05),(.115,-.02),(.08,.04),(.04,.06),(0,.06)],(.95,0,.74),'brass',seg=24)
    for i in range(3): a.push((.95,0,.70),(0,0,120*i)); a.box((.05,.05,.05),(.075,0,0),'iron',bev=.01); a.prism([(.05,.02),(.13,-.02),(.165,-.12),(.03,-.28),(.09,-.13),(.07,-.05)][::-1],.045,m='steel',rot=(90,0,0),bev=.006); a.stack.pop()
def sunfire():
    b=P('body'); b.box((1.0,1.0,.12),(0,0,-.44),'stone',bev=.03); q=random.Random(8); b.box((.70,.74,.74),(-.04,0,-.02),'dark',bev=.02)
    for r in range(4):
        z=-.29+.19*r
        for sd in(0,1,2,3):
            for i in range(4):
                c=-.315+.21*i+(.105 if r%2 else 0)-.05
                if abs(c)>.43 or (sd==0 and abs(c)<.30 and z<.02): continue
                b.push(rot=(0,0,90*sd)); b.box((.13,.20,.18),(.385 if sd!=0 else .375,c,z),'stone',(q.uniform(-2,2),q.uniform(-2,2),0),bev=.028,tint=q.uniform(.66,1)); b.stack.pop()
    b.box((.945,.945,.07),(0,0,.35),'copper',bev=.02); b.lathe([(.46,0),(.44,.05),(.30,.09),(.17,.12),(0,.12)],(0,0,.385),'copper',seg=32); b.cyl(.10,.34,(-.22,0,.60),'iron'); b.ring(.13,.08,.05,(-.22,0,.76),'brass'); [b.box((.08,.08,.84),(x,y,-.02),'brass',bev=.014) for x in(-.44,.44) for y in(-.44,.44)]
    b.push((.44,0,-.21)); [b.box((.07,.075,.30),(0,s*.255,0),'iron',bev=.014) for s in(-1,1)]; b.box((.07,.585,.07),(0,0,.175),'iron',bev=.014); b.box((.14,.60,.045),(.02,0,-.165),'iron',bev=.01); [b.box((.022,.022,.30),(.02,-.15+.10*i,0),'iron',bev=.004) for i in range(4)]; b.stack.pop(); b.ring(.17,.10,.10,(.44,0,.14),'brass','x',28); [b.sphere(.10-.012*i,(.25+.03*(i%2),-.17+.085*i,-.33),'coal',8,smooth=False) for i in range(5)]
    f=P('part1_fire'); sunstone_cluster(f,(.27,0,-.33),.55,7,5); [f.lathe([(0,0),(.05,.02),(.055,.08),(.028,.17),(0,.24+.05*(i%2))],(.36,-.18+.09*i,-.34),'amber',seg=10) for i in range(5)]; f.box((.02,.44,.28),(.31,0,-.21),'red',bev=.005)
    w=P('spin_shaft',(0,0,.14)); w.cyl(.055,.22,(.42,0,0),'steel','x',16); w.ring(.20,.145,.055,(.515,0,0),'iron','x',32); w.ring(.075,.03,.07,(.515,0,0),'brass','x',20); [w.box((.03,.03,.32),(.515,0,0),'iron',(60*i,0,0),bev=.006) for i in range(3)]; w.sphere(.028,(.55,0,.172),'copper',12)
def bigclaw():
    b=P('column'); b.box((1.0,1.0,.24),(0,0,-.38),'stone',bev=.04); b.box((.78,.78,.18),(0,0,-.18),'iron',bev=.03); [b.bolt((x,y,-.08),.045,'steel','z') for x in(-.31,.31) for y in(-.31,.31)]
    for x in(-.24,.24):
        for y in(-.24,.24): b.box((.10,.10,3.55),(x,y,1.68),'iron',bev=.015)
    for k in range(5):
        z=.25+.68*k; [b.box((.58,.06,.07),(0,s*.24,z),'iron',bev=.01) for s in(-1,1)]; [b.box((.06,.58,.07),(s*.24,0,z),'iron',bev=.01) for s in(-1,1)]
        if k<4:
            for sd in range(4): b.push((0,0,z+.34),(0,0,90*sd)); b.box((.035,.05,.80),(.25,0,0),'rust',((-1)**k*36,0,0),bev=.008); b.stack.pop()
    b.cyl(.075,3.4,(0,0,1.65),'steel',seg=16); b.cyl(.36,.12,(0,0,3.50),'iron',seg=32); b.ring(.39,.33,.05,(0,0,3.50),'brass',seg=36); b.tube([(.29,.29,.0),(.33,.31,1.4),(.29,.29,2.9)],.022,'moss',8,6); [b.box((.14,.02,.20),(.302,-.10+.12*i,.62+.75*i),'rust',(0,0,8*i-6),bev=.006) for i in range(3)]
    a=P('part1_arm'); a.gear(.33,22,.07,(0,0,3.60),spokes=0); a.box((.62,.60,.46),(-.02,0,3.88),'rust',bev=.05); [a.box((.66,.05,.50),(-.02,s*.29,3.88),'brass',bev=.02) for s in(-1,1)]; a.cyl(.15,.02,(.30,0,3.95),'dark','x',28); a.ring(.18,.14,.05,(.30,0,3.95),'brass','x',30); a.sphere(.13,(.295,0,3.95),'amber',22,squash=.35,axis='x'); a.box((.40,.46,.34),(-.50,0,3.84),'iron',bev=.04); a.lathe([(.40,0),(.30,.10),(.12,.17),(0,.18)],(-.02,0,4.10),'copper',seg=28)
    for y in(-.17,.17): a.tube([(.16,y,3.92),(.80,y*.8,4.34),(1.30,y*.5,4.30)],.075,'iron',12,6,r2=.055); a.tube([(.1,y*1.3,3.75),(.62,y,4.08)],.045,'copper',12,1); a.tube([(.62,y,4.08),(.92,y*.8,4.28)],.026,'steel',10,1)
    a.cyl(.13,.36,(1.32,0,4.29),'brass','y',26); [a.bolt((1.32,s*.19,4.29),.05,'steel','y') for s in(-1,1)]; a.ring(.10,.05,.10,(1.32,0,4.29),'iron','y',24); [a.torus(.050,.016,(1.36,0,4.10-.075*i),'iron','y' if i%2 else 'x',12,6) for i in range(13)]; a.lathe([(0,-.12),(.20,-.12),(.24,-.05),(.18,.08),(.07,.13),(0,.13)],(1.36,0,3.02),'iron',seg=28); a.ring(.25,.20,.06,(1.36,0,2.98),'brass',seg=32)
    for i in range(4): a.push((1.36,0,2.94),(0,0,90*i+45)); a.box((.10,.12,.12),(.19,0,0),'brass',bev=.02); a.tube([(.20,0,-.02),(.43,0,-.22),(.46,0,-.52),(.26,0,-.82),(.05,0,-.96)],.058,'rust',12,6,r2=.016); a.stack.pop()
def winder():
    b=P('body'); b.box((1.0,1.0,.14),(0,0,-.43),'stone',bev=.03)
    for x in(-.42,.42):
        [b.box((.12,.13,1.24),(x,d*.23,.17),'oak',(d*18,0,0),bev=.02) for d in(-1,1)]; b.box((.12,.56,.11),(x,0,-.08),'oak',bev=.018); b.ring(.19,.09,.13,(x,0,.55),'brass','x',30); b.box((.13,.32,.12),(x,0,.72),'iron',bev=.02); b.box((.10,.12,.60),(x,0,1.04),'oak',bev=.018); b.box((.13,.86,.10),(x,0,-.33),'iron',bev=.015)
    b.box((.985,.16,.14),(0,0,1.40),'oak',bev=.025); [b.box((.10,.19,.17),(x,0,1.402),'brass',bev=.02) for x in(-.45,.45)]; b.cyl(.13,.07,(0,-.02,1.23),'brass','x',26); b.box((.10,.05,.20),(0,.0,1.27),'iron',bev=.01); [b.box((.86,.06,.08),(0,d*.40,-.32),'oak',bev=.012) for d in(-1,1)]; b.box((.05,.22,.06),(.33,-.40,.24),'steel',(38,0,0),bev=.012)
    w=P('spin_drum',(0,0,.55)); w.cyl(.055,.99,m='steel',axis='x',seg=18); w.cyl(.23,.56,m='pine',axis='x',seg=28); [w.ring(.42,.05,.045,(x,0,0),'iron','x',44) for x in(-.30,.30)]; [w.rivets(.36,12,.018,(x,0,0),'steel','x') for x in(-.326,.326)]; [w.torus(.262,.027,(-.248+.055*i,0,0),'canvas','x',30,8) for i in range(10)]; [w.torus(.312,.027,(-.19+.055*i,0,0),'canvas','x',30,8) for i in range(6)]; w.gear(.40,28,.05,(.365,0,0),axis='x',m='brass',spokes=5)
# ---- act 4: the city where it is always night
def cart():
    b=P('body'); [b.box((.90,.07,.09),(0,s*.27,-.205),'iron',bev=.012) for s in(-1,1)]; b.box((.92,.74,.05),(0,0,-.145),'driftwood',bev=.012)
    for x in(-.27,.27):
        b.cyl(.022,.70,(x,0,-.27),'steel','y',12)
        for s in(-1,1): b.lathe([(.03,-.02),(.100,-.02),(.110,-.012),(.110,.012),(.135,.016),(.135,.03),(.03,.03)][::1],(x,s*.315,-.27),'iron','y',26,rot=(0,0,180 if s>0 else 0)); b.ring(.05,.02,.06,(x,s*.325,-.27),'brass','y',18); b.box((.13,.05,.10),(x,s*.27,-.235),'brass',bev=.014)
    # tub: planks in an iron frame, sides lower in the middle to climb in
    for s in(-1,1):
        for i in range(3): b.box((.86 if i<2 else .30,.035,.118),(0 if i<2 else -.28,s*.365,-.06+.122*i),'pine',bev=.010); 
        b.box((.20,.035,.118),(.33,s*.365,.184),'pine',bev=.010); [b.box((.045,.05,.42),(x,s*.375,.055),'iron',bev=.008) for x in(-.41,-.13,.23,.41)]; [b.sphere(.012,(x,s*.401,z),'brass',8) for x in(-.41,-.13,.23,.41) for z in(-.09,.03,.15)]
        b.tube([(-.42,s*.37,.262),(-.15,s*.37,.262),(-.10,s*.37,.20),(-.07,s*.37,.142),(.05,s*.37,.137),(.17,s*.37,.142),(.20,s*.37,.20),(.25,s*.37,.262),(.42,s*.37,.262)],.017,'brass',10,3)
    for s in(-1,1): [b.box((.035,.72,.118),(s*.425,0,-.06+.122*i),'pine',bev=.010) for i in range(3)]; b.tube([(s*.425,-.37,.262),(s*.425,.37,.262)],.017,'brass',10,1); b.box((.05,.10,.06),(s*.46,0,-.205),'iron',bev=.01); b.torus(.035,.010,(s*.462,0,-.205),'steel',seg=16,ms=8)
    b.box((.20,.66,.045),(-.30,0,.13),'oak',bev=.012); b.box((.17,.60,.045),(-.31,0,.17),'redsail',bev=.02); [b.box((.16,.04,.24),(-.30,y,-.0),'oak',bev=.008) for y in(-.28,.28)]
    b.push((.44,0,.075)); b.cyl(.075,.05,(.01,0,0),'brass','x',26); b.torus(.062,.010,(.035,0,0),'copper','x',24,8); b.sphere(.05,(.032,0,0),'amberglow2',18,squash=.4,axis='x'); b.stack.pop(); b.box((.012,.18,.07),(-.449,0,.10),'paper',bev=.003); [b.box((.004,.010+.008*(i%2),.034),(-.456,-.054+.027*i,.10),'navy',bev=0) for i in range(5)]
def depot():
    b=P('body'); b.box((1.0,1.0,.12),(0,0,-.44),'stone',bev=.025); [b.box((.11,.11,.52),(x,y,-.13),'oak',bev=.018) for x in(-.41,.41) for y in(-.41,.41)]; [b.box((.72,.03,.36),(0,s*.42,-.18),'navy',bev=.008) for s in(-1,1)]; [b.box((.74,.045,.05),(0,s*.425,z),'brass',bev=.010) for s in(-1,1) for z in(-.345,.0)]
    [b.rivets(.012,1,.014,(x,s*.44,-.17),'brass','y') for x in(-.30,0,.30) for s in(-1,1)]; [b.box((.06,.72,.16),(s*.41,0,-.30),'iron',bev=.012) for s in(-1,1)]; [b.box((.05,.10,.30),(s*.43,y,-.10),'iron',bev=.01) for s in(-1,1) for y in(-.25,.25)]; [b.ring(.13,.065,.09,(s*.44,0,-.0),'brass','x',26) for s in(-1,1)]; [b.box((.055,.44,.05),(s*.43,0,.0),'iron',bev=.01) for s in(-1,1)]
    [b.box((.96,.152,.05),(0,-.40+.16*i,.155),'pine',bev=.010) for i in range(6)]; [b.box((.985,.04,.07),(0,s*.475,.155),'brass',bev=.010) for s in(-1,1)]; b.cyl(.26,.03,(0,0,.19),'iron',seg=32)
    # little clock-dial that says when the cart comes
    b.box((.05,.05,.30),(-.41,.40,.32),'iron',bev=.01); b.cyl(.085,.04,(-.41,.40,.42),'brass','x',26); b.cyl(.070,.044,(-.41,.40,.42),'paper','x',26); [b.box((.004,.008,.05),(-.386,.40+.018*k,.435),'dark',(k*38,0,0),bev=0) for k in(-1,1)]
    w=P('spin_shaft'); w.cyl(.050,1.0,m='steel',axis='x',seg=16); w.gear(.20,14,.05,(-.06,0,0),axis='x',spokes=5); [w.ring(.075,.045,.04,(s*.36,0,0),'copper','x',18) for s in(-1,1)]
    a=P('part1_arm',(0,0,.20)); a.gear(.20,16,.035,(0,0,.02),spokes=0); a.cyl(.085,.14,(0,0,.09),'oak',seg=20); a.ring(.095,.07,.03,(0,0,.14),'brass',seg=22)
    a.box((.60,.07,.05),(.24,0,.185),'oak',bev=.012); a.box((.16,.13,.10),(-.13,0,.185),'iron',bev=.02); [a.box((.03,.085,.065),(x,0,.185),'brass',bev=.008) for x in(.05,.50)]; a.tube([(-.02,0,.21),(.10,0,.285),(.30,0,.275),(.50,0,.21)],.011,'copper',8,5)
    a.cyl(.022,.12,(.505,0,.12),'steel',seg=12); a.box((.05,.32,.035),(.505,0,.065),'iron',bev=.01); [a.tube([(.505,s*.145,.06),(.505,s*.165,-.01),(.505,s*.15,-.085),(.505,s*.10,-.11)],.014,'steel',8,4) for s in(-1,1)]
def signal():
    b=P('post'); b.box((.62,.62,.12),(0,0,-.44),'stone',bev=.03); b.box((.42,.42,.10),(0,0,-.34),'iron',bev=.02); [b.bolt((x,y,-.285),.022,'steel','z') for x in(-.16,.16) for y in(-.16,.16)]; b.cyl(.055,.90,(0,0,.10),'navy',seg=20); [b.ring(.075,.05,.04,(0,0,z),'brass',seg=24) for z in(-.27,-.02,.30)]
    b.box((.17,.24,.24),(.0,0,.13),'navy',bev=.025); b.cyl(.085,.03,(.092,0,.13),'brass','x',26); b.cyl(.070,.034,(.093,0,.13),'paper','x',26); [b.box((.004,.007,.018),(.1115,.056*math.cos(a),.13+.056*math.sin(a)),'dark',(math.degrees(a)+90,0,0),bev=0) for a in[pi/6*i for i in range(12)]]; b.box((.004,.009,.055),(.112,0,.152),'red',bev=0)
    b.box((.22,.30,.60),(0,0,.66),'navy',bev=.03); [b.box((.235,.315,.04),(0,0,z),'brass',bev=.010) for z in(.375,.66,.945)]; b.lathe([(.17,0),(.18,.015),(.11,.075),(.03,.11),(.02,.15),(0,.155)],(0,0,.96),'copper',seg=28); 
    for z in(.80,.52):
        for s in(-1,1): b.ring(.108,.088,.05,(s*.115,0,z),'brass','x',30); b.cyl(.09,.02,(s*.112,0,z),'dark','x',26); b.push((s*.12,0,z),(0,0,0 if s>0 else 180)); b.cloth(lambda u,v:((.125*v),.106*math.cos(rad(-8+196*u)),.106*math.sin(rad(-8+196*u))),16,3,'navy',.010); b.stack.pop()
    b.tube([(-.02,.10,-.30),(-.02,.105,-.02),(-.02,.16,.18),(-.02,.165,.36)],.013,'copper',8,5); b.box((.03,.03,.22),(.0,-.17,.20),'steel',(24,0,0),bev=.006); b.sphere(.027,(.0,-.212,.30),'redsail',14)
    for n,z,m in(('part1_red',.80,'red'),('part2_green',.52,'signalgreen')): q=P(n,(0,0,z)); [q.sphere(.085,(s*.118,0,0),m,22,squash=.38*s,axis='x',lo=0) for s in(-1,1)]
def streetlamp():
    b=P('post'); b.lathe([(0,0),(.21,0),(.21,.05),(.17,.08),(.15,.16),(.17,.19),(.15,.23),(.085,.34),(.075,.42),(0,.42)],(0,0,-.5),'iron',seg=8,smooth=False); b.cyl(.052,1.40,(0,0,.60),'navy',seg=18,r2=.036); [b.ring(.070,.03,.035,(0,0,z),'brass',seg=22) for z in(-.07,.42,1.05,1.28)]; b.box((.03,.42,.03),(0,0,1.12),'iron',bev=.008); [b.sphere(.026,(0,s*.21,1.12),'brass',12) for s in(-1,1)]
    [b.tube([(0,s*.04,1.00),(0,s*.15,1.03),(0,s*.17,1.15),(0,s*.10,1.18),(0,s*.09,1.12)],.011,'iron',8,5) for s in(-1,1)]
    b.push((0,0,1.36)); b.lathe([(0,-.05),(.05,-.05),(.075,0),(.125,.03),(.135,.05),(0,.05)],m='brass',seg=6,smooth=False); 
    for i in range(6): c,s=math.cos(pi/3*i),math.sin(pi/3*i); b.tube([(.120*c,.120*s,.04),(.175*c,.175*s,.44)],.011,'brass',6,1)
    b.lathe([(.112,.05),(.166,.44)],m='glass',seg=6,smooth=False); b.lathe([(.0,.52),(.15,.50),(.215,.42),(.225,.435),(.13,.56),(.10,.60),(.105,.66),(.06,.72),(0,.73)],m='copper',seg=6,smooth=False); b.sphere(.030,(0,0,.77),'brass',14); b.tube([(0,0,.79),(0,0,.86),(0,0,.90)],.010,'brass',6,1,r2=.003); b.cyl(.045,.05,(0,0,.075),'iron',seg=16); b.cyl(.012,.06,(0,0,.12),'canvas',seg=8); b.stack.pop(); b.torus(.036,.008,(.06,0,1.20),'steel','y',16,6)
    f=P('part1_flame',(0,0,1.50)); f.lathe([(0,-.015),(.035,.005),(.058,.05),(.050,.10),(.028,.16),(.010,.215),(0,.235)],m='amber',seg=16); f.lathe([(0,-.02),(.02,.0),(.032,.04),(.02,.10),(0,.14)],(0,0,0),'white',seg=10)
def sunlamp():
    b=P('base'); b.lathe([(0,0),(.30,0),(.31,.02),(.29,.05),(.12,.075),(.07,.13),(0,.13)],(0,0,-.5),'brass',seg=36); [b.sphere(.035,(.25*math.cos(a),.25*math.sin(a),-.475),'dark',12) for a in(.8,2.35,3.9,5.5)]; b.cyl(.028,.50,(-.10,0,-.14),'steel',seg=16); b.tube([(0,0,-.39),(-.04,0,-.38),(-.10,0,-.36),(-.10,0,-.30)],.030,'brass',12,4); b.ring(.05,.025,.05,(-.10,0,-.02),'brass',seg=20); b.cyl(.018,.09,(-.10,.06,-.02),'copper','y',12); b.sphere(.026,(-.10,.115,-.02),'oak',12)
    b.tube([(-.10,0,.10),(-.11,0,.24),(-.06,0,.37),(.06,0,.41),(.13,0,.36)],.022,'copper',12,8); b.push((.15,0,.24),(0,-22,0)); b.lathe([(.225,-.10),(.232,-.095),(.225,-.03),(.17,.06),(.085,.115),(.06,.16),(0,.165)],m='whitecloth',seg=36,col='eee6d2'); b.torus(.228,.012,(0,0,-.098),'brass',seg=40,ms=8); b.ring(.07,.03,.03,(0,0,.13),'brass',seg=20); [b.box((.012,.012,.13),(.20*math.cos(a),.20*math.sin(a),.02),'brass',(0,-40,math.degrees(a)),bev=.003) for a in(0,1.571,3.142,4.712)]; b.stack.pop()
    b.tube([(-.10,.03,-.32),(-.14,.10,-.20),(-.12,.05,.05),(-.12,.02,.22)],.009,'leather',6,5); b.box((.13,.004,.075),(-.10,-.034,-.16),'paper',(0,8,0),bev=.001)
    g=P('part1_glow',(.15,0,.24)); g.push(rot=(0,-22,0)); g.lathe([(0,.075),(.075,.07),(.155,.03),(.208,-.04),(.214,-.092),(.205,-.094),(.15,-.072),(0,-.062)][::-1],m='sunstone',seg=32); g.stack.pop()
def brake():
    b=P('frame'); b.box((1.0,.96,.12),(0,0,-.44),'stone',bev=.03); [b.box((.14,.12,.86),(-.06,s*.40,-.02),'navy',bev=.02) for s in(-1,1)]; b.box((.16,.92,.13),(-.06,0,.40),'navy',bev=.025); [b.box((.18,.15,.17),(-.06,s*.40,.40),'brass',bev=.02) for s in(-1,1)]; [b.box((.60,.09,.10),(-.02,s*.40,-.33),'iron',bev=.015) for s in(-1,1)]; b.box((.12,.70,.13),(-.06,0,.0),'iron',bev=.02); b.ring(.12,.06,.18,(-.05,0,0),'brass','x',28)
    # drum with a brake band and its shoes
    b.cyl(.29,.13,(-.27,0,0),'iron','x',40); b.torus(.262,.012,(-.335,0,0),'brass','x',36,8); b.lathe([(.29,-.05),(.315,-.05),(.315,.05),(.29,.05)],(-.27,0,0),'leather','x',36,rot=(30,0,0),arc=300); [b.box((.13,.06,.12),(-.27,s*.33,.0),'oak',bev=.015) for s in(-1,1)]; b.tube([(-.27,.36,.0),(-.27,.40,.18),(-.20,.36,.34)],.018,'steel',10,5); b.tube([(-.27,-.36,.0),(-.27,-.40,.18),(-.20,-.36,.34)],.018,'steel',10,5); [b.spring(.034,.008,.32,9,(-.27,s*.33,-.22),'steel') for s in(-1,1)]
    b.cyl(.10,.03,(.02,.27,.40),'brass','x',26); b.cyl(.083,.034,(.022,.27,.40),'paper','x',26); b.box((.006,.010,.07),(.041,.262,.415),'red',(28,0,0),bev=0)
    w=P('part1_wheel'); w.cyl(.045,.62,(.13,0,0),'steel','x',16); w.torus(.36,.030,(.36,0,0),'redsail','x',48,12); w.torus(.335,.012,(.36,0,0),'brass','x',48,8); w.ring(.085,.04,.09,(.36,0,0),'brass','x',24); w.sphere(.045,(.415,0,0),'copper',16)
    for i in range(5): w.push((.36,0,0),(72*i,0,0)); w.box((.045,.055,.29),(0,0,.20),'iron',bev=.012); w.box((.06,.075,.03),(0,0,.325),'brass',bev=.008); w.stack.pop()
    w.cyl(.018,.12,(.415,.0,.36),'steel','x',12); w.lathe([(0,-.05),(.026,-.05),(.034,.0),(.028,.05),(0,.055)],(.455,0,.36),'oak','x',14)
def chained():
    """one of three hundred: a single static mesh, light enough to instance"""
    LOD[0]=.5; b=P('chained'); X=dict(bev=0); q=lambda s,a,m,r=(0,0,0),**k:b.box(s,a,m,r,bev=0,**k)
    for s in(-1,1): # legs: one forward, one pushing off
        f=s>0; q((.11,.10,.36),(.02+(.07 if f else -.08),s*.095,-.02),'oak',(0,-22 if f else 24,0)); q((.10,.09,.34),((.09 if f else -.23),s*.095,-.31),'driftwood',(0,10 if f else 30,0)); q((.22,.12,.07),((.14 if f else -.28),s*.095,-.465),'iron')
        q((.34,.075,.075),(.27,s*.225,.50),'oak',(0,28,0)); q((.24,.065,.065),(.515,s*.225,.39),'driftwood',(0,10,0)); b.cyl(.075,.09,(.12,s*.215,.565),'brass','y',8,bev=0); q((.09,.085,.09),(.66,s*.225,.37),'iron'); q((.10,.10,.05),(.10 if f else -.19,s*.095,-.36),'steel')
    b.lathe([(.12,0),(.185,.10),(.20,.26),(.16,.42),(0,.44)],(-.0,0,.16),'oak',seg=20,rot=(0,17,0)); b.lathe([(.196,-.02),(.212,0),(.196,.02)],(.055,0,.33),'brass',seg=20,rot=(0,17,0)); b.lathe([(.13,-.02),(.15,0),(.13,.02)],(.005,0,.18),'iron',seg=20,rot=(0,17,0)); q((.05,.15,.15),(.245,0,.40),'brass',(0,17,0)); q((.052,.10,.10),(.250,0,.40),'red',(0,17,0))
    q((.10,.10,.14),(.155,0,.62),'iron',(0,22,0)); b.push((.20,0,.70),(0,26,0)); q((.22,.23,.21),(0,0,.04),'oak'); q((.235,.245,.035),(0,0,.145),'brass'); q((.03,.20,.075),(.105,0,.065),'brass'); [q((.03,.045,.035),(.118,s*.052,.065),'dark') for s in(-1,1)]; b.stack.pop()
    b.cyl(.030,.92,(.70,0,.375),'steel','y',12,bev=0); [b.cyl(.045,.05,(.70,s*.44,.375),'brass','y',12,bev=0) for s in(-1,1)]
    for s in(-1,1): # chain: flat links, every other one turned, from the wrist to the waist
        pts=[(.63-.083*i,s*(.235-.018*i),.33-.025*i-.05*math.sin(pi*i/6)) for i in range(7)]
        for i,p in enumerate(pts): q((.095,.036 if i%2 else .014,.014 if i%2 else .036),p,'steel',(0,-17,0))
    LOD[0]=1.
# ---- act 5, the salt
def mirror():
    b=P('base'); b.lathe([(0,-.5),(.36,-.5),(.38,-.48),(.38,-.44),(.33,-.41),(.20,-.385),(.12,-.36),(0,-.36)],m='brass',seg=40); b.ring(.385,.33,.03,(0,0,-.485),'iron',seg=40); b.rivets(.28,8,.014,(0,0,-.405),'steel'); b.lathe([(0,0),(.07,0),(.055,.04),(.075,.07),(.05,.10),(0,.10)],(0,0,-.39),'copper',seg=24)
    b.gear(.15,16,.03,(0,0,-.355),spokes=0); arc=[(0,.47*math.sin(rad(a)),.02-.40*math.cos(rad(a))) for a in range(-92,93,8)]; b.tube(arc,.026,'brass',10,2)
    for s in(-1,1): b.cyl(.05,.07,(0,s*.455,.02),'brass','y',18); b.cyl(.030,.10,(0,s*.465,.02),'steel','y',14)
    m=P('part1_glass'); m.push((0,0,.02)); m.ring(.425,.365,.07,m='brass',axis='x',seg=56,bev=.014); m.ring(.38,.355,.085,m='copper',axis='x',seg=48); m.lathe([(0,.012),(.2,.016),(.366,.030),(.366,0),(0,0)],m='mirror',axis='x',seg=48); m.lathe([(0,-.05),(.18,-.045),(.365,-.02),(.365,0),(0,0)],m='brass',axis='x',seg=40)
    for i in range(12): a=rad(30*i); m.sphere(.014,(.036,.396*math.cos(a),.396*math.sin(a)),'steel',8)
    for a in(45,135,225,315): m.box((.05,.06,.045),(.022,.385*math.cos(rad(a)),.385*math.sin(rad(a))),'copper',(a,0,0),bev=.008)
    m.cyl(.035,.05,(-.065,0,0),'iron','x',16); m.stack.pop()
def sunpot():
    b=P('body'); b.box((1,1,.14),(0,0,-.43),'stone',bev=.03); [b.box((.18,.18,.62),(x,y,-.10),'stone',bev=.03,taper=(.8,.8),tint=random.uniform(.85,1)) for x in(-.38,.38) for y in(-.38,.38)]
    b.cyl(.27,.34,(0,0,-.20),'copper',seg=36); [b.ring(.29,.25,.045,(0,0,z),'brass',seg=36) for z in(-.35,-.06)]; [port(b,(s*.465,0,-.2),'x') for s in(-1,1)]; [port(b,(0,s*.465,-.2),'y') for s in(-1,1)]; [b.cyl(.075,.24,(s*.34,0,-.2),'iron','x',18) for s in(-1,1)]; [b.cyl(.075,.24,(0,s*.34,-.2),'iron','y',18) for s in(-1,1)]
    pr=[(.0,-.02),(.22,.0),(.42,.09),(.60,.24),(.74,.44),(.80,.60)]; b.lathe(pr+[(.77,.60),(.70,.45),(.56,.27),(.40,.13),(.20,.05),(0,.04)],(0,0,.02),'copper',seg=56)
    b.ring(.845,.765,.07,(0,0,.625),'brass',seg=64,bev=.016); b.rivets(.805,24,.017,(0,0,.66),'steel'); [b.ring(r+.012,r-.02,.035,(0,0,z),'brass',seg=56) for r,z in((.50,.17),(.70,.38))]
    for i in range(8): # ribs with a little polished shaving mirror on every other rim post
        a=22.5+45*i; b.push((0,0,.02),(0,0,a)); b.tube([(.30,0,.0),(.46,0,.09),(.64,0,.24),(.775,0,.43),(.835,0,.58)],.020,'iron',8,4); b.box((.05,.09,.11),(.83,0,.61),'brass',bev=.012); b.stack.pop()
    b.tube([(.20,.20,-.3),(.36,.36,.0),(.52,.52,.30),(.56,.56,.52)],.030,'copper',12); b.cyl(.05,.10,(.56,.56,.55),'brass'); b.cyl(.695,.02,(0,0,.52),'water',seg=48)
    w=P('part1_glow'); w.lathe([(0,.012),(.45,.008),(.64,0),(0,0)],(0,0,.60),'sunglow',seg=48)
def steam_pipe():
    b=P('body'); b.sphere(.235,m='copper',seg=36); [b.torus(.236,.014,m='brass',axis=a,seg=36,ms=8) for a in 'xyz']
    for ax,s in[(a,s) for a in 'xyz' for s in(-1,1)]:
        at=lambda d:tuple(s*d if 'xyz'[i]==ax else 0 for i in range(3)); b.cyl(.135,.24,at(.32),'copper',ax,24); b.ring(.205,.10,.045,at(.476),'brass',ax,28); b.ring(.165,.13,.03,at(.25),'iron',ax,24); b.cyl(.105,.012,at(.488),'dark',ax,20)
        b.push(at(.452)); [b.sphere(.016,tuple(0 if 'xyz'[j]==ax else .172*(math.cos if j==('xyz'.index(ax)+1)%3 else math.sin)(rad(60*k)) for j in range(3)),'steel',8) for k in range(6)]; b.stack.pop()
    b.push((.13,-.13,.13)); b.cyl(.045,.05,rot=(45,35,0),m='brass'); b.sphere(.04,(.02,-.02,.02),'glass',16); b.stack.pop()
def pump():
    b=P('body'); b.lathe([(.30,0),(.47,0),(.49,.03),(.49,.13),(.46,.16),(.30,.16),(.30,0)],(0,0,-.5),'stone',seg=20); b.cyl(.31,.10,(0,0,-.42),'pine',seg=24); b.lathe([(0,0),(.22,0),(.22,.03),(.17,.06),(.155,.12),(.155,.62),(.19,.66),(.19,.70),(.10,.72),(0,.72)],(0,0,-.37),'copper',seg=36); [b.ring(.185,.14,.04,(0,0,z),'brass',seg=32) for z in(-.22,.05,.22)]; b.rivets(.20,8,.014,(0,0,-.335),'steel')
    b.tube([(.10,0,.12),(.30,0,.15),(.47,0,.13),(.56,0,.05),(.57,0,-.05)],.062,'copper',16,4); b.ring(.085,.05,.04,(.572,0,-.06),'brass',seg=24); b.box((.10,.05,.44),(-.20,0,.42),'iron',bev=.012); [b.box((.10,.02,.30),(-.21,s*.045,.52),'iron',bev=.008) for s in(-1,1)]; b.cyl(.022,.14,(-.21,0,.60),'steel','y',14)
    s=P('spin_shaft'); s.push((0,0,-.2)); s.stack.pop(); q=P('drive'); [port(q,(0,s*.465,-.2),'y') for s in(-1,1)]; [q.cyl(.07,.28,(0,s*.32,-.2),'iron','y',18) for s in(-1,1)]; [q.box((.20,.05,.26),(0,s*.43,-.30),'oak',bev=.012) for s in(-1,1)]
    a=P('part1_arm'); a.cyl(.030,.52,(0,0,.18),'steel',seg=16); a.box((.09,.075,.09),(0,0,.43),'brass',bev=.014); a.tube([(.05,0,.44),(-.22,0,.46),(-.50,0,.42),(-.74,0,.30)],.034,'iron',10,4,flat=.6); a.lathe([(0,-.10),(.032,-.1),(.044,-.03),(.044,.04),(.030,.1),(0,.1)],(-.80,0,.265),'pine','x',18,rot=(0,28,0))
    Part.all.remove(s)
def skylens():
    b=P('body'); b.lathe([(0,-.5),(.44,-.5),(.46,-.47),(.44,-.42),(.32,-.37),(.18,-.34),(0,-.34)],m='stone',seg=36); b.ring(.36,.29,.05,(0,0,-.375),'brass',seg=36); b.rivets(.40,10,.014,(0,0,-.41),'steel')
    for s in(-1,1): b.tube([(-.02,s*.30,-.38),(-.06,s*.43,-.12),(-.05,s*.44,.14),(0,s*.40,.40),(0,s*.36,.49)],.036,'brass',12,4); b.sphere(.05,(-.055,s*.445,.02),'copper',18); b.tube([(-.05,s*.42,.0),(.10,s*.36,.0),(.20,s*.29,.0)],.024,'iron',10)
    b.ring(.43,.33,.07,(0,0,.50),'brass',seg=48,bev=.014); b.lathe([(0,-.06),(.2,-.045),(.335,0),(.2,.05),(0,.065)],(0,0,.50),'glass',seg=44); b.rivets(.38,12,.014,(0,0,.537),'steel')
    b.lathe([(.30,.44),(.33,.44),(.20,.20),(.16,.08),(.13,.08),(.17,.21),(.30,.44)],m='copper',seg=40); b.sphere(.17,(-.02,0,0),'copper',32); b.sphere(.10,(-.0,0,.09),'sunglow',20)
    b.lathe([(.14,.04),(.19,.10),(.29,.20),(.32,.24),(.29,.24),(.17,.12),(.12,.04),(.14,.04)],m='copper',axis='x',seg=40); b.ring(.325,.25,.05,(.25,0,0),'brass','x',44); b.lathe([(0,.29),(.15,.275),(.252,.24),(.252,.23),(0,.22)],m='glass',axis='x',seg=40); b.lathe([(0,.215),(.24,.205),(0,.20)],m='sunglow',axis='x',seg=32); b.rivets(.288,10,.012,(.275,0,0),'steel','x')
def lightlock():
    b=P('body'); b.box((.56,.94,.98),(-.12,0,-.01),'iron',bev=.04); [b.box((.62,.10,.90),(-.12,s*.44,0),'brass',bev=.02) for s in(-1,1)]; [b.box((.635,1.0,.10),(-.12,0,z),'brass',bev=.02) for z in(-.45,.45)]; [b.sphere(.022,(.195,y,z),'steel',10) for y in(-.44,.44) for z in(-.45,-.15,.15,.45)]
    b.ring(.385,.30,.10,(.20,0,0),'brass','x',52,bev=.016); b.ring(.31,.275,.08,(.215,0,0),'copper','x',44); b.cyl(.285,.02,(.18,0,0),'dark','x',36); b.lathe([(0,.05),(.14,.042),(.275,.01),(.275,0),(0,0)],(.20,0,0),'glass','x',40)
    for i in range(8): b.push((.205,0,0),(45*i,0,0)); b.prism([(.09,-.012),(.27,-.075),(.27,.085)],.008,(0,0,0),'steel',axis='x'); b.stack.pop()
    for s in(-1,1): b.box((.10,.12,.30),(.21,s*.40,0),'iron',bev=.02); b.cyl(.026,.24,(.265,s*.40,0),'steel',seg=14)
    b.cyl(.03,.14,(.24,0,-.43),'steel','y',14); b.sphere(.05,(.20,0,.43),'copper',18)
    g=P('part1_glow'); g.lathe([(0,.045),(.14,.036),(.262,.008),(0,.004)],(.262,0,0),'sunglow','x',36)
def ticker():
    b=P('body'); b.box((.42,.42,.12),(0,0,-.44),'stone',bev=.025); b.lathe([(0,0),(.13,0),(.13,.03),(.085,.07),(.06,.12),(.048,.20),(.045,.60),(.06,.64),(.045,.68),(.05,.72),(.085,.76),(0,.76)],(0,0,-.385),'navy',seg=24); [b.torus(.058,.010,(0,0,z),'brass',seg=22,ms=8) for z in(-.17,.24)]; [b.bolt((x,y,-.38),.018,'steel') for x in(-.15,.15) for y in(-.15,.15)]
    b.push((0,0,.5)); b.cyl(.285,.20,m='navy',axis='x',seg=40,bev=.02); [(b.ring(.31,.245,.035,(s*.10,0,0),'brass','x',44),b.cyl(.25,.012,(s*.098,0,0),'white','x',40)) for s in(-1,1)]
    for s in(-1,1):
        for i in range(12): b.push((s*.107,0,0),(30*i,0,0)); b.box((.004,.012 if i%3 else .02,.03 if i%3 else .05),(0,0,.212),'dark',bev=0); b.stack.pop()
    b.cyl(.018,.24,m='brass',axis='x',seg=14); b.stack.pop(); b.lathe([(0,0),(.10,0),(.08,.03),(.03,.05),(.022,.08),(.03,.10),(0,.13)],(0,0,.775),'brass',seg=22)
    h=P('part1_hand'); h.prism([(-.016,-.05),(.016,-.05),(.010,.13),(.028,.15),(0,.215),(-.028,.15),(-.010,.13)],.010,(.118,0,0),'dark','x',bev=.002); h.sphere(.022,(.12,0,0),'brass',12)
    # bundled up: a soft cloth tied under the clock, with ears of loose fabric
    c=P('part2_cloth'); f=lambda u,v:((lambda a,r,z:(r*.74*math.cos(a),r*math.sin(a),z))(2*pi*u,(.385+.012*math.sin(7*2*pi*u+4*v))*max(.02,math.sin(pi*(.08+.92*(1-v)))**.45)*(1+.05*math.sin(5*2*pi*u+9*v)*(v)),.90-.74*v)); c.cloth(f,48,22,'whitecloth',.012,uvscale=(1.6,.7)); c.torus(.088,.022,(0,0,.185),'canvas',seg=24,ms=8); c.cloth(lambda u,v:((lambda a,r:(r*.8*math.cos(a),r*math.sin(a),.18-.14*v))(2*pi*u,.075+.085*v+.016*math.sin(6*2*pi*u)*v)),36,8,'whitecloth',.010); [c.tube([(.07,s*.02,.19),(.13,s*.07,.15),(.12,s*.09,.05)],.016,'canvas',8,4,flat=.5) for s in(-1,1)]; [c.sphere(.03,(.085,0,.19),'canvas',12)]
def brace():
    b=P('body'); b.box((1,1,.14),(0,0,-.43),'stone',bev=.03); b.box((.78,.78,.07),(0,0,-.33),'iron',bev=.018); [b.bolt((x,y,-.29),.034,'steel') for x in(-.31,.31) for y in(-.31,.31)]; b.lathe([(0,0),(.30,0),(.30,.05),(.24,.09),(.225,.94),(.27,.97),(.27,1.03),(.15,1.03),(0,1.0)],(0,0,-.30),'iron',seg=36); [b.ring(.262,.21,.06,(0,0,z),'brass',seg=36) for z in(-.10,.32)]; b.rivets(.27,10,.016,(0,0,.735),'brass')
    for i in range(4): b.push((0,0,-.30),(0,0,45+90*i)); b.prism([(.20,0),(.46,0),(.46,.05),(.22,.42)],.05,m='rust',rot=(90,0,0),bev=.006); b.stack.pop()
    b.box((.20,.22,.24),(.27,0,.20),'brass',bev=.025); b.cyl(.055,.10,(.36,0,.20),'steel','x')
    r=P('part1_ram'); r.cyl(.145,1.62,(0,0,1.0),'steel',seg=30); 
    for i in range(18): r.ring(.158,.14,.022,(0,0,.32+.075*i),'steel',seg=26)
    r.lathe([(.14,0),(.24,.06),(.30,.10),(0,.10)],(0,0,1.66),'iron',seg=30); r.box((1.2,1.2,.10),(0,0,1.85),'iron',bev=.025); r.box((1.12,.16,.09),(0,0,1.77),'oak',bev=.015); r.box((.16,1.12,.09),(0,0,1.77),'oak',bev=.015); [r.bolt((x,y,1.90),.03,'steel') for x in(-.5,.5) for y in(-.5,.5)]; [r.box((.10,.10,.12),(x,y,1.89),'brass',bev=.02) for x in(-.57,.57) for y in(-.57,.57)]
    w=P('part2_wheel'); w.torus(.36,.036,(.03,0,0),'rust','x',44,12); w.cyl(.07,.16,(.02,0,0),'brass','x',22); [w.box((.04,.05,.66),(.03,0,0),'rust',(45*i,0,0),bev=.012) for i in range(4)]; w.cyl(.026,.16,(.10,.36,0),'pine','x',14); w.bolt((.11,0,0),.03,'steel','x')
# ---- act 6, the axle
def coil(p,r0,r1,turns,x,w,m='steel',col=None,t=.012):
    """flat clock spring, wound in the plane across X"""
    n=int(turns*26); f=lambda u,v:((lambda a,r:(x+w*(v-.5),r*math.cos(a),r*math.sin(a)))(2*pi*turns*u,r0+(r1-r0)*u)); p.cloth(f,n,2,m,t,uvscale=(turns*1.4,.2))
def drum(name,body,ring,worn):
    def f():
        b=P('body'); b.box((1,1,.14),(0,0,-.43),'stone',bev=.03)
        for s in(-1,1):
            b.push((0,s*.45,0)); b.prism([(-.42,-.37),(.42,-.37),(.36,.0),(.25,.27),(.0,.37),(-.25,.27),(-.36,.0)],.075,m='iron',rot=(90,0,0),bev=.012); b.prism([(-.30,-.30),(.30,-.30),(.24,-.02),(.16,.18),(0,.25),(-.16,.18),(-.24,-.02)],.085,m='rust' if worn else 'navy',rot=(90,0,0),bev=.006); [b.bolt((x,s*.045,-.33),.020,'steel','y') for x in(-.34,.34)]; b.stack.pop()
        [port(b,(s*.465,0,0),'x') for s in(-1,1)]; [b.box((.06,.86,.10),(s*.43,0,-.31),'oak',bev=.014) for s in(-1,1)]; [b.box((.07,.10,.40),(s*.43,0,-.16),'iron',bev=.01) for s in(-1,1)]
        r=P('spin_drum'); rod(r,.94,.07); [r.ring(.405,.36,.05,(x,0,0),ring,'x',48) for x in(-.32,.32)]; r.ring(.385,.345,.10,(0,0,0),ring,'x',48); coil(r,.08,.355,7 if not worn else 5,-.17,.20,body); coil(r,.08,.355,7 if not worn else 5,.17,.20,body)
        for i in range(6): r.push(rot=(60*i,0,0)); r.box((.70,.045,.05),(0,0,.378),ring,bev=.010); [r.sphere(.014,(x,0,.405),'steel',8) for x in(-.32,0,.32)]; r.stack.pop()
        for x in(-.32,.32):
            for i in range(3): r.push((x,0,0),(60*i,0,0)); r.box((.035,.055,.74),(0,0,0),ring,bev=.008); r.stack.pop()
        if worn: # splints: somebody has been keeping this one going
            for i,x in((1,-.16),(4,.12)): r.push(rot=(60*i,0,0)); [r.torus(.045,.009,(x+.022*j,0,.378),'whitecloth','x',14,6) for j in range(4)]; r.box((.16,.03,.02),(x+.03,0,.410),'pine',bev=.004); r.stack.pop()
    return f
def lock(name,glow,dial):
    def f():
        b=P('body'); b.box((.94,.94,.14),(0,0,-.43),'stone',bev=.03)
        for s in(-1,1): b.box((.72,.10,.86),(0,s*.37,.05),'iron',bev=.02); b.box((.60,.03,.70),(0,s*.43,.05),'navy',bev=.01); [b.box((.76,.13,.07),(0,s*.37,z),'brass',bev=.012) for z in(-.33,.44)]; [b.bolt((x,s*.445,z),.018,'steel','y') for x in(-.24,.24) for z in(-.22,.32)]; port(b,(0,s*.465,0),'y')
        b.box((.74,.86,.08),(0,0,.50),'brass',bev=.016); b.ring(.20,.15,.03,(0,0,.545),'copper',seg=36); [port(b,(s*.465,0,0),'x') for s in(-1,1)]; [b.box((.06,.66,.10),(s*.40,0,-.30),'oak',bev=.012) for s in(-1,1)]; [b.box((.05,.09,.34),(s*.42,0,-.16),'iron',bev=.01) for s in(-1,1)]
        b.push((.375,.37,.17)); b.ring(.115,.09,.04,m='brass',axis='x',seg=32); b.cyl(.092,.02,m='white',axis='x',seg=32); [(b.push(rot=(30*i,0,0)),b.box((.006,.008,.022),(.012,0,.072),'dark',bev=0),b.stack.pop()) for i in range(12)]
        b.box((.006,.010,.07),(.016,0,.028),'dark',(0,0,0) if dial else (55,0,0),bev=0); b.cyl(.012,.03,m='brass',axis='x',seg=12); b.stack.pop()
        g=P('spin_gear'); g.gear(.30,9,.18,axis='x',m='brass',hubm='copper',spokes=5,hub=.09); rod(g,.94,.06); g.rivets(.215,10,.012,(.095,0,0),'steel','x')
        l=P('part2_lamp'); l.box((.20,.60,.06),(0,0,.57),'brass',bev=.014); [(l.sphere(.075,(0,y,.60),glow,22,lo=0),l.ring(.09,.07,.03,(0,y,.60),'copper',seg=24)) for y in(-.19,0,.19)]
    return f
def springhead():
    b=P('body'); b.lathe([(0,-.5),(.47,-.5),(.49,-.47),(.49,-.40),(.44,-.36),(.30,-.33),(.18,-.28),(0,-.28)],m='iron',seg=48); b.ring(.455,.40,.03,(0,0,-.375),'brass',seg=48); b.rivets(.425,20,.013,(0,0,-.358),'steel'); b.lathe([(0,0),(.16,0),(.15,.06),(.13,.10),(.13,.52),(.17,.58),(.22,.62),(0,.62)],(0,0,-.30),'brass',seg=36)
    for i in range(7): b.push((0,0,-.18+.055*i)); b.lathe([(.13,-.02),(.205-.004*i,-.016),(.212-.004*i,0),(.205-.004*i,.016),(.13,.02)],m='steel' if i%2 else 'copper',seg=40); b.stack.pop()
    for i in range(5): b.push(rot=(0,0,72*i+36)); b.tube([(.40,0,-.38),(.36,0,-.10),(.30,0,.16),(.24,0,.34)],.024,'iron',10,4); b.sphere(.03,(.40,0,-.36),'brass',14); b.stack.pop()
    b.lathe([(0,0),(.36,0),(.40,.03),(.40,.07),(.36,.10),(0,.10)],(0,0,.34),'brass',seg=56); b.gear(.41,40,.04,(0,0,.39),m='copper',spokes=0)
    r=P('part1_handles'); r.push(rot=(0,90,0)) # its own axis is X; the game stands it upright
    r.lathe([(0,-.05),(.15,-.05),(.16,-.02),(.12,.03),(.06,.06),(0,.07)],m='brass',seg=36); r.sphere(.04,(0,0,.07),'copper',18)
    for i in range(5): # five grips, one for each region, each bound in its own cloth
        r.push(rot=(0,0,72*i)); r.box((.26,.05,.030),(.24,0,-.01),'iron',bev=.010); r.cyl(.034,.05,(.37,0,.0),'brass'); r.lathe([(0,0),(.026,0),(.036,.05),(.034,.12),(.022,.165),(0,.17)],(.37,0,.02),'pine',seg=18); [r.torus(.036,.006,(.37,0,.055+.014*j),('redsail','whitecloth','navycloth','leather','canvas')[i],seg=18,ms=6) for j in range(4)]; r.box((.05,.022,.012),(.18,0,.014),'cyanglow',bev=.003); r.stack.pop()
    r.stack.pop()
A=dict(oldspring=drum('oldspring','steel','brass',False),pulse=drum('pulse','rust','copper',True),speedlock=lock('speedlock','cyanglow',True),steadylock=lock('steadylock','sunglow',False),springhead=springhead,mirror=mirror,sunpot=sunpot,steam_pipe=steam_pipe,pump=pump,skylens=skylens,lightlock=lightlock,ticker=ticker,brace=brace,cart=cart,depot=depot,signal=signal,streetlamp=streetlamp,sunlamp=sunlamp,brake=brake,chained=chained,crusher=crusher,gripper=gripper,sunfire=sunfire,bigclaw=bigclaw,winder=winder,fan=fan,flywheel=flywheel,spinlamp=spinlamp,mast=mast,winch=winch,recorder=recorder,lockbox=lockbox,signpost=signpost,shaft=shaft_,cog=cog,big_cog=big_cog,gearbox=gearbox,crank=crank,waterwheel=waterwheel,windmill=windmill,steam_engine=steam_engine,belt=belt,chest=chest,funnel=funnel,splitter=splitter,sorter=sorter,lift=lift,trade_box=trade_box,furnace=furnace,millstone=millstone,press=press,drill=drill,assembler=assembler,turret=turret)
if __name__=='__main__':
    for n in sys.argv[1:]: new(n); A[n](); machine('game',n,ao=.3,ground=False)

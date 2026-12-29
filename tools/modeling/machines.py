"""Machines. 1 cell = 1 m. Power shafts run along X unless noted. Moving parts are separate nodes whose extras say how they move:
motion='spin'|'slide'|'scroll'|'swing', axis (glTF axes), ratio (turns per input turn) or range."""
import sys; from lib import *
F='machines'
def mv(p,motion,axis,ratio=1,**k): p.info.update(motion=motion,axis=axis,ratio=ratio,**k); return p
def shaft(p,L,r=.06,at=(0,0,0),axis='x',m='oak',caps=True):
    p.push(at); q=[(r*math.cos(pi/4*i+pi/8),r*math.sin(pi/4*i+pi/8)) for i in range(8)]; p.prism(q,L,m=m,axis=axis,bev=.004,grain=2)
    if caps:
        d={'x':(1,0,0),'y':(0,1,0),'z':(0,0,1)}[axis]
        for s in(-1,1): p.ring(r*1.18,r*.6,.05,tuple(c*s*(L/2-.03) for c in d),'brass',axis,20)
    p.stack.pop()
def bearing(p,at,r=.06,post=None,m='iron'):
    x,y,z=at; p.ring(r*2.0,r*1.22,.10,at,'brass','x',24); p.box((.12,r*5,r*1.4),(x,y,z-r*2.1),m,bev=.015)
    for d in(-1,1): p.bolt((x,y+d*r*2,z-r*1.4),.016,'steel')
    if post: p.box((.14,.16,z-r*2.6),(x,y,(z-r*2.6)/2),'oak',bev=.02); 
def frame(p,w,d,h,t=.10,m='oak',cross=True):
    for x in(-1,1):
        for y in(-1,1): p.box((t,t,h),(x*(w-t)/2,y*(d-t)/2,h/2),m,bev=.014); p.box((t*1.25,t*1.25,.05),(x*(w-t)/2,y*(d-t)/2,.025),'iron',bev=.01)
        p.box((t*.8,d-t*1.2,t*.8),(x*(w-t)/2,0,h*.22),m); p.box((t*.9,d,t*.9),(x*(w-t)/2,0,h-t*.45),m)
    for y in(-1,1): p.box((w-t*1.2,t*.8,t*.8),(0,y*(d-t)/2,h*.3),m); p.box((w,t*.9,t*.9),(0,y*(d-t)/2,h-t*.45),m)
def hand_crank():
    b=Part('base'); b.box((.46,.52,.08),(0,0,.04),'oak',bev=.016); b.box((.16,.30,.78),(0,0,.42),'oak',bev=.03,taper=(.9,.7)); b.box((.2,.34,.06),(0,0,.13),'iron'); bearing(b,(0,0,.88)); b.box((.14,.05,.46),(0,.2,.3),'oak',(28,0,0)); b.box((.14,.05,.46),(0,-.2,.3),'oak',(-28,0,0))
    c=mv(Part('crank',at=(0,0,.88)),'spin','x'); shaft(c,1.0,at=(0,0,0)) ; c.cyl(.09,.07,(-.36,0,0),'brass','x'); c.box((.05,.075,.38),(-.36,0,-.17),'iron',bev=.015); c.cyl(.03,.24,(-.46,0,-.33),'steel','x'); c.lathe([(0,-.1),(.03,-.1),(.042,-.05),(.045,.04),(.03,.1),(0,.1)],(-.52,0,-.33),'pine','x',16); c.gear(.13,12,.05,(.2,0,0),axis='x',spokes=0)
    machine(F,'hand_crank')
def water_wheel():
    b=Part('base'); R=1.5; Z=1.72
    for x in(-.66,.66):
        for d in(-1,1): b.box((.15,.17,2.0),(x,d*.52,.84),'oak',(d*32,0,0),bev=.02)
        b.box((.17,1.7,.15),(x,0,.28),'oak'); b.box((.22,.42,.12),(x,0,Z-.15),'iron'); b.ring(.15,.085,.13,(x,0,Z),'brass','x'); 
        for d in(-1,1): b.box((.24,.30,.09),(x,d*1.03,.045),'stone',bev=.02); b.bolt((x,d*.15,Z-.09),.022,'steel')
    w=mv(Part('wheel',at=(0,0,Z)),'spin','x'); shaft(w,1.9,.085); n=12
    for x in(-.40,.40):
        w.lathe([(.98*R*.93,-.03),(.98*R,-.03),(.98*R,.03),(.98*R*.93,.03),(.98*R*.93,-.03)],(x,0,0),'pine','x',48); w.ring(R*.62,R*.56,.055,(x,0,0),'oak','x',36); w.ring(.26,.07,.09,(x,0,0),'iron','x',24); w.ring(R*.985+.012,R*.96,.022,(x,0,0),'iron','x',48)
        for i in range(8): a=45*i+11; w.box((.06,.085,R*.80),(x,-math.sin(rad(a))*R*.53,math.cos(rad(a))*R*.53),'oak',(a,0,0),bev=.012); w.bolt((x+.03*(1 if x>0 else -1),-math.sin(rad(a))*R*.59,math.cos(rad(a))*R*.59),.018,'steel','x')
    for i in range(16):
        a=22.5*i; w.push((0,0,0),(a,0,0)); w.box((.86,.04,.30),(0,-.02,R*.94),'driftwood',(16,0,0),bev=.01); w.box((.86,.17,.035),(0,.055,R*.82),'driftwood',bev=.008); w.box((.05,.05,.12),(-.2,.04,R*.86),'iron',bev=.006); w.box((.05,.05,.12),(.2,.04,R*.86),'iron',bev=.006); w.stack.pop()
    machine(F,'water_wheel')
def shaft_():
    s=mv(Part('shaft'),'spin','x'); shaft(s,1.0); s.ring(.078,.05,.03,m='iron',axis='x'); machine(F,'shaft',ground=False)
def gear_small(): g=mv(Part('gear'),'spin','x'); g.gear(.5,12,.16,axis='x',m='pine',hubm='brass',spokes=4); g.ring(.40,.34,.18,m='iron',axis='x',seg=36); shaft(g,1.0); machine(F,'gear_small',ground=False)
def gear_large(): g=mv(Part('gear'),'spin','x'); g.gear(1.0,24,.16,axis='x',m='pine',hubm='brass',spokes=6,hub=.2); g.ring(.86,.80,.18,m='iron',axis='x',seg=48); shaft(g,1.0); machine(F,'gear_large',ground=False)
def bevel(p,at,rot,R=.23):
    p.push(at,rot); n=14; p.lathe([(0,0),(R*.95,0),(R,.02),(R*.62,.12),(R*.3,.13),(0,.13)],m='brass',seg=28)
    for i in range(n): p.push((0,0,0),(0,0,360/n*i)); p.box((.13,.034,.05),(R*.83,0,.075),'brass',(0,42,0),bev=.007,seg=1); p.stack.pop()
    p.stack.pop()
def gearbox():
    b=Part('case'); t=.09
    for x in(-1,1):
        for y in(-1,1):
            b.box((t,t,.96),(x*.435,y*.435,.5),'oak',bev=.014)
            for z in(.03,.97): b.box((.13,.13,.10),(x*.425,y*.425,.05 if z<.5 else .95),'brass',bev=.015)
    for z in(.06,.94):
        for d in(-1,1): b.box((.8,t,t),(0,d*.435,z),'oak'); b.box((t,.8,t),(d*.435,0,z),'oak')
    b.box((.82,.82,.04),(0,0,.05),'iron'); 
    for s in(-1,1): b.box((.05,.8,.10),(s*.44,0,.38),'oak'); b.ring(.13,.075,.09,(s*.45,0,.5),'brass','x'); b.box((.8,.05,.10),(0,s*.44,.38),'oak'); b.ring(.13,.075,.09,(0,s*.45,.5),'brass','y')
    x=mv(Part('shaft_x',at=(0,0,.5)),'spin','x'); shaft(x,1.0); bevel(x,(-.27,0,0),(0,90,0)); 
    y=mv(Part('shaft_y',at=(0,0,.5)),'spin','z',1); y.cyl(.06,.40,(0,-.30,0),'oak','y',8); bevel(y,(0,-.27,0),(-90,0,0)); y.ring(.071,.04,.05,(0,-.47,0),'brass','y'); machine(F,'gearbox')
def millstone():
    b=Part('base'); frame(b,.96,.96,.46); b.cyl(.44,.05,(0,0,.44),'oak',seg=36); b.lathe([(.40,0),(.455,0),(.47,.10),(.455,.20),(.42,.20),(.42,.03),(.40,.03),(.40,0)],(0,0,.46),'pine',seg=24); b.ring(.476,.45,.03,(0,0,.52),'iron',seg=36); b.cyl(.37,.15,(0,0,.54),'millstone',seg=40)
    b.box((.18,.20,.05),(0,-.53,.50),'pine',(18,0,0)); 
    for x in(-.09,.09): b.box((.02,.2,.10),(x,-.53,.53),'pine',(18,0,0))
    s=mv(Part('stone',at=(0,0,.70)),'spin','y'); s.lathe([(.07,-.08),(.35,-.08),(.37,-.06),(.37,.07),(.35,.09),(.12,.075),(.07,.04),(.07,-.08)],m='millstone',seg=40)
    for i in range(10): a=36*i; s.box((.22,.022,.02),(.23*math.cos(rad(a)),.23*math.sin(rad(a)),.082),'stone',(0,3,a+22),bev=.004,tint=.6)
    s.ring(.385,.36,.035,(0,0,0),'iron',seg=40); s.box((.42,.05,.035),(0,0,.09),'iron'); s.cyl(.045,.62,(0,0,.12),'iron'); s.cyl(.03,.20,(.28,0,.18),'pine'); s.cyl(.05,.05,(0,0,.44),'brass')
    machine(F,'millstone')
def belt():
    b=Part('frame')
    for d in(-1,1):
        b.box((1.0,.07,.14),(0,d*.42,.40),'oak',bev=.012); b.box((.10,.10,.34),(0,d*.42,.17),'oak',bev=.014); b.box((.14,.14,.04),(0,d*.42,.02),'iron',bev=.01)
        for x in(-.25,.25): b.ring(.055,.03,.03,(x,d*.465,.40),'brass','y',20); b.box((.07,.012,.14),(x*1.75,d*.458,.40),'iron',bev=.004)
    b.box((.08,.80,.07),(0,0,.16),'oak')
    for x in(-.25,.25): r=mv(Part(f'roller{1 if x<0 else 2}',at=(x,0,.40)),'spin','z',4); r.cyl(.06,.76,m='pine',axis='y',seg=16); r.cyl(.028,.94,m='steel',axis='y',seg=12); r.ring(.066,.04,.03,(0,.3,0),'iron','y',18); r.ring(.066,.04,.03,(0,-.3,0),'iron','y',18)
    t=mv(Part('belt',at=(0,0,.475)),'scroll','x',1); t.cloth(lambda u,v:(u-.5,(v-.5)*.74,0),10,4,'leather',.02,uvscale=(1/2.2,.74/2.2)); 
    for i in range(5): t.box((.028,.70,.012),(-.4+.2*i,0,.014),'oak',bev=.004)
    machine(F,'belt')
def hopper():
    b=Part('body'); 
    for x in(-1,1):
        for y in(-1,1): b.box((.08,.08,.86),(x*.455,y*.455,.43),'oak',bev=.012)
    for i,(rx,ry,x,y) in enumerate(((0,1,1,0),(0,-1,-1,0),(1,0,0,1),(1,0,0,-1))): pass
    P_=lambda s,z:[V((-s,-s,z)),V((s,-s,z)),V((s,s,z)),V((-s,s,z))]
    lo,hi=P_(.13,.34),P_(.41,.88)
    for i in range(4):
        a,b_,c,d=lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i]; b.cloth(lambda u,v:(a*(1-u)+b_*u)*(1-v)+(d*(1-u)+c*u)*v,4,4,'pine',.03,uvscale=(1.,.7))
        for t in(.35,.9): p=(a*(1-t)+d*t);q=(b_*(1-t)+c*t); n=(p+q)/2; n.z=0; n.normalize(); b.box(((q-p).length+.03,.03,.05),(p+q)/2+n*.02,'iron',(0,0,90*i),bev=.006)
    for i in range(4): a=90*i; m=(hi[i]+hi[(i+1)%4])/2; b.box((1.0,.08,.09),m,'oak',(0,0,a),bev=.014)
    b.box((.30,.30,.10),(0,0,.31),'brass',bev=.02); b.lathe([(.12,-.14),(.145,-.14),(.13,.0),(.10,.0),(.12,-.14)],(0,0,.27),'brass'); 
    for x in(-1,1): b.box((.06,.86,.06),(x*.455,0,.30),'oak'); b.box((.34,.05,.05),(x*.30,0,.30),'iron')
    g=mv(Part('gate',at=(0,0,.24)),'slide','x',range=.16); g.box((.32,.18,.02),(.04,0,0),'steel',bev=.005); g.torus(.04,.009,(.24,0,0),'brass',seg=18,ms=8); machine(F,'hopper')
def pump():
    b=Part('base'); b.box((.9,.9,.10),(0,0,.05),'stone',bev=.025); b.cyl(.22,.62,(0,.12,.40),'brass',seg=32); 
    for z in(.12,.40,.69): b.ring(.245,.2,.05,(0,.12,z),'copper',seg=32); b.rivets(.245,10,.012,(0,.12,z),'steel')
    b.lathe([(.22,0),(.18,.07),(.07,.10),(.05,.10)],(0,.12,.70),'brass',seg=32); b.tube([(0,-.08,.56),(0,-.24,.56),(0,-.36,.50),(0,-.38,.36)],.065,'copper',16); b.ring(.09,.06,.04,(0,-.38,.34),'brass'); b.ring(.10,.05,.04,(0,-.11,.56),'brass','y')
    for x in(-.32,.32): b.box((.09,.12,1.02),(x,.12,.61),'oak',bev=.014); 
    b.box((.78,.10,.09),(0,.12,1.14),'oak'); bearing(b,(-.32,.12,1.0),.045); bearing(b,(.32,.12,1.0),.045)
    c=mv(Part('crankshaft',at=(0,.12,1.0)),'spin','x'); shaft(c,1.0,.045); c.cyl(.14,.05,(-.06,0,0),'iron','x'); c.cyl(.14,.05,(.06,0,0),'iron','x'); c.cyl(.03,.14,(0,0,.08),'steel','x')
    p=mv(Part('piston',at=(0,.12,.80)),'slide','y',range=.16); p.cyl(.035,.34,(0,0,.05),'steel'); p.cyl(.06,.05,(0,0,-.02),'brass'); machine(F,'pump')
def sluice_gate():
    b=Part('frame'); 
    for x in(-1,1): b.box((.20,.42,.80),(x*.62,0,.40),'stone',bev=.03); b.box((.14,.18,1.3),(x*.55,0,1.15),'oak',bev=.02); b.box((.05,.10,1.7),(x*.47,0,.9),'iron',bev=.008)
    b.box((1.4,.24,.18),(0,0,1.84),'oak',bev=.025); b.box((1.44,.42,.14),(0,0,.07),'stone',bev=.03); b.box((.3,.26,.06),(0,0,1.95),'brass')
    g=mv(Part('gate',at=(0,0,.14)),'slide','y',range=.7)
    for i in range(5): g.box((.176,.07,.80),(-.36+.18*i,0,.40),'driftwood',bev=.01,tint=random.uniform(.75,1))
    for z in(.14,.62): g.box((.90,.10,.07),(0,0,z),'iron')
    g.cyl(.035,1.2,(0,0,1.35),'steel'); g.spring(.038,.007,1.1,22,(0,0,1.33),'steel',seg=5)
    w=mv(Part('handwheel',at=(0,0,2.03)),'spin','y'); w.torus(.24,.022,m='brass',seg=36); w.cyl(.06,.07,m='brass'); [w.box((.44,.03,.022),m='brass',rot=(0,0,60*i)) for i in range(3)]; w.cyl(.018,.09,(.24,0,.05),'pine'); machine(F,'sluice_gate')
def windmill():
    b=Part('base'); 
    for a in range(4): t=rad(45+90*a); b.box((.14,.14,3.3),(.52*math.cos(t),.52*math.sin(t),1.6),'oak',(math.sin(t)*12*1,-math.cos(t)*12,0),bev=.02); b.box((.30,.30,.12),(.92*math.cos(t),.92*math.sin(t),.06),'stone',bev=.03)
    for z,s in((.7,.70),(1.7,.50),(2.6,.32)):
        for d in(-1,1): b.box((s*2+.1,.08,.10),(0,d*s,z),'oak'); b.box((.08,s*2+.1,.10),(d*s,0,z),'oak')
    b.box((.62,.62,.12),(0,0,3.2),'oak'); b.cyl(.2,.10,(0,0,3.3),'iron'); b.box((.92,.40,.40),(.05,0,3.56),'pine',bev=.05); b.box((1.0,.46,.07),(.05,0,3.79),'oak'); 
    v=b; v.box((.9,.03,.07),(.9,0,3.6),'oak'); v.cloth(lambda u,q:(1.1+.55*u,.03*math.sin(4*u),3.36+.50*q*(1-.25*u)+.06*u),8,5,'redsail',.012)
    r=mv(Part('rotor',at=(-.50,0,3.56)),'spin','x'); r.cyl(.05,.5,(.05,0,0),'steel','x'); r.lathe([(0,-.12),(.05,-.12),(.17,-.02),(.19,.08),(.17,.12),(0,.12)],(-.06,0,0),'brass','x',28); r.rivets(.178,10,.014,(.02,0,0),'steel','x')
    for i in range(6):
        r.push((-.04,0,0),(60*i,0,0)); r.box((.06,.075,1.65),(0,0,.86),'pine',bev=.012,taper=(.6,.6)); r.cloth(lambda u,v:(.03+.12*math.sin(pi*v)*(.4+.6*u),.02+(.18+.42*u)*v*(1-.12*math.sin(pi*u)),.34+1.26*u),12,7,'canvas' if i%2 else 'redsail',.010,uvscale=(.8,.35)); r.tube([(.03,.6,1.60),(.05,.30,.5),(0,.05,.25)],.008,'canvas',6); r.stack.pop()
    s=mv(Part('drive',at=(0,0,1.6)),'spin','y'); s.cyl(.045,3.2,m='iron'); s.gear(.22,14,.07,(0,0,-1.2),axis='z',m='brass'); machine(F,'windmill')
def flywheel():
    b=Part('base'); b.box((1.0,1.5,.14),(0,0,.07),'stone',bev=.03)
    for x in(-.36,.36):
        for d in(-1,1): b.box((.13,.14,1.22),(x,d*.24,.70),'iron',(d*20,0,0),bev=.018)
        b.ring(.15,.08,.14,(x,0,1.24),'brass','x'); b.box((.15,.34,.10),(x,0,1.12),'iron')
    w=mv(Part('wheel',at=(0,0,1.24)),'spin','x'); shaft(w,1.0,.07,m='steel'); w.ring(1.0,.80,.24,m='iron',axis='x',seg=64,bev=.03); w.ring(1.012,.99,.10,m='brass',axis='x',seg=64); w.ring(.80,.76,.12,m='brass',axis='x',seg=48); w.ring(.22,.06,.28,m='brass',axis='x',seg=32)
    for i in range(6): a=60*i; w.tube([(0,-math.sin(rad(a))*.18,math.cos(rad(a))*.18),(0,-math.sin(rad(a+9))*.5,math.cos(rad(a+9))*.5),(0,-math.sin(rad(a))*.80,math.cos(rad(a))*.80)],.05,'iron',12,8)
    w.rivets(.9,12,.028,(.12,0,0),'steel','x'); w.rivets(.9,12,.028,(-.12,0,0),'steel','x'); machine(F,'flywheel')
def pulley():
    b=Part('bracket'); b.box((.5,.3,.07),(0,0,.965),'oak'); 
    for x in(-.12,.12): b.box((.035,.12,.46),(x,0,.72),'iron',bev=.01); b.bolt((x*1.15,0,.56),.024,'steel','x')
    w=mv(Part('wheel',at=(0,0,.56)),'spin','x'); w.lathe([(.05,-.07),(.26,-.07),(.27,-.055),(.22,-.02),(.215,0),(.22,.02),(.27,.055),(.26,.07),(.05,.07),(.05,-.07)],m='pine',axis='x',seg=36); w.ring(.08,.02,.17,m='brass',axis='x'); w.rivets(.16,6,.014,(.07,0,0),'brass','x')
    r=Part('rope'); r.tube([(0,-.235,0)]+[(0,-.235*math.cos(rad(a)),.56+.235*math.sin(rad(a))) for a in range(0,181,15)]+[(0,.235,0)],.018,'canvas',8,2); machine(F,'pulley',ground=False)
def elevator():
    b=Part('frame'); 
    for x in(-1,1):
        b.box((.14,.18,3.2),(x*.92,0,1.6),'oak',bev=.02); b.box((.05,.08,3.1),(x*.83,0,1.6),'steel',bev=.008); b.box((.26,.6,.12),(x*.92,0,.06),'stone',bev=.03)
    b.box((2.1,.24,.18),(0,0,3.28),'oak',bev=.025)
    w=mv(Part('drum',at=(0,0,3.02)),'spin','x'); shaft(w,1.6,.05); w.lathe([(.05,-.26),(.17,-.26),(.17,-.22),(.12,-.20),(.12,.20),(.17,.22),(.17,.26),(.05,.26)],m='pine',axis='x'); w.gear(.2,14,.06,(.55,0,0),axis='x'); w.spring(.125,.014,.36,11,m='canvas',axis='x',seg=6)
    p=mv(Part('platform',at=(0,0,.16)),'slide','y',range=2.2)
    for i in range(8): p.box((1.5,.166,.05),(0,-.60+.171*i,0),'pine',bev=.008,tint=random.uniform(.75,1))
    for x in(-.6,.6): p.box((.09,1.4,.07),(x,0,-.055),'oak')
    for x in(-1,1): p.box((.06,.2,.9),(x*.76,0,.42),'iron',bev=.012); p.tube([(x*.76,0,.86),(x*.3,0,1.35),(0,0,1.55)],.02,'canvas',8,1); p.box((.05,1.36,.05),(x*.72,0,.45),'oak'); p.box((.05,.05,.45),(x*.72,.64,.22),'oak'); p.box((.05,.05,.45),(x*.72,-.64,.22),'oak')
    p.ring(.07,.035,.05,(0,0,1.58),'brass','y'); machine(F,'elevator')
def sunstone_cluster(p,at,s=1,n=6,seed=1):
    q=random.Random(seed)
    for i in range(n): a=q.uniform(0,6.28); r=q.uniform(0,.09)*s; h=q.uniform(.10,.22)*s; w=h*.33; p.push((at[0]+r*math.cos(a),at[1]+r*math.sin(a),at[2]),(q.uniform(-26,26),q.uniform(-26,26),q.uniform(0,90))); p.lathe([(0,-.02*s),(w*.85,0),(w,h*.6),(0,h)],m='sunstone',seg=6,smooth=False); p.stack.pop()
def furnace():
    b=Part('body'); q=random.Random(3); b.box((.98,.98,.12),(0,0,.06),'stone',bev=.03); b.cyl(.37,.84,(0,0,.5),'dark',seg=20)
    for r in range(5):
        for i in range(12):
            a=30*i+15*(r%2); 
            if r<3 and abs(((a+90)+180)%360-180)<30: continue
            b.box((.225,.14,.155),(.40*math.cos(rad(a)),.40*math.sin(rad(a)),.20+.163*r),'stone',(q.uniform(-3,3),q.uniform(-3,3),a+90),bev=.028,tint=q.uniform(.68,1))
    b.lathe([(.47,0),(.48,.05),(.40,.12),(.24,.26),(.15,.36),(.14,.34),(.12,.36)],(0,0,1.0),'copper',seg=32); b.ring(.485,.36,.07,(0,0,1.0),'iron',seg=36); b.rivets(.482,14,.014,(0,0,1.0),'brass'); b.cyl(.13,.55,(0,0,1.56),'iron',seg=24); b.ring(.155,.11,.05,(0,0,1.62),'brass'); b.lathe([(.12,0),(.20,0),(.20,.03),(.02,.14),(0,.14)],(0,0,1.88),'copper'); [b.box((.02,.02,.10),(.12*math.cos(t),.12*math.sin(t),1.85),'iron',bev=.003) for t in(0,2.1,4.2)]
    b.torus(.20,.035,(0,-.45,.30),'iron','y',24,10); b.box((.44,.16,.05),(0,-.50,.12),'iron'); sunstone_cluster(b,(0,-.30,.15),1.0,9,4); b.cyl(.19,.02,(0,-.31,.14),'coal')
    d=mv(Part('door',at=(-.21,-.485,.31)),'swing','y',range=110); d.cyl(.19,.035,(.21,-.02,0),'iron','y',28); d.ring(.20,.15,.05,(.21,-.025,0),'brass','y',28); 
    for i in range(3): d.box((.2,.02,.022),(.21,-.045,-.06+.06*i),'amber',bev=.005)
    d.cyl(.02,.22,(0,0,0),'steel'); d.sphere(.025,(.38,-.07,0),'pine',12); d.info['open']=110; machine(F,'sunstone_furnace')
def crusher():
    b=Part('base'); frame(b,1.0,1.0,.55); b.box((.96,.05,.42),(0,.40,.76),'iron',bev=.012); b.box((.96,.05,.42),(0,-.40,.76),'iron',bev=.012); 
    for x in(-1,1): b.box((.07,.86,.42),(x*.45,0,.76),'iron',bev=.012); [b.ring(.09,.05,.06,(x*.48,y,.74),'brass','x',20) for y in(-.19,.19)]
    for i in range(6): [b.sphere(.016,(-.4+.16*i,d*.428,.92),'steel',8,axis='y') for d in(-1,1)]
    for d in(-1,1): b.box((1.0,.34,.035),(0,d*.55,1.06),'pine',(d*42,0,0),bev=.01); b.box((.035,.9,.30),(d*.53,0,1.08),'pine',(0,d*30,0),bev=.01)
    for k,y in((1,-.19),(2,.19)):
        r=mv(Part(f'roller{k}',at=(0,y,.74)),'spin','x',1 if k==1 else -1); r.cyl(.12,.80,m='iron',axis='x',seg=20); shaft(r,1.0,.045,m='steel',caps=False)
        for j in range(5):
            for i in range(7): a=360/7*i+j*26+(k-1)*25; r.push((-.32+.16*j,0,0),(a,0,0)); r.box((.10,.06,.09),(0,0,.14),'steel',bev=.012,taper=(.5,.4)); r.stack.pop()
        r.gear(.19,12,.05,((.56),0,0),axis='x',spokes=0)
    b.box((.5,.42,.04),(0,-.36,.34),'pine',(26,0,0)); machine(F,'crusher')
def gripper():
    b=Part('base'); b.cyl(.44,.12,(0,0,.06),'stone',seg=32); b.cyl(.34,.12,(0,0,.17),'iron',seg=32); b.rivets(.31,10,.02,(0,0,.23),'steel')
    t=mv(Part('turret',at=(0,0,.23)),'spin','y'); t.gear(.30,20,.05,(0,0,.03),spokes=0); t.box((.30,.30,.30),(0,0,.20),'oak',bev=.03); [t.box((.05,.26,.42),(x,0,.32),'brass',bev=.02) for x in(-.16,.16)]
    a=mv(Part('arm1',t,(0,0,.44)),'swing','x',range=80); a.cyl(.09,.38,m='steel',axis='x'); a.push((0,0,0),(-18,0,0)); [a.box((.045,.12,.80),(x,0,.38),'oak',bev=.015) for x in(-.09,.09)]; a.cyl(.03,.5,(0,.02,.36),'copper'); a.box((.2,.10,.08),(0,0,.22),'iron'); a.stack.pop()
    f=mv(Part('arm2',a,(0,.235,.725)),'swing','x',range=100); f.cyl(.075,.30,m='brass',axis='x'); f.push((0,0,0),(112,0,0)); f.box((.10,.10,.74),(0,0,.36),'oak',bev=.018,taper=(.8,.8)); f.box((.12,.12,.06),(0,0,.12),'iron'); f.box((.10,.10,.06),(0,0,.66),'iron'); f.stack.pop()
    h=Part('hand',f,(0,-.68,-.28)); h.cyl(.06,.10,m='brass'); h.sphere(.055,(0,0,.06),'steel',16)
    for i in range(3): c=mv(Part(f'claw{i+1}',h,(.045*math.cos(rad(120*i)),.045*math.sin(rad(120*i)),-.04),(0,0,120*i)),'swing','z',range=35); c.prism([(0,.02),(.09,-.02),(.115,-.12),(.03,-.24),(.05,-.12),(.03,-.05),(-.015,-.02)][::-1],.045,m='iron',rot=(90,0,0),bev=.006)
    machine(F,'gripper_arm')
def signal_box():
    b=Part('base'); b.box((.5,.4,.06),(0,0,.03),'iron'); b.box((.42,.30,.52),(0,0,.32),'oak',bev=.025); [b.box((.45,.33,.05),(0,0,z),'brass',bev=.01) for z in(.10,.55)]; b.cyl(.11,.03,(-.06,-.16,.36),'white','y'); b.ring(.125,.10,.04,(-.06,-.165,.36),'brass','y'); [b.box((.006,.01,.022),(-.06+.085*math.sin(t*pi/6),-.178,.36+.085*math.cos(t*pi/6)),'dark',(0,30*t,0),bev=0) for t in range(12)]
    n=mv(Part('needle',at=(-.06,-.182,.36)),'spin','z'); n.box((.01,.008,.09),(0,0,.035),'red',bev=.002); n.cyl(.012,.014,m='brass',axis='y')
    l=mv(Part('lever',at=(.13,-.16,.28)),'swing','x',range=70); l.cyl(.03,.05,m='brass',axis='x'); l.push(rot=(28,0,0)); l.cyl(.011,.2,(0,0,.10),'steel'); l.sphere(.028,(0,0,.21),'redsail',14); l.stack.pop()
    b.cyl(.02,.35,(0,0,.74),'iron'); k=Part('lamp',at=(0,0,.95)); k.cyl(.075,.03,(0,0,-.07),'brass'); k.cyl(.055,.12,m='amber'); k.cyl(.066,.125,m='glass'); k.lathe([(0,.14),(.02,.13),(.085,.07),(.085,.06),(0,.06)][::-1],m='brass'); [k.cyl(.006,.14,(.07*math.cos(t),.07*math.sin(t),0),'iron') for t in(0,1.57,3.14,4.71)]; machine(F,'signal_box')
def cart():
    b=Part('body'); 
    for i in range(6): b.box((1.3,.128,.05),(0,-.325+.13*i,.42),'pine',bev=.008,tint=random.uniform(.75,1))
    for d in(-1,1):
        for z in(.53,.67): b.box((1.32,.045,.125),(0,d*.41,z),'oak',bev=.01)
        for x in(-.6,-.0,.6): b.box((.07,.03,.36),(x,d*.445,.58),'iron',bev=.006)
        b.box((.05,.8,.27),(d*.66,0,.60),'oak',bev=.012); b.box((1.5,.08,.09),(0,d*.28,.34),'oak')
    for d in(-1,1): b.box((.05,.05,.12),(d*.80,0,.34),'iron'); b.torus(.05,.013,(d*.85,0,.34),'steel',seg=18,ms=8)
    for k,x in((1,-.42),(2,.42)):
        w=mv(Part(f'axle{k}',at=(x,0,.19)),'spin','z'); w.cyl(.03,.98,m='steel',axis='y')
        for d in(-1,1): w.ring(.19,.14,.07,(0,d*.40,0),'iron','y',32); w.ring(.215,.15,.022,(0,d*.365,0),'steel','y',32); w.cyl(.05,.10,(0,d*.40,0),'brass','y'); [w.box((.30,.035,.04),(0,d*.40,0),'oak',(0,45*i,0),bev=.006) for i in range(4)]
    machine(F,'cart')
def rail():
    b=Part('rail'); [b.box((.15,1.12,.07),(-.375+.25*i,0,.035),'driftwood',(0,0,random.uniform(-2,2)),bev=.014,tint=random.uniform(.7,1)) for i in range(4)]
    for d in(-1,1): b.box((1.,.06,.02),(0,d*.365,.08),'iron',bev=.004); b.box((1.,.02,.05),(0,d*.365,.11),'iron',bev=.002); b.box((1.,.045,.025),(0,d*.365,.142),'steel',bev=.006); [b.box((.04,.10,.018),(-.375+.25*i,d*.365,.09),'rust',bev=.003) for i in range(4)]
    machine(F,'rail')
def mirror():
    b=Part('base'); b.cyl(.42,.10,(0,0,.05),'stone',seg=28); b.cyl(.2,.08,(0,0,.14),'iron'); b.lathe([(.08,0),(.055,.10),(.045,.5),(.07,.6)],(0,0,.16),'brass')
    y=mv(Part('yoke',at=(0,0,.78)),'spin','y'); y.gear(.16,14,.04,spokes=0,m='brass'); y.tube([(-.78,0,.78),(-.76,0,.35),(-.45,0,.08),(0,0,.03),(.45,0,.08),(.76,0,.35),(.78,0,.78)],.035,'iron',12); [y.sphere(.06,(x,0,.78),'brass',18) for x in(-.78,.78)]
    m=mv(Part('dish',y,(0,0,.78)),'swing','x',range=90); m.push(rot=(-24,0,0)); m.lathe([(0,.10),(.35,.075),(.66,0),(.69,.0),(.69,.02),(.36,.10),(0,.125)][::-1],m='brass',axis='y',seg=48); m.lathe([(0,.096),(.34,.071),(.655,-.004)],m='mirror',axis='y',seg=48); m.torus(.68,.028,m='brass',axis='y',seg=48); m.rivets(.68,16,.016,(0,-.028,0),'steel','y'); m.stack.pop(); machine(F,'mirror')
def solar_boiler():
    b=Part('body'); b.box((1.3,1.3,.12),(0,0,.06),'stone',bev=.03); [b.box((.12,.12,.98),(x,y,.55),'iron',bev=.015) for x in(-.42,.42) for y in(-.42,.42)]; b.push((0,0,1.15)); b.sphere(.62,m='copper',seg=56); [b.ring(.632*math.cos(rad(a))+.004,.56*math.cos(rad(a)),.055,(0,0,.62*math.sin(rad(a))),'brass',seg=48) for a in(-38,0,38)]; b.rivets(.636,24,.015,(0,0,0),'steel'); 
    b.ring(.27,.18,.08,(0,-.565,.10),'brass','y',36); b.sphere(.2,(0,-.55,.10),'sunstone',28,axis='y',squash=.4); [b.bolt((.225*math.cos(rad(a)),-.605,.10+.225*math.sin(rad(a))),.014,'steel','y',rot=(180,0,0)) for a in range(0,360,45)]; b.stack.pop()
    b.cyl(.14,.22,(0,0,1.85),'brass'); b.lathe([(.17,0),(.17,.04),(.08,.12),(0,.13)],(0,0,1.95),'copper'); b.tube([(.10,0,1.88),(.42,0,1.95),(.78,0,1.8),(.82,0,1.2),(.82,0,.5)],.06,'copper',14); b.ring(.09,.05,.05,(.82,0,.46),'brass'); b.cyl(.09,.03,(-.36,-.42,1.62),'white','y',rot=(-35,0,-40)); b.ring(.105,.08,.05,(-.36,-.42,1.62),'brass','y',rot=(-35,0,-40)); b.tube([(-.36,-.41,1.6),(-.32,-.34,1.5)],.02,'brass',8,1)
    v=mv(Part('valve',at=(.82,-.10,.9)),'spin','z'); v.torus(.11,.013,(0,-.04,0),'redsail','y',24,8); [v.box((.2,.012,.016),(0,-.04,0),'iron',(0,60*i,0),bev=.003) for i in range(3)]; v.cyl(.016,.12,(0,.0,0),'steel','y'); machine(F,'solar_boiler')
def steam_engine():
    b=Part('base'); b.box((2.0,1.1,.14),(0,0,.07),'stone',bev=.03); b.box((1.8,.5,.12),(0,.0,.20),'iron',bev=.02)
    b.cyl(.24,.62,(-.60,0,.55),'copper','x',36); [b.ring(.275,.2,.05,(x,0,.55),'brass','x',36) for x in(-.9,-.6,-.3)]; b.rivets(.24,8,.02,(-.925,0,.55),'steel','x'); b.box((.3,.18,.12),(-.6,0,.82),'brass',bev=.02); b.tube([(-.6,0,.86),(-.6,.0,1.1),(-.6,.25,1.25),(-.6,.55,1.25)],.05,'copper',12); [b.box((.10,.12,.25),(x,0,.30),'iron') for x in(-.82,-.38)]
    [b.box((.75,.04,.05),(.12,d*.10,.55),'steel',bev=.006) for d in(-1,1)]; [b.box((.14,.14,.44),(.70,y,.40),'iron',bev=.02) for y in(-.26,.26)]; [b.ring(.11,.055,.12,(.70,y,.64),'brass','y') for y in(-.26,.26)]
    p=mv(Part('piston',at=(-.05,0,.55)),'slide','x',range=.36); p.cyl(.035,.5,(-.12,0,0),'steel','x'); p.box((.12,.24,.12),(.14,0,0),'brass',bev=.015)
    c=mv(Part('crankshaft',at=(.70,0,.64)),'spin','z'); c.cyl(.05,1.3,m='steel',axis='y'); [c.lathe([(0,-.03),(.21,-.03),(.21,.03),(0,.03)],(0,y,0),'iron','y',32) for y in(-.09,.09)]; c.cyl(.03,.2,(-.15,0,0),'steel','y')
    c.ring(.52,.42,.12,(0,.50,0),'iron','y',56,bev=.018); c.ring(.12,.05,.14,(0,.50,0),'brass','y'); [c.box((.86,.05,.06),(0,.50,0),'iron',(0,60*i,0),bev=.012) for i in range(3)]
    r=mv(Part('rod',at=(.09,0,.55)),'linkage','z'); L=.47; r.box((L,.045,.06),(L/2,0,.045),'brass',(0,-11,0),bev=.012); machine(F,'steam_engine')
def listening_chair():
    b=Part('chair'); b.cyl(.72,.12,(0,0,.06),'stone',seg=40); b.cyl(.6,.05,(0,0,.14),'brass',seg=40); b.rivets(.55,18,.014,(0,0,.165),'steel')
    [b.box((.09,.09,.42),(x,y,.36),'oak',bev=.018) for x in(-.27,.27) for y in(-.24,.24)]; b.box((.68,.64,.09),(0,0,.59),'oak',bev=.025); b.box((.56,.54,.09),(0,-.01,.65),'leather',bev=.04,seg=4)
    b.push((0,.30,.62),(-9,0,0)); [b.box((.10,.07,1.15),(x,0,.52),'oak',bev=.02) for x in(-.29,.29)]; b.box((.52,.06,.70),(0,.0,.50),'leather',bev=.03,seg=3); [b.sphere(.014,(x,-.035,z),'brass',8,axis='y') for x in(-.15,0,.15) for z in(.28,.5,.72)]; b.box((.74,.09,.12),(0,0,1.10),'oak',bev=.035); b.bell(.13,.2,(0,0,1.19)); b.stack.pop()
    for x in(-1,1): b.box((.10,.58,.06),(x*.36,-.02,.90),'oak',bev=.02); b.box((.07,.07,.30),(x*.36,-.26,.74),'oak'); b.lathe([(.02,0),(.035,.08),(.07,.17),(.15,.25),(.16,.25),(.08,.16),(.045,.07),(.03,0)],(x*.40,.30,1.45),'brass','x' ,28,rot=(0,0,0 if x>0 else 180)); b.tube([(x*.40,.30,1.45),(x*.34,.38,1.3),(x*.32,.42,.9),(x*.3,.40,.2)],.022,'copper',10)
    b.tube([(0,.45,.2),(0,.62,.25),(0,.80,.10),(0,.95,.05)],.05,'copper',12); [b.torus(.10,.012,(x*.36,-.18,.96),'brass','x',20,8) for x in()]
    for s,x in(('L',.36),('R',-.36)): l=mv(Part('lever.'+s,at=(x,-.20,.93)),'swing','x',range=60); l.cyl(.035,.07,m='brass',axis='x'); l.cyl(.014,.26,(0,0,.13),'steel'); l.lathe([(0,0),(.022,0),(.03,.04),(.022,.09),(0,.10)],(0,0,.24),'pine',seg=14)
    g=mv(Part('needle',at=(0,-.30,.60)),'swing','z',range=120); g.cyl(.10,.02,(0,-.02,0),'white','y',28); g.ring(.115,.09,.035,(0,-.022,0),'brass','y',28); g.box((.012,.008,.08),(0,-.036,.03),'red',bev=.002); machine(F,'listening_chair')
def pipe_straight(): b=Part('pipe'); [b.cyl(.105,.004,(x*.5,0,0),'dark','x') for x in(-1,1)]; b.cyl(.13,.998,(0,0,0),'copper','x',28,bev=.004); [b.ring(.18,.12,.05,(x,0,0),'brass','x',28) for x in(-.475,.475)]; [b.bolt((x*.445/.445*.445,.155*math.cos(t),.155*math.sin(t)),.012,'steel','x') for x in(-1,1) for t in(.4,1.97,3.54,5.11)]; b.ring(.142,.12,.03,m='iron',axis='x'); machine(F,'pipe_straight',ground=False)
def pipe_elbow(): b=Part('pipe'); b.tube([(-.5,0,0),(-.3,0,0),(-.12,-.045,0),(-.045,-.12,0),(0,-.3,0),(0,-.5,0)],.13,'copper',28,6); b.ring(.18,.12,.05,(-.475,0,0),'brass','x',28); b.ring(.18,.12,.05,(0,-.475,0),'brass','y',28); b.cyl(.105,.004,(-.5,0,0),'dark','x'); b.cyl(.105,.004,(0,-.5,0),'dark','y'); machine(F,'pipe_elbow',ground=False)
def trough():
    b=Part('trough'); b.box((1.,.62,.05),(0,0,.42),'driftwood',bev=.01); [b.box((1.,.05,.30),(0,d*.30,.55),'driftwood',bev=.01) for d in(-1,1)]; [(b.box((.07,.74,.06),(x,0,.375),'oak'),[b.box((.07,.05,.38),(x,d*.35,.55),'oak') for d in(-1,1)]) for x in(-.35,.35)]; [b.box((.10,.10,.36),(0,d*.24,.18),'oak') for d in(-1,1)]
    w=mv(Part('water',at=(0,0,.60)),'scroll','x'); w.cloth(lambda u,v:(u-.5,(v-.5)*.55,.008*math.sin(2*pi*u*2+3*v)),16,6,'water',.004); machine(F,'water_trough')
A=dict(hand_crank=hand_crank,water_wheel=water_wheel,shaft=shaft_,gear_small=gear_small,gear_large=gear_large,gearbox=gearbox,millstone=millstone,belt=belt,hopper=hopper,pump=pump,sluice_gate=sluice_gate,windmill=windmill,flywheel=flywheel,pulley=pulley,elevator=elevator,sunstone_furnace=furnace,crusher=crusher,gripper_arm=gripper,signal_box=signal_box,cart=cart,rail=rail,mirror=mirror,solar_boiler=solar_boiler,steam_engine=steam_engine,listening_chair=listening_chair,pipe_straight=pipe_straight,pipe_elbow=pipe_elbow,water_trough=trough)
if __name__=='__main__':
    for n in sys.argv[1:]: new(n); A[n]()

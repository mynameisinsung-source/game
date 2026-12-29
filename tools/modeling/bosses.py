"""Bosses, guards, 받침, and the smaller enemies."""
import sys; from robots import *; from robots import P; import robots as RB, clips as C
def fin(name,cl,ao=.3): finish(name,cl,ao)
def start(seed): reset(); Part.all=[]; random.seed(seed)
def big_legs(hips,x,L,r,z=-.05,m='oak',foot=(.3,.42,.14),band='brass'):
    """thigh, shin, foot chain; L = hip height above the floor"""
    for s,k in(('L',1),('R',-1)):
        a=(L+z-foot[2]*.5)/2; th=P('thigh.'+s,hips,(k*x,0,z)); th.sphere(r*1.05,m='iron',seg=20); limb(th,a-r*1.3,r,m,band,at=(0,0,-r*.5)); sh=P('shin.'+s,th,(0,0,-a)); joint(sh,r*.85,r*1.7); limb(sh,a-r*1.1,r*1.05,m,band,r2=r*1.05,at=(0,0,-r*.5)); ft=P('foot.'+s,sh,(0,0,-a)); ft.box(foot,(0,-foot[1]*.14,0),m,bev=foot[2]*.28); ft.box((foot[0]*1.04,foot[1]*.32,foot[2]*1.04),(0,-foot[1]*.49,0),'iron',bev=foot[2]*.22); ft.sphere(r*.62,(0,0,foot[2]*.45),'brass',16)
def big_arm(sp,s,k,at,L,r,hs,m='oak',band='brass',name=''):
    ua=P(f'upper_arm{name}.{s}',sp,at); ua.sphere(r*1.45,m='brass',seg=24); limb(ua,L*.46,r,m,band,at=(0,0,-r*.9)); fa=P(f'fore_arm{name}.{s}',ua,(0,0,-L*.46-r*1.6)); joint(fa,r*.95,r*1.75); limb(fa,L*.40,r*1.05,m,band,r2=r*.95,at=(0,0,-r*.6)); ha=P(f'hand{name}.{s}',fa,(0,0,-L*.40-r*1.0)); ha.sphere(r*.75,m='steel',seg=16)
    if hs: hand(ha,hs,k)
    return ua,fa,ha
def weed(p,at,L,seed):
    q=random.Random(seed)
    for i in range(4): ph=q.random()*6; l=L*q.uniform(.6,1.1); dx,dy=q.uniform(-.09,.09),q.uniform(-.06,.06); p.cloth(lambda u,v:(at[0]+dx+.045*(u-.5)*(1-.6*v)*2+.05*math.sin(5*v+ph),at[1]+dy+.03*math.cos(4*v+ph),at[2]-l*v),2,10,'moss',.006,uvscale=(.05,.4),tint=q.uniform(.55,.95))
def mulle_chigi():
    """물레치기: the hand-crank foreman. Six arms, three gears on the back to jam."""
    start(21); root=P('root'); H=1.35; hips=P('hips',root,(0,0,H)); hips.box((.86,.52,.30),m='oak',bev=.07); hips.ring(.40,.2,.12,(0,0,.18),'brass',seg=36); big_legs(hips,.29,H,.155,foot=(.40,.58,.18))
    sp=P('spine',hips,(0,0,.22)); sp.cyl(.24,.2,(0,0,.02),'iron'); torso(sp,.72,1.35,.08,'oak','brass','red',win=.25,sq=.80)
    # waterline stains
    sp.ring(.735,.70,.10,(0,0,.62),'driftwood',seg=14) if False else None
    hd=P('head',sp,(0,-.08,1.52)); head_block(hd,1.75,'oak','red'); hd.box((.62,.50,.05),(0,.02,.40),'canvas',bev=.02) if False else None; hd.lathe([(.36,0),(.37,.02),(.27,.03),(.24,.16),(.10,.21),(0,.215)],(0,0,.43),'leather',seg=28)
    ys={'':(1.18,0),'2':(.80,.02),'3':(.42,.05)}
    for s,k in(('L',1),('R',-1)):
        big_arm(sp,s,k,(k*.86,0,1.22),1.45,.13,3.2)
        # improvised arms: oar and plank
        for n,z,kind in(('2',.86,'oar'),('3',.50,'plank')):
            ua=P(f'upper_arm{n}.{s}',sp,(k*.76,.06,z),(0,-k*34,0)); ua.cyl(.10,.16,m='rust',axis='x'); ua.box((.10,.13,.62),(0,0,-.32),'driftwood',bev=.02); [ua.torus(.085,.018,(0,0,-.50-.035*i),'canvas',seg=14,ms=6) for i in range(4)]
            fa=P(f'fore_arm{n}.{s}',ua,(0,0,-.60)); fa.cyl(.07,.2,m='iron',axis='x')
            if kind=='oar': fa.cyl(.045,.75,(0,0,-.36),'pine',seg=12); fa.box((.05,.26,.52),(0,0,-.92),'pine',bev=.022,taper=(1,.7)); fa.box((.055,.27,.05),(0,0,-1.10),'redsail',bev=.008)
            else: fa.box((.06,.18,.92),(0,0,-.44),'driftwood',(0,3,0),bev=.012); fa.box((.06,.16,.30),(.05,0,-.74),'pine',(0,-4,8),bev=.012); [fa.cyl(.009,.14,(.02,y,-.80+.1*i),'steel','x',8) for i,y in enumerate((-.04,.05,-.02))]
        weed(sp,(k*.55,-.42,1.40),.75,int(k*5+20)); weed(sp,(k*.62,.36,1.38),.95,int(k*5+30))
    for i,(x,z,R,t) in enumerate(((0,1.12,.30,14),(-.30,.62,.30,14),(.34,.56,.30,14))): g=P(f'gear{i}',sp,(x,.80,z)); g.gear(R,t,.12,axis='y',m='brass' if i!=1 else 'copper'); sp.cyl(.06,.30,(x,.62,z),'steel','y')
    def base(t,sp_=1): 
        r={f'gear{i}':((0,(360 if i else -360)*t*sp_,0),Z) for i in range(3)}
        for s,k in(('L',1),('R',-1)): r['upper_arm2.'+s]=((-22+10*S(t,1,.1*k),0,0),Z); r['upper_arm3.'+s]=((-14+10*S(t,1,.3+.1*k),0,0),Z); r['fore_arm2.'+s]=((-30,0,0),Z); r['fore_arm3.'+s]=((-24,0,0),Z)
        return r
    def crank(t):
        """six arms turning handles that are no longer there"""
        r=base(t,2); 
        for j,n in enumerate(('','2','3')):
            for s,k in(('L',0),('R',.5)): p=t+k+j*.33; r[f'upper_arm{n}.{s}']=((-58+26*S(p),0,0),Z); r[f'fore_arm{n}.{s}']=((-46+34*S(p,1,.25),0,0),Z)
        r['spine']=((8+5*S(t,2),0,4*S(t)),Z); r['head']=((-4+4*S(t,2,.1),0,0),Z); return r
    def slam(t):
        r=base(t,3); u=keys(t,[(0,0.),(.38,-168.),(.5,-46.),(.75,-46.),(1,0.)])
        for n in('','2','3'):
            for s in 'LR': r[f'upper_arm{n}.{s}']=((u*(1 if n=='' else .85),0,0),Z)
        r['spine']=((keys(t,[(0,0.),(.38,-14.),(.5,34.),(.75,30.),(1,0.)]),0,0),Z); r['hips']=(Z,(0,0,keys(t,[(0,0.),(.38,.03),(.5,-.12),(.75,-.12),(1,0.)]))); 
        for s in 'LR': c=keys(t,[(0,0.),(.38,0.),(.5,20.),(.75,20.),(1,0.)]); r['thigh.'+s]=((-c,0,0),Z); r['shin.'+s]=((c*1.7,0,0),Z); r['foot.'+s]=((-c*.7,0,0),Z)
        return r
    def sweep(t):
        r=base(t,3); a=keys(t,[(0,0.),(.35,-70.),(.65,80.),(1,0.)]); r['spine']=((6,0,a),Z); r['head']=((0,0,-a*.5),Z)
        for n in('','2','3'): r[f'upper_arm{n}.L']=((0,-62*ease(t*3)*ease((1-t)*3),0),Z); r[f'upper_arm{n}.R']=((0,62*ease(t*3)*ease((1-t)*3),0),Z)
        return r
    wd=C.wind_down(1.0)
    def stop(t): r=wd(t); r.update({f'gear{i}':((0,500*ease(t**.6),0),Z) for i in range(3)}); return r
    f=lambda g:(lambda t:{**base(t),**g(t)})
    fin('boss_mulle_chigi',{'idle':(4,f(C.idle(.8,8))),'walk':(1.8,f(C.walk(18,14,.05,6,10,1,28))),'crank':(1.6,crank),'slam':(2.2,slam),'sweep':(2,sweep),'hit':(.6,C.hit),'wind_down':(4,stop)},ao=.6)
def dotdeung():
    """돛등: roof-sail mender that floats like a lantern."""
    automaton('boss_dotdeung',wood='driftwood',wide=.80,arm=1.3,legs=1.15,win=.085); p=parts(); s=p['spine']
    for i,(sd,x,a0) in enumerate((('L',1,38),('R',-1,38),('L2',1,-30),('R2',-1,-30))):
        w=P('sail.'+sd,s,(x*.07,.22,.38 if a0>0 else .16)); w.sphere(.04,m='brass',seg=14)
        for k in range(4): a=rad(a0-26+52*k/3); w.tube([(0,0,0),(x*.65*math.cos(a),.10,.65*math.sin(a)),(x*1.35*math.cos(a),.02,1.35*math.sin(a))],.016,'pine',8,5,r2=.007)
        def f(u,v,x=x,a0=a0,i=i): a=rad(a0-26+52*v); r=(.10+1.22*u)*(1-(.09*abs(math.sin(8*v+i))+.05*math.sin(23*v) if u>.95 else 0)); sag=.10*math.sin(pi*u)-.09*abs(math.sin(3*pi*v))*u; return (x*r*math.cos(a),.02+sag+.04,r*math.sin(a))
        w.cloth(f,14,18,'canvas',.007,uvscale=(.8,.6),tint=.95)
        q=random.Random(i)
        for k in range(3): u,v=q.uniform(.35,.8),q.uniform(.15,.85); c=f(u,v); w.box((.15,.010,.13),(c[0],c[1]-.012,c[2]),('redsail','navycloth','leather')[k],(q.uniform(-8,8),q.uniform(-50,50),0),bev=.003)
    for sd,x in(('L',1),('R',-1)):
        h=p['hand.'+sd]; h.clear(); h.sphere(.045,m='brass',seg=16); 
        for k in range(4): h.tube([(0,(k-1.5)*.02,-.02),(x*.01,(k-1.5)*.034,-.14),(-x*.02,(k-1.5)*.04,-.33)],.008,'steel',8,4,r2=.0015)
    p['hand.R'].tube([(0,-.06,-.3),(.1,-.12,-.45),(-.05,-.05,-.65),(.08,-.1,-.85)],.004,'redsail',6)
    s.cyl(.05,.12,(.0,.24,.30),'pine','x'); s.cyl(.045,.08,(.0,.24,.30),'redsail','x')
    def fly(t,k=1):
        r=C.idle()(t); r.update({'root':(Z,(0,0,.45+.10*S(t))),'hips':((14,0,0),Z),'thigh.L':((20+4*S(t),0,0),Z),'thigh.R':((30-4*S(t),0,0),Z),'shin.L':((30,0,0),Z),'shin.R':((40,0,0),Z),'upper_arm.L':((-20,-26+5*S(t),0),Z),'upper_arm.R':((-20,26-5*S(t),0),Z)})
        for i,(sd,o) in enumerate((('L',1),('R',-1),('L2',1),('R2',-1))): r['sail.'+sd]=((6*S(t,1,.1*i),-o*14*S(t,1,.12*(i//2)),o*(10+8*S(t,1,.2))),Z)
        return r
    def dive(t): r=fly(t); k=keys(t,[(0,0.),(.3,-.3),(.55,1.),(.75,1.),(1,0.)]); r['hips']=((14+62*max(k,0),0,0),(0,-.7*max(k,0),0)); r['root']=(Z,(0,0,.45-.25*k)); r['upper_arm.L']=((-20-120*max(k,0),-14,0),Z); r['upper_arm.R']=((-20-120*max(k,0),14,0),Z); return r
    def furl(t): k=keys(t,[(0,0.),(1,1.)]); r=C.wind_down(.70)(t); [r.update({'sail.'+sd:((0,0,o*62*k),Z)}) for sd,o in(('L',1),('R',-1),('L2',1),('R2',-1))]; return r
    fin('boss_dotdeung',{'fly':(3,fly),'dive':(1.8,dive),'hit':(.5,lambda t:{**fly(0),**C.hit(t)}),'wind_down':(4,furl)},ao=.35)
def nureum():
    """누름: the giant who held the spring down. Never speaks."""
    start(33); root=P('root'); H=1.75; hips=P('hips',root,(0,0,H)); hips.box((1.35,.85,.45),m='oak',bev=.10); hips.ring(.62,.3,.16,(0,0,.27),'brass',seg=40); big_legs(hips,.46,H,.27,foot=(.72,.98,.28))
    sp=P('spine',hips,(0,0,.34)); sp.cyl(.42,.3,(0,0,.0),'iron'); torso(sp,1.18,1.95,.06,'oak','brass','amber',win=.36,sq=.78,cracked=True)
    hd=P('head',sp,(0,-.46,1.88)); head_block(hd,2.1,'oak','amber')
    for s,k in(('L',1),('R',-1)):
        ua,fa,ha=big_arm(sp,s,k,(k*1.42,-.02,1.62),2.35,.22,0)
        fa.lathe([(0,-1.02),(.30,-1.02),(.42,-.90),(.50,-.62),(.46,-.30),(.30,-.06),(0,-.02)],m='stone',seg=14,smooth=False); [fa.ring(q,.3,.09,(0,0,z),'iron',seg=32) for z,q in((-.24,.46),(-.62,.53),(-.94,.44))]; fa.rivets(.53,12,.03,(0,0,-.62),'brass')
        ha.clear(); ha.box((.26,.74,.62),(0,0,-.36),'oak',bev=.09); ha.box((.10,.66,.54),(-k*.12,0,-.36),'brass',bev=.05); [ha.box((.20,.155,.42),(0,-.27+.18*i,-.84),'oak',(0,k*6,0),bev=.05) for i in range(4)]; [ha.box((.05,.13,.34),(-k*.11,-.27+.18*i,-.84),'brass',(0,k*6,0),bev=.02) for i in range(4)]; ha.box((.20,.18,.42),(-k*.02,-.45,-.40),'oak',(36,0,0),bev=.05); ha.sphere(.2,(0,0,-.02),'steel',20)
        wraps(ua,(0,0,-.02),.33,4,7,k+3); wraps(fa,(0,0,.02),.26,4,6,k+7); wraps(ha,(0,0,.02),.27,4,6,k+11,3)
    pr=parts()
    for s in 'LR': wraps(pr['thigh.'+s],(0,0,-.05),.31,3,4,ord(s)); wraps(pr['shin.'+s],(0,0,0),.29,4,5,ord(s)+3,1.8); wraps(pr['foot.'+s],(0,0,.22),.25,3,0,ord(s)+6)
    wraps(hd,(0,0,.02),.20,3,0,60)
    b={'head':((14,0,0),Z),'spine':((7,0,0),Z)}
    def mix(g,arm=14):
        def f(t): r=g(t); h=r.get('head',(Z,Z)); q=r.get('spine',(Z,Z)); r['head']=((h[0][0]+14,h[0][1],h[0][2]),h[1]); r['spine']=((q[0][0]+6,q[0][1],q[0][2]),q[1]); return r
        return f
    def press(t):
        """both palms come down and hold, the way he held the great spring"""
        u=keys(t,[(0,-10.),(.3,-150.),(.45,-52.),(.8,-50.),(1,-10.)]); r={'spine':((keys(t,[(0,6.),(.3,-10.),(.45,38.),(.8,40.),(1,6.)])+.8*S(t,14)*(.45<t<.8),0,0),Z),'head':((10,0,0),Z),'hips':(Z,(0,0,keys(t,[(0,0.),(.3,.03),(.45,-.16),(.8,-.18),(1,0.)])))}
        for s,o in(('L',-1),('R',1)): c=keys(t,[(0,0.),(.3,0.),(.45,18.),(.8,20.),(1,0.)]); r['upper_arm.'+s]=((u,o*5,0),Z); r['fore_arm.'+s]=((-10,0,0),Z); r['thigh.'+s]=((-c,0,0),Z); r['shin.'+s]=((c*1.8,0,0),Z); r['foot.'+s]=((-c*.8,0,0),Z)
        return r
    def sign(t): r=mix(C.idle(.6,12))(t); r['upper_arm.R']=((-46,10,0),Z); r['fore_arm.R']=((-74+5*S(t,2),0,-22),Z); r['hand.R']=((-10*S(t,2),0,0),Z); return r
    fin('boss_nureum',{'idle':(5,mix(C.idle(.6,12))),'walk':(2.6,mix(C.walk(16,10,.07,2,13,.4,24))),'press':(3.4,press),'sign':(4,sign)},ao=.9)
def guard(name,tall):
    start(name); H=1.55 if tall else .80; W=.8 if tall else 1.35; root=P('root'); hips=P('hips',root,(0,0,H)); hips.box((.42*W,.30,.20),m='navy',bev=.05); hips.lathe([(.27*W,-.16),(.29*W,-.15),(.22*W,.06),(.2*W,.08)],m='brass',seg=28); big_legs(hips,.13*W,H,.075 if tall else .115,m='navy',foot=(.18*(1 if tall else 1.4),.32,.10))
    sp=P('spine',hips,(0,0,.10)); h=.80 if tall else .72; sp.push((0,0,.02),scale=(1,.78,1)); R=.27*W; sp.lathe([(0,0),(R*.72,0),(R*.95,h*.35),(R*1.05,h*.7),(R*.9,h*.92),(R*.5,h),(0,h)],m='navy',seg=36); [sp.ring(R*q+.012,R*q-.03,.04,(0,0,h*z),'brass',seg=36) for z,q in((.03,.76),(.90,.92))]; sp.stack.pop(); [sp.box((.012,.01,.05 if i%3 else .09),(R*.72*math.sin(rad(a)),-R*.78*math.cos(rad(a))*1.0-.012,h*.36),'brass',(0,0,a),bev=.002) for i,a in enumerate(range(-60,61,12))]
    window(sp,.085 if tall else .11,-R*.80,h*.68,'amber'); hd=P('head',sp,(0,0,h+.04)); hd.cyl(.05,.1,m='brass'); hd.lathe([(0,.03),(.10,.03),(.14,.08),(.15,.22),(.12,.30),(0,.31)],m='navy',seg=28); hd.box((.2,.03,.035),(0,-.142,.19),'dark',bev=.01); [hd.sphere(.014,(x,-.155,.19),'amber',10) for x in(-.05,.05)]; hd.ring(.165,.13,.025,(0,0,.24),'brass',seg=32); hd.lathe([(0,0),(.03,0),(.02,.06),(.012,.22 if tall else .10),(0,.26 if tall else .13)],(0,0,.30),'brass',seg=16)
    for s,k in(('L',1),('R',-1)):
        ua,fa,ha=big_arm(sp,s,k,(k*(R+.10),0,h*.82),.78 if tall else .72,.06 if tall else .095,1.5 if tall else 2.0,m='navy'); ua.lathe([(.14*(1 if tall else 1.3),-.03),(.15*(1 if tall else 1.3),0),(.09,.11),(0,.13)],m='brass',seg=24)
        if s=='L': # clock-face shield without numbers
            q=.40 if tall else .46; fa.push((.13,0,-.14),(0,90,0)); fa.lathe([(0,-.02),(q,-.02),(q,.02),(q*.5,.05),(0,.055)],m='white',seg=48); fa.ring(q+.035,q-.02,.06,(0,0,.01),'brass',seg=48); [fa.box((.045,.012,.012),(q*.86*math.cos(rad(a)),q*.86*math.sin(rad(a)),.035),'navy',(0,0,a),bev=.002) for a in range(0,360,30)]; fa.cyl(.04,.03,(0,0,.06),'brass'); fa.stack.pop()
        else:
            ha.push((0,-.02,-.10)); 
            if tall: ha.cyl(.018,3.0,(0,0,.35),'oak',seg=12); ha.prism([(-.012,0),(-.075,.20),(-.02,.30),(0,.62),(.02,.30),(.075,.20),(.012,0)][::-1],.022,(0,0,1.85),'steel',rot=(90,0,0),bev=.006); ha.torus(.05,.012,(0,0,1.93),'brass','y',seg=20); ha.sphere(.035,(0,0,-1.15),'brass',14)
            else: ha.push(rot=(90,0,0)); ha.cyl(.028,.3,(0,0,0),'leather'); ha.box((.24,.05,.05),(0,0,.17),'brass'); ha.prism([(-.11,0),(-.12,.45),(0,.62),(.12,.45),(.11,0)][::-1],.035,(0,0,.18),'steel',rot=(90,0,0),bev=.012); ha.stack.pop()
            ha.stack.pop()
    def stance(g):
        def f(t):
            r=g(t); r['fore_arm.L']=((-78,0,0),Z)
            if tall: r['upper_arm.R']=((-24,12,0),Z); r['fore_arm.R']=((-52,0,0),Z); r['hand.R']=((76,-12,0),Z)
            return r
        return f
    def thrust(t):
        k=keys(t,[(0,0.),(.35,-.6),(.5,1.),(.65,1.),(1,0.)]); r=stance(C.idle(.3))(t); r['spine']=((8*k,0,24*k),Z)
        if tall: r['upper_arm.R']=((-24-40*k,12,0),Z); r['fore_arm.R']=((-52+30*k,0,0),Z); r['hand.R']=((76+100*max(k,0),0,0),Z)
        else: r['upper_arm.R']=((-60*k-20,10,0),Z)
        return r
    def turn(t): a=360*ease(t); r=stance(C.walk(14,6,.02,0,6,1,24))(t*2%1); r['root']=((0,0,a),Z); return r
    fin(name,{'idle':(3,stance(C.idle(.3,6))),'walk':(1.3 if tall else 1,stance(C.walk(20,8,.02,0,6,1,30))),'attack':(1.3,thrust),'turn':(1.6,turn),'hit':(.5,C.hit),'wind_down':(3,C.wind_down(H*.62))},ao=.35)
def big_hand(): guard('boss_big_hand',True)
def small_hand(): guard('boss_small_hand',False)
def juwodami():
    """주워담이: a hug made of other people's limbs around one small mender."""
    start(55); q=random.Random(55); root=P('root'); body=P('hips',root,(0,0,1.5)); 
    core=P('core',body,(0,-.86,-.10)); core.push(scale=.62); core.lathe([(0,-.32),(.16,-.32),(.22,-.1),(.2,.12),(.1,.2),(0,.2)],m='pine',seg=14,smooth=False); core.stack.pop(); window(core,.06,-.135,-.03,'red'); ch=P('head',core,(0,-.02,.13)); head_block(ch,.72,'pine','red')
    for x in(-1,1): core.tube([(x*.12,0,.05),(x*.2,-.12,-.05),(x*.10,-.24,-.12)],.028,'copper',10); core.tube([(x*.07,-.03,-.2),(x*.12,-.22,-.22),(x*.1,-.24,-.36)],.034,'copper',10)
    for i in range(12): a=2*pi*i/12; core.bell(.035,.05,(.13*math.cos(a)*1.2,-.27+.05*math.sin(a),-.16+.02*math.sin(3*a)),'copper' if i%3 else 'brass',(q.uniform(-20,20),q.uniform(-20,20),0),seg=14)
    # heap: ellipsoid shell leaving the front open around the core
    def on(a,b,r=1): return V((1.35*r*math.cos(b)*math.cos(a),1.05*r*math.cos(b)*math.sin(a)+.15,1.25*r*math.sin(b)))
    body.push((0,.36,0),scale=(1,.68,1)); body.sphere(1.02,m='rust',seg=20,smooth=False); body.stack.pop()
    M_=('rust','copper','oak','iron','driftwood','brass')
    LOD[0]=.45
    for i in range(150):
        b=math.asin(q.uniform(-.75,1)); a=q.uniform(0,2*pi); d=on(a,b)
        if d.y<-.20 and abs(d.x)<.62 and -.85<d.z<.60: continue
        body.push(d*q.uniform(.80,.98),(q.uniform(0,360),q.uniform(0,360),q.uniform(0,360))); k=q.random(); m=q.choice(M_)
        if k<.36: limb(body,q.uniform(.45,.9),q.uniform(.07,.12),m if m!='brass' else 'oak',q.choice(('brass','copper','rust')))
        elif k<.52: body.gear(q.uniform(.16,.34),q.choice((10,12,16)),.07,m=q.choice(('brass','copper','rust')))
        elif k<.62: R=q.uniform(.22,.38); body.ring(R,R*.82,.09,m='iron',seg=28); [body.box((R*1.7,.05,.04),(0,0,0),'oak',(0,0,45*j),bev=.008,seg=1) for j in range(4)]
        elif k<.74: head_block(body,q.uniform(.95,1.3),q.choice(('oak','driftwood')),'dark')
        elif k<.86: hand(body,q.uniform(1.6,2.6),1,q.choice(('brass','copper','rust')))
        else: body.box((q.uniform(.2,.5),q.uniform(.15,.35),.04),m=m,bev=.012)
        body.stack.pop()
    LOD[0]=1.0
    for i,(x,y,z,s) in enumerate(((1.1,-.35,.55,1),(-1.1,-.35,.55,-1),(1.0,-.45,-.45,1),(-1.0,-.45,-.45,-1))):
        n='' if i<2 else '2'; sd='L' if s>0 else 'R'; ua=P(f'upper_arm{n}.{sd}',body,(x,y,z)); ua.sphere(.24,m='rust',seg=20); limb(ua,.95,.16,q.choice(('oak','driftwood')),'copper'); fa=P(f'fore_arm{n}.{sd}',ua,(0,0,-1.02)); joint(fa,.16,.30,'copper'); limb(fa,.85,.15,'driftwood','rust',at=(0,0,-.08)); ha=P(f'hand{n}.{sd}',fa,(0,0,-1.0)); hand(ha,3.6,s,'copper' if i%2 else 'rust')
    for i,(x,y) in enumerate(((.7,-.3),(-.7,-.3),(.75,.75),(-.75,.75),(0,.95))):
        l=P(f'leg.{i+1}',body,(x,y,-.62)); l.sphere(.2,m='iron',seg=18); limb(l,.62,.17,q.choice(('oak','driftwood')),'rust',r2=.16); l.box((.36,.46,.16),(0,-.05,-.80),'iron',bev=.04)
    hug={'upper_arm.L':((-62,18,0),Z),'upper_arm.R':((-62,-18,0),Z),'fore_arm.L':((-30,40,0),Z),'fore_arm.R':((-30,-40,0),Z),'upper_arm2.L':((-50,16,0),Z),'upper_arm2.R':((-50,-16,0),Z),'fore_arm2.L':((-36,46,0),Z),'fore_arm2.R':((-36,-46,0),Z)}
    def idle(t): b=S(t); r=dict(hug); r.update({'hips':((1.5*b,0,0),(0,0,.03*b)),'head':((8,0,14*S(t,1,.2)),Z)}); return r
    def walk(t): r=dict(hug); r.update({'hips':((3*S(t,2),4*S(t),0),(0,0,.05*abs(S(t)))),**{f'leg.{i+1}':((22*S(t,1,p),0,0),(0,0,.08*max(0,S(t,1,p+.25)))) for i,p in enumerate((0,.5,.5,0,.25))}}); return r
    def swipe(t): r=dict(hug); k=keys(t,[(0,0.),(.35,1.),(.55,-.6),(1,0.)]); r['upper_arm.R']=((-62-70*max(k,0),-18+70*k,0),Z); r['fore_arm.R']=((-30,-40+50*k,0),Z); r['hips']=((0,0,-24*k),Z); return r
    def collapse(t): k=ease(t); r={b:((v[0][0]*(1-k)-20*k,v[0][1]*(1-k)-(60*k if b.endswith('L') else -60*k),0),Z) for b,v in hug.items()}; r.update({'hips':((0,0,0),(0,0,-.50*k)),'head':((22*k,0,0),Z),**{f'leg.{i+1}':((-60*k if i<2 else 60*k,0,0),(0,0,.3*k)) for i in range(5)}}); return r
    fin('boss_juwodami',{'idle':(4,idle),'walk':(2.4,walk),'attack':(2,swipe),'wind_down':(4,collapse)},ao=.5)
def batchim():
    automaton('batchim',lit='amber',wide=.62,arm=1.12,legs=1.12,win=.07); p=parts(); s=p['spine']; h=p['head']; h.lathe([(.20,0),(.21,.012),(.10,.02),(.05,.03),(.045,.09),(0,.09)],(0,0,.33),'brass',seg=28); h.cyl(.032,.12,(0,0,.46),'whitecloth',seg=14); h.lathe([(0,0),(.012,.01),(.016,.03),(0,.075)],(0,0,.525),'amber',seg=12)
    q=random.Random(8)
    for i in range(110): c,r=i%10,i//10; x=(c-4.5)*.052+q.uniform(-.008,.008); z=.50-r*.062+q.uniform(-.008,.008); y=.17+.02*q.random()+r*.008; s.box((.044,.005,.075),(x,y+.02,z),'whitecloth' if i%4 else 'canvas',(q.uniform(-14,4),q.uniform(-9,9),q.uniform(-14,14)),bev=.001,tint=q.uniform(.75,1)); s.box((.026,.002,.004),(x,y+.026,z),'dark',(0,q.uniform(-6,6),0),bev=0)
    for z in(.50,.28,.06): s.cyl(.006,.56,(0,.18,z),'canvas','x',8)
    fin('batchim',{'idle':(4,C.idle(.7,4)),'walk':(1.5,C.walk(20,10,.012,4,4,.6,34)),'talk':(4,C.talk)})
# ---- creatures
def legs6(body,n,r0,L,m,z=0,y0=-.3,dy=.3):
    for i in range(n):
        for s,k in(('L',1),('R',-1)): l=P(f'leg{i+1}.{s}',body,(k*r0,y0+dy*i,z)); a=(i-(n-1)/2)*.35; l.tube([(0,0,0),(k*L*.55,L*a*.6,L*.45),(k*L*.95,L*a,-L*.05),(k*L*1.05,L*a*1.1,-L*.62)],L*.075,m,8,4,r2=L*.02)
def crawl(n,amp=18,extra=lambda t:{}):
    def f(t):
        r={'hips':((0,0,2*S(t,2)),(0,0,.004*S(t,4)))}
        for i in range(n):
            for s,k in(('L',1),('R',-1)): p=(i%2)*.5+(0 if k>0 else .5); r[f'leg{i+1}.{s}']=((0,-k*12*max(0,S(t,2,p+.25)),k*amp*S(t,2,p)),Z)
        r.update(extra(t)); return r
    return f
def rust_bug():
    start(61); q=random.Random(6); root=P('root'); b=P('hips',root,(0,0,.075)); b.push(scale=(1,1.35,.72)); b.sphere(.085,m='iron',seg=22); b.stack.pop()
    for s,k in(('L',1),('R',-1)):
        w=P('shell.'+s,b,(k*.012,-.045,.055)); w.push((k*.022,.060,-.042),scale=(.62,1.25,.86)); w.lathe([(.088*math.cos(rad(a)),.088*math.sin(rad(a))) for a in range(0,91,15)],m='rust',seg=18); w.stack.pop()
        for i in range(13): a,c=q.uniform(-1,1),q.uniform(.25,1); w.push((k*.022+k*.045*c*math.cos(a*1.3)*.8,.060+.09*a*.8,-.042+.075*math.sqrt(max(.05,1-c*c*.7-a*a*.55))),(q.uniform(-30,30),q.uniform(-30,30)+k*30*c,q.uniform(0,360))); w.box((q.uniform(.02,.036),q.uniform(.016,.03),.005),m=q.choice(('rust','copper','iron')),bev=.0015,jit=.002); w.stack.pop()
    h=P('head',b,(0,-.105,.0)); h.push(scale=(1.1,.8,.8)); h.sphere(.045,m='rust',seg=16); h.stack.pop(); [h.sphere(.011,(x,-.03,.016),'amber',10) for x in(-.024,.024)]
    for k,s in((1,'L'),(-1,'R')): j=P('jaw.'+s,h,(k*.018,-.032,-.012)); j.tube([(0,0,0),(k*.022,-.028,0),(k*.004,-.056,0)],.007,'steel',8,4,r2=.002); h.tube([(k*.015,-.02,.03),(k*.035,-.055,.07),(k*.05,-.09,.065)],.0032,'copper',6,4)
    legs6(b,3,.062,.10,'iron',-.008,-.055,.055)
    jaw=lambda t:{'jaw.L':((0,0,-16*max(0,S(t,4))),Z),'jaw.R':((0,0,16*max(0,S(t,4))),Z)}
    fin('rust_bug',{'idle':(2,lambda t:{'head':((5*S(t,2),0,9*S(t)),Z),**jaw(t)}),'walk':(.6,crawl(3)),'gnaw':(.8,lambda t:{'head':((14+8*S(t,2),0,0),Z),**jaw(t)}),'scatter':(.8,lambda t:{'root':((160*ease(t),0,0),(0,.3*t,.22*math.sin(pi*t))),'shell.L':((0,0,-40*ease(t*3)),Z),'shell.R':((0,0,40*ease(t*3)),Z)})},ao=.05)
def rust_blob():
    start(62); q=random.Random(9); root=P('root'); b=P('hips',root,(0,0,.62)); b.sphere(.44,m='rust',seg=22,smooth=False)
    LOD[0]=.6
    for i in range(130):
        d=V([q.gauss(0,1) for _ in range(3)]).normalized(); eu=d.to_track_quat('Z','Y').to_euler(); b.push(d*q.uniform(.42,.56),[math.degrees(a) for a in eu]); b.push(rot=(q.uniform(-28,28),q.uniform(-28,28),q.uniform(0,360))); k=q.random()
        if k<.4: b.box((q.uniform(.12,.3),q.uniform(.1,.22),.02),m=q.choice(('rust','iron','copper','rust')),bev=.006,jit=.012)
        elif k<.55: b.gear(q.uniform(.07,.14),10,.035,m=q.choice(('rust','brass')),spokes=0)
        elif k<.7: b.cyl(.02,q.uniform(.15,.3),m='iron',seg=10)
        elif k<.8: b.torus(.07,.014,m='iron',seg=16,ms=6)
        else: b.push(scale=(1,1.35,.8)); b.sphere(.05,m='rust',seg=12); b.stack.pop(); [b.sphere(.010,(x,-.06,.02),'amber',8) for x in(-.02,.02)]
        b.stack.pop(); b.stack.pop()
    LOD[0]=1.0
    fin('rust_blob',{'idle':(2,lambda t:{'hips':((0,0,6*S(t)),(0,0,.015*S(t,3)))}),'roll':(1.2,lambda t:{'hips':((360*t,0,0),(0,0,.03*abs(S(t,2))))}),'attack':(1.2,lambda t:{'hips':((720*ease(t),0,0),(0,0,.7*math.sin(pi*t)))})},ao=.25)
def patrol_lamp():
    start(63); root=P('root'); b=P('hips',root,(0,0,.24)); b.box((.42,.56,.16),m='navy',bev=.05); b.ring(.2,.12,.05,(0,0,.10),'brass'); [b.box((.012,.012,.05),(-.15+.05*i,-.285,.0),'brass',bev=.002) for i in range(7)]
    for k,(x,y) in enumerate(((.24,-.19),(-.24,-.19),(.24,.19),(-.24,.19))): w=P(f'wheel.{k+1}',b,(x,y,-.09)); w.ring(.15,.10,.06,m='iron',axis='x',seg=28); w.cyl(.04,.08,m='brass',axis='x'); [w.box((.03,.03,.24),m='navy',rot=(60*i,0,0),bev=.005) for i in range(3)]
    n=P('spine',b,(0,.03,.10)); n.cyl(.04,.10,(0,0,.03),'steel'); n.spring(.058,.011,.62,9,(0,0,.38),'brass',seg=8); n.cyl(.028,.66,(0,0,.38),'steel')
    h=P('head',n,(0,0,.78)); h.push(rot=(0,0,0)); h.lathe([(0,.18),(.10,.17),(.16,.10),(.19,.0),(.20,-.12),(.205,-.12),(.20,.0),(.17,.11),(.10,.19),(0,.20)][::-1],(0,0,0),'navy','y',36); h.ring(.225,.17,.05,(0,-.13,0),'brass','y',36); h.cyl(.18,.02,(0,-.09,0),'amber','y',36); h.sphere(.185,(0,-.115,0),'glass',32,squash=.4,axis='y',lo=-90,hi=0); [h.box((.02,.10,.02),(0,-.20,.0),'brass') for _ in()]; h.lathe([(0,0),(.05,0),(.05,.03),(.02,.06),(0,.10)],(0,.05,.20),'brass',seg=18); h.stack.pop()
    w=lambda t,k=1:{f'wheel.{i}':((360*k*t,0,0),Z) for i in range(1,5)}
    fin('patrol_lamp',{'idle':(4,lambda t:{'head':((8,0,38*S(t)),Z)}),'walk':(1,lambda t:{**w(t,1),'spine':((3*S(t,2),0,0),Z),'head':((8,0,24*S(t)),Z)}),'alarm':(.8,lambda t:{'spine':((0,6*S(t,2),0),Z),'head':((-6,0,360*t),Z)}),'wind_down':(2,lambda t:{'spine':((34*ease(t),0,0),Z),'head':((40*ease(t),0,0),Z)})},ao=.2)
def glass_scorpion():
    start(64); root=P('root'); b=P('hips',root,(0,0,.22)); G='glassgreen'
    for i in range(4): b.push((0,-.16+.13*i,.02),scale=(1-.12*abs(i-1),.62,.55)); b.sphere(.17,m=G,seg=20,smooth=False); b.stack.pop(); b.ring(.13-.015*abs(i-1),.10,.02,(0,-.10+.13*i,.02),'copper','y',20) if i<3 else None
    b.tube([(0,-.22,.02),(0,.0,.05),(0,.27,.03)],.022,'cyanglow',8,5); h=P('head',b,(0,-.30,.03)); h.push(scale=(1,.8,.6)); h.sphere(.12,m=G,seg=16,smooth=False); h.stack.pop(); [h.sphere(.016,(x,-.085,.03),'cyanglow',10) for x in(-.045,-.018,.018,.045)]
    legs6(b,4,.13,.27,G,.0,-.20,.13)
    for s,k in(('L',1),('R',-1)): a=P('upper_arm.'+s,b,(k*.10,-.30,.02)); a.tube([(0,0,0),(k*.16,-.08,.06),(k*.17,-.26,.04)],.032,G,8,4); c=P('claw.'+s,a,(k*.17,-.28,.04)); c.prism([(0,.05),(-.07,-.03),(-.075,-.13),(-.02,-.26),(-.025,-.13),(0,-.08),(.025,-.13),(.02,-.26),(.075,-.13),(.07,-.03)],.05,m=G,bev=.012); c.sphere(.035,(0,0,0),'copper',12)
    pr=b; at=(0,.33,.03)
    for i in range(5): t=P(f'tail.{i+1}',pr,at,(-0,0,0)); t.push((0,.03,.05) if i else (0,.05,.02),scale=(.75,.75,1)); t.sphere(.075-.007*i,m=G,seg=14,smooth=False); t.stack.pop(); t.sphere(.022,m='copper',seg=10); pr=t; at=((0,.10,.07),(0,.05,.12),(0,-.02,.13),(0,-.09,.10),(0,0,0))[i]
    st=P('sting',pr,(0,-.10,.05)); st.tube([(0,0,0),(0,-.07,.02),(0,-.13,-.05)],.034,'cyanglow',10,5,r2=.003)
    tail=lambda k:{f'tail.{i}':((k,0,0),Z) for i in range(1,6)}
    fin('glass_scorpion',{'idle':(3,lambda t:{**tail(3*S(t)),'claw.L':((0,0,8*S(t,2)),Z),'claw.R':((0,0,-8*S(t,2)),Z)}),'walk':(.9,crawl(4,16,lambda t:tail(4*S(t,2)))),'attack':(1,lambda t:{**tail(keys(t,[(0,0.),(.35,-9.),(.5,20.),(.65,18.),(1,0.)])),'upper_arm.L':((0,0,18*S(t*.5)),Z),'upper_arm.R':((0,0,-18*S(t*.5)),Z)})},ao=.15)
def boiler():
    """끓는 헛돌이: a walking boiler that spits steam"""
    start(71); root=P('root'); b=P('hips',root,(0,0,.55)); b.lathe([(0,-.05),(.28,-.05),(.40,.06),(.43,.30),(.43,.62),(.36,.84),(.18,.95),(0,.96)],m='copper',seg=40); [b.ring(.447,.40,.055,(0,0,z),'brass',seg=40) for z in(.12,.66)]; [b.rivets(.447,18,.014,(0,0,z),'steel') for z in(.12,.66)]
    b.cyl(.085,.42,(-.16,.12,1.06),'iron'); b.ring(.105,.06,.05,(-.16,.12,1.26),'brass'); b.cyl(.04,.22,(.18,.10,.98),'brass'); b.sphere(.05,(.18,.10,1.1),'copper',14)
    window(b,.14,-.44,.36,'red'); [b.box((.26-.03*i,.03,.022),(0,-.435,.10-.035*i),'dark',bev=.006) for i in range(2)]; b.cyl(.075,.03,(.24,-.355,.60),'white','y',rot=(0,0,34)); b.ring(.09,.07,.045,(.24,-.36,.60),'brass','y',rot=(0,0,34))
    b.tube([(.36,.2,.2),(.52,.24,.35),(.5,.1,.62),(.30,-.02,.82)],.04,'copper',12); b.tube([(-.36,.2,.2),(-.52,.24,.35),(-.5,.1,.62),(-.30,-.02,.82)],.04,'copper',12)
    h=P('head',b,(0,-.18,.86)); h.sphere(.13,m='brass',seg=24); h.lathe([(0,0),(.075,0),(.07,.22),(.10,.30),(.14,.34),(.14,.37),(.09,.37),(.055,.30),(0,.28)],(0,-.08,.0),'iron','y',28,rot=(180,0,0)); h.ring(.10,.07,.04,(0,-.20,0),'copper','y'); [h.sphere(.022,(x,-.115,.09),'red',12) for x in(-.05,.05)]
    for s,k in(('L',1),('R',-1)):
        ua=P('upper_arm.'+s,b,(k*.46,0,.60)); ua.sphere(.08,m='brass',seg=18); limb(ua,.18,.05,at=(0,0,-.05)); fa=P('fore_arm.'+s,ua,(0,0,-.25)); joint(fa,.05,.09); limb(fa,.18,.06,at=(0,0,-.03)); ha=P('hand.'+s,fa,(0,0,-.23)); hand(ha,1.3,k)
        th=P('thigh.'+s,b,(k*.2,0,-.02)); th.sphere(.095,m='iron',seg=18); limb(th,.14,.07,'iron',at=(0,0,-.03)); sh=P('shin.'+s,th,(0,0,-.21)); joint(sh,.065,.12); limb(sh,.18,.075,at=(0,0,-.02)); ft=P('foot.'+s,sh,(0,0,-.26)); ft.box((.19,.30,.11),(0,-.04,-.005),'iron',bev=.03)
    puff=lambda t:{'hips':((0,0,0),(0,0,.012*S(t,3)))}
    def spit(t): k=keys(t,[(0,0.),(.35,1.),(.5,-1.),(1,0.)]); return {'hips':((-14*k,0,0),(0,.05*k,.03*k)),'head':((10*k,0,0),(0,.05*max(k,0),0)),'upper_arm.L':((20*k,-20*abs(k),0),Z),'upper_arm.R':((20*k,20*abs(k),0),Z)}
    fin('heotdori_boiler',{'idle':(2,lambda t:{**puff(t),'head':((3*S(t),0,10*S(t,1,.2)),Z),'upper_arm.L':((0,-14,0),Z),'upper_arm.R':((0,14,0),Z)}),'walk':(1,lambda t:{k:v for k,v in {**C.walk(24,16,.03,0,12,1,30)(t),'hips':((0,5*S(t),0),(0,0,.025*abs(S(t))))}.items() if k!='spine'}),'attack':(1.2,spit),'hit':(.5,lambda t:{'hips':((-14*S(t*.5),0,0),Z)}),'wind_down':(2.6,lambda t:{'hips':((0,0,0),(0,0,-.30*ease(t))),'head':((34*ease(t),0,0),Z),**{b+s:((a*ease(t),0,0),Z) for s in 'LR' for b,a in(('thigh.',-80),('shin.',84))}})},ao=.3)
def sheep():
    """뭉실양"""
    start(72); q=random.Random(3); root=P('root'); b=P('hips',root,(0,0,.52)); b.push(scale=(.8,1.2,.85)); b.sphere(.30,m='wool',seg=24); b.stack.pop()
    for i in range(170):
        d=V([q.gauss(0,1) for _ in range(3)]).normalized(); 
        if d.y<-.82: continue
        r=q.uniform(.055,.095); b.sphere(r,(d.x*.25,d.y*.36,d.z*.255),'wool',12,tint=q.uniform(.80,1))
    b.sphere(.07,(0,.42,.06),'wool',12); h=P('head',b,(0,-.36,.17)); h.push((0,-.10,.0),(20,0,0),(.85,1.25,.95)); h.sphere(.115,m='wool_dark',seg=22); h.stack.pop(); [h.sphere(q.uniform(.04,.065),(q.uniform(-.07,.07),-.02+q.uniform(-.05,.04),.10+q.uniform(-.02,.03)),'wool',10,tint=q.uniform(.85,1)) for _ in range(16)]
    for x in(-1,1): h.sphere(.021,(x*.078,-.155,.035),'white',14); h.sphere(.013,(x*.086,-.171,.036),'dark',12); h.push((x*.12,-.03,.04),(0,x*22,x*-14),(1.5,.45,.75)); h.sphere(.05,m='wool_dark',seg=14); h.stack.pop(); h.tube([(x*.06,-.01,.08),(x*.13,.05,.10),(x*.16,.02,.02),(x*.145,-.05,.0)],.022,'horn',10,5,r2=.006); h.sphere(.006,(x*.022,-.235,-.045),'dark',8)
    h.torus(.10,.014,(0,-.0,-.06),'leather',seg=20,rot=(40,0,0)); h.bell(.034,.05,(0,-.085,-.15))
    for s,k in(('L',1),('R',-1)):
        for n,y in(('fore_leg.',-.22),('hind_leg.',.22)): l=P(n+s,b,(k*.13,y,-.16)); l.lathe([(0,-.36),(.042,-.36),(.045,-.31),(.034,-.29),(.036,-.12),(.05,0),(0,.02)],m='wool_dark',seg=14); l.lathe([(0,-.362),(.046,-.362),(.046,-.31),(0,-.30)],m='dark',seg=14); l.sphere(.065,(0,0,-.01),'wool',12)
    lg=lambda a:{'fore_leg.L':((a,0,0),Z),'hind_leg.R':((a,0,0),Z),'fore_leg.R':((-a,0,0),Z),'hind_leg.L':((-a,0,0),Z)}
    fin('sheep',{'idle':(4,lambda t:{'head':((keys(t,[(0,0.),(.3,0.),(.45,38.),(.8,38.),(1,0.)])+3*S(t,8)*(.45<t<.8),0,8*S(t)),Z),'hips':((0,0,0),(0,0,.006*S(t,2)))}),'walk':(.9,lambda t:{**lg(24*S(t)),'hips':((0,3*S(t),0),(0,0,.015*abs(S(t)))),'head':((4*S(t,2),0,0),Z)}),'attack':(.6,lambda t:{'head':((20*S(t*.5),0,0),Z)}),'hit':(.5,lambda t:{'hips':((-10*S(t*.5),0,0),(0,0,.06*S(t*.5)))})},ao=.12)
RB.SLOT.update(ttalkkak=('ttalkkak',.8),heotdori_worker=('hollow',1.9),rust_bug=('rustbug',.6),heotdori_boiler=('boiler',1.7),sheep=('sheep',1.0),boss_mulle_chigi=('boss',5.0))
A={f.__name__:f for f in(boiler,sheep,ttalkkak,worker,mulle_chigi,dotdeung,nureum,big_hand,small_hand,juwodami,batchim,rust_bug,rust_blob,patrol_lamp,glass_scorpion)}
if __name__=='__main__':
    for n in sys.argv[1:]: A[n]()

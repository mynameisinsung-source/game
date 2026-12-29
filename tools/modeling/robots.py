"""딸깍 and the clockwork people (울림이 / 헛돌이)."""
import sys; from lib import *; import clips as C
from clips import S,Z,keys,ease
def P(n,par=None,at=(0,0,0),rot=(0,0,0)): return Part(n,par,at,rot)
def limb(p,L,r,m='oak',band='brass',r2=None,at=(0,0,0)):
    """hanging limb: shaped wooden core with metal cuffs"""
    r2=r2 or r*.82
    with p.push(at):
        p.lathe([(0,-L),(r2*.8,-L),(r2,-L+.02),(r*1.08,-L*.35),(r,-.03),(r*.8,0),(0,0)],m=m,seg=12)
        for z,q in((-L*.12,r*1.06),(-L*.86,r2*1.14)): p.ring(q+.012,q-.03,L*.1,(0,0,z),band,seg=20); 
        p.rivets(q+.012,6,.008,(0,0,-L*.86),'steel')
def joint(p,r,w,m='brass',at=(0,0,0)):
    p.cyl(r,w,at,m,'x',20); p.cyl(r*.55,w*1.25,at,'steel','x',14); p.bolt((at[0]+w*.62,at[1],at[2]),r*.3,'iron','x'); 
def hand(p,s=1,side=1,m='brass',worn=False,fingers=4):
    p.box((.075*s,.10*s,.09*s),(0,0,-.05*s),m,bev=.02*s); p.box((.03*s,.085*s,.07*s),(side*.03*s,0,-.05*s),'oak',bev=.01*s)
    for i in range(fingers):
        y=(i-(fingers-1)/2)*.027*s*(4/max(fingers,4))*(4/fingers); L=(.075,.085,.08,.065)[i%4]*s
        if worn: L*=.35
        p.box((.024*s,.022*s,L*.6),(-side*.004*s,y,-.095*s-L*.28),m,(0,side*6,0),bev=.006*s); 
        if not worn: p.box((.021*s,.02*s,L*.6),(-side*.018*s,y,-.095*s-L*.8),m,(0,side*22,0),bev=.006*s); p.cyl(.009*s,.024*s,(-side*.008*s,y,-.095*s-L*.55),'steel','y',8)
    p.box((.024*s,.024*s,.05*s),(-side*.01*s,-.06*s,-.055*s),m,(38,0,0),bev=.006*s); p.box((.021*s,.02*s,.04*s),(-side*.014*s,-.078*s,-.088*s),m,(12,0,0),bev=.005*s)
def window(p,r,y,z,lit='amber',cracked=False,bell=True,empty=False):
    """round chest window facing -Y with the soul bell inside"""
    p.push((0,y,z))
    p.cyl(r*.98,.02,(0,.075,0),'dark','y',28); p.ring(r*1.0,r*.92,.11,(0,.03,0),'dark','y',28)
    p.ring(r*1.28,r*.9,.05,(0,-.02,0),'brass','y',36,bev=.012); p.rivets(r*1.1,8,r*.085,(0,-.047,0),'steel','y' ) if False else None
    for i in range(8): a=pi/4*i+.39; p.sphere(r*.075,(r*1.1*math.cos(a),-.045,r*1.1*math.sin(a)),'steel',8)
    if bell: p.bell(r*.5,r*.85,(0,.02,-r*.45),lit); p.tube([(0,.02,r*.4),(0,.02,r*.92)],r*.04,'steel',sub=1)
    if empty: p.tube([(0,.03,r*.92),(0,.03,r*.55)],r*.045,'iron',sub=1); p.torus(r*.12,r*.035,(0,.03,r*.43),'iron','y',seg=16,ms=8)
    p.sphere(r*.93,(0,-.005,0),'glass' if lit!='red' else 'glass',24,squash=.32,axis='y',lo=-90,hi=0)
    if cracked:
        for a in((20,.9),(150,.8),(265,.95),(80,.5)): t=rad(a[0]); p.tube([(0.02*r,-.3*r,.05*r),(r*.4*a[1]*math.cos(t+.2),-.27*r,r*.4*a[1]*math.sin(t+.2)),(r*.85*a[1]*math.cos(t),-.12*r,r*.85*a[1]*math.sin(t))],r*.018,'white',6,2)
    p.stack.pop()
def torso(sp,R,H,z0,wood='oak',band='brass',lit='red',win=.10,sq=.86,**kw):
    """barrel chest made of staves"""
    sp.push((0,0,z0),scale=(1,sq,1)); n=14
    pr=[(R*.70,0),(R*.86,H*.12),(R*.98,H*.42),(R,H*.66),(R*.90,H*.88),(R*.70,H)]
    sp.lathe([(0,0)]+pr+[(0,H)],m=wood,seg=n,smooth=False)
    for h,q in((.10,.845),(.88,.905)): sp.ring(R*q+.016,R*q-.03,H*.085,(0,0,H*h),band,seg=32); sp.rivets(R*q+.018,10,.011,(0,0,H*h),'steel')
    sp.lathe([(R*.70,0),(R*.62,.03),(R*.34,.055),(0,.06)],(0,0,H-.004),band,seg=28); sp.lathe([(0,-.05),(R*.4,-.05),(R*.66,-.02),(R*.72,.004)],m=band,seg=28)
    sp.stack.pop(); window(sp,win,-R*sq*.985,z0+H*.56,lit,**kw)
def head_block(h,s=1,wood='oak',lit='red',plate='brass',eyes=2):
    h.cyl(.05*s,.08*s,(0,0,.0),'steel',seg=16); h.push((0,0,.03*s),scale=s)
    h.lathe([(0,0),(.095,0),(.135,.03),(.15,.12),(.145,.2),(.11,.255),(.05,.275),(0,.28)],m=wood,seg=16)
    h.ring(.158,.12,.03,(0,0,.215),'brass'); h.ring(.146,.11,.026,(0,0,.035),'brass')
    # faceplate
    h.push((0,-.118,.125),(4,0,0)); h.box((.2,.05,.165),(0,0,0),plate,bev=.045,seg=4,taper=(.86,1))
    if eyes==2:
        for x in(-.045,.045): h.ring(.031,.018,.024,(x,-.028,.02),'steel','y',18); h.cyl(.021,.012,(x,-.022,.02),'dark','y',16); h.sphere(.010,(x,-.029,.02),lit,10)
    for i in range(3): h.box((.07-.012*i,.006,.008),(0,-.0265,-.028-.017*i),'dark',bev=.002)
    h.stack.pop()
    for x in(-1,1): h.cyl(.045,.035,(x*.15,0,.125),'brass','x',18); h.bolt((x*.168,0,.125),.014,'steel','x')
    h.stack.pop()
def automaton(name,lit='red',wood='oak',arm=1,wide=1,opts=(),legs=1,win=.10,plate='brass'):
    reset(); Part.all=[]; random.seed(name)
    hz=.72*legs; root=P('root'); hips=P('hips',root,(0,0,hz)); sp=P('spine',hips,(0,0,.07)); R=.235*wide
    hips.box((.26*wide,.17,.12),(0,0,.01),wood,bev=.03); hips.ring(.13*wide,.05,.05,(0,0,.075),'brass'); hips.box((.3*wide,.10,.05),(0,0,-.02),'brass',bev=.015); hips.box((.12,.02,.15),(0,-.095,-.05),'leather',bev=.006,taper=(1.4,1))
    sp.cyl(.08,.1,(0,0,.03),'iron'); torso(sp,R,.42,.06,wood,lit=lit,win=win)
    hd=P('head',sp,(0,0,.53)); head_block(hd,1.2,wood,lit,plate)
    for s,x in(('L',1),('R',-1)):
        ua=P('upper_arm.'+s,sp,(x*(R+.085),0,.38)); ua.sphere(.078,(0,0,0),'brass',20); limb(ua,.27*arm,.052,wood,at=(0,0,-.05)); 
        ua.lathe([(.11,-.05),(.115,-.02),(.10,.045),(.06,.085),(0,.095)],m=wood,seg=12,rot=(0,x*24,0)); ua.ring(.12,.09,.022,(0,0,0),'brass',rot=(0,x*24,0),) if False else None
        fa=P('fore_arm.'+s,ua,(0,0,-.32*arm-.02)); joint(fa,.05,.085); limb(fa,.23*arm,.055,wood,r2=.045,at=(0,0,-.04))
        ha=P('hand.'+s,fa,(0,0,-.23*arm-.052)); ha.sphere(.036,(0,0,.004),'steel',14)
        g=P('gear.'+s,sp,(x*(R+.018),.06,.40)); g.gear(.075,10,.03,axis='x',spokes=0)
        th=P('thigh.'+s,hips,(x*.095*wide,0,-.05)); th.sphere(.068,m='brass',seg=18); limb(th,.27*legs,.062,wood,at=(0,0,-.03))
        sh=P('shin.'+s,th,(0,0,-.31*legs-.01)); joint(sh,.052,.09); sh.box((.075,.03,.085),(0,-.05,0),'brass',bev=.012); limb(sh,.22*legs,.055,wood,r2=.05,at=(0,0,-.035))
        ft=P('foot.'+s,sh,(0,0,-hz+.05+.31*legs+.06+.0)); ft.box((.115,.21,.065),(0,-.035,-.0),wood,bev=.02,taper=(.9,.86)); ft.box((.12,.07,.072),(0,-.115,0),'iron',bev=.02); ft.box((.125,.22,.022),(0,-.035,-.035),'iron',bev=.006); ft.cyl(.035,.09,(0,.02,.04),'brass','x',14)
        if ('hammer' in opts or 'claw' in opts) and s=='R': continue
        hand(ha,1.25,x)
    return root
B=None
def parts(): return {p.name:p for p in Part.all}
def std(drop,extra=None,legs=1,**w): 
    d={'idle':(3,C.idle()),'walk':(1.1,C.walk(**w)),'attack':(1.1,C.attack()),'hit':(.5,C.hit),'wind_down':(2.6,C.wind_down(drop)),'talk':(3,C.talk)}; d.update(extra or {}); return d
SLOT={} # name -> (file name in the game, height in metres); used when PRE=game
def height():
    zs=[(p.world@v.co).z for p in Part.all for v in p.bm.verts]; return max(zs)-min(0,min(zs))
def finish(name,cl,ao=.3):
    print('TRIS',name,tris(),'h=%.2f'%height()); k=1; path=f'{OUT}/characters/{name}.glb'
    if PRE=='game':
        n,h=SLOT[name]; k=h/height(); rescale(k); path=f'{OUT}/game/{n}.glb'
        if name=='boss_mulle_chigi': cl={**cl,'attack':cl['slam']}
    build_rigged(name,cl,ao=ao*k,lk=k); export(path,True)

def ttalkkak():
    reset(); Part.all=[]; random.seed(4)
    root=P('root'); body=P('hips',root,(0,0,.17)); s=.0
    # bell body: rim at the bottom
    body.bell(.185,.30,(0,0,-.03),seg=56,thick=.1); body.lathe([(0,.03),(.10,.03),(.14,.0)],(0,0,-.01),'iron',seg=24)
    window(body,.062,-.128,.125,bell=False,empty=True)
    # worn engraving on the back, mostly rubbed out
    rnd=random.Random(2)
    for row,z in enumerate((.17,.145,.12)):
        for i in range(7):
            if rnd.random()<.35: continue
            a=rad(90+(i-3)*11); r=__import__('numpy').interp((z+.03)/.30,[0,.09,.2,.36,.55,.72,.85],[1,.93,.8,.7,.64,.6,.54])*.185; 
            with body.push((r*math.cos(a),r*math.sin(a),z),(0,0,math.degrees(a)-90)):
                body.box((rnd.uniform(.006,.015),.004,.004),(0,0,rnd.uniform(-.004,.004)),'dark',(0,rnd.choice((0,90,45,-45)),0),bev=.001); 
    # flour: a dusted crust patch on his right side, laid just above the brass
    prof=[(1,0),(.985,.03),(.93,.09),(.80,.20),(.70,.36),(.64,.55),(.60,.72),(.54,.85),(.42,.94)]; import numpy as np
    def flour(u,v):
        a=rad(142+92*u+14*math.sin(9*v)+7*math.sin(23*v+1)); h=.05+(.70+.05*math.sin(11*u))*v; r=np.interp(h,[b for a_,b in prof],[a_ for a_,b in prof])*.185+.0022; return (r*math.cos(a),r*math.sin(a),h*.30-.03)
    body.cloth(flour,26,20,'floured',.0025,tint=1.,uvscale=(.36,.34))
    for i in range(46):
        a=rad(rnd.choice((rnd.gauss(140,9),rnd.gauss(232,6)))); h=rnd.uniform(.08,.85); r=np.interp(h,[b for a_,b in prof],[a_ for a_,b in prof])*.185+.001; body.sphere(rnd.uniform(.002,.006),(r*math.cos(a),r*math.sin(a),h*.3-.03),'flour',8,squash=.5)
    hd=P('head',body,(0,0,.275)); hd.cyl(.05,.05,(0,0,.01),'steel'); hd.spring(.058,.006,.045,3,(0,0,.012),'brass')
    hd.lathe([(0,.028),(.135,.028),(.150,.036),(.152,.052),(.146,.066),(.12,.082),(.115,.098),(.08,.112),(.03,.118),(0,.118)],m='brass',seg=44); hd.rivets(.133,14,.0065,(0,0,.074),'steel'); hd.ring(.156,.13,.012,(0,0,.044),'copper',seg=44)
    hd.lathe([(0,0),(.022,0),(.026,.008),(.012,.018),(.012,.026),(.02,.034),(.018,.046),(0,.05)],(0,0,.114),'brass',seg=18)
    # the one eye
    hd.push((0,-.142,.066)); hd.ring(.066,.045,.055,(0,-.012,0),'brass','y',32,bev=.008); hd.ring(.058,.05,.07,(0,-.012,0),'copper','y',32)
    hd.cyl(.047,.02,(0,.004,0),'dark','y',28); hd.sphere(.043,(0,-.006,0),'amber',28,squash=.35,axis='y'); hd.sphere(.017,(0,-.020,0),'dark',18,squash=.3,axis='y'); hd.sphere(.049,(0,-.022,0),'glass',28,squash=.5,axis='y',lo=-90,hi=0); hd.stack.pop()
    lid=P('eyelid',hd,(0,-.150,.066)); lid.sphere(.072,(0,0,0),'brass',32,lo=38,hi=90,rot=(-14,0,0))
    for s_,x in(('L',1),('R',-1)):
        ua=P('upper_arm.'+s_,body,(x*.128,0,.185)); ua.sphere(.024,m='copper',seg=16); ua.cyl(.032,.012,(-x*.008,0,0),'iron','x'); ua.cyl(.0125,.10,(x*.008,0,-.06),'brass',seg=12); ua.ring(.0175,.008,.012,(x*.008,0,-.035),'copper',seg=14)
        fa=P('fore_arm.'+s_,ua,(x*.008,0,-.115)); fa.sphere(.02,m='copper',seg=14); fa.lathe([(0,-.09),(.022,-.09),(.0235,-.075),(.016,-.02),(.012,-.012),(0,-.012)],m='brass',seg=14); fa.ring(.026,.015,.012,(0,0,-.085),'copper',seg=16)
        ha=P('hand.'+s_,fa,(0,0,-.095)); ha.sphere(.021,(0,0,-.012),'brass',14)
        for k in range(3):
            a=k*120+(90 if x>0 else -90); 
            with ha.push((0,0,-.016),(0,0,a)): ha.tube([(.012,0,-.006),(.028,0,-.022),(.026,0,-.042),(.014,0,-.056)],.0078,'copper',8,3,r2=.006)
        th=P('thigh.'+s_,body,(x*.07,0,-.005)); th.sphere(.03,m='iron',seg=14); th.cyl(.025,.055,(0,0,-.03),'copper',seg=14)
        sh=P('shin.'+s_,th,(0,0,-.062)); sh.sphere(.026,m='steel',seg=14); sh.cyl(.028,.05,(0,0,-.03),'brass',seg=16,r2=.024); ft=P('foot.'+s_,sh,(0,0,-.068)); 
        ft.lathe([(0,-.035),(.05,-.035),(.054,-.028),(.05,-.004),(.03,.014),(0,.018)],(0,-.014,0),'brass',seg=20); ft.ring(.056,.04,.01,(0,-.014,-.029),'iron',seg=20)
    base={'upper_arm.L':((0,-16,0),Z),'upper_arm.R':((0,16,0),Z),'fore_arm.L':((-22,0,0),Z),'fore_arm.R':((-22,0,0),Z)}
    blink=lambda t,at: (58*max(0,1-abs(t-at)/.035),0,0)
    def idle(t): b=S(t); return {**base,'hips':((0,1.2*S(t,1,.2),0),(0,0,.003*b)),'head':((2*b,0,9*S(t,1,.1)),(0,0,.002*S(t,2))),'upper_arm.L':((3*b,-16-2*b,0),Z),'upper_arm.R':((3*b,16+2*b,0),Z),'eyelid':(blink(t,.62),Z)}
    def walk(t):
        r={**base,'hips':((3,7*S(t),3*S(t)),(0,0,.012*abs(S(t,1,.25)))),'head':((-2,-6*S(t),-2*S(t)),Z)}
        for s_,p,o in(('L',0,-1),('R',.5,1)): sw=max(0,S(t,1,p+.25)); r['thigh.'+s_]=((-34*S(t,1,p),0,0),(0,0,.014*sw)); r['shin.'+s_]=((30*sw,0,0),Z); r['foot.'+s_]=((34*S(t,1,p)-30*sw,0,0),Z); r['upper_arm.'+s_]=((26*S(t,1,p),o*22,0),Z)
        return r
    def click(t):
        """the little jolt when he is startled or glad: 'ttal-kkak'"""
        j=keys(t,[(0,0.),(.08,1.),(.2,0.),(.3,.7),(.45,0.),(1,0.)]); return {**base,'hips':((-5*j,0,0),(0,0,.03*j)),'head':((-10*j,0,0),(0,0,.022*j)),'upper_arm.L':((-20*j,-16-50*j,0),Z),'upper_arm.R':((-20*j,16+50*j,0),Z),'eyelid':((-26*j,0,0),Z)}
    def stairs(t):
        """one step down, both feet together"""
        u=keys(t,[(0,0.),(.35,.05),(.6,0.),(.8,-.0),(1,0.)]); q=keys(t,[(0,0.),(.18,1.),(.35,-.3),(.6,1.),(1,0.)]); return {**base,'hips':((8*max(q,0),0,0),(0,0,u-.012*max(q,0))),'thigh.L':((-14*q,0,0),Z),'thigh.R':((-14*q,0,0),Z),'shin.L':((14*q,0,0),Z),'shin.R':((14*q,0,0),Z),'head':((8*q,0,0),Z),'upper_arm.L':((0,-16-26*max(q,0),0),Z),'upper_arm.R':((0,16+26*max(q,0),0),Z)}
    def sit(t): b=S(t); return {**base,'hips':((-3+b,0,0),(0,0,-.105)),'thigh.L':((-82,0,8),Z),'thigh.R':((-82,0,-8),Z),'shin.L':((10,0,0),Z),'shin.R':((10,0,0),Z),'head':((3+2*b,0,14*S(t,1,.1)),Z),'eyelid':(blink(t,.4),Z)}
    def talk(t): r=idle(t); r['head']=((6*S(t,3),0,5*S(t,1)),(0,0,.004*abs(S(t,4)))); r['upper_arm.R']=((-50+8*S(t,2),22,0),Z); r['fore_arm.R']=((-60+16*S(t,3),0,0),Z); return r
    finish('ttalkkak',{'idle':(4,idle),'walk':(.8,walk),'click':(.7,click),'step_down':(1,stairs),'sit':(4,sit),'talk':(2.4,talk)},ao=.12)

def worker(): automaton('heotdori_worker'); p=parts(); p['spine'].tube([(-.16,-.20,.44),(0,-.235,.30),(.19,-.17,.14),(.1,.2,.12)],.016,'leather',8,flat=.4); p['spine'].box((.13,.07,.11),(.21,-.10,.11),'leather',(0,0,30),bev=.02); finish('heotdori_worker',std(.60))
def carrier():
    automaton('heotdori_carrier',arm=1.32); s=parts()['spine']
    for x in(-.15,.15): s.box((.045,.05,.86),(x,.27,.33),'pine',(6,0,0),bev=.012); s.tube([(x,-.0,.49),(x*1.05,-.2,.40),(x*1.1,-.17,.2),(x,.2,.1)],.018,'leather',8,flat=.4); s.box((.045,.32,.045),(x,.42,.02),'pine',(-14,0,0),bev=.012); s.tube([(x,.58,-.0),(x,.30,.3)],.012,'canvas',6,1)
    for z in(.0,.24,.5,.7): s.box((.36,.035,.045),(0,.285-(z-.33)*.1,z),'pine',bev=.01)
    s.box((.40,.27,.24),(0,.46,.19),'pine',(-3,0,2),bev=.014); 
    for x in(-.17,.17): s.box((.05,.285,.255),(x,.46,.19),'iron',(-3,0,2),bev=.008)
    s.box((.3,.23,.17),(.02,.45,.40),'oak',(-3,0,-9),bev=.012); s.tube([(-.2,.3,.1),(-.19,.44,.5),(.0,.46,.51),(.19,.45,.5),(.2,.3,.1)],.011,'canvas',6)
    finish('heotdori_carrier',std(.60,{'walk':(1.3,C.walk(20,12,.02,11))}))
def sailor():
    automaton('heotdori_sailor',wood='driftwood',wide=.86); s=parts()['spine']
    for sd,x in(('L',1),('R',-1)):
        w=P('sail.'+sd,s,(x*.08,.21,.36)); w.tube([(0,0,0),(x*.42,.05,.36),(x*.82,.10,.53)],.017,'pine',r2=.01); w.tube([(0,0,-.02),(x*.46,.06,-.03),(x*.80,.1,-.26)],.014,'pine',r2=.008); w.sphere(.035,m='brass',seg=14)
        def f(u,v,x=x):
            r=.82*u*(1-(.10*abs(math.sin(9*v+x)) if u>.9 else 0)-(.13 if u>.9 and .4<v<.55 else 0)); a=rad(31-46*v); return (x*(r*math.cos(a)+.03),.02+.10*u+.07*math.sin(pi*v)*u,r*math.sin(a)*1.15-.02)
        w.cloth(f,12,14,'canvas',.008); w.box((.09,.012,.08),(x*.30,.075,.10),'redsail',(0,x*20,0),bev=.003)
    fl={'sail.L':None}
    def fly(t): k=S(t); r=C.idle()(t); r.update({'root':(Z,(0,0,.06*S(t,1,.25))),'hips':((22,0,0),Z),'sail.L':((0,-26*k,8*k),Z),'sail.R':((0,26*k,-8*k),Z),'thigh.L':((14+4*k,0,0),Z),'thigh.R':((22-4*k,0,0),Z),'shin.L':((26,0,0),Z),'shin.R':((34,0,0),Z),'upper_arm.L':((-30,-24,0),Z),'upper_arm.R':((-30,24,0),Z)}); return r
    finish('heotdori_sailor',std(.60,{'fly':(1,fly)}))
def nailer():
    automaton('heotdori_nailer',wide=1.16,opts=('hammer',),arm=1.05); p=parts(); h=p['hand.R']
    h.cyl(.05,.12,(0,0,-.05),'iron'); h.cyl(.028,.16,(0,0,-.14),'steel'); h.push((0,0,-.27)); h.box((.17,.34,.17),m='iron',bev=.028); h.ring(.02,.0,.01) if False else None
    for y in(-.17,.17): h.cyl(.098,.05,(0,y,0),'steel','y',24)
    h.box((.185,.05,.185),(0,0,0),'rust',bev=.01); h.stack.pop()
    s=p['spine']; s.box((.30,.10,.17),(0,.24,.30),'leather',bev=.03)
    for i in range(7): s.cyl(.008,.2,(-.11+.037*i,.25,.40+.012*(i%3)),'steel',seg=8); s.cyl(.018,.01,(-.11+.037*i,.25,.50+.012*(i%3)),'rust',seg=10)
    s.sphere(.13,(-.30,0,.42),'iron',20,lo=0,squash=.7); s.rivets(.12,8,.011,(-.30,0,.43),'rust')
    def slam(t): r=C.attack()(t); r['upper_arm.R']=((keys(t,[(0,0.),(.4,-172.),(.52,-28.),(.78,-28.),(1,0.)]),6,0),Z); r['spine']=((keys(t,[(0,0.),(.4,-14.),(.52,38.),(.78,34.),(1,0.)]),0,0),Z); r['hips']=(Z,(0,0,keys(t,[(0,0.),(.4,.0),(.52,-.05),(.78,-.05),(1,0.)]))); return r
    finish('heotdori_nailer',std(.60,{'attack':(1.6,slam)}))
def wraps(p,at,r,n=3,hang=0,seed=1,ll=4.2):
    """white cloth bandage around a joint, optional strips hanging like willow leaves"""
    q=random.Random(seed)
    for i in range(n): p.torus(r,r*.30,(at[0],at[1],at[2]+(i-(n-1)/2)*r*.42),'whitecloth',seg=18,ms=8,rot=(q.uniform(-13,13),q.uniform(-13,13),0),tint=q.uniform(.85,1))
    for i in range(hang):
        a=2*pi*i/hang+q.random(); L=q.uniform(.7,1.3)*r*ll; w=r*.62; c,s_=math.cos(a),math.sin(a); ph=q.random()*6
        p.cloth(lambda u,v:(at[0]+c*(r*1.15+.25*r*math.sin(3*v+ph)*v)-s_*w*(u-.5)*(1-.35*v*v),at[1]+s_*(r*1.15+.25*r*math.sin(3*v+ph)*v)+c*w*(u-.5)*(1-.35*v*v),at[2]-L*v),2,9,'whitecloth',.004,uvscale=(.06,.3),tint=q.uniform(.88,1))
def swim():
    automaton('swim',lit='amber',legs=1.42,arm=1.38,wide=.84,win=.088); p=parts()
    hd=p['head']; hd.clear(); hd.cyl(.04,.12,(0,0,.02),'steel'); hd.push((0,0,.06)); hd.lathe([(0,0),(.07,0),(.105,.05),(.125,.15),(.115,.26),(.07,.325),(0,.34)],m='oak',seg=18); hd.push((0,-.055,.17),scale=(1,.72,1.35)); hd.sphere(.112,m='mirror',seg=40,axis='y',lo=-90,hi=8); hd.torus(.112,.009,(0,.008,0),'brass','y',seg=40); hd.stack.pop(); hd.stack.pop()
    q=random.Random(5)
    for i in range(13): # veil of strips from the crown
        a=rad(25+130*i/12); L=q.uniform(.40,.72); c,s_=math.cos(a),math.sin(a); ph=q.random()*6
        hd.cloth(lambda u,v:(c*(.125+.05*math.sin(2.4*v+ph)*v+.05*v)-s_*.052*(u-.5)*(1-.3*v),s_*(.125+.05*math.sin(2.4*v+ph)*v+.05*v)+c*.052*(u-.5)*(1-.3*v),.345-L*v-.02*(1-v)),2,12,'whitecloth',.004,uvscale=(.06,.5),tint=q.uniform(.86,1))
    hd.torus(.122,.013,(0,0,.335),'whitecloth',seg=28); hd.torus(.118,.012,(0,0,.352),'whitecloth',seg=28,rot=(6,4,0)); hd.sphere(.118,(0,0,.33),'whitecloth',24,lo=0,squash=.35)
    for s,x in(('L',1),('R',-1)):
        wraps(p['upper_arm.'+s],(0,0,-.03),.085,3,5,x+3); wraps(p['fore_arm.'+s],(0,0,0),.064,3,4,x+7); wraps(p['hand.'+s],(0,0,.0),.052,3,3,x+11); wraps(p['shin.'+s],(0,0,0),.066,3,3,x+15); wraps(p['foot.'+s],(0,0,.06),.058,2,0,x+17); wraps(p['thigh.'+s],(0,0,-.03),.074,2,0,x+20)
    h=p['hand.R']; h.clear(); hand(h,1.25,-1,worn=True); wraps(h,(0,0,0),.052,3,3,31)
    sp=p['spine']; wraps(sp,(0,0,.02),.12,3,8,41); wraps(sp,(0,0,.51),.075,3,0,42)
    finish('swim',{'idle':(5,C.idle(.8,5)),'walk':(1.7,C.walk(18,9,.012,1,5,.5,30)),'talk':(4.5,C.talk),'step_back':(1.4,lambda t:{'hips':((-4*S(t*.5),0,0),(0,.12*S(t*.5),0)),'thigh.L':((18*S(t*.5),0,0),Z),'head':((-10*S(t*.5),0,0),Z),'upper_arm.R':((-30*S(t*.5),10,0),Z),'fore_arm.R':((-50*S(t*.5),0,0),Z)}),'hit':(.5,C.hit)})
def mudeon():
    reset(); Part.all=[]; random.seed(9); root=P('root'); hips=P('hips',root,(0,0,.78)); hips.box((.62,.36,.2),m='oak',bev=.05); hips.box((.68,.40,.07),(0,0,.02),'iron',bev=.02); sp=P('spine',hips,(0,0,.12))
    W,D,H=1.0,.56,.98; sp.box((W*.9,D*.9,H),(0,0,H/2),'dark',bev=.05)
    for i in range(7): sp.box((W/7-.006,D,H*.98),(-W/2+W/7*(i+.5),0,H/2),'oak',bev=.018,tint=random.uniform(.72,1))
    for z in(.10,.86): 
        sp.box((W+.05,D+.05,.10),(0,0,z),'iron',bev=.018)
        for i in range(8): sp.sphere(.02,(-W/2+.06+i*(W-.12)/7,-D/2-.027,z),'steel',10,axis='y')
    for x in(-1,1): sp.box((.09,D+.06,H*.9),(x*(W/2-.02),0,H/2),'iron',bev=.02)
    window(sp,.17,-D/2-.03,.50,'amber'); sp.box((.16,.012,.07),(.33,-D/2-.012,.72),'brass',bev=.006)
    for i,dx in enumerate((-.055,-.03,-.008,.012,.034,.055)): sp.box((.008,.006,.032 if i!=1 else .006),(.33+dx,-D/2-.02,.72),'dark',bev=.001)
    hd=P('head',sp,(0,-.06,H-.02)); head_block(hd,1.02,'oak','amber')
    # moss and flowers on the left shoulder
    q=random.Random(12)
    for i in range(30): a,b=q.uniform(.12,.56),q.uniform(-.27,.27); sp.sphere(q.uniform(.05,.10),(a,b,H+.0+q.uniform(-.02,.012)),'moss',12,squash=.42,tint=q.uniform(.7,1))
    for i in range(11): 
        a,b,h=q.uniform(.18,.5),q.uniform(-.22,.2),q.uniform(.06,.13); sp.tube([(a,b,H),(a+q.uniform(-.02,.02),b,H+h)],.004,'leaf',5,1); 
        for k in range(5): t=2*pi*k/5; sp.sphere(.013,(a+.014*math.cos(t),b+.014*math.sin(t),H+h),'petal',8,squash=.5)
        sp.sphere(.009,(a,b,H+h+.004),'yellow',8)
    for i in range(16): a=q.uniform(.1,.52); L=q.uniform(.06,.22); sp.sphere(.035,(a,-D/2-.012,H-L*q.random()),'moss',10,squash=.6,axis='y',tint=q.uniform(.7,1))
    g=P('gear.L',sp,(.2,D/2+.06,.55)); g.gear(.17,14,.06,axis='y'); g=P('gear.R',sp,(-.115,D/2+.06,.60)); g.gear(.121,10,.06,m='copper',axis='y')
    # normal arm (left)
    ua=P('upper_arm.L',sp,(W/2+.13,0,H*.80)); ua.sphere(.15,m='brass',seg=24); limb(ua,.40,.095,at=(0,0,-.1)); fa=P('fore_arm.L',ua,(0,0,-.52)); joint(fa,.095,.17); limb(fa,.36,.105,r2=.09,at=(0,0,-.07)); ha=P('hand.L',fa,(0,0,-.44)); ha.sphere(.075,m='steel',seg=16); hand(ha,2.5,1)
    # crane arm (right)
    ua=P('upper_arm.R',sp,(-W/2-.18,0,H*.80)); ua.cyl(.21,.24,m='iron',axis='x',seg=28); ua.cyl(.12,.30,m='brass',axis='x'); ua.box((.20,.20,.50),(0,0,-.30),'iron',bev=.03)
    for z in(-.18,-.42): ua.box((.225,.225,.05),(0,0,z),'rust',bev=.01)
    fa=P('fore_arm.R',ua,(0,0,-.58)); fa.cyl(.15,.26,m='brass',axis='x',seg=26); fa.box((.22,.24,.40),(0,0,-.24),'iron',bev=.035,taper=(.9,.9)); fa.cyl(.03,.42,(.08,-.13,-.2),'steel'); fa.cyl(.045,.2,(.08,-.13,-.12),'copper'); fa.cyl(.03,.42,(-.08,-.13,-.2),'steel'); fa.cyl(.045,.2,(-.08,-.13,-.12),'copper')
    ha=P('hand.R',fa,(0,0,-.48)); ha.cyl(.13,.09,(0,0,-.02),'brass'); 
    for i,n in enumerate(('claw.1','claw.2','claw.3')):
        a=120*i+90; c=P(n,ha,(.09*math.cos(rad(a)),.09*math.sin(rad(a)),-.05),(0,0,a)); c.cyl(.035,.09,m='steel',axis='y',seg=14); pr=[(0,.035),(.10,-.02),(.15,-.13),(.12,-.25),(.03,-.33),(.055,-.23),(.075,-.13),(.04,-.06),(-.03,-.03)]; c.prism([(x,y) for x,y in pr][::-1],.075,m='iron',rot=(90,0,0),bev=.01)
    for s,x in(('L',1),('R',-1)):
        th=P('thigh.'+s,hips,(x*.2,0,-.06)); th.sphere(.12,m='iron',seg=20); limb(th,.25,.115,band='iron',at=(0,0,-.05)); sh=P('shin.'+s,th,(0,0,-.32)); joint(sh,.095,.18); limb(sh,.24,.125,band='iron',r2=.13,at=(0,0,-.05)); ft=P('foot.'+s,sh,(0,0,-.33)); ft.box((.29,.40,.13),(0,-.05,-.005),'oak',bev=.035); ft.box((.30,.13,.14),(0,-.19,-.0),'iron',bev=.03)
    cl={'claw.1':((0,0,0),Z)}
    def grab(t): k=keys(t,[(0,0.),(.3,1.),(.5,0.),(1,0.)]); u=keys(t,[(0,0.),(.35,-70.),(.7,-70.),(1,0.)]); r={'upper_arm.R':((u,4,0),Z),'spine':((0,0,16*ease(t*3)*(1-ease(t*2-1))),Z)}; r.update({f'claw.{i}':((0,-34*k,0),Z) for i in(1,2,3)}); return r
    finish('mudeon',{'idle':(4,C.idle(.7,7)),'walk':(1.6,C.walk(20,12,.03,3,8,.7,28)),'talk':(4,lambda t:{**C.talk(t),'upper_arm.R':((0,6,0),Z),'fore_arm.R':((-10,0,0),Z),'upper_arm.L':((-30+6*S(t),-10,0),Z),'fore_arm.L':((-50+10*S(t,2),0,0),Z)}),'grab':(1.8,grab),'attack':(1.3,C.attack()),'hit':(.5,C.hit)})
A={f.__name__:f for f in(ttalkkak,worker,carrier,sailor,nailer,swim,mudeon)}
if __name__=='__main__':
    for n in sys.argv[1:]: A[n]()

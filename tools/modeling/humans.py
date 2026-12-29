"""People, built as jointed dolls (interim models: same bones and clips as the clockwork people, so a generated
replacement with the same clip names can drop in)."""
import sys; from lib import *; import robots as RB, clips as C
from robots import P,finish
from clips import S,Z,keys,ease
import numpy as np
def ell(p,r,at,m='paint',col=None,seg=20,rot=(0,0,0),tint=1,**k): p.push(at,rot,r); p.sphere(1,m=m,seg=seg,col=col,tint=tint,**k); p.stack.pop()
def lock(p,a,b,c,w,col,flat=.45,tint=None,tip=.12): p.tube([a,b,c],w,'paint',8,5,flat=flat,r2=w*tip,col=col,tint=tint if tint else random.uniform(.78,1))
def face(h,o):
    sk=o['skin']; W=o.get('headw',1)
    ell(h,(.150*W,.150,.165),(0,0,.20),col=sk,seg=36); ell(h,(.118*W,.115,.105),(0,-.024,.098),col=sk,seg=30); h.cyl(.055,.13,(0,.012,.01),'paint',col=sk,seg=18,tint=.9)
    for x in(-1,1): ell(h,(.022,.038,.050),(x*.150*W,.012,.165),col=sk,rot=(0,x*12,0),seg=14); ell(h,(.010,.022,.030),(x*.163*W,.004,.166),col=o.get('blush','c97a62'),seg=10)
    ell(h,(.024,.032,.024) if not o.get('bignose') else (.036,.044,.034),(0,-.150,.142),col=o.get('nose',sk),seg=16)
    eh=o.get('eye',1.); lid=o.get('lid',0)
    for x in(-1,1):
        e=(x*.058*W,-.128,.182); ell(h,(.031,.020,.036*eh),e,'gloss','fbf7ef',20,(0,0,x*16)); ell(h,(.0195,.010,.025*eh),(e[0]*.97,e[1]-.0155,e[2]-.002),'gloss',o.get('iris','4a3020'),16,(0,0,x*14)); ell(h,(.0100,.006,.0135*eh),(e[0]*.96,e[1]-.0235,e[2]-.002),'gloss','120c0a',12); ell(h,(.0052,.004,.0055),(e[0]*.96-.007,e[1]-.0265,e[2]+.010),'white',None,8)
        h.push((e[0],e[1]-.004,e[2]),(0,0,x*16)); h.push(rot=(-lid,0,0)); h.push(scale=(.034,.0235,.040*eh)); h.sphere(1,m='paint',col=sk,seg=20,lo=38,hi=90,tint=.96); h.stack.pop(); h.stack.pop(); h.stack.pop()
        h.tube([(x*.030*W,-.1555,.232+o.get('brow',0)*-.010),(x*.062*W,-.150,.241),(x*.096*W,-.122,.229+o.get('brow',0)*.006)],.0085*o.get('browk',1),'paint',8,4,col=o['hair'],r2=.004)
        ell(h,(.030,.010,.018),(x*.090*W,-.112,.120),col=o.get('blush','d98a70'),seg=14,rot=(0,0,x*36))
    sm=o.get('smile',.5); h.tube([(-.034,-.136,.083+.010*sm),(-.016,-.1425,.079),(0,-.1440,.078-.003*sm),(.016,-.1425,.079),(.034,-.136,.083+.010*sm)],.0046,'paint',6,4,col='6b2f28')
    if o.get('wrinkle'): [h.tube([(x*.105*W,-.112,.180+z),(x*.124*W,-.094,.180+z*2.2)],.0022,'paint',5,1,col=o.get('blush','a8654f')) for x in(-1,1) for z in(-.008,0,.008)]; [h.tube([(x*.030,-.146,.118),(x*.050,-.134,.098),(x*.052,-.128,.080)],.0024,'paint',5,3,col=o.get('blush','a8654f')) for x in(-1,1)]
def cap(h,col,top=1.0,lo=8,w=1): h.push((0,.012,.205),(-16,0,0),(.166*w,.166,.176*top)); h.sphere(1,m='paint',col=col,seg=32,lo=lo,hi=90,tint=.86); h.stack.pop(); ell(h,(.158*w,.115,.150),(0,.055,.195),col=col,seg=28,tint=.82)
def tuft(h,col,n,lo,hi,L,w,q,front=True,z0=.235):
    """ring of chunky locks from the crown"""
    for i in range(n):
        a=rad(lo+(hi-lo)*(i+.5)/n+q.uniform(-5,5)); c,s=math.cos(a),math.sin(a); l=L*q.uniform(.8,1.25)*(.55 if s<-.35 and front else 1); lock(h,(c*.05,s*.05+.01,.372),(c*.150,s*.150+.008,.325),(c*.176,s*.172+.006,.325-l),w*q.uniform(.85,1.2),col)
def hairdo(h,o,q):
    c=o['hair']; st=o['style']
    if st=='tousled': cap(h,c); tuft(h,c,17,-200,20,.15,.036,q); [lock(h,(q.uniform(-.06,.06),.02,.36),(x,-.085,.395+q.uniform(-.01,.02)),(x*1.5+q.uniform(-.02,.02),-.158,.300+q.uniform(-.015,.02)),.031,c) for x in(-.085,-.045,0,.045,.085)]; [lock(h,(x,.03,.36),(x*1.4,.0+y,.42),(x*2.2,y*2,.425),.026,c) for x,y in((-.04,.03),(.03,-.02),(.05,.05),(-.02,-.05))]
    elif st=='crop': cap(h,c,1.02,2); tuft(h,c,16,-190,10,.085,.034,q); [lock(h,(x*.6,.0,.37),(x,-.09,.375),(x*1.25,-.145,.315),.030,c) for x in(-.08,-.03,.03,.08)]
    elif st=='bun': cap(h,c,1.0,4); ell(h,(.062,.062,.058),(0,.165,.33),col=c,seg=20); h.torus(.045,.010,(0,.14,.315),'navycloth',seg=18,ms=8,rot=(60,0,0)); [lock(h,(x*.2,-.03,.375),(x*.9,-.12,.345),(x*1.62,-.075,.225),.034,(c if x<.05 else o.get('streak',c)),tint=.9) for x in(-.10,-.06,-.02,.03,.085)]
    elif st=='tufts': cap(h,c); tuft(h,c,12,-195,15,.09,.034,q); [lock(h,(x*.5,-.01,.37),(x,-.10,.365),(x*1.2,-.155,.29),.032,c) for x in(-.09,-.045,0,.045,.09)]; [(h.torus(.026,.010,(x*.135,.055,.325),'redsail',seg=14,ms=8,rot=(0,x*50,0)),[lock(h,(x*.13,.055,.325),(x*(.20+.02*k),.06+.02*k,.375-.02*k),(x*(.235+.01*k),.075+.02*k,.300-.03*k),.036,c) for k in range(3)]) for x in(-1,1)]
    elif st=='bob': cap(h,c); tuft(h,c,15,-28,208,.215,.044,q,False); [lock(h,(x*.5,-.02,.37),(x,-.115,.355),(x*1.12,-.156,.262),.034,c) for x in(-.095,-.055,-.018,.018,.055,.095)]
    elif st=='bald': tuft(h,c,9,-20,200,.02,.030,q); [lock(h,(math.cos(a)*.14,math.sin(a)*.14+.01,.25),(math.cos(a)*.166,math.sin(a)*.166+.01,.20),(math.cos(a)*.158,math.sin(a)*.158,.12),.034,c) for a in [rad(x) for x in range(-8,190,18)]]
    if o.get('mustache'): [h.tube([(x*.004,-.160,.112),(x*.045,-.160,.104),(x*.088,-.132,.094),(x*.108,-.110,.112)],.021,'paint',10,5,col=c,r2=.004) for x in(-1,1)]
def tapered(p,L,r0,r1,m,col,at=(0,0,0),seg=18,bulge=1.05): p.lathe([(0,-L),(r1*.9,-L),(r1,-L+.01),((r0+r1)/2*bulge,-L*.5),(r0,-.03),(r0*.86,r0*.4),(0,r0*.75)],at,m,col=col,seg=seg)
def hnd(p,k,col,s=1.,cuff=None,m='paint'):
    ell(p,(.028*s,.046*s,.050*s),(0,0,-.045*s),m,col,18)
    for i in range(4): y=(i-1.5)*.0225*s; L=(.055,.066,.063,.050)[i]*s; p.tube([(0,y*.9,-.078*s),(-k*.005*s,y*1.06,-.080*s-L*.55),(-k*.016*s,y*1.04,-.080*s-L)],.0128*s,m,9,3,col=col,r2=.0100*s); p.sphere(.0102*s,(-k*.016*s,y*1.04,-.080*s-L),m,9,col=col)
    p.tube([(0,-.030*s,-.030*s),(-k*.006*s,-.056*s,-.058*s),(-k*.014*s,-.060*s,-.090*s)],.0145*s,m,9,4,col=col,r2=.0108*s); p.sphere(.011*s,(-k*.014*s,-.060*s,-.090*s),m,9,col=col)
    if cuff: p.lathe([(.034*s,-.012),(.044*s,.008),(.050*s,.052),(.045*s,.054),(.036*s,.012),(.034*s,-.012)],m='leather' if cuff=='leather' else 'linen',col=None if cuff=='leather' else cuff,seg=20)
def human(name,o):
    reset(); Part.all=[]; random.seed(name); q=random.Random(name); g=o.get('girth',1.); b=o.get('belly',0); sh=o.get('shirt','ddd2ba'); pt=o.get('pants','5c4a38'); al=o.get('arm',1)
    root=P('root'); hips=P('hips',root,(0,0,.74)); sp=P('spine',hips,(0,0,.06))
    ell(hips,(.150*g,.112*g,.095),(0,0,.0),'linen',pt,28); hips.push(scale=(1,.76,1)); hips.ring(.158*g,.12*g,.045,(0,0,.065),'leather',seg=32,bev=.008); hips.stack.pop(); hips.box((.055,.018,.050),(0,-.122*g,.065),'brass',bev=.008)
    sp.push(scale=(1,.72+.10*b,1)); sp.lathe([(0,-.02),(.138*g,-.02),(.146*g+.05*b,.06),(.155*g+.055*b,.16),(.170*g+.02*b,.27),(.166*g,.35),(.118*g,.415),(.060,.440),(0,.445)],m='linen',col=sh,seg=36); sp.stack.pop()
    if b: ell(sp,(.150*g,.16+.03*b,.150),(0,-.030,.11),'linen',sh,28)
    hd=P('head',sp,(0,-.005,.455)); face(hd,o); hairdo(hd,o,q)
    sp.tube([(.064*math.cos(a),.058*math.sin(a),.428+.008*math.sin(a)) for a in [2*pi*i/14 for i in range(14)]],.018,'linen',8,2,closed=True,col=o.get('collar',sh))
    gl=o.get('gloves',(None,None)); sl=o.get('sleeve','rolled')
    for s,k,gc in(('L',1,gl[0]),('R',-1,gl[1])):
        ua=P('upper_arm.'+s,sp,(k*.186*g,0,.355)); ell(ua,(.062*g,.060*g,.060),(0,0,0),'linen',sh,20); tapered(ua,.235*al,.056*g,.050*g,'linen',sh); fa=P('fore_arm.'+s,ua,(0,0,-.235*al))
        if sl=='rolled': ua.torus(.050*g,.015,(0,0,-.215*al),'linen',col=sh,seg=20,ms=8); ua.torus(.049*g,.014,(0,0,-.190*al),'linen',col=sh,seg=20,ms=8,tint=.85); ell(fa,(.043*g,.043*g,.043),(0,0,0),col=o['skin'],seg=16); tapered(fa,.215*al,.044*g,.034,'paint',o['skin'],bulge=1.12)
        else: ell(fa,(.052*g,.052*g,.052),(0,0,0),'linen',sh,16); tapered(fa,.215*al,.052*g,.048,'linen',sh); fa.torus(.047,.011,(0,0,-.208*al),'linen',col=o.get('trim',sh),seg=20,ms=8)
        ha=P('hand.'+s,fa,(0,0,-.225*al)); col=o['skin'] if gc is None else gc; hnd(ha,k,None if gc=='leather' else col,o.get('hand',1.2),gc,'leather' if gc=='leather' else ('linen' if gc else 'paint'))
        th=P('thigh.'+s,hips,(k*.082*g,0,-.03)); ell(th,(.080*g,.082*g,.075),(0,0,0),'linen',pt,18); tapered(th,.315,.080*g,.062*g,'linen',pt); si=P('shin.'+s,th,(0,0,-.315)); ell(si,(.063*g,.064*g,.062),(0,0,0),'linen',pt,16); tapered(si,.23,.062*g,.058*g,'linen',pt)
        bt=o.get('boot','4a3021'); bk=o.get('bootk',1); si.lathe([(.055*bk,-.36),(.062*bk,-.30),(.070*bk,-.16),(.078*bk,-.150),(.080*bk,-.135),(.068*bk,-.135),(.05,-.16)],m='leather',seg=22,col=o.get('boottint')); ft=P('foot.'+s,si,(0,0,-.345)); ft.push((0,-.038*bk,.0),(0,0,0),(bk,bk,1)); ell(ft,(.058,.108,.050),(0,0,.0),'leather',o.get('boottint'),22); ell(ft,(.060,.064,.044),(0,-.058,-.004),'leather',o.get('boottint'),20); ft.stack.pop(); ft.push((0,-.030*bk,-.040),(0,0,0),(bk,1.86*bk,1)); ft.cyl(.063,.022,(0,0,0),'dark',seg=24); ft.stack.pop()
    return {p.name:p for p in Part.all}
def sheet(p,a0,a1,z0,z1,rx,ry,m,col=None,flare=0,thick=.010,n=22,k=10,at=(0,0,0),wave=.006,cut=None,bul=0,**kw):
    """piece of cloth wrapped on an elliptic cylinder. angles in degrees, 270 = front"""
    def f(u,v): a=rad(a0+(a1-a0)*u); w=1+flare*v+wave*math.sin(9*a+3*v)*v*4; z=z0+(z1-z0)*v; return (rx*w*math.cos(a),ry*w*(1+bul*math.sin(pi*min(1,v*.85))**.8)*math.sin(a),z-(cut(u)*v if cut else 0))
    p.cloth(f,n,k,m,thick,at=at,col=col,uvscale=(.8,.5),**kw)
def apron(p,sp,hips,g,m='leather',col=None,b=0,pockets=True,bib=True):
    if bib: sheet(sp,236,304,.36,.05,.176*g+.02*b,.132*g+.075*b,m,col,wave=0,tint=.92); [sp.tube([(x*.095*g,-.122*g-.02*b,.355),(x*.10*g,-.05,.432),(x*.06,.075,.41),(-x*.06,.125*g,.25),(-x*.13*g,.105*g,.06)],.013,m,8,4,flat=.4,col=col) for x in(-1,1)]
    sheet(hips,218,322,.085,-.225,.176*g+.02*b,.142*g+.05*b,m,col,flare=.16,tint=.92); 
    if pockets:
        for a,z,w in((246,-.09,.095),(294,-.09,.095),(270,-.075,.085)): t=rad(a); hips.push(((.196*g)*math.cos(t),(.160*g+.05*b)*math.sin(t),z),(0,0,a-270)); hips.box((w,.022,.085),(0,0,0),m,bev=.009,col=col); hips.box((w+.006,.028,.026),(0,0,.038),m,bev=.008,col=col,tint=.75); hips.sphere(.006,(0,-.016,.034),'brass',8); hips.stack.pop()
def scarf(sp,col='dd8052'):
    sp.tube([(.082*math.cos(a),.074*math.sin(a)-.004,.418+.012*math.sin(a)) for a in [2*pi*i/16 for i in range(16)]],.024,'linen',10,2,closed=True,col=col); sp.cloth(lambda u,v:((u-.5)*.21*(1-v),-.092-.045*math.sin(pi*min(1,v+.3))-.012*math.sin(8*u),.405-.155*v),10,8,'linen',.009,col=col,uvscale=(.2,.15)); ell(sp,(.024,.020,.020),(0,.088,.415),'linen',col,14); [sp.tube([(0,.095,.41),(x*.035,.125,.37),(x*.05,.128,.30)],.016,'linen',8,4,flat=.4,r2=.022,col=col) for x in(-1,1)]
def std(**k):
    return {'idle':(3.4,C.idle(.8,k.get('arm',9))),'walk':(1.05,C.walk(25,24,.02,3,k.get('arm',9),0,40)),'run':(.62,C.walk(40,44,.045,12,12,0,74)),'attack':(.9,C.attack()),'hit':(.5,C.hit),'talk':(3,C.talk),'wind_down':(1.6,C.wind_down(.52)),
     'jump':(.8,lambda t:{'thigh.L':((-40*S(t*.5),0,0),Z),'shin.L':((62*S(t*.5),0,0),Z),'thigh.R':((-14*S(t*.5),0,0),Z),'shin.R':((40*S(t*.5),0,0),Z),'upper_arm.L':((-30*S(t*.5),-34*S(t*.5),0),Z),'upper_arm.R':((-30*S(t*.5),34*S(t*.5),0),Z),'spine':((6*S(t*.5),0,0),Z)}),
     'work':(1.4,lambda t:{'spine':((20,0,4*S(t)),Z),'head':((14,0,0),Z),'upper_arm.L':((-52,-6,0),Z),'fore_arm.L':((-48+4*S(t),0,0),Z),'upper_arm.R':((-56+12*S(t),6,0),Z),'fore_arm.R':((-56+22*S(t,1,.2),0,0),Z)})}
def ieum():
    p=human('ieum',dict(skin='eebd94',hair='4b2d1e',style='tousled',iris='5a7a4a',shirt='d9cdb2',pants='6a563f',gloves=('b9ab8a','leather'),smile=.5)); sp,h=p['spine'],p['hips']; apron(p,sp,h,1); scarf(sp)
    # folding workbench on the back, tool loops
    sp.push((0,.172,.20),(-4,0,0)); [sp.box((.30,.022,.066),(0,.012,-.135+.069*i),'pine',bev=.006,tint=random.uniform(.76,1)) for i in range(5)]; [sp.box((.030,.030,.40),(x,.034,0),'oak',bev=.007) for x in(-.115,.115)]; [sp.box((.34,.035,.030),(0,.030,z),'oak',bev=.007) for z in(-.17,.175)]; [sp.cyl(.014,.045,(x,.036,0),'brass','y',12) for x in(-.115,.115)]; sp.stack.pop(); [sp.tube([(x*.10,.155,.36),(x*.125,.02,.425),(x*.125,-.118,.33),(x*.150,-.03,.12),(x*.11,.15,.08)],.014,'leather',8,5,flat=.4) for x in(-1,1)]
    for i,a in enumerate((172,188,8,-8)): t=rad(a); h.push((.176*math.cos(t),.140*math.sin(t),.055)); h.torus(.018,.006,(0,0,-.012),'leather','x',14,6); (h.cyl(.010,.15,(0,0,-.035),'pine') if i%2 else h.cyl(.008,.13,(0,0,-.04),'steel')); h.box((.022,.030,.030),(0,0,-.115),'iron',bev=.005); h.stack.pop()
    return p,dict(std(),swing=(.8,C.attack()))
def ieum_b():
    p,c=ieum(); return p,c
def makdong():
    p=human('makdong',dict(skin='e6ae84',hair='d8d3c8',style='bald',mustache=True,bignose=True,nose='dc9474',shirt='efe6d2',pants='77685a',girth=1.22,belly=1,smile=.9,lid=10,wrinkle=True,iris='4a5a6a',arm=1.02)); sp,h=p['spine'],p['hips']; [sheet(sp,a,b,.375,.0,.226,.186,'linen','8a5a3a',wave=0,tint=.95,bul=.36) for a,b in((-68,18),(162,248))]; sheet(sp,18,162,.375,.0,.224,.168,'linen','8a5a3a',wave=0); [ell(sp,(.03,.010,.02),(x,-.19+abs(x)*.25,z),'flour',None,10) for x,z in((.13,.10),(-.12,.17),(.09,.22),(-.15,.05))]; [sp.sphere(.011,(.055,-.205,.06+.07*i),'brass',10) for i in range(4)]; apron(p,sp,h,1.22,'linen','f3eddd',b=1,bib=False,pockets=False)
    hd=p['head']; hd.push((0,.01,.345),(-8,0,0)); hd.lathe([(.150,-.03),(.158,.0),(.150,.03),(.0,.032)],m='linen',col='f3eddd',seg=28); ell(hd,(.185,.18,.075),(0,0,.065),'linen','f3eddd',28); hd.stack.pop(); return p,std(arm=16)
def guwol():
    p=human('guwol',dict(skin='b97f59',hair='e3dfd8',style='bun',streak='e3dfd8',shirt='8f4334',pants='4d4a4e',girth=1.12,smile=.0,brow=1,browk=1.3,lid=12,wrinkle=True,blush='93583f',gloves=('leather','leather'),iris='3a2a20',hand=1.35)); sp,h=p['spine'],p['hips']; apron(p,sp,h,1.12,'leather','7a6a60',b=.15); ell(p['head'],(.026,.03,.028),(.166,-.004,.166),'white',None,12)
    ha=p['hand.R']; ha.push((0,-.02,-.075),(90,0,0)); ha.cyl(.018,.62,(0,0,.10),'pine',seg=14); ha.box((.17,.26,.17),(0,0,.46),'iron',bev=.03); ha.ring(.05,.017,.05,(0,0,.36),'brass'); [ha.box((.185,.03,.185),(0,y,.46),'steel',bev=.01) for y in(-.12,.12)]; ha.stack.pop(); return p,std(arm=14)
def kongi():
    p=human('kongi',dict(skin='f3c9a2',hair='5e3826',style='tufts',shirt='e4ad45',pants='5b7f9a',girth=.94,smile=1,eye=1.12,iris='5a3a1e',bootk=1.45,boottint='d86a55',hand=1.1,arm=.9,headw=1.06)); sp,h=p['spine'],p['hips']; [sp.tube([(x*.07,-.108,.10),(x*.09,-.115,.25),(x*.10,-.03,.40),(x*.08,.10,.33),(x*.05,.115,.05)],.014,'linen',8,4,flat=.4,col='4c6c85') for x in(-1,1)]; sheet(sp,232,308,.16,-.01,.158,.118,'linen','5b7f9a',wave=0); [sp.sphere(.012,(x*.075,-.122,.145),'brass',10) for x in(-1,1)]; return p,std()
def narae():
    p=human('narae',dict(skin='e9b48a',hair='3a2620',style='tufts',shirt='c9b78f',pants='6b5138',smile=1,eye=1.05,iris='3f6f8a',sleeve='long',trim='b8433a')); sp,h,hd=p['spine'],p['hips'],p['head']; sheet(sp,-82,262,.385,-.06,.186,.140,'linen','a8693f',wave=0,flare=.05); [sp.box((.05,.006,.05),(x,-.128,z),'redsail',(0,14,0),bev=.004) for x,z in((.09,.2),(-.10,.1))]; scarf(sp,'c9573a')
    hd.torus(.158,.014,(0,.004,.285),'leather',seg=32,ms=8,rot=(-14,0,0)); [ (hd.push((x*.058,-.158,.318),(-24,0,x*14)),hd.box((.095,.022,.062),m='leather',bev=.018),hd.box((.072,.012,.040),(0,-.010,0),'dark',bev=.010),hd.stack.pop()) for x in(-1,1)]
    for x in(-1,1):
        w=P('wing.'+('L' if x>0 else 'R'),sp,(x*.06,.16,.34)); w.tube([(0,0,.05),(x*.10,.05,-.28),(x*.16,.05,-.64)],.013,'pine',8,5); w.tube([(0,0,.05),(x*.26,.07,-.06),(x*.42,.06,-.34)],.012,'pine',8,5)
        for k in range(3): w.cloth(lambda u,v,k=k:(x*(.02+(.13+.115*k*(.4+.6*v)+.13*u*(.35+.65*v))*v**.7*.95),.055+.02*k+.02*math.sin(7*v+u*3),.04-(.68-.13*k-.12*u)*v),6,12,'redsail' if k!=1 else 'linen',.007,col=None if k!=1 else 'e3ae3c',uvscale=(.2,.6))
        fa=p['fore_arm.'+('L' if x>0 else 'R')]; fa.lathe([(.05,-.03),(.066,-.03),(.066,-.022),(.056,-.018),(.056,.018),(.066,.022),(.066,.03),(.05,.03)],(0,0,-.165),'pine',seg=22); fa.ring(.062,.05,.032,(0,0,-.165),'redsail',seg=22)
    return p,std()
def coat(p,g,col,trim='c9a24a',long=True,m='linen'):
    sp,h=p['spine'],p['hips']; sheet(sp,-84,264,.390,-.03,.190*g,.146*g,m,col,wave=0,tint=1); L=-.60 if long else -.20
    for a,b in((-84,30),(150,264)): sheet(h,a,b,.085,L,.186*g,.150*g,m,col,flare=.30 if long else .16,wave=.012,n=16,k=14)
    sheet(h,30,150,.085,L,.186*g,.150*g,m,col,flare=.30 if long else .16,wave=.012,n=16,k=14); sp.torus(.092,.024,(0,0,.415),m,col=col,seg=26,ms=8); h.push(scale=(1,.8,1)); h.ring(.205*g,.17*g,.045,(0,0,.075),'leather',seg=36); h.stack.pop(); h.box((.06,.02,.055),(0,-.168*g,.075),'brass',bev=.008)
    for i in range(3): [sp.sphere(.011,(x*.045,-.150*g+.002*i,.10+.09*i),'brass',10) for x in(-1,1)]
    return sp,h
def eungyeol():
    p=human('eungyeol',dict(skin='ecc3a4',hair='241d22',style='bun',streak='efece6',shirt='26365c',pants='1c2540',gloves=('f6f3ec','f6f3ec'),sleeve='long',trim='c9a24a',smile=-.15,brow=.7,lid=14,blush='c79a88',iris='3a4152',boottint='3a3a44',hand=1.1)); sp,h=coat(p,1.0,'26365c')
    for i in range(48): # tick marks along the hem
        a=rad(-84+348*i/47); w=1.30*1.0; h.push((.186*w*1.012*math.cos(a),.150*w*1.012*math.sin(a),-.565),(0,0,math.degrees(math.atan2(math.sin(a)/.150,math.cos(a)/.186))+90)); h.box((.005,.006,.045 if i%4 else .075),(0,0,.0 if i%4 else .014),'brass',bev=.001); h.stack.pop()
    sp.push((.080,-.150,.255),(6,0,10)); sp.box((.062,.008,.055),(0,0,-.02),'linen',bev=.003,col='1f2c4c'); sp.box((.048,.004,.050),(0,-.002,.018),'paper',(0,6,0),bev=.001); sp.torus(.013,.0035,(0,-.006,.024),'yellow','y',16,6); sp.stack.pop(); [ell(p['head'],(.026,.008,.008),(x*.056,-.150,.147),col='a87f78',seg=10) for x in(-1,1)]
    ha=p['hand.R']; ha.push((0,-.030,-.085)); ha.cyl(.014,1.75,(0,0,.24),'navy',seg=14); ha.torus(.030,.008,(0,0,1.13),'brass','y',22,8); ha.prism([(-.010,0),(-.055,.16),(-.016,.24),(0,.46),(.016,.24),(.055,.16),(.010,0)][::-1],.018,(0,0,1.15),'brass',rot=(90,0,0),bev=.005); ha.sphere(.022,(0,0,-.62),'brass',14); ha.stack.pop()
    st=lambda f:(lambda t:{**f(t),'upper_arm.R':((-26,14,0),Z),'fore_arm.R':((-46,0,0),Z),'hand.R':((70,-14,0),Z)}); c=std(); c['idle']=(4,st(C.idle(.4,6))); c['walk']=(1.2,st(C.walk(20,12,.012,0,6,0,32))); c['talk']=(3.4,st(C.idle(.8,6))); c.pop('run'); c.pop('work'); return p,c
def seorin():
    p=human('seorin',dict(skin='dba77f',hair='1e1a1f',style='crop',shirt='2b3c66',pants='23293a',sleeve='long',trim='c9a24a',gloves=('leather','leather'),smile=-.1,brow=1,iris='4b3a2c',boottint='4a4650')); sp,h=coat(p,1,'2b3c66',long=False); [sp.sphere(.0035,(-.075+.008*i,-.152,.27),'dark',6) for i in(0,2)]; p['head'].tube([(.050,-.158,.262),(.064,-.156,.232),(.070,-.150,.205)],.0036,'paint',6,3,col='f0cdb4')
    p['fore_arm.L'].box((.05,.055,.06),(0.03,-.045,-.15),'brass',bev=.012); p['fore_arm.L'].cyl(.020,.012,(.03,-.075,-.15),'amber','y',14)
    for s,k in(('L',1),('R',-1)): ha=p['hand.'+s]; ha.push((0,-.03,-.085),(90,0,0)); ha.cyl(.014,.15,(0,0,0),'leather',seg=12); ha.lathe([(0,-.09),(.018,-.09),(.022,-.075),(.012,-.066),(0,-.066)],m='brass',seg=14); ha.torus(.026,.006,(0,0,.085),'brass',seg=18,ms=6); ha.prism([(-.010,0),(-.008,.62),(0,.80),(.008,.62),(.010,0)][::-1],.007,(0,0,.09),'steel',rot=(90,0,0),bev=.002); ha.torus(.018,.005,(0,0,.60),'brass','y',14,6); ha.stack.pop()
    c=std(); ad=lambda f:(lambda t:(lambda r:{**r,'spine':((r.get('spine',(Z,Z))[0][0]+9,)+tuple(r.get('spine',(Z,Z))[0][1:]),Z)})(f(t))); c={k:(l,ad(f)) for k,(l,f) in c.items() if k!='work'}; return p,c
def dodam():
    p=human('dodam',dict(skin='d9a27a',hair='ece8e0',style='crop',shirt='c4b594',pants='54483c',sleeve='long',smile=-.1,brow=.8,lid=16,wrinkle=True,blush='b0745a',iris='54442f',girth=.96)); sp,h=coat(p,.98,'4d4238',long=True); [ (sp.box((.07,.006,.07),(x,-.150,z),'linen',(0,9,0),bev=.003,col=c)) for x,z,c in((.10,.12,'7a6248'),(-.095,.24,'6a5a66'))]
    ra=p['fore_arm.R']; [ra.torus(.053,.012,(0,0,-.17-.018*i),'linen',seg=18,ms=8,col='dd8052',rot=(8*i,6,0)) for i in range(3)]; [ra.tube([(.05,0,-.19),(.085,-.02,-.24),(.08,-.02,-.31)],.013,'linen',8,4,flat=.4,r2=.018,col='dd8052')]
    la=p['fore_arm.L']; ua=p['upper_arm.L']; [la.box((.016,.026,.20),(.058*math.cos(a),.058*math.sin(a),-.11),'brass',(0,0,math.degrees(a)),bev=.005) for a in(0,1.57,3.14,4.71)]; [la.ring(.070,.055,.026,(0,0,z),'brass',seg=24) for z in(-.03,-.19)]; [ua.box((.016,.026,.16),(.062*math.cos(a),.062*math.sin(a),-.13),'brass',(0,0,math.degrees(a)),bev=.005) for a in(0,1.57,3.14,4.71)]; ua.ring(.074,.058,.026,(0,0,-.06),'brass',seg=24); la.cyl(.024,.17,(0,0,0),'steel','x',14)
    c=std(); ti=lambda f:(lambda t:(lambda r:{**r,'spine':((r.get('spine',(Z,Z))[0][0]+4,r.get('spine',(Z,Z))[0][1]+6,r.get('spine',(Z,Z))[0][2]),Z)})(f(t))); c={k:(l,ti(f)) for k,(l,f) in c.items()}; c['hold']=(3,lambda t:{'spine':((10+S(t),6,14),Z),'head':((6,0,-14),Z),'upper_arm.L':((-82+S(t,2),-10,0),Z),'fore_arm.L':((-14,0,0),Z),'upper_arm.R':((6,8,0),Z),'fore_arm.R':((-20,0,0),Z),'thigh.L':((-20,0,0),Z),'shin.L':((18,0,0),Z),'thigh.R':((14,0,0),Z)}); return p,c
def haeon():
    p=human('haeon',dict(skin='f5d3bb',hair='2b2028',style='bob',shirt='2c3d68',pants='d9d2c4',sleeve='long',smile=1,eye=1.14,iris='4a3a5a',girth=.92,headw=1.05,arm=.92,hand=1.05)); sp,h=p['spine'],p['hips']; sheet(sp,-76,256,.385,-.05,.186,.146,'linen','2c3d68',wave=0,flare=.10); sheet(h,0,360,.10,-.46,.158,.126,'linen','e9e1cf',flare=.40,wave=.014,n=36,k=14); sheet(h,-76,256,.10,-.10,.196,.154,'linen','2c3d68',flare=.10,n=30); [sp.sphere(.012,(.05,-.142,.06+.08*i),'pine',10) for i in range(4)]
    for s,k in(('L',1),('R',-1)): si=p['shin.'+s]; [si.box((.012,.026,.27),(x*.078,0,-.13),'pine',bev=.004) for x in(-1,1)]; [si.ring(.086,.066,.022,(0,0,z),'leather',seg=22) for z in(-.05,-.20)]
    ha=p['hand.L']; ha.push((-.10,-.075,-.075),(-74,0,0)); ha.cloth(lambda u,v:(-.10+.2*u,-.07+.14*v,.006*math.sin(5*u+3*v)),8,6,'paper',.002); [ha.torus(.012+.010*i,.0032,(0,0,.008),'yellow',seg=20,ms=5) for i in range(3)]; ha.stack.pop(); c=std(); c['idle']=(3.4,lambda t:{**C.idle(1,9)(t),'upper_arm.L':((-34+2*S(t),4,0),Z),'fore_arm.L':((-70,0,24),Z)}); c['walk']=(1.3,C.walk(14,14,.014,1,9,0,18)); c.pop('run'); c.pop('jump'); return p,c
def cane(p,s='R',L=.80):
    ha=p['hand.'+s]; ha.push((0,-.030,-.085)); ha.cyl(.013,L,(0,0,.12-L/2),'oak',seg=12); ha.tube([(0,0,.10),(0,-.01,.15),(0,-.05,.175),(0,-.09,.155)],.015,'oak',10,5); ha.ring(.018,.010,.05,(0,0,.13-L),'iron',seg=12); ha.stack.pop()
def hold(f,sp=0,**po): return lambda t:(lambda r:{**r,**{k[:-2]+'.'+k[-1] if k[-2:] in('_L','_R') else k:(v,Z) for k,v in po.items()},'spine':((r.get('spine',(Z,Z))[0][0]+sp,)+tuple(r.get('spine',(Z,Z))[0][1:]),r.get('spine',(Z,Z))[1])})(f(t))
def hansol():
    p=human('hansol',dict(skin='dba47a',hair='4a3f3a',style='crop',shirt='8d8a78',pants='4f4a44',sleeve='long',trim='6b6450',smile=-.25,brow=.5,lid=20,wrinkle=True,blush='b87e60',iris='4a5a66',girth=1.02)); sp,h,hd=p['spine'],p['hips'],p['head']
    for a,b in((-84,30),(150,264)): sheet(sp,a,b,.390,-.10,.192,.148,'linen','5a5f58',wave=0,flare=.06)
    sheet(sp,30,150,.390,-.10,.192,.148,'linen','5a5f58',wave=0,flare=.06); sp.torus(.090,.022,(0,0,.412),'canvas',seg=26,ms=8); [sp.sphere(.011,(.028,-.152,.08+.08*i),'oak',10) for i in range(4)]
    [lock(hd,(x*.9,-.118,.085),(x*.8,-.140-.01*(1-abs(x)*9),.050),(x*.55,-.128,.018),.024,'574a43') for x in(-.095,-.055,-.018,.018,.055,.095)]; hd.tube([(-.062,-.146,.106),(0,-.160,.112),(.062,-.146,.106)],.012,'paint',8,4,col='574a43')
    si=p['shin.L']; [si.box((.012,.028,.30),(x*.076,0,-.13),'pine',bev=.004) for x in(-1,1)]; [si.ring(.084,.064,.024,(0,0,z),'leather',seg=22) for z in(-.02,-.13,-.24)]
    h.push((.185,.02,.03)); h.cyl(.032,.09,(0,0,-.03),'pine',seg=16); [h.cyl(.045,.014,(0,0,z),'oak',seg=16) for z in(-.078,.018)]; h.torus(.030,.010,(0,0,-.03),'redsail',seg=16,ms=8); h.stack.pop(); cane(p,L=.77)
    w=C.walk(16,8,.014,1,5,0,24)
    def limp(t): r=dict(w(t)); r['spine']=((7+2*S(t,2),5*S(t),2*S(t)),Z); r['thigh.L']=((12*S(t)*.6,0,0),Z); r['shin.L']=((6,0,0),Z); return r
    k=dict(upper_arm_R=(-20,8,0),fore_arm_R=(-26,0,0),hand_R=(40,-8,0)); c=std(); o={n:(c[n][0],hold(c[n][1],4,**k)) for n in('idle','talk','hit','wind_down')}; o['walk']=(1.5,hold(limp,0,**k)); o['sit']=(4,lambda t:{'hips':(Z,(0,.10,-.30)),'spine':((6+1.2*S(t),0,0),Z),'head':((12+S(t,1,.2),0,0),Z),'thigh.L':((-70,0,-6),Z),'shin.L':((40,0,0),Z),'thigh.R':((-86,0,7),Z),'shin.R':((84,0,0),Z),'upper_arm.L':((-30,-4,0),Z),'fore_arm.L':((-40,0,0),Z),'upper_arm.R':((-56,8,0),Z),'fore_arm.R':((-52,0,0),Z),'hand.R':((100,-8,0),Z)}); return p,o
def duri():
    p=human('duri',dict(skin='d9a37c',hair='ece9e2',style='bun',streak='ece9e2',shirt='7f8f6a',pants='6a5a4c',smile=.8,lid=16,wrinkle=True,blush='c07a5e',iris='4f6a4a',girth=1.08,belly=.4,sleeve='long',trim='c9b88f',arm=.95)); sp,h,hd=p['spine'],p['hips'],p['head']
    sheet(h,0,360,.09,-.50,.182,.158,'linen','8a6f58',flare=.42,wave=.016,n=44,k=14); apron(p,sp,h,1.12,'linen','d8cba8',b=.5,bib=False,pockets=True)
    sheet(sp,-60,240,.405,.13,.182,.142,'linen','a65f42',wave=.004,flare=.30,n=34,k=8,cut=lambda u:.10*(1-abs(2*u-1))); ell(sp,(.03,.022,.026),(0,-.135,.300),'linen','a65f42',14); [sp.tube([(0,-.138,.30),(x*.035,-.160,.24),(x*.05,-.168,.17)],.016,'linen',8,4,flat=.4,r2=.022,col='a65f42') for x in(-1,1)]
    hd.push((0,.022,.215),(-14,0,0),(.176,.176,.180)); hd.sphere(1,m='linen',col='c8bb93',seg=32,lo=10,hi=90,tint=.95); hd.stack.pop(); [hd.tube([(x*.150,-.010,.20),(x*.125,-.055,.075),(x*.030,-.095,.010)],.013,'linen',8,5,flat=.5,col='c8bb93') for x in(-1,1)]; ell(hd,(.022,.018,.018),(0,-.098,.004),'linen','c8bb93',12)
    sp.push((0,.205,.16),(-6,0,0)); sp.lathe([(0,-.17),(.125,-.17),(.150,.02),(.165,.13),(.150,.13),(.135,.0),(0,.0)],m='canvas',seg=26); [sp.torus(.140+.012*i,.011,(0,0,-.10+.075*i),'driftwood',seg=28,ms=6) for i in range(4)]; q=random.Random(4)
    for i in range(20): a=q.uniform(0,6.28); r=q.uniform(.02,.11); x,y=r*math.cos(a),r*math.sin(a); sp.tube([(x*.6,y*.6,.02),(x,y,.15),(x*1.5,y*1.5,q.uniform(.22,.32))],.008,('foliage','foliage2')[i%2],6,4,r2=.003); (sp.sphere(.017,(x*1.5,y*1.5,.29),'petal',9) if i%3==0 else ell(sp,(.026,.012,.040),(x*1.35,y*1.35,.24),'foliage',None,10,(0,q.uniform(-40,40),q.uniform(0,180))))
    sp.stack.pop(); [sp.tube([(x*.10,.150,.30),(x*.120,.02,.420),(x*.125,-.135,.30),(x*.150,-.04,.10),(x*.11,.15,.05)],.012,'leather',8,5,flat=.4) for x in(-1,1)]; cane(p,L=.78)
    k=dict(upper_arm_R=(-34,10,0),fore_arm_R=(-24,0,0),hand_R=(50,-10,0)); c=std(); c['walk']=(1.35,C.walk(14,10,.012,1,5,0,20)); o={n:(c[n][0],hold(c[n][1],13 if n!='wind_down' else 2,**k)) for n in('idle','walk','talk','hit','wind_down')}; hx=lambda f:(lambda t:(lambda r:{**r,'head':((r.get('head',(Z,Z))[0][0]-12,)+tuple(r.get('head',(Z,Z))[0][1:]),Z)})(f(t))); return p,{n:(l,hx(f) if n!='wind_down' else f) for n,(l,f) in o.items()}
def courier():
    p=human('courier',dict(skin='c98f66',hair='2e2420',style='tousled',iris='4a3a2a',shirt='d8cdb4',pants='54503f',sleeve='rolled',smile=.5,brow=-.4,gloves=(None,'leather'),girth=.98)); sp,h,hd=p['spine'],p['hips'],p['head']
    for a,b in((-80,36),(144,260)): sheet(sp,a,b,.385,-.03,.186,.142,'linen','3f6b66',wave=0,flare=.04)
    sheet(sp,36,144,.385,-.03,.186,.142,'linen','3f6b66',wave=0,flare=.04); [sp.sphere(.011,(.030,-.146,.05+.08*i),'brass',10) for i in range(4)]; scarf(sp,'d9b04a')
    hd.push((0,.010,.330),(-8,0,0)); hd.lathe([(.158,-.03),(.168,-.02),(.172,.035),(.190,.075),(.165,.105),(0,.118)],m='linen',col='3f6b66',seg=32); hd.ring(.176,.165,.026,(0,0,0),'leather',seg=32); hd.push((0,-.150,-.022),(16,0,0),(1,.62,1)); hd.cyl(.115,.012,(0,0,0),'leather',seg=28); hd.stack.pop(); hd.gear(.030,8,.010,(0,-.182,.040),axis='y',m='brass',spokes=0); hd.stack.pop()
    sp.tube([(-.115,-.03,.42),(-.02,-.158,.27),(.12,-.152,.09),(.205,-.03,-.03)],.017,'leather',8,6,flat=.4); sp.tube([(-.115,-.03,.42),(-.02,.135,.28),(.12,.140,.09),(.205,.03,-.03)],.017,'leather',8,6,flat=.4)
    h.push((.235,.0,-.045),(0,6,0)); h.box((.10,.27,.22),(0,0,0),'leather',bev=.025); h.box((.030,.28,.15),(.050,0,.045),'leather',bev=.012,tint=.7); [h.box((.012,.03,.06),(.068,y,-.02),'brass',bev=.004) for y in(-.07,.07)]; [h.box((.045,.10,.07),(-.01+.02*i,-.06+.08*i,.115),'paper',(0,6*i-6,8*i),bev=.003) for i in range(3)]; h.stack.pop()
    sp.push((0,.200,.20),(-3,0,0)); [sp.box((.022,.022,.52),(x,-.045,.02),'oak',bev=.005) for x in(-.11,.11)]; sp.box((.27,.15,.020),(0,.03,-.17),'oak',bev=.006)
    for (sx,sy,sz),(x,y,z),m,r in(((.24,.14,.15),(0,.03,-.08),'pine',2),((.19,.13,.12),(-.015,.03,.06),'canvas',-5),((.13,.12,.09),(.02,.03,.17),'paper',9)): sp.push((x,y,z),(0,0,r)); sp.box((sx,sy,sz),m=m,bev=.010); sp.box((sx+.006,.014,sz+.006),m='redsail',bev=.003); sp.box((.014,sy+.006,sz+.006),m='redsail',bev=.003); sp.stack.pop()
    sp.stack.pop(); [sp.tube([(x*.10,.155,.38),(x*.118,.02,.425),(x*.122,-.118,.33),(x*.150,-.03,.12),(x*.11,.15,.06)],.013,'leather',8,5,flat=.4) for x in(-1,1)]; return p,std()
def sitting(t): return {'hips':(Z,(0,.10,-.30)),'spine':((5+1.2*S(t),0,0),Z),'head':((-2+S(t,1,.2),0,5*S(t)),Z),'thigh.L':((-84,0,-7),Z),'shin.L':((82,0,0),Z),'thigh.R':((-84,0,7),Z),'shin.R':((82,0,0),Z),'upper_arm.L':((-30,-4,0),Z),'fore_arm.L':((-46,0,0),Z),'upper_arm.R':((-30,4,0),Z),'fore_arm.R':((-46,0,0),Z)}
def bongchul():
    p=human('bongchul',dict(skin='d8a075',hair='5a463a',style='crop',mustache=True,bignose=True,nose='cf8a66',shirt='c9b48a',pants='4c4238',girth=1.20,belly=1,smile=1,lid=8,wrinkle=True,iris='6a4a28',sleeve='long',trim='8a5a34',hand=1.3,gloves=(None,'leather'))); sp,h,hd=p['spine'],p['hips'],p['head']
    for a,b in((-68,20),(160,248)): sheet(sp,a,b,.385,-.04,.226,.186,'linen','6f3a3f',wave=0,bul=.36); sheet(h,a,b,.05,-.36,.236,.215,'linen','6f3a3f',flare=.16,wave=.012,n=14,k=12)
    sheet(sp,20,160,.385,-.04,.226,.176,'linen','6f3a3f',wave=0,bul=.30); sheet(h,20,160,.05,-.36,.236,.192,'linen','6f3a3f',flare=.16,wave=.012,n=16,k=12); sp.torus(.105,.030,(0,0,.405),'wool_dark',seg=28,ms=8)
    [sp.box((.075,.008,.075),(x,y,z),'linen',(0,12,r),bev=.003,col=c) for x,y,z,r,c in((.155,-.165,.16,38,'5f7a6a'),(-.17,-.155,.05,-40,'a9834a'))]; [sp.sphere(.013,(.0,-.222-.008*i,.06+.075*i),'brass',12) for i in range(3)]
    h.push(scale=(1,.92,1)); h.ring(.222,.18,.055,(0,0,.055),'leather',seg=36); h.stack.pop(); h.gear(.055,10,.022,(0,-.215,.055),axis='y',m='brass',spokes=0)
    for a,k in((214,0),(200,1),(330,2),(345,3)): t=rad(a); h.push((.235*math.cos(t),.215*math.sin(t),.02)); h.torus(.020,.006,(0,0,-.005),'iron','x',12,6); (h.bell(.036,.055,(0,0,-.085),'brass',seg=20) if k%2==0 else h.gear(.042,9,.014,(0,0,-.055),axis='y',m='copper',spokes=4)); h.stack.pop()
    # four hats, each one a little wrong for the one under it
    hd.push((0,.004,.300),(-6,0,3)); hd.lathe([(.158,-.02),(.250,-.030),(.256,-.020),(.170,.0),(.160,.075),(.0,.082)],m='leather',seg=36); hd.torus(.166,.010,(0,0,.012),'redsail',seg=32,ms=6)
    hd.push((0,.0,.075),(5,0,-6)); hd.lathe([(.140,-.01),(.150,-.004),(.158,.030),(.142,.075),(.08,.10),(0,.105)],m='linen',col='4f6f7d',seg=30); hd.push((0,-.135,.0),(12,0,0),(1,.55,1)); hd.cyl(.10,.012,(0,0,0),'linen',col='3c5561',seg=24); hd.stack.pop()
    hd.push((.008,.0,.085),(-6,7,0)); hd.lathe([(.100,-.005),(.176,-.018),(.182,-.008),(.108,.008),(.112,.125),(.105,.135),(0,.135)],m='linen',col='2f2a2e',seg=32); hd.torus(.110,.008,(0,0,.018),'brass',seg=30,ms=6); hd.box((.045,.006,.06),(.05,-.112,.075),'paper',(0,12,24),bev=.002)
    hd.push((-.008,0,.134),(4,-9,0)); hd.lathe([(.092,-.004),(.098,.0),(.100,.022),(.082,.066),(.045,.10),(0,.108)],m='linen',col='c9973f',seg=28); hd.ring(.104,.090,.026,(0,0,.008),'canvas',seg=30); hd.sphere(.026,(0,0,.118),'redsail',14)
    [hd.stack.pop() for _ in range(4)]; c=std(arm=16); c['sit']=(4,sitting); return p,c
def junker():
    p=human('junker',dict(skin='c08a62',hair='3a2c26',style='tufts',shirt='8a7a5c',pants='4e5148',gloves=('leather','leather'),smile=.2,brow=.4,iris='5a6a3a',sleeve='long',trim='6a5236',hand=1.25,girth=1.04)); sp,h,hd=p['spine'],p['hips'],p['head']; apron(p,sp,h,1.04,'leather','8a7460'); scarf(sp,'9a4a38')
    hd.push((0,.006,.292),(-8,0,0)); hd.lathe([(.166,-.02),(.172,.03),(.140,.09),(.07,.122),(0,.128)],m='leather',seg=30,col='b09a80'); hd.ring(.178,.164,.03,(0,0,-.006),'iron',seg=32); [ (hd.push((x*.058,-.166,.022),(-14,0,x*16)),hd.ring(.044,.030,.034,(0,0,0),'brass','y',22),hd.cyl(.032,.012,(0,.002,0),'dark','y',20),hd.stack.pop()) for x in(-1,1)]; hd.stack.pop()
    # scrap frame on the back
    sp.push((0,.190,.16),(-4,0,0)); [sp.box((.028,.028,.66),(x,-.035,.02),'driftwood',bev=.006) for x in(-.14,.14)]; [sp.box((.33,.024,.028),(0,-.030,z),'driftwood',bev=.005) for z in(-.24,.0,.26)]; sp.box((.34,.20,.022),(0,.06,-.25),'driftwood',bev=.005); sp.lathe([(0,-.17),(.125,-.17),(.155,-.05),(.150,.10),(.115,.17),(0,.18)],(0,.085,-.07),'canvas',seg=20); q=random.Random(6)
    sp.gear(.125,12,.030,(-.05,.115,.17),axis='y',m='rust',spokes=5,rot=(14,0,0)); sp.gear(.075,9,.026,(.105,.10,.15),axis='y',m='brass',spokes=4,rot=(-10,0,20)); sp.cyl(.022,.46,(.10,.06,.24),'copper',seg=12,rot=(8,16,0)); sp.cyl(.030,.38,(-.135,.05,.22),'iron',seg=12,rot=(4,-12,0)); sp.ring(.036,.022,.03,(-.175,.037,.40),'iron',seg=16,rot=(4,-12,0)); sp.bell(.055,.075,(.02,.17,-.02),'brass',seg=22,crack=False); sp.spring(.030,.006,.20,7,(.03,.05,.16),'steel'); [sp.tube([(-.16,-.01,z),(-.10,.19,z+.02),(.0,.245,z),(.10,.19,z-.02),(.16,-.01,z)],.009,'canvas',6,5) for z in(-.13,.04)]; sp.stack.pop()
    [sp.tube([(x*.11,.150,.38),(x*.122,.02,.425),(x*.126,-.124,.33),(x*.152,-.03,.12),(x*.12,.15,.02)],.015,'leather',8,5,flat=.4) for x in(-1,1)]; h.torus(.055,.010,(.19,-.02,-.02),'canvas','x',20,8); h.torus(.050,.010,(.205,-.02,-.02),'canvas','x',20,8)
    ha=p['hand.R']; ha.push((0,-.030,-.085),(78,0,0)); ha.cyl(.017,.60,(0,0,.16),'pine',seg=12); ha.ring(.024,.012,.06,(0,0,.44),'iron',seg=14); ha.tube([(0,0,.44),(0,0,.54),(0,-.045,.60),(0,-.105,.585),(0,-.125,.52),(0,-.105,.475)],.014,'steel',10,5,r2=.004); ha.stack.pop(); c=std(arm=13); c['sit']=(4,lambda t:{**sitting(t),'hand.R':((66,0,0),Z)}); return p,c
def waker():
    """a runaway worker whose bell came home: rebuilt from other people's parts"""
    RB.automaton('waker',lit='amber',wood='oak',win=.105); p=RB.parts(); sp,h,hd=p['spine'],p['hips'],p['head']; x=-1
    # right arm: thin iron pipe with a three finger grab, left forearm wrapped, one stone-grey leg
    ua=p['upper_arm.R']; ua.clear(); ua.sphere(.070,(0,0,0),'copper',20); ua.cyl(.036,.28,(0,0,-.17),'iron',seg=16); [ua.ring(.050,.03,.03,(0,0,z),'rust',seg=18) for z in(-.07,-.28)]; ua.tube([(-.05,.02,-.02),(-.09,.02,-.17),(-.04,.02,-.31)],.014,'copper',8,5)
    fa=p['fore_arm.R']; fa.clear(); RB.joint(fa,.055,.09,'copper'); fa.lathe([(0,-.27),(.056,-.27),(.060,-.25),(.040,-.12),(.036,-.04),(0,-.03)],m='steel',seg=18); [fa.ring(.062,.04,.02,(0,0,z),'brass',seg=18) for z in(-.25,-.13)]
    ha=p['hand.R']; ha.clear(); ha.sphere(.042,(0,0,-.005),'iron',14); [(ha.push((0,0,-.02),(0,0,120*i)),ha.tube([(.018,0,0),(.055,0,-.05),(.050,0,-.105),(.020,0,-.140)],.013,'steel',8,4,r2=.008),ha.stack.pop()) for i in range(3)]
    fl=p['fore_arm.L']; [fl.torus(.056,.013,(0,0,-.08-.028*i),'whitecloth',seg=18,ms=8,rot=(7*(-1)**i,5,0)) for i in range(5)]; fl.tube([(.05,0,-.19),(.095,-.01,-.24),(.09,-.01,-.31)],.013,'whitecloth',8,4,flat=.4,r2=.018)
    th=p['thigh.L']; th.clear(); th.sphere(.070,m='iron',seg=18); th.cyl(.060,.27,(0,0,-.16),'navy',seg=20); [th.ring(.070,.05,.028,(0,0,z),'steel',seg=20) for z in(-.06,-.26)]; sh=p['shin.L']; sh.push((0,-.005,-.12)); sh.box((.135,.05,.15),(0,-.045,0),'copper',bev=.02); sh.rivets(.045,4,.008,(0,-.072,0),'steel','y'); sh.stack.pop()
    # shoulder plate, chest patch, name tag, flower: somebody looked after this one
    sp.push((.32,0,.42),(0,24,0)); sp.sphere(.125,(0,0,0),'copper',24,lo=0,squash=.7); sp.rivets(.115,8,.010,(0,0,.012),'steel'); sp.stack.pop(); sp.push((-.135,-.150,.17),(0,8,-40)); sp.box((.12,.014,.10),m='pine',bev=.006); [sp.sphere(.007,(a,-.010,b),'steel',8) for a in(-.047,.047) for b in(-.037,.037)]; sp.stack.pop()
    sp.push((.150,-.175,.40),(10,-6,36)); sp.box((.10,.008,.055),m='paper',bev=.002); [sp.box((.012+.008*(i%2),.003,.020),(-.032+.020*i,-.005,0),'dark',(0,12*(i-1.5),0),bev=0) for i in range(4)]; sp.stack.pop()
    hd.push((.105,-.02,.325),(0,24,0)); hd.tube([(0,0,-.03),(.004,0,.03),(.016,0,.075)],.005,'foliage',6,3); [hd.sphere(.014,(.018+.018*math.cos(a),.018*math.sin(a),.083),'petal',9) for a in[2*pi*i/5 for i in range(5)]]; hd.sphere(.010,(.018,0,.088),'yellow',9); hd.stack.pop(); hd.box((.10,.10,.012),(-.075,.03,.345),'steel',(0,-24,0),bev=.004); scr=[(.13*math.cos(a),.12*math.sin(a)-.01,.505) for a in[2*pi*i/16 for i in range(16)]]; sp.tube(scr,.024,'linen',8,2,closed=True,col='d9b04a')
    c=RB.std(.60); c.pop('attack'); c['sit']=(4,lambda t:{**{k:v for k,v in C.idle(.7,6)(t).items() if k.startswith('gear')},**sitting(t),'hips':(Z,(0,.10,-.31))}); return p,c
HT=dict(bongchul=2.03,junker=1.70,waker=1.75,hansol=1.70,duri=1.50,courier=1.72,ieum=1.75,makdong=1.72,guwol=1.52,kongi=1.12,narae=1.60,eungyeol=1.76,seorin=1.72,dodam=1.70,haeon=1.16)
A=dict(bongchul=bongchul,junker=junker,waker=waker,hansol=hansol,duri=duri,courier=courier,ieum=ieum,makdong=makdong,guwol=guwol,kongi=kongi,narae=narae,eungyeol=eungyeol,seorin=seorin,dodam=dodam,haeon=haeon)
GAME=dict(bongchul='npc_bongchul',junker='npc_junker',waker='npc_waker',hansol='npc_hansol',duri='npc_duri',courier='npc_courier',ieum='player',makdong='npc_miller',guwol='npc_smith',kongi='npc_kid')
def go(n):
    p,c=A[n](); base=max((p['head'].world@v.co).z for v in p['head'].bm.verts); game=RB.PRE=='game'; k=(1.556 if game and n=='kongi' else HT[n])/base; rescale(k); print('TRIS',n,tris(),'k=%.2f'%k); build_rigged(n,c,ao=.12,lk=k); export(f"{OUT}/game/{GAME[n]}.glb" if game else f'{OUT}/characters/{n}.glb',True)
if __name__=='__main__':
    for n in sys.argv[1:]: go(n)

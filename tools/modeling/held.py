"""Things held in the first-person hand, one file per item key (held_<key>.glb). Grip at the origin, tool standing up (+Y in the
game), working side towards +X. `hand` is Ieum's right fist round the same grip, forearm running back to +Z."""
import sys; from lib import *; import lib, random
from machines import sunstone_cluster
from props import matchumsoe as _wrench
P=Part
def out(n,ao=.05): machine('game','held_'+n,ao=ao,ground=False)
METAL=dict(wood=('oak','pine','iron'),copper=('copper','oak','brass'),iron=('steel','oak','iron'),brass=('brass','oak','copper'))
def haft(b,z0,z1,m='oak',r=.0165):
    n=14; b.tube([(.006*math.sin(3.1*i/n),0,z0+(z1-z0)*i/n) for i in range(n+1)],r,m,14,2,r2=r*.92,flat=.82); b.lathe([(0,-.018),(r*1.15,-.016),(r*1.32,-.004),(r*1.1,.010),(0,.012)],(0,0,z0),m,seg=16)
    b.lathe([(0,-.075),(r*1.16,-.075),(r*1.22,-.06),(r*1.22,.06),(r*1.16,.075),(0,.075)],m='leather',seg=18); [b.torus(r*1.20,.0030,(0,0,-.062+.0155*i),'leather',seg=18,ms=6,rot=(12,0,0),tint=.62) for i in range(9)]
def pick(t):
    def f():
        h,w,c=METAL[t]; b=P('tool'); haft(b,-.20,.50,w if t!='wood' else 'driftwood'); b.push((0,0,.445))
        pts=lambda s:[(s*(.02+.285*u),0,.030*math.sin(u*1.9)-.125*u**2.3) for u in[i/9 for i in range(10)]]
        cv=lambda u:(.02+.285*u,.030*math.sin(u*1.9)-.125*u**2.3)
        for s in(-1,1): # one forged bar: a point on one side, a flat chisel on the other
            U=[i/16 for i in range(17)]; hh=lambda u:.027*(1-.80*u) if s<0 else .027*(1-.62*u); up=[(s*(cv(u)[0]+hh(u)*.75*u),cv(u)[1]+hh(u)) for u in U]; dn=[(s*(cv(u)[0]-hh(u)*.75*u),cv(u)[1]-hh(u)) for u in U]
            tip=[(s*(cv(1)[0]+.022),cv(1)[1]-.028)] if s<0 else []; poly=up+tip+dn[::-1]; b.prism(poly if s<0 else poly[::-1],.034,m=h,rot=(90,0,0),bev=.007)
            if s>0: x,z=cv(1); b.box((.034,.056,.013),(x+.002,0,z-.006),'steel' if t!='wood' else h,(0,46,0),bev=.004)
        b.box((.075,.058,.078),(0,0,.004),h,bev=.012); [b.box((.082,.064,.012),(0,0,z),c,bev=.003) for z in(-.034,.040)]; [b.sphere(.0075,(x,-.030,.004),c,8) for x in(-.022,.022)]; b.box((.020,.028,.016),(0,0,.056),'pine',bev=.003)
        if t=='brass': b.gear(.036,10,.012,(0,-.036,.004),axis='y',m='copper',spokes=0); b.spring(.024,.004,.10,6,(0,0,-.16),'steel'); b.gear(.036,10,.012,(0,.036,.004),axis='y',m='copper',spokes=0)
        b.stack.pop(); out(t+'_pick')
    return f
def axe(t):
    def f():
        h,w,c=METAL[t]; b=P('tool'); haft(b,-.20,.50,w); b.push((0,0,.425)); edge=[(.165+.030*math.cos(rad(a)),.122*math.sin(rad(a))-.018) for a in range(-78,79,12)]
        b.prism([(.0,-.034),(.045,-.036),(.105,-.066)]+edge+[(.105,.062),(.045,.040),(.0,.038)],.020,m=h,rot=(90,0,0),bev=.007); b.prism([(q[0]-.012,q[1]) for q in edge]+[(q[0]+.012,q[1]*1.0) for q in edge[::-1]],.007,m='steel',rot=(90,0,0),bev=.0032)
        b.box((.058,.052,.090),(0,0,.002),h,bev=.011); b.box((.060,.036,.052),(-.052,0,.002),h,bev=.009); [b.box((.066,.058,.011),(0,0,z),c,bev=.003) for z in(-.038,.042)]; [b.sphere(.007,(x,-.028,.002),c,8) for x in(-.012,.014)]; b.torus(.026,.004,(.088,-.011,-.004),c,'y',18,6); b.torus(.026,.004,(.088,.011,-.004),c,'y',18,6); b.box((.026,.022,.016),(0,0,.058),'pine',bev=.003); b.stack.pop(); out(t+'_axe')
    return f
def sword(t):
    def f():
        h,w,c=METAL[t]; big=t=='brass'; L=.86 if big else .64; W=.056 if big else .034; b=P('tool'); b.cyl(.013,.22,(0,0,-.01),w,seg=14); b.lathe([(0,-.085),(.0175,-.085),(.0195,-.05),(.0180,.04),(.0195,.072),(0,.072)],m='leather',seg=18); [b.torus(.0190,.0030,(0,0,-.070+.0155*i),'leather',seg=18,ms=6,rot=(14,0,0),tint=.62) for i in range(9)]
        b.lathe([(0,-.030),(.018,-.026),(.026,-.008),(.022,.010),(.014,.018),(0,.018)],(0,0,-.112),c if t!='wood' else 'oak',seg=20); g='brass' if t in('iron','copper') else ('copper' if big else 'oak')
        b.tube([(-.105,0,.112),(-.070,0,.092),(0,0,.088),(.070,0,.092),(.105,0,.112)],.0125,g,12,5,flat=.8); [b.sphere(.0165,(s*.106,0,.114),g,14) for s in(-1,1)]; b.box((.052,.036,.030),(0,0,.092),g,bev=.007)
        z=.104; N=12; bl=[]
        for i in range(N+1): u=i/N; ww=W*(1-.16*u)*(1 if u<.84 else max(.0,1-((u-.84)/.16)**1.7)); bl.append((ww,z+L*u))
        def side(sg):
            return lambda u,v:((lambda q,k:(k*q[0],sg*(.0082*(1-.45*v))*(1-abs(k))**.8,q[1]))(bl[min(N,round(v*N))],2*u-1))
        [b.cloth((lambda f:lambda u,v:f(v,u))(side(s)),N,8,h if t!='wood' else 'pine',.0016,uvscale=(.8,.12)) for s in(-1,1)]; b.box((.011,.0185,L*.60),(0,0,z+L*.31),'iron' if t!='wood' else 'oak',bev=.004)
        if big: # clockwork spine: three gears turning in a slot
            for i,(zz,r) in enumerate(((.20,.040),(.30,.032),(.385,.026))): s=P(f'spin_gear{i+1}',None,(0,0,zz)); s.gear(r,10,.026,axis='y',m='copper',spokes=0); s.cyl(.009,.036,m='steel',axis='y',seg=12)
        out(t+'_sword')
    return f
def gun():
    b=P('tool'); b.push(rot=(0,14,0)); b.lathe([(0,-.085),(.021,-.085),(.024,-.06),(.020,.02),(.022,.06),(0,.06)],m='pine',seg=18); [b.torus(.0222,.003,(0,0,-.06+.02*i),'leather',seg=16,ms=6) for i in range(5)]; b.ring(.026,.012,.014,(0,0,-.084),'brass',seg=20); b.stack.pop()
    b.box((.17,.052,.066),(.045,0,.092),'brass',bev=.014); [b.sphere(.006,(x,-.0265,z),'steel',8) for x in(-.02,.11) for z in(.072,.112)]; b.tube([(.045,0,.058),(.05,0,.016),(.086,0,.012),(.106,0,.056)],.005,'iron',8,5); b.box((.010,.010,.030),(.062,0,.042),'steel',(0,-14,0),bev=.003)
    b.cyl(.027,.25,(.250,0,.104),'copper','x',28); b.cyl(.0165,.36,(.300,0,.104),'steel','x',20); [b.ring(.032,.024,.014,(x,0,.104),'brass','x',28) for x in(.135,.25,.365)]; b.lathe([(.017,0),(.022,0),(.036,.055),(.039,.062),(.033,.062),(.017,.012),(.017,0)],(.455,0,.104),'brass','x',28); b.cyl(.017,.006,(.47,0,.104),'dark','x',16)
    b.sphere(.048,(-.035,0,.128),'copper',28); b.torus(.0485,.0045,(-.035,0,.128),'brass',seg=32,ms=6); b.torus(.0485,.0045,(-.035,0,.128),'brass','y',seg=32,ms=6); b.cyl(.010,.030,(-.035,0,.182),'brass',seg=14); b.cyl(.017,.008,(-.035,0,.198),'steel',seg=16)
    b.tube([(-.02,.034,.150),(.06,.052,.172),(.15,.036,.160),(.20,.020,.126)],.0075,'copper',10); b.ring(.021,.015,.014,(.045,-.030,.100),'brass','y',22); b.cyl(.015,.006,(.045,-.030,.100),'sunglow','y',20); b.box((.008,.006,.024),(.40,0,.129),'steel',bev=.002); out('steam_gun')
def wrench():
    import props; props.out=lambda *a,**k:None; _wrench(); out('wrench')
def hand():
    """the same sculpted arm the third-person body has, cut at the elbow and turned round the grip"""
    import humans, body; keep=body.human; body_opts={}
    def h2(name,o): return keep(name,{**o,'grip':'R'})
    humans.human=h2; humans.ieum(); a=next(p for p in Part.all if p.name=='skin_armR'); ha=next(p for p in Part.all if p.name=='hand.R').world.translation.copy()
    zs=[(p.name,[round(min(v.co[i] for v in p.bm.verts),3) for i in range(3)],[round(max(v.co[i] for v in p.bm.verts),3) for i in range(3)]) for p in Part.all if p.bm.verts and ('arm' in p.name or 'hand' in p.name)]; print(zs,ha)
    hs=1.2*.94; g=ha+V((.019*hs,0,-.095*hs)); R=M.Rotation(math.pi,4,'Z')@M.Rotation(-math.pi/2,4,'X')
    q=Part('hand'); 
    a.bm.transform(R@M.Translation(-g)); a.skin=None; a.name='arm'; a.parent=None
    Part.all[:]=[a]; q=P('cuff'); q.torus(.0545,.0065,(.0214,-.163,0),'leather','y',36,10,tint=.8); q.torus(.0445,.0045,(.021,-.128,0),'leather','y',32,8,tint=.7); q.box((.016,.018,.014),(.021,-.128,.046),'brass',bev=.003)
    s=P('sleeve'); f=lambda u,v:((lambda a,r:(.020+r*math.cos(a),-.335-.20*v,r*math.sin(a)))(2*pi*u,.054+.010*v+.0022*math.sin(5*2*pi*u+16*v)+.0018*math.sin(v*34+2*math.cos(2*pi*u)))); s.cloth(f,44,20,'linen',.004,uvscale=(1.,.6),col='d9cdb2')
    [s.lathe([(.050,-.016),(.060+.002*i,-.018),(.0655+.002*i,-.006),(.0655+.002*i,.010),(.060,.018),(.050,.016),(.050,-.016)],(.020,-.338-.030*i,0),'linen','y',44,rot=(0,0,2.5*(-1)**i),col='d9cdb2',tint=1-.05*i) for i in range(2)]; out('hand',.05)
def big_hammer():
    """Guwol's: a square iron block on an ash haft"""
    b=P('tool'); haft(b,-.26,.46,'pine',.019); b.push((0,0,.42)); b.box((.26,.15,.15),m='iron',bev=.022); [b.box((.030,.165,.165),(s*.125,0,0),'steel',bev=.010) for s in(-1,1)]; b.box((.07,.162,.162),m='brass',bev=.008); [b.sphere(.010,(0,s*.083,z),'steel',8) for s in(-1,1) for z in(-.045,.045)]; b.box((.036,.044,.022),(0,0,.083),'pine',bev=.004); b.stack.pop(); out('big_hammer')
def hour_lance():
    """Eungyeol's: the hour hand of the noon tower on a navy staff, two metres and a bit"""
    b=P('tool'); b.cyl(.0165,1.70,(0,0,.05),'navy',seg=18); [b.ring(.024,.012,.022,(0,0,z),'brass',seg=22) for z in(-.79,-.13,.13,.62,.88)]; b.lathe([(0,-.075),(.011,-.03),(.020,0),(.016,.02),(0,.02)],(0,0,-.81),'brass',seg=16)
    b.lathe([(0,-.12),(.0195,-.12),(.0205,.12),(0,.12)],m='leather',seg=18); [b.torus(.0205,.0028,(0,0,-.10+.022*i),'leather',seg=16,ms=6,rot=(10,0,0),tint=.65) for i in range(10)]
    b.push((0,0,.90)); b.ring(.060,.040,.016,(0,0,.055),'brass','y',30); b.cyl(.020,.020,(0,0,.055),'copper','y',18); b.prism([(-.012,.10),(-.020,.17),(-.062,.27),(-.020,.33),(-.009,.52),(0,.60),(.009,.52),(.020,.33),(.062,.27),(.020,.17),(.012,.10)],.014,m='brass',rot=(90,0,0),bev=.005); b.prism([(-.004,.20),(-.030,.27),(-.004,.32),(0,.50),(.004,.32),(.030,.27),(.004,.20)],.018,m='steel',rot=(90,0,0),bev=.003); b.stack.pop(); out('hour_lance')
A=dict(wrench=wrench,big_hammer=big_hammer,hour_lance=hour_lance,wood_pick=pick('wood'),copper_pick=pick('copper'),iron_pick=pick('iron'),brass_pick=pick('brass'),copper_axe=axe('copper'),iron_axe=axe('iron'),wood_sword=sword('wood'),copper_sword=sword('copper'),iron_sword=sword('iron'),brass_sword=sword('brass'),steam_gun=gun,hand=hand)
if __name__=='__main__':
    for n in sys.argv[1:]: new(n); A[n]()

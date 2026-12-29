"""One sculpted person: face, hair, clothes, hands and boots as continuous soft surfaces on the shared doll skeleton."""
from sculpt import *
import robots as RB
from robots import P
UP=math.radians(38)  # arms are sculpted spread out, then folded down to the rest pose through the same skin weights
def dirv(az,el): a,e=rad(az),rad(el); return np.array((math.cos(e)*math.cos(a),math.cos(e)*math.sin(a),math.sin(e)))
def head(o,q):
    W=o.get('headw',1); sk=o['skin']; bl=o.get('blush') or '#%02x%02x%02x'%tuple(int(x) for x in(np.array([int(sk[i:i+2],16) for i in(0,2,4)])*(.95,.66,.60))); bl=bl.lstrip('#'); old=o.get('wrinkle'); es=o.get('eye',1.); lid=o.get('lid',0)
    F=Field((-.20,-.215,-.10),(.20,.20,.40),.0027); jaw=o.get('jaw',1.)
    F.ell((0,.016,.222),(.146*W,.152,.146),.01,sk); F.ell((0,-.026,.140),(.118*W,.112,.108),.05,sk); F.ell((0,-.070,.066),(.066*W*jaw,.056,.044),.05,sk); [F.ell((x*.066*W,-.082,.112),(.046,.040,.044),.04,sk) for x in(-1,1)]
    [F.chain([(x*.020,-.135,.224),(x*.060*W,-.130,.234),(x*.100*W,-.098,.222)],[.014,.017,.012],.030,sk) for x in(-1,1)]
    F.chain([(0,.030,-.09),(0,.022,-.02),(0,.010,.06)],[.066,.057,.056],.035,sk)
    ey=.176; ex=.057*W
    [F.ell((x*ex,-.164,ey+.004),(.036,.026,.030*es),.036,None,cut=True) for x in(-1,1)]
    nb=1.35 if o.get('bignose') else 1.; nc=o.get('nose',sk); F.chain([(0,-.134,.190),(0,-.150,.160),(0,-.162*(1+.02*(nb-1)),.134)],[.0075*nb,.0100*nb,.0150*nb],.018,sk); [F.ell((x*.0150*nb,-.146,.129),(.0105*nb,.012*nb,.0095*nb),.010,sk) for x in(-1,1)]
    s_=o.get('smile',.5)
    m=[(x*W,-.1395+.35*abs(x)**1.35*1.6,.0815+.016*s_*(abs(x)/.040)**2) for x in(-.040,-.026,-.012,0,.012,.026,.040)]
    F.chain([(a,b+.004,c+.0065-(.002 if abs(a)<.004 else 0)) for a,b,c in m[1:-1]],[.0035,.0068,.0064,.0068,.0035],.010,sk); F.chain([(a*.8,b+.004,c-.0085) for a,b,c in m[1:-1]],[.004,.0082,.0092,.0082,.004],.010,sk)
    F.chain(m,[.0018,.0026,.0030,.0031,.0030,.0026,.0018],.004,None,cut=True,sub=3)
    if old:
        for x in(-1,1): F.chain([(x*.026,-.150,.128),(x*.046,-.139,.106),(x*.052,-.126,.078)],[.0014,.0026,.0012],.006,None,cut=True,sub=3); [F.chain([(x*.096*W,-.104,ey+z),(x*.118*W,-.082,ey+z*2.0)],[.0016,.0010],.004,None,cut=True) for z in(-.012,.0,.012)]; F.ell((x*.060,-.128,.142),(.024,.012,.008),.008,sk)
        [F.chain([(-.05,-.141,z),(0,-.150,z+.004),(.05,-.141,z)],[.001,.002,.001],.004,None,cut=True,sub=3) for z in(.262,.278)]
    for x in(-1,1):
        F.ell((x*.148*W,.018,.160),(.016,.034,.046),.010,sk,(0,x*14,x*18)); F.ell((x*.166*W,.012,.166),(.012,.021,.030),.007,bl,(0,x*14,x*18),cut=True); F.ell((x*.150*W,.010,.140),(.013,.016,.016),.008,sk)
    # eyelids: a shell over the eyeball, opened by an almond
    R=.0365; ec=[(x*ex,-.1085,ey) for x in(-1,1)]
    for x,c in zip((-1,1),ec):
        F.ell(c,(R+.0046,)*3,.022,sk); top=(.0215-.0085*lid/16)*es; bot=.0180*es
        def alm(X,Y,Z,c=c,x=x):
            u=(X-c[0])*x/.0325; z=Z-c[2]-.0024*u; h=np.where(z>0,top,bot)*np.sqrt(np.clip(1-np.abs(u)**2.3,0,1)); a=np.where(np.abs(u)<1,np.abs(z)-h,.02+0*z); d=np.sqrt((X-c[0])**2+(Y-c[1])**2+(Z-c[2])**2); return np.maximum(np.maximum(a*.75,(R-.0004)-d),(Y-c[1])+.004)
        F.op(alm,(c[0]-.034,c[1]-.06,c[2]-.034),(c[0]+.034,c[1],c[2]+.034),.0030,None,cut=True)
    def paint(P,C,N):
        for x in(-1,1): C=mixc(C,bl,.62*blob(P,(x*.082*W,-.108,.118),(.036,.05,.030))); C=mixc(C,bl,.35*blob(P,(x*ex,-.140,ey+.030),(.030,.02,.010))); C=mixc(C,bl,.8*blob(P,(x*.165*W,.012,.166),(.012,.024,.034)))
        C=mixc(C,nc if 'nose' in o else bl,(.75 if 'nose' in o else .38)*blob(P,(0,-.166,.135),(.022*nb,.020,.017))); lip=o.get('lip',bl)
        t=np.interp(P[:,0],[a for a,_,_ in m],[c for _,_,c in m]); front=(P[:,1]<-.10)&(np.abs(P[:,0])<.040*W)
        C=mixc(C,lip,.66*front*np.exp(-((P[:,2]-t+.0008)/.0095)**2)*np.clip(1-(np.abs(P[:,0])/(.036*W))**4,0,1)); C=mixc(C,'5a2620',.85*front*np.exp(-((P[:,2]-t)/.0026)**2)*np.clip(1-(np.abs(P[:,0])/(.041*W))**6,0,1))
        C=C*(1-.16*sm(-P[:,2],-.06,.03)[:,None]); C=C*(1+.05*blob(P,(0,-.15,.27),(.07,.05,.05))[:,None]); beard=o.get('stubble')
        if beard: C=mixc(C,o['hair'],beard*sm(-P[:,2],-.125,-.085)*sm(P[:,2],-.01,.03)*sm(-P[:,1],-.03,.03)*(1-.8*blob(P,(0,-.14,.082),(.034,.05,.014))))
        return C
    bm,Pn,C=F.mesh(10500,paint,1); hd=P('head'); at=[p for p in Part.all if p.name=='head'][0]
    return bm,Pn,C,ec,R,es
def eyes(h,o,ec,R,lid):
    es=o.get('eye',1.); ir=o.get('iris','5a4030'); I=L3(ir); drk='%02x%02x%02x'%tuple(int(int(ir[i:i+2],16)*.45) for i in(0,2,4)); lit='%02x%02x%02x'%tuple(min(255,int(int(ir[i:i+2],16)*1.45+26)) for i in(0,2,4))
    for x,c in zip((-1,1),ec):
        h.push(c,(90-1.0,0,x*1.5)) ; r=R; an=lambda a:(r*math.sin(rad(a)),r*math.cos(rad(a)))
        def band(a0,a1,col,m='gloss',n=3,lift=0): h.lathe([((r+lift)*math.sin(rad(a1+(a0-a1)*i/n)),(r+lift)*math.cos(rad(a1+(a0-a1)*i/n))) for i in range(n+1)],m=m,col=col,seg=28,tint=1)
        band(37.5,100,'f6f0e7',n=5); mx=lambda a,b,t:'%02x%02x%02x'%tuple(int(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t) for i in(0,2,4))
        band(34.5,37.5,mx(drk,'0b0808',.45))
        for i in range(6): band(16.5+3*i,19.5+3*i,mx(lit,mx(ir,drk,.5),(i/5)**1.2),n=1)
        band(0,16.5,'0b0808'); h.stack.pop()
        h.sphere(.0060,(c[0]-.0095,c[1]-R*.93,c[2]+.0118),'white',10,squash=.8); h.sphere(.0030,(c[0]+.0090,c[1]-R*.955,c[2]-.0090),'white',8)
        top=(.0215-.0085*lid/16)*es; bot=.0180*es; pts=[]; low=[]
        for i in range(9): u=-1+2*i/8; X=.0330*u; z=.0024*u+top*math.sqrt(max(0,1-abs(u)**2.3))+.0004; d=R+.0062; Y=-math.sqrt(max(1e-6,d*d-X*X-z*z)); pts.append((c[0]+x*X,c[1]+Y,c[2]+z))
        
        for i in range(11): u=-1+2*i/10; X=.0322*u; z=.0024*u-bot*math.sqrt(max(0,1-abs(u)**2.3))-.0008; d=R+.0050; low.append((c[0]+x*X,c[1]-math.sqrt(max(1e-6,d*d-X*X-z*z)),c[2]+z))
        h.tube(low,.0019,'paint',6,3,col=o['skin'],tint=.95); pts=pts[1:] if x>0 else pts[1:]; h.tube(pts,.0022 if o.get('wing') else .0020,'paint',7,3,col=o.get('lash','2a1a16'),r2=.0040 if o.get('wing') else .0022,tint=1); e=pts[-1]; o.get('wing') and h.tube([e,(e[0]+x*.0045,e[1]+.004,e[2]+.0035),(e[0]+x*.0085,e[1]+.009,e[2]+.0075)],.0036,'paint',6,3,col=o.get('lash','2a1a16'),r2=.0006,tint=1)
    b=o.get('brow',0)*.010; k=o.get('browk',1); W=o.get('headw',1)
    F=Field((-.13,-.18,.18),(.13,-.06,.29),.0026); [F.chain([(x*.024,-.1525,.2262-b),(x*.050*W,-.1540,.2352-.2*b),(x*.078*W,-.140,.2325+.3*b),(x*.104*W,-.116,.2190+.5*b)],[.0066*k,.0080*k,.0060*k,.0024],.004,o['hair'],sq=(1,1.25,1),sub=4) for x in(-1,1)]
    bm,Pn,C=F.mesh(1400); return bm,C
SK=(np.array((0,.016,.222)),np.array((.150,.157,.151)))
def hairs(o,q):
    st=o['style']; col=o['hair']; W=o.get('headw',1); dk='%02x%02x%02x'%tuple(int(int(col[i:i+2],16)*.62) for i in(0,2,4)); lt='%02x%02x%02x'%tuple(min(255,int(int(col[i:i+2],16)*1.28+10)) for i in(0,2,4))
    F=Field((-.27,-.27,-.12),(.27,.27,.47),.0036); c0,R=SK; R=R*(W,1,1)
    def pt(az,el,l=0): return c0+(R+l)*dirv(az,el)
    def lock(az0,az1,e0,e1,r,l0=.006,l1=.012,flick=.0,n=5,c=None,tw=0): # follows the skull from the crown down to the hairline
        pts=[];rs=[]
        for i in range(n): t=i/(n-1); pts.append(pt(az0+(az1-az0)*t+tw*t*t,e0+(e1-e0)*t,l0+(l1-l0)*t+flick*max(0,t-.6)**1.5*4)); rs.append(r*(.72+.5*math.sin(pi*min(1,t*1.15)))*(1 if i<n-1 else .16))
        F.chain(pts,rs,.0035,c or (col if q.random()<.6 else (dk if q.random()<.5 else lt)),sub=3)
    def cap(lo,front,l=.006): # tight layer under the locks, trimmed by the hairline
        def f(x,y,z):
            e=np.sqrt(((x-c0[0])/(R[0]+l))**2+((y-c0[1])/(R[1]+l))**2+((z-c0[2])/(R[2]+l))**2)-1; lim=front+(lo-front)*sm(y,-.075,-.005); return np.maximum(e*.15,(lim-z)*.8)
        F.op(f,(-.18,-.17,-.05),(.18,.19,.39),.004,dk)
        F.ell((0,.075,.175),(.128*W,.092,.135),.02,dk) if lo<.12 else None
    al=o.get('streak',None)
    if st in('tousled','crop','tufts'):
        cap(.105,.300,.007); L=dict(tousled=1.,crop=.55,tufts=.8)[st]; r=dict(tousled=.0235,crop=.020,tufts=.0235)[st]; u=q.uniform
        for i in range(20): az=-24+228*i/19+u(-3,3); lock(90+(az-90)*.62+u(-6,6),az+u(-5,5),60,-15-u(0,12)*L-12*math.sin(rad(max(0,min(180,az))))*(1 if st!='crop' else 1.2),r*u(.85,1.15),l0=.0,l1=u(.002,.010),flick=u(.0,.022)*L)
        for i in range(17): az=-14+208*i/16+u(-4,4); lock(90+(az-90)*.5+u(-8,8),az+u(-7,7),78,12+u(-10,12),r*u(.9,1.25),l0=.006,l1=u(.010,.020),flick=u(.0,.034)*L)
        for i in range(9): az=u(20,160); lock(az+u(-20,20),az,86,44+u(-10,10),r*1.1,l0=.010,l1=.024,flick=u(.01,.04)*L)
        for x in(-1,1): lock(270+x*66,270+x*82,56,-16,.016,l1=.004); lock(270+x*56,270+x*77,60,-2,.020,l1=.009,flick=.006)
        if st=='tousled': # parted fringe swept to one side
            for a0,a1,e,r_,l in((300,214,4,.019,.012),(300,226,13,.022,.016),(302,238,19,.022,.020),(304,250,17,.023,.022),(304,263,24,.020,.022),(306,276,21,.021,.020),(318,296,20,.022,.016),(326,312,12,.022,.014),(336,324,3,.019,.010)): lock(a0,a1,70,e,r_,l0=.012,l1=l,flick=.012,n=6)
            for a,d_,h_ in((262,-40,.030),(292,30,.036),(320,60,.028),(230,-70,.026)): p0=pt(a,74,.004); d=dirv(a+d_,20); F.chain([p0,p0+d*.030+(0,0,h_*.7),p0+d*.070+(0,0,h_*.75),p0+d*.098+(0,0,h_*.25)],[.020,.019,.013,.003],.004,lt,sub=4)
        else:
            for i in range(9): a=212+116*i/8; lock(270+(a-270)*.55+u(-10,10),a+u(-5,5),78,(29 if st=='crop' else 21)+u(-5,5),.0205,l0=.008,l1=.013,flick=u(.004,.02))
        if st=='tufts':
            for x in(-1,1):
                b=np.array((x*.142*W,.062,.300)); F.ell(b,(.020,.020,.020),.006,'b8433a'); [F.chain([b,b+(x*.050,.012*k+.01,.034-.022*k),b+(x*(.092+.01*k),.03*k,-.012-.034*k)],[.018,.027,.004],.004,col if k%2 else lt,sub=4) for k in range(3)]
    elif st=='bob':
        cap(.09,.300)
        for i in range(17): az=-34+248*i/16; lock(90+(az-90)*.7,az,66,-46-q.uniform(0,6),.034,l0=.008,l1=.026,flick=-.022)
        for i in range(9): az=-12+204*i/8; lock(90+(az-90)*.5,az,82,-20,.034,l0=.016,l1=.030)
        for a in(208,222,236,250,264,278,292,306,320,332): lock(270+(a-270)*.45,a,80,17+4*abs(a-270)/60*-1+q.uniform(-2,2),.027,l0=.014,l1=.018)
    elif st=='bun':
        cap(.10,.296)
        for i in range(19): az=360*i/19; f=math.sin(rad(az))<-.2; lock(az,90+((az-90+180)%360-180)*.35,(18 if f else -6),62 if f else 34,.026,l0=.004,l1=.014,c=al if al and i in(15,16) else None,n=6)
        b=c0+np.array((0,.150,.095)); F.ell(b,(.058,.054,.056),.006,col); [F.chain([b+.050*np.array((math.cos(a),.55,math.sin(a))),b+.060*np.array((math.cos(a+1),.1,math.sin(a+1))),b+.050*np.array((math.cos(a+2),-.5,math.sin(a+2)))],[.012,.019,.010],.004,lt if k%2 else col,sub=4) for k,a in enumerate(np.arange(0,6.28,.9))]
        for x in(-1,1): lock(270+x*30,270+x*78,46,-16,.018,l1=.006,flick=.01)
    elif st=='bald':
        for i in range(15): az=-14+208*i/14; lock(az,az+q.uniform(-6,6),22+q.uniform(-4,4),-34,.026,l0=-.004,l1=.010,flick=.012,n=4)
    if o.get('mustache'):
        for x in(-1,1): F.chain([(x*.004,-.163,.111),(x*.034,-.163,.106),(x*.066,-.146,.093),(x*.090,-.126,.098),(x*.100,-.118,.114)],[.012,.0185,.015,.009,.003],.004,col,sub=4); F.chain([(x*.006,-.168,.115),(x*.036,-.170,.112),(x*.070,-.150,.103)],[.006,.009,.003],.003,lt,sub=4)
    if o.get('beard'):
        for x in np.linspace(-1,1,9): F.chain([(x*.100*W,-.075-.045*(1-x*x),.085+.03*x*x),(x*.090,-.105-.035*(1-x*x),.045+.03*x*x),(x*.060,-.105-.030*(1-x*x),-.005+.04*x*x)],[.022,.024,.004],.005,col if int(x*10)%2 else lt,sub=4)
    def paint(P,C,N): z=sm(P[:,2],.10,.38); return C*(.80+.30*z)[:,None]*(1+.10*np.sin(P[:,0]*260+P[:,2]*60+P[:,1]*190))[:,None]
    return F.mesh(8500,paint,1)
def fold(a,b,f,ph=0): return a*np.sin(b*f+ph)
def human(name,o):
    reset(); Part.all=[]; random.seed(name); q=random.Random(name); g=o.get('girth',1.); b=o.get('belly',0); sh=o.get('shirt','ddd2ba'); pt=o.get('pants','5c4a38'); al=o.get('arm',1); lid=o.get('lid',0); rolled=o.get('sleeve','rolled')=='rolled'; hs=o.get('hand',1.2)*.94; bk=o.get('bootk',1)
    global CUR; CUR=(g,b)
    root=P('root'); hips=P('hips',root,(0,0,.74)); sp=P('spine',hips,(0,0,.06)); hd=P('head',sp,(0,-.005,.455)); B={}
    for s,k in(('L',1),('R',-1)):
        ua=P('upper_arm.'+s,sp,(k*.186*g,0,.355)); fa=P('fore_arm.'+s,ua,(0,0,-.235*al)); P('hand.'+s,fa,(0,0,-.225*al)); th=P('thigh.'+s,hips,(k*.082*g,0,-.03)); si=P('shin.'+s,th,(0,0,-.315)); P('foot.'+s,si,(0,0,-.345))
    p={x.name:x for x in Part.all}
    # ---- head
    bm,Pn,C,ec,R,es=head(o,q); Part.all=[x for x in Part.all if x.name!='head' or x is hd]; w=sm(Pn[:,2],-.05,.03); put('skin_head',bm,C,'paint',{'head':w,'spine':1-w},at=hd)
    bm,C=eyes(hd,o,ec,R,lid); put('skin_brow',bm,C,'paint',{'head':1},at=hd); bm,Pn,C=hairs(o,q); put('skin_hair',bm,C,'paint',{'head':1},at=hd)
    # ---- shirt, sculpted with the arms out
    ca,sa=math.cos(UP),math.sin(UP); H=1.155; S0=lambda k:np.array((k*.160*g,0,H-.004)); ad=lambda k:np.array((k*sa,0,-ca)); long=not rolled; LA=.235*al; LF=.215*al
    F=Field((-.50*g-.12,-.27,.68),(.50*g+.12,.24,1.30),.0050); ry=.76+.06*b
    for z,rx,y in((.775,.150*g+.050*b,.0),(.86,.150*g+.062*b,-.012*b),(.95,.152*g+.046*b,-.014*b),(1.04,.160*g+.02*b,-.004),(1.11,.150*g,0)): F.ell((0,y,z),(rx,rx*ry*(1.0 if z<1.05 else .94),.085),.05,sh)
    if b: F.ell((0,-.055,.89),(.150*g,.135,.130),.05,sh)
    F.ell((0,.004,1.165),(.100*g,.082,.060),.04,sh); F.chain([(0,.016,1.18),(0,.012,1.232)],[.074,.066],.02,sh)
    for k in(-1,1):
        s0=S0(k)+ (k*.012,0,0); d=ad(k); e=s0+d*LA; F.chain([(k*.045,.012,1.200),s0+(-k*.02,.004,.006)],[.040,.052*g],.05,sh); F.ell(s0+(-k*.020,0,-.008),(.068*g,.066*g,.058),.045,sh); r0,r1=.062*g,.058*g
        if long: F.chain([s0,s0+d*LA*.5,e,e+d*LF*.45,e+d*LF*.93],[r0,.060*g,.057*g,.056*g,.050],.03,sh)
        else: F.chain([s0,s0+d*LA*.45,s0+d*LA*.80],[r0,.062*g,.066*g],.03,sh)
    def wr(x,y,z): # cloth folds: armpit pull, waist blousing, elbow rings
        t=np.abs(x)*sa-(z-H)*ca-.160*g*sa; arm=sm(np.abs(x),.17*g,.23*g); d=-.0042*arm*np.maximum(0,np.sin(t*74+3.2*np.sin(y*26+np.sign(x))))**2*(1+1.0*np.exp(-((t-LA)/.05)**2))
        u=np.arctan2(y,x); tor=1-arm; d-=.0052*tor*sm(-z,-.98,-.80)*np.maximum(0,np.sin(u*9+z*22+1.4*np.sin(u*4)))**2; d-=.0045*tor*sm(z,1.0,1.10)*np.maximum(0,np.sin(np.abs(x)*62-z*44+y*20))**3; return d
    F.warp(wr); F.op(lambda x,y,z:np.maximum(z-.772,np.abs(x)-.20*g-.03),(-.4,-.3,.66),(.4,.3,.772),.006,None,cut=True)
    for k in(-1,1):
        s0=S0(k)+(k*.012,0,0); d=ad(k); n=np.array((k*ca,0,sa)); yv=np.array((0,1,0)); 
        for L_,rr,th_ in(((LA*.83,.0600*g,.0155),(LA*.74,.0590*g,.0130)) if rolled else ((LA+LF*.93,.046,.0130),)):
            c=s0+d*L_; ring=[c+rr*(n*math.cos(a)+yv*math.sin(a)) for a in np.linspace(0,2*pi,17)]; F.chain(ring,th_,.006,sh if rolled else o.get('trim',sh))
    c=o.get('collar',sh); ring=[(.070*math.cos(a),.012+.064*math.sin(a),1.222+.014*math.sin(a)) for a in np.linspace(0,2*pi,21)]; F.chain(ring,.0155,.006,c)
    if o.get('placket',True): F.chain([(0,-.095,1.20),(0,-.126*g-.02*b,1.08),(0,-.122*g-.075*b,.95),(0,-.118*g-.095*b,.88)],.008,.006,sh,sq=(.5,1,1))
    def pc(P,C,N): z=P[:,2]; return C*(.86+.14*sm(z,.75,1.1))[:,None]*(1-.10*sm(-N[:,2],.1,.9))[:,None]
    bm,Pn,C=F.mesh(7000,pc,2); x=np.abs(Pn[:,0]); K=np.sign(Pn[:,0]); piv=np.stack([K*.172*g,0*x,0*x+H],1); rel=Pn-piv; t=rel[:,0]*K*sa-rel[:,2]*ca; n_=rel[:,0]*K*ca+rel[:,2]*sa; arm=sm(t,-.030,.050)*sm(x,.105*g,.185*g); fo=sm(t,LA-.040,LA+.040) if long else 0*x
    a=K*UP; cs,sn=np.cos(a*arm),np.sin(a*arm); rx=rel[:,0]*cs+rel[:,2]*sn; rz=-rel[:,0]*sn+rel[:,2]*cs; pos=np.stack([piv[:,0]+rx+K*.014*g*arm,Pn[:,1],H+rz],1)
    lft=(K>0).astype(np.float32); hp=(1-sm(Pn[:,2],.76,.84))*(1-arm); W={'spine':(1-arm)*(1-hp),'hips':hp}
    for s,m in(('L',lft),('R',1-lft)): W['upper_arm.'+s]=arm*(1-fo)*m; W['fore_arm.'+s]=arm*fo*m
    put('skin_shirt',bm,C,'linen',W,pos)
    # ---- trousers
    F=Field((-.27*g,-.24,.20),(.27*g,.24,.86),.0050); F.ell((0,.004,.745),(.150*g+.02*b,.118*g+.02*b,.080),.02,pt); F.ell((0,.030,.700),(.128*g,.096*g,.070),.04,pt); F.ell((0,.002,.795),(.144*g+.03*b,.110*g+.03*b,.030),.03,pt)
    for k in(-1,1): F.chain([(k*.082*g,.004,.70),(k*.084*g,-.004,.56),(k*.083*g,-.006,.40),(k*.082*g,.004,.29),(k*.082*g,.006,.225)],[.084*g,.077*g,.068*g,.068*g,.062*g],.022,pt,sub=3)
    def wp(x,y,z):
        u=np.arctan2(y,np.abs(x)-.083*g); d=-.0050*np.exp(-((z-.395)/.050)**2)*np.maximum(0,np.sin(z*120+2.2*np.sin(u*2)))**2; d-=.0075*np.exp(-((z-.255)/.040)**2)*np.maximum(0,np.sin(z*150+2.5*np.sin(u*2+x*9)))**2; d-=.0045*np.exp(-((z-.67)/.05)**2)*np.maximum(0,np.sin(np.abs(x)*70+z*60))**2*(y<.02); return d
    F.warp(wp); [F.chain([(k*.083*g+k*.078*g*c1,y,z) for c1,y,z in((.93,-.03,.70),(.99,.0,.55),(.88,.0,.40),(.86,.004,.30))],.0035,.004,pt) for k in(-1,1)]
    bm,Pn,C=F.mesh(5000,lambda P,C,N:C*(.78+.22*sm(P[:,2],.28,.62))[:,None],2); z=Pn[:,2]; hp=sm(z,.655,.755); sn=1-sm(z,.355,.435); ww=.001+.022*sm(z,.60,.68); lf=np.clip(.5+Pn[:,0]/(2*ww),0,1); W={'hips':hp}
    for s,m in(('L',lf),('R',1-lf)): W['thigh.'+s]=(1-hp)*(1-sn)*m; W['shin.'+s]=(1-hp)*sn*m
    put('skin_pants',bm,C,'linen',W); hips.push(scale=(1,.80,1)); hips.ring(.160*g+.03*b,.12*g,.040,(0,0,.062),'leather',seg=40,bev=.008); hips.stack.pop(); hips.box((.056,.016,.048),(0,-.126*g-.02*b,.062),'brass',bev=.010); hips.box((.034,.020,.026),(0,-.127*g-.02*b,.062),'leather',bev=.006)
    # ---- arms, hands, boots
    for s,k,gc in(('L',1,o.get('gloves',(None,None))[0]),('R',-1,o.get('gloves',(None,None))[1])):
        fa=p['fore_arm.'+s]; sk=o['skin']; grip=s in o.get('grip',''); F=Field((-.11,-.13,-.36*al-.16),(.11,.11,.10),.0034)
        if rolled: F.chain([(0,0,.075),(0,0,0),(0,-.004,-.07*al),(0,-.002,-.215*al),(0,0,-.245*al)],[.047*g,.045*g,.0475*g,.0335,.031],.01,sk,sub=3)
        else: F.chain([(0,0,-.16*al),(0,0,-.245*al)],[.034,.032],.01,sk)
        hc=sk if gc in(None,'leather') else gc; hz=-.225*al; Z_=lambda x,y,z:(x*hs,y*hs,hz+z*hs)
        F.ell(Z_(0,0,-.040),(.0215*hs,.040*hs,.045*hs),.014,hc); F.ell(Z_(-k*.004,-.026,-.030),(.018*hs,.018*hs,.028*hs),.014,hc)
        for i in range(4):
            y=(i-1.5)*.0205; Lf=(.050,.061,.058,.045)[i]; bow=-.004*abs(i-1.5); 
            if grip: pts=[(k*.002,y,-.070+bow),(k*.006,y,-.098+bow),(-k*.022,y,-.112+bow),(-k*.040,y,-.094+bow),(-k*.034,y,-.076+bow)]
            else: pts=[(0,y,-.068+bow),(-k*.002,y*1.07,-.074-Lf*.45),(-k*.012,y*1.05,-.076-Lf*.85),(-k*.022,y*1.0,-.076-Lf*1.12)]
            F.chain([Z_(*a) for a in pts],[r*hs for r in((.0125,.0120,.0112,.0104,.0098) if grip else (.0125,.0118,.0108,.0094))],.0035,hc,sub=3)
        F.chain([Z_(*a) for a in(((0,-.026,-.022),(-k*.010,-.046,-.046),(-k*.026,-.044,-.072),(-k*.040,-.030,-.084)) if grip else ((0,-.026,-.020),(-k*.006,-.047,-.044),(-k*.014,-.054,-.068),(-k*.022,-.052,-.088)))],[r*hs for r in(.0155,.0145,.0125,.0100)],.006,hc,sub=3)
        if gc:
            cuf=[(.0385*math.cos(a),.0385*math.sin(a)) for a in np.linspace(0,2*pi,15)]; [F.chain([(x*w_,y*w_,hz+dz) for x,y in cuf],th_,.006,hc) for dz,w_,th_ in((-.004,.92,.010),(.012,1.05,.009),(.030,1.20,.009),(.047,1.32,.0085))]; F.chain([(x*1.36,y*1.36,hz+.056) for x,y in cuf],.0075,.003,o.get('cuff',hc))
        def pa(P,C,N,hc=hc,gc=gc,sk=sk):
            if gc is None: C=mixc(C,'c4705a',.30*sm(-P[:,2],-hz+.055*hs,-hz+.12*hs))
            return C*(1-.10*sm(-P[:,2],-hz+.02,-hz+.10))[:,None]
        bm,Pn,C=F.mesh(4400 if rolled else 3000,pa,1); z=Pn[:,2]; w1=sm(-z,-.045,.030) if rolled else 1+0*z; w2=sm(-z,-hz-.030,-hz+.012)
        if gc: # split skin and glove so the glove gets its own cloth or leather
            gl=np.array([ (v.co.z<hz+.063) and math.hypot(v.co.x,v.co.y)>.0 for v in bm.verts]); 
        W={'upper_arm.'+s:1-w1,'fore_arm.'+s:w1*(1-w2),'hand.'+s:w2}
        if not gc: put('skin_arm'+s,bm,C,'paint',W,at=fa)
        else:
            C2=np.where((z<hz+.066)[:,None],(np.ones(3,np.float32) if gc=='leather' else L3(gc))*(1-.15*sm(-z,-hz,-hz+.12))[:,None],C); pr=put('skin_arm'+s,bm,C2,'paint',W,at=fa); mi=pr.mi('leather' if gc=='leather' else 'linen'); fw=fa.world.translation.z
            for f in pr.bm.faces:
                if f.calc_center_median().z-fw<hz+.063: f.material_index=mi
        si=p['shin.'+s]; F=Field((-.12*bk,-.21*bk,-.40),(.12*bk,.12*bk,-.10),.0040); zt=-.150
        F.chain([(0,.004,zt-.012),(0,.004,-.24),(0,.006,-.325)],[.068*bk,.0600*bk,.0555*bk],.02,'ffffff'); F.ell((0,-.040*bk,-.352),(.052*bk,.092*bk,.044),.030,'ffffff'); F.ell((0,-.088*bk,-.352),(.057*bk,.056*bk,.046),.025,'ffffff'); F.ell((0,.022,-.352),(.049*bk,.050*bk,.044),.02,'ffffff')
        F.op(lambda x,y,z:-.378-z,(-.12,-.2,-.42),(.12,.12,-.37),.004,None,cut=True) if False else None
        F.warp(lambda x,y,z:-.0045*np.exp(-((z+.285)/.040)**2)*np.maximum(0,np.sin(z*135+2*np.sin(np.arctan2(y,x)*2)))**2)
        F.ell((0,.004,-.130),(.060*bk,.060*bk,.040),.006,None,cut=True); ring=[(.0700*bk*math.cos(a),.004+.0700*bk*math.sin(a),zt+.004+.006*math.sin(a)) for a in np.linspace(0,2*pi,21)]; F.chain(ring,.0095,.004,'d8cfc4')
        F.chain([(.063*bk*math.cos(a),.004+.063*bk*math.sin(a),-.272+.016*math.sin(a)) for a in np.linspace(0,2*pi,21)],.0075,.003,'b8aca0',sq=(1,1,.7))
        # sole and heel
        def sole(x,y,z,h0=-.396,h1=-.377): yy=(y+.034*bk)/(.112*bk); wd=(.056+.008*np.sin(-yy*1.9))*bk; e=(np.sqrt((x/wd)**2+(np.abs(yy)**2.6))-1)*.05; return np.maximum(e,np.maximum(z-h1,h0-z))
        F.op(sole,(-.08*bk,-.17*bk,-.40),(.08*bk,.10*bk,-.37),.002,'4a4038'); F.op(lambda x,y,z:np.maximum(-.42-z,z+.396),(-.12*bk,-.2*bk,-.42),(.12*bk,.12,-.396),.002,None,cut=True)
        bt=o.get('boottint'); T=L3(bt)*1.6 if bt else 1.
        def pb(P,C,N): z=P[:,2]; return C*T*(.72+.28*sm(z,-.37,-.22))[:,None]*(1-.18*blob(P,(0,-.13*bk,-.36),(.06,.03,.03)))[:,None]
        bm,Pn,C=F.mesh(2800,pb,1); z=Pn[:,2]; w1=sm(-z,.275,.345); put('skin_boot'+s,bm,C,'leather',{'shin.'+s:1-w1,'foot.'+s:w1},at=si); hips_=si; si.box((.020,.012,.022),(k*.066*bk,.004,-.272),'brass',bev=.004)
    return p

def sheet(p,a0,a1,z0,z1,rx,ry,m,col=None,flare=0,thick=.010,n=22,k=10,at=(0,0,0),wave=.006,cut=None,bul=0,**kw):
    """piece of cloth wrapped on an elliptic cylinder. angles in degrees, 270 = front"""
    def f(u,v): a=rad(a0+(a1-a0)*u); w=1+flare*v+wave*math.sin(9*a+3*v)*v*4; z=z0+(z1-z0)*v; return (rx*w*math.cos(a),ry*w*(1+bul*math.sin(pi*min(1,v*.85))**.8)*math.sin(a),z-(cut(u)*v if cut else 0))
    p.cloth(f,n,k,m,thick,at=at,col=col,uvscale=(.8,.5),**kw)
def outline(p,f,m,col,r=.0065,n=14,st=True):
    """piped hem plus a line of stitches just inside it, along the border of a cloth function"""
    B=[(i/n,0) for i in range(n+1)]+[(1,i/n) for i in range(1,n+1)]+[(1-i/n,1) for i in range(1,n+1)]+[(0,1-i/n) for i in range(1,n)]
    p.tube([f(*b) for b in B],r,m,6,2,closed=True,col=col,tint=.85)
def apron(p,sp,hips,g,m='leather',col=None,b=0,pockets=True,bib=True):
    def surf(a0,a1,z0,z1,rx,ry,fl,off=0,bul=0,cut=0):
        def f(u,v): a=rad(a0+(a1-a0)*u); w=1+fl*v+off; e=.012*fl/.16*math.sin(5*a+1.2)*v; return ((rx*w+e)*math.cos(a),(ry*w*(1+bul*math.sin(pi*min(1,v*.85))**.8)+e)*math.sin(a),z0+(z1-z0)*v-cut*(1-(2*u-1)**2)*v)
        return f
    if bib:
        f=surf(238,302,.345,-.045,.172*g+.02*b,.140*g+.075*b,0,bul=.04); f0=f; f=lambda u,v:f0(.5+(u-.5)*(.74+.26*min(1,v*1.6)),v); sp.cloth(f,18,14,m,.010,col=col,uvscale=(.5,.7),tint=.95); outline(sp,f,m,col)
        A=f(.04,.02);Bq=f(.96,.02)
        for s_,c in((-1,A),(1,Bq)): sp.tube([(c[0],c[1]-.004,c[2]-.02),(c[0]*1.05,c[1]*.80,c[2]+.055),(c[0]*.95,-.01,.415),(c[0]*.75,.075,.385),(-s_*.03,.128*g,.22),(-s_*.11*g,.112*g,.04)],.0125,m,8,5,flat=.4,col=col,tint=.8); sp.sphere(.0105,(c[0],c[1]-.012,c[2]-.022),'brass',12,squash=.6)
        sp.box((.075,.012,.062),(.028,f(.5,.42)[1]-.010,.205),m,(3,0,0),bev=.010,col=col,tint=.9); sp.box((.079,.016,.018),(.028,f(.5,.42)[1]-.012,.232),m,(3,0,0),bev=.006,col=col,tint=.72); [sp.cyl(.0055,.07,(.012+.014*i,f(.5,.42)[1]-.010,.250),('pine','steel','copper')[i],seg=8) for i in range(3)]
    ap=P('skin_apron',hips); f=surf(214,326,.082,-.215,.174*g+.03*b,.143*g+.05*b,.20,cut=.012); ap.cloth(f,30,14,m,.011,col=col,uvscale=(.9,.6),tint=.95); outline(ap,f,m,col,n=16)
    hips.push(scale=(1,.835+.1*b,1)); hips.ring(.180*g+.03*b,.155*g,.030,(0,0,.074),m,seg=40,bev=.008,col=col,tint=.72); hips.stack.pop()
    if pockets:
        for u,v,w in((.20,.42,.086),(.50,.40,.080),(.80,.42,.086)):
            c=np.array(f(u,v)); t=np.array(f(u+.02,v))-c; a=math.degrees(math.atan2(t[1],t[0])); ap.push(tuple(c),(6,0,a)); ap.box((w,.020,.088),(0,-.010,0),m,bev=.012,col=col,tint=.95); ap.box((w+.006,.027,.028),(0,-.011,.034),m,bev=.009,col=col,tint=.72); ap.sphere(.0075,(0,-.027,.030),'brass',10,squash=.6)
            if u!=.5: ap.cyl(.0065,.06,(-.018,-.008,.066),'pine',seg=8,rot=(0,8,0)); ap.box((.010,.007,.07),(.012,-.008,.070),'steel',(0,-10,0),bev=.002)
            ap.stack.pop()
    hang(ap)
def scarf(sp,col='dd8052'):
    F=Field((-.17,-.20,.18),(.17,.18,.52),.0036); rg=lambda rx,ry,z,t,n=24:[(rx*math.cos(a),ry*math.sin(a)+.004,z+t*math.sin(a+.5)) for a in np.linspace(0,2*pi,n)]
    F.chain(rg(.092,.092,.398,.012),.022,.008,col); F.chain(rg(.080,.078,.424,-.008),.019,.006,col); F.chain(rg(.104,.106,.376,.016),.016,.007,col)
    def drape(x,y,z):
        v=(.392-z)/.175; w=.100*(1-np.clip(v,0,1)**1.15)+.004; ys=-.126-.040*np.sin(pi*np.clip(v+.18,0,1)*.62)+x*x*2.2-.006*np.sin(x*70+v*5)*np.clip(v*2,0,1); return np.maximum(np.maximum((np.abs(x)-w)*.8,np.abs(y-ys)-.0085),np.maximum(z-.400,.392-.172-z))
    F.op(drape,(-.12,-.20,.21),(.12,-.05,.41),.010,col); F.ell((0,.096,.402),(.026,.022,.022),.006,col); [F.chain([(0,.10,.40),(x*.028,.128,.365),(x*.040,.140,.30)],[.012,.015,.010],.006,col,sq=(1,1.7,1),sub=3) for x in(-1,1)]
    F.warp(lambda x,y,z:-.0028*np.maximum(0,np.sin(np.arctan2(y,x)*11+z*90))**2)
    bm,Pn,C=F.mesh(3200,lambda P,C,N:C*(.80+.2*sm(P[:,2],.24,.42))[:,None],1); put('skin_scarf',bm,C,'linen',{'spine':1},at=sp)
def legw(Pn):
    """hips by default, but hanging cloth follows the thighs: mostly in front, a little behind"""
    x,y,z=Pn[:,0],Pn[:,1],Pn[:,2]; s=sm(-z,-.70,-.50)*(.12+.70*sm(-y,-.03,.06)); m=sm(x,-.05,.05); return {'hips':1-s,'thigh.L':s*m,'thigh.R':s*(1-m)}
def hang(part): part.skin=legw(np.array([tuple(part.world@v.co) for v in part.bm.verts],np.float32)); return part
def garment(p,col,open_=0.,hem=.62,flare=.30,top=True,m='linen',slit=.03,tris_=6500,gore=9,line=None,lift=.011,low=None):
    """waistcoat, jacket, long coat or skirt sculpted over the shirt. open_ = width of the front opening, hem = height above the floor"""
    g,b=CUR; q=lift+.010*b; F=Field((-.30*g-.10,-.34,hem-.03),(.30*g+.10,.32,1.27 if top else .88),.0052); ry=.76+.06*b
    zw=.815; W0=.150*g+.050*b+q
    if top:
        for z,rx,y in((.775,.150*g+.050*b,.0),(.86,.150*g+.062*b,-.012*b),(.95,.152*g+.046*b,-.014*b),(1.04,.160*g+.02*b,-.004),(1.11,.152*g,0)): F.ell((0,y,z),(rx+q,rx*ry*(1.0 if z<1.05 else .95)+q,.090),.05,col)
        if b: F.ell((0,-.055,.89),(.150*g+q,.135+q,.130),.05,col)
        F.ell((0,.004,1.160),(.106*g+q,.082+q,.056),.04,col); F.op(lambda x,y,z:np.sqrt((x/(.080+.55*np.clip(z-1.17,0,1)))**2+((y-.01)/.082)**2)*.08-.08+np.maximum(0,1.165+.0*x-z),(-.13,-.13,1.12),(.13,.14,1.28),.006,None,cut=True)
        F.op(lambda x,y,z:1.20-z,(-.3,-.3,1.19),(.3,.3,1.28),.006,None,cut=True)
    def sk(x,y,z):
        v=np.clip((zw-z)/.40,0,2); R=W0*(1+flare*v); u=np.arctan2(y,x); w=(.012+.02*flare)*v*np.sin(u*gore+1.7*np.sin(u*2))+.006*v*np.sin(u*gore*2.3+2); d=np.sqrt((x)**2+(y/(ry+.05*v))**2)-R-w; sh_=np.abs(d+.007)-.0070; body=np.where(z>.76,d,sh_); return np.maximum(np.maximum(body*.9,z-zw-.02),hem+.010*np.sin(u*gore)*np.clip(v,0,1)-z)
    if hem<.78: F.op(sk,(-.30*g-.09,-.33,hem-.02),(.30*g+.09,.31,.85),.012,col)
    else: F.op(lambda x,y,z:z-hem,(-.4,-.4,.6),(.4,.4,hem),.006,None,cut=True)
    if top: # neat front edge: an opening, or a closed overlap
        if open_: F.op(lambda x,y,z:np.maximum(np.abs(x)-open_*(.5+.5*sm(z,.95,1.17))*.5-(0 if hem>.78 else .35*slit*0),y+.01),(-open_,-.34,hem-.03),(open_,.0,1.27),.006,None,cut=True)
        else:
            F.op(lambda x,y,z:np.maximum(np.abs(x-.018)-.0022,y+.07),(-.03,-.34,zw-.02),(.05,-.05,1.27),.004,None,cut=True)
            if hem<.78: F.op(lambda x,y,z:np.maximum(np.maximum(np.abs(x-.018)-.004-slit*np.clip((zw-.03-z)/.35,0,1.4),y+.02),z-zw+.02),(-.12,-.34,hem-.03),(.14,.0,zw),.004,None,cut=True)
    F.warp(lambda x,y,z:-.0040*np.exp(-((z-.835)/.045)**2)*np.maximum(0,np.sin(np.arctan2(y,x)*12+z*40))**2-.0035*sm(z,1.02,1.12)*np.maximum(0,np.sin(np.abs(x)*58-z*46+y*18))**3)
    dk=line or None
    def pc(P,C,N):
        z=P[:,2]; C=C*(.80+.20*sm(z,hem,hem+.35))[:,None]; hemw=np.exp(-((z-hem-.018)/.006)**2); C=C*(1-.22*hemw)[:,None]
        if dk: C=mixc(C,dk,np.exp(-((z-hem-.034)/.0065)**2))
        return C
    bm,Pn,C=F.mesh(tris_,pc,2); w=legw(Pn); s=sm(Pn[:,2],.78,.86); w={k:v*(1-s) for k,v in w.items()}; w['spine']=s; put('skin_coat%d'%len(Part.all),bm,C,m,w)
def coat(p,g,col,trim='c9a24a',long=True,m='linen'):
    sp,h=p['spine'],p['hips']; garment(p,col,0,.24 if long else .565,.30 if long else .22,tris_=9000 if long else 7000)
    F=Field((-.15,-.17,.30),(.15,.16,.50),.0038) # turned-over collar
    def cl(x,y,z): u=np.arctan2(-y,x); fr=np.exp(-((u-pi/2)/.55)**2); t=np.clip((.452-z)/.075,0,1); r=.074+.034*t; d=np.abs(np.sqrt(x**2+((y-.006)/.94)**2)-r)-.0075; return np.maximum(np.maximum(d,z-.456),.395-.034*fr-z)*.9
    F.op(cl,(-.14,-.15,.34),(.14,.14,.47),.004,col); F.op(lambda x,y,z:np.maximum(np.abs(x-.010)-.006-.30*np.clip(z-.385,0,1),y+.03),(-.05,-.16,.34),(.07,-.02,.47),.004,None,cut=True)
    bm,Pn,C=F.mesh(2600,lambda P,C,N:C*.92,1); put('skin_collar',bm,C,m,{'spine':1},at=sp)
    h.push(scale=(1,.835,1)); h.ring(.186*g,.15*g,.042,(0,0,.075),'leather',seg=40,bev=.008); h.stack.pop(); h.box((.056,.016,.052),(.018,-.158*g,.075),'brass',bev=.010); h.box((.034,.020,.030),(.018,-.159*g,.075),'leather',bev=.006)
    for i in range(3): [sp.sphere(.0115,(.018+x*.042,-.146*g+.010*i,.115+.085*i),'brass',12,squash=1) for x in(-1,1)]
    return sp,h

def kerchief(hd,col,lo=14):
    F=Field((-.23,-.21,.10),(.23,.25,.45),.0042); F.ell((0,.030,.236),(.196,.200,.198),.01,col); F.ell((0,.150,.300),(.088,.085,.080),.03,col)
    F.op(lambda x,y,z:.86*(z-.232+.02)+.50*(y-.03)*-1+.0,(-.23,-.21,.10),(.23,.25,.45),.006,None,cut=True) if False else F.op(lambda x,y,z:(z-(.205-.42*(y-.03)))*.9,(-.23,-.21,.10),(.23,.25,.45),.008,None,cut=True)
    F.warp(lambda x,y,z:-.0042*np.maximum(0,np.sin(np.arctan2(x,.16-y)*9+z*30))**2)
    ring=[]
    for a in np.linspace(0,2*pi,33): y=.03+.194*math.sin(a); ring.append((.192*math.cos(a)*.985,y*.985,.207-.42*(y-.03)))
    F.chain(ring,.0095,.005,col); bm,Pn,C=F.mesh(3000,lambda P,C,N:C*.95,1); put('skin_kerchief',bm,C,'linen',{'head':1},at=hd)

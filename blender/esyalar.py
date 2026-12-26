from kutuphane import *
from koltuk import koltuk
CEV=lambda r=(0,0,0):ahsap('ceviz'+str(r[0])+str(r[1])+str(r[2]),'#3a1c0e','#8a4e29',r); PIR=lambda:malzeme('pirinc','#c9973f',.28,1)
BOY=(0,90,0); 
def bacak(h,r=.034): return puruzsuz([(r*.55,0),(r*.75,h*.04),(r*.60,h*.10),(r*.72,h*.18),(r*1.0,h*.55),(r*.62,h*.70),(r*1.05,h*.76),(r*.7,h*.80),(r*1.15,h*.84),(r*1.15,h)],5)
def kitap(P,x,y,z,en,boy,kal,renk,don_=0,dik=False):
    k=malzeme('kitap'+renk,renk,.6); s=malzeme('sayfa','#efe4cb',.8); a=(0,0,don_)
    P+= [kutu_ag('kp',(x,y,z+kal/2),(en/2,boy/2,kal/2),k,.004,2,a),kutu_ag('sf',(x,y,z+kal/2),(en/2+.0006,boy/2-.008,kal/2-.005),s,0,1,a)]
def sehpa():
    P=[]; c=CEV(BOY); cx=CEV(); W,D,H=1.18,.68,.43
    P.append(kutu_ag('ust',(0,0,H-.022),(W/2,D/2,.022),c,.014,4)); P.append(kutu_ag('kusak',(0,0,H-.085),(W/2-.06,D/2-.055,.042),c,.006))
    for s in(-1,1):
        P.append(kutu_ag('cek',(s*.24,-D/2+.052,H-.085),(.205,.007,.030),c,.005)); P.append(torna('t',[(0,.02),(.009,.018),(.011,.012),(.005,.006),(.006,0)],PIR(),(s*.24,-D/2+.046,H-.085),12,(0,-1,0)))
        for t in(-1,1): P.append(torna('b',bacak(H-.05,.040),cx,(s*(W/2-.075),t*(D/2-.07),0),20))
    P.append(kutu_ag('raf',(0,0,.115),(W/2-.075,D/2-.07,.012),c,.006))
    kitap(P,-.22,0,.127,.30,.22,.04,'#7b2f2a',8); kitap(P,-.21,.0,.167,.27,.20,.03,'#2d5d63',-4); kitap(P,.36,.05,H,.25,.18,.035,'#30564c',14); kitap(P,.355,.052,H+.035,.23,.165,.028,'#a43c2c',3)
    t=CEV(BOY); tx,ty,z=-.20,-.04,H
    P.append(kutu_ag('tepsi',(tx,ty,z+.010),(.225,.150,.008),t,.005))
    for a,b,e,f in((tx,ty-.150,.225,.008),(tx,ty+.150,.225,.008),(tx-.225,ty,.008,.150),(tx+.225,ty,.008,.150)): P.append(kutu_ag('kenar',(a,b,z+.026),(e,f,.020),t,.005))
    po=malzeme('porselen','#f0ead9',.18); mv=malzeme('cini','#2f8f96',.2)
    dem=puruzsuz([(.0,0),(.045,.0),(.050,.012),(.078,.050),(.082,.080),(.060,.118),(.040,.126),(.045,.132)],6); P.append(torna('demlik',dem,po,(tx-.08,ty+.02,z+.018),28)); P.append(torna('kapak',puruzsuz([(.045,0),(.035,.016),(.010,.026),(.008,.032),(.014,.042),(.0,.052)],5),mv,(tx-.08,ty+.02,z+.150),24))
    P.append(torna('serit',[(.0822,.0),(.0832,.004),(.0832,.012),(.0822,.016)],mv,(tx-.08,ty+.02,z+.088),28))
    P.append(boru('emzik',puruzsuz([(tx-.15,ty+.02,z+.075),(tx-.185,ty+.02,z+.095),(tx-.200,ty+.02,z+.130),(tx-.225,ty+.02,z+.152)],5),.012,po,12,r_fn=lambda t:1.35-.65*t)); P.append(boru('kulp',puruzsuz([(tx-.01,ty+.02,z+.12),(tx+.035,ty+.02,z+.125),(tx+.040,ty+.02,z+.085),(tx-.002,ty+.02,z+.065)],6),.0075,po,10))
    for a,b in((.085,-.06),(.14,.06),(.02,-.095)):
        P.append(torna('tabak',[(0,0),(.03,0),(.052,.008),(.053,.011),(.03,.005),(0,.005)],po,(tx+a,ty+b,z+.018),24)); P.append(torna('fincan',puruzsuz([(0,0),(.018,.0),(.020,.006),(.034,.030),(.037,.048),(.034,.047),(.030,.026),(0,.024)],4),po,(tx+a,ty+b,z+.024),22)); P.append(torna('cay',[(0,.001),(.0325,0)],malzeme('cay','#8a3208',.1),(tx+a,ty+b,z+.062),18))
    return tekle('sehpa',P)
def saat():
    P=[]; c=CEV(); y=CEV(BOY); W=.50; ca=malzeme('koyu-cam','#1c1410',.08)
    P.append(kutu_ag('taban',(0,0,.05),(W/2+.02,.165,.05),y,.014)); P.append(kutu_ag('alt',(0,0,.28),(W/2-.005,.145,.19),c,.010)); P.append(kutu_ag('altp',(0,-.146,.28),(W/2-.065,.010,.135),c,.009)); P.append(kutu_ag('altk',(0,0,.485),(W/2+.018,.163,.022),y,.012))
    P.append(kutu_ag('govde',(0,.005,.93),(.185,.125,.43),c,.010)); P.append(kutu_ag('camc',(0,-.121,.93),(.145,.012,.385),c,.007)); P.append(kutu_ag('cam',(0,-.1285,.93),(.112,.008,.350),ca,.004))
    P.append(kutu_ag('ustk',(0,0,1.375),(W/2+.02,.163,.024),y,.013)); P.append(kutu_ag('bas',(0,0,1.60),(W/2-.012,.145,.21),c,.010)); P.append(kutu_ag('ustk2',(0,0,1.825),(W/2+.022,.168,.020),y,.012))
    for s in(-1,1):
        P.append(torna('sut',puruzsuz([(.020,0),(.020,.02),(.013,.035),(.017,.20),(.013,.36),(.020,.38),(.020,.40)],5),c,(s*(W/2-.022),-.150,1.400),16)); P.append(torna('sut2',puruzsuz([(.018,0),(.018,.02),(.011,.035),(.015,.40),(.011,.78),(.018,.80),(.018,.83)],5),c,(s*.180,-.118,.515),14))
        P.append(boru('kugu',puruzsuz([(s*.245,-.10,1.855),(s*.20,-.10,1.90),(s*.13,-.10,1.955),(s*.075,-.10,2.005),(s*.050,-.10,1.995),(s*.055,-.10,1.965)],7),.021,y,12,r_fn=lambda t:1.1-.45*t))
    al=yont('alinlik',lambda p:yk(kutu(p,(0,-.06,1.90),(.215,.030,.10),.01),np.minimum(p[2]-f32(1.99)+f32(.52)*np.abs(p[0])+f32(0),f32(9)),.01),(-.24,-.12,1.82),(.24,0,2.02),.006,c); P.append(al)
    P.append(torna('topuz',puruzsuz([(.022,0),(.026,.02),(.012,.035),(.030,.07),(.024,.10),(.006,.13),(.0,.155)],5),PIR(),(0,-.07,1.955),18))
    k=malzeme('kadran','#f3e6c4',.45); si=malzeme('siyah','#1a1410',.5); on=-.1455
    P.append(torna('cember',puruzsuz([(.176,0),(.184,.010),(.176,.020),(.160,.014)],5),PIR(),(0,on+.004,1.60),40,(0,-1,0))); P.append(torna('kadran',[(0,.008),(.165,.008),(.170,0)],k,(0,on,1.60),40,(0,-1,0)))
    P.append(torna('ic',[(.095,.0095),(.099,.0105),(.103,.0095)],PIR(),(0,on,1.60),36,(0,-1,0)))
    for i in range(12):
        a=math.radians(90-30*i); uz=.022 if i%3 else .032; P.append(kutu_ag('rk',(math.cos(a)*.134,on-.0098,1.60+math.sin(a)*.134),(uz/2,.0018,.0048 if i%3 else .0068),si,.001,1,(0,-math.degrees(a),0)))
    for a,u,g in((125,.080,.0062),(20,.122,.0045)):
        r=math.radians(a); P.append(kutu_ag('ib',(math.cos(r)*u*.45,on-.013,1.60+math.sin(r)*u*.45),(u*.55,.0016,g),si,.0015,1,(0,-a,0)))
    P.append(torna('mil',[(0,.012),(.008,.010),(.010,0)],PIR(),(0,on-.010,1.60),14,(0,-1,0)))
    P.append(kutu_ag('sarkac',(0,-.139,.96),(.0045,.002,.21),PIR(),.0015,1)); P.append(torna('disk',puruzsuz([(0,.013),(.03,.011),(.05,.006),(.056,0)],4),PIR(),(0,-.137,.735),32,(0,-1,0)))
    for s in(-1,1): P.append(torna('agirlik',puruzsuz([(0,0),(.018,.002),(.020,.02),(.020,.15),(.015,.165),(0,.168)],4),PIR(),(s*.066,-.137,.93),16)); P.append(kutu_ag('zincir',(s*.066,-.137,1.18),(.0018,.0018,.085),PIR(),0))
    P.append(torna('tutma',[(0,.018),(.008,.016),(.010,.010),(.005,.004),(.006,0)],PIR(),(.128,-.132,.93),12,(0,-1,0)))
    for sx in(-1,1):
        for sy in(-1,1): P.append(torna('ayak',puruzsuz([(.022,0),(.034,.02),(.030,.035),(.020,.04)],4),c,(sx*(W/2-.02),sy*.13,-.035),16))
    o=tekle('saat',P); o.data.transform(Matrix.Translation((0,0,.035))); return o
def lambader():
    P=[]; b=PIR(); P.append(torna('taban',puruzsuz([(0,0),(.150,.0),(.155,.012),(.145,.024),(.075,.036),(.035,.055),(.022,.085),(.016,.12)],6),b,seg=36)); P.append(torna('direk',puruzsuz([(.013,.11),(.013,.45),(.024,.47),(.028,.49),(.016,.515),(.012,.55),(.012,1.18),(.020,1.20),(.024,1.22),(.012,1.25),(.012,1.36)],5),b,seg=18))
    ku=malzeme('abajur','#ffdfa0',.8,isik=1.6); P.append(torna('abajur',puruzsuz([(.245,1.27),(.215,1.36),(.175,1.46),(.135,1.565)],8)+[(.131,1.563)]+puruzsuz([(.171,1.46),(.211,1.36),(.241,1.27)],8)+[(.245,1.27)],ku,seg=40))
    kr=malzeme('biye','#c89a4a',.7); P.append(torna('b1',[(.244,1.262),(.250,1.268),(.249,1.282),(.242,1.284)],kr,seg=40)); P.append(torna('b2',[(.133,1.558),(.139,1.562),(.138,1.572),(.130,1.574)],kr,seg=36)); P.append(torna('tp',puruzsuz([(.008,1.55),(.006,1.58),(.016,1.60),(.008,1.62),(0,1.635)],4),b,seg=14))
    return tekle('lambader',P)
def bitki():
    rng=np.random.default_rng(4); P=[]; ks=malzeme('saksi','#d98f63',.65); kk=malzeme('saksi2','#2f8f96',.35); tp=malzeme('toprak','#3a2417',.95); go=malzeme('govde','#6f5138',.85)
    P.append(torna('saksi',puruzsuz([(0,0),(.130,0),(.140,.02),(.190,.20),(.205,.33)],7)+[(.222,.335),(.226,.352),(.222,.385),(.205,.388),(.198,.36),(0,.35)],kk,seg=36)); P.append(torna('toprak',[(0,.375),(.10,.372),(.202,.358)],tp,seg=24)); P.append(torna('tabak',[(0,-.0),(.175,0),(.195,.028),(.187,.028),(.17,.010),(0,.01)],ks,seg=32))
    dal=[]; ust=[]
    for (a,e,h) in((0,.03,1.60),(2.2,.20,1.28),(4.3,.18,1.42)):
        p=puruzsuz([(0,0,.35),(.02*math.cos(a),.02*math.sin(a),.62),(e*.55*math.cos(a),e*.55*math.sin(a),.62+(h-.62)*.5),(e*math.cos(a),e*math.sin(a),h)],8); P.append(boru('dal',p,.015,go,10,r_fn=lambda t:1.35-.8*t)); dal.append(p)
    yes=[malzeme('yaprak'+str(i),c,.38) for i,c in enumerate(('#2f6b34','#3d7f3a','#4f9444'))]; dam=malzeme('damar','#8fbf6a',.5)
    def yaprak(k,uc,yon,boy,eg):
        nu,nv=9,7; v=[]; q=[]; z=Vector((0,0,1)); f=Vector(yon).normalized(); s=f.cross(z).normalized(); u=s.cross(f)
        for i in range(nu+1):
            t=i/nu; g=boy*.37*math.sin(math.pi*min(1,t**.80))**.75*(.74+.5*t) if 0<t<1 else .001; l=boy*t; dus=-eg*boy*t*t
            for j in range(-nv//2+1,nv//2+1):
                w=j/(nv//2); v.append(tuple(Vector(uc)+f*l+s*(w*g)+u*(dus+.24*g*abs(w)**1.4+.011*math.sin(t*19+abs(w)*2)*abs(w)*(boy/.25))))
        m=len(v)//(nu+1); q=[(i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j) for i in range(nu) for j in range(m-1)]; o=ag('yp',v,q,yes[k%3]); so=o.modifiers.new('k','SOLIDIFY'); so.thickness=.0035; P.append(o)
        P.append(boru('dm',[tuple(Vector(uc)+f*(boy*t)+u*(-eg*boy*t*t+.0030)) for t in np.linspace(-.12,.93,8)],.0032,dam,6,r_fn=lambda t:1.3-t))
    k=0
    for p in dal:
        n=11
        for i in range(n):
            t=.42+.58*i/(n-1); c=p[min(len(p)-1,int(t*(len(p)-1)))]; a=k*2.399+rng.uniform(-.25,.25); yuk=.15+1.0*max(0,(t-.62)/.38)**1.5; yaprak(k,(c[0]+.02*math.cos(a),c[1]+.02*math.sin(a),c[2]),(math.cos(a),math.sin(a),yuk+rng.uniform(-.1,.12)),rng.uniform(.23,.31)*(1-.16*(t>.93)),rng.uniform(.22,.5)); k+=1
    return tekle('bitki',P)
def sifonyer():
    P=[]; b=malzeme('turkuaz','#2fa39b',.42); b2=malzeme('turkuaz2','#3fb5ab',.42); c=CEV(BOY); W,D,H=1.02,.46,.84
    P.append(kutu_ag('g',(0,0,.46),(W/2-.02,D/2-.015,.33),b,.016,4)); P.append(kutu_ag('ust',(0,0,H-.02),(W/2+.02,D/2+.02,.022),c,.014,4)); P.append(kutu_ag('alt',(0,0,.13),(W/2,D/2,.030),b,.014,4))
    for i,(z,h) in enumerate(((.265,.090),(.470,.090),(.675,.080))):
        for s in((0,) if i<2 else (-1,1)):
            w=(W/2-.07) if i<2 else (W/4-.045); x=s*(W/4-.012); P.append(kutu_ag('c',(x,-D/2+.012,z),(w,.014,h),b2,.010,4))
            for t in((-.24,.24) if i<2 else (0,)): P.append(torna('kulp',puruzsuz([(.017,0),(.018,.003),(.008,.008),(.008,.016),(.019,.024),(.018,.032),(0,.036)],4),PIR(),(x+t,-D/2-.002,z),16,(0,-1,0)))
    for sx in(-1,1):
        for sy in(-1,1): P.append(torna('ayak',puruzsuz([(.018,0),(.026,.02),(.022,.05),(.034,.085),(.034,.11)],4),c,(sx*(W/2-.07),sy*(D/2-.07),0),16))
    cam=malzeme('vazo','#f0ead9',.2); cn=malzeme('cini','#2f8f96',.2)
    P.append(torna('vazo',puruzsuz([(0,0),(.05,0),(.055,.01),(.095,.10),(.090,.16),(.045,.225),(.040,.25),(.058,.275),(.052,.275),(.035,.25)],6),malzeme('vazo2','#e8b23a',.3),(-.32,0,H),28))
    kitap(P,.20,.0,H,.24,.17,.035,'#7b2f2a',10); kitap(P,.21,.0,H+.035,.22,.16,.030,'#e0d2ae',-6)
    P.append(kutu_ag('cer',(.02,.08,H+.115),(.085,.010,.110),PIR(),.006,3,(-10,0,8))); P.append(kutu_ag('res',(.0215,.0695,H+.115),(.066,.004,.090),malzeme('foto','#cdb894',.5),.001,1,(-10,0,8)))
    return tekle('sifonyer',P)
def koli(ad='koli',w=.46,d=.36,h=.32,acik=False,yazi=True):
    P=[]; k=malzeme('karton','#c08f57',.85); k2=malzeme('karton2','#a97a46',.9); ba=malzeme('bant','#e2c48e',.35); si=malzeme('kalemk','#3a2a20',.8)
    P.append(kutu_ag('g',(0,0,h/2),(w/2,d/2,h/2),k,.007,2)); P.append(kutu_ag('ek',(0,0,h+.0008),(w/2-.004,.0012,.0012),k2,0)); P.append(kutu_ag('b1',(0,0,h+.0015),(w/2+.0012,.026,.0014),ba,0))
    for s in(-1,1): P.append(kutu_ag('b2',(s*(w/2+.0008),0,h-.045),(.0010,.026,.047),ba,0))
    for s in(-1,1): P.append(kutu_ag('ok',(-w*.28+s*.022,-d/2-.0008,h*.36),(.0045,.0008,.045),si,0))
    for s in(-1,1):
        for t in(-1,1): P.append(kutu_ag('oku',(-w*.28+s*.022+t*.008,-d/2-.0008,h*.36+.038),(.0040,.0008,.015),si,0,1,(0,t*-42,0)))
    P.append(kutu_ag('cz',(-w*.28,-d/2-.0008,h*.36-.055),(.040,.0008,.0040),si,0)); P.append(kutu_ag('et',(w*.20,-d/2-.0010,h*.58),(.075,.0009,.048),malzeme('etiket','#f4efe2',.6),.0004,1))
    for i in range(3): P.append(kutu_ag('ya',(w*.20-.012*(i==2),-d/2-.0022,h*.58+.022-.021*i),(.055-.012*(i==2),.0006,.0040),si,0))
    return tekle(ad,P)
def hali_desen(yol,W=1536,H=1024):
    """Bizim desen: madalyon, köşebent, çiçekli bordür. Dört yöne aynalı."""
    X,Y=np.meshgrid((np.arange(W)+.5)/W*3-1.5,(np.arange(H)+.5)/H*2-1); x,y=np.abs(X),np.abs(Y); c=lambda h:np.array(srgb(h)[:3]); R=np.zeros((H,W,3)); K,KK,L,A,T,G=[c(h) for h in('#8c2f2c','#6d2224','#2b3148','#cdb68c','#4a7674','#b5833f')]
    def boya(m,r):
        m=np.clip(m,0,1)[...,None]; R[:]=R*(1-m)+r*m
    yu=lambda d,s=.006:np.clip(.5-d/s,0,1)
    boya(np.ones((H,W)),K)
    def cicek(cx,cy,r,n=8,r1=A,r2=K,r3=G):
        dx,dy=x-cx,y-cy; a=np.arctan2(dy,dx); q=np.hypot(dx,dy); boya(yu(q-r*(.80+.20*np.cos(n*a))),r1); boya(yu(q-r*.62*(.78+.22*np.cos(n*a+math.pi))),r2); boya(yu(q-r*.26),r3)
    for i in range(7):                                                          # zemin serpme dallar
        for j in range(6):
            cx,cy=.10+i*.19+(j%2)*.095,.06+j*.145
            if cx<1.16 and cy<.70: a=np.arctan2(y-cy,x-cx); q=np.hypot(x-cx,y-cy); boya(yu(np.abs(q-.050-.012*np.cos(3*a+i+j))-.0045)*.85,G if (i+j)%2 else T); cicek(cx,cy,.026,6,A,KK)
    ko=np.hypot((x-1.24),(y-.74)*1.0); a=np.arctan2(.74-y,1.24-x); kr=.50+.035*np.cos(12*a); boya(yu(ko-kr),L); boya(yu(np.abs(ko-kr)-.010),A); boya(yu(np.abs(ko-kr*.80)-.005),G)
    for t in(.28,.79,1.30): cicek(1.24-.27*math.cos(t),.74-.27*math.sin(t),.060,8,A,K,G)
    q=np.hypot(x/1.32,y); a=np.arctan2(y,x/1.32); m=.52+.045*np.cos(16*a); boya(yu(q-m),L); boya(yu(np.abs(q-m)-.011),A); m2=.40+.03*np.cos(16*a+math.pi); boya(yu(q-m2),K); boya(yu(np.abs(q-m2)-.007),G)
    for i in range(16):
        b=2*math.pi*(i+.5)/16; u=np.hypot(X-1.32*.455*math.cos(b),Y-.455*math.sin(b)); boya(yu(u-.022),A); boya(yu(u-.010),K)
    m3=.235+.03*np.cos(8*a); boya(yu(q-m3),A); boya(yu(q-m3+.022),T); boya(yu(q-.13*(.8+.2*np.cos(8*a))),A); boya(yu(q-.08*(.8+.2*np.cos(8*a+math.pi))),K); boya(yu(q-.032),G)
    e=np.minimum(1.5-x,1-y); 
    for d0,d1,r in((0,.235,L),(.235,.250,A),(0,.030,KK),(.030,.042,G),(.195,.207,G)): boya(yu(-(e-d0))*yu(e-d1),r)
    for i in range(12):
        if i*.228<1.42: cicek(i*.228+.0,.882,.058,8,A,K,G); u=np.hypot(x-i*.228-.114,y-.882); boya(yu(u-.026),T); boya(yu(u-.012),A)
    for i in range(5):
        if .0+i*.228<.80: cicek(1.382,i*.228,.058,8,A,K,G); u=np.hypot(x-1.382,y-i*.228-.114); boya(yu(u-.026),T); boya(yu(u-.012),A)
    r=np.random.default_rng(1); s=(1+.10*np.sin(np.arange(H)*math.pi/1.5))[:,None]*(1+.05*np.sin(np.arange(W)*math.pi/1.5))[None]; R=np.clip(R*s[...,None]*(1+.10*(r.random((H,W,1))-.5)),0,1)
    kucuk=r.random((9,13)); yy=np.linspace(0,8,H); xx=np.linspace(0,12,W); i0=np.minimum(yy.astype(int),7); j0=np.minimum(xx.astype(int),11); fy=(yy-i0)[:,None]; fx=(xx-j0)[None]; fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx)
    B=kucuk[i0][:,j0]*(1-fy)*(1-fx)+kucuk[i0+1][:,j0]*fy*(1-fx)+kucuk[i0][:,j0+1]*(1-fy)*fx+kucuk[i0+1][:,j0+1]*fy*fx; R*=(.80+.26*B)[...,None]; gr=R.mean(-1,keepdims=True); es=np.clip((B[...,None]-.35)*.9,0,.42); R=R*(1-es)+es*(gr*.55+R*.25+c('#8f7358')*.28)
    im=bpy.data.images.new('hali',W,H); S=np.where(R>.0031308,1.055*np.maximum(R,1e-9)**(1/2.4)-.055,12.92*R); P=np.ones((H,W,4),f32); P[...,:3]=np.clip(S,0,1); im.pixels.foreach_set(P.ravel()); im.filepath_raw=yol; im.file_format='PNG'; im.save(); return im
def hali(w=3.3,d=2.2):
    yol=os.path.join(DOKU,'hali.png'); hali_desen(yol); m=malzeme('hali','#ffffff',.95); nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(yol,check_existing=True); nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    z=.014; o=ag('hali',[(-w/2,-d/2,z),(w/2,-d/2,z),(w/2,d/2,z),(-w/2,d/2,z),(-w/2,-d/2,0),(w/2,-d/2,0),(w/2,d/2,0),(-w/2,d/2,0)],[(0,1,2,3),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],m,True); u=o.data.uv_layers.new(name='uv'); kose=[(0,0),(1,0),(1,1),(0,1)]*2
    for l in o.data.loops: u.data[l.index].uv=kose[l.vertex_index]
    r=np.random.default_rng(2); v=[]; q=[]; n=int(d/.022)
    for s in(-1,1):
        for i in range(n):
            y=-d/2+(i+.5)*d/n; e=r.uniform(-.010,.010); b=len(v); x0=s*w/2; x1=x0+s*r.uniform(.055,.072); v+=[(x0,y-.007,.010),(x0,y+.007,.010),(x1,y+e+.004,.003),(x1,y+e-.004,.003)]; q.append((b,b+1,b+2,b+3) if s<0 else (b,b+3,b+2,b+1))
    sa=ag('sacak',v,q,malzeme('sacak','#e8d9b6',.95),True); us=sa.data.uv_layers.new(name='uv'); return tekle('hali',[o,sa])
HEPSI={'berjer':lambda:koltuk('berjer',.92,kadife('sari','#dc9c12','#f3b822')),'berjer2':lambda:koltuk('berjer2',.92,kadife('mavi','#17479c','#2360c4')),'kanepe':lambda:koltuk('kanepe',2.05,kadife('kirmizi','#940f20','#b51a2c'),2,False,.34,.13),
 'sehpa':sehpa,'saat':saat,'lambader':lambader,'bitki':bitki,'sifonyer':sifonyer,'koli':koli,'hali':hali}
if __name__=='__main__':
    import time; t=time.time(); temizle(); C='/private/tmp/claude-501/s/200870768992/scratchpad/'
    x={'hali':(0,-1.6,0),'sehpa':(0,-1.3,.015),'saat':(-2.7,.6,0),'lambader':(-1.9,.5,0),'bitki':(2.75,.5,0),'sifonyer':(-.75,.7,0),'berjer':(.75,.4,0),'berjer2':(1.8,.4,0),'koli':(2.35,-1.2,0)}
    for k,l in x.items(): o=HEPSI[k](); o.location=l; print(k,len(o.data.polygons),round(time.time()-t,1))
    kare(C+'esya1.jpg',(0,-6.6,2.7),(0,-.1,.66),46,(1500,820),40); print('SURE',time.time()-t)

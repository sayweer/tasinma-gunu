"""Salon: x[-4.2,4.2] y[-3.2,3.4] z[0,3.3]. Pencereler solda (güneş), arkada kitaplık, şömine, kemerli geçit. Ön duvar ve tavan içe bakan tek yüz."""
from kutuphane import *
from esyalar import CEV,PIR,BOY,bacak
from disari import KAP,lambri,kapi,askilik,kamyon,dis_zemin,cephe
X0,X1,Y0,Y1,H=-4.2,4.2,-3.2,3.4,3.3
PEN=[(.55,1.85),(-1.75,-.45)]; PZ=(.42,2.72)                                     # pencerelerin y aralığı ve yüksekliği
KEM=(2.35,3.65,2.45)                                                             # kemerli geçit x aralığı ve tepe
GUNES=Vector((math.cos(math.radians(36))*math.cos(math.radians(-16)),math.cos(math.radians(36))*math.sin(math.radians(-16)),-math.sin(math.radians(36))))
BEY=lambda:malzeme('dograma','#efe8da',.45)
def doku_mal(ad,dosya,olcek,nor=None):
    """UV'si dünyadan gelen döşeme dokusu (üç boyutlu sahnede aynısı kullanılacak)."""
    m=bpy.data.materials.get(ad)
    if m: return m
    m=malzeme(ad,'#ffffff',.5); nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.join(DOKU,dosya),check_existing=True); u=nt.nodes.new('ShaderNodeUVMap'); u.uv_map='uv0'; nt.links.new(u.outputs[0],t.inputs[0]); nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); m['olcek']=olcek; return m
ZEM=lambda:doku_mal('zemin-ahsap','zemin.png',2.6); DUV=lambda:doku_mal('duvar','duvar.png',2.4); MOB=lambda:doku_mal('ev-ahsap','ev-ahsap.png',1.3)
def doku_hazirla():
    """Poly Haven (CC0) dokularını kendi paletimize çeker."""
    def isle(kay,hedef,fn):
        im=bpy.data.images.load(os.path.join(DOKU,kay)); w,h=im.size; p=np.empty(w*h*4,f32); im.pixels.foreach_get(p); p=p.reshape(h,w,4); p[...,:3]=np.clip(fn(p[...,:3]),0,1); o=bpy.data.images.new(hedef,w,h); o.pixels.foreach_set(p.ravel()); o.filepath_raw=os.path.join(DOKU,hedef); o.file_format='PNG'; o.save()
    def boya(koyu,acik,guc=1.):
        a,b=[np.array([int(c[i:i+2],16)/255 for i in(1,3,5)]) for c in(koyu,acik)]
        def f(x):
            g=x.mean(-1); lo,hi=np.percentile(g,2),np.percentile(g,98); t=np.clip((g-lo)/(hi-lo),0,1)[...,None]**guc; return a+(b-a)*t
        return f
    isle('laminate_floor_02_diffuse.jpg','zemin.png',boya('#4d2917','#a56a3f',.9)); isle('beige_wall_001_diffuse.jpg','duvar.png',boya('#dccbab','#ece0c6')); isle('walnut_veneer_02_diffuse.jpg','ev-ahsap.png',boya('#4a2512','#94582f',.9))
def izgara_duvar(ad,eks,sabit,a0,a1,z0,z1,delik,mat,ic):
    """Dikdörtgen delikli duvar; ic=+1/-1 yüzün baktığı yön."""
    A=sorted({a0,a1,*[d[0] for d in delik],*[d[1] for d in delik]}); Z=sorted({z0,z1,*[d[2] for d in delik],*[d[3] for d in delik]}); v=[]; q=[]
    for z in Z:
        for a in A: v.append((sabit,a,z) if eks=='x' else (a,sabit,z))
    n=len(A)
    for j in range(len(Z)-1):
        for i in range(n-1):
            c=((A[i]+A[i+1])/2,(Z[j]+Z[j+1])/2)
            if any(d[0]<c[0]<d[1] and d[2]<c[1]<d[3] for d in delik): continue
            f=(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i); q.append(f if (eks=='x')==(ic>0) else f[::-1])
    return ag(ad,v,q,mat,True)
def duz(ad,pts,mat): return ag(ad,pts,[tuple(range(4))],mat,True)
def profil(P,a,b,ic,kesit,mat):
    """a->b boyunca kornis/süpürgelik; kesit [(içeri,z)]."""
    a,b=Vector(a),Vector(b); n=Vector(ic); v=[]; 
    for p in(a,b): v+=[tuple(p+n*k+Vector((0,0,z))) for k,z in kesit]
    m=len(kesit); q=[(i,i+1,m+i+1,m+i) for i in range(m-1)]; t=(b-a).normalized()
    if t.cross(Vector((0,0,1))).dot(n)>0: q=[f[::-1] for f in q]
    P.append(ag('profil',v,q,mat,True))
SUP=[(.030,0),(.030,.13),(.022,.15),(.012,.165),(0,.17)]
KOR=[(0,-.20),(.018,-.195),(.022,-.165),(.05,-.12),(.085,-.085),(.115,-.045),(.122,-.02),(.14,-.015),(.14,0)]
RAY=[(0,-.028),(.022,-.020),(.028,0),(.018,.018),(0,.022)]
def pencere(P,y0,y1):
    w=BEY(); z0,z1=PZ; x=X0; d=.20; c=(y0+y1)/2; g=y1-y0
    for a,b,h in(((x-d/2,y0+.02,(z0+z1)/2),(d/2,.022,(z1-z0)/2),0),((x-d/2,y1-.02,(z0+z1)/2),(d/2,.022,(z1-z0)/2),0),((x-d/2,c,z1-.02),(d/2,g/2,.022),0),((x-d/2,c,z0+.02),(d/2,g/2,.022),0)): P.append(kutu_ag('ic',a,b,w,.004,1))
    for s in(-1,1): P.append(kutu_ag('perv',(x+.014,c+s*(g/2+.055),(z0+z1)/2),(.018,.062,(z1-z0)/2+.03),w,.008,2))
    P.append(kutu_ag('ustp',(x+.018,c,z1+.075),(.024,g/2+.135,.055),w,.010,2)); P.append(kutu_ag('ustk',(x+.035,c,z1+.142),(.045,g/2+.165,.016),w,.010,2)); P.append(kutu_ag('denizlik',(x+.055,c,z0-.018),(.085,g/2+.15,.022),w,.012,3)); P.append(kutu_ag('alt',(x+.016,c,z0-.085),(.018,g/2+.11,.045),w,.008,2))
    X=x-.13; orta=z0+(z1-z0)*.52
    P.append(kutu_ag('kayit',(X,c,orta),(.028,g/2-.03,.030),w,.006,1)); P.append(kutu_ag('dik',(X,c,(z0+z1)/2),(.028,.030,(z1-z0)/2-.03),w,.006,1))
    for s in(-1,1):
        for k,(a,b) in enumerate(((z0+.04,orta-.03),(orta+.03,z1-.04))):
            yy=c+s*g/4; P.append(kutu_ag('cd',(X,yy,(a+b)/2),(.012,.010,(b-a)/2),w,.003,1))
            for t in(1/3,2/3) if k else (.5,): P.append(kutu_ag('cy',(X,yy,a+(b-a)*t),(.012,g/4-.02,.010),w,.003,1))
def perde(P,yc_,gen,tut):
    """Kıvrımlı keten perde; beli bağlı."""
    m=malzeme('perde','#e6d7b8',.9); n,k=46,17; v=[]; zt,zb=PZ[1]+.16,.03
    for j in range(k+1):
        t=j/k; z=zt+(zb-zt)*t; bel=math.exp(-((z-1.12)/.36)**2); g=gen*(1-.52*bel); kay=tut*gen*.24*bel
        for i in range(n+1):
            u=i/n; f=math.sin(u*math.pi*2*6.5+.7*math.sin(z*2.2)); v.append((X0+.125+(.030+.012*t)*f*(1-.45*bel)+.012*math.sin(z*3+u*5),yc_+kay+(u-.5)*g+.008*math.sin(z*6+i),z))
    q=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(k) for i in range(n)]; o=ag('perde',v,q,m); so=o.modifiers.new('k','SOLIDIFY'); so.thickness=.008; P.append(o)
    P.append(torna('bag',[(gen*.165,-.028),(gen*.185,-.02),(gen*.185,.02),(gen*.165,.028)],malzeme('biye','#c89a4a',.7),(X0+.125,yc_+tut*gen*.24,1.12),20)); P[-1].scale=(.42,1.5,1)
def somine(P,cx=.45):
    y=Y1-.42; G=2.15; r=np.random.default_rng(7); T=[malzeme('tas'+str(i),h,.9) for i,h in enumerate(('#d2c8b8','#b7ab99','#e0d6c5','#a59a8a','#c9b79c','#d6c9b2','#bcb0a0','#a99c8c'))]; harc=malzeme('harc','#8b8072',.95); b=malzeme('mermer','#ddd0b8',.55); ko=malzeme('is','#120d0a',.98)
    P.append(kutu_ag('baca',(cx,Y1-.19,(H+1.2)/2),(G/2-.03,.20,(H-1.2)/2),harc,0))
    def siralar(ax0,ax1,yz,ters):
        z=1.52
        while z<H-.02:
            h=min(r.uniform(.12,.21),H-z); 
            if H-z-h<.07: h=H-z
            a=ax0
            while a<ax1-.01:
                w=r.uniform(.16,.42)
                if ax1-a-w<.12: w=ax1-a
                cik=r.uniform(-.012,.022); c=(a+w/2,yz+cik*0-.012-cik,z+h/2) if not ters else (yz+ters*(.012+cik),a+w/2,z+h/2); e=(w/2-.0045,.05,h/2-.0045) if not ters else (.05,w/2-.0045,h/2-.0045); o=kutu_ag('tas',c,e,T[r.integers(8)],.019,2,(r.uniform(-2,2),r.uniform(-2,2),r.uniform(-1.4,1.4))); P.append(o); a+=w
            z+=h
    siralar(cx-G/2,cx+G/2,y+.05,0); siralar(y+.02,Y1,cx-G/2+.05,-1); siralar(y+.02,Y1,cx+G/2-.05,1)
    yf=y-.10                                                                  # mermer çerçeve
    for s in(-1,1):
        P.append(kutu_ag('ay',(cx+s*.84,yf+.12,.60),(.19,.20,.60),b,.012)); P.append(kutu_ag('ayp',(cx+s*.84,yf-.085,.60),(.115,.012,.40),b,.010)); P.append(kutu_ag('ayt',(cx+s*.84,yf+.10,.075),(.215,.225,.075),b,.014)); P.append(kutu_ag('ayb',(cx+s*.84,yf+.10,1.13),(.21,.22,.035),b,.014))
        P.append(yont('konsol',lambda p,s=s:yb(silindir(p,(cx+s*.84,yf-.12,1.10),.055,.20,'x',.012),yb(kapsul(p,(cx+s*.84-.07,yf-.09,1.02),(cx+s*.84+.07,yf-.09,1.02),.055),kapsul(p,(cx+s*.84-.07,yf-.07,.90),(cx+s*.84+.07,yf-.07,.90),.030),.05),.03),(cx+s*.84-.15,yf-.2,.85),(cx+s*.84+.15,yf+.02,1.18),.012,b))
    P.append(kutu_ag('lento',(cx,yf+.12,1.23),(1.03,.20,.135),b,.012)); P.append(kutu_ag('lentop',(cx,yf-.085,1.235),(.62,.012,.085),b,.010)); P.append(torna('madalyon',puruzsuz([(0,.030),(.05,.026),(.085,.012),(.10,.018),(.11,0)],4),b,(cx,yf-.095,1.235),28,(0,-1,0)))
    for s in(-1,1): P.append(boru('kiv',[(cx+s*(.15+.36*t),yf-.100,1.235+.040*math.sin(t*9)) for t in np.linspace(0,1,16)],.013,b,8,r_fn=lambda t:1.25-.8*t))
    P.append(kutu_ag('raf1',(cx,yf+.08,1.385),(1.10,.26,.022),b,.012)); P.append(kutu_ag('raf2',(cx,yf+.06,1.430),(1.18,.30,.030),b,.016,4))
    ot=.62; P.append(kutu_ag('ocak-arka',(cx,Y1-.05,.55),(ot,.02,.56),ko,0)); 
    for s in(-1,1): P.append(kutu_ag('ocak-yan',(cx+s*(ot+.01),Y1-.28,.55),(.02,.25,.56),ko,0))
    P.append(kutu_ag('ocak-ust',(cx,Y1-.28,1.10),(ot,.25,.02),ko,0)); P.append(kutu_ag('ocak-taban',(cx,Y1-.28,.045),(ot,.26,.02),ko,0)); P.append(kutu_ag('sahanlik',(cx,yf-.13,.032),(1.22,.32,.032),b,.014))
    od=malzeme('odun','#7a5233',.9); oi=malzeme('oduni','#c79a63',.85)
    for i,(xx,yy,zz,a) in enumerate(((-.05,Y1-.24,.17,4),(.06,Y1-.36,.17,-7),(0,Y1-.30,.275,12))):
        e=Vector((math.cos(math.radians(a)),math.sin(math.radians(a)),0)); p=Vector((cx+xx,yy,zz)); P.append(torna('odun',[(.052,-.30),(.058,-.28),(.056,0),(.059,.28),(.053,.30)],od,p,12,e)); 
        for s in(-1,1): P.append(torna('odunu',[(0,.0015),(.053,0)],oi,p+e*(.30*s),12,e*s))
    kr=malzeme('kor','#ff7a22',.9,isik=3); rk_=np.random.default_rng(3)
    for i in range(26): P.append(kutu_ag('korlar',(cx+rk_.uniform(-.34,.34),Y1-.30+rk_.uniform(-.10,.10),.085+rk_.uniform(0,.03)),(rk_.uniform(.018,.04),rk_.uniform(.018,.035),rk_.uniform(.012,.024)),kr if i%3 else malzeme('kul','#2b2320',.95),.008,1,(rk_.uniform(-30,30),rk_.uniform(-30,30),rk_.uniform(0,90))))
    for s in(-1,1):
        P.append(torna('andiron',puruzsuz([(.030,0),(.034,.02),(.014,.04),(.012,.14),(.026,.165),(.012,.19),(.012,.30),(.030,.33),(.030,.37),(0,.40)],5),PIR(),(cx+s*.33,yf+.16,.064),16)); P.append(kutu_ag('izg',(cx+s*.33,Y1-.30,.10),(.010,.18,.010),PIR(),.003,1))
    for x_,pr,rk,z in((-.80,[(0,0),(.055,0),(.060,.01),(.098,.12),(.085,.20),(.042,.255),(.040,.285),(.060,.315),(.050,.315)],'#e9e1cd',1.46),(-.56,[(0,0),(.04,0),(.075,.07),(.066,.13),(.035,.155),(.045,.172),(.034,.17)],'#4a8f92',1.46),(.62,[(0,0),(.05,0),(.080,.08),(.060,.15),(.030,.175),(.042,.195),(.03,.19)],'#a8502c',1.46),(.86,[(0,0),(.055,0),(.09,.13),(.080,.22),(.045,.27),(.052,.30),(.04,.295)],'#c98a3c',1.46)): P.append(torna('vazo',puruzsuz(pr,5),malzeme('vz'+rk,rk,.35),(cx+x_,yf+.03,z),24))
    for s in(-1,1):                                                           # aplikler
        ax=cx+s*1.42; P.append(torna('ap',puruzsuz([(0,.022),(.03,.018),(.05,.004),(.052,0)],4),PIR(),(ax,Y1-.001,1.78),20,(0,-1,0))); P.append(boru('apk',puruzsuz([(ax,Y1-.02,1.78),(ax,Y1-.10,1.75),(ax,Y1-.13,1.80),(ax,Y1-.13,1.86)],6),.009,PIR(),8)); P.append(torna('aps',puruzsuz([(.085,0),(.072,.07),(.052,.145)],5)+[(.049,.143),(.069,.07),(.082,0)],malzeme('abajur','#ffdfa0',.8,isik=1.6),(ax,Y1-.13,1.86),24))
def kitaplik(P,x0=-3.55,x1=-1.35):
    m=MOB(); y=Y1; d=.36; r=np.random.default_rng(11); W=x1-x0; c=(x0+x1)/2; T=2.72; RK=[malzeme('ki'+h,h,.65) for h in('#6b3831','#3c4c58','#475a48','#94774a','#543a45','#bba984','#2f3a42','#7a4d36','#526c6d','#946051')]
    P.append(kutu_ag('arka',(c,y-.012,T/2),(W/2,.012,T/2),m,0)); 
    for xx in(x0+.035,c,x1-.035): P.append(kutu_ag('dik',(xx,y-d/2,T/2),(.035,d/2,T/2),m,.006,2))
    P.append(kutu_ag('dolap',(c,y-d/2-.03,.40),(W/2+.01,d/2+.03,.36),m,.008,2)); P.append(kutu_ag('tezgah',(c,y-d/2-.035,.785),(W/2+.035,d/2+.055,.022),m,.010,3)); P.append(kutu_ag('baza',(c,y-d/2-.03,.055),(W/2+.02,d/2+.045,.055),m,.010,2))
    for i in range(4):
        xx=x0+W*(i+.5)/4; P.append(kutu_ag('kap',(xx,y-d-.066,.44),(W/8-.022,.010,.275),m,.007,2)); P.append(kutu_ag('kapi',(xx,y-d-.078,.44),(W/8-.085,.008,.205),m,.007,2)); P.append(torna('ku',[(0,.022),(.009,.020),(.011,.013),(.005,.006),(.006,0)],PIR(),(xx+(.19 if i%2==0 else -.19),y-d-.076,.50),12,(0,-1,0)))
    raf=[.81,1.26,1.70,2.12]; ust=2.52
    for z in raf[1:]+[ust]: P.append(kutu_ag('raf',(c,y-d/2,z),(W/2-.03,d/2-.008,.016),m,.004,1))
    P.append(kutu_ag('taç1',(c,y-d/2-.01,T-.06),(W/2+.02,d/2+.025,.075),m,.010,2)); P.append(kutu_ag('taç2',(c,y-d/2-.02,T+.035),(W/2+.06,d/2+.06,.028),m,.014,3))
    for g,(a,b) in enumerate(((x0+.075,c-.04),(c+.04,x1-.075))):
        for k,z in enumerate(raf):
            zb=z+.017; yuk=(raf+[ust])[k+1]-z-.05; x=a; n=0
            while x<b-.03:
                if r.random()<.10 and x<b-.34:                                # yatık yığın ya da vazo
                    if r.random()<.5:
                        zz=zb
                        for _ in range(3): h=r.uniform(.028,.045); P.append(kutu_ag('ky',(x+.13,y-.17,zz+h/2),(.115,.085,h/2),RK[r.integers(10)],0,1,(0,0,r.uniform(-6,6)))); zz+=h
                    else: P.append(torna('v',puruzsuz([(0,0),(.045,0),(.075,.08),(.055,.15),(.028,.18),(.04,.20),(.03,.2)],4),RK[[5,8,3][r.integers(3)]],(x+.13,y-.19,zb),18))
                    x+=.29+r.uniform(0,.10); continue
                w=r.uniform(.022,.052); h=min(yuk,r.uniform(.22,.33)); dd=r.uniform(.10,.13); yat=0
                P.append(kutu_ag('k',(x+w/2,y-.05-dd,zb+h/2),(w/2-.0012,dd,h/2),RK[r.integers(10)],0,1,(0,yat,0)))
                if r.random()<.45: P.append(kutu_ag('kb',(x+w/2,y-.05-2*dd-.0006,zb+h*.78),(w/2-.0025,.0006,.008),PIR(),0))
                x+=w+.0015; n+=1
def tablo(P,m,w,h,ad,tur):
    """Çerçeve + elle üretilen yağlıboya manzara."""
    W,HH=512,int(512*h/w); X,Y=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,HH)); r=np.random.default_rng(tur); c=lambda q:np.array(srgb(q)[:3]); R=c('#e9c98a')*(1-Y[...,None])+c('#8fb0b4')*Y[...,None]; R+=(c('#fbe7b8')-R)*np.exp(-(((X-.68)/.22)**2+((Y-.55)/.16)**2))[...,None]
    for i,(b,q) in enumerate(((.56,'#8a9a86'),(.46,'#6b7f58'),(.34,'#4f6638'),(.20,'#3b4d28'))):
        t=b+sum(r.uniform(.01,.05)*np.sin(X*r.uniform(3,17)+r.uniform(0,6)) for _ in range(5)); mm=(1/(1+np.exp((Y-t)*160)))[...,None]; R=R*(1-mm)+mm*(c(q)*(1+.35*(Y-t+.1))[...,None])
    mm=np.exp(-((X-.42-.22*(.34-Y)*np.sin(Y*16))/(.03+.22*np.clip(.36-Y,0,1)))**2)*(Y<.36); R=R*(1-.8*mm[...,None])+.8*mm[...,None]*c('#c5d6cf')
    for _ in range(9):
        a,b,q=r.uniform(.02,.98),r.uniform(.24,.40),r.uniform(.035,.085); renk=c('#3d5227')*r.uniform(.7,1.5)
        for _ in range(16): g=np.clip(1.5*np.exp(-(((X-a-r.uniform(-q,q)*.8)/q/.45)**2+((Y-b-q*1.5-r.uniform(-q,q)*1.1)/q/.6)**2)*1.5),0,1)[...,None]; R=R*(1-g*.8)+g*.8*renk*r.uniform(.8,1.35)
    B=R.copy()                                                                  # fırça: küçük yönlü darbeler, her biri yerinin rengini alır
    for n in range(5200):
        cx,cy=int(r.integers(W)),int(r.integers(HH)); L,G=r.uniform(7,17)*(1.5 if n<1500 else 1),r.uniform(2.2,4.2)*(1.5 if n<1500 else 1); yy=cy/HH; an=r.normal(.05 if yy>.5 else .5,.45); k=int(L)+2; x0,x1,y0,y1=max(0,cx-k),min(W,cx+k),max(0,cy-k),min(HH,cy+k)
        if x1-x0<3 or y1-y0<3: continue
        u,v=np.meshgrid(np.arange(x0,x1)-cx,np.arange(y0,y1)-cy); a_=u*math.cos(an)+v*math.sin(an); b_=-u*math.sin(an)+v*math.cos(an); m=np.clip(1.4-(a_/L)**2*1.4-(b_/G)**2*1.4,0,1)[...,None]*.85; R[y0:y1,x0:x1]=R[y0:y1,x0:x1]*(1-m)+m*B[cy,cx]*(r.uniform(.86,1.15)+.09*np.sin(b_*2.2))[...,None]
    S=np.clip(np.where(R>.0031308,1.055*np.maximum(R,1e-9)**(1/2.4)-.055,12.92*R),0,1); im=bpy.data.images.new(ad,W,HH); A=np.ones((HH,W,4),f32); A[...,:3]=S; im.pixels.foreach_set(A.ravel()); im.filepath_raw=os.path.join(DOKU,ad+'.png'); im.file_format='PNG'; im.save()
    return ad
def ev():
    doku_hazirla(); P=[]; w=BEY(); du=DUV()
    P.append(duz('zemin',[(X0,Y0,0),(X1,Y0,0),(X1,Y1,0),(X0,Y1,0)],ZEM())); P.append(duz('hol-zemin',[(KEM[0],Y1,0),(KEM[1],Y1,0),(KEM[1],Y1+2.6,0),(KEM[0],Y1+2.6,0)],ZEM())); P.append(duz('tavan',[(X0,Y1,H),(X1,Y1,H),(X1,Y0,H),(X0,Y0,H)],malzeme('tavan','#efe6d4',.9)))
    P.append(izgara_duvar('sol','x',X0,Y0,Y1,0,H,[(a,b,*PZ) for a,b in PEN],du,1)); P.append(izgara_duvar('sag','x',X1,Y0,Y1,0,H,[],du,-1)); P.append(izgara_duvar('arka','y',Y1,X0,X1,0,H,[(KEM[0],KEM[1],0,KEM[2])],du,-1)); ONL=[izgara_duvar('on','y',Y0,X0,X1,0,H,[(KAP[0],KAP[1],0,KAP[2])],du,1)]
    c=(KEM[0]+KEM[1])/2; R=(KEM[1]-KEM[0])/2; z=KEM[2]-R; n=20                   # kemer dolgusu, içi, pervazı
    for s in(-1,1):
        v=[(c+s*R,Y1,KEM[2])]+[(c+s*R*math.cos(t),Y1,z+R*math.sin(t)) for t in np.linspace(0,math.pi/2,n)]; q=[(0,i,i+1) if s<0 else (0,i+1,i) for i in range(1,n)]; o=ag('dolgu',v,q,du,True); P.append(o)
    yol=[(c-R,0.)]+[(c-R*math.cos(t),z+R*math.sin(t)) for t in np.linspace(0,math.pi,2*n)]+[(c+R,0.)]
    v=[(x,Y1+yy,zz) for x,zz in yol for yy in(-.012,.22)]; P.append(ag('kemer-ic',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(yol)-1)],w))
    kes=[(0,0),(.0,.030),(.03,.036),(.085,.030),(.105,.040),(.125,.036),(.125,0)]; v=[]; nn=len(kes)
    for i,(x,zz) in enumerate(yol):
        d=Vector((x-c,zz-z)) if zz>z else Vector((x-c,0)); d.normalize(); v+=[(x+d[0]*a,Y1-b,zz+d[1]*a) for a,b in kes]
    P.append(ag('kemer-perv',v,[(i*nn+j,(i+1)*nn+j,(i+1)*nn+j+1,i*nn+j+1) for i in range(len(yol)-1) for j in range(nn-1)],w)); P.append(kutu_ag('kilit',(c,Y1-.035,KEM[2]+.065),(.055,.030,.095),w,.010,2))
    hy=Y1+2.6; hd=malzeme('hol-duvar','#e2cfa8',.9)
    P.append(duz('h1',[(KEM[0]-.25,Y1+.2,0),(KEM[0]-.25,hy,0),(KEM[0]-.25,hy,2.9),(KEM[0]-.25,Y1+.2,2.9)],hd)); P.append(duz('h2',[(KEM[1]+.25,Y1+.2,0),(KEM[1]+.25,hy,0),(KEM[1]+.25,hy,2.9),(KEM[1]+.25,Y1+.2,2.9)][::-1],hd)); P.append(duz('h3',[(KEM[0]-.25,hy,0),(KEM[1]+.25,hy,0),(KEM[1]+.25,hy,2.9),(KEM[0]-.25,hy,2.9)],hd)); P.append(duz('h4',[(KEM[0]-.25,Y1+.2,2.9),(KEM[1]+.25,Y1+.2,2.9),(KEM[1]+.25,hy,2.9),(KEM[0]-.25,hy,2.9)][::-1],hd)); P.append(duz('h5',[(KEM[0]-.25,Y1,0),(KEM[1]+.25,Y1,0),(KEM[1]+.25,hy,0),(KEM[0]-.25,hy,0)],ZEM())); P[-1].location.z=-.001
    kx=c; P.append(kutu_ag('kapi',(kx,hy-.02,1.03),(.44,.025,1.03),malzeme('kapi','#3f7f7c',.45),.008,2))   # holün sonunda turkuaz kapı
    for s in(-1,1): P.append(kutu_ag('kp',(kx+s*.49,hy-.02,1.05),(.05,.035,1.08),w,.008,2))
    P.append(kutu_ag('kpu',(kx,hy-.02,2.14),(.56,.04,.06),w,.008,2)); 
    for zz,hh in((.52,.32),(1.45,.46)):
        for s in(-1,1): P.append(kutu_ag('kpan',(kx+s*.20,hy-.048,zz),(.145,.008,hh),malzeme('kapi','#3f7f7c',.45),.007,2))
    P.append(torna('tokmak',puruzsuz([(.012,0),(.012,.03),(.030,.05),(.028,.07),(0,.08)],4),PIR(),(kx+.37,hy-.045,1.0),16,(0,-1,0)))
    for a,b in PEN: pencere(P,a,b)
    for yc_,t in((1.93,-1),(.44,1),(-.37,-1),(-1.85,1)): perde(P,yc_,.42,-t)
    for a,b in PEN:
        cc=(a+b)/2; P.append(torna('korniş',[(.014,-1.02),(.014,1.02)],MOB(),(X0+.125,cc,PZ[1]+.19),12,(0,1,0)))
        for s in(-1,1): P.append(torna('uc',puruzsuz([(.016,0),(.030,.02),(.026,.05),(0,.07)],4),MOB(),(X0+.125,cc+s*1.02,PZ[1]+.19),14,(0,s,0)))
    for s,e in((KEM[0]-.125,-1.35),): profil(P,(e,Y1,0),(s,Y1,0),(0,-1,0),SUP,w)
    profil(P,(X0,Y1,0),(-3.55,Y1,0),(0,-1,0),SUP,w); profil(P,(KEM[1]+.125,Y1,0),(X1,Y1,0),(0,-1,0),SUP,w); profil(P,(X0,Y0,0),(X0,Y1,0),(1,0,0),SUP,w); profil(P,(X1,Y1,0),(X1,Y0,0),(-1,0,0),SUP,w); profil(ONL,(X1,Y0,0),(KAP[1]+.15,Y0,0),(0,1,0),SUP,w); profil(ONL,(KAP[0]-.15,Y0,0),(X0,Y0,0),(0,1,0),SUP,w)
    for a,b,i in(((X0,Y1,H),(X1,Y1,H),(0,-1,0)),((X0,Y0,H),(X0,Y1,H),(1,0,0)),((X1,Y1,H),(X1,Y0,H),(-1,0,0))): profil(P,a,b,i,KOR,w)
    profil(ONL,(X1,Y0,H),(X0,Y0,H),(0,1,0),KOR,w); profil(ONL,(X1,Y0,2.98),(X0,Y0,2.98),(0,1,0),RAY,w)
    for a,b,i in(((X0,Y1,2.98),(X1,Y1,2.98),(0,-1,0)),((X0,Y0,2.98),(X0,Y1,2.98),(1,0,0)),((X1,Y1,2.98),(X1,Y0,2.98),(-1,0,0))): profil(P,a,b,i,RAY,w)
    for y in(-1.9,-.1,1.7): P.append(kutu_ag('kiris',(0,y,H-.09),(X1,.10,.095),MOB(),.012,2))
    somine(P); kitaplik(P)
    for a,b in((-1.33,.45-1.09),(.45+1.09,KEM[0]-.13),(KEM[1]+.13,X1)): lambri(P,'y',Y1,a,b,-1,w)
    lambri(P,'x',X1,Y0,Y1,-1,w); lambri(P,'x',X0,1.95+.14,Y1-.02,1,w); lambri(P,'x',X0,Y0,-1.75-.17,1,w); lambri(P,'x',X0,-.45+.17,.55-.17,1,w)
    lambri(ONL,'y',Y0,X0,KAP[0]-.155,1,w); lambri(ONL,'y',Y0,KAP[1]+.155,X1,1,w); kapi(ONL,Y0,w,PIR()); askilik(ONL,1.75,Y0,w,PIR())
    g=malzeme('altin-cerceve','#b98a3c',.38,1)
    for i,(L,m,ww,hh,rot,t) in enumerate(((P,(X1-.03,.55,1.86),1.35,.92,-90,3),(P,(X1-.03,-1.55,1.86),.72,.92,-90,8),(ONL,(-2.65,Y0+.03,1.86),1.25,.88,180,5),(ONL,(3.10,Y0+.03,1.86),.74,.92,180,12))):
        ad=tablo(P,m,ww,hh,'tablo'+str(i),t); o=duz(ad,[(-ww/2,-.012,-hh/2),(ww/2,-.012,-hh/2),(ww/2,-.012,hh/2),(-ww/2,-.012,hh/2)],doku_mal(ad,ad+'.png',0)); M=Matrix.Translation(m)@Matrix.Rotation(math.radians(rot),4,'Z'); o.matrix_world=M; L.append(o)
        for a,b in(((0,0,hh/2+.035),(ww/2+.07,.028,.040)),((0,0,-hh/2-.035),(ww/2+.07,.028,.040)),((ww/2+.035,0,0),(.040,.028,hh/2+.07)),((-ww/2-.035,0,0),(.040,.028,hh/2+.07))): k=kutu_ag('cer',(0,0,0),b,g,.014,3); k.matrix_world=M@Matrix.Translation(a); L.append(k)
    for o in ONL: o['on']=1
    P+=ONL
    return P
def uvler(o):
    """uv0: dünya ölçekli döşeme; uv1: ışık haritası."""
    m=o.data; u0=m.uv_layers.new(name='uv0') if 'uv0' not in m.uv_layers else m.uv_layers['uv0']; co=np.empty(len(m.vertices)*3,f32); m.vertices.foreach_get('co',co); co=co.reshape(-1,3); uv=np.empty(len(m.loops)*2,f32); u0.data.foreach_get('uv',uv); uv=uv.reshape(-1,2)
    for p in m.polygons:
        mt=m.materials[p.material_index]; ol=mt.get('olcek',0)
        if not ol: continue
        n=p.normal; e=max(range(3),key=lambda i:abs(n[i])); li=np.arange(p.loop_start,p.loop_start+p.loop_total); v=co[[m.loops[i].vertex_index for i in li]]
        a,b={0:(1,2),1:(0,2),2:(0,1)}[e]
        if mt.name=='ev-ahsap':
            s=np.ptp(v,axis=0); uzun=np.argmax(s); a,b=(uzun,[i for i in range(3) if i!=uzun and i!=e][0]) if uzun!=e else (a,b); k=(hash((round(float(v[0][0]),1),round(float(v[0][1]),1)))%97)/97; uv[li]=np.stack([v[:,a]/ol+k,v[:,b]/ol+k*3],1)
        else: uv[li]=np.stack([v[:,a]/ol,v[:,b]/ol],1)
    u0.data.foreach_set('uv',uv.ravel())
def isiklar(gunes=True,gok=True):
    L=[]
    if gunes: l=bpy.data.lights.new('gunes','SUN'); l.energy=17; l.angle=.012; l.color=(1,.86,.68); o=bpy.data.objects.new('gunes',l); o.rotation_mode='QUATERNION'; o.rotation_quaternion=GUNES.to_track_quat('-Z','Y'); bpy.context.collection.objects.link(o); L.append(o)
    if gok:
        for a,b in PEN: l=bpy.data.lights.new('gok','AREA'); l.shape='RECTANGLE'; l.size=PZ[1]-PZ[0]; l.size_y=b-a; l.energy=225; l.color=(.82,.92,1.0); o=bpy.data.objects.new('gok',l); o.location=(X0-.24,(a+b)/2,(PZ[0]+PZ[1])/2); o.rotation_euler=(0,math.radians(-90),0); bpy.context.collection.objects.link(o); L.append(o)
        l=bpy.data.lights.new('hol','AREA'); l.size=1.0; l.energy=55; l.color=(1,.90,.74); o=bpy.data.objects.new('hol',l); o.location=((KEM[0]+KEM[1])/2,Y1+1.4,2.85); bpy.context.collection.objects.link(o); L.append(o)
        l=bpy.data.lights.new('dolgu','AREA'); l.shape='RECTANGLE'; l.size=6; l.size_y=2; l.energy=26; l.color=(.95,.96,1.0); o=bpy.data.objects.new('dolgu',l); o.location=(.4,Y0+.1,2.2); o.rotation_euler=(math.radians(82),0,0); bpy.context.collection.objects.link(o); L.append(o)
        l=bpy.data.lights.new('kapi','AREA'); l.shape='RECTANGLE'; l.size=KAP[1]-KAP[0]; l.size_y=KAP[2]; l.energy=95; l.color=(.90,.96,1.0); o=bpy.data.objects.new('kapi',l); o.location=((KAP[0]+KAP[1])/2,Y0-.2,KAP[2]/2); o.rotation_euler=(math.radians(90),0,0); bpy.context.collection.objects.link(o); L.append(o)
        for s in(-1,1): l=bpy.data.lights.new('aplik','POINT'); l.energy=5; l.shadow_soft_size=.05; l.color=(1,.66,.34); o=bpy.data.objects.new('aplik',l); o.location=(.45+s*1.42,Y1-.13,2.03); bpy.context.collection.objects.link(o); L.append(o)
    return L
DIZ={'hali':(-.35,-.45,0,0),'sehpa':(-.55,-.30,.014,0),'kanepe':(-.45,1.45,0,0),'saat':(3.72,2.95,0,-28),'lambader':(-1.95,1.75,0,0),'bitki':(1.95,2.45,0,20),'sifonyer':(3.80,.55,0,-90),'berjer':(-2.85,-.15,0,62),'koli':(2.35,-1.75,0,18)}
if __name__=='__main__':
    import time; t=time.time(); s=temizle(); P=ev(); 
    for o in P: 
        if o.name.startswith('tablo'): u=o.data.uv_layers.new(name='uv0'); [setattr(u.data[i],'uv',k) for i,k in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    e=tekle('ev',P); uvler(e); print('EV',len(e.data.polygons),round(time.time()-t,1)); isiklar()
    from esyalar import HEPSI; from karakter import nakliyeci
    for k,(x,y,z,a) in DIZ.items(): o=HEPSI[k](); o.location=(x,y,z); o.rotation_euler.z=math.radians(a)
    o=tekle('n',nakliyeci()); o.location=(1.35,-.75,0); o.rotation_euler.z=math.radians(-60)
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.80,.92,.86,1); bg.inputs[1].default_value=2.2
    for a in('on','tavan'): pass
    s.view_settings.exposure=float(os.environ.get('POZ','0')); s.cycles.max_bounces=6
    # ön duvar kameranın önünde: kamera odanın içinden bakar
    kare('/private/tmp/claude-501/s/200870768992/scratchpad/oda1.jpg',(1.15,-3.05,2.25),(-.15,1.6,.95),20,(1400,790),40,False,gunes=0); print('SURE',round(time.time()-t,1))

"""Ön duvar ve dışarısı: açık giriş kapısı, sundurma, basamaksız rampa, arkası açık nakliye kamyonu. Kapı x[-.95,.75], dışarısı -Y."""
from kutuphane import *
KAP=(-.95,.75,2.35)
def lambri(P,eks,sab,a0,a1,ic,w,h=.98):
    """Duvarın alt kısmını kaplayan beyaz ahşap: levha, pano, başlık."""
    if a1-a0<.12: return
    def b(ad,u,z,du,dz,kal,on,pah): m=(sab+ic*on,u,z) if eks=='x' else (u,sab+ic*on,z); e=(kal,du,dz) if eks=='x' else (du,kal,dz); P.append(kutu_ag(ad,m,e,w,pah,2))
    b('lam',(a0+a1)/2,h/2,(a1-a0)/2,h/2,.008,.004,0); b('lamb',(a0+a1)/2,h+.012,(a1-a0)/2,.020,.022,.016,.008); b('lamc',(a0+a1)/2,h-.030,(a1-a0)/2,.012,.013,.010,.005)
    n=max(1,round((a1-a0)/.72)); g=(a1-a0)/n
    for i in range(n):
        u=a0+g*(i+.5)
        if g>.24: b('pan',u,.555,g/2-.065,.325,.008,.014,.007); b('pan2',u,.555,g/2-.125,.265,.008,.021,.007)
def kapi(P,Y0,w,PIR):
    a,b,t=KAP; c=(a+b)/2; y=Y0
    for s in(-1,1): P.append(kutu_ag('oper',(c+s*((b-a)/2+.075),y+.016,t/2+.02),(.075,.022,t/2+.02),w,.010,2)); P.append(kutu_ag('oic',(c+s*((b-a)/2+.004),y-.11,t/2),(.012,.13,t/2),w,.004,1))
    P.append(kutu_ag('oust',(c,y+.02,t+.09),((b-a)/2+.17,.028,.075),w,.010,2)); P.append(kutu_ag('oust2',(c,y+.035,t+.18),((b-a)/2+.21,.048,.018),w,.010,2)); P.append(kutu_ag('oicu',(c,y-.11,t-.004),((b-a)/2,.13,.012),w,.004,1)); P.append(kutu_ag('esik',(c,y-.11,.008),((b-a)/2,.14,.012),PIR,.004,1))
    k=malzeme('kapi','#3f7f7c',.45); en=(b-a)/2-.02                          # iki kanat dışa açık
    for s,x,ac in((-1,a+.01,100),(1,b-.01,-100)):
        r=math.radians(-ac); d=Vector((math.cos(r)*-s,math.sin(r)*-s,0)); o=Vector((x,y-.24,0)); m=o+d*en/2
        P.append(kutu_ag('kanat',(m.x,m.y,t/2),(en/2,.022,t/2-.01),k,.006,2,(0,0,math.degrees(r))))
        for z,h in((.42,.27),(1.12,.30),(1.88,.32)):
            for q in(-1,1): n=Vector((-d.y,d.x,0))*.026*q; P.append(kutu_ag('kanatp',(m.x+n.x,m.y+n.y,z),(en/2-.11,.007,h),k,.006,2,(0,0,math.degrees(r))))
        for q in(-1,1): n=Vector((-d.y,d.x,0))*q; e=o+d*(en-.09); P.append(torna('tokmak',puruzsuz([(.012,.02),(.012,.045),(.030,.065),(.028,.085),(0,.095)],4),PIR,(e.x,e.y,1.02),16,tuple(n)))
def askilik(P,x,Y0,w,PIR):
    ah=malzeme('ev-ahsap2','#6d3c1f',.5); P.append(kutu_ag('ask',(x,Y0+.022,1.72),(.42,.016,.07),ah,.010,2))
    for i,q in enumerate((-.30,-.10,.10,.30)): P.append(boru('kanca',puruzsuz([(x+q,Y0+.035,1.72),(x+q,Y0+.085,1.70),(x+q,Y0+.105,1.735)],5),.008,PIR,8))
    for q,r_,g in((-.30,'#7a3b3f',.0),(.10,'#c79a3d',.3)):
        P.append(yont('mont',lambda p,q=q:yb(yb(elips(p,(x+q,Y0+.095,1.28),(.115,.055,.36)),kapsul(p,(x+q-.10,Y0+.095,1.50),(x+q-.155,Y0+.095,1.05),.045,.040),.04),kapsul(p,(x+q+.10,Y0+.095,1.50),(x+q+.155,Y0+.095,1.05),.045,.040),.04)-f32(.006)*np.sin(p[0]*f32(95)+p[2]*f32(4)),(x+q-.24,Y0+.01,.85),(x+q+.24,Y0+.19,1.70),.012,malzeme('mont'+r_,r_,.85)))
    P.append(torna('sapka',puruzsuz([(.17,0),(.175,.012),(.10,.03),(.095,.10),(.06,.125),(0,.118)],5),malzeme('hasir','#d2b277',.85),(x-.02,Y0+.10,1.83),24))
def kamyon():
    """Arkası açık, rampalı, tombul nakliye kamyonu. Kasa ağzı y=-6.3, içi görünür."""
    P=[]; k=malzeme('kasa','#f2ead6',.5); kt=malzeme('kasa-serit','#ee7a24',.45); ic=malzeme('kasa-ic','#c9a878',.8); de=malzeme('demir','#5b6064',.45); la=malzeme('lastik','#262324',.85); ja=malzeme('jant','#d9d4c8',.4); kab=malzeme('kabin','#ee7a24',.42); ca=malzeme('kcam','#30464c',.12); kir=malzeme('stop','#d13a2a',.3); y0=-6.35; L=3.5; W=1.18; z0=.95; H=2.25; c=-.10
    P.append(kutu_ag('kt',(c,y0-L/2,z0-.05),(W,L/2,.05),de,.012)); P.append(kutu_ag('kic',(c,y0-L/2,z0+.004),(W-.05,L/2-.02,.008),ic,0)); P.append(kutu_ag('kus',(c,y0-L/2,z0+H),(W,L/2,.045),k,.030,4)); P.append(kutu_ag('kon',(c,y0-L,z0+H/2),(W,.045,H/2+.03),k,.03,3))
    for s in(-1,1):
        P.append(kutu_ag('kya',(c+s*(W-.03),y0-L/2,z0+H/2),(.032,L/2,H/2+.03),k,.022,3)); P.append(kutu_ag('kse',(c+s*(W+.003),y0-L/2,z0+.52),(.006,L/2-.05,.20),kt,.004,1)); P.append(kutu_ag('kdi',(c+s*(W-.01),y0+.012,z0+H/2),(.055,.030,H/2+.05),de,.014,2)); P.append(kutu_ag('stop',(c+s*(W-.11),y0+.035,z0-.10),(.075,.020,.045),kir,.012,2))
        for i in range(6): P.append(kutu_ag('kir',(c+s*(W-.072),y0-.3-i*.56,z0+H/2),(.012,.022,H/2-.04),ic,.004,1))
        r=math.radians(s*68); P.append(kutu_ag('kapk',(c+s*(W+.01)+s*.40*math.cos(r)*1.0,y0+.02+.52*math.sin(abs(r))*.98,z0+H/2),(.545,.030,H/2),k,.016,2,(0,0,s*68))); P.append(kutu_ag('kapkm',(c+s*(W+.01)+s*.40*math.cos(r),y0+.02+.52*math.sin(abs(r)),z0+.52),(.53,.034,.20),kt,.006,1,(0,0,s*68)))
        for y in(y0-.75,y0-L-1.05):
            P.append(torna('lastik',puruzsuz([(.20,-.13),(.36,-.13),(.42,-.09),(.43,0),(.42,.09),(.36,.13),(.20,.13)],4),la,(c+s*(W-.17),y,.43),28,(s,0,0))); P.append(torna('jant',[(0,.10),(.08,.10),(.10,.06),(.21,.07),(.225,.125),(.24,.12)][::-1],ja,(c+s*(W-.17),y,.43),24,(s,0,0)))
    P.append(kutu_ag('kust',(c,y0+.012,z0+H),(W+.03,.030,.06),de,.014,2)); P.append(kutu_ag('tampon',(c,y0+.05,z0-.24),(W-.02,.05,.06),de,.02,3))
    P.append(yont('kabin',lambda p:yb(kutu(p,(c,y0-L-.95,1.35),(1.05,.80,.78),.20),kutu(p,(c,y0-L-1.62,.98),(1.02,.35,.42),.16),.12),(c-1.2,y0-L-2.1,.5),(c+1.2,y0-L-.1,2.25),.055,kab))
    for s in(-1,1): P.append(kutu_ag('kcam',(c+s*1.045,y0-L-.95,1.72),(.02,.48,.26),ca,.015,2))
    r=math.atan2(z0,2.38); P.append(kutu_ag('rampa',(c,y0+1.19,z0/2+.0),(.62,1.235,.028),de,.008,2,(-math.degrees(r),0,0)))
    for i in range(9): t=(i+.5)/9; P.append(kutu_ag('cita',(c,y0+.06+2.3*t,z0*(1-t)+.034),(.58,.020,.012),ja,.004,1,(-math.degrees(r),0,0)))
    for i,(x,y,w_,d,h) in enumerate(((-.62,-3.0,.30,.28,.30),(-.02,-3.1,.27,.24,.24),(.52,-3.0,.33,.28,.36),(-.60,-3.0,.24,.22,.21))):  # içeride birkaç koli
        z=z0+.01+(.60 if i==3 else 0); km=malzeme('karton','#c08f57',.85); P.append(kutu_ag('kk',(c+x,y0+y,z+h),(w_,d,h),km,.008,2)); P.append(kutu_ag('kb',(c+x,y0+y,z+2*h+.002),(w_+.001,.028,.002),malzeme('bant','#e2c48e',.35),0))
    return P
def cephe(w,PIR):
    """Evin dış yüzü: yatay ahşap kaplama, saçak, fener, paspas, iki saksı."""
    P=[]; s_=malzeme('cephe','#f6e6cc',.75); y=-3.50; a,b,t=KAP; pas=malzeme('paspas','#7d5a36',.95); sk=malzeme('saksi','#d98f63',.65); ye=malzeme('cali0','#5d8a3d',.9); ca=malzeme('catı','#7b4a36',.8)
    for i in range(17):
        z=.10+i*.205
        for x0,x1 in(((-4.45,a-.16),(b+.16,4.45)) if z<t+.10 else ((-4.45,4.45),)): P.append(kutu_ag('kap',((x0+x1)/2,y+.006,z),((x1-x0)/2,.018,.108),s_,.006,1,(-4,0,0)))
    for s in(-1,1): P.append(kutu_ag('kos',(s*4.45,y,1.75),(.07,.05,1.8),w,.012,2)); P.append(kutu_ag('dp',((a+b)/2+s*((b-a)/2+.085),y-.03,t/2),(.08,.03,t/2+.02),w,.010,2))
    P.append(kutu_ag('dpu',((a+b)/2,y-.04,t+.10),((b-a)/2+.20,.045,.09),w,.012,2)); P.append(kutu_ag('sac',(0,y-.34,3.62),(4.8,.42,.05),w,.015,2)); P.append(kutu_ag('cat',(0,y-.05,3.98),(4.9,.95,.05),ca,.02,2,(24,0,0)))
    P.append(kutu_ag('pasp',((a+b)/2,y-.42,.012),(.55,.30,.014),pas,.008,2)); P.append(kutu_ag('sundurma',((a+b)/2,y-.42,-.02),(1.35,.50,.022),malzeme('bordur','#ded4c0',.8),.012,2))
    for s in(-1,1):
        X=(a+b)/2+s*1.30; P.append(torna('sak',puruzsuz([(0,0),(.12,0),(.13,.02),(.17,.24),(.185,.29),(.17,.30),(.15,.27),(0,.27)],5),sk,(X,y-.36,0),22)); P.append(yont('top',lambda p,X=X:birlestir([kure(p,(X+.10*math.cos(q*2.4),y-.36+.10*math.sin(q*2.4),.46+.05*(q%3)),.135) for q in range(8)],.03),(X-.32,y-.70,.25),(X+.32,y,.80),.034,ye))
        P.append(kutu_ag('fen',(X-s*.12,y-.08,1.95),(.055,.055,.10),malzeme('abajur','#ffdfa0',.8,isik=1.6),.01,1)); P.append(kutu_ag('fenu',(X-s*.12,y-.08,2.07),(.075,.075,.018),PIR,.008,1)); P.append(kutu_ag('fena',(X-s*.12,y-.08,1.835),(.065,.065,.014),PIR,.006,1))
    return P
def dis_zemin():
    P=[]; ci=malzeme('cimen','#93a565',.95); yo=malzeme('yol','#c9bda6',.9); br=malzeme('bordur','#ded4c0',.8); y1=-3.46
    P.append(ag('cimen',[(-14,-16,-.03),(14,-16,-.03),(14,y1,-.03),(-14,y1,-.03)],[(0,1,2,3)],ci,True)); P.append(ag('yol',[(-1.7,-16,-.012),(1.5,-16,-.012),(1.5,y1,-.012),(-1.7,y1,-.012)],[(0,1,2,3)],yo,True))
    for s in(-1.72,1.52): P.append(kutu_ag('bordur',(s,-9.7,.0),(.05,6.2,.04),br,.012,1))
    rng=np.random.default_rng(9); ya=[malzeme('cali'+str(i),h,.9) for i,h in enumerate(('#5d8a3d','#6f9b48','#4f7a38'))]
    for i,(x,y,r) in enumerate(((-2.6,-4.1,.42),(-3.4,-4.2,.50),(-4.3,-4.1,.45),(2.4,-4.1,.45),(3.2,-4.2,.40),(4.1,-4.1,.50),(-5.2,-8.5,1.1),(5.0,-8.2,1.2),(-4.6,-12,1.6),(4.8,-12.5,1.7),(-7.5,-10,1.8),(7.6,-10.5,1.9))):
        def cal(p,x=x,y=y,r=r,s=i):
            q=np.random.default_rng(s); d=kure(p,(x,y,r*.65),r*.72)
            for _ in range(9): a,b=q.uniform(0,6.28),q.uniform(.1,1.2); d=yb(d,kure(p,(x+r*.62*math.cos(a)*math.cos(b*.6),y+r*.62*math.sin(a)*math.cos(b*.6),r*.65+r*.55*math.sin(b)),r*q.uniform(.30,.46)),r*.10)
            return d
        P.append(yont('cali',cal,(x-1.35*r,y-1.35*r,-.06),(x+1.35*r,y+1.35*r,r*2.0),r*.125,ya[i%3]))
    return P
if __name__=='__main__':
    temizle(); P=kamyon()+dis_zemin(); n=sum(len(o.data.polygons) for o in P); print('YUZ',n); kare('/private/tmp/claude-501/s/200870768992/scratchpad/kamyon.jpg',(.9,-2.2,1.75),(-.15,-7.2,1.25),26,(1100,720),32,False)

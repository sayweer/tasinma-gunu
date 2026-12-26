from kutuphane import *
BRONZ=lambda:malzeme('pirinc','#c9973f',.28,1)
def kapitone(q,ds,noktalar,derin=.040,gen=.040,cizgi=.017):
    """q: (yatay,dikey) düzlem koordinatı; düğme çukurları + düğmeler arası baklava kıvrımları."""
    d=np.zeros_like(ds); u,v=q
    for a,b in noktalar: d=np.maximum(d,f32(derin)*np.exp(-((u-f32(a))**2+(v-f32(b))**2)/f32(2*gen*gen)))
    N=np.array(noktalar); c=np.zeros_like(ds)
    for i in range(len(N)):
        for j in range(i+1,len(N)):
            e=N[j]-N[i]
            if abs(e[1])>1e-3 and abs(e[0])>1e-3 and np.hypot(*e)<.235:
                L=float(e@e); t=np.clip(((u-N[i][0])*e[0]+(v-N[i][1])*e[1])/f32(L),0,1); w=np.hypot(u-N[i][0]-t*e[0],v-N[i][1]-t*e[1])
                c=np.maximum(c,f32(cizgi)*np.exp(-(w/f32(.011))**2))
    return d+c
def koltuk(ad,w=.92,kumas=None,minder=1,kanat=True,arka_h=.40,deve=0.,ayak=None,birles=True):
    """w toplam en. deve>0: sırtı ortada yükselen kanepe."""
    P=[]; ic=w/2-.17; ahs=ayak or ahsap('ceviz','#2f160b','#7a4423')
    tepe=lambda x:f32(deve)*np.exp(-(x/f32(.42*w/2))**2)                        # sırt eğrisi
    sira=[]; adim=.17; r=0; z=.0
    zs=[.60,.70,.80,.90,1.0]; n=int((ic-.03)/adim*2)
    for i,zz in enumerate(zs):
        xs=np.arange(-6,7)*adim+(adim/2 if i%2 else 0)
        for x in xs:
            if abs(x)<ic-(.09 if kanat else .03) and zz<.60+arka_h-.02+float(tepe(np.float32(x)))*.8: sira.append((float(x),zz))
    egim=9
    def sirt(p):
        q=don(tasi(p,0,.27,.45),'x',-egim); q=(q[0],q[1],q[2]+f32(.45)-tepe(q[0])*np.clip((q[2]-.1)/f32(.4),0,1))
        d=kutu(q,(0,.02,.45+arka_h/2+.10),(ic+.045,.105,arka_h/2+.14),.085)
        on=np.clip((f32(.0)-q[1])/f32(.03),0,1)
        qz=q[2]+tepe(q[0])*np.clip((q[2]-.45)/f32(.4),0,1)*0
        ax,az=np.abs(q[0])-f32(ic-.075),np.abs(q[2]-f32(.52))-f32(.27); d2=L2(np.maximum(ax,0),np.maximum(az,0))+np.minimum(np.maximum(ax,az),0)-f32(.055); d=yb(d,L2(d2,q[1]-f32(.1235))-f32(.0085),.004)      # sırtın arkasında biyeli pano
        return d-f32(.012)*np.exp(-(q[0]/f32(ic))**2)*on+kapitone((q[0],qz),d,sira)*on
    def govde(p):
        x=np.abs(p[0]); s=(x,p[1],p[2])
        d=kutu(p,(0,.0,.29),(w/2-.055,.365,.10),.045)
        kol=yb(kutu(s,(w/2-.085,-.01,.42),(.062,.345,.20),.035),silindir(s,(w/2-.082,-.015,.615),.092,.72,'y',.03),.05)
        k2=yb(kutu((s[0],s[1]*0,s[2]),(w/2-.085,0,.42),(.062,1,.20),.035),L2(s[0]-f32(w/2-.082),s[2]-f32(.615))-f32(.092),.05)
        d=yb(d,kol,.03); d=yb(d,np.maximum(L2(k2+f32(.013),s[1]+f32(.3515))-f32(.0095),f32(.245)-p[2]),.004)      # kol önünde biye
        d=yb(d,L2(p[1]+f32(.3535),p[2]-f32(.215))-f32(.0085)+np.maximum(np.abs(p[0])-f32(w/2-.09),0),.004)            # alt kuşak biyesi
        d=yb(d,sirt(p),.018)
        if kanat:
            q=don(tasi(s,w/2-.115,.20,.80),'z',10); k=kutu(q,(0,-.01,0),(.052,.165,.27),.048); q2=don(q,'x',-28); k=yk(k,kutu(q2,(0,.05,-.02),(.2,.20,.33),.06),.05); d=yb(d,k,.035)
        return d
    H=.60+arka_h+.22+deve
    P.append(yont(ad+'-govde',govde,(-w/2-.05,-.45,.15),(w/2+.05,.60,H+.05),.0065 if w<1.2 else .0085,kumas))
    g=2*ic/minder
    for i in range(minder):                                                    # minderler ayrı parça: aradaki dikiş gerçek boşluk
        cx=-ic+g*(i+.5); h=(g/2-.006,.335,.082)
        def mind(p,cx=cx,h=h):
            q=tasi(p,cx,-.075,.475); s=f32(.024)*np.exp(-(q[0]/f32(h[0]*.72))**2-(q[1]/f32(h[1]*.72))**2)
            d=kutu(q,(0,0,0),h,.062)-s; kx,ky=np.abs(q[0])-f32(h[0]-.055),np.abs(q[1])-f32(h[1]-.055)
            d2=L2(np.maximum(kx,0),np.maximum(ky,0))+np.minimum(np.maximum(kx,ky),0)-f32(.055)
            return yb(d,np.minimum(L2(d2+f32(.004),q[2]-f32(.045)),L2(d2+f32(.004),q[2]+f32(.045)))-f32(.0082),.005)
        P.append(yont(ad+f'-minder{i}',mind,(cx-h[0]-.03,-.45,.36),(cx+h[0]+.03,.30,.62),.006 if w<1.2 else .0075,kumas))
    dug=[]                                                                      # düğmeler
    a=math.radians(egim)
    for x,zz in sira:
        t=float(tepe(np.float32(x)))*np.clip((zz-.45-.1)/.4,0,1); lz=zz-.45+t; ly=-.082; y=.27+ly*math.cos(a)+lz*math.sin(a); zc=.45+lz*math.cos(a)-ly*math.sin(a)
        dug.append((x,y+.022,zc))
    for x,y,z_ in dug:
        o=torna(ad+'-dugme',[(0,.009),(.006,.0085),(.0105,.005),(.012,0)],kumas,(x,y,z_),12,(0,-1,.16)); P.append(o)
    for s in(-1,1):                                                             # kol önü: kıvrım ve çiviler
        cx=s*(w/2-.082); y=-.378
        P.append(torna(ad+'-gobek',[(0,.012),(.012,.011),(.02,.006),(.024,0)],BRONZ(),(cx,y,.615),16,(0,-1,0)))
        yol=[(cx+.080*math.cos(t),.615+.080*math.sin(t)) for t in np.linspace(math.radians(-38),math.radians(218),20)]
        for X,Z in yol: P.append(torna(ad+'-civi',[(0,.006),(.004,.005),(.0068,.001),(.0068,-.004)],BRONZ(),(X,y+.004,Z),8,(0,-1,0)))
    pr=puruzsuz([(.016,0),(.022,.012),(.018,.03),(.024,.055),(.034,.10),(.026,.128),(.038,.14),(.040,.20)],5)
    ks=[(-1,-1),(1,-1),(-1,1),(1,1)]+([(0,-1)] if minder>1 else [])
    for sx,sy in ks: P.append(torna(ad+'-ayak',pr,ahs,(sx*(w/2-.10),sy*.30,0),18))
    return tekle(ad,P) if birles else P
if __name__=='__main__':
    temizle(); C='/private/tmp/claude-501/s/200870768992/scratchpad/'
    import time; t=time.time()
    a=koltuk('berjer',.92,kadife('sari','#dc9c12','#f3b822')); b=koltuk('kanepe',2.05,kadife('kirmizi','#940f20','#b51a2c'),2,False,.34,.13); a.location.x=-1.05; b.location.x=.75
    print('SURE',time.time()-t,len(a.data.polygons),len(b.data.polygons)); kare(C+'koltuk1.jpg',(.6,-4.6,2.0),(.05,0,.5),50,(1200,700),64); print('SURE',time.time()-t)

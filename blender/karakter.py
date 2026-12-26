"""Nakliyeci: tombul çizgi film oranı (yaklaşık 4,3 kafa), 1,72 m. Kollar hafif açık, önü -Y. Her parça ayrı yontulur, renk sınırları keskin kalır."""
from kutuphane import *
# --- iskelet noktaları (sağ taraf x>0 ayna) ---
E_={'kalca':(0,.0,.80),'bel':(0,.005,.92),'gogus':(0,.01,1.10),'boyun':(0,.012,1.315),'bas':(0,-.005,1.38),'tepe':(0,-.01,1.72),
    'omuz':(.205,.012,1.245),'dirsek':(.365,.022,1.035),'bilek':(.485,-.02,.845),'el':(.545,-.045,.755),
    'kbas':(.105,.005,.775),'diz':(.125,-.012,.435),'ayak':(.135,.018,.105),'parmak':(.145,-.13,.045)}
def ayna(p): return (np.abs(p[0]),p[1],p[2])
def kafa_sdf(p):
    s=ayna(p); d=elips(p,(0,-.010,1.525),(.150,.152,.165))
    d=yb(d,elips(p,(0,-.045,1.440),(.118,.105,.080)),.05)                       # çene
    d=yb(d,elips(s,(.062,-.112,1.478),(.040,.030,.034)),.03)                    # yanak
    d=yb(d,elips(p,(0,-.165,1.505),(.034,.036,.030)),.018)                      # burun
    d=yb(d,kapsul(p,(0,-.135,1.555),(0,-.160,1.515),.016,.022),.02)
    k=elips(s,(.150,.004,1.505),(.020,.032,.042)); k=yc(k,elips(s,(.166,-.006,1.505),(.012,.018,.026)),.008); d=yb(d,k,.012)
    d=yc(d,elips(s,(.052,-.158,1.548),(.030,.018,.024)),.018)                   # göz çukuru
    return yb(d,kapsul(p,(0,.02,1.30),(0,.0,1.43),.066,.070),.03)
def govde_sdf(p,sis=0.):
    s=ayna(p); d=elips(p,(0,.0,1.130),(.212+sis,.142+sis,.215+sis)); d=yb(d,elips(p,(0,-.022,.955),(.196+sis,.150+sis,.150+sis)),.08)
    return yb(d,elips(s,(.150,.012,1.235),(.085+sis,.080+sis,.065+sis)),.05)
def kol_sdf(p,sis=0.):
    s=ayna(p); d=yb(kapsul(s,E_['omuz'],E_['dirsek'],.070+sis,.058+sis),kapsul(s,E_['dirsek'],(.452,-.008,.897),.058+sis,.052+sis),.03)
    t=(s[2]-f32(1.03)); return d-f32(.0045)*np.sin((s[0]*f32(-.6)+s[2])*f32(150))*np.exp(-((t)/f32(.075))**2)      # dirsek kıvrımı
def nakliyeci():
    ten=malzeme('ten','#d99a72',.55); sakal=malzeme('sakal','#3c2417',.8); kot=kot_mal(); gomlek=ekose(); yelek=malzeme('yelek','#f26a12',.62); serit=malzeme('serit','#dfe3d2',.35)
    deri=malzeme('deri','#8a5a2c',.6); eldiven=malzeme('eldiven','#c9a566',.75); bot=malzeme('bot','#6b4527',.6); taban=malzeme('taban','#2a211c',.8); kep=malzeme('kep','#4d5a63',.7); kepon=malzeme('kepon','#d8cdb4',.75); goz=malzeme('goz','#17120f',.12); ak=malzeme('ak','#ffffff',.2); metal=malzeme('celik','#9aa0a4',.3,1); pirinc=malzeme('pirinc','#c9973f',.28,1)
    P=[]; v=.0055
    P.append(yont('kafa',kafa_sdf,(-.2,-.22,1.27),(.2,.18,1.72),.0045,ten))
    def sak(p):                                                                 # sakal: çeneyi saran kabuk, ağız payı açık
        s=ayna(p); k=kafa_sdf(p)-f32(.0085); d=yk(k,elips(p,(0,-.070,1.432),(.150,.120,.082)),.012)
        d=yb(d,yk(k,kapsul(s,(.140,-.052,1.44),(.146,-.040,1.575),.034,.020),.01),.012)
        d=yc(d,elips(p,(0,-.175,1.458),(.034,.05,.011)),.008); return d
    P.append(yont('sakal',sak,(-.2,-.22,1.33),(.2,.12,1.62),.0045,sakal))
    def sac(p):                                                                 # ense ve şakak saçı
        s=ayna(p); k=kafa_sdf(p)-f32(.012)-f32(.0022)*np.sin(np.arctan2(p[0],p[1])*f32(34)); d=yk(k,elips(p,(0,.075,1.545),(.175,.125,.112)),.012)
        return yc(d,elips(s,(.160,-.004,1.500),(.045,.030,.044)),.010)
    P.append(yont('sac',sac,(-.2,-.1,1.40),(.2,.2,1.68),.0045,sakal))
    P.append(yont('biyik',lambda p:yb(kapsul(ayna(p),(.004,-.170,1.478),(.045,-.150,1.466),.0125,.007),kapsul(ayna(p),(0,-.168,1.478),(.01,-.168,1.478),.010),.008),(-.08,-.2,1.44),(.08,-.12,1.51),.003,sakal))
    P.append(yont('kas',lambda p:kapsul(ayna(p),(.028,-.156,1.588),(.082,-.134,1.580),.0100,.0068),(-.11,-.19,1.55),(.11,-.1,1.61),.003,sakal))
    for s in(-1,1):
        o=ag('goz',*_kure(16,12),goz); o.scale=(.0185,.011,.0235); o.location=(s*.052,-.1405,1.543); P.append(o)
        o=ag('isilti',*_kure(8,6),ak); o.scale=(.0055,.003,.0055); o.location=(s*.052+.006,-.1505,1.552); P.append(o)
    # kep
    def kp(p):
        d=elips(p,(0,.004,1.600),(.166,.172,.142)); d=yk(d,kutu(p,(0,.0,1.71),(.3,.3,.108),.01),.012); return d
    P.append(yont('kep',kp,(-.2,-.2,1.57),(.2,.2,1.75),.005,kep))
    P.append(yont('kep-on',lambda p:yk(kp(p)-f32(.0035),kutu(don(tasi(p,0,-.13,1.66),'x',-24),(0,0,0),(.082,.075,.085),.03),.006),(-.2,-.21,1.57),(.2,.02,1.76),.0045,kepon))
    def sip(p):
        q=don(tasi(p,0,-.135,1.618),'x',5); y=q[2]+f32(1.9)*q[0]**2                # siper: iki yana kıvrık
        a=L2(q[0]/f32(1.0),(q[1]+f32(.02))/f32(1.05))-f32(.142); return np.maximum(yk(a,np.abs(y)-f32(.0068),.006),q[1]-f32(.06))
    P.append(yont('siper',sip,(-.2,-.33,1.50),(.2,-.03,1.66),.0042,kep))
    P.append(torna('kep-dugme',[(0,.012),(.008,.010),(.013,.004),(.013,-.004)],kep,(0,.004,1.741),14))
    # gömlek + yaka
    P.append(yont('gomlek',lambda p:yb(yb(govde_sdf(p),kol_sdf(p),.045),simit(don(tasi(p,0,.004,1.325),'x',12),(0,0,0),.074,.020),.012),(-.52,-.2,.80),(.52,.2,1.37),.006,gomlek))
    P.append(yont('manset',lambda p:kapsul(ayna(p),(.436,-.003,.922),(.462,-.011,.882),.0605,.0595)-f32(.002),(-.56,-.1,.80),(.56,.09,1.0),.005,gomlek))
    # yelek
    def yel(p):
        s=ayna(p); d=govde_sdf(p,.020); d=yk(d,-(govde_sdf(p,.004)),.004)
        d=yc(d,kapsul(s,(.245,.012,1.190),(.40,.012,1.21),.108,.12),.012)          # kol oyuğu
        acik=kapsul(p,(0,-.20,1.38),(0,-.20,1.06),.150,.018); d=yc(d,acik,.012); d=yc(d,elips(p,(0,.0,1.36),(.105,.10,.10)),.01)
        d=np.maximum(d,f32(.872)-p[2]); return yc(d,kutu(p,(0,-.2,.95),(.0045,.12,.3),.002),.004)
    P.append(yont('yelek',yel,(-.27,-.2,.85),(.27,.2,1.36),.005,yelek))
    def ser(p):
        d=yk(yel(p)-f32(.0035),-yel(p),.001); a=np.minimum(np.abs(p[2]-f32(.955)),np.abs(p[2]-f32(1.055)))-f32(.021); return np.maximum(yel(p)-f32(.0035),a)
    P.append(yont('serit',ser,(-.27,-.2,.92),(.27,.2,1.09),.005,serit))
    # pantolon, kemer, çanta
    def pan(p):
        s=ayna(p); d=elips(p,(0,.004,.815),(.176,.138,.095)); d=yb(d,kapsul(s,E_['kbas'],E_['diz'],.098,.080),.05); d=yb(d,kapsul(s,E_['diz'],(.134,.012,.175),.079,.083),.03)
        d=d-f32(.0045)*np.sin((s[2]+s[1]*f32(.5))*f32(120))*(np.exp(-((s[2]-f32(.435))/f32(.055))**2)+np.exp(-((s[2]-f32(.185))/f32(.045))**2)); d=np.maximum(d,f32(.138)-p[2]); return yb(d,simit(s,(.134,.012,.152),.079,.0125),.006)
    P.append(yont('kot',pan,(-.26,-.2,.10),(.26,.2,.92),.006,kot))
    P.append(yont('kemer',lambda p:np.maximum(yb(elips(p,(0,.004,.815),(.176,.138,.095)),elips(p,(0,-.022,.955),(.196,.150,.150)),.08)-f32(.013),np.abs(p[2]-f32(.862))-f32(.021)),(-.24,-.2,.82),(.24,.2,.9),.0045,deri))
    P.append(kutu_ag('toka',(0,-.172,.862),(.027,.007,.021),pirinc,.005))
    for s,g in((1,.052),(-1,.060)):
        P.append(yont('canta',lambda p,s=s,g=g:yc(kutu(p,(s*.198,-.03,.775),(.040,g+.012,.080),.022),kutu(p,(s*.198,-.03,.86),(.026,g-.004,.045),.012),.006),(s*.198-.07,-.13,.67),(s*.198+.07,.07,.88),.0045,deri))
        P.append(yont('kapak',lambda p,s=s,g=g:kutu(p,(s*.243,-.03,.79),(.010,g*.7,.030),.008),(s*.243-.03,-.13,.74),(s*.243+.03,.07,.85),.004,deri))
    P.append(torna('cekic-sap',[(0,0),(.011,.002),(.010,.10),(.012,.16),(0,.162)],malzeme('sap','#b9793a',.5),(.200,-.055,.76),12,(.05,-.10,1))); P.append(kutu_ag('cekic-bas',(.209,-.072,.925),(.013,.045,.014),metal,.005))
    P.append(torna('tornavida',[(0,0),(.010,.002),(.012,.05),(.007,.075),(0,.076)],malzeme('kirmizi-sap','#c22a20',.35),(-.197,-.055,.82),12)); P.append(torna('kalem',[(0,0),(.006,.0),(.006,.08),(0,.095)],malzeme('sari-kalem','#f0b41e',.4),(-.197,-.005,.82),8))
    # eldiven: tombul dört parmak
    def eld(p):
        s=ayna(p); a=np.array(E_['bilek']); e=np.array(E_['el']); yon=(e-a)/np.linalg.norm(e-a); yan=np.array([0,-1.,0]); yan=yan-yon*(yan@yon); yan/=np.linalg.norm(yan); ust=np.cross(yon,yan)
        d=kapsul(s,tuple(a-yon*.035),tuple(a+yon*.01),.0600,.050); d=yb(d,kapsul(s,tuple(a+yon*.035),tuple(a+yon*.075),.050,.048),.03)
        d=np.minimum(d,simit_yon(s,a-yon*.030,yon,.056,.0125))
        for i,k in enumerate((-.036,-.012,.012,.035)):
            b=a+yon*.085+yan*k*1.02; u=(.052,.064,.060,.046)[3-i]; c=b+yon*u*.55-ust*.004; t=b+yon*u-ust*.022*1.0
            f=yb(kapsul(s,tuple(b),tuple(c),.0205,.0195),kapsul(s,tuple(c),tuple(t),.0195,.0165),.006); d=yb(d,f,.010)
        b=a+yon*.028+yan*.045; d=yb(d,yb(kapsul(s,tuple(b),tuple(b+yon*.030+yan*.028),.021,.020),kapsul(s,tuple(b+yon*.030+yan*.028),tuple(b+yon*.066+yan*.032),.020,.0165),.008),.018)
        return d
    P.append(yont('eldiven',eld,(-.66,-.18,.63),(.66,.10,.94),.0045,eldiven))
    # bot
    def bt(p):
        s=ayna(p); d=kapsul(s,(.135,.020,.090),(.134,.014,.185),.070,.062); d=yb(d,elips(s,(.143,-.072,.062),(.071,.125,.060)),.05); d=np.maximum(d,f32(.022)-p[2])
        return yb(d,simit(s,(.134,.014,.186),.052,.014),.008)
    P.append(yont('bot',bt,(-.24,-.22,.01),(.24,.12,.23),.005,bot))
    P.append(yont('taban',lambda p:kutu_2b(ayna(p),(.143,-.050),(.078,.135),.074,.019,.018),(-.24,-.21,-.01),(.24,.12,.05),.005,taban))
    for k in range(3): P.append(yont('bagcik',lambda p,k=k:kapsul(ayna(p),(.110,-.052-.026*k,.146-.017*k),(.166,-.052-.026*k,.146-.017*k),.0068),(-.19,-.14,.09),(.19,-.03,.17),.003,malzeme('bag','#e3c480',.8)))
    return P
def simit_yon(p,m,n,R,r):
    q=tasi(p,*m); h=q[0]*f32(n[0])+q[1]*f32(n[1])+q[2]*f32(n[2]); u=np.sqrt(np.maximum(q[0]**2+q[1]**2+q[2]**2-h*h,0)); return L2(u-f32(R),h)-f32(r)
def kutu_2b(p,m,h,r,z,hz):
    qx,qy=np.abs(p[0]-f32(m[0]))-f32(h[0]-r),np.abs(p[1]-f32(m[1]))-f32(h[1]-r); d=L2(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-f32(r)
    return yk(d,np.abs(p[2]-f32(z))-f32(hz),.012)
def _kure(a,b):
    v=[(math.sin(math.pi*j/b)*math.cos(2*math.pi*i/a),math.sin(math.pi*j/b)*math.sin(2*math.pi*i/a),math.cos(math.pi*j/b)) for j in range(b+1) for i in range(a)]
    return v,[(j*a+i,(j+1)*a+i,(j+1)*a+(i+1)%a,j*a+(i+1)%a) for j in range(b) for i in range(a)]
def ekose():
    """Kareli gömlek: üst üste binen bantlar, gerçek ekose gibi."""
    m=bpy.data.materials.get('gomlek')
    if m: return m
    m=malzeme('gomlek','#7a3b22',.85); nt=m.node_tree; b=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord'); x=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'],x.inputs[0])
    def mat(op,a,c=None):
        n=nt.nodes.new('ShaderNodeMath'); n.operation=op
        for i,q in enumerate((a,c)):
            if q is None: continue
            if isinstance(q,(int,float)): n.inputs[i].default_value=q
            else: nt.links.new(q,n.inputs[i])
        return n.outputs[0]
    def bant(e,per,gen,kay=0): return mat('LESS_THAN',mat('PINGPONG',mat('ADD',e,kay+10),per/2),gen/2)
    ax=mat('ADD',x.outputs[0],mat('MULTIPLY',x.outputs[1],.9)); az=x.outputs[2]; r=nt.nodes.new('ShaderNodeRGB'); r.outputs[0].default_value=srgb('#a34a2a'); son=r.outputs[0]
    for e,per,gen,kay,rk,g in((ax,.085,.040,0,'#2f2a35',.55),(az,.085,.040,0,'#2f2a35',.55),(ax,.085,.0065,.0425,'#e8c98c',.75),(az,.085,.0065,.0425,'#e8c98c',.75)):
        mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; nt.links.new(mat('MULTIPLY',bant(e,per,gen,kay),g),mx.inputs[0]); nt.links.new(son,mx.inputs[6]); mx.inputs[7].default_value=srgb(rk); son=mx.outputs[2]
    nt.links.new(son,b.inputs['Base Color']); return m
def kot_mal():
    m=bpy.data.materials.get('kot')
    if m: return m
    m=malzeme('kot','#35557f',.8); nt=m.node_tree; b=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=7; n.inputs['Detail'].default_value=4
    nt.links.new(tc.outputs['Object'],n.inputs[0]); r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.70; r.color_ramp.elements[0].color=srgb('#2d4a72'); r.color_ramp.elements[1].color=srgb('#5a7fa8')
    nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); return m
if __name__=='__main__':
    import time; t=time.time(); temizle(); P=nakliyeci(); o=tekle('nakliyeci',P); print('SURE',time.time()-t,len(o.data.polygons))
    C='/private/tmp/claude-501/s/200870768992/scratchpad/'
    kopya=[]
    for i,a in enumerate((35,-90,180)):
        k=o.copy(); bpy.context.collection.objects.link(k); k.location.x=1.25*(i+1); k.rotation_euler.z=math.radians(a)
    kare(C+'adam1.jpg',(1.9,-6.4,1.35),(1.9,0,.86),55,(1300,640),32); print('SURE',time.time()-t)

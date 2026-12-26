// Nakliyeci: hareket + beden + kucaktaki eşya. İşler (kaldır, indir, salla, çivile) üreteç olarak sırayla yürür.
import * as T from 'three'
import { yum, sonum } from './govde.js'
import { yukseklik } from './tanim.js'
const V=(x,y,z)=>new T.Vector3(x,y,z), _v=V(0,0,0),_y=V(0,0,0),_b=V(0,0,0),_q=new T.Quaternion(),_m=new T.Matrix4(),_t=new T.Object3D()
export const aci=(a,b)=>((b-a+Math.PI*3)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI
// Sallanan eşyanın yana yatışı: gerçek eşya söner; acemi saklanan fazladan yalpalar (ek). Sayılar ortak karardan.
export function yalpaAci(e){ const y=e.yalpa; if(!y) return 0; const t=y.t; let a=y.A*Math.sin(2*Math.PI*2.2*t)*Math.exp(-y.k*t)*y.yon; for(const k of y.ek){ const u=(t-k.t)/k.s; if(u>0&&u<1) a+=k.A*Math.sin(Math.PI*2*u)*(1-u*.45)*k.yon } return a }
export class Tasiyici{
  constructor(kok,G,Y){ this.kok=kok; this.G=G; this.Y=Y; this.el={p:new T.Quaternion(),n:new T.Quaternion()}; this.D={comel:0,tut:0,kaldir:0,sX:0,sHx:0,sZ:0,sHz:0}; this.yuk=null; this.is=null; this.gir={x:0,z:0}; this.t=0; this.hO=0; this.poz=''; this.pozT=0; this.bakis=null; this.kokN=0; this.adimF=null; this.nisan=0; this.dt=.016; this.geril=0; this.sup=0; this.kirp=2; this.yz={ac:1,bx:0,by:0,k:0,e:0,f:0} }
  // yüz: kırpma, bakış, kaş. sup>0 şüphe
  ifade(dt,uz){ const y=this.yz; this.sup=Math.max(0,this.sup-dt); this.kirp-=dt; if(this.kirp<-.13) this.kirp=1.4+Math.random()*3.4; const kap=this.kirp<0?Math.sin(-this.kirp/.13*Math.PI):0, se=this.poz=='sevinc',su=this.sup>0||this.nisan>.1,yu=this.D.kaldir>.5; const k=sonum(13,dt), h=se?[1,.9,-.15,0]:uz>.1?[.72,.35,-.95,0]:su?[.70,-.55,.75,.75]:this.itme?[.62,-.5,.6,0]:yu?[.92,.1,.12,0]:[1,0,0,0]; this.ac=(this.ac??1)+(h[0]-(this.ac??1))*k; y.k+=(h[1]-y.k)*k; y.e+=(h[2]-y.e)*k; y.f+=(h[3]-y.f)*k; y.ac=this.ac*(1-kap*.95); const bx=Math.max(-1,Math.min(1,(this.bakis?.don??this.G.bas.don)*1.6+Math.sin(this.t*.7)*.25)); y.bx+=(bx-y.bx)*k; y.by+=((su?-.2:0)-y.by)*k; this.G.yuzCoz(y) }
  get x(){return this.Y.yer.x} get z(){return this.Y.yer.z} get mesgul(){return !!this.is}
  yerlestir(x,z,yon){ const Y=this.Y; Y.yer.set(x,yukseklik(z),z); Y.yon=yon; Y.hiz=Y.donHiz=0; Y.otur(); this.is=null; this.yuk=null; Object.assign(this.D,{comel:0,tut:0,kaldir:0,sX:0,sHx:0,sZ:0,sHz:0}); this.poz=''; this.nisan=0; this.geril=0; this.sup=0 }
  yap(g){ if(!this.is) this.is=g }
  *bekle(s,f){ let t=0; while(t<s){ t+=this.dt; f&&f(Math.min(1,t/s)); yield } }
  *don(h,s=1.6){ let t=0; const Y=this.Y; while(t<s){ t+=this.dt; const f=h==null?0:aci(Y.yon,h); Y.donHiz+=(Math.max(-3.4,Math.min(3.4,f*6))-Y.donHiz)*sonum(12,this.dt); Y.hiz+=(0-Y.hiz)*sonum(10,this.dt); if(Math.abs(f)<.03&&Math.abs(Y.hiz)<.03) break; yield } Y.donHiz=0; Y.hiz=0 }
  // eşyanın kucaktaki açısı: bakışımlı eşyalarda en yakın dönüş seçilir
  yukYon(e){ const n=e.tanim, h=this.Y.yon+n.don; if(n.sim===0) return this.Y.yon+aci(this.Y.yon,e.yon); if(n.sim==2){ return Math.abs(aci(e.yon,h))<Math.PI/2?h:h+Math.PI } return h }
  *kaldir(e,bitti){ const Y=this.Y,D=this.D,n=e.tanim; yield* this.don(Math.atan2(e.x-Y.yer.x,e.z-Y.yer.z),.7); this.yuk=e; e.tasiyan=this; const x0=Y.yer.x,z0=Y.yer.z,dx=Math.sin(Y.yon),dz=Math.cos(Y.yon),x1=e.x-dx*n.il,z1=e.z-dz*n.il,a0=e.yon,fark=aci(a0,this.yukYon(e)),k0=D.comel; e.tasYon=fark+a0-Y.yon
    yield* this.bekle(.36,t=>{ const u=yum(0,1,t); Y.yer.x=x0+(x1-x0)*u; Y.yer.z=z0+(z1-z0)*u; Y.hiz=0; D.comel=k0+(1-k0)*u; D.tut=yum(.3,1,t); e.yon=a0+fark*u }); D.sHx=.5; yield* this.bekle(.44,t=>{ D.kaldir=yum(0,1,t); D.comel=1-yum(.1,1,t)*.94 }); bitti&&bitti() }
  *indir(bitti){ const D=this.D,e=this.yuk; yield* this.bekle(.48,t=>{ D.comel=.06+.94*yum(0,.9,t); D.kaldir=1-yum(.05,1,t); this.Y.hiz*=.8 }); D.kaldir=0; this.yerdeBirak(e); bitti&&bitti(e); yield* this.bekle(.30,t=>{ D.tut=1-yum(0,.6,t); D.comel=1-yum(.05,1,t) }); D.tut=D.comel=0 }
  yerdeBirak(e){ if(!e) return; e.tasiyan=null; e.yalpa=null; this.yuk=null }
  *salla(yon,olay){ const e=this.yuk; if(!e) return; this.Y.hiz*=.3; this.itme=yon; e.yalpa={t:0,yon,A:e.A,k:e.k,ek:[]}; olay&&olay(yon); yield* this.bekle(1.2,()=>{ this.Y.hiz*=.86; this.Y.donHiz*=.8 }); this.itme=0; if(e.yalpa&&e.yalpa.t>1.1) e.yalpa=null }
  *civile(e,ates){ yield* this.don(Math.atan2(e.x-this.x,e.z-this.z),.6); this.hedef=e; yield* this.bekle(.25,t=>{ this.nisan=yum(0,1,t) }); this.tepme=1; ates&&ates(e); yield* this.bekle(.45); yield* this.bekle(.22,t=>{ this.nisan=1-t }); this.nisan=0; this.hedef=null }
  // serbest yürüyüş: gir = dünya yönünde istek (boyu 0..1)
  yuru(hizMax,donMax){ const Y=this.Y,g=this.gir,b=Math.min(1,Math.hypot(g.x,g.z)),dt=this.dt; if(b<.06){ Y.hiz+=(0-Y.hiz)*sonum(11,dt); Y.donHiz+=(0-Y.donHiz)*sonum(14,dt); return } let f=aci(Y.yon,Math.atan2(g.x,g.z)); if(Math.abs(f)>2.4){ this.donY=this.donY||Math.sign(f)||1; f=Math.abs(f)*this.donY } else this.donY=0   // tam arkaya dönerken yön kararsız kalmasın
    const w=Math.max(-donMax,Math.min(donMax,f*9)); Y.donHiz+=(w-Y.donHiz)*sonum(16,dt); const h=hizMax*b*Math.max(.05,Math.cos(Math.min(1.45,Math.abs(f)*.85))); Y.hiz+=(h-Y.hiz)*sonum(8,dt) }
  guncelle(dt,serbest){ this.dt=dt; this.t+=dt; const Y=this.Y,D=this.D; if(this.is){ if(this.is.next().done) this.is=null } else if(serbest){ const a=!!this.yuk; this.yuru(a?1.55:2.35,a?3.6:7) }
    const h=Y.hiz; Y.yon+=Y.donHiz*dt; Y.yer.x+=Math.sin(Y.yon)*h*dt; Y.yer.z+=Math.cos(Y.yon)*h*dt; Y.yer.y+=(yukseklik(Y.yer.z)-Y.yer.y)*sonum(20,dt); Y.agir=D.kaldir; const s0=[Y.a.p.t,Y.a.n.t]; Y.adim(dt); if(this.adimF&&((s0[0]<1&&Y.a.p.t>=1)||(s0[1]<1&&Y.a.n.t>=1))) this.adimF(D.kaldir) }
  // bütün hareketler bittikten (çarpışma dahil) sonra çağrılır
  ciz(){ const {Y,G:g,D,t}=this,dt=this.dt,h=Y.hiz,ort=Y.yerlestir(),c=D.comel,a=D.kaldir,yur=Math.min(1,Math.abs(h)/.9),sal=Math.max(Y.a.p.kalk,Y.a.n.kalk),e=this.yuk, sn=Math.sin(Y.yon),cs=Math.cos(Y.yon); if(this.poz) this.pozT+=dt; else this.pozT=0
    const zip=this.poz=='sevinc'?Math.abs(Math.sin(this.pozT*6.2))*.10:0, uz=this.poz=='uzgun'?yum(0,.6,this.pozT):0, it=this.itme?Math.sin(Math.min(1,(e?.yalpa?.t??1)/.28)*Math.PI)*this.itme:this.geril, nef=Math.sin(t*1.9)*.006
    g.pel.x+=((ort*.36)-g.pel.x)*sonum(9,dt); g.pel.y+=((-.035-.020*a-.30*c+sal*.30*yur-.05*uz)-g.pel.y)*sonum(18,dt); g.pel.z+=((-.10*c-.035*a)-g.pel.z)*sonum(10,dt); g.pel.yat=(Y.a.p.kalk-Y.a.n.kalk)*.55; g.pel.egim=.10*c+.05*yur*(1-a); g.pel.don=((Y.a.p.p.x-Y.a.n.p.x)*sn+(Y.a.p.p.z-Y.a.n.p.z)*cs)*-.22
    g.bel.egim=.42*c-.07*a*(1-c)+.03*yur+.16*uz; g.bel.yat=-g.pel.yat*.6+it*.06; g.bel.don=-g.pel.don*.8-it*.05; g.gog.egim=.46*c-.06*a*(1-c)+nef+.20*uz-.10*(zip>0?1:0); g.gog.yat=-g.pel.yat*.5+it*.08; g.gog.don=-g.pel.don*.9-this.nisan*.35
    let hx=-.55*c+.02+.30*uz,hy=.10*Math.sin(t*.8),hyat=0; if(e&&a>.5){ const buyuk=e.tur!='koli'; hy=.42*Math.sin(t*.9)*.35+(buyuk?.30:.05); hyat=buyuk?-.17:0 } if(this.bakis){ hy=Math.max(-1.1,Math.min(1.1,this.bakis.don)); hx=this.bakis.egim||0; hyat=this.bakis.yat||0 } if(uz) hy=.28*Math.sin(this.pozT*5)*uz
    g.bas.egim+=(hx-g.bas.egim)*sonum(8,dt); g.bas.don+=(hy-g.bas.don)*sonum(7,dt); g.bas.yat+=(hyat-g.bas.yat)*sonum(7,dt)
    const iv=(h-this.hO)/Math.max(dt,.004); this.hO=h; const yx=-iv*.035*a,yz=Y.donHiz*-.07*a; D.sHx+=((yx-D.sX)*95-D.sHx*9)*dt; D.sX+=D.sHx*dt; D.sHz+=((yz+g.pel.yat*.9*a-D.sZ)*80-D.sHz*8)*dt; D.sZ+=D.sHz*dt
    this.ifade(dt,uz); this.kok.position.set(Y.yer.x,Y.yer.y+zip,Y.yer.z); this.kok.rotation.y=Y.yon; g.govdeCoz(); this.kok.updateMatrixWorld(true); _m.copy(this.kok.matrixWorld).invert()
    if(e){ const n=e.tanim,up=n.kal*a+g.pel.y*.8*a+.02*a,lx=g.pel.x*.8*a+it*.05,il=n.il-.015*a; e.x=Y.yer.x+lx*cs+il*sn; e.z=Y.yer.z-lx*sn+il*cs; e.y=Math.max(yukseklik(e.z)*(1-a),Y.yer.y*a+up); e.rx=n.egim*a+D.sX*a; e.rz=D.sZ*a+yalpaAci(e); if(a>0) e.yon=Y.yon+e.tasYon; _t.position.set(e.x,e.y,e.z); _t.rotation.set(e.rx,Y.yon,e.rz,'YXZ'); _t.updateMatrixWorld(true) }
    for(const s of['p','n']){ const i=s=='p'?1:-1,k=g.el[s],om=g.omuz(s,_b),of=Y.a[s=='p'?'n':'p'],ol=Y.a[s],sw=yur*(1-a)*((of.p.x-ol.p.x)*sn+(of.p.z-ol.p.z)*cs)*.62; const E=this.el[s]
      k.h.set(om.x+i*(.085+.03*c),om.y-.485+Math.abs(sw)*.12,om.z+.05+sw+.10*c); g.elYon(s,_y.set(i*.10,-1,.16+sw*1.2).normalize(),_v.set(-i*.25,.1,1),E); k.d.copy(E); k.kutup.set(i*.35,-.25,-1)
      if(this.poz=='sevinc'){ k.h.set(om.x+i*.17,om.y+.44+.03*Math.sin(this.pozT*12+i),om.z+.10); g.elYon(s,_y.set(i*.2,1,.1).normalize(),_v.set(-i,.1,.2),_q); k.d.copy(_q); k.kutup.set(i,-.1,-.3) }
      if(this.poz=='uzgun'&&s=='n'){ k.h.lerp(_v.set(.02,1.36-.10*uz,.31),uz); g.elYon(s,_y.set(.52,.84,.12).normalize(),_v.set(1,.1,.1),_q); k.d.slerp(_q,uz); k.kutup.set(-.8,-.8,.1) }
      if(this.nisan>0&&s=='n'){ k.h.lerp(_v.set(-.10,1.16+(this.tepme||0)*.05,.50-(this.tepme||0)*.10),this.nisan); g.elYon(s,_y.set(.06,-.06,1).normalize(),_v.set(.1,1,0),_q); k.d.slerp(_q,this.nisan); k.kutup.set(-.7,-.7,-.2) }
      if(D.tut>0&&e){ const n=e.tanim,u=(s=='n'&&n.tut2)||n.tut,w=D.tut; _v.set(i*u[0],u[1],u[2]).applyMatrix4(_t.matrixWorld).applyMatrix4(_m); k.h.lerp(_v,w); if(n.alttan) g.elYon(s,_y.set(-i*.55,-.10,1).normalize(),_v.set(i*.9,.25,.1),_q); else if(n.tut2) g.elYon(s,_y.set(-i*.9,.05,.6).normalize(),_v.set(0,1,.1),_q); else g.elYon(s,_y.set(-i*.22,-.12-.25*c,1).normalize(),_v.set(-i*.25,1,.1),_q); k.d.slerp(_q,w); k.kutup.lerp(_v.set(i*.75,-.65,-.25),w) } }
    this.tepme=Math.max(0,(this.tepme||0)-dt*5); g.coz() }
}

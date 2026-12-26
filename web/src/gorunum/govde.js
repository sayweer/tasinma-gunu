// Nakliyecinin iskeleti: her kare sıfırdan, model uzayında hesaplanır (Y yukarı, önü +Z). Ayaklar yere çakılı, eller koltuğa kilitli.
import * as T from 'three'
import { yukseklik } from '../cekirdek/oda.ts'
const v=()=>new T.Vector3(), V=(x,y,z)=>new T.Vector3(x,y,z), Q=()=>new T.Quaternion()
const _a=v(),_b=v(),_c=v(),_m=new T.Matrix4(),_q=Q(),_q2=Q()
export const yum=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
export const sonum=(k,dt)=>1-Math.exp(-k*dt)
function cerceve(yon,kutup,c){const x=_a.copy(yon).normalize(),z=_b.copy(kutup).addScaledVector(x,-kutup.dot(x)).normalize(),y=_c.crossVectors(z,x);return c.setFromRotationMatrix(_m.makeBasis(x,y,z))}
export class Govde{
  constructor(kok){ this.kok=kok; this.k={}; this.yuz={}; kok.updateMatrixWorld(true); const ters=kok.matrixWorld.clone().invert()
    kok.traverse(o=>{ if(o.isBone){ const m=ters.clone().multiply(o.matrixWorld),p=v(),q=Q(); m.decompose(p,q,v()); if(/^(goz|kas)[pn]$/.test(o.name)){ const t=q.clone().invert(); this.yuz[o.name]={b:o,p:o.position.clone(),q:o.quaternion.clone(),on:V(0,0,1).applyQuaternion(t),pt:o.parent.getWorldQuaternion(Q()).invert()}; return } this.k[o.name]={b:o,p0:p,q0:q,p:p.clone(),D:Q(),ust:o.parent&&o.parent.isBone?o.parent.name:null,pq:Q()} } })
    const ust=this.k.kalca.b.parent, m=ters.clone().multiply(ust.matrixWorld); this.ustQ=Q(); this.ustP=v(); m.decompose(this.ustP,this.ustQ,v()); this.ustQi=this.ustQ.clone().invert()
    this.lim={}; for(const s of['p','n']) for(const [a,b,c,kr] of[['ustkol','onkol','el',V(0,0,-1)],['uyluk','baldir','ayak',V(0,0,1)]]){ const A=this.k[a+s],B=this.k[b+s],C=this.k[c+s]; this.lim[a+s]={A,B,C,l1:A.p0.distanceTo(B.p0),l2:B.p0.distanceTo(C.p0),f1:cerceve(v().subVectors(B.p0,A.p0),kr,Q()).invert(),f2:cerceve(v().subVectors(C.p0,B.p0),kr,Q()).invert()} }
    this.pel={x:0,y:0,z:0,egim:0,yat:0,don:0}; this.bel={egim:0,yat:0,don:0}; this.gog={egim:0,yat:0,don:0}; this.bas={egim:0,yat:0,don:0}; this.el={p:{h:v(),kutup:V(.6,-.7,-.3),d:Q()},n:{h:v(),kutup:V(-.6,-.7,-.3),d:Q()}}; this.ay={p:{h:v(),d:Q()},n:{h:v(),d:Q()}} }
  _e(o,q){ return q.setFromEuler(_e0.set(o.egim,o.don,o.yat,'YXZ')) }
  govdeCoz(){ const k=this.k,p=this.pel; k.kalca.D.copy(this._e(p,_q)); k.kalca.p.copy(k.kalca.p0).add(_a.set(p.x,p.y,p.z))
    for(const [n,o] of[['bel',this.bel],['gogus',this.gog],['bas',this.bas]]){ const b=k[n],u=k[b.ust]; b.D.copy(u.D).multiply(this._e(o,_q)); b.p.subVectors(b.p0,u.p0).applyQuaternion(u.D).add(u.p) } }
  omuz(s,c){ const g=this.k.gogus,a=this.k['ustkol'+s]; return c.subVectors(a.p0,g.p0).applyQuaternion(g.D).add(g.p) }
  uzuv(ad,s,hedef,kutup,ucD){ const L=this.lim[ad+s],u=this.k[L.A.ust]; L.A.p.subVectors(L.A.p0,u.p0).applyQuaternion(u.D).add(u.p)
    const d=v().subVectors(hedef,L.A.p); let r=d.length(); const en=(L.l1+L.l2)*.9985; if(r>en){d.multiplyScalar(en/r);r=en} if(r<.12)r=.12
    const x=(L.l1*L.l1-L.l2*L.l2+r*r)/(2*r),h=Math.sqrt(Math.max(0,L.l1*L.l1-x*x)),e=d.clone().normalize(),kd=kutup.clone().addScaledVector(e,-kutup.dot(e)).normalize()
    L.B.p.copy(L.A.p).addScaledVector(e,x).addScaledVector(kd,h); L.C.p.copy(L.A.p).add(d)
    cerceve(_v1.subVectors(L.B.p,L.A.p),kutup,L.A.D).multiply(L.f1); cerceve(_v1.subVectors(L.C.p,L.B.p),kutup,L.B.D).multiply(L.f2); L.C.D.copy(ucD) }
  elYon(s,yon,bas,c){ const k=s=='p'?1:-1; return cerceve(yon,bas,c).multiply(cerceve(_v1.set(.06*k,-.09,.025),_v2.set(0,0,1),_q2).invert()) }
  yaz(){ for(const n in this.k){ const o=this.k[n]; o.pq.copy(o.D).multiply(o.q0) }
    for(const n in this.k){ const o=this.k[n]; if(o.ust){ const u=this.k[o.ust]; o.b.quaternion.copy(_q.copy(u.pq).invert()).multiply(o.pq); o.b.position.subVectors(o.p,u.p).applyQuaternion(_q) } else { o.b.quaternion.copy(this.ustQi).multiply(o.pq); o.b.position.copy(o.p).sub(this.ustP).applyQuaternion(this.ustQi) } } }
  // y: {ac: göz açıklığı, bx/by: bakış, k: kaş yüksekliği, e: kaş eğimi, f: tek kaş farkı}
  yuzCoz(y){ for(const s of['p','n']){ const i=s=='p'?1:-1,g=this.yuz['goz'+s],k=this.yuz['kas'+s]; if(!g||!k) return; g.b.scale.set(1+.10*(1-y.ac),Math.max(.07,y.ac),1); g.b.position.copy(g.p).add(_a.set(y.bx*.010,y.by*.008,-Math.abs(y.bx)*.002).applyQuaternion(g.pt)); k.b.position.copy(k.p).add(_a.set(0,(y.k+y.f*i)*.013,0).applyQuaternion(k.pt)); k.b.quaternion.copy(k.q).multiply(_q.setFromAxisAngle(k.on,i*y.e*.42)) } }
  coz(){ this.govdeCoz(); for(const s of['p','n']){ const e=this.el[s],a=this.ay[s]; this.uzuv('ustkol',s,e.h,e.kutup,e.d); this.uzuv('uyluk',s,a.h,_v2.set(s=='p'?.18:-.18,.05,1),a.d) } this.yaz() }
}
const _e0=new T.Euler(),_v1=v(),_v2=v()
// Dünya üzerinde yürüyüş: kök hareket eder, ayaklar bastığı yerde kalır, kaymaz.
export class Yuruyus{
  constructor(g){ this.g=g; this.yer=V(0,0,0); this.yon=0; this.hiz=0; this.donHiz=0; this.faz=0; this.a={}; for(const s of['p','n']){ this.a[s]={p:v(),y:0,bas:v(),hed:v(),yb:0,yh:0,t:1,kalk:0} } this.sag=0; this.agir=0; this.otur() }
  ayakYeri(s,ileri,c){ const x=(s=='p'?1:-1)*(.135+.02*this.agir),f=ileri,sn=Math.sin(this.yon),cs=Math.cos(this.yon); return c.set(this.yer.x+x*cs+f*sn,0,this.yer.z-x*sn+f*cs) }
  otur(){ for(const s of['p','n']){ const a=this.a[s]; this.ayakYeri(s,0,a.p); a.y=this.yon; a.t=1 } }
  adim(dt){ const h=this.hiz, yur=Math.abs(h)>.04||Math.abs(this.donHiz)>.25; const boy=.40+.30*Math.min(1,Math.abs(h)/1.1), tempo=Math.max(1.25,Math.abs(h)/boy)*(this.agir>.5?1.12:1); this.tempo=tempo
    const ap=this.a.p,an=this.a.n; const uz=s=>{this.ayakYeri(s,0,_v1);return _v1.distanceTo(this.a[s].p)+.25*Math.abs(((this.yon-this.a[s].y+Math.PI*3)%(Math.PI*2))-Math.PI)}
    if(ap.t>=1&&an.t>=1){ let s=null; if(yur) s=this.sira=='p'?'n':'p'; else { const u1=uz('p'),u2=uz('n'); if(Math.max(u1,u2)>.05) s=u1>u2?'p':'n' } if(s){ this.sira=s; const a=this.a[s]; a.t=0; a.bas.copy(a.p); a.yb=a.y } }
    for(const s of['p','n']){ const a=this.a[s]; if(a.t<1){ a.t=Math.min(1,a.t+dt*tempo*1.72); const kal=(1-a.t)/(tempo*1.72); this.yonT=this.yon; const y=this.yon; this.yon+=this.donHiz*(kal+.15); this.ayakYeri(s,h*kal+h*.27/Math.max(.8,tempo),a.hed); a.yh=this.yon; this.yon=y; const u=a.t*a.t*(3-2*a.t); a.p.lerpVectors(a.bas,a.hed,u); let d=((a.yh-a.yb+Math.PI*3)%(Math.PI*2))-Math.PI; a.y=a.yb+d*u; a.kalk=Math.sin(Math.PI*a.t)*(yur?.075+.03*this.agir:.04) } else a.kalk=0 } }
  yerlestir(crouch){ // dünya -> model uzayı
    const sn=Math.sin(this.yon),cs=Math.cos(this.yon); let ort=0; for(const s of['p','n']){ const a=this.a[s],m=this.g.ay[s],dx=a.p.x-this.yer.x,dz=a.p.z-this.yer.z; const x=dx*cs-dz*sn,z=dx*sn+dz*cs; const top=Math.max(0,-z-.05)*.55; const yk=yukseklik(a.p.z)-this.yer.y; m.h.set(x,.105+a.kalk+top*.55+yk,z+top*.25); const pit=a.t<1?(.55*Math.sin(Math.PI*Math.min(1,a.t*1.6))*(a.t<.62?1:0)-.28*yum(.6,.85,a.t)*(1-yum(.93,1,a.t))):top*1.7; m.d.setFromEuler(_e0.set(pit,a.y-this.yon,0,'YXZ')); ort+=x*(a.t<1?.15:1) }
    this.sag+=(ort-this.sag)*.16; return ort }
}

// İki cihaz arası bağ. Nakliyecinin cihazı elin hakemidir; koltuğun cihazı yalnız kendi hareketini ve dengesini yürütür.
import { Oyun } from './oyun.js'
import { Esya, carpis } from './esya.js'
import { TUR, sinirla } from './tanim.js'
import { aci } from './tasiyici.js'
import { sonum } from './govde.js'
export class Bag{
  constructor(kod,f){ this.kod=kod; this.f=f; this.bitti=false; this.ac() }
  // kilit ekranı, Wi-Fi sıçraması: aynı odaya kendiliğinden döner
  ac(){ const w=this.w=new WebSocket(`${location.protocol=='https:'?'wss':'ws'}://${location.host}/es?oda=${this.kod}`); w.onmessage=e=>{ let m; try{ m=JSON.parse(e.data) }catch{ return } if(m.t=='dolu') this.bitti=true; this.f(m) }; w.onclose=()=>{ if(this.w!==w||this.bitti) return; this.f({t:'koptu'}); setTimeout(()=>!this.bitti&&this.ac(),900) }; w.onerror=()=>{} }
  yolla(m){ if(this.w.readyState==1) this.w.send(JSON.stringify(m)) } kapat(){ this.bitti=true; this.w.onclose=null; this.w.close() } }
export const kodUret=()=>{ const h='ABCDEFGHJKLMNPRSTUVYZ23456789',b=crypto.getRandomValues(new Uint8Array(4)); return [...b].map(x=>h[x%h.length]).join('') }
const y3=x=>Math.round(x*1000)/1000
// ---- hakem cihazda, uzaktaki koltuk ----
export class UzakSaklanan{
  constructor(o,bag){ this.o=o; this.bag=bag; this.s=o.sahte; this.h=null; this.t=0; this.son=new Map(); this.tam=0; this.yeniden() }
  yeniden(){ const o=this.o,i=e=>o.L.indexOf(e); this.son.clear(); this.tam=-1; this.h=null; this.bag.yolla({t:'kur',L:o.L.map(e=>[e.tur,TUR[e.tur].gor.indexOf(e.gorAd),y3(e.x),y3(e.z),y3(e.yon),y3(e.A),e.k]),s:i(this.s),liste:o.liste.map(l=>l.tur)}) }
  al(m){ const s=this.s; if(m.t=='h'){ this.h=m; if(m.g!=s.gorAd&&TUR[m.u]?.gor.includes(m.g)&&!s.tasiyan){ s.kilik(m.u,TUR[m.u].gor.indexOf(m.g)); this.o.ol('kilik',s) } } if(m.t=='denge'&&s.yalpa){ s.tepkisiz=false; if(m.ek) s.yalpa.ek.push({...m.ek,t:s.yalpa.t+.01}) } }
  sallandi(){ this.bekle=.95 }
  adim(dt){ const o=this.o,s=this.s,n=o.nak,h=this.h; if(this.bekle>0) this.bekle-=dt; if(h&&!s.tasiyan&&!s.kamyonda&&!s.git){ const k=sonum(18,dt); if(Math.hypot(h.p[0]-s.x,h.p[1]-s.z)>1.5){ s.x=h.p[0]; s.z=h.p[1] } else { s.x+=(h.p[0]-s.x)*k; s.z+=(h.p[1]-s.z)*k } s.yon+=aci(s.yon,h.p[2])*k; s.yuruSes(h.p[3],dt) }
    this.t+=dt; if(this.t<.05) return; this.t=0; this.tam=(this.tam+1)%20; const E=[]; o.L.forEach((e,i)=>{ if(e===s&&!e.tasiyan&&!e.kamyonda) return; const a=[i,y3(e.x),y3(e.z),y3(e.yon),e.kamyonda?1:0,e.kirik?1:0],k=a.join(); if(this.tam==0||this.son.get(i)!=k){ this.son.set(i,k); if(!e.tasiyan) E.push(a) } })
    const D=n.D,Y=n.Y; this.bag.yolla({t:'s',u:s.tur,g:s.gorAd,z:y3(o.sure),c:o.civi,l:o.liste.map(l=>l.tamam?1:0),n:[y3(n.x),y3(n.z),y3(Y.yon),y3(Y.hiz),y3(Y.donHiz),y3(D.comel),y3(D.tut),y3(D.kaldir),y3(n.nisan),n.yuk?o.L.indexOf(n.yuk):-1,y3(n.yuk?.tasYon||0),n.itme||0],e:E}) }
  olay(ad,a,b){ if(['kalkiyor','kalkti','indi','salla','civi','kirildi','yuklendi','son'].includes(ad)) this.bag.yolla({t:'o',ad,i:a&&a.tanim?this.o.L.indexOf(a):-1,b,s:ad=='son'?a:undefined,k:ad=='son'&&this.s.kamyonda?[this.s.git?this.s.git.x:this.s.x,this.s.git?this.s.git.z:this.s.z,this.s.git?this.s.git.a:this.s.yon].map(y3):undefined}) } }
// ---- koltuğun cihazında, uzaktaki nakliyeci ----
export class UzakOyun extends Oyun{
  constructor(nak,ol,bag,k){ super(nak,'sak',ol,k); this.bag=bag; this.g=null; this.ta=0; this.basladi=true }
  al(m){ const L=this.L,n=this.nak; if(m.t=='s'){ if(this.bitti) return; const s=this.sahte; if(s.tasiyan&&m.g!=s.gorAd&&TUR[m.u]) s.kilik(m.u,TUR[m.u].gor.indexOf(m.g)); this.g=m; this.sure=m.z; if(m.c!=this.civi) this.civi=m.c; { let d=0; m.l.forEach((v,i)=>{ if(this.liste[i].tamam!=!!v){ this.liste[i].tamam=!!v; d=1 } }); if(d) this.ol('liste') } for(const [i,x,z,y,k,kr] of m.e){ const e=L[i]; if(!e) continue; e.hed={x,z,y}; if(k&&!e.kamyonda) e.kamyonda=true; if(kr&&!e.kirik) e.kirik=.001 } const e=m.n[9]>=0?L[m.n[9]]:null; if(n.yuk&&n.yuk!==e){ n.yuk.hed={x:n.yuk.x,z:n.yuk.z,y:n.yuk.yon}; n.yerdeBirak(n.yuk) } if(e&&n.yuk!==e){ n.yuk=e; e.tasiyan=n; e.hed=null } if(e) e.tasYon=m.n[10] }
    if(m.t=='o'){ const e=L[m.i]; if(m.ad=='salla'&&e){ n.itme=m.b; e.yalpa={t:0,yon:m.b,A:e.A,k:e.k,ek:[]}; e.tepkisiz=e===this.sahte } if(m.ad=='yuklendi'&&e){ e.kamyonda=true } if(m.ad=='son'){ if(m.s&&!this.bitti){ this.bitti=true; this.sonuc=m.s; if(m.k){ const s=this.sahte; s.kamyonda=true; s.git={x0:s.x,z0:s.z,a0:s.yon,x:m.k[0],z:m.k[1],a:m.k[2],t:0,s:.3} } this.ol('son',m.s) } return } this.ol(m.ad,e,m.b) } }
  adim(dt,gir){ const n=this.nak,s=this.sahte,g=this.g,Y=n.Y; this.zaman+=dt; s.kilikT=Math.max(0,(s.kilikT||0)-dt); if(this.bitti){ n.is=null; n.guncelle(dt,false); return } if(g){ const p=g.n,k=sonum(16,dt); if(Math.hypot(p[0]-Y.yer.x,p[1]-Y.yer.z)>1.6){ Y.yer.x=p[0]; Y.yer.z=p[1]; Y.yon=p[2]; Y.otur() } Y.yer.x+=(p[0]-Y.yer.x)*k; Y.yer.z+=(p[1]-Y.yer.z)*k; Y.yon+=aci(Y.yon,p[2])*k; Y.hiz=p[3]; Y.donHiz=p[4]; const D=n.D; D.comel+=(p[5]-D.comel)*k; D.tut+=(p[6]-D.tut)*k; D.kaldir+=(p[7]-D.kaldir)*k; n.nisan+=(p[8]-n.nisan)*k; n.itme=p[11] }
    n.is=null; const X=Y.yer.x,Z=Y.yer.z,A=Y.yon; n.guncelle(dt,false); Y.yer.x=X; Y.yer.z=Z; Y.yon=A
    for(const e of this.L){ if(e===s&&!e.kamyonda) continue; const h=e.hed; if(h&&!e.tasiyan){ const k=sonum(e.kamyonda?7:14,dt); e.x+=(h.x-e.x)*k; e.z+=(h.z-e.z)*k; e.yon+=aci(e.yon,h.y)*k } }
    if(!this.bitti&&!s.tasiyan&&!s.kamyonda){ s.yuru(gir.x*1.8,gir.z*1.8,dt); carpis(s,s.tanim.yar*.92,this.L.filter(e=>e!==s),dt,(x,z)=>{s.x=x;s.z=z},false); const u=Math.hypot(s.x-n.x,s.z-n.z),m=.27+s.tanim.yar*.9; if(u<m){ s.x=n.x+(s.x-n.x)/u*m; s.z=n.z+(s.z-n.z)/u*m } sinirla(s,s.tanim.yar*.9,false) }
    if(s.yalpa&&s.tepkisiz&&s.yalpa.t>.62){ s.tepkisiz=false; const ek={t:s.yalpa.t,s:.55,A:7*Math.PI/180,yon:s.yalpa.yon}; s.yalpa.ek.push(ek); this.ol('denge','gec'); this.bag.yolla({t:'denge',ek}) } if(s.yalpa&&s.yalpa.t>1.3) s.yalpa=null
    if(s.tasiyan) this.tasima+=Math.abs(Y.hiz)*dt; this.ta+=dt; if(this.ta>.05){ this.ta=0; this.bag.yolla({t:'h',p:[y3(s.x),y3(s.z),y3(s.yon),y3(s.hiz||0)],g:s.gorAd,u:s.tur}) } }
  dengele(yon){ const y=this.sahte.yalpa; if(!y||!this.sahte.tepkisiz) return; const n=y.ek.length; super.dengele(yon); this.bag.yolla({t:'denge',ek:y.ek.length>n?y.ek[n]:null}) } }

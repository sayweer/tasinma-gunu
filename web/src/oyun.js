// Bir elin kuralları. Çizim ve giriş bilmez; olayları dinleyiciye (ol) bildirir.
import { Esya, carpis } from './esya.js'
import { BotNakliyeci, BotSaklanan, gorur } from './botlar.js'
import { aci } from './tasiyici.js'
import { TUR, SABIT, YERLER, LISTE, EV, SURE, CIVI, KASA, KAPI_X, sinirla, disarida } from './tanim.js'
const uz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), kar=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a }
export class Oyun{
  // rol: 'nak' oyuncu nakliyeci, 'sak' oyuncu koltuk
  constructor(nak,rol,ol,kur,zor=0){ this.zor=zor; this.sure0=.46-.03*zor; this.nak=nak; this.rol=rol; this.ol=ol; this.sure=SURE; this.basladi=false; this.bitti=false; this.civi=CIVI; this.ceza=0; this.kasa=0; this.liste=(kur?kur.liste:LISTE()).map(t=>({tur:t,ad:TUR[t].ad,tamam:false})); this.L=[]; this.zaman=0; this.sarsim=0; this.tasima=0
    if(kur){ kur.L.forEach(([t,g,x,z,a,A,k],i)=>this.L.push(new Esya(t,x,z,a,g,{A,k,sahte:i==kur.s}))); this.sahte=this.L[kur.s]; nak.yerlestir(KAPI_X,2.35,Math.PI); nak.adimF=a=>ol('adim',a,nak); this.bot={adim(){}}; return }
    for(const [t,x,z,a] of SABIT) this.L.push(new Esya(t,x,z,a)); const y=kar([...YERLER]), T=EV
    for(const [t,g] of T){ const [x,z,a]=y.pop(); this.L.push(new Esya(t,x,z,a+(Math.random()-.5)*.3,g)) }
    for(const e of this.L) if(Math.random()<.25){ e.A=13*Math.PI/180; e.k=2.3 }                       // gevşek eşya: gerçek ama şüpheli sallanır
    const st=['berjer','berjer','koli','bitki'][Math.floor(Math.random()*4)], [sx,sz,sa]=y.pop(); this.sahte=new Esya(rol=='sak'?'berjer':st,sx,sz,sa,1,{sahte:true}); this.L.push(this.sahte)
    nak.yerlestir(KAPI_X,2.35,Math.PI); nak.adimF=a=>ol('adim',a,nak); this.bot=rol=='nak'?new BotSaklanan(this):new BotNakliyeci(this) }
  temizle(){ for(const e of this.L) e.sil(); this.L=[]; this.nak.yuk=null; this.nak.is=null }
  kalanTurler(){ return new Set(this.liste.filter(l=>!l.tamam).map(l=>l.tur)) }
  unlem(t){ this.ol('unlem',t) }
  // ---- nakliyecinin işleri ----
  yakin(){ const n=this.nak; let b=null,s=9; for(const e of this.L){ if(e.kamyonda||e.tasiyan||e.git) continue; const u=uz(n,e)-e.tanim.yar,f=Math.abs(aci(n.Y.yon,Math.atan2(e.x-n.x,e.z-n.z))); if(u<.95&&(f<1.25||u<.35)&&u+f*.35<s){ s=u+f*.35; b=e } } return b }
  nisanli(){ const n=this.nak; let b=null,s=9; for(const e of this.L){ if(e.kamyonda||e.tasiyan||e.kirik) continue; const u=uz(n,e),f=Math.abs(aci(n.Y.yon,Math.atan2(e.x-n.x,e.z-n.z))); if(u<4.6&&f<.75&&u*.25+f*2<s){ s=u*.25+f*2; b=e } } return b }
  ana(){ const n=this.nak; if(this.bitti||n.mesgul) return; if(n.yuk){ if(n.z>3.2){ this.ol('uyari','Burada bırakamazsın'); return } n.yap(n.indir(e=>this.ol('indi',e))); return } const e=this.yakin(); if(e){ this.basladi=true; this.ol('kalkiyor',e); n.yap(n.kaldir(e,()=>this.ol('kalkti',e))) } }
  salla(yon){ const n=this.nak,e=n.yuk; if(this.bitti||n.mesgul||!e||n.D.kaldir<.9) return; n.yap(n.salla(yon,()=>{ e.sonYalpa=e.yalpa; e.tepkisiz=e.sahte; this.ol('salla',e,yon); if(e.sahte&&this.bot.sallandi) this.bot.sallandi(yon) })) }
  civile(h){ const n=this.nak; if(this.bitti||n.mesgul||n.yuk) return; if(this.civi<1){ this.ol('uyari','Çivi kalmadı'); return } const e=h||this.nisanli(); if(!e){ this.ol('uyari','Önünde eşya yok'); return } n.yap(n.civile(e,()=>{ this.civi--; this.ol('civi',e,this.civi); if(e.sahte&&!e.kamyonda){ this.yakalandi=true; e.hiz=0; this.son('yakalandi') } else { e.kirik=.001; this.ceza+=100; this.basladi=true; this.sure=Math.max(1,this.sure-8); this.ol('kirildi',e) } })) }
  *yukle(e){ const n=this.nak; yield* n.indir(()=>{ const [x,z]=KASA[this.kasa%KASA.length]; this.kasa++; e.kamyonda=true; e.git={x0:e.x,z0:e.z,a0:e.yon,x,z,a:Math.round(e.yon/(Math.PI/2))*(Math.PI/2),t:0,s:.55}; const l=this.liste.find(l=>!l.tamam&&l.tur==e.tur); if(l) l.tamam=true; this.ol('yuklendi',e,this.liste.filter(l=>l.tamam).length); if(e.sahte) e.kacinci=this.liste.filter(l=>l.tamam).length }); this.bot.yuklendi&&this.bot.yuklendi(); if(this.liste.every(l=>l.tamam)){ yield* n.bekle(.5); this.son('liste') } }
  // ---- saklananın işleri ----
  dengele(yon){ const e=this.sahte,y=e.yalpa; if(!y&&this.niyetYon) this.erken=yon; if(!y||!e.tepkisiz) return; e.tepkisiz=false; if(yon!=-y.yon){ y.ek.push({t:y.t+.02,s:.6,A:11*Math.PI/180,yon:y.yon}); this.ol('denge','yanlis') } else if(y.t<=this.sure0) this.ol('denge','iyi'); else { y.ek.push({t:Math.max(.42,y.t),s:.55,A:5.5*Math.PI/180,yon:y.yon}); this.ol('denge','gec') } this.sure0=.46-.03*this.zor }
  kilik(tur,gor){ const e=this.sahte; if(this.bitti||e.tasiyan||e.kamyonda||(e.kilikT||0)>0||e.tur==tur&&gor==null) return; e.kilik(tur,gor??(Math.random()<.5?0:1)); e.kilikT=3; if(gorur(this.nak,e)) e.hiz=1.5; this.ol('kilik',e) }
  goruluyor(){ return !this.sahte.tasiyan&&gorur(this.nak,this.sahte) }
  adim(dt,gir){ const n=this.nak,s=this.sahte; this.zaman+=dt; if(!this.bitti){ if(!this.basladi&&this.zaman>7) this.basladi=true; if(this.rol=='sak') this.basladi=true; if(this.basladi){ const o=this.sure; this.sure=Math.max(0,this.sure-dt); if(this.sure<10&&Math.ceil(o)!=Math.ceil(this.sure)) this.ol('tik',Math.ceil(this.sure)); if(this.sure<=0) this.son('sure') } }
    s.kilikT=Math.max(0,(s.kilikT||0)-dt); if(!this.bitti){ if(this.rol=='nak'){ n.gir.x=gir.x; n.gir.z=gir.z; this.bot.adim(dt) } else { if(!s.tasiyan&&!s.kamyonda) s.yuru(gir.x*1.8,gir.z*1.8,dt); this.bot.adim(dt) } } else { n.gir.x=n.gir.z=0; if(!s.kamyonda) s.yuru(0,0,dt) }
    n.guncelle(dt,true); const P=n.Y.yer; if(this.fiz!==0){ if(n.z<3.3&&!n.mesgul) carpis(n,.27,this.L,dt,(x,z)=>{P.x=x;P.z=z}); if(!n.is||!n.D.comel||n.yuk) sinirla(P,.27,true)
      if(!s.tasiyan&&!s.kamyonda){ carpis(s,s.tanim.yar*.92,this.L,dt,(x,z)=>{s.x=x;s.z=z}); const u=Math.hypot(s.x-n.x,s.z-n.z),m=.27+s.tanim.yar*.9; if(u<m&&!n.mesgul){ s.x=n.x+(s.x-n.x)/u*m; s.z=n.z+(s.z-n.z)/u*m } sinirla(s,s.tanim.yar*.9,false) } }
    if(n.yuk&&n.z>6.45&&!n.mesgul&&!this.bitti){ if(this.kalanTurler().has(n.yuk.tur)) n.yap(this.yukle(n.yuk)); else { P.z=6.45; if(!(this.retT>0)){ this.retT=2.5; this.ol('uyari',n.yuk.tanim.ad+' listede yok') } } } this.retT=Math.max(0,(this.retT||0)-dt); if(!n.yuk&&n.z>6.9&&!n.mesgul) P.z=6.9
    // karşılık vermeyen oyuncunun fazladan yalpası
    if(!s.tasiyan) this.niyetYon=this.erken=0; else if(this.erken&&s.yalpa&&s.tepkisiz){ const y=this.erken; this.erken=0; this.dengele(y) }   // gerinmeyi okuyup erken davranan sayılır
    if(s.yalpa&&s.tepkisiz&&s.yalpa.t>this.sure0+.16&&!(this.bot.bekle>0)){ s.tepkisiz=false; s.yalpa.ek.push({t:s.yalpa.t,s:.55,A:7*Math.PI/180,yon:s.yalpa.yon}); this.sure0=.46-.03*this.zor; this.ol('denge','gec') }
    if(!this.bitti&&this.rol=='sak'&&!s.tasiyan&&!s.kamyonda&&this.goruluyor()) this.bakildi=(this.bakildi||0)+dt
    if(s.tasiyan) this.tasima+=Math.abs(n.Y.hiz)*dt
    if(s.kamyonda&&this.rol=='sak'&&!this.bitti&&(this.kamT=(this.kamT||0)+dt)>2.6) this.son('kacti') }   // oyuncu kamyondaysa beklemesin
  ciz(dt){ this.nak.ciz(); for(const e of this.L) e.ciz(dt) }
  son(neden){ if(this.bitti) return; this.bitti=true; const s=this.sahte,l=this.liste.every(l=>l.tamam),kac=s.kamyonda; this.sonuc={neden,liste:l,kacti:kac,yakalandi:!!this.yakalandi,nakKazandi:!!this.yakalandi||(l&&!kac),nasil:this.avNeden||'',metre:Math.max(1,Math.round(this.tasima)),bakis:Math.round(this.bakildi||0),kacinci:s.kacinci}; this.ol('son',this.sonuc) }
}

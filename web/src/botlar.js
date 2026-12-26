// Botlar yalnız bir insanın görebileceğini bilir: gizli kimliğe bakmazlar (bkz. gorur, bellek).
import { aci } from './tasiyici.js'
import { KAPI_X, YERLER, disarida } from './tanim.js'
const SALLA=.72                                                                 // her eşyayı sallama olasılığı
const R=Math.random, uz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function gorur(n,e){ if(n.z>3.35&&e.z<3.3){ if(Math.abs(aci(n.Y.yon,Math.PI))>.9||Math.abs(e.x-KAPI_X)>.5+(3.3-e.z)*.45) return false } const f=Math.abs(aci(n.Y.yon,Math.atan2(e.x-n.x,e.z-n.z))); return f<(n.yuk?.95:1.08)&&uz(n,e)<9 }
// engellerin yanından dolanan yön
export function yonel(p,h,L,r,haric){ let dx=h.x-p.x,dz=h.z-p.z; const u=Math.hypot(dx,dz)||1; dx/=u; dz/=u; let ax=dx,az=dz; for(const e of L){ if(e===haric||e.tasiyan||e.kamyonda) continue; const ex=e.x-p.x,ez=e.z-p.z,m=r+e.tanim.yar+.30,il=ex*dx+ez*dz,yn=ex*dz-ez*dx; if(il>-.1&&il<Math.min(u,1.5)&&Math.abs(yn)<m){ const g=(1-Math.abs(yn)/m)*(1.5-il)*1.5,s=yn>0?-1:1; ax+=dz*s*g; az+=-dx*s*g } } const b=Math.hypot(ax,az)||1; return {x:ax/b,z:az/b,u} }
export class BotNakliyeci{
  constructor(o){ this.o=o; this.n=o.nak; this.d='sec'; this.t=0; this.bellek=new Map(); this.supheli=new Set(); this.gorme=0; this.tik=0; this.son={x:0,z:0,t:0}; this.bek=1.6 }
  hedefSec(){ const o=this.o,k=o.kalanTurler(); const A=o.L.filter(e=>!e.kamyonda&&!e.tasiyan&&k.has(e.tur)).sort((a,b)=>uz(this.n,a)-uz(this.n,b)); return A.length?A[Math.min(A.length-1,R()<.62?0:1)]:null }
  git(h,dt,yakin=.12,hiz=1){ const n=this.n; let q=h; const ic=n.z<3.2,hic=h.z<3.2; if(ic!=hic||(!ic&&h.z>4)){ if(ic&&Math.abs(n.x-KAPI_X)>.22&&n.z<3.0) q={x:KAPI_X,z:2.55}; else if(!ic&&hic) q={x:KAPI_X,z:2.45}; else q={x:KAPI_X,z:h.z} } const y=yonel(n,q,this.o.L,.27,h.id!=null?h:null), acele=this.o.sure<15?1.2:1; const s=this.kac>0?(this.kac-=dt,this.kacY):1; n.gir.x=(y.x*(s==1?1:.4)+(s==1?0:y.z*s))*hiz*acele; n.gir.z=(y.z*(s==1?1:.4)-(s==1?0:y.x*s))*hiz*acele
    this.son.t+=dt; if(this.son.t>1){ if(Math.hypot(n.x-this.son.x,n.z-this.son.z)<.16){ this.kacN=(this.kacN||0)+1; this.kac=.45+.35*Math.min(4,this.kacN); this.kacY=!this.kacY||this.kacN<=1?(R()<.5?1.4:-1.4):-this.kacY } else this.kacN=Math.max(0,(this.kacN||0)-.34)   // takılınca taraf değiştirerek, giderek uzun dolanır
       this.son={x:n.x,z:n.z,t:0} } return Math.hypot(h.x-n.x,h.z-n.z)<yakin }
  adim(dt){ const o=this.o,n=this.n,s=o.sahte; this.t+=dt; n.gir.x=n.gir.z=0; n.bakis=null; if(this.d!='gerin') n.geril=0
    // gözü hep açık: kıpırdayan eşyayı görürse
    if(!s.tasiyan&&!s.kamyonda&&gorur(n,s)&&(s.hiz||0)>.35){ this.gorme+=dt*(uz(n,s)<3?2.6:1.5); if(this.gorme>.62-.07*o.zor&&this.d!='avla'&&o.civi>0){ this.d='avla'; this.av=s; o.avNeden='kipirdadi'; this.t=0; o.unlem('!') } else if(this.gorme>.15&&this.d!='avla') o.unlem('?') } else this.gorme=Math.max(0,this.gorme-dt*.35)
    if(n.mesgul) return; if(this.bek>0){ this.bek-=dt; return }
    if(this.d=='avla'){ if(n.yuk){ n.yap(n.indir()); return } const m=uz(n,this.av); if(this.av.kamyonda||this.av.tasiyan||o.civi<1||this.t>7){ this.d='sec'; return } if(m<2.4&&Math.abs(aci(n.Y.yon,Math.atan2(this.av.x-n.x,this.av.z-n.z)))<.6){ o.civile(this.av); this.d='sec'; this.bek=.5 } else this.git(this.av,dt,.1,1.1); return }
    if(this.d=='sec'){ this.h=this.hedefSec(); if(!this.h){ this.bek=.5; return } this.d='git'; this.t=0; return }
    if(this.d=='git'){ const h=this.h; if(h.kamyonda||h.tasiyan||this.t>12){ this.d='sec'; return } if(this.bellek.has(h.id)){ const b=this.bellek.get(h.id); if(Math.hypot(b.x-h.x,b.z-h.z)>.5&&gorur(n,h)){ this.supheli.add(h.id); this.bellek.delete(h.id) } } this.git(h,dt); if(uz(n,h)-h.tanim.yar<.62){ this.d='kapi'; this.t=0; this.salla=null; this.kez=0; o.ol('kalkiyor',h); n.yap(n.kaldir(h,()=>o.ol('kalkti',h))) } return }
    if(this.d=='geri'){ if(!n.yuk){ this.d='sec'; return } if(this.git({x:KAPI_X-.3,z:1.9},dt,.35)) n.yap(n.indir()); return }                       // kamyon kabul etmedi: eve geri koy
    if(this.d=='kapi'){ const e=n.yuk; if(!e){ this.d='sec'; return } if(o.retT>0){ this.d='geri'; o.unlem('?'); return } if(this.salla==null) this.salla=this.supheli.has(e.id)?1:(o.sure>12&&R()<SALLA+.05*o.zor?1:0)
      if(this.salla&&this.t>1.05&&n.z<2.9){ this.salla=0; this.kez++; this.bakS=e.yalpa=null; this.yonS=R()<.5?1:-1; this.gt=0; this.d='gerin'; if(e===s) o.niyetYon=this.yonS; o.ol('niyet',e,this.yonS); return } if(this.git({x:KAPI_X,z:7.2},dt)){} if(!this.yazdi&&n.z>3.3){ this.yazdi=1; this.bellek.clear(); for(const q of o.L.filter(a=>!a.tasiyan&&!a.kamyonda).sort(()=>R()-.5).slice(0,5)) this.bellek.set(q.id,{x:q.x,z:q.z}) } return }
    if(this.d=='gerin'){ this.gt+=dt; const u=Math.min(1,this.gt/.34); n.geril=-this.yonS*.75*Math.sin(u*Math.PI*.5); if(u>=1){ n.geril=0; o.salla(this.yonS); o.niyetYon=0; this.d='tart' } return }                 // sallamadan önce ters yana gerilir: dikkatli oyuncu yönü okur
    if(this.d=='tart'){ const e=n.yuk; if(!e){ this.d='sec'; return } const y=e.sonYalpa||{}; const pay=e.kirik?0:y.ek?.length?.80:y.A>.17?.30:.03; this.supheli.delete(e.id); if(R()<pay&&o.civi>0){ this.av=e; o.avNeden=y.ek?.length?'yalpa':''; this.d='avla'; this.t=0; o.unlem('?'); n.yap(n.indir()); this.bek=.12 } else { if(this.kez<2&&R()<(pay>.3?.5:.10*o.zor)) this.salla=1; this.d='kapi'; this.t=.4 } return }
    if(this.d=='don'){ this.yazdi=0; if(this.git({x:KAPI_X,z:2.3},dt,.4)||n.z<2.5){ this.d='sec'; this.bek=.25 } } }
  yuklendi(){ this.d='don'; this.t=0 } }
export class BotSaklanan{
  constructor(o){ this.o=o; this.s=o.sahte; this.bek=2.5; this.h=null; this.t=0 }
  sallandi(yon){ const g=.24+R()*(.34-.04*this.o.zor); this.tepki={g,yon:R()<.10-.02*this.o.zor?yon:-yon} }
  adim(dt){ const o=this.o,s=this.s,n=o.nak; if(s.tasiyan){ this.h=null; if(this.tepki&&s.yalpa&&s.yalpa.t>=this.tepki.g){ o.dengele(this.tepki.yon); this.tepki=null } return } if(s.kamyonda) return
    const gor=gorur(n,s), uzak=disarida(n.z)&&n.z>4.4, yakin=uz(n,s)<2.2; if(gor||yakin&&!uzak){ s.yuru(0,0,dt); this.bek=Math.max(this.bek,.35); return } this.bek-=dt; if(this.bek>0){ s.yuru(0,0,dt); return }
    if(!this.h){ const k=[...o.kalanTurler()]; if(!k.includes(s.tur)&&k.length||R()<.16){ if(k.length){ o.kilik(k[Math.floor(R()*k.length)]); this.bek=1.2+R(); return } } if(!uzak&&R()<.55){ this.bek=.8+R(); return }
      if(R()<.25){ const e=o.L.filter(a=>a!==s&&!a.kamyonda&&!a.tasiyan&&a.tanim.yar<.45&&uz(a,s)<2.4)[0]; if(e){ const u=uz(e,s)||1; this.h={x:e.x+(e.x-s.x)/u*.9,z:e.z+(e.z-s.z)/u*.9,it:e}; this.t=0 } }
      if(!this.h){ const bos=YERLER.filter(y=>o.L.every(e=>e===s||e.kamyonda||Math.hypot(e.x-y[0],e.z-y[1])>.8)); if(bos.length){ bos.sort((a,b)=>Math.hypot(a[0]-KAPI_X,a[1]-2.6)-Math.hypot(b[0]-KAPI_X,b[1]-2.6)); const y=bos[Math.floor(R()*Math.min(3,bos.length))]; this.h={x:y[0],z:y[1]}; this.t=0 } else this.bek=2 } }
    if(this.h){ this.t+=dt; const y=this.h.it?{x:(this.h.x-s.x),z:(this.h.z-s.z),u:uz(this.h,s)}:yonel(s,this.h,o.L,s.tanim.yar,s); const b=this.h.it?y.u||1:1; if(y.u<.12||this.t>(this.h.it?2.4:5)){ this.h=null; this.bek=1.4+R()*2.6; s.yuru(0,0,dt) } else s.yuru(y.x/b*1.6,y.z/b*1.6,dt) } }
}

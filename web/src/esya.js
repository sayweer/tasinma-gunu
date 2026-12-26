// Sahnedeki eşya örnekleri. Saklanan da bir eşyadır; tek farkı yürüyebilmesi ve kılık değiştirebilmesi.
import * as T from 'three'
import { S, yan, esya as kalip } from './dunya.js'
import { TUR, yukseklik, sinirla } from './tanim.js'
import { sonum, yum } from './govde.js'
let no=0
function gorsel(ad){ const g=kalip[ad].clone(true); g.visible=true; g.position.set(0,0,0); g.rotation.set(0,0,0); let z=null; g.traverse(o=>{ if(o.name=='golge'){ z=o; o.material=o.material.clone(); yan.gizle.push(o) } }); return {g,z} }
export class Esya{
  constructor(tur,x,z,yon,gor=0,o={}){ Object.assign(this,{id:no++,tur,tanim:TUR[tur],x,z,yon,y:0,rx:0,rz:0,A:8*Math.PI/180,k:3.5,yalpa:null,tasiyan:null,kamyonda:false,kirik:0,olc:1,hop:0,yk:0,ayS:0,ayR:0,sahte:false,tasYon:0,git:null},o); this.gorAd=TUR[tur].gor[gor%TUR[tur].gor.length]; this.v=gorsel(this.gorAd); S.add(this.v.g); this.ciz(.016) }
  sil(){ S.remove(this.v.g); const i=yan.gizle.indexOf(this.v.z); if(i>=0) yan.gizle.splice(i,1); this.v.z?.material.dispose() }
  kilik(tur,gor=0){ const g=TUR[tur].gor[gor%TUR[tur].gor.length]; if(g==this.gorAd) return; this.sil(); this.tur=tur; this.tanim=TUR[tur]; this.gorAd=g; this.v=gorsel(g); S.add(this.v.g); this.donus=.35 }
  ciz(dt){ const g=this.v.g,e=.085; if(this.yalpa) this.yalpa.t+=dt
    if(this.git){ const k=this.git; k.t=Math.min(1,k.t+dt/k.s); const u=yum(0,1,k.t); this.x=k.x0+(k.x-k.x0)*u; this.z=k.z0+(k.z-k.z0)*u; this.yon=k.a0+(k.a-k.a0)*u; if(k.t>=1) this.git=null }
    if(!this.tasiyan){ const y=yukseklik(this.z); this.y+=(y-this.y)*sonum(22,dt); this.rx*=1-sonum(14,dt); this.rz*=1-sonum(14,dt) }
    let s=1+.06*this.hop; if(this.donus>0){ this.donus-=dt; const u=1-this.donus/.35; s*=1+.28*Math.sin(u*Math.PI*2.5)*(1-u) } const kr=this.kirik?yum(0,.25,this.kirik+=dt):0
    g.position.set(this.x,this.y+this.yk+.045*this.hop+(this.ayS+this.ayR)*.030-kr*.03,this.z); g.rotation.set(this.rx-(this.ayS+this.ayR)*e*.7+kr*.10,this.yon,this.rz+(this.ayR-this.ayS)*e+kr*.17,'YXZ'); g.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s)); if(this.v.z) this.v.z.material.opacity=.78*Math.max(0,1-(g.position.y-yukseklik(this.z))*3.2) }
  // saklananın yürüyüşü: ayaklar sırayla kalkar, gövde hoplar
  yuruSes(h,dt){ this.hiz=h; const x=this.x,z=this.z,y=this.yon; this.yuru(h*Math.sin(y),h*Math.cos(y),dt); this.x=x; this.z=z; this.yon=y; this.hiz=h }
  yuru(vx,vz,dt){ const h=Math.hypot(vx,vz); this.hiz=(this.hiz||0)+(h-(this.hiz||0))*sonum(h>this.hiz?12:22,dt); if(h>.05){ this.x+=vx*dt; this.z+=vz*dt; const f=((Math.atan2(vx,vz)-this.yon+Math.PI*3)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI; this.yon+=f*sonum(5,dt); this.faz=(this.faz||0)+dt*13; const q=Math.sin(this.faz); this.ayS=Math.max(0,q); this.ayR=Math.max(0,-q); this.hop=Math.abs(Math.cos(this.faz))*.55 } else { const k=1-sonum(26,dt); this.ayS*=k; this.ayR*=k; this.hop*=k; if(this.hiz<.06) this.hiz=0 } }
}
// yürüyen (nakliyeci ya da saklanan) ile duran eşyalar: önce durdurur, itmeyi sürdürürse eşya kayar
export function carpis(kim,r,L,dt,yaz,iter=true){ for(const e of L){ if(e===kim||e.tasiyan||e.kamyonda||e.git) continue; const dx=e.x-kim.x,dz=e.z-kim.z,u=Math.hypot(dx,dz)||.001,m=r+e.tanim.yar*.94; if(u<m){ const nx=dx/u,nz=dz/u; kim.temas=kim.temas||{}; const t=kim.temas[e.id]=(kim.temas[e.id]||0)+dt*2; let it=0; if(iter&&t>.6){ const p={x:e.x+nx*.65*dt,z:e.z+nz*.65*dt}; sinirla(p,e.tanim.yar*.9,false); let bos=true; for(const o of L) if(o!==e&&o!==kim&&!o.tasiyan&&!o.kamyonda&&Math.hypot(o.x-p.x,o.z-p.z)<(o.tanim.yar+e.tanim.yar)*.86&&Math.hypot(o.x-p.x,o.z-p.z)<Math.hypot(o.x-e.x,o.z-e.z)) bos=false; if(bos){ it=.65*dt; e.x=p.x; e.z=p.z; e.itildi=1 } } yaz(kim.x-nx*(m-u)+nx*it,kim.z-nz*(m-u)+nz*it) } } if(kim.temas) for(const k in kim.temas){ kim.temas[k]-=dt; if(kim.temas[k]<=0) delete kim.temas[k] } }

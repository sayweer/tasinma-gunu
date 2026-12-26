// Dokunmatik, fare ve klavye girişi + ekran yazıları. Oyun kuralı bilmez; yalnız niyet üretir.
import { sesAc } from './ses.js'
const $=s=>document.querySelector(s)
export const gir={x:0,z:0,bakDX:0,bakDY:0,kaydir:null}, tus={}
const olay={}; export const uzerine=(ad,f)=>{olay[ad]=f}; const at=(ad,...a)=>olay[ad]&&olay[ad](...a)
const cub=$('#cubuk2'), top_=$('#topuz'); let sol=null, sag=null
const tv=$('#c'), YR=56
tv.addEventListener('pointerdown',e=>{ sesAc(); tv.setPointerCapture(e.pointerId); const fare=e.pointerType=='mouse', solda=!fare&&e.clientX<innerWidth*(olay.tekParmak&&olay.tekParmak()?1:.52); if(solda&&!sol){ sol={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),iz:[[performance.now(),e.clientX,e.clientY]]}; cub.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;opacity:1`; top_.style.transform='' } else if(!sag) sag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),iz:[[performance.now(),e.clientX,e.clientY]]} })
tv.addEventListener('pointermove',e=>{ if(sol&&e.pointerId==sol.id){ let dx=e.clientX-sol.x,dy=e.clientY-sol.y; const u=Math.hypot(dx,dy); if(u>YR){ sol.x+=dx*(1-YR/u); sol.y+=dy*(1-YR/u); dx*=YR/u; dy*=YR/u; cub.style.left=sol.x+'px'; cub.style.top=sol.y+'px' } top_.style.transform=`translate(${dx}px,${dy}px)`; gir.x=dx/YR; gir.z=dy/YR; kayma(sol,e) } else if(sag&&e.pointerId==sag.id){ gir.bakDX+=e.clientX-sag.x; gir.bakDY+=e.clientY-sag.y; sag.x=e.clientX; sag.y=e.clientY; kayma(sag,e) } })
// hızlı yatay kaydırma: sallama ya da denge
function kayma(p,e){ const t=performance.now(); p.iz=(p.iz||[]).filter(a=>t-a[0]<170); p.iz.push([t,e.clientX,e.clientY]); const a=p.iz[0],dx=e.clientX-a[1],dy=e.clientY-a[2]; if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5&&t-(p.son||0)>260){ p.son=t; p.iz=[]; at('kaydir',Math.sign(dx),p===sol) } }
const birak=e=>{ if(sol&&e.pointerId==sol.id){ sol=null; gir.x=gir.z=0; cub.style.opacity=0 } if(sag&&e.pointerId==sag.id) sag=null }; for(const n of['pointerup','pointercancel','lostpointercapture']) tv.addEventListener(n,birak)
const HAR={KeyW:'i',ArrowUp:'i',KeyS:'g',ArrowDown:'g',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'}
addEventListener('keydown',e=>{ if(e.metaKey||e.ctrlKey) return; sesAc(); const h=HAR[e.code]; if(h){ if(!tus[h]&&(h=='l'||h=='r')) at('yon',h=='r'?1:-1); tus[h]=1; e.preventDefault() } if(e.repeat) return; if(e.code=='Space'){ e.preventDefault(); at('ana') } if(e.code=='KeyQ') at('kaydir',-1); if(e.code=='KeyE') at('kaydir',1); if(e.code=='KeyF') at('civi'); if(/^Digit[1-3]$/.test(e.code)) at('kilik',+e.code[5]-1); if(e.code=='Escape') at('cik') })
addEventListener('keyup',e=>{ const h=HAR[e.code]; if(h) tus[h]=0 }); addEventListener('blur',()=>{ for(const k in tus) tus[k]=0; gir.x=gir.z=0; sol=sag=null; cub.style.opacity=0 })
export function istek(){ let x=gir.x+(tus.r?1:0)-(tus.l?1:0),z=gir.z+(tus.g?1:0)-(tus.i?1:0); const u=Math.hypot(x,z); if(u>1){x/=u;z/=u} return {x,z} }
for(const b of document.querySelectorAll('[data-is]')) b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); sesAc(); at(b.dataset.is,b.dataset.n==null?undefined:+b.dataset.n) })
for(const b of document.querySelectorAll('[data-is]')) b.addEventListener('keydown',e=>{ if(e.key=='Enter') at(b.dataset.is,b.dataset.n==null?undefined:+b.dataset.n) })
for(const n of['pointerup','touchend','click']) addEventListener(n,sesAc,{passive:true})                                                     // iOS sesi parmak kalkınca açar
// ---------- yazılar ----------
export const yaz=(id,t)=>{ const e=$('#'+id); if(e.textContent!==t) e.textContent=t }, goster=(id,v)=>{ $('#'+id).classList.toggle('yok',!v) }, etkin=(id,v)=>{ $('#'+id).toggleAttribute('data-kapali',!v) }
let ipT=0; export function ipucu(t,s=3){ const e=$('#ipucu'); e.textContent=t; e.classList.add('gor'); clearTimeout(ipT); if(s) ipT=setTimeout(()=>e.classList.remove('gor'),s*1000) } export const ipucuSil=()=>$('#ipucu').classList.remove('gor')
export function liste(L,resim){ $('#liste').innerHTML=L.map(o=>`<span class="es${o.tamam?' ok':''}" title="${o.ad}"><img src="${resim[o.tur]}" alt="${o.ad}"></span>`).join('') }
export function civiler(n,top){ $('#civiler').innerHTML=Array.from({length:top},(_,i)=>`<i class="${i<n?'':'bos'}"></i>`).join('') }

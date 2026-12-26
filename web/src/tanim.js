// Eşya türleri ve oda bilgisi. Uzunluklar metre, açılar radyan. Taşıma çerçevesi: +Z nakliyecinin ileri yönü.
const D=Math.PI/180
// yar: çarpışma yarıçapı · don: kucakta nakliyeciye göre dönüş · il: öne uzaklık · kal: kaldırma · egim: kendine yaslama · tut: [yan,yükseklik,ileri] (tut2: öbür el farklıysa)
export const TUR={
  berjer:{ad:'Koltuk',yar:.44,don:0,il:.60,kal:.33,egim:-.17,tut:[.495,.555,-.335],gor:['berjer','berjer2']},
  koli:{ad:'Koli',yar:.27,don:0,sim:2,il:.41,kal:.70,egim:-.06,tut:[.275,.07,-.03],alttan:1,gor:['koli']},
  bitki:{ad:'Bitki',yar:.24,don:0,sim:0,il:.42,kal:.42,egim:-.09,tut:[.265,.24,-.02],gor:['bitki']},
  lambader:{ad:'Lambader',yar:.20,don:0,sim:0,il:.33,kal:.17,egim:-.13,tut:[.045,.92,-.02],tut2:[.045,.68,-.02],gor:['lambader']},
  sehpa:{ad:'Sehpa',yar:.46,don:Math.PI/2,sim:2,il:.80,kal:.50,egim:-.05,tut:[.375,.33,-.40],gor:['sehpa']},
  saat:{ad:'Saat',yar:.31,don:0,il:.42,kal:.15,egim:-.20,tut:[.325,.70,-.06],gor:['saat']},
  sifonyer:{ad:'Şifonyer',yar:.44,don:Math.PI/2,sim:2,il:.80,kal:.35,egim:-.07,tut:[.285,.40,-.36],gor:['sifonyer']},
  kanepe:{ad:'Kanepe',yar:.72,don:Math.PI/2,sim:2,il:1.24,kal:.33,egim:-.09,tut:[.47,.47,-.84],gor:['kanepe']},
}
// yerleri değişmeyen büyükler: tür, x, z, açı
export const SABIT=[['kanepe',-.45,-1.45,0],['sehpa',-.55,.30,0],['saat',3.70,-2.55,-28*D],['sifonyer',3.76,-.55,-90*D],['lambader',-1.95,-1.95,0]]
export const YERLER=[[-2.85,.15,62*D],[2.25,-1.35,-35*D],[-2.75,2.25,125*D],[1.95,1.65,-150*D],[3.40,1.25,-95*D],[3.35,2.65,-135*D],[-3.35,-1.45,70*D],[1.05,2.72,178*D],[-1.45,2.70,165*D],[1.95,-2.35,-10*D],[1.55,.25,-90*D]]
export const BUYUK=['lambader','saat','sehpa','sifonyer','kanepe']
export const LISTE=()=>['berjer','koli','koli','bitki',BUYUK[Math.floor(Math.random()*5)]]         // her elde bir büyük eşya değişir
export const EV=[['berjer',0],['berjer',1],['berjer',0],['koli',0],['koli',0],['koli',0],['bitki',0],['bitki',0]]
export const SURE=100, CIVI=2, KAPI_X=-.10
// kamyon içi yerler
export const KASA=[[-.62,8.75],[.44,8.75],[-.60,7.90],[.42,7.90],[-.10,7.30],[-.1,8.3]]   // önü boş kalır: kaçak kapanışta oraya sıçrar
const ENGEL=[[-.95,1.85,-3.5,-2.36],[-3.75,-1.15,-3.5,-2.78]]                       // şömine, kitaplık
export const disarida=z=>z>3.55
export function yukseklik(z){ return z<3.93?0:z<6.35?.95*(z-3.93)/2.42:.967 }
// p'yi yürünebilir alana iter; disari=false ise odadan çıkamaz (koltuk kendi başına kamyona yürüyemez)
export function sinirla(p,r,disari=true){ const kap=Math.abs(p.x-KAPI_X)<.52
  if(p.z>3.30-r){ if(disari&&(p.z>3.34||kap)){ const g=p.z>6.5?.80:.40; p.x=Math.min(KAPI_X+g,Math.max(KAPI_X-g,p.x)); p.z=Math.min(p.z,8.2) } else p.z=3.30-r }
  if(p.z<3.34){ p.x=Math.min(4.06-r,Math.max(-3.98+r,p.x)); p.z=Math.max(-3.22+r,p.z); for(const [a,b,c,d] of ENGEL) if(p.x>a-r&&p.x<b+r&&p.z<d+r){ const u=[p.x-(a-r),b+r-p.x,d+r-p.z],m=Math.min(...u); if(m==u[2]) p.z=d+r; else if(m==u[0]) p.x=a-r; else p.x=b+r } }
  return p }

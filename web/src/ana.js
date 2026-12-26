import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { kutulu } from './malzeme.js'
import { Yansima } from './yansima.js'
import { Govde, Yuruyus, yum, sonum } from './govde.js'
const P=new URLSearchParams(location.search), $=s=>document.querySelector(s), tv=$('#c'), V=(x,y,z)=>new T.Vector3(x,y,z)
const R=new T.WebGLRenderer({canvas:tv,antialias:true,powerPreference:'high-performance',stencil:false}); window.__R=R
const gl=R.getContext(), ek=gl.getExtension('WEBGL_debug_renderer_info'), gpu=ek?gl.getParameter(ek.UNMASKED_RENDERER_WEBGL):''
const zayif=/Mali-(G5[0-9]|G3|T)|Adreno \(TM\) [3-6][01]\d|PowerVR|SwiftShader/i.test(gpu), dokun=matchMedia('(pointer:coarse)').matches
let kal=P.get('k')||(zayif?'dusuk':dokun?'orta':'yuksek'); const AY={dusuk:{pr:1.15,g:1024,an:2,nor:false},orta:{pr:2,g:2048,an:8,nor:true},yuksek:{pr:2,g:2048,an:12,nor:true}}[kal]
let pr=Math.min(devicePixelRatio||1,AY.pr); R.setPixelRatio(pr); R.toneMapping=T.CustomToneMapping; R.toneMappingExposure=+(P.get('poz')||1); R.shadowMap.enabled=true; R.shadowMap.type=T.PCFShadowMap
const S=new T.Scene(); S.background=new T.Color('#e9efd8'); const K=new T.PerspectiveCamera(50,1,.05,40)
// ---------- yükleme ----------
const yon=new T.LoadingManager(); yon.onProgress=(_,a,b)=>{$('#cubuk i').style.transform=`scaleX(${a/b})`}; yon.onError=u=>{$('#hata').textContent='Bir dosya yüklenemedi: '+u.split('/').pop()+'. Sayfayı yenile.'}
const gx=new GLTFLoader(yon).setMeshoptDecoder(MeshoptDecoder), tx=new T.TextureLoader(yon), taban='v/', glb=a=>gx.loadAsync(taban+a+'.glb').then(g=>g.scene)
const bekleyen=[], doku=(a,renkli,tekrar)=>{let c; bekleyen.push(new Promise(r=>c=r)); const t=tx.load(taban+a+'.webp',()=>c(),undefined,()=>c()); t.flipY=false; t.colorSpace=renkli?T.SRGBColorSpace:T.NoColorSpace; if(tekrar) t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=AY.an; return t}
const YER={kanepe:[-.45,-1.45,0],sehpa:[-.55,.30,0,.014],saat:[3.72,-2.95,-28],lambader:[-1.95,-1.75,0],bitki:[1.95,-2.45,20],sifonyer:[3.80,-.55,-90],berjer:[-2.85,.15,62],koli:[3.55,1.15,-12]}
const TUY={kanepe:.30,berjer:.26,berjer2:.40}
const yan=new Yansima(kal=='yuksek'?900:640); yan.acik=kal!='dusuk'&&P.get('yan')!='0'
const esya={}, golge={}, kor=new T.MeshBasicMaterial({color:new T.Color(3,.9,.2)})
function esyaKur(ad,g){ const k=new T.Group(); k.name=ad; g.traverse(o=>{ if(!o.isMesh) return; o.castShadow=true; o.receiveShadow=true
    if(/^isikli/.test(o.material.name)){ o.material=new T.MeshBasicMaterial({color:new T.Color(1.9,1.35,.72)}); o.castShadow=false; return }
    const orm=doku(ad+'-orm'), m=new T.MeshStandardMaterial({map:doku(ad+'-renk',true),roughnessMap:orm,metalnessMap:orm,aoMap:orm,roughness:1,metalness:1,envMapIntensity:1}); if(ad in TUY){ m.normalMap=doku(ad+'-nor'); m.normalScale.set(1,1) } o.material=kutulu(m,TUY[ad]||0) })
  k.add(g); let b=null; g.traverse(o=>{ if(o.userData&&o.userData.gw) b=o.userData }); if(b){ const z=new T.Mesh(new T.PlaneGeometry(b.gw,b.gh),new T.MeshBasicMaterial({color:'#1c0d05',alphaMap:doku(ad+'-golge'),transparent:true,opacity:.78,depthWrite:false})); z.material.alphaMap.flipY=true; z.rotation.x=-Math.PI/2; z.position.set(b.gx,.004,-b.gy); z.renderOrder=1; golge[ad]=z; yan.gizle.push(z); k.add(z); k.userData.b=b } esya[ad]=k; S.add(k); return k }
let adam,G,Y
async function kur(){
  const [ev,vk,ad,hdr,...es]=await Promise.all([glb('ev'),glb('vekil'),glb('nakliyeci'),new HDRLoader(yon).loadAsync(taban+'oda.hdr'),...['kanepe','sehpa','saat','lambader','bitki','sifonyer','berjer','koli','berjer2','hali'].map(a=>glb(a).then(g=>[a,g]))])
  hdr.mapping=T.EquirectangularReflectionMapping; const pm=new T.PMREMGenerator(R); S.environment=pm.fromEquirectangular(hdr).texture; hdr.dispose(); pm.dispose(); S.environmentIntensity=+(P.get('cev')||1)
  // ev: hazır ışık haritası + canlı güneş
  const isik=doku('ev-isik',true); isik.channel=1; isik.anisotropy=1; let M=4; ev.traverse(o=>{ if(o.userData.isikM) M=o.userData.isikM }); const L={lightMap:isik,lightMapIntensity:Math.PI*M}
  const E={ 'zemin-ahsap':()=>new T.MeshStandardMaterial({map:doku('zemin',true,true),roughnessMap:doku('zemin-puruz',false,true),roughness:.72,normalMap:AY.nor?doku('zemin-nor',false,true):null,normalScale:new T.Vector2(.55,.55),envMapIntensity:.85}),
    duvar:()=>new T.MeshStandardMaterial({map:doku('duvar',true,true),roughness:.92,normalMap:AY.nor?doku('duvar-nor',false,true):null,normalScale:new T.Vector2(.5,.5),envMapIntensity:.25}), 'ev-ahsap':()=>new T.MeshStandardMaterial({map:doku('ev-ahsap',true,true),roughness:.45,envMapIntensity:.6}),
    mat:()=>new T.MeshStandardMaterial({roughness:.88,vertexColors:true,envMapIntensity:.25}), parlak:()=>new T.MeshStandardMaterial({roughness:.42,vertexColors:true,envMapIntensity:.55}), metal:()=>new T.MeshStandardMaterial({roughness:.3,metalness:1,vertexColors:true}),
    tas:()=>new T.MeshStandardMaterial({roughness:.93,vertexColors:true,map:doku('duvar',true,true),normalMap:AY.nor?doku('duvar-nor',false,true):null,normalScale:new T.Vector2(1.6,1.6),envMapIntensity:.25}), kor:()=>kor, isikli:()=>new T.MeshBasicMaterial({color:new T.Color(1.9,1.35,.72)}), tablo0:()=>new T.MeshStandardMaterial({map:doku('tablo0',true),roughness:.55,envMapIntensity:.35}), tablo1:()=>new T.MeshStandardMaterial({map:doku('tablo1',true),roughness:.55,envMapIntensity:.35}) }
  ev.traverse(o=>{ if(!o.isMesh) return; const n=o.material.name.replace(/\.\d+$/,''), m=(E[n]||E.mat)(); m.name=n; if(!m.isMeshBasicMaterial){ Object.assign(m,{...L}); if(n=='metal'){m.lightMap=null} else m.userData.isik=1; kutulu(m) } o.material=m; o.receiveShadow=true; if(n=='metal'||n=='isikli') o.receiveShadow=false }); S.add(ev)
  // ışık haritasında yayınık ışık zaten var: çevre ışığının yayınık kısmı evde sayılmasın
  ev.traverse(o=>{ const m=o.material; if(m&&m.userData.isik){ const e=m.onBeforeCompile; m.onBeforeCompile=s=>{ e(s); s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>',T.ShaderChunk.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );','')).replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n if(vDun.z<-3.42){ reflectedLight.directDiffuse=vec3(0.); reflectedLight.directSpecular=vec3(0.); }') }; m.customProgramCacheKey=()=>'ev'; if(m.name=='zemin-ahsap'){ if(kal!='dusuk') yan.baglat(m); yan.gizle.push(o) } } })
  vk.traverse(o=>{ if(o.isMesh){ o.material=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide,shadowSide:T.DoubleSide}); o.castShadow=true; o.renderOrder=-5; o.frustumCulled=false } }); S.add(vk); const kap=new T.Mesh(new T.PlaneGeometry(1.5,2.6),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide})); kap.position.set(3,1.3,-3.43); kap.castShadow=true; S.add(kap)   // kemerin arkası: holden güneş sızmasın
  for(const [a,g] of es){ const k=a=='hali'?new T.Group():esyaKur(a,g); if(a=='hali'){ const t=doku('hali-renk',true); g.traverse(o=>{ if(o.isMesh){ const s=/sacak/.test(o.material.name); o.material=kutulu(new T.MeshStandardMaterial({map:s?null:t,color:s?'#d9c69e':'#fff',roughness:.96,envMapIntensity:1,side:T.DoubleSide}),.25); o.receiveShadow=true } }); k.add(g); k.position.set(-.35,.001,.45); S.add(k); esya.hali=k } }
  for(const a in YER){ const [x,z,d,y=0]=YER[a]; esya[a].position.set(x,y,z); esya[a].rotation.y=d*Math.PI/180 }
  // güneş
  const el=36*Math.PI/180,az=16*Math.PI/180,gd=V(Math.cos(el)*Math.cos(az),-Math.sin(el),Math.cos(el)*Math.sin(az)); const g=new T.DirectionalLight(new T.Color().setRGB(1,.86,.68),+(P.get('gun')||17)); g.position.copy(gd).multiplyScalar(-9).add(V(-.6,.9,.2)); g.target.position.set(-.6,.9,.2); g.castShadow=true; g.shadow.mapSize.set(AY.g,AY.g); Object.assign(g.shadow.camera,{left:-4.9,right:4.9,top:4.7,bottom:-3.6,near:1,far:18}); g.shadow.bias=-.0006; g.shadow.normalBias=.018; g.shadow.radius=2.2; S.add(g,g.target)
  disari(gd)
  // nakliyeci
  adam=new T.Group(); const orm=doku('nakliyeci-orm'); ad.traverse(o=>{ if(o.isMesh){ o.material=kutulu(new T.MeshStandardMaterial({map:doku('nakliyeci-renk',true),normalMap:doku('nakliyeci-nor'),roughnessMap:orm,metalnessMap:orm,aoMap:orm,roughness:1,metalness:1}),.22); o.castShadow=o.receiveShadow=true; o.frustumCulled=false } }); adam.add(ad); S.add(adam); G=new Govde(ad); Y=new Yuruyus(G)
  const ag=new T.Mesh(new T.CircleGeometry(.42,28).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=position.xz/.42;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=length(u);gl_FragColor=vec4(.10,.045,.018,.55*pow(1.-smoothstep(0.,1.,r),1.4));}'})); ag.position.y=.017; ag.renderOrder=1; yan.gizle.push(ag); adam.add(ag)
}
// ---------- pencere dışı, ışık huzmesi, toz ----------
const zaman={value:0}; let toz
function disari(gd){
  const b=doku('bahce',true); b.flipY=true; for(const z of[-1.2,1.1]){ const m=new T.Mesh(new T.PlaneGeometry(4.6,4.2),new T.MeshBasicMaterial({map:b,color:new T.Color(2.7,2.6,2.3)})); m.position.set(-5.5,1.7,z); m.rotation.y=Math.PI/2; S.add(m) }
  const hm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{zaman},vertexShader:'attribute vec2 u;varying vec2 w;varying vec3 p;void main(){w=u;vec4 d=modelMatrix*vec4(position,1.);p=d.xyz;gl_Position=projectionMatrix*viewMatrix*d;}',
    fragmentShader:'uniform float zaman;varying vec2 w;varying vec3 p;void main(){float k=smoothstep(0.,.16,w.x)*smoothstep(1.,.84,w.x);float c=.55+.45*smoothstep(.03,.06,abs(fract(w.x*2.)-.5));float t=.82+.18*sin(p.x*2.1+p.y*3.+zaman*.35);float a=k*c*t*pow(1.-w.y,1.5)*.085;gl_FragColor=vec4(vec3(1.,.80,.52)*a,1.);}'})
  for(const [a,c] of[[-1.85,-.55],[.45,1.75]]) for(let i=0;i<5;i++){ const h=.55+2.0*(i+.5)/5, n=h/.588, g=new T.BufferGeometry(), A=V(-4.18,h,a),B=V(-4.18,h,c),C=B.clone().addScaledVector(gd,n),D=A.clone().addScaledVector(gd,n); g.setAttribute('position',new T.Float32BufferAttribute([...A,...B,...C,...D],3)); g.setAttribute('u',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2)); g.setIndex([0,1,2,0,2,3]); const m=new T.Mesh(g,hm); m.renderOrder=8; yan.gizle.push(m); S.add(m) }
  const n=kal=='dusuk'?70:170, p=new Float32Array(n*3), f=new Float32Array(n); for(let i=0;i<n;i++){ const w=i%2, t=Math.random()*3.2,h=.5+Math.random()*2.1; p[i*3]=-4.1+gd.x*t; p[i*3+1]=Math.max(.05,h+gd.y*t); p[i*3+2]=(w?-1.75:.55)+Math.random()*1.1+gd.z*t; f[i]=Math.random() }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(p,3)); g.setAttribute('f',new T.BufferAttribute(f,1)); toz=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{zaman,b:{value:pr}},vertexShader:'attribute float f;uniform float zaman,b;varying float a;void main(){vec3 p=position;p+=vec3(sin(zaman*.13+f*40.),sin(zaman*.17+f*70.),cos(zaman*.11+f*90.))*.16;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;a=(.35+.65*sin(zaman*(.5+f)+f*30.))*.5;gl_PointSize=b*(5.+9.*f)/max(1.,-m.z)*1.3;}',fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.86,.62)*max(a,0.)*smoothstep(.5,.05,r),1.);}'})); toz.renderOrder=9; toz.frustumCulled=false; yan.gizle.push(toz); S.add(toz) }
// ---------- sahne: taşı, bırak, arkanı dön, koltuk kıpırdasın ----------
const D={comel:0,tut:0,kaldir:0,bakX:0,bakY:0,gizli:0,kip:0,kipT:0,sarsX:0,sarsHx:0,sarsZ:0,sarsHz:0,salla:0}; let kol, kolY=V(0,0,0), kolA=0, dt=.016; Object.assign(D,{ayS:0,ayR:0,ayHop:0,dona:0,kipA:0})
const aci=(a,b)=>((b-a+Math.PI*3)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI
function* bekle(s,f){ let t=0; while(t<s){ t+=dt; f&&f(Math.min(1,t/s)); yield } }
function* yuru(yol,hiz,son){ let i=0; const q=yol.map(p=>V(p[0],0,p[1])); while(true){ const h=q[i],dx=h.x-Y.yer.x,dz=h.z-Y.yer.z,u=Math.hypot(dx,dz),sonuncu=i==q.length-1; if(!sonuncu&&u<.42){i++;continue} const f=aci(Y.yon,Math.atan2(dx,dz)); if(sonuncu&&(u<.05||(u<.25&&Math.abs(f)>1.2))) break
    const w=Math.max(-2.3,Math.min(2.3,f*4)); Y.donHiz+=(w-Y.donHiz)*sonum(9,dt); const hh=hiz*Math.max(.12,1-Math.abs(f)*.95)*(sonuncu?Math.min(1,.18+u*1.6):1); Y.hiz+=(hh-Y.hiz)*sonum(5,dt); yield }
  yield* don(son) }
function* don(hedef){ let t=0; while(t<2.5){ t+=dt; const f=hedef==null?0:aci(Y.yon,hedef); Y.donHiz+=(Math.max(-2.6,Math.min(2.6,f*5))-Y.donHiz)*sonum(10,dt); Y.hiz+=(0-Y.hiz)*sonum(9,dt); if(Math.abs(f)<.03&&Math.abs(Y.hiz)<.03) break; yield } Y.donHiz=0; Y.hiz=0 }
function* al(){ kolA+=D.kipA||0; D.kipA=0; D.kip=0; const k0=D.comel; yield* bekle(.62,t=>{D.comel=k0+(1-k0)*yum(0,1,t); D.tut=yum(.35,1,t)}); yield* bekle(.16); yield* bekle(.85,t=>{D.kaldir=yum(0,1,t); D.comel=1-yum(.12,1,t)*.94}); D.sarsHx=.5 }
function* birak(){ yield* bekle(.8,t=>{D.comel=.06+.94*yum(0,.9,t); D.kaldir=1-yum(.08,1,t)}); D.kaldir=0; D.kip=0; yield* bekle(.14); yield* bekle(.55,t=>{D.tut=1-yum(0,.6,t); D.comel=1-yum(.1,1,t)}) }
const N={A:[-2.25,1.95,1.25],B:[2.35,1.15,1.05]}                                     // koltuğun iki yeri: x, z, baktığı yön
const arka=(n,u=.60)=>[n[0]-Math.sin(n[2])*u,n[1]-Math.cos(n[2])*u]
function* sahne(){ let yer='A'; const [x,z]=arka(N.A); kolY.set(N.A[0],0,N.A[1]); kolA=N.A[2]; Y.yer.set(x,0,z); Y.yon=N.A[2]; Y.otur(); yield* bekle(.5)
  while(true){ yield* al(); const o=yer=='A'?'B':'A', h=N[o], s=arka(h); D.gizli=1
    yield* yuru(yer=='A'?[[-1.4,2.25],[.1,2.15],[1.1,1.5],s]:[[2.75,2.0],[1.9,2.75],[.3,2.6],[-1.6,2.75],[-3.1,2.45],s],.92,h[2]); D.gizli=0; yield* birak(); yer=o
    // arkasını dönüp iki adım uzaklaşır; koltuk dayanamaz
    const uz=yer=='B'?[[1.2,1.75],[.15,2.05]]:[[-2.6,2.7],[-1.0,2.65],[-.2,2.4]]; yield* bekle(.25); yield* yuru(uz,1.0,null); yield* bekle(.35); D.kip=1; D.kipT=0; yield* bekle(1.5); D.dinle=1; yield* bekle(.55); const b=Math.atan2(kolY.x-Y.yer.x,kolY.z-Y.yer.z); D.kip=2; D.dinle=0; yield* don(b); D.supheli=1; yield* bekle(1.5); D.supheli=0; yield* bekle(.3)
    const t=arka(N[yer]); yield* yuru(yer=='B'?[[1.0,1.0],t]:[[-1.9,2.75],[-3.0,2.35],t],.95,N[yer][2]); D.kip=0 } }
const EL={p:{h:V(0,0,0),d:new T.Quaternion()},n:{h:V(0,0,0),d:new T.Quaternion()}}, _m=new T.Matrix4(), _v=V(0,0,0), _y=V(0,0,0), _b=V(0,0,0), _e=new T.Euler(), _q=new T.Quaternion()
let faz=0, sn, once=0, hizOnce=0
function canlandir(){
  sn.next(); const h=Y.hiz; Y.yon+=Y.donHiz*dt; Y.yer.x+=Math.sin(Y.yon)*h*dt; Y.yer.z+=Math.cos(Y.yon)*h*dt; Y.agir=D.kaldir; Y.adim(dt)
  const t=zaman.value, ort=Y.yerlestir(), g=G, c=D.comel, yur=Math.min(1,Math.abs(h)/.9), a=D.kaldir; const sal=Math.max(Y.a.p.kalk,Y.a.n.kalk)
  kor.color.setRGB(3,.9,.2).multiplyScalar(.75+.18*Math.sin(t*7.3)+.12*Math.sin(t*12.7+1)); const nef=Math.sin(t*1.9)*.006; g.pel.x+=((ort*.36)-g.pel.x)*sonum(9,dt); g.pel.y+=((-.035-.020*a-.30*c+sal*.30*yur)-g.pel.y)*sonum(18,dt); g.pel.z+=((-.10*c-.035*a)-g.pel.z)*sonum(10,dt); g.pel.yat=(Y.a.p.kalk-Y.a.n.kalk)*.55; g.pel.egim=.10*c+.05*yur*(1-a); g.pel.don=(Y.a.p.p.clone().sub(Y.a.n.p).dot(_v.set(Math.sin(Y.yon),0,Math.cos(Y.yon))))*-.22
  g.bel.egim=.42*c-.07*a*(1-c)+.03*yur; g.bel.yat=-g.pel.yat*.6; g.bel.don=-g.pel.don*.8; g.gog.egim=.46*c-.06*a*(1-c)+nef; g.gog.yat=-g.pel.yat*.5; g.gog.don=-g.pel.don*.9
  // baş: önünü görmek için koltuğun yanından bakar; şüphelenince koltuğa diker
  let hx=-.55*c+.02+(D.supheli?.16:0), hy=D.gizli?.42*Math.sin(t*.9)*.35+.30:0, hyat=D.gizli?-.17:0; if(D.dinle){ hy=.35; hx=-.05; hyat=.16 } if(D.supheli){ hyat=.20*Math.sin(t*2.2); hy=.12*Math.sin(t*1.1) } if(!D.gizli&&!D.supheli&&!D.dinle&&a<.1){ hy=.10*Math.sin(t*.8) }
  g.bas.egim+=(hx-g.bas.egim)*sonum(8,dt); g.bas.don+=(hy-g.bas.don)*sonum(7,dt); g.bas.yat+=(hyat-g.bas.yat)*sonum(7,dt)
  // koltuk: yaylı sallantı ile ağır durur
  const iv=(h-hizOnce)/Math.max(dt,.004); hizOnce=h; const yx=-iv*.035*a+(D.salla>0?Math.sin(t*26)*.9*D.salla:0), yz=Y.donHiz*-.10*a+(D.salla>0?Math.cos(t*23)*1.1*D.salla:0); D.salla=Math.max(0,D.salla-dt*1.3)
  D.sarsHx+=((yx-D.sarsX)*95-D.sarsHx*9)*dt; D.sarsX+=D.sarsHx*dt; D.sarsHz+=((yz+g.pel.yat*.9*a-D.sarsZ)*80-D.sarsHz*8)*dt; D.sarsZ+=D.sarsHz*dt
  const k=kol; if(a>0){ const up=.33*a+g.pel.y*.8*a+.02*a, il=.60-.015*a; _v.set(g.pel.x*.8*a,up,il); k.position.set(Y.yer.x+_v.x*Math.cos(Y.yon)+_v.z*Math.sin(Y.yon),Math.max(0,_v.y),Y.yer.z-_v.x*Math.sin(Y.yon)+_v.z*Math.cos(Y.yon)); k.rotation.set(-.17*a+D.sarsX*a,Y.yon,D.sarsZ*a,'YXZ'); kolY.copy(k.position).setY(0); kolA=Y.yon; k.scale.setScalar(1) }
  else { // koltuk yerde: kimse bakmıyorken ön ayakları sırayla kalkar; bakılınca bir ayak havada donar, sonra yavaşça iner
    let y=0,rz=D.salla>0?D.sarsZ:0,rx=D.salla>0?D.sarsX*.6:0,s=1,ry=0; if(D.kip==1){ D.kipT+=dt; const u=D.kipT, f=u*5.4, zarf=yum(0,.25,u), L=Math.max(0,Math.sin(f)),Z=Math.max(0,-Math.sin(f)); D.ayS=L*zarf; D.ayR=Z*zarf; D.ayHop=u>.62&&u<.98?Math.sin((u-.62)/.36*Math.PI):0; ry=.16*yum(.1,1.2,u); D.kipA=ry } else if(D.kip==2){ D.dona+=dt; const w=D.dona<1.15?1:Math.max(0,1-(D.dona-1.15)*1.6); D.ayS=.95*w; D.ayR=0; D.ayHop=0; ry=D.kipA||0 } else { D.ayS=D.ayR=D.ayHop=0; ry=D.kipA||0 }
    if(D.kip!=2) D.dona=0; const e=.085; rz+=(D.ayR-D.ayS)*e; rx+=-(D.ayS+D.ayR)*e*.75; y=.045*D.ayHop+(D.ayS+D.ayR)*.030; s=1+.05*D.ayHop; k.position.set(kolY.x,y,kolY.z); k.rotation.set(rx,kolA+ry,rz,'YXZ'); k.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s)) }
  golge.berjer2.material.opacity=.78*Math.max(0,1-k.position.y*3.2); golge.berjer2.position.y=.004-0*k.position.y
  // eller
  g.govdeCoz(); k.updateMatrixWorld(true); adam.position.copy(Y.yer); adam.rotation.y=Y.yon; adam.updateMatrixWorld(true); _m.copy(adam.matrixWorld).invert()
  for(const s of['p','n']){ const i=s=='p'?1:-1, e=g.el[s], om=g.omuz(s,_b), of=Y.a[s=='p'?'n':'p'], ol=Y.a[s], sw=yur*(1-a)*((of.p.x-ol.p.x)*Math.sin(Y.yon)+(of.p.z-ol.p.z)*Math.cos(Y.yon))*.62
    const bx=om.x+i*(.085+.03*c),by=om.y-.485+Math.abs(sw)*.12,bz=om.z+.05+sw+.10*c; let ey=_y.set(i*.10,-1,.16+sw*1.2).normalize(); G.elYon(s,ey,_v.set(-i*.25,.1,1),EL[s].d); e.h.set(bx,by,bz); e.d.copy(EL[s].d); e.kutup.set(i*.35,-.25,-1)
    if(D.supheli&&s=='n'){ const w=.8; e.h.lerp(_v.set(-.12,1.24,.235),w); G.elYon(s,_y.set(.55,.75,-.05).normalize(),_v.set(0,.3,1),_q); e.d.slerp(_q,w); e.kutup.set(-.8,-.8,-.1) } else if(D.supheli){ e.h.lerp(_v.set(.33,.93,.02),.9); G.elYon(s,_y.set(-.55,-.55,.35).normalize(),_v.set(0,.4,1),_q); e.d.slerp(_q,.9); e.kutup.set(1,.1,-.5) }
    if(D.tut>0){ const w=D.tut; _v.set(i*.495,.555,-.335).applyMatrix4(k.matrixWorld).applyMatrix4(_m); e.h.lerp(_v,w); G.elYon(s,_y.set(-i*.22,-.12-.25*c,1).normalize(),_v.set(-i*.25,1,.1),_q); e.d.slerp(_q,w); e.kutup.lerp(_v.set(i*.75,-.65,-.25),w) } }
  g.coz() }
// ---------- kamera ----------
let mod=P.get('kam')||'oda'; const kam={az:0,yu:0,haz:0,hyu:0,p:V(0,0,0),h:V(0,0,0),ilk:true}, _p=V(0,0,0), _h=V(0,0,0)
function kamera(t){ const o=innerWidth/innerHeight; kam.az+=(kam.haz-kam.az)*sonum(7,dt); kam.yu+=(kam.hyu-kam.yu)*sonum(7,dt); let f
  if(mod=='oda'){ const dik=o<1, d=dik?9.4:Math.min(8.2,6.1*Math.max(1,1.78/o)), az=.13+kam.az*.55+Math.sin(t*.11)*.03, el=(dik?.27:.25)+kam.yu*.35; _h.set(dik?.05:.0,dik?1.0:.93,dik?-.1:-.35); _p.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(d).add(_h); f=dik?48:41 }
  else if(mod=='ref'){ _p.set(1.15,2.25,3.05); _h.set(-.15,.95,-1.6); f=53.9 }
  else { const a=Y.yon+Math.PI+kam.az*2.6-.42, el=.27+kam.yu*.8, d=o<1?3.3:2.7; _h.set(Y.yer.x+Math.sin(Y.yon)*.45,1.02,Y.yer.z+Math.cos(Y.yon)*.45); _p.set(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el)).multiplyScalar(d).add(_h); _p.x=Math.max(-3.95,Math.min(3.95,_p.x)); _p.z=Math.max(-2.7,Math.min(4.6,_p.z)); f=o<1?58:52 }
  const k=kam.ilk?1:sonum(mod=='oda'?5:3.2,dt); kam.ilk=false; kam.p.lerp(_p,k); kam.h.lerp(_h,mod=='oda'?k:Math.min(1,k*1.7)); K.position.copy(kam.p); K.lookAt(kam.h); if(Math.abs(K.fov-f)>.01){ K.fov+=(f-K.fov)*k; K.updateProjectionMatrix() } }
let bas=null; tv.addEventListener('pointerdown',e=>{bas={x:e.clientX,y:e.clientY,a:kam.haz,b:kam.hyu,t:performance.now()}; tv.setPointerCapture(e.pointerId)}); tv.addEventListener('pointermove',e=>{ if(!bas) return; kam.haz=Math.max(-1,Math.min(1,bas.a-(e.clientX-bas.x)/innerWidth*2.2)); kam.hyu=Math.max(-.6,Math.min(1,bas.b+(e.clientY-bas.y)/innerHeight*1.8)) }); for(const n of['pointerup','pointercancel']) tv.addEventListener(n,()=>{bas=null})
$('#kam').onclick=()=>{ mod=mod=='oda'?'takip':'oda'; kam.haz=kam.hyu=0; $('#kam').textContent=mod=='oda'?'Nakliyeciyi izle':'Odaya dön' }; $('#salla').onclick=()=>{ D.salla=1 }
function boyut(){ R.setSize(innerWidth,innerHeight,false); K.aspect=innerWidth/innerHeight; K.updateProjectionMatrix() } addEventListener('resize',boyut); boyut()
// denetim: sahneyi ileri sarıp kareleri tek görselde toplar (yalnız ?kare ile)
function denetim(){ window.__serit=(bas,ara,n,kol_,w,h,kamf)=>{ const c=document.createElement('canvas'); c.width=kol_*w; c.height=Math.ceil(n/kol_)*h; const x=c.getContext('2d'); R.setPixelRatio(1); R.setSize(w,h,false); K.aspect=w/h; K.updateProjectionMatrix(); const ilerle=s=>{ for(let i=0;i<Math.round(s*60);i++){ dt=1/60; zaman.value+=dt; canlandir(); if(!kamf) kamera(zaman.value) } }; ilerle(bas); for(let i=0;i<n;i++){ if(i) ilerle(ara); if(kamf) kamf(K,Y,T,kol); else kamera(zaman.value); K.updateMatrixWorld(); yan.ciz(R,S,K); R.render(S,K); x.drawImage(tv,(i%kol_)*w,Math.floor(i/kol_)*h) } return c.toDataURL('image/jpeg',.9) } }
// ---------- döngü; yavaş cihazda çözünürlük kendiliğinden iner ----------
let top=0,say=0,son=0,yavas=0
function dongu(s){ requestAnimationFrame(dongu); const g=(s-son)/1000; son=s; if(document.hidden) return; dt=Math.min(.05,Math.max(.001,g)); zaman.value+=dt; canlandir(); kamera(zaman.value); yan.ciz(R,S,K); R.render(S,K); top+=g; say++
  if(top>=1){ const f=say/top; $('#olcu').textContent=`${Math.round(f)} kare/sn · ${kal}${pr<Math.min(devicePixelRatio,AY.pr)-.01?' ↓':''}`; window.__f=f; if(!P.has('sabit')){ yavas=f<44?yavas+1:0; if(yavas>=3&&yan.acik){ yan.acik=false; yavas=0 } else if(yavas>=3&&pr>.8){ pr=Math.max(.8,pr*.84); R.setPixelRatio(pr); boyut(); yavas=0 } } top=0; say=0 } }
MeshoptDecoder.ready.then(kur).then(async()=>{ kol=esya.berjer2; sn=sahne(); const at=+(P.get('t')||0); canlandir(); for(let i=0;i<at*60;i++){ dt=1/60; zaman.value+=dt; canlandir() } kamera(0); await Promise.all(bekleyen); await R.compileAsync(S,K); S.traverse(o=>{ const m=o.material; if(m) for(const k in m) if(m[k]&&m[k].isTexture&&m[k].image) R.initTexture(m[k]) }); $('#yukle').classList.add('bitti'); window.__hazir=1
  if(P.has('kare')){ kam.ilk=true; kamera(0); yan.ciz(R,S,K); R.render(S,K); window.__D={D,Y,G,S,K,R,esya,kam}; denetim(); document.body.dataset.hazir=1; $('#alt').style.display='none' } else requestAnimationFrame(x=>{son=x;dongu(x)}) }).catch(e=>{ console.error(e); $('#hata').textContent='Sahne açılamadı: '+e.message })

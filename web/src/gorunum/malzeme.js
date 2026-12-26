import * as T from 'three'
// Blender'daki AgX + orta-yüksek kontrast görünümüne yakın ton eğrisi; ekstra geçiş gerektirmez.
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`
vec3 _agxK(vec3 x){vec3 a=x*x,b=a*a;return 15.5*b*a-40.14*b*x+31.96*b-6.868*a*x+.4298*a+.1191*x-.00232;}
vec3 CustomToneMapping( vec3 color ) {
  const mat3 I=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859);
  const mat3 O=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405);
  color*=toneMappingExposure; color=LINEAR_SRGB_TO_LINEAR_REC2020*color; color=I*color; color=clamp((log2(max(color,1e-10))+12.47393)/16.5,0.,1.); color=_agxK(color);
  color=pow(max(color,0.),vec3(1.28)); float l=dot(color,vec3(.2126,.7152,.0722)); color=l+1.22*(color-l);
  color=O*color; color=pow(max(vec3(0.),color),vec3(2.2)); color=LINEAR_REC2020_TO_LINEAR_SRGB*color; return clamp(color,0.,1.); }`)
// Karanlık: bütün hazır malzemeler rengini en sonda bu çarpanla karartır; ek ışık ve ek geçiş yoktur, ışık haritalı ev de lambaya karşılık verir.
// gece: [karanlık 0..1, lamba yeri xyz, lamba yönü xyz, köz titremesi, günün saatinin rengi rgb, gündüz köz ışığı, oyuncunun kendi yeri xyz ve ışığı (yalnız kendi ekranında)]. Dizi olduğu için bütün malzemeler aynı belleği okur.
export const gece=new Float32Array(16); gece.fill(1,8,11)
const GECE=`uniform float gece[16]; varying vec3 vGe;
vec3 geceIsik(vec3 n){ vec3 ton=vec3(gece[8],gece[9],gece[10]);
  if(gece[0]<.001){ if(gece[11]>.001){ vec3 q=cameraPosition-(vec4(vGe,0.)*viewMatrix).xyz-vec3(.35,.45,-2.75); ton+=vec3(1.,.50,.20)*gece[11]/(1.+1.1*dot(q,q)); } return ton; }
  vec3 p=cameraPosition-(vec4(vGe,0.)*viewMatrix).xyz, L=vec3(gece[1],gece[2],gece[3])-p; float d=length(L); L/=d;
  float c=dot(-L,vec3(gece[4],gece[5],gece[6])), k=smoothstep(.80,.93,c)*1.0+smoothstep(.62,.86,c)*.16, y=.30+.70*max(0.,dot(n,L));
  vec3 F=vec3(.35,.45,-2.75)-p; float f=dot(F,F);
  vec3 i=vec3(.082,.108,.19)+vec3(.05,.085,.17)*(1.-smoothstep(-4.,3.5,p.x))+vec3(1.15,.98,.70)*k*y*2.1/(1.+.055*d*d)+vec3(1.,.40,.11)*gece[7]*2.4/(1.+1.9*f)+vec3(.66,.52,.35)*smoothstep(1.25,.1,d)+vec3(.62,.54,.42)*gece[15]*smoothstep(1.15,.2,distance(p,vec3(gece[12],gece[13],gece[14]))); // son terim: lambanın dibi, taşıyanın yüzü ve kucağındaki seçilsin
  #ifdef PARLAK
  i=max(i,vec3(PARLAK));
  #endif
  return mix(vec3(1.),i,gece[0]); }
`
for(const ad of ['basic','physical']){ const l=T.ShaderLib[ad]; l.uniforms.gece={value:gece}
  l.vertexShader='varying vec3 vGe;\n'+l.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vGe=-mvPosition.xyz;')
  l.fragmentShader=GECE+l.fragmentShader.replace('#include <tonemapping_fragment>',` gl_FragColor.rgb*=geceIsik(${ad=='physical'?'(vec4(normal,0.)*viewMatrix).xyz':'normalize((vec4(cross(dFdx(vGe),dFdy(vGe)),0.)*viewMatrix).xyz)'});\n#include <tonemapping_fragment>`) }
// Yansıma küresi odanın duvarlarına oturtulur (kutu düzeltmesi): zemin parlaması doğru yerde görünür.
export const ODA={min:new T.Vector3(-4.2,0,-3.4),max:new T.Vector3(4.2,3.3,3.2),mer:new T.Vector3(.2,1.25,.3)}
const KUTU=`
vec3 kutuDuzelt(vec3 d,vec3 p){ vec3 a=(vec3(${ODA.max.toArray().map(x=>x.toFixed(2))})-p)/d,b=(vec3(${ODA.min.toArray().map(x=>x.toFixed(2))})-p)/d; vec3 f=max(a,b); float t=max(.0,min(min(f.x,f.y),f.z)); return p+d*t-vec3(${ODA.mer.toArray().map(x=>x.toFixed(2))}); }
`
// Ortak kumaş dokusu (kodla üretilir, indirme yok). RG: dokuma eğimi, B: iplik yüksekliği, A: hav lekesi. Döşenebilir.
let _kumas=null
export function kumas(){ if(_kumas) return _kumas; const N=256,h=new Float32Array(N*N),a=new Float32Array(N*N),D=new Uint8Array(N*N*4); let t=7; const r=()=>{ t=(t*1664525+1013904223)>>>0; return t/4294967296 }
  const kat=(f,g,hed)=>{ const z=Float32Array.from({length:f*f},r); for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const u=x/N*f,v=y/N*f,i=u|0,j=v|0,p=u-i,q=v-j,s=p*p*(3-2*p),w=q*q*(3-2*q),k=(m,n)=>z[(n%f)*f+m%f]; hed[y*N+x]+=g*((k(i,j)*(1-s)+k(i+1,j)*s)*(1-w)+(k(i,j+1)*(1-s)+k(i+1,j+1)*s)*w-.5) } }
  kat(5,.55,a); kat(11,.75,a); kat(23,.6,a); kat(47,.4,a); kat(64,.35,h); kat(128,.5,h)
  const I=32; for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const u=x/N*I,v=y/N*I,p=u%1-.5,q=v%1-.5,ust=((u|0)+(v|0))%2; h[y*N+x]+=.9*(ust?Math.cos(p*Math.PI)*(1-1.6*q*q):Math.cos(q*Math.PI)*(1-1.6*p*p))-.45 }
  const g=(x,y)=>h[((y+N)%N)*N+(x+N)%N], b=x=>Math.max(0,Math.min(255,Math.round(127.5+127.5*x))); for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const i=(y*N+x)*4; D[i]=b((g(x-1,y)-g(x+1,y))*.55); D[i+1]=b((g(x,y-1)-g(x,y+1))*.55); D[i+2]=b(g(x,y)); D[i+3]=b(a[y*N+x]*1.1) }
  const T_=new T.DataTexture(D,N,N); T_.wrapS=T_.wrapT=T.RepeatWrapping; T_.magFilter=T.LinearFilter; T_.minFilter=T.LinearMipmapLinearFilter; T_.generateMipmaps=true; T_.anisotropy=4; T_.needsUpdate=true; return _kumas=T_ }
// dok: {s: iplik sıklığı (uv başına döşeme), n: hav sıklığı, g: güç}; yalnız pürüzlü ve metal olmayan yüzeye işler
// solma: 1 tam görünür, 0 yok; kameranın önüne giren eşya noktalı biçimde saydamlaşır. Değer malzemenin userData.solma'sındadır: solan örnek kendi kopyasını kullanır.
// pencere: [x, y, yarıçap] ekran pikseli. Solan nesne, izlenen oyuncunun çevresindeki bu dairede bütünüyle açılır; yarıçap 0 ise kapalı.
export const pencere=new T.Vector3()
export function kutulu(m,tuy=0,dis=true,dok=null){
  m.onBeforeCompile=function(s){ s.uniforms.tuy={value:tuy}; s.uniforms.solma=this?.userData?.solma||{value:1}; s.uniforms.pencere={value:pencere}; if(dok){ s.uniforms.kumas={value:kumas()}; s.uniforms.dok={value:new T.Vector3(dok.s,dok.n,dok.g)} } s.vertexShader='varying vec3 vDun;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vec4 _d=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n _d=instanceMatrix*_d;\n#endif\n vDun=(modelMatrix*_d).xyz;')
    s.fragmentShader='varying vec3 vDun; uniform float tuy; uniform float solma; uniform vec3 pencere;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(solma<.99&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>solma*(pencere.z>0.?smoothstep(.72,1.12,distance(gl_FragCoord.xy,pencere.xy)/pencere.z):1.)) discard;').replace('#include <envmap_physical_pars_fragment>',KUTU+T.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );','reflectVec = kutuDuzelt( transformDirectionByInverseViewMatrix( reflectVec, viewMatrix ), vDun );'))
    // hareketli nesne dışarıdayken: evin gölgesi, açık güneş, kamyon içi; canlı gölge haritası yalnız odayı kapsıyor
    if(dis) s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n if(vDun.z>3.46){ float _g=smoothstep(4.6,5.0,vDun.z)*(1.-smoothstep(6.1,6.45,vDun.z)); reflectedLight.directDiffuse*=_g; reflectedLight.directSpecular*=_g; }').replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n irradiance*=1.+smoothstep(3.0,4.2,vDun.z)*(1.7-1.3*smoothstep(6.0,7.2,vDun.z));')
    if(dok) s.fragmentShader='uniform sampler2D kumas; uniform vec3 dok;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',` vec4 _ki=texture2D(kumas,vMapUv*dok.x); float _kh=texture2D(kumas,vMapUv*dok.y).a*2.-1., _km=smoothstep(.57,.68,roughnessFactor)*(1.-metalnessFactor)*dok.z;
 diffuseColor.rgb*=1.+_km*(.11*_kh+.36*(_ki.b*2.-1.)); roughnessFactor=clamp(roughnessFactor-_km*.16*_kh,.05,1.);\n`+T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;','mapN.xy *= normalScale; mapN.xy+=(_ki.rg*2.-1.)*_km*.75;'))
    if(tuy>0) s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',` float _k=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6); float _ay=dot(outgoingLight,vec3(.33)); outgoingLight+=tuy*_k*(diffuseColor.rgb*.75+.10)*(.25+_ay*1.7);\n#include <opaque_fragment>`) }
  m.customProgramCacheKey=()=>'k'+(tuy>0?1:0)+(dis?1:0)+(dok?1:0); return m }

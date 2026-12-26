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
// Yansıma küresi odanın duvarlarına oturtulur (kutu düzeltmesi): zemin parlaması doğru yerde görünür.
export const ODA={min:new T.Vector3(-4.2,0,-3.4),max:new T.Vector3(4.2,3.3,3.2),mer:new T.Vector3(.2,1.25,.3)}
const KUTU=`
vec3 kutuDuzelt(vec3 d,vec3 p){ vec3 a=(vec3(${ODA.max.toArray().map(x=>x.toFixed(2))})-p)/d,b=(vec3(${ODA.min.toArray().map(x=>x.toFixed(2))})-p)/d; vec3 f=max(a,b); float t=max(.0,min(min(f.x,f.y),f.z)); return p+d*t-vec3(${ODA.mer.toArray().map(x=>x.toFixed(2))}); }
`
export function kutulu(m,tuy=0,dis=true){
  m.onBeforeCompile=s=>{ s.uniforms.tuy={value:tuy}; s.vertexShader='varying vec3 vDun;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vec4 _d=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n _d=instanceMatrix*_d;\n#endif\n vDun=(modelMatrix*_d).xyz;')
    s.fragmentShader='varying vec3 vDun; uniform float tuy;\n'+s.fragmentShader.replace('#include <envmap_physical_pars_fragment>',KUTU+T.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );','reflectVec = kutuDuzelt( transformDirectionByInverseViewMatrix( reflectVec, viewMatrix ), vDun );'))
    // hareketli nesne dışarıdayken: evin gölgesi, açık güneş, kamyon içi; canlı gölge haritası yalnız odayı kapsıyor
    if(dis) s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n if(vDun.z>3.46){ float _g=smoothstep(4.6,5.0,vDun.z)*(1.-smoothstep(6.1,6.45,vDun.z)); reflectedLight.directDiffuse*=_g; reflectedLight.directSpecular*=_g; }').replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n irradiance*=1.+smoothstep(3.0,4.2,vDun.z)*(1.7-1.3*smoothstep(6.0,7.2,vDun.z));')
    if(tuy>0) s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',` float _k=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6); float _ay=dot(outgoingLight,vec3(.33)); outgoingLight+=tuy*_k*(diffuseColor.rgb*.75+.10)*(.25+_ay*1.7);\n#include <opaque_fragment>`) }
  m.customProgramCacheKey=()=>'k'+(tuy>0?1:0)+(dis?1:0); return m }

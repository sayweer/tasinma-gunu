import * as T from 'three'
// Parkede gerçek yansıma: oda y=0 düzlemine göre aynalanıp küçük bir hedefe çizilir; zemin bunu pürüzüne göre bulanık okur.
export class Yansima{
  constructor(en=720){ this.en=en; this.h=new T.WebGLRenderTarget(en,en,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,samples:0}); this.k=new T.PerspectiveCamera(); this.m=new T.Matrix4(); this.u={yanT:{value:this.h.texture},yanM:{value:this.m},yanG:{value:1}}; this.gizle=[]; this.acik=true }
  baglat(mat){ const e=mat.onBeforeCompile, u=this.u; mat.onBeforeCompile=s=>{ e(s); Object.assign(s.uniforms,u); s.fragmentShader='uniform sampler2D yanT; uniform mat4 yanM; uniform float yanG;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
    if(yanG>0.){ vec4 _y=yanM*vec4(vDun,1.); vec3 _nw=transformDirectionByInverseViewMatrix(normal,viewMatrix); float _u=length(cameraPosition-vDun); vec2 _s=_y.xy/_y.w+_nw.xz*vec2(.055,.10); float _l=1.2+4.2*material.roughness; vec3 _r=textureLod(yanT,clamp(_s,.002,.998),_l).rgb*.6+textureLod(yanT,clamp(_s,.002,.998),_l+1.4).rgb*.4; radiance=mix(radiance,_r,yanG); }
#include <lights_fragment_end>`) }; mat.customProgramCacheKey=()=>'zemin-yansi' }
  ciz(R,S,K){ if(!this.acik){ this.u.yanG.value=0; return } this.u.yanG.value=1; const k=this.k, a=Math.max(.45,Math.min(2.2,K.aspect)), w=Math.round(this.en*Math.min(1,a)), h=Math.round(w/a); if(this.h.width!=w||this.h.height!=h) this.h.setSize(w,h)
    const p=K.position, d=_d.set(0,0,-1).applyQuaternion(K.quaternion); k.position.set(p.x,-p.y,p.z); _u.set(0,1,0).applyQuaternion(K.quaternion); k.up.set(-_u.x,_u.y,-_u.z); k.lookAt(p.x+d.x,-(p.y+d.y),p.z+d.z); k.updateMatrixWorld(true); k.projectionMatrix.copy(K.projectionMatrix); k.projectionMatrixInverse.copy(K.projectionMatrixInverse)
    this.m.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(k.projectionMatrix).multiply(k.matrixWorldInverse)
    const g=this.gizle.map(o=>o.visible); for(const o of this.gizle) o.visible=false; const t=R.getRenderTarget(), s=R.shadowMap.autoUpdate; R.shadowMap.autoUpdate=false; R.setRenderTarget(this.h); R.clear(); R.render(S,k); R.setRenderTarget(t); R.shadowMap.autoUpdate=s; this.gizle.forEach((o,i)=>{ o.visible=g[i] }) }
}
const _d=new T.Vector3(),_u=new T.Vector3()

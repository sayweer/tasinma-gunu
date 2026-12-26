// Günün saati: aynı salon sabah serin, gün batımında turuncu, yağmurda loş. Işık haritaları değişmez; her şeyin üstüne tek bir renk çarpanı biner.
import * as T from 'three'
import { bahceRenk, bahce, duvarOn, gok, gunes, huzme, R, S, yan, zaman } from './dunya.js'
import { gece } from './malzeme.js'

export type Hava = 'ogle' | 'sabah' | 'batim' | 'yagmur'
type Uc = [number, number, number]
interface Ayar { ton: Uc; gunes: Uc; guc: number; bahce: Uc; huzme: Uc; gok: [number, number, number, number]; /** Şöminenin gündüz ışığı. */ koz: number }
const AYAR: Record<Hava, Ayar> = {
  ogle: { ton: [1, 1, 1], gunes: [1, 0.86, 0.68], guc: 17, bahce: [2.7, 2.6, 2.3], huzme: [1, 1, 1], gok: [1, 1, 1, 0], koz: 0 },
  sabah: { ton: [0.92, 0.98, 1.1], gunes: [1, 0.9, 0.86], guc: 13, bahce: [2.5, 2.8, 3], huzme: [0.95, 1.1, 1.5], gok: [1.02, 1, 1.06, 0.12], koz: 0 },
  batim: { ton: [1.06, 0.82, 0.68], gunes: [1, 0.42, 0.14], guc: 23, bahce: [3.4, 1.7, 0.75], huzme: [1.7, 0.85, 0.42], gok: [1.25, 0.72, 0.5, 0.1], koz: 0.5 },
  yagmur: { ton: [0.6, 0.7, 0.84], gunes: [0.7, 0.8, 1], guc: 1.1, bahce: [0.95, 1.15, 1.3], huzme: [0, 0, 0], gok: [0.42, 0.46, 0.52, 0.85], koz: 0.9 },
}
export const HAVALAR = Object.keys(AYAR) as Hava[]
let simdi: Hava = 'ogle', yagmur: T.Group | null = null
const perdeler: T.Mesh[] = []

const GURULTU = 'float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}'
/** Camda biriken ve süzülen damlalar ile kapının önünde inen yağmur; yalnız yağmurlu elde kurulur. */
function yagmurKur(): T.Group {
  const g = new T.Group(), V = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', ortak = { transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { zaman }, vertexShader: V }
  const cam = new T.ShaderMaterial({ ...ortak, fragmentShader: `uniform float zaman;varying vec2 u;${GURULTU}
void main(){ float a=0.; for(int i=0;i<3;i++){ float s=float(i); vec2 q=u*vec2(11.+6.*s,5.+2.5*s); float k=floor(q.x), hiz=.10+.55*pow(h(vec2(k,s)),3.); q.y+=zaman*hiz+h(vec2(k,s+3.))*9.; vec2 c=floor(q), f=fract(q)-.5; float r=h(c+s*17.); f.x+=(r-.5)*.55; float v=step(.42,r);
  a+=v*smoothstep(.13,.04,length(f*vec2(1.,.62)))*(.55+.45*smoothstep(.05,-.08,f.y)); a+=v*smoothstep(.05,.0,abs(f.x))*smoothstep(0.,.5,f.y)*.28*step(.35,hiz*2.); }
  gl_FragColor=vec4(vec3(.74,.84,.95)*(.35+.65*a),min(.62,a*.55)); }` })
  for (const z of [-1.2, 1.1]) { const m = new T.Mesh(new T.PlaneGeometry(1.34, 2.06), cam); m.position.set(-4.165, 1.56, z); m.rotation.y = Math.PI / 2; m.renderOrder = 7; g.add(m) }
  const perde = new T.ShaderMaterial({ ...ortak, fragmentShader: `uniform float zaman;varying vec2 u;${GURULTU}
void main(){ float a=0.; for(int i=0;i<3;i++){ float s=float(i); vec2 q=vec2(u.x*(46.+30.*s)+u.y*1.6,u.y*(2.4+s)+zaman*(7.5-1.4*s)); float k=floor(q.x); q.y+=h(vec2(k,s))*13.; float f=fract(q.y), r=h(vec2(k,floor(q.y)+s*31.)); a+=step(.52,r)*smoothstep(.16,.0,abs(fract(q.x)-.5))*smoothstep(0.,.25,f)*smoothstep(.62,.3,f)*(.55-.12*s); }
  float ken=smoothstep(0.,.06,u.x)*smoothstep(1.,.94,u.x); gl_FragColor=vec4(.78,.86,.95,a*.42*ken); }` })
  for (const [z, w] of [[4.05, 5.2], [5.6, 6.4]] as const) { const m = new T.Mesh(new T.PlaneGeometry(w, 4), perde); m.position.set(-0.1, 1.9, z); m.renderOrder = 7; g.add(m); perdeler.push(m) }
  g.traverse(o => { if ((o as T.Mesh).isMesh) yan.gizle.push(o) }); S.add(g); return g
}
export function havaKur(h: Hava): void {
  const a = AYAR[h]; simdi = h
  gece[8] = a.ton[0]; gece[9] = a.ton[1]; gece[10] = a.ton[2]; gece[11] = a.koz
  gunes.color.setRGB(...a.gunes); gunes.userData.guc = a.guc; if (!gece[0]) gunes.intensity = a.guc
  bahceRenk.setRGB(...a.bahce); if (!gece[0]) for (const m of bahce) m.color.copy(bahceRenk)
  huzme.value.setRGB(...a.huzme); gok.value.set(...a.gok)
  if (h == 'yagmur') yagmur ??= yagmurKur(); if (yagmur) yagmur.visible = h == 'yagmur'
  R.shadowMap.needsUpdate = true
}
/** Geçen vagonlar pencereden giren güneşi keser. v: geçişin gücü. */
export function vagonGolgesi(v: number, t: number): void { if (gece[0]) return; const g = gunes.userData.guc as number; gunes.intensity = v > 0 ? g * (1 - 0.75 * v * (Math.sin(t * 11) > -0.2 ? 1 : 0)) : g }
/** Köz ışığı titrer. Açılışta kamera evin dışındadır: yağmur perdesi salonun önüne düşmesin. */
export function havaAdim(kor: number): void { for (const p of perdeler) p.visible = duvarOn.visible; if (AYAR[simdi].koz) gece[11] = AYAR[simdi].koz * kor }
/** Açılışta oyuncunun kendi saati. */
export function saatHavasi(d = new Date()): Hava { const s = d.getHours() + d.getMinutes() / 60; return s >= 5 && s < 10 ? 'sabah' : s >= 17 || s < 5 ? 'batim' : 'ogle' }

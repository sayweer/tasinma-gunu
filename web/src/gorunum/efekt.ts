// Küçük efektler: toz, duman, kıymık, konfeti, atış, hedef halkası, ünlem, ses dalgası, isim etiketi.
import * as T from 'three'
import { yukseklik } from '../cekirdek/oda.ts'
import type { Esya } from '../cekirdek/esya.ts'
import type { Nakliyeci } from '../cekirdek/nakliyeci.ts'
import { S, yan } from './dunya.js'
import { gece } from './malzeme.js'

const N = 420, C = (h: string): T.Color => new T.Color(h), r = (a: number, b: number): number => a + Math.random() * (b - a)
const TOZ = C('#d9bf97'), PUF = C('#fff1d6'), KIY = [C('#8a4e29'), C('#c48a55'), C('#5b2f18')], KON = [C('#f3b822'), C('#ffdf7a'), C('#e0492b'), C('#2fa39b'), C('#fff3dc')]
interface Zerre { o: number; s: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; b: number; c: T.Color; yc: number; al: number; zem: number }

function tuval(w: number, h: number, ciz: (x: CanvasRenderingContext2D) => void): T.CanvasTexture {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d')!)
  const d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace; return d
}
const im = (t: string, z: string, y: string): T.Texture => tuval(128, 128, x => { x.fillStyle = z; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.fillStyle = y; x.font = '900 88px ui-rounded,system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 64, 70) })
const etiketDoku = (t: string, z: string): T.Texture => tuval(384, 96, x => { x.font = '800 50px ui-rounded,system-ui,sans-serif'; const w = Math.min(360, x.measureText(t).width + 56); x.fillStyle = z; x.beginPath(); x.roundRect(192 - w / 2, 8, w, 76, 38); x.fill(); x.fillStyle = '#3a1f0d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 192, 48, 330) })

const CIVI = new T.MeshStandardMaterial({ color: '#8f979c', metalness: 1, roughness: 0.35 }), CIVI_G = new T.CylinderGeometry(0.008, 0.008, 0.16, 8), CIVI_B = new T.CylinderGeometry(0.028, 0.028, 0.012, 14)

const BUHAR = [new T.Color('#e6ebec'), new T.Color('#b9c4c9'), new T.Color('#d3d3cc')], ISIK = [new T.Color('#fff6cf').multiplyScalar(2.2), new T.Color('#ffd968').multiplyScalar(1.6)]
const IS = [new T.Color('#2b2523'), new T.Color('#57504b')]
export class Efekt {
  private i = 0
  private p: Zerre[] = Array.from({ length: N }, () => ({ o: 0, s: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, b: 0, c: TOZ, yc: 0, al: 1, zem: 0 }))
  private m: T.Points
  private hal: T.Mesh
  private ben: T.Mesh
  private ok: T.Mesh
  private un: Record<string, { s: T.Sprite; t: number; t0: number }> = {}
  private iz: T.Mesh
  private izT = 0
  private t = 0
  private dalga: { m: T.Mesh; t: number }[] = []
  private etiket: { s: T.Sprite; yer: () => T.Vector3 | null }[] = []
  private civiler: T.Mesh[] = []
  private nk: Nakliyeci | null = null
  /** Konuşma balonu varken ünlem gizlenir. */
  unlemGoster = true
  halka: Esya | null = null
  /** Oyuncunun kendi eşyası: ayağının altında ince halka; nakliyeci bakarken kızarır. Yalnız kendi ekranında görünür. */
  benim: Esya | null = null
  benimBakiliyor = false
  yonOk: { x: number; z: number } | null = null
  constructor() {
    const g = new T.BufferGeometry()
    for (const [a, n] of [['position', 3], ['renk', 3], ['bo', 2]] as const) g.setAttribute(a, new T.BufferAttribute(new Float32Array(N * n), n).setUsage(T.DynamicDrawUsage))
    this.m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 900 } }, vertexShader: /* ışık sol üstten vurur: toz düz daire değil, yumak durur */ 'attribute vec3 renk;attribute vec2 bo;uniform float h;varying vec3 c;varying float a;void main(){c=renk;a=bo.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=bo.x*h/max(.3,-m.z);}', fragmentShader: 'varying vec3 c;varying float a;void main(){vec2 q=(gl_PointCoord-.5)*2.;float r=length(q);if(r>1.)discard;float g=smoothstep(-.55,.75,dot(vec3(q.x,-q.y,sqrt(1.-r*r)),vec3(-.33,.80,.50)));gl_FragColor=vec4(a<0.?c:c*mix(vec3(.74,.63,.56),vec3(1.05),g),abs(a)*(1.-smoothstep(a<0.?.04:.6,1.,r)));\n#include <colorspace_fragment>\n}' }))
    this.m.frustumCulled = false; this.m.renderOrder = 12
    const sari = new T.MeshBasicMaterial({ color: C('#ffcf4a').multiplyScalar(1.7), transparent: true, opacity: 0.95, depthWrite: false })
    this.hal = new T.Mesh(new T.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), sari); this.hal.renderOrder = 3
    this.ben = new T.Mesh(new T.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2), Object.assign(new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), { defines: { PARLAK: '1.' } })); this.ben.renderOrder = 3; this.ben.visible = false; S.add(this.ben); yan.gizle.push(this.ben)
    const o = new T.Shape(); o.moveTo(0, 0.34); o.lineTo(0.24, 0.02); o.lineTo(0.09, 0.02); o.lineTo(0.09, -0.3); o.lineTo(-0.09, -0.3); o.lineTo(-0.09, 0.02); o.lineTo(-0.24, 0.02)
    this.ok = new T.Mesh(new T.ShapeGeometry(o).rotateX(-Math.PI / 2), sari); this.ok.renderOrder = 3
    this.iz = new T.Mesh(new T.CylinderGeometry(0.012, 0.004, 1, 6).rotateX(Math.PI / 2).translate(0, 0, 0.5), new T.MeshBasicMaterial({ color: C('#ffe9b0').multiplyScalar(3), transparent: true }))
    for (const [t, z, y] of [['?', '#fff3dc', '#8a4e29'], ['!', '#e0492b', '#fff6e4']] as const) { const s = new T.Sprite(new T.SpriteMaterial({ map: im(t, z, y), depthTest: false, transparent: true, toneMapped: false })); s.renderOrder = 20; s.visible = false; this.un[t] = { s, t: 0, t0: 0 }; S.add(s); yan.gizle.push(s) }
    for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.RingGeometry(0.9, 1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: C('#fff3dc').multiplyScalar(1.6), transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 4; S.add(m); yan.gizle.push(m); this.dalga.push({ m, t: 0 }) }
    this.hal.visible = this.ok.visible = this.iz.visible = false
    S.add(this.m, this.hal, this.ok, this.iz); yan.gizle.push(this.m, this.hal, this.ok)
  }
  private at(x: number, y: number, z: number, vx: number, vy: number, vz: number, s: number, b: number, c: T.Color, yc = 0, al = 1, zem = yukseklik(z)): void { Object.assign(this.p[(this.i = (this.i + 1) % N)]!, { o: s, s, x, y, z, vx, vy, vz, b, c, yc, al, zem }) }
  toz(e: { x: number; y: number; z: number }, yr: number, n: number): void { for (let i = 0; i < n; i++) { const a = r(0, 6.3); this.at(e.x + Math.cos(a) * yr, e.y + 0.04, e.z + Math.sin(a) * yr, Math.cos(a) * r(0.2, 0.6), r(0.1, 0.35), Math.sin(a) * r(0.2, 0.6), r(0.35, 0.7), r(0.05, 0.11), TOZ, -0.3, 0.5, e.y) } }
  /** Bacadan düşen kurum bulutu. Eksi saydamlık: kenarı yumuşak duman. */
  is(e: Esya): void { for (let i = 0; i < 54; i++) { const a = r(0, 6.3), h = r(0.1, 0.8), u = r(0, 0.4); this.at(e.x + Math.cos(a) * u, r(0.1, 1.6), e.z + Math.sin(a) * u, Math.cos(a) * h, r(0.05, 0.5), Math.sin(a) * h, r(1, 1.9), r(0.45, 0.9), IS[i % 2]!, 0, -0.62) } }
  /** Buharlı eşyanın bulutu: sesi süresince gizler. */
  buhar(e: Esya): void { const h = e.tur.h; for (let i = 0; i < 64; i++) { const a = r(0, 6.3), u = r(0, 0.3), hz = r(0.05, 0.6); this.at(e.x + Math.cos(a) * u, e.y + r(0.1, 0.4) + h * r(0, 0.7), e.z + Math.sin(a) * u, Math.cos(a) * hz, r(0.05, 0.6), Math.sin(a) * hz, r(1.3, 2.5), r(0.3, 0.85), BUHAR[i % 3]!, 0, -r(0.2, 0.42)) } }
  /** Parlak eşyanın çakması. */
  isik(e: Esya): void { const y = e.y + e.tur.h * 0.8; for (let i = 0; i < 5; i++) this.at(e.x, y, e.z, 0, 0, 0, 0.35 + i * 0.09, 1.7 - i * 0.28, ISIK[0]!, 0, -0.8); for (let i = 0; i < 22; i++) { const a = r(0, 6.3), v = r(1.2, 3); this.at(e.x, y, e.z, Math.cos(a) * v, r(-0.6, 1.6), Math.sin(a) * v, r(0.25, 0.5), r(0.03, 0.07), ISIK[1]!, 0, 0.95) } }
  /** n: bütün salon birden dönüşürken az; havuz taşarsa ilk dönüşenler tozsuz kalıp belli olur. */
  puf(e: Esya, n = 30): void { const h = Math.min(1.5, e.tur.h); for (let i = 0; i < n; i++) { const a = r(0, 6.3); this.at(e.x + Math.cos(a) * r(0.05, 0.3), e.y + r(0.05, h), e.z + Math.sin(a) * r(0.05, 0.3), Math.cos(a) * r(0.4, 1.3), r(0.1, 0.8), Math.sin(a) * r(0.4, 1.3), r(0.35, 0.7), r(0.1, 0.24), PUF, 0, 0.85, e.y) } }
  /** Titreyen tavandan dökülen toz. */
  tavan(): void { const x = r(-3.6, 3.6), z = r(-2.6, 2.6); for (let i = 0; i < 3; i++) this.at(x + r(-0.1, 0.1), 3.1, z + r(-0.1, 0.1), r(-0.05, 0.05), r(-0.5, -0.1), r(-0.05, 0.05), r(1.4, 2.2), r(0.02, 0.05), TOZ, -0.7, 0.75) }
  kirik(e: Esya): void { for (let i = 0; i < 26; i++) { const a = r(0, 6.3); this.at(e.x, e.y + r(0.1, 0.6), e.z, Math.cos(a) * r(0.5, 2.2), r(1, 3), Math.sin(a) * r(0.5, 2.2), r(0.5, 1), r(0.025, 0.06), KIY[i % 3]!, -7, 1, e.y) } this.toz(e, e.tur.yar, 10) }
  konfeti(x: number, y: number, z: number, n = 60): void { for (let i = 0; i < n; i++) { const a = r(0, 6.3); this.at(x, y, z, Math.cos(a) * r(0.4, 2), r(1.4, 3.8), Math.sin(a) * r(0.4, 2), r(1.2, 2.4), r(0.035, 0.065), KON[i % 5]!, -3.6) } }
  atis(n: Nakliyeci, e: Esya): void {
    const a = n.yon, y = e.y + Math.min(1, e.tur.h) * 0.55; this.iz.position.set(n.x + Math.sin(a) * 0.6 - Math.cos(a) * 0.1, n.y + 1.2, n.z + Math.cos(a) * 0.6); this.iz.lookAt(e.x, y, e.z)
    this.iz.scale.set(1, 1, Math.max(0.2, Math.hypot(e.x - n.x, e.z - n.z) - 0.7)); this.izT = 0.09; const p = this.iz.position
    for (let i = 0; i < 10; i++) this.at(p.x, p.y, p.z, r(-0.6, 0.6) + Math.sin(a) * 1.4, r(-0.3, 0.8), r(-0.6, 0.6) + Math.cos(a) * 1.4, r(0.1, 0.25), r(0.03, 0.08), KON[1]!)
  }
  /** Eşyanın çıkardığı ses, yerde açılan bir halka olarak da görünür. */
  sesHalka(e: { x: number; y: number; z: number }, cesaret: boolean): void { const d = this.dalga.reduce((a, b) => (a.t < b.t ? a : b)); d.t = 1; d.m.position.set(e.x, e.y + 0.03, e.z); (d.m.material as T.MeshBasicMaterial).color.set(cesaret ? '#ffcf4a' : '#fff3dc').multiplyScalar(1.6) }
  unlem(t: '?' | '!', n: Nakliyeci): void { for (const k in this.un) if (k != t) this.un[k]!.t = 0; const u = this.un[t]!; this.nk = n; if (u.t <= 0) u.t0 = 0; u.t = t == '!' ? 1.1 : 0.7 }
  isim(t: string, renk: string, yer: () => T.Vector3 | null): void { const s = new T.Sprite(new T.SpriteMaterial({ map: etiketDoku(t, renk), depthTest: false, transparent: true, toneMapped: false })); s.renderOrder = 21; s.scale.set(0.72, 0.18, 1); S.add(s); yan.gizle.push(s); this.etiket.push({ s, yer }) }
  /** Eşyaya saplanan çivi. */
  civi(kok: T.Object3D, y: number, z: number): void {
    const m = new T.Mesh(CIVI_G, CIVI), b = new T.Mesh(CIVI_B, CIVI)
    b.position.y = 0.08; m.add(b); m.rotation.x = Math.PI / 2 - 0.25; m.position.set(0.02, y, z + 0.05); kok.add(m); this.civiler.push(m)
  }
  temizle(): void { for (const p of this.p) p.o = 0; this.halka = null; this.benim = null; this.yonOk = null; for (const k in this.un) { this.un[k]!.t = 0; this.un[k]!.s.visible = false } for (const e of this.etiket) { S.remove(e.s); const i = yan.gizle.indexOf(e.s); if (i >= 0) yan.gizle.splice(i, 1); (e.s.material as T.SpriteMaterial).map?.dispose(); e.s.material.dispose() } this.etiket = []; for (const c of this.civiler) c.removeFromParent(); this.civiler = []; for (const d of this.dalga) { d.t = 0; d.m.visible = false } }
  adim(dt: number): void {
    this.t += dt
    const g = this.m.geometry, P = g.attributes.position as T.BufferAttribute, R = g.attributes.renk as T.BufferAttribute, B = g.attributes.bo as T.BufferAttribute
    ;(this.m.material as T.ShaderMaterial).uniforms.h!.value = innerHeight * devicePixelRatio * 0.9
    this.p.forEach((p, i) => {
      if (p.o <= 0) { B.setXY(i, 0, 0); return }
      p.o -= dt; p.vy += p.yc * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt
      if (p.y < p.zem + 0.02) { p.y = p.zem + 0.02; p.vx *= 0.8; p.vz *= 0.8; p.vy = 0 }
      const u = Math.max(0, p.o / p.s); P.setXYZ(i, p.x, p.y, p.z); R.setXYZ(i, p.c.r, p.c.g, p.c.b); B.setXY(i, p.b * (p.yc ? 1 : 1.5 - 0.5 * u), Math.min(1, u * 2) * p.al)
    })
    P.needsUpdate = R.needsUpdate = B.needsUpdate = true
    const b = this.benim; this.ben.visible = !!b; gece[15] = b ? 1 : 0; if (b) { gece[12] = b.x; gece[13] = b.y + b.tur.h * 0.5; gece[14] = b.z } // karanlıkta kendini seçsin
    if (b) { const s = b.tur.yar * 1.12 + 0.045, m = this.ben.material as T.MeshBasicMaterial; this.ben.position.set(b.x, b.y + 0.02, b.z); this.ben.scale.set(s, 1, s); m.color.set(this.benimBakiliyor ? '#e2452c' : '#f8c533'); m.opacity = this.benimBakiliyor ? 0.62 + 0.2 * Math.sin(this.t * 9) : 0.5 }
    const h = this.halka; this.hal.visible = !!h
    if (h) { const s = h.tur.yar * 1.16 + 0.03 + 0.03 * Math.sin(this.t * 5); this.hal.position.set(h.x, h.y + 0.022, h.z); this.hal.scale.set(s, 1, s) }
    const n = this.yonOk; this.ok.visible = !!n
    if (n) { const x = -0.1 - n.x, z = (n.z < 2.4 ? 2.9 : 6.4) - n.z, u = Math.hypot(x, z) || 1, d = 1.45 + 0.1 * Math.sin(this.t * 6); this.ok.position.set(n.x + (x / u) * d, yukseklik(n.z + (z / u) * d) + 0.03, n.z + (z / u) * d); this.ok.rotation.y = Math.atan2(-x, -z) }
    for (const k in this.un) { const u = this.un[k]!; u.s.visible = u.t > 0 && !!this.nk && this.unlemGoster; if (u.t > 0 && this.nk) { u.t -= dt; u.t0 += dt; u.s.position.set(this.nk.x, this.nk.y + 2.08, this.nk.z); u.s.scale.setScalar(0.42 * (1 + 0.35 * Math.exp(-u.t0 * 9) * Math.cos(u.t0 * 22))) } }
    for (const d of this.dalga) { d.m.visible = d.t > 0; if (d.t > 0) { d.t -= dt * 1.3; const u = 1 - d.t, s = 0.25 + 1.5 * (1 - (1 - u) ** 2); d.m.scale.set(s, 1, s); (d.m.material as T.MeshBasicMaterial).opacity = Math.max(0, d.t) * 0.9 } }
    for (const e of this.etiket) { const y = e.yer(); e.s.visible = !!y; if (y) e.s.position.copy(y) }
    this.izT -= dt; this.iz.visible = this.izT > 0
  }
}

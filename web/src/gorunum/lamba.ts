// Nakliyecinin kafa lambası: elektrik kesildiğinde görünen huzme ve parıltı. Aydınlatma malzeme.js'teki gece çarpanındadır.
import * as T from 'three'
import { S, yan } from './dunya.js'
import { gece } from './malzeme.js'

const BOY = 3.4, ACI = 0.42
/** Kasketin üstüne geçen kafa lambası: kayış, gövde, halka ve parlayan cam. Başın duruş yerinde kurulur, baş kemiğiyle taşınır. */
function fenerKur(): { g: T.Group; cam: T.Mesh } {
  const g = new T.Group(), mat = (renk: string, metal: number, puruz: number): T.MeshStandardMaterial => new T.MeshStandardMaterial({ color: renk, metalness: metal, roughness: puruz })
  const kayis = new T.Mesh(new T.CylinderGeometry(0.1615, 0.1675, 0.03, 40, 1, true), mat('#23262b', 0, 0.85)); kayis.material.side = T.DoubleSide; kayis.position.set(0, 1.652, -0.003)
  const govde = new T.Mesh(new T.CylinderGeometry(0.031, 0.036, 0.036, 24).rotateX(Math.PI / 2), mat('#2c3036', 0.1, 0.5)), halka = new T.Mesh(new T.TorusGeometry(0.03, 0.0055, 10, 28), mat('#f3b822', 0.2, 0.4)), cam = new T.Mesh(new T.SphereGeometry(0.03, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.4), new T.MeshBasicMaterial({ color: new T.Color(4, 3.6, 2.6) }))
  cam.material.defines = { PARLAK: '1.' }; halka.position.z = cam.position.z = 0.018
  const on = new T.Group(); on.add(govde, halka, cam); on.position.set(0, 1.655, 0.176); on.rotation.x = 0.16; g.add(kayis, on); g.traverse(o => { if ((o as T.Mesh).isMesh && o !== cam) o.castShadow = o.receiveShadow = true }); return { g, cam }
}
export class Lamba {
  readonly fener: T.Group
  private cam: T.Mesh
  private kok = new T.Group()
  private t = 0
  private yon = new T.Vector3()
  constructor() {
    const f = fenerKur(); this.fener = f.g; this.cam = f.cam
    const g = new T.ConeGeometry(Math.tan(ACI) * BOY, BOY, 40, 1, true).translate(0, -BOY / 2, 0).rotateX(-Math.PI / 2) // tepe başlangıçta, +Z'ye açılır
    const huzme = new T.Mesh(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: 'varying float z; varying vec3 n,v; void main(){ z=position.z; vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); gl_Position=projectionMatrix*m; }',
      fragmentShader: `varying float z; varying vec3 n,v; void main(){ float u=clamp(z/${BOY.toFixed(1)},0.,1.); gl_FragColor=vec4(vec3(1.,.88,.62)*pow(1.-u,2.2)*pow(abs(dot(n,v)),1.6)*.42,1.); }`,
    }))
    huzme.renderOrder = 10; this.kok.add(huzme); this.kok.visible = false; S.add(this.kok); yan.gizle.push(huzme)
  }
  /** Lamba gövdenin baktığı yöne vurur: botun ve göz işaretinin kullandığı görüşle (gorus.ts) aynı koni. */
  ciz(dt: number, n: { yon: number }, egim: number, acik: boolean): void {
    this.kok.visible = this.fener.visible = acik
    if (!acik) return
    this.t += dt
    const y = n.yon, e = -0.24 - egim * 0.8, sn = Math.sin(y), cs = Math.cos(y)
    this.yon.set(sn * Math.cos(e), Math.sin(e), cs * Math.cos(e))
    this.cam.getWorldPosition(this.kok.position); this.kok.lookAt(this.kok.position.x + this.yon.x, this.kok.position.y + this.yon.y, this.kok.position.z + this.yon.z)
    gece.set([this.kok.position.x, this.kok.position.y, this.kok.position.z, this.yon.x, this.yon.y, this.yon.z, 0.82 + 0.1 * Math.sin(this.t * 7.3) + 0.08 * Math.sin(this.t * 13.7)], 1)
  }
}

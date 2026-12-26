// Kedinin çizimi: gövde, dört bacak, kuyruk ve gözler; hareket çekirdekteki hızdan ve oturuştan üretilir.
import * as T from 'three'
import type { Kedi } from '../cekirdek/kedi.ts'
import { aci, sonum } from '../cekirdek/sayi.ts'
import { S, esya as kalip, yan } from './dunya.js'
import { Gozler } from './esya-gorunum.ts'
import { Solan } from './solan.ts'

const BACAK = [[0.048, 0.175, 0.095], [-0.048, 0.175, 0.095], [0.052, 0.175, -0.125], [-0.052, 0.175, -0.125]] as const
/** Kenarı yumuşak yer gölgesi; bütün kediler paylaşır. */
const golgeDoku = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64
  const g = c.getContext('2d')!, d = g.createRadialGradient(32, 32, 2, 32, 32, 32)
  d.addColorStop(0, 'rgba(28,13,5,.62)'); d.addColorStop(0.45, 'rgba(28,13,5,.34)'); d.addColorStop(1, 'rgba(28,13,5,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64)
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t
})()
const kopya = (ad: string): T.Group => { const g = (kalip as Record<string, T.Group>)[ad]!.clone(true); g.visible = true; g.position.set(0, 0, 0); g.traverse(o => { if (o.name == 'golge') o.visible = false }); return g }

export class KediGorunum {
  kok = new T.Group()
  solan = new Solan()
  private govde = new T.Group()
  private bacak: T.Group[] = []
  private kuyruk: T.Group
  private gozler = new Gozler()
  private golge: T.Mesh
  private t = Math.random() * 9
  private yon: number
  private boyali: T.Material[] = []
  k: Kedi
  constructor(k: Kedi, renk: string | null) {
    this.k = k; this.yon = k.yon
    this.govde.add(kopya('kedi')); this.gozler.yerlestir([0.038, 0.334, 0.243, 0.0255]); this.govde.add(this.gozler.kok)
    this.kuyruk = kopya('kedi_kuyruk'); this.kuyruk.position.set(0, 0.215, -0.17); this.govde.add(this.kuyruk)
    for (const [x, y, z] of BACAK) { const b = kopya('kedi_bacak'); b.position.set(x, y, z); this.bacak.push(b); this.kok.add(b) }
    this.golge = new T.Mesh(new T.PlaneGeometry(0.42, 0.7).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: golgeDoku, transparent: true, depthWrite: false })); this.golge.position.y = 0.006; this.golge.renderOrder = 1
    this.kok.add(this.govde, this.golge); if (renk) this.boya(renk)
    S.add(this.kok); yan.gizle.push(this.golge)
  }
  /** Turuncu tüy istenen renge döner; çizgiler koyu, göğüs ve patiler beyaz kalır. */
  private boya(renk: string): void {
    const kurk = { value: new T.Color(renk) }, yeni = new Map<T.Material, T.Material>()
    this.kok.traverse(o => {
      const m = o as T.Mesh, a = m.material as T.MeshStandardMaterial
      if (!m.isMesh || !a.map || m === this.golge) return
      if (!yeni.has(a)) {
        const y = a.clone(); yeni.set(a, y); this.boyali.push(y)
        y.onBeforeCompile = function (s, r) { // this: solma ayarı malzemenin kendi değerini okur
          a.onBeforeCompile.call(this, s, r); s.uniforms.kurk = kurk
          s.fragmentShader = 'uniform vec3 kurk;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 { vec3 _c=diffuseColor.rgb; float _u=max(_c.r,max(_c.g,_c.b)), _d=(_u-min(_c.r,min(_c.g,_c.b)))/max(.01,_u); diffuseColor.rgb=mix(_c,kurk*min(1.,_u*1.35),smoothstep(.45,.75,_d)); }`)
        }
        y.customProgramCacheKey = () => a.customProgramCacheKey() + 'kurk'
      }
      m.material = yeni.get(a)!
    })
  }
  sil(): void { this.solan.sil(); S.remove(this.kok); for (const m of this.boyali) m.dispose(); const i = yan.gizle.indexOf(this.golge); if (i >= 0) yan.gizle.splice(i, 1); (this.golge.material as T.Material).dispose(); this.golge.geometry.dispose() }
  ciz(dt: number, hedef: T.Vector3 | null): void {
    const k = this.k, f = k.faz, y = Math.min(1, k.hiz / 1.2), o = k.otur, hava = k.yerde ? 0 : 1
    this.t += dt; this.yon += aci(this.yon, k.yon) * sonum(22, dt)
    this.kok.position.set(k.x, k.y, k.z); this.kok.rotation.y = this.yon
    this.govde.position.set(0, Math.abs(Math.sin(f)) * 0.012 * y - 0.045 * o + Math.sin(this.t * 2.2) * 0.0015, 0.02 * o)
    this.govde.rotation.set(-0.5 * o - 0.18 * hava * Math.sign(k.vy) + Math.sin(f * 2) * 0.02 * y, 0, Math.sin(f) * 0.03 * y)
    this.bacak.forEach((b, i) => {
      const on = i < 2, q = f + (i == 0 || i == 3 ? 0 : Math.PI)
      b.rotation.x = Math.sin(q) * 0.62 * y * (1 - o) + (on ? -0.1 * o : -1.25 * o) + hava * (on ? -0.7 : 0.8)
      b.position.y = BACAK[i]![1] - (on ? 0.004 * o : 0.105 * o) + Math.max(0, Math.cos(q)) * 0.02 * y; b.position.z = BACAK[i]![2] + (on ? -0.052 * o : 0.055 * o)
    })
    this.kuyruk.rotation.set(-0.35 + 0.95 * o + 0.4 * y * (1 - o), Math.sin(this.t * 1.7) * 0.5 * (1 - 0.6 * y), Math.sin(this.t * 2.6) * 0.22)
    if (hedef) { this.kok.updateMatrixWorld(); const h = this.govde.worldToLocal(hedef.clone()); this.gozler.ciz(dt, 1, h) } else this.gozler.ciz(dt, 1, null)
    this.gozler.kok.visible = this.solan.solma > 0.5; this.solan.ciz(this.kok)
  }
}

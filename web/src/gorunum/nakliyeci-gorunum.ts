// Nakliyecinin bedeni: çekirdekteki durumdan (yer, hız, çömelme, kaldırma) her kare duruş üretir. Kural bilmez.
import * as T from 'three'
import { yalpaAci } from '../cekirdek/esya.ts'
import type { Nakliyeci } from '../cekirdek/nakliyeci.ts'
import { kis, sonum, yum } from '../cekirdek/sayi.ts'
import { esya as kalip } from './dunya.js'
import type { EsyaGorunum } from './esya-gorunum.ts'
import { Solan } from './solan.ts'

const V = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z)
const _v = V(0, 0, 0), _y = V(0, 0, 0), _b = V(0, 0, 0), _q = new T.Quaternion(), _m = new T.Matrix4(), _t = new T.Object3D()
type Yan = 'p' | 'n'
export type Poz = '' | 'sevinc' | 'uzgun' | 'bekle'

export class NakliyeciGorunum {
  private el = { p: new T.Quaternion(), n: new T.Quaternion() }
  private yay = { x: 0, hx: 0, z: 0, hz: 0 }
  private t = 0
  private hO = 0
  private pozT = 0
  private yz = { ac: 1, bx: 0, by: 0, k: 0, e: 0, f: 0 }
  private ac = 1
  private kirp = 2
  poz: Poz = ''
  bakis: { don: number; egim: number; yat: number } | null = null
  sup = 0
  tepme = 0
  adimda: ((agir: number) => void) | null = null
  gorunur = true
  solan = new Solan()
  n!: Nakliyeci
  kok: T.Group
  private G: any
  private Y: any
  constructor(kok: T.Group, G: any, Y: any) { this.kok = kok; this.G = G; this.Y = Y }
  private aks: T.Group | null = null
  private fener: T.Group | null = null
  /** Aksesuar model uzayında başın yerinde pişirilmiştir; baş kemiğiyle birlikte taşınır. */
  tak(ad: string | null): void {
    this.aks?.removeFromParent(); this.aks = null
    if (!ad) return
    const g = (kalip as Record<string, T.Group>)[ad]!.clone(true); g.visible = true; g.traverse(o => { if (o.name == 'golge') o.visible = false }); this.aks = g; this.kok.add(g)
    this.fener?.scale.set(ad == 'baret' ? 1.22 : 1, 1, ad == 'baret' ? 1.22 : 1)
  }
  fenerTak(g: T.Group): void { this.fener = g; this.kok.add(g) }
  private aksYer(): void {
    const b = this.G.k.bas as { p: T.Vector3; p0: T.Vector3; D: T.Quaternion }
    for (const g of [this.aks, this.fener]) if (g) { g.quaternion.copy(b.D); g.position.copy(b.p0).applyQuaternion(b.D).negate().add(b.p) }
  }
  bagla(n: Nakliyeci): void { this.n = n; this.poz = ''; this.bakis = null; this.sup = 0; this.otur() }
  otur(): void { const { n, Y } = this; Y.yer.set(n.x, n.y, n.z); Y.yon = n.yon; Y.hiz = Y.donHiz = 0; Y.otur() }

  /** Yüz: kırpma, bakış, kaş. sup>0 şüphe. */
  private ifade(dt: number, uz: number): void {
    const y = this.yz, n = this.n
    this.sup = Math.max(0, this.sup - dt); this.kirp -= dt
    if (this.kirp < -0.13) this.kirp = 1.4 + Math.random() * 3.4
    const kap = this.kirp < 0 ? Math.sin((-this.kirp / 0.13) * Math.PI) : 0, su = this.sup > 0 || n.nisan > 0.1, k = sonum(13, dt)
    const h = this.poz == 'sevinc' ? [1, 0.9, -0.15, 0] : uz > 0.1 ? [0.72, 0.35, -0.95, 0] : su ? [0.7, -0.55, 0.75, 0.75] : n.itme ? [0.62, -0.5, 0.6, 0] : n.kaldirma > 0.5 ? [0.92, 0.1, 0.12, 0] : [1, 0, 0, 0]
    this.ac += (h[0]! - this.ac) * k; y.k += (h[1]! - y.k) * k; y.e += (h[2]! - y.e) * k; y.f += (h[3]! - y.f) * k; y.ac = this.ac * (1 - kap * 0.95)
    y.bx += (kis((this.bakis?.don ?? this.G.bas.don) * 1.6 + Math.sin(this.t * 0.7) * 0.25, -1, 1) - y.bx) * k; y.by += ((su ? -0.2 : 0) - y.by) * k
    this.G.yuzCoz(y)
  }
  ciz(dt: number, yuk: EsyaGorunum | null): void {
    const { n, Y, G: g } = this
    this.t += dt; this.pozT = this.poz ? this.pozT + dt : 0; this.kok.visible = this.gorunur
    if (Math.hypot(Y.yer.x - n.x, Y.yer.z - n.z) > 1.2) this.otur()
    Y.yer.set(n.x, n.y, n.z); Y.yon = n.yon; Y.hiz = n.hiz; Y.donHiz = n.donHiz; Y.agir = n.kaldirma
    const s0 = [Y.a.p.t, Y.a.n.t]; Y.adim(dt)
    if (this.adimda && ((s0[0] < 1 && Y.a.p.t >= 1) || (s0[1] < 1 && Y.a.n.t >= 1))) this.adimda(n.kaldirma)
    const h = n.hiz, ort = Y.yerlestir(), c = n.comel, a = n.kaldirma, yur = Math.min(1, Math.abs(h) / 0.9), sal = Math.max(Y.a.p.kalk, Y.a.n.kalk), e = n.yuk, kucuk = e?.kucuk ?? false, sn = Math.sin(n.yon), cs = Math.cos(n.yon), t = this.t
    const zip = this.poz == 'sevinc' ? Math.abs(Math.sin(this.pozT * 6.2)) * 0.1 : 0, uz = this.poz == 'uzgun' ? yum(0, 0.6, this.pozT) : 0, it = n.itme ? Math.sin(Math.min(1, (e?.yalpa?.t ?? 1) / 0.28) * Math.PI) * n.itme : n.geril, nef = Math.sin(t * 1.9) * 0.006
    g.pel.x += (ort * 0.36 - g.pel.x) * sonum(9, dt); g.pel.y += (-0.035 - 0.02 * a - 0.3 * c + sal * 0.3 * yur - 0.05 * uz - g.pel.y) * sonum(18, dt); g.pel.z += (-0.1 * c - (kucuk ? 0.01 : 0.035) * a - g.pel.z) * sonum(10, dt)
    g.pel.yat = (Y.a.p.kalk - Y.a.n.kalk) * 0.55; g.pel.egim = 0.1 * c + 0.05 * yur * (1 - a); g.pel.don = ((Y.a.p.p.x - Y.a.n.p.x) * sn + (Y.a.p.p.z - Y.a.n.p.z) * cs) * -0.22
    const geri = kucuk ? 0.02 : 0.07
    g.bel.egim = 0.42 * c - geri * a * (1 - c) + 0.03 * yur + 0.16 * uz; g.bel.yat = -g.pel.yat * 0.6 + it * 0.06; g.bel.don = -g.pel.don * 0.8 - it * 0.05
    g.gog.egim = 0.46 * c - geri * 0.85 * a * (1 - c) + nef + 0.2 * uz - 0.1 * (zip > 0 ? 1 : 0); g.gog.yat = -g.pel.yat * 0.5 + it * 0.08; g.gog.don = -g.pel.don * 0.9 - n.nisan * 0.35
    let hx = -0.55 * c + 0.02 + 0.3 * uz, hy = 0.1 * Math.sin(t * 0.8), hyat = 0
    if (e && a > 0.5) { const b = !kucuk && e.tur.h > 0.5; hy = 0.42 * Math.sin(t * 0.9) * 0.35 + (b ? 0.3 : 0.05); hyat = b ? -0.17 : 0; if (kucuk) hx = 0.1 }
    if (this.poz == 'bekle') { hy = 0.5 * Math.sin(t * 0.9); hx = 0 }
    if (this.bakis) { hy = kis(this.bakis.don, -1.1, 1.1); hx = this.bakis.egim; hyat = this.bakis.yat }
    if (uz) hy = 0.28 * Math.sin(this.pozT * 5) * uz
    g.bas.egim += (hx - g.bas.egim) * sonum(8, dt); g.bas.don += (hy - g.bas.don) * sonum(7, dt); g.bas.yat += (hyat - g.bas.yat) * sonum(7, dt)
    // kucaktaki eşya hız değişince salınır
    const iv = (h - this.hO) / Math.max(dt, 0.004), q = this.yay; this.hO = h
    q.hx += ((-iv * 0.035 * a - q.x) * 95 - q.hx * 9) * dt; q.x += q.hx * dt; q.hz += ((n.donHiz * -0.07 * a + g.pel.yat * 0.9 * a - q.z) * 80 - q.hz * 8) * dt; q.z += q.hz * dt
    this.ifade(dt, uz)
    this.kok.position.set(n.x, n.y + zip, n.z); this.kok.rotation.y = n.yon; g.govdeCoz(); this.kok.updateMatrixWorld(true); _m.copy(this.kok.matrixWorld).invert()
    if (e) {
      const lx = g.pel.x * 0.8 * a + it * 0.05, up = g.pel.y * 0.8 * a + 0.02 * a
      _t.position.set(e.x + lx * cs, e.y + up, e.z - lx * sn); _t.rotation.set((e.tur.egim + q.x) * a, n.yon, q.z * a + yalpaAci(e.yalpa), 'YXZ'); _t.updateMatrixWorld(true)
      // eşya kendi önüne göre döndürülür, eğilme nakliyecinin ekseninde kalır
      const d = new T.Quaternion().setFromAxisAngle(_v.set(0, 1, 0), a >= 1 ? e.tasYon : e.yon - n.yon), w = new T.Euler().setFromQuaternion(_t.quaternion.clone().multiply(d), 'YXZ')
      if (yuk) yuk.el = { x: _t.position.x, y: _t.position.y, z: _t.position.z, rx: w.x, ry: w.y, rz: w.z }
    }
    for (const s of ['p', 'n'] as Yan[]) {
      const i = s == 'p' ? 1 : -1, k = g.el[s], om = g.omuz(s, _b), of = Y.a[s == 'p' ? 'n' : 'p'], ol = Y.a[s], sw = yur * (1 - a) * ((of.p.x - ol.p.x) * sn + (of.p.z - ol.p.z) * cs) * 0.62, E = this.el[s]
      k.h.set(om.x + i * (0.085 + 0.03 * c), om.y - 0.485 + Math.abs(sw) * 0.12, om.z + 0.05 + sw + 0.1 * c); g.elYon(s, _y.set(i * 0.1, -1, 0.16 + sw * 1.2).normalize(), _v.set(-i * 0.25, 0.1, 1), E); k.d.copy(E); k.kutup.set(i * 0.35, -0.25, -1)
      if (this.poz == 'sevinc') { k.h.set(om.x + i * 0.17, om.y + 0.44 + 0.03 * Math.sin(this.pozT * 12 + i), om.z + 0.1); g.elYon(s, _y.set(i * 0.2, 1, 0.1).normalize(), _v.set(-i, 0.1, 0.2), _q); k.d.copy(_q); k.kutup.set(i, -0.1, -0.3) }
      if (this.poz == 'bekle') { k.h.set(om.x + i * 0.13, om.y - 0.36, om.z + 0.03); g.elYon(s, _y.set(-i * 0.75, -0.55, 0.2).normalize(), _v.set(i * 0.5, 0.3, 0.8), _q); k.d.copy(_q); k.kutup.set(i, -0.1, -0.5) }
      if (this.poz == 'uzgun' && s == 'n') { k.h.lerp(_v.set(0.02, 1.36 - 0.1 * uz, 0.31), uz); g.elYon(s, _y.set(0.52, 0.84, 0.12).normalize(), _v.set(1, 0.1, 0.1), _q); k.d.slerp(_q, uz); k.kutup.set(-0.8, -0.8, 0.1) }
      if (n.nisan > 0 && s == 'n') { k.h.lerp(_v.set(-0.1, 1.16 + this.tepme * 0.05, 0.5 - this.tepme * 0.1), n.nisan); g.elYon(s, _y.set(0.06, -0.06, 1).normalize(), _v.set(0.1, 1, 0), _q); k.d.slerp(_q, n.nisan); k.kutup.set(-0.7, -0.7, -0.2) }
      if (n.tut > 0 && e) {
        const m = e.tur, u = s == 'n' && m.tut2 ? m.tut2 : m.tut, w = n.tut
        _v.set(i * u[0], u[1], u[2]).applyMatrix4(_t.matrixWorld).applyMatrix4(_m); k.h.lerp(_v, w)
        if (m.alttan) g.elYon(s, _y.set(-i * 0.55, -0.1, 1).normalize(), _v.set(i * 0.9, 0.25, 0.1), _q); else if (m.tut2) g.elYon(s, _y.set(-i * 0.9, 0.05, 0.6).normalize(), _v.set(0, 1, 0.1), _q); else g.elYon(s, _y.set(-i * 0.22, -0.12 - 0.25 * c, 1).normalize(), _v.set(-i * 0.25, 1, 0.1), _q)
        k.d.slerp(_q, w); k.kutup.lerp(_v.set(i * 0.75, -0.65, -0.25), w)
      }
    }
    this.tepme = Math.max(0, this.tepme - dt * 5); g.coz(); this.aksYer()
  }
}

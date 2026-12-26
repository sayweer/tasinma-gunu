// Eşyanın ekrandaki hâli: model, yer gölgesi, gözler, ayakkabılar, esneme ve dönüşme gösterisi.
import * as T from 'three'
import olculer from '../cekirdek/olculer.json' with { type: 'json' }
import type { Esya } from '../cekirdek/esya.ts'
import { Solan } from './solan.ts'
import { TUR, TURLER } from '../cekirdek/katalog.ts'
import { zemin } from '../cekirdek/oda.ts'
import { aci, kis, sonum, yum } from '../cekirdek/sayi.ts'
import { ayakkabi } from './ayakkabi-gorunum.ts'
import { S, esya as kalip, yan } from './dunya.js'

/** Kendi ayağı olanlar ayakkabıyı onların üstüne giyer: yarı aralık, öne kayma, büyüklük. */
const AYAKLI: Record<string, [number, number, number]> = { ayi: [0.105, 0.21, 1.15], cuce: [0.05, 0.085, 0.95] }
/** Yarı aralık, yükseklik, öne uzaklık, yarıçap ve varsa yana kayma. */
type GozYeri = [number, number, number, number, number?]
const GOZ = olculer as unknown as Record<string, { goz: GozYeri }>
// kendi gözü olan eşyalarda canlı gözler boyalı gözlerin üstüne oturur
const GOZ_OZEL: Record<string, GozYeri> = { semaver: [0.05, 0.325, 0.112, 0.042], bitki: [0.07, 0.29, 0.168, 0.06], televizyon: [0.095, 0.5, 0.236, 0.074, -0.09], supurge: [0.06, 0.27, 0.15, 0.055], ordek: [0.043, 0.272, 0.132, 0.026], ayi: [0.047, 0.432, 0.1, 0.031], kumbara: [0.044, 0.183, 0.172, 0.026], sallanan_at: [0.04, 0.692, 0.262, 0.026], cuce: [0.03, 0.396, 0.066, 0.023], bust: [0.033, 0.402, 0.076, 0.022], kitaplar: [0.036, 0.128, 0.104, 0.029], tencere: [0.062, 0.085, 0.118, 0.03] }
const beyaz = new T.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.22, envMapIntensity: 0.9 })
const siyah = new T.MeshStandardMaterial({ color: '#17110e', roughness: 0.12, envMapIntensity: 1.2 })
const parlak = new T.MeshBasicMaterial({ color: '#ffffff' })
beyaz.defines!.PARLAK = '.6'; parlak.defines = { PARLAK: '1.' } // karanlıkta gözler parlar
const kure = new T.SphereGeometry(1, 20, 14)
const X = new T.Vector3()

function modelKopya(ad: string): { g: T.Group; golge: T.Mesh | null } {
  const g = (kalip as Record<string, T.Group>)[ad]!.clone(true)
  g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0)
  let golge: T.Mesh | null = null
  g.traverse(o => { if (o.name == 'golge') golge = o as T.Mesh })
  if (golge) { const z = golge as T.Mesh; z.removeFromParent(); z.material = (z.material as T.Material).clone() }
  return { g, golge }
}

export class Gozler {
  kok = new T.Group()
  private goz: { b: T.Mesh; p: T.Mesh; l: T.Mesh }[] = []
  private kirp = 1 + Math.random() * 3
  private bx = 0
  private by = 0
  private r = 0.05
  constructor() {
    for (let i = 0; i < 2; i++) {
      const b = new T.Mesh(kure, beyaz), p = new T.Mesh(kure, siyah), l = new T.Mesh(kure, parlak)
      b.castShadow = false; this.kok.add(b, p, l); this.goz.push({ b, p, l })
    }
  }
  yerlestir(gor: string | GozYeri): void {
    const [a, y, z, r, x = 0] = typeof gor != 'string' ? gor : GOZ_OZEL[gor] ?? GOZ[gor]!.goz
    this.r = r; this.kok.position.set(x, y, z)
    this.goz.forEach((g, i) => { g.b.position.set((i ? 1 : -1) * a, 0, 0) })
  }
  /** ac: 0 kapalı/yok, 1 açık. hedef: bakılan nokta (eşyanın kendi uzayında). saskin: göz bebekleri küçülür. */
  ciz(dt: number, ac: number, hedef: T.Vector3 | null, saskin = 0): void {
    this.kok.visible = ac > 0.02
    if (!this.kok.visible) return
    this.kirp -= dt
    if (this.kirp < -0.13) this.kirp = 1.2 + Math.random() * 3.2
    const kap = this.kirp < 0 ? Math.sin((-this.kirp / 0.13) * Math.PI) : 0, r = this.r, h = hedef ? X.copy(hedef).sub(this.kok.position) : X.set(0, 0, 1), u = h.length() || 1
    const tx = kis(h.x / u * 1.3, -0.62, 0.62), ty = kis(h.y / u * 1.3, -0.5, 0.5)
    this.bx += (tx - this.bx) * sonum(10, dt); this.by += (ty - this.by) * sonum(10, dt)
    const dik = Math.max(0.08, (1 - kap * 0.94)) * ac
    for (const g of this.goz) {
      const x = g.b.position.x, pr = r * (0.56 - 0.24 * saskin)
      g.b.scale.set(r * ac, r * dik * (1 + 0.12 * saskin), r * 0.62 * ac)
      g.p.position.set(x + this.bx * r * 0.62, this.by * r * 0.6 * dik, r * 0.42 * ac); g.p.scale.set(pr * ac, pr * dik, r * 0.30 * ac)
      g.l.position.set(g.p.position.x - r * 0.18, g.p.position.y + r * 0.20 * dik, r * 0.70 * ac); g.l.scale.setScalar(r * 0.13 * ac * Math.min(1, dik * 1.4))
    }
  }
}

/** Tren geçerken evin titremesi, 0..1: canlı da gerçek de aynı titrer. */
export const sarsinti = { v: 0, t: 0 }

export class EsyaGorunum {
  kok = new T.Group()
  private govde = new T.Group()
  private model!: T.Group
  golge: T.Mesh | null = null
  private gozler: Gozler | null = null
  private ayaklar: T.Group[] = []
  /** Giydiği ayakkabı çifti (CIFTLER sırası); canlanmadan önce verilir. */
  cift = 0
  /** Aralıksız yürüdüğü süre: sinsi eşyanın gözleri ve ayakkabıları geç çıkar. */
  yolT = 0
  private gor = ''
  private es = 0
  private esH = 0
  private yerde = true
  private donT = 0
  private donS = 0
  private kendi = false
  private slotT = 0
  private acik = 0
  private ayakA = 0
  private yalpaRz = 0
  /** Kucaktayken nakliyeci görünümü yazar. */
  el: { x: number; y: number; z: number; rx: number; ry: number; rz: number } | null = null
  /** Kapanışta oynasın; görünümün kendi evresi. */
  dans = 0
  canli = false
  saskin = 0
  civili = false
  solan = new Solan()
  private kirikT = 0
  private yon: number
  e: Esya
  constructor(e: Esya) {
    this.e = e; this.yon = e.yon; this.kok.add(this.govde); S.add(this.kok); this.tak(e.gor); this.ciz(0.016, null)
  }
  sil(): void { this.solan.sil(); S.remove(this.kok); this.golgeSil() }
  private golgeSil(): void {
    if (!this.golge) return
    S.remove(this.golge); const i = yan.gizle.indexOf(this.golge); if (i >= 0) yan.gizle.splice(i, 1)
    ;(this.golge.material as T.Material).dispose(); this.golge = null
  }
  private tak(ad: string): void {
    if (ad == this.gor) return
    this.gor = ad; this.model?.removeFromParent(); this.golgeSil()
    const m = modelKopya(ad); this.model = m.g; this.govde.add(m.g); this.golge = m.golge
    this.solan.sil()
    if (m.golge) { S.add(m.golge); yan.gizle.push(m.golge) }
    this.gozler?.yerlestir(ad)
  }
  private canliKur(): void {
    if (this.gozler) return
    this.gozler = new Gozler(); this.gozler.yerlestir(this.gor); this.govde.add(this.gozler.kok)
    for (let i = 0; i < 2; i++) { const a = ayakkabi(this.cift); this.kok.add(a); this.ayaklar.push(a) }
  }
  /** Slot gösterisi: eşya sırayla başka eşyalara benzer, sonra yerine oturur. */
  /** kendi: oyuncunun kendi dönüşümü; yerinden zıplayıp bir tur döner. */
  donusGoster(sn: number, kendi = false): void { this.donT = this.donS = sn; this.slotT = 0; this.kendi = kendi; this.canliKur() }
  get donuyor(): boolean { return this.donT > 0 }
  /** Zıplama itkisi gibi dışarıdan verilen esneme. */
  esnet(v: number): void { this.esH += v }

  /** Doluysa eşya bu yerde ve duruşta çizilir. */
  donuk: { x: number; y: number; z: number; yon: number } | null = null
  /** Çözülünce arada olanlar iz bırakmaz: dönüşme bitmiş, esneme durmuştur. */
  don(dur: boolean): void { if (!dur) { if (this.donuk) { this.donuk = null; this.donT = this.es = this.esH = 0; this.yerde = this.e.yerde } } else this.donuk ??= { x: this.e.x, y: this.e.y, z: this.e.z, yon: this.yon } }
  /** goster: canlılık belirtileri bu bakışta görünsün mü (0..1). hedef: gözlerin baktığı dünya noktası. */
  ciz(dt: number, hedef: T.Vector3 | null, goster = 0): void {
    const e = this.e
    if (this.donuk) { /* bakılmıyor: olduğu gibi kalır */ } else if (this.donT > 0) {
      this.donT -= dt; this.slotT -= dt
      if (this.donT <= 0) { this.tak(e.gor); this.esH += 7 } else if (this.slotT <= 0) { this.slotT = 0.075 + 0.09 * (1 - this.donT / this.donS); const t = TUR[TURLER[Math.floor(Math.random() * TURLER.length)]!]!; this.tak(t.gor[0]!); this.esH += 2.4 }
    } else if (this.gor != e.gor) this.tak(e.gor)
    // esneme yayı: iniş bastırır, sıçrama uzatır
    if (!this.donuk) {
      if (this.yerde && !e.yerde && e.vy > 0) this.esH += 2.6
      if (!this.yerde && e.yerde) this.esH -= 4.2
      this.yerde = e.yerde
    }
    if (!this.donuk) this.esH += (-this.es * 260 - this.esH * 15) * dt; this.es = kis(this.es + this.esH * dt, -0.34, 0.4)
    const s = 1 + this.es, sy = Math.max(0.6, s), sx = 1 / Math.sqrt(sy)

    const boyut = e.kucuk ? 0.66 : e.tur.boy == 'orta' ? 0.98 : 1.32
    const yuru = Math.max(e.yuruyor, this.dans, e.serbest && e.atladi ? 0.8 : 0), hedefA = goster * yuru
    if (hedefA > 0.01 || goster > 0.01) this.canliKur()
    this.ayakA += (hedefA - this.ayakA) * sonum(hedefA > this.ayakA ? 22 : 16, dt); this.acik += (goster - this.acik) * sonum(goster > this.acik ? 14 : 24, dt)
    const f = e.faz, kalk = 0.135 * boyut * this.ayakA, sal = Math.sin(f) * 0.075 * this.ayakA * (e.tur.h > 1.2 ? 0.55 : 1)
    if (e.kirik) this.kirikT += dt
    const kr = e.kirik ? yum(0, 0.25, this.kirikT) * (e.kucuk ? 1.4 : 1) : 0, o = this.el
    const u = this.kendi && this.donT > 0 ? 1 - this.donT / this.donS : 0, havada = Math.sin(Math.PI * Math.min(1, u * 1.04)) * 0.42, tur = Math.PI * 2 * yum(0, 1, u)
    const y = this.donuk ?? e; this.yon = e.serbest ? this.yon + aci(this.yon, y.yon) * sonum(30, dt) : e.yon
    this.kok.position.set(o ? o.x : y.x, (o ? o.y : y.y) + kalk + havada + Math.abs(Math.cos(f)) * 0.035 * boyut * this.ayakA - kr * 0.02, o ? o.z : y.z)
    this.yalpaRz += ((o ? o.rz : sal) - this.yalpaRz) * (o ? 1 : sonum(30, dt))
    this.kok.rotation.set((o ? o.rx : 0) + kr * 0.1, o ? o.ry : this.yon + tur, this.yalpaRz + kr * 0.17, 'YXZ')
    if (sarsinti.v > 0 && e.serbest) { const b = sarsinti.v * (e.kucuk ? 1.3 : e.tur.boy == 'orta' ? 0.9 : 0.55), i = e.id; this.kok.position.y += Math.abs(Math.sin(sarsinti.t * 19 + i * 1.7)) * 0.03 * b; this.kok.rotation.z += Math.sin(sarsinti.t * 33 + i * 2.3) * 0.045 * b; this.kok.rotation.y += Math.sin(sarsinti.t * 23 + i) * 0.05 * b }
    this.govde.scale.set(sx, sy, sx)
    if (this.gozler) {
      if (hedef) { X.copy(hedef); this.kok.updateMatrixWorld(); this.kok.worldToLocal(X) }
      this.gozler.ciz(dt, this.acik, hedef ? X.clone() : null, this.saskin)
      this.ayaklar.forEach((a, i) => {
        a.visible = this.ayakA > 0.03
        if (!a.visible) return
        const k = i ? 1 : -1, q = f + (i ? Math.PI : 0), [ax, az, ao] = AYAKLI[e.tur.kod] ?? [Math.min(e.tur.en * 0.24, 0.2), 0, 1], g = boyut * ao * Math.min(1, 0.4 + this.ayakA * 0.6)
        a.scale.set(g, g * Math.max(0.2, this.ayakA), g)
        a.position.set(k * ax, -kalk - Math.abs(Math.cos(f)) * 0.035 * boyut * this.ayakA + Math.max(0, Math.sin(q)) * (az ? 0.02 : 0.085) * boyut * this.ayakA, az + Math.cos(q) * 0.11 * boyut * this.ayakA)
        a.rotation.x = -Math.cos(q) * 0.35 * this.ayakA
      })
    }
    this.yolT = e.yuruyor > 0.15 ? this.yolT + dt : 0
    this.solan.ciz(this.model)
    if (this.golge) {
      const y = e.serbest || e.kamyonda ? (e.yerde ? e.y : zemin(e.x, e.z, e.y, e.kucuk)) : 0, h = this.kok.position.y - y - kalk, b = this.golge.userData.yer ??= this.golge.position.clone()
      const cs = Math.cos(this.kok.rotation.y), sn = Math.sin(this.kok.rotation.y)
      this.golge.position.set(this.kok.position.x + b.x * cs + b.z * sn, y + 0.005, this.kok.position.z - b.x * sn + b.z * cs); this.golge.rotation.set(-Math.PI / 2, 0, this.kok.rotation.y)
      ;(this.golge.material as T.MeshBasicMaterial).opacity = 0.78 * Math.max(0, 1 - Math.max(0, h) * 2.6) * (1 - 0.35 * this.ayakA) * this.solan.solma; this.golge.visible = (this.golge.material as T.MeshBasicMaterial).opacity > 0.02
    }
  }
}

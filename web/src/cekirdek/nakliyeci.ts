// Nakliyeci: hareket ve elindeki iş. İşler (kaldır, indir, salla, çivile) üreteç olarak sırayla yürür. Beden çizimi görünümde.
import type { Esya } from './esya.ts'
import { duvardanCik, mobilyadanCik, yukseklik } from './oda.ts'
import { aci, kis, sonum, yum } from './sayi.ts'

type Is = Generator<undefined, void, void>
export class Nakliyeci {
  x = 0; y = 0; z = 0; yon = 0; hiz = 0; donHiz = 0
  comel = 0; tut = 0; kaldirma = 0
  /** Sallama yönü (-1, 0, 1), sallamadan önceki gerilme, nişan alma. */
  itme = 0; geril = 0; nisan = 0
  yuk: Esya | null = null
  /** Görüş açısı çarpanı: karanlıkta yalnız lambanın vurduğu yeri görür. */
  dar = 1
  /** Gözü kamaştı: kalan süre boyunca kimseyi göremez. */
  kor = 0
  hedef: Esya | null = null
  is: Is | null = null
  gir = { x: 0, z: 0 }
  carpan = 1
  temas = new Map<number, number>()
  private dt = 0.016
  private donY = 0

  get mesgul(): boolean { return this.is != null }
  get dolu(): boolean { return this.yuk != null }
  yerlestir(x: number, z: number, yon: number): void {
    Object.assign(this, { x, z, y: yukseklik(z), yon, hiz: 0, donHiz: 0, comel: 0, tut: 0, kaldirma: 0, itme: 0, geril: 0, nisan: 0, yuk: null, hedef: null, is: null })
  }
  yap(g: Is): void { this.is ??= g }
  *bekle(s: number, f?: (t: number) => void): Is {
    for (let t = 0; t < s;) { t += this.dt; f?.(Math.min(1, t / s)); yield }
  }
  *don(h: number, s = 1.4): Is {
    for (let t = 0; t < s; t += this.dt) {
      const f = aci(this.yon, h)
      this.donHiz += (kis(f * 7, -5, 5) - this.donHiz) * sonum(14, this.dt); this.hiz += -this.hiz * sonum(12, this.dt)
      if (Math.abs(f) < 0.04 && Math.abs(this.hiz) < 0.04) break
      yield
    }
    this.donHiz = 0; this.hiz = 0
  }
  /** Eşyanın kucaktaki açısı: bakışımlı eşyada en yakın dönüş seçilir. */
  private yukYon(e: Esya): number {
    const t = e.tur, h = this.yon + t.don
    if (t.sim === 0) return this.yon + aci(this.yon, e.yon)
    return t.sim == 2 && Math.abs(aci(e.yon, h)) >= Math.PI / 2 ? h + Math.PI : h
  }
  *kaldir(e: Esya, bitti: () => void): Is {
    const n = e.tur
    yield* this.don(Math.atan2(e.x - this.x, e.z - this.z), 0.5)
    if (!e.serbest) return
    this.yuk = e; e.tasiniyor = true; e.hiz = 0; e.yuruyor = 0; e.vy = 0
    const x0 = this.x, z0 = this.z, dx = Math.sin(this.yon), dz = Math.cos(this.yon), a0 = e.yon, ex = e.x, ey = e.y, ez = e.z, fark = aci(a0, this.yukYon(e)), egil = kis(1 - ey / 0.8, 0, 1)
    const p = { x: e.x - dx * n.il, y: 0, z: e.z - dz * n.il }
    mobilyadanCik(p, 0.25, false); duvardanCik(p, 0.25, true)
    e.tasYon = fark + a0 - this.yon
    yield* this.bekle(0.3, t => {
      const u = yum(0, 1, t)
      this.x = x0 + (p.x - x0) * u; this.z = z0 + (p.z - z0) * u; this.hiz = 0
      this.comel = egil * u; this.tut = yum(0.3, 1, t); e.yon = a0 + fark * u
    })
    yield* this.bekle(0.4, t => {
      const u = yum(0, 1, t); this.kaldirma = u; this.comel = egil * (1 - yum(0.1, 1, t)) + 0.06 * u
      const h = this.kucak(e); e.x = ex + (h.x - ex) * u; e.z = ez + (h.z - ez) * u; e.y = ey + (h.y - ey) * u; e.tutus = u
    })
    bitti()
  }
  /** Kucaktaki eşyanın yeri. */
  kucak(e: Esya): { x: number; y: number; z: number } {
    const n = e.tur
    return { x: this.x + Math.sin(this.yon) * n.il, y: this.y + n.kal, z: this.z + Math.cos(this.yon) * n.il }
  }
  *indir(bitti: (e: Esya) => void): Is {
    const e = this.yuk
    if (!e) return
    yield* this.bekle(0.42, t => { this.comel = 0.06 + 0.94 * yum(0, 0.9, t); this.kaldirma = 1 - yum(0.05, 1, t); this.hiz *= 0.8 })
    this.birak(e); bitti(e)
    yield* this.bekle(0.26, t => { this.tut = 1 - yum(0, 0.6, t); this.comel = 1 - yum(0.05, 1, t) })
    this.tut = this.comel = 0
  }
  birak(e: Esya): void { e.tasiniyor = false; e.yalpa = null; e.tutus = 0; e.y = yukseklik(e.z); e.vy = 0; e.yerde = true; this.yuk = null; this.kaldirma = 0 }
  *salla(yon: number, olay: () => void): Is {
    const e = this.yuk
    if (!e) return
    this.hiz *= 0.3; this.itme = yon; e.yalpa = { t: 0, yon, A: e.A, k: e.k, ek: [] }; olay()
    yield* this.bekle(1.15, () => { this.hiz *= 0.86; this.donHiz *= 0.8 })
    this.itme = 0
    if (e.yalpa && e.yalpa.t > 1.05) e.yalpa = null
  }
  *civile(e: Esya, ates: () => void): Is {
    yield* this.don(Math.atan2(e.x - this.x, e.z - this.z), 0.5)
    this.hedef = e
    yield* this.bekle(0.24, t => { this.nisan = yum(0, 1, t) })
    ates()
    yield* this.bekle(0.4)
    yield* this.bekle(0.2, t => { this.nisan = 1 - t })
    this.nisan = 0; this.hedef = null
  }
  /** Serbest yürüyüş: gir = dünya yönünde istek (boyu 0..1). */
  private yuru(hizMax: number, donMax: number): void {
    const dt = this.dt, b = Math.min(1, Math.hypot(this.gir.x, this.gir.z))
    if (b < 0.06) { this.hiz += -this.hiz * sonum(11, dt); this.donHiz += -this.donHiz * sonum(14, dt); return }
    let f = aci(this.yon, Math.atan2(this.gir.x, this.gir.z))
    if (Math.abs(f) > 2.4) { this.donY = this.donY || Math.sign(f) || 1; f = Math.abs(f) * this.donY } else this.donY = 0 // tam arkaya dönerken yön kararsız kalmasın
    this.donHiz += (kis(f * 9, -donMax, donMax) - this.donHiz) * sonum(16, dt)
    const h = hizMax * b * Math.max(0.05, Math.cos(Math.min(1.45, Math.abs(f) * 0.85)))
    this.hiz += (h - this.hiz) * sonum(8, dt)
  }
  guncelle(dt: number, serbest: boolean): void {
    this.dt = dt; this.kor = Math.max(0, this.kor - dt)
    if (this.is) { if (this.is.next().done) this.is = null } else if (serbest) {
      const y = this.yuk, h = !y ? 2.45 : y.kucuk ? 2.0 : y.tur.boy == 'buyuk' ? 1.45 : 1.65
      this.yuru(h * this.carpan, y ? (y.kucuk ? 5 : 3.6) : 7)
    }
    this.yon += this.donHiz * dt
    this.x += Math.sin(this.yon) * this.hiz * dt; this.z += Math.cos(this.yon) * this.hiz * dt
    this.y += (yukseklik(this.z) - this.y) * sonum(20, dt)
  }
  /** El bitti: başladığı işi bitirir, yürüyorsa durur. */
  dur(dt: number): void {
    if (!this.is) { this.hiz -= this.hiz * sonum(9, dt); this.donHiz -= this.donHiz * sonum(14, dt) }
    this.guncelle(dt, false)
  }
  /** Çarpışmalar bittikten sonra kucaktaki eşya bedene bağlanır. */
  yukuTasi(): void {
    const e = this.yuk
    if (!e || (this.kaldirma < 1 && e.tutus < 1)) return
    const k = this.kucak(e), a = this.kaldirma
    e.x = k.x; e.z = k.z; e.y = Math.max(yukseklik(e.z) * (1 - a), this.y * a + e.tur.kal * a); e.yon = this.yon + e.tasYon
  }
}

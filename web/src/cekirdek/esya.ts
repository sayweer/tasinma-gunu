// Bir eşyanın oyundaki hâli. Saklanan da bir eşyadır; farkı yürüyebilmesi ve dönüşebilmesidir.
import { BOY, TUR, type Tur } from './katalog.ts'
import { esyaDuvari, mobilyadanCik, odayaBak, TERS_PAYI, YON_SAPMA, yukseklik, zemin } from './oda.ts'
import { aci, kesir, sonum, uzaklik, yum } from './sayi.ts'

export const YER_CEKIMI = 11.5
const D = Math.PI / 180
export interface EkYalpa { t: number; s: number; A: number; yon: number }
export interface Yalpa { t: number; yon: number; A: number; k: number; ek: EkYalpa[] }
interface Yol { x0: number; y0: number; z0: number; a0: number; x: number; z: number; a: number; t: number; s: number }

const YERLESME = 0.32
export const OTURMA = 0.3
/** Tavan kirişlerinin altı. */
const TAVAN = 3
export class Esya {
  tur: Tur
  gor: string
  y = 0
  vy = 0
  yerde = true
  hiz = 0
  /** Yürüyüş evresi ve hoplama; görünüm okur. */
  faz = 0
  yuruyor = 0
  /** Durduktan sonra kalan yerleşme dönüşü ve döneceği yön. */
  private yerles = 0
  private yerYon = 0
  /** Kendi isteğiyle havada: istemeden düşen canlı eşya gerçeğinden ayırt edilmez. */
  atladi = false
  /** Konduktan ya da dönüştükten sonra komşularının içinden sıyrılma süresi; gerçek eşyada da işler. */
  oturma = 0
  /** Sıkışan komşuların birbirine yer açma sayısı; sonsuza dek itişmesinler. */
  oturSay = 0
  /** Gerçek de olsa şüpheli sallanan eşya; dönüşünce de gevşek kalır. */
  gevsek = false
  A = 8 * D
  k = 3.5
  yalpa: Yalpa | null = null
  tasiniyor = false
  tasYon = 0
  kamyonda = false
  kirik = false
  /** Yakalanan saklanan: çivili kalır, bir daha kaldırılamaz ve hedef olmaz. */
  donuk = false
  /** Bir oyuncunun (no) ittiği ya da dönüştürdüğü gerçek eşya: nakliyeci o ana (t) kadar kuşkulanırsa puanı onundur. */
  tuzak: { no: number; t: number } | null = null
  /** Bu eşya elde bir kez tuzak puanı verdi: aynı eşyayla puan biriktirilmez. */
  tuzakBitti = false
  /** Bacadan düşenin çevresindeki kurum bulutunun kalan süresi; dağılana kadar kimse göremez. */
  kurum = 0
  git: Yol | null = null
  /** Saklananın sırası; gerçek eşyada -1. */
  kacak = -1
  /** Kucakta: 0 yerde, 1 göğüste. Nakliyeci yazar. */
  tutus = 0
  bekle = 0
  id: number
  x: number
  z: number
  yon: number
  constructor(id: number, kod: string, gor: string | null, x: number, z: number, yon: number) {
    this.id = id; this.x = x; this.z = z; this.yon = yon
    this.tur = TUR[kod]!
    this.gor = gor ?? this.tur.gor[0]!
  }
  get kucuk(): boolean { return this.tur.boy == 'kucuk' }
  get serbest(): boolean { return !this.tasiniyor && !this.kamyonda && !this.git }
  donus(kod: string, gor?: string): void {
    this.tur = TUR[kod]!
    this.gor = gor ?? this.tur.gor[0]!
    this.yalpaKur(); this.yerde = false; this.oturma = OTURMA; this.oturSay = 0
  }
  yalpaKur(): void { this.A = 8 * D * BOY[this.tur.boy].yalpa * (this.gevsek ? 1.6 : 1); this.k = this.gevsek ? 2.3 : 3.5 }
  /** Nakliyeci kavradı: yarım kalan hareketi bırakır, yere konunca sürdürmez. */
  tutuldu(): void { this.tasiniyor = true; this.hiz = 0; this.yuruyor = 0; this.vy = 0; this.yerles = 0; this.atladi = false }
  kondu(): void { this.yerde = false; this.oturma = OTURMA; this.oturSay = 0 }
  /** Yürüyüş isteği (dünya yönünde, boyu 0..1). */
  yuru(ix: number, iz: number, dt: number): void {
    const b = Math.min(1, Math.hypot(ix, iz)), h = b < 0.06 ? 0 : b * BOY[this.tur.boy].hiz * (this.tur.huner == 'hizli' ? 1.5 : 1) * (this.yerde ? 1 : 0.74) // havada yavaşlar: masayı aşıp geçmesin
    this.hiz += (h - this.hiz) * sonum(h > this.hiz ? 11 : this.tur.huner == 'hizli' ? 7 : 20, dt)
    if (this.hiz < 0.05) {
      this.hiz = 0; this.yuruyor = Math.max(0, this.yuruyor - dt * 7)
      // Duran canlı eşya gerçekler gibi odaya döner: yürüdüğü yöne (duvara) bakıp kalması onu ele veriyordu.
      if (this.yerles > 0) {
        if (this.yerles == YERLESME) { const u = kesir(this.x * 12.9 + this.z * 78.2), v = kesir(this.x * 41.3 - this.z * 23.7); this.yerYon = v < TERS_PAYI ? this.yon : odayaBak(this.x, this.z) + (u - 0.5) * YON_SAPMA }
        this.yerles -= dt; this.yon += aci(this.yon, this.yerYon) * sonum(15, dt)
      }
      return
    }
    this.yerles = YERLESME
    if (b >= 0.06) this.yon += aci(this.yon, Math.atan2(ix, iz)) * sonum(8, dt)
    const u = b < 0.06 ? 0 : 1 / b
    this.x += ix * u * this.hiz * dt; this.z += iz * u * this.hiz * dt
    this.yuruyor = Math.min(1, this.yuruyor + dt * 8); this.faz += dt * (9 + this.hiz * 2.6)
  }
  zipla(): boolean {
    if (!this.yerde || !this.serbest) return false
    this.vy = BOY[this.tur.boy].zipla * (this.tur.huner == 'yayli' ? 1.27 : 1); this.yerde = false; this.atladi = true
    return true
  }
  /** Düşme, mobilya, duvar. Döner: bu karede yere çarpma hızı (0: çarpmadı). */
  fizik(dt: number, L: readonly Esya[]): number {
    const r = this.tur.yar * 0.86
    mobilyadanCik(this, r * (this.kucuk ? 0.8 : 1), this.kucuk); esyaDuvari(this, r)
    let h = zemin(this.x, this.z, this.y, this.kucuk)
    if (this.kucuk) for (const e of L) if (e !== this && e.serbest && e.tur.ustu && !e.kirik) { const u = e.y + e.tur.ustu; if (u > h && u <= this.y + 0.09 && uzaklik(e, this) < Math.min(e.tur.en, e.tur.derin) * 0.5) h = u }
    if (this.y > h + 1e-3 || this.vy > 0) {
      this.yerde = false; this.vy -= YER_CEKIMI * dt; this.y += this.vy * dt
      if (this.z < 3.3 && this.y + this.tur.h > TAVAN) { this.y = TAVAN - this.tur.h; this.vy = Math.min(0, this.vy) }
      if (this.y <= h) { const v = -this.vy; this.y = h; this.vy = 0; this.yerde = true; this.atladi = false; this.oturma = OTURMA; this.oturSay = 0; return v }
      return 0
    }
    this.y = h; this.vy = 0; this.yerde = true; this.atladi = false
    return 0
  }
  /** Kamyona kayma ve yalpanın sönmesi. */
  adim(dt: number): void {
    if (this.yalpa) this.yalpa.t += dt
    if (!this.git) return
    const g = this.git
    g.t = Math.min(1, g.t + dt / g.s)
    const u = yum(0, 1, g.t)
    this.x = g.x0 + (g.x - g.x0) * u; this.z = g.z0 + (g.z - g.z0) * u; this.yon = g.a0 + (g.a - g.a0) * u; this.y = yukseklik(this.z)
    if (g.t >= 1) this.git = null
  }
}

/** Sallanan eşyanın yana yatışı: gerçek eşya söner, geç kalan saklanan fazladan yalpalar (ek). */
export function yalpaAci(y: Yalpa | null): number {
  if (!y) return 0
  let a = y.A * Math.sin(2 * Math.PI * 2.2 * y.t) * Math.exp(-y.k * y.t) * y.yon
  for (const k of y.ek) { const u = (y.t - k.t) / k.s; if (u > 0 && u < 1) a += k.A * Math.sin(Math.PI * 2 * u) * (1 - u * 0.45) * k.yon }
  return a
}

/** Yürüyen cisim ile duran eşyalar: önce durdurur, yürümeyi sürdürürse eşya kayar. Değip duran itmez. İtilen eşyaları döner. */
export function carpis(kim: { x: number; y: number; z: number; hiz: number; temas: Map<number, number> }, r: number, h: number, L: readonly Esya[], dt: number, haric: Esya | null, iter: boolean, ustte = false): Esya[] {
  const itilen: Esya[] = []
  for (const e of L) {
    if (e === haric || !e.serbest || e.y > kim.y + h || kim.y > e.y + e.tur.h - 0.04 || (e.tur.ustu && kim.y > e.y + e.tur.ustu - 0.09)) continue
    const dx = e.x - kim.x, dz = e.z - kim.z, u = Math.hypot(dx, dz) || 1e-3, m = r + e.tur.yar * 0.92
    if (u >= m) continue
    const nx = dx / u, nz = dz / u, t = (kim.temas.get(e.id) ?? 0) + dt * 2
    kim.temas.set(e.id, t)
    let it = 0
    if (iter && kim.hiz > 0.05 && t > (e.kucuk ? 0.18 : 0.6) && (e.y < 0.1 || (ustte && e.kucuk))) {
      const v = (e.tur.boy == 'buyuk' ? 0.45 : e.kucuk ? 1.5 : 0.75) * dt, p = { x: e.x + nx * v, y: e.y, z: e.z + nz * v }
      mobilyadanCik(p, e.tur.yar * 0.86, ustte && e.kucuk); esyaDuvari(p, e.tur.yar * 0.86)
      const bos = L.every(o => o === e || o === haric || !o.serbest || Math.abs(o.y - e.y) > 0.3 || uzaklik(o, p) >= (o.tur.yar + e.tur.yar) * 0.86 || uzaklik(o, p) >= uzaklik(o, e))
      if (bos && uzaklik(p, e) > v * 0.5) { it = v; e.x = p.x; e.z = p.z; e.bekle = 0.3; itilen.push(e) }
    }
    kim.x += -nx * (m - u) + nx * it; kim.z += -nz * (m - u) + nz * it
  }
  for (const [k, t] of kim.temas) if (t - dt <= 0) kim.temas.delete(k); else kim.temas.set(k, t - dt)
  return itilen
}

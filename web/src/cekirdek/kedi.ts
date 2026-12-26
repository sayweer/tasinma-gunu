// Evin kedisi: gezer, mobilyaya sıçrar, küçük eşyaları devirir. Çok oyunculuda yakalanan oyuncu bir kediyi yönetir.
import { carpis, type Esya } from './esya.ts'
import { DUZLUKLER, SINIR, esyaDuvari, mobilyadanCik, zemin } from './oda.ts'
import { aci, sec, sonum, uzaklik, type Rasgele } from './sayi.ts'
import { Rota } from './yol.ts'

/** Kedinin çarpma yarıçapı. */
export const KEDI_R = 0.13
const HIZ = 2.3, ZIPLA = 5.1
export class Kedi {
  x: number; y = 0; z: number; yon: number
  vy = 0; hiz = 0; faz = 0; yerde = true
  /** 0 ayakta, 1 oturuyor. */
  otur = 0
  temas = new Map<number, number>()
  istek = { x: 0, z: 0 }
  /** Yöneten saklananın sırası; -1 kendi başına. */
  sahip = -1
  uzak: ((dt: number) => void) | null = null
  miyavT = 0
  /** Son adımda yerinden oynattığı eşyalar. */
  itilen: Esya[] = []
  private dur = 0
  private bot: KediBot | null
  private r: Rasgele
  constructor(x: number, z: number, yon: number, r: Rasgele) { this.x = x; this.z = z; this.yon = yon; this.r = r; this.bot = new KediBot(this, r) }
  yonet(no: number): void { this.sahip = no; this.bot = null; this.istek = { x: 0, z: 0 } }
  /** Yöneten koptu: dönene kadar kedi kendi başına gezer. */
  bosta(): void { this.uzak = null; this.istek = { x: 0, z: 0 }; this.bot = new KediBot(this, this.r) }
  zipla(): boolean { if (!this.yerde) return false; this.vy = ZIPLA; this.yerde = false; return true }
  adim(dt: number, L: readonly Esya[], nak: { x: number; z: number; y: number }): void {
    this.miyavT = Math.max(0, this.miyavT - dt)
    if (this.uzak) { this.uzak(dt); return }
    this.bot?.adim(dt, L)
    const { x: ix, z: iz } = this.istek, b = Math.min(1, Math.hypot(ix, iz)), h = b < 0.06 ? 0 : b * HIZ
    this.hiz += (h - this.hiz) * sonum(h > this.hiz ? 9 : 14, dt)
    if (this.hiz < 0.04) this.hiz = 0
    if (b >= 0.06) { this.yon += aci(this.yon, Math.atan2(ix, iz)) * sonum(9, dt); this.x += (ix / b) * this.hiz * dt; this.z += (iz / b) * this.hiz * dt; this.faz += dt * (5 + this.hiz * 4.4) }
    this.dur = this.hiz > 0.1 || !this.yerde ? 0 : this.dur + dt
    this.otur += ((this.dur > 1.1 ? 1 : 0) - this.otur) * sonum(5, dt)
    this.itilen = carpis(this, KEDI_R, 0.4, L, dt, null, true, true)
    const u = uzaklik(this, nak); if (u < 0.36 && Math.abs(nak.y - this.y) < 1) { this.x = nak.x + ((this.x - nak.x) / (u || 1)) * 0.36; this.z = nak.z + ((this.z - nak.z) / (u || 1)) * 0.36 }
    mobilyadanCik(this, KEDI_R, true); esyaDuvari(this, KEDI_R)
    let g = zemin(this.x, this.z, this.y, true)
    for (const e of L) if (e.serbest && e.tur.ustu && !e.kirik) { const t = e.y + e.tur.ustu; if (t > g && t <= this.y + 0.09 && uzaklik(e, this) < Math.min(e.tur.en, e.tur.derin) * 0.5) g = t }
    if (this.y > g + 1e-3 || this.vy > 0) { this.yerde = false; this.vy -= 11.5 * dt; this.y += this.vy * dt; if (this.y <= g) { this.y = g; this.vy = 0; this.yerde = true } } else { this.y = g; this.vy = 0; this.yerde = true }
  }
}

class KediBot {
  private h: { x: number; y: number; z: number } | null = null
  private bek = 2
  private t = 0
  private rota = new Rota(0.16)
  /** Varınca iteceği yön ve kalan itme süresi. */
  private it: { x: number; z: number } | null = null
  private itT = 0
  private k: Kedi
  private r: Rasgele
  constructor(k: Kedi, r: Rasgele) { this.k = k; this.r = r }
  /** Çoğu gezinti bir eşyayı itmekle biter: yeri değişen her eşya canlı sayılamaz, saklananlara örtü olur. */
  private sec(L: readonly Esya[]): void {
    const r = this.r, k = this.k, hedefler = L.filter(e => e.serbest && e.tur.boy != 'buyuk' && e.y < 1.1 && !e.donuk); this.t = 0; this.it = null
    if (hedefler.length && r() < 0.62) {
      const e = sec(hedefler, r), u = uzaklik(e, k) || 1, m = KEDI_R + e.tur.yar + 0.1
      this.it = { x: (e.x - k.x) / u, z: (e.z - k.z) / u }; this.h = { x: e.x - this.it.x * m, y: e.y, z: e.z - this.it.z * m }
    } else if (r() < 0.4) { const d = sec(DUZLUKLER.filter(d => d.yer && d.ust < 1.2), r); this.h = { x: d.x + (r() - 0.5) * d.hx, y: d.ust, z: d.z + (r() - 0.5) * d.hz } } else {
      const p = { x: SINIR.x0 + 0.4 + r() * 7.2, y: 0, z: SINIR.z0 + 0.4 + r() * 5.6 }
      mobilyadanCik(p, 0.2, false); esyaDuvari(p, 0.2); this.h = p
    }
  }
  adim(dt: number, L: readonly Esya[]): void {
    const k = this.k
    k.istek = { x: 0, z: 0 }
    if (this.itT > 0 && this.it) { this.itT -= dt; k.istek = { x: this.it.x * 0.5, z: this.it.z * 0.5 }; return }
    if ((this.bek -= dt) > 0) return
    if (!this.h) { this.sec(L); return }
    const h = this.h, u = Math.hypot(h.x - k.x, h.z - k.z); this.t += dt
    if ((u < 0.16 && Math.abs(k.y - h.y) < 0.12) || this.t > 6.5) { if (this.it && this.t <= 6.5) this.itT = 0.9 + this.r() * 0.9; this.h = null; this.bek = 1.2 + this.r() * 4; return }
    if (h.y > 0.2 && u < 1.0) { if (k.yerde && k.y < h.y - 0.1) k.zipla(); const f = !k.yerde && k.y < h.y ? 0.3 : 0.62; k.istek = { x: ((h.x - k.x) / (u || 1)) * f, z: ((h.z - k.z) / (u || 1)) * f }; return }
    const y = this.rota.yon(k, h, L, [], dt, 0.1), f = 0.62; if (y) k.istek = { x: y.x * f, z: y.z * f }
  }
}

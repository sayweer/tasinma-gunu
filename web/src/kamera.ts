// Kameralar: açılış, nakliyeci arkası, eşya arkası, kucakta, kamyon içi, yakalanma ve kapanış.
import * as T from 'three'
import type { El, Saklanan } from './cekirdek/el.ts'
import { arada } from './cekirdek/gorus.ts'
import { yalpaAci, type Esya } from './cekirdek/esya.ts'
import type { Nakliyeci } from './cekirdek/nakliyeci.ts'
import { KAPI_X, PERDE } from './cekirdek/oda.ts'
import { aci, sonum, uzaklik, yum } from './cekirdek/sayi.ts'
import { gir } from './arayuz.ts'
import type { EsyaGorunum } from './gorunum/esya-gorunum.ts'
import type { KediGorunum } from './gorunum/kedi-gorunum.ts'
import { Solan } from './gorunum/solan.ts'
import { K, R, disi, duvarOn } from './gorunum/dunya.js'
import { pencere } from './gorunum/malzeme.js'

export type Bakis = 'acilis' | 'hazirlik' | 'nak' | 'sak' | 'izle' | 'kedi' | 'yakalandi' | 'kapanis'
const V = (): T.Vector3 => new T.Vector3(), P = V(), H = V(), Q = V(), TUVAL = new T.Vector2()
const kelepce = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x))
/** Kamerayı odanın duvarları içinde tutar. */
/** Ön duvarın arkasına bu kadar taşan kamera dışarıda kalır; ön duvar o sırada görünmez (cephe). Daha azı içeride, duvarın önünde durur. */
/** Kamera adamın peşinden saniyede en çok bu kadar radyan döner: daha hızlısı mide bulandırır. */
const DONUS = 2.3
/** Kamera hedefin çevresinde saniyede en çok bu kadar radyan dolanır. */
const YAY = 4.4
const CEPHE = { z: 3, ot: 3.4, uzak: 6.4, esik: 3.3, /** Silinen duvar, kamera bu kadar içeri girmeden geri gelmez: eşikte yanıp sönmesin. */ pay: 0.5 } as const
const iceri = (p: T.Vector3, hedef: { x: number; z: number } | null): void => {
  const disari = hedef && p.z > CEPHE.ot && p.z - hedef.z > Math.abs(p.x - hedef.x) * 0.8 // yandan bakınca silinen duvarın yeri boş bir karanlık olurdu
  p.x = kelepce(p.x, -3.45, 3.45); p.z = disari ? Math.min(CEPHE.uzak, p.z) : kelepce(p.z, -2.9, 2.6)
  if (p.x > -0.95 && p.x < 1.85) p.z = Math.max(-2.35, p.z)
  if (p.x < -1.15) p.z = Math.max(-2.7, p.z)
  p.y = Math.min(2.95, p.y)
}
/** Baca çıkıntısı ya da kitaplık bir noktayla kameranın arasına giriyor mu: bacanın iki yanındaki girintiler birbirini görmez. Şömine rafındaki ve ocaktaki eşya bacanın önündedir, onu yalnız arkası keser. */
const bacaKeser = (x: number, z: number, p: { x: number; z: number }): boolean => { const on = x > -0.9 && x < 1.8 ? Math.min(-2.4, z - 0.15) : -2.4; for (let i = 1; i < 12; i++) { const t = i / 12, a = x + (p.x - x) * t, b = z + (p.z - z) * t; if ((a > -0.9 && a < 1.8 && b < on) || (a < -1.25 && b < -2.72)) return true } return false }
/** Kameradan eşyanın dibine inen çizgi alçak bir mobilyaya giriyor mu: eşya görünse bile mobilya araya girip saydamlaşırdı. */
const dibiKapali = (p: T.Vector3, e: { x: number; y: number; z: number }): boolean => { for (let i = 0; i < 11; i++) { const t = i * 0.088, x = p.x + (e.x - p.x) * t, z = p.z + (e.z - p.z) * t, y = p.y + (e.y + 0.1 - p.y) * t; if (PERDE.some(([a, b, hx, hz, h]) => Math.abs(x - a) < hx + 0.1 && Math.abs(z - b) < hz + 0.1 && y < h)) return true } return false }
const koridor = (p: T.Vector3, z: number): void => {
  if (p.z < 3.75) { p.x = kelepce(p.x, KAPI_X - 0.55, KAPI_X + 0.55); p.y = Math.min(2.1, p.y); p.z = Math.max(-2.3, p.z) } else if (p.z > 6.2) { p.x = kelepce(p.x, -1.05, 0.85); p.z = Math.min(9.4, p.z); p.y = Math.min(3, p.y) } else { const yan = z < DUVAR.dis ? 0.75 : 2.05 - 0.95 * yum(4.5, 5.3, p.z) /* kamyonun açık kapakları */; p.x = kelepce(p.x, KAPI_X - yan, KAPI_X + yan) } // eşikteki, kanatların arasından görünür
}

/** Duvarın ve dışa açık kanatların kapladığı aralık; kamera buradan yalnız kapı boşluğunun içinden geçer. */
const DUVAR = { ic: 2.8, dis: 4.4, yari: 0.5, ust: 2.02 } as const
const yaka = (z: number): number => (z <= DUVAR.ic ? -1 : z >= DUVAR.dis ? 1 : 0), boslukta = (p: T.Vector3, pay = 0): void => { p.x = kelepce(p.x, KAPI_X - DUVAR.yari + pay, KAPI_X + DUVAR.yari - pay); p.y = Math.min(DUVAR.ust - pay, p.y) }
/** Süzülen kamera duvarın içinden geçmesin: öte yakaya gidecekse önce kapı boşluğunun hizasına gelir, boşluktayken yana ve yukarı taşmaz. */
const suz = (p: T.Vector3, hedef: T.Vector3, k: number): void => {
  const y0 = yaka(p.z), y1 = yaka(hedef.z)
  if (y0 && y1 != y0) { boslukta(hedef, 0.12); p.lerp(hedef, Math.min(1, k * 1.6)); if (Math.abs(p.x - KAPI_X) > DUVAR.yari || p.y > DUVAR.ust) p.z = y0 < 0 ? Math.min(DUVAR.ic, p.z) : Math.max(DUVAR.dis, p.z); return }
  p.lerp(hedef, k); if (!y0) boslukta(p)
}

/** Yerinden oynamayan mobilyanın çizimi ve kapladığı kutu. */
export interface SabitGorunum { kok: T.Object3D; solan: Solan; x: number; z: number; yon: number; hx: number; hz: number; ust: number }
const sol = (g: Solan, hedef: number, dt: number): void => { g.solma += (hedef - g.solma) * sonum(12, dt); if (g.solma > 0.985) g.solma = 1 }

export class Kamera {
  yaw = Math.PI
  private yuk = 0
  private p = V()
  private h = V()
  ilk = true
  private serbest = 0
  sars = 0
  private kalk = 0
  private poz = 1
  private aciY: number | null = null
  private kasada = false
  private t = 0
  bakis: Bakis = 'acilis'
  /** 'kedi' bakışında izlenen kedi. */
  kedi: { x: number; y: number; z: number } | null = null
  /** Nakliyeci yükü sallarken kameranın öne geçme payı, geçtiği yön ve kalan süre. */
  private onde = 0
  /** Dönüşürken kamera kısa süre yaklaşır. */
  private odak = 0
  odakla(): void { this.odak = 1 }
  private ondeA = 0
  private ondeF = NaN
  private yayYan = 0
  private ondeT = 0
  gec(b: Bakis, ani = false): void { if (b != this.bakis) this.aciY = null; this.bakis = b; if (ani) this.ilk = true }
  /** Kameranın baktığı yön: yürüyüş isteği buna göre döner. */
  yon(): number { return this.onden ? this.yaw : this.bakisYon() }
  /** Kameranın gerçekten baktığı yön; ekrandaki yön işaretleri buna göre çizilir. */
  bakisYon(): number { return Math.atan2(this.h.x - this.p.x, this.h.z - this.p.z) }
  /** Yük gösterilirken kamera nakliyecinin göremediği yanı da görür. */
  get onden(): boolean { return (this.bakis == 'nak' || this.bakis == 'izle') && this.onde > 0.02 }
  /** Ön duvar kalkmış, içerisi dışarıdan görünüyor. */
  get acikCephe(): boolean { return this.cepheS.solma < 0.5 }
  /** Eşya bu kameranın ekranında ve önü açık mı. */
  gorunuyor(e: Esya, el: El): boolean {
    if (e.kurum > 0 || (this.p.z > CEPHE.z && !this.acikCephe)) return false
    Q.set(e.x, e.y + e.tur.h * 0.5, e.z).project(K)
    return Q.z < 1 && Math.abs(Q.x) < 1 && Math.abs(Q.y) < 1 && !arada({ x: this.p.x, z: this.p.z, y: this.p.y - 1.6, yon: 0, yuk: el.nak.yuk }, e, el.L)
  }
  yer(): { x: number; z: number } { return this.p }
  private kapali(el: El, haric: Esya | null): number {
    let n = 0
    const dx = H.x - P.x, dz = H.z - P.z, u = dx * dx + dz * dz || 1
    for (const e of el.L) {
      if (e === haric || !e.serbest || e.tur.h < 0.3) continue
      const t = ((e.x - P.x) * dx + (e.z - P.z) * dz) / u
      if (t < -0.12 || t > 0.86) continue
      const k = Math.max(0, t), m = Math.hypot(P.x + dx * k - e.x, P.z + dz * k - e.z), y = P.y + (H.y - P.y) * k
      if (m < e.tur.yar + 0.12 && y < e.y + e.tur.h + 0.12) n += 1 - k * 0.4
    }
    return n
  }
  /** Hedefin öbür yanına geçerken içinden kestirme gitmez, çevresinden dolanır: dibinden geçince bakış birkaç karede ters dönerdi. P bu karenin yeri olur. */
  private yay(q: { x: number; z: number }, k: number, dt: number): boolean {
    const a = Math.atan2(this.p.x - q.x, this.p.z - q.z); let f = aci(a, Math.atan2(P.x - q.x, P.z - q.z))
    if (Math.abs(f) < 0.6) { this.yayYan = 0; return false }
    if (Math.abs(f) > 2.2 && this.yayYan && Math.sign(f) != this.yayYan) f += this.yayYan * Math.PI * 2 // yarı yolda yön değiştirmez
    this.yayYan = Math.sign(f); const en = this.serbest > 1.2 ? 99 : YAY * dt, y = a + kelepce(f * k, -en, en), u0 = Math.hypot(this.p.x - q.x, this.p.z - q.z), u = u0 + (Math.max(1.6, Math.hypot(P.x - q.x, P.z - q.z)) - u0) * k
    P.set(q.x + Math.sin(y) * u, this.p.y + (P.y - this.p.y) * k, q.z + Math.cos(y) * u)
    if (q.z >= CEPHE.esik) koridor(P, q.z); else iceri(P, this.p.z > CEPHE.z || this.disariCikar ? q : null)
    return true
  }
  /** Sallanan yükü gösterir: arkadan bakınca gövde yükü kapatır, yalpası görülmezdi. Kamera nakliyecinin çevresinden dolanıp öne geçer, sonra geri döner. P ve H'yi değiştirir. */
  private yukeBak(el: El, m: Nakliyeci, dik: boolean, dt: number): boolean {
    const e = m.yuk, esikte = m.z > 3.3 && m.z < 4.6 && Math.cos(m.yon) < 0.2 // eşikten içeri dönükken iki yanı kapı kanadı kapatır
    if (e?.yalpa && !esikte) { if (this.ondeT <= 0 && this.onde < 0.1) this.ondeA = NaN; this.ondeT = 0.45 } else this.ondeT -= dt
    this.onde = kelepce(this.onde + (e && this.ondeT > 0 ? dt / 0.5 : -dt / 0.75), 0, 1) // sabit sürede: başı ve sonu yumuşak, ortası savrulmaz
    if (this.onde <= 0) return false
    const yx = e?.x ?? m.x, yz = e?.z ?? m.z, h = e?.tur.h ?? 1.1, en0 = e?.tur.en ?? 0.5 // yük elden çıktıysa kamera adama bakarak döner
    const sinir = (): void => { if (m.z > 6.2) koridor(P, m.z); else if (yz >= 3.2 && Math.abs(yx - KAPI_X) < 0.75) { // yük kapıdan çıktıysa kamera da dışarıdadır
      const yan = m.z < 4.3 ? 0.7 : 1.6 // eşikteyken kanatların arasından bakılır
      P.x = kelepce(P.x, KAPI_X - yan, KAPI_X + yan); P.z = kelepce(P.z, 4.6, 5) } else iceri(P, m) }, d = (dik ? 1.75 : 1.45) + Math.max(h, en0) * 0.95, y = m.y + 1.5
    const a0 = Math.atan2(P.x - m.x, P.z - m.z), d0 = Math.hypot(P.x - m.x, P.z - m.z), y0 = P.y, hx = H.x, hy = H.y, hz = H.z
    H.set(yx * 0.75 + m.x * 0.25, e ? e.y + h * 0.5 : m.y + 1.1, yz * 0.75 + m.z * 0.25)
    if (Number.isNaN(this.ondeA)) {
      let en = -99; this.ondeF = NaN
      for (const b of [0.7, 1.1, 1.5, 1.9]) for (const s of [1, -1]) { // en açık yan: duvara ya da eşyaya yaslanmayan
        const a = m.yon + b * s; P.set(m.x + Math.sin(a) * d, y, m.z + Math.cos(a) * d); sinir()
        const q = Math.min(Math.hypot(P.x - m.x, P.z - m.z), d) * 2 - Math.abs(b - 1) * 0.7 - this.kapali(el, e) * 0.8
        if (q > en) { en = q; this.ondeA = a }
      }
    }
    const v = yum(0, 1, this.onde), tam = Math.PI * 2, f0 = aci(a0, this.ondeA), f = Number.isNaN(this.ondeF) ? f0 : f0 + Math.round((this.ondeF - f0) / tam) * tam /* başladığı yandan döner: adam dönerken kısa yol değişse de öbür yana zıplamaz */, a = a0 + f * v, u = d0 + (d - d0) * v
    P.set(m.x + Math.sin(a) * u, y0 + (y - y0) * v, m.z + Math.cos(a) * u); this.ondeF = f; sinir(); H.set(hx + (H.x - hx) * v, hy + (H.y - hy) * v, hz + (H.z - hz) * v)
    return true
  }
  private cepheS = new Solan(true, true)
  private onS = new Solan(true, true)
  private cepheGizli = false
  /** Kamera sırtı ön duvara dönükken dışarı çıkmak istiyor: duvar görünmeden silinir, kapıdan dolanmak gerekmez. */
  private disariCikar = false
  /** Bu karede süzülmeden yer değiştirdi: duvar da beklemeden yerini alır. */
  private atladi = false
  /** İçerideki hedefe dışarıdan bakılıyorsa ön duvar kalkar: bebek evi gibi içerisi görünür. */
  private cephe(dt: number, hz: number): void {
    const oyunda = this.bakis == 'nak' || this.bakis == 'izle' || this.bakis == 'sak' || this.bakis == 'kedi' || this.bakis == 'yakalandi', ani = this.atladi, kaldi = this.cepheGizli && hz < this.p.z - 0.4 ? CEPHE.pay : 0, gizle = this.cepheGizli = oyunda && (this.p.z > CEPHE.z - kaldi || this.disariCikar) && hz < CEPHE.esik
    for (const [g, k] of [[this.cepheS, disi], [this.onS, duvarOn]] as const) { if (oyunda && !ani) sol(g, gizle ? 0 : 1, dt * 1.5); else g.solma = gizle ? 0 : 1; g.ciz(k); k.visible = this.bakis != 'acilis' && g.solma > 0.02 }
  }
  /** Solan nesnede oyuncunun çevresine açılan pencere: perdenin ardında kendini seçemiyordu. */
  private pencereAc(ben: Esya | null): void {
    pencere.z = 0; if (!ben?.serbest) return
    K.updateMatrixWorld(); const tuval = R.getDrawingBufferSize(TUVAL), r = Math.max(ben.tur.h * 0.5, ben.tur.yar) + 0.3
    Q.set(ben.x, ben.y + ben.tur.h * 0.5, ben.z); const u = Q.distanceTo(K.position); Q.project(K)
    pencere.set((Q.x * 0.5 + 0.5) * tuval.x, (Q.y * 0.5 + 0.5) * tuval.y, (r / u) * K.projectionMatrix.elements[5]! * 0.5 * tuval.y)
  }
  /** Kamera ile hedef arasında kalan eşyayı saydamlaştırır. */
  solma(L: Iterable<EsyaGorunum>, gizle: boolean, kediler: readonly KediGorunum[], sabit: readonly SabitGorunum[], adam: { n: { x: number; y: number; z: number }; solan: Solan }, haric: Esya | null, dt: number): void {
    const ac = this.bakis == 'nak' || this.bakis == 'sak' || this.bakis == 'izle' || this.bakis == 'kedi' || this.bakis == 'yakalandi', p = this.p, ben = this.bakis == 'sak' ? haric : null
    const h = ben ? { x: ben.x, y: ben.y + ben.tur.h * 0.35, z: ben.z } : this.h, dx = h.x - p.x, dz = h.z - p.z, u = dx * dx + dz * dz || 1, son = ben ? 1 - 0.12 / Math.sqrt(u) : 0.8 // kendine bakarken dibindeki eşya da perde sayılır
    // ön duvar kalkınca bile dışarıdaki nakliyeci ve yükü saklanana görünmez: duvar yerinde olsa kapatırdı
    const saklananGozu = this.acikCephe && (this.bakis == 'sak' || this.bakis == 'kedi') && !haric?.tasiniyor, disarida = (q: { z: number }): boolean => saklananGozu && q.z > 3.4
    for (const g of L) {
      const e = g.e; let hedef = 1
      if (ac && e !== haric && e.serbest && e.tur.h > 0.25) {
        const t = kelepce(((e.x - p.x) * dx + (e.z - p.z) * dz) / u, 0, 1), m = Math.hypot(p.x + dx * t - e.x, p.z + dz * t - e.z), y = p.y + (h.y - p.y) * t
        if (t < son && m < e.tur.yar + 0.16 && y < e.y + e.tur.h + 0.1 + 0.3 * (1 - t) && y > e.y - 0.1) hedef = t < 0.4 || this.bakis == 'yakalandi' ? 0 : 0.3 // kameranın dibindeki perde sahneyi kirletir: büsbütün kalkar
      }
      if (disarida(e) && !e.serbest) hedef = 0
      if (gizle && e.kurum > 0.15) hedef = 0 // nakliyeci, buharın içindekini gerçekten göremez
      sol(g.solan, hedef, dt)
    }
    for (const g of kediler) {
      const k = g.k, t = kelepce(((k.x - p.x) * dx + (k.z - p.z) * dz) / u, 0, 1), onde = ac && k !== this.kedi && t < 0.8 && Math.hypot(p.x + dx * t - k.x, p.z + dz * t - k.z) < 0.4 && p.y + (h.y - p.y) * t < k.y + 1
      sol(g.solan, onde ? 0.12 : 1, dt)
    }
    this.pencereAc(ben)
    { // kameranın dibine giren ya da önünü kesen nakliyeci: nerede olduğu belli kalır ama ekranı kapatmaz
      const n = adam.n, t = kelepce(((n.x - p.x) * dx + (n.z - p.z) * dz) / u, 0, 1), dip = Math.hypot(n.x - p.x, n.z - p.z) < 1.1, onde = t < 0.92 && Math.hypot(p.x + dx * t - n.x, p.z + dz * t - n.z) < 0.34
      sol(adam.solan, disarida(n) ? 0 : ben?.serbest && p.y + (h.y - p.y) * t < n.y + 2.05 ? (dip ? 0.16 : onde ? 0.5 : 1) : 1, dt)
    }
    const ty = ben ? ben.y + 0.1 : h.y // kendi eşyanın dibi görünsün
    for (const g of sabit) { // sabit mobilya kutuludur: bakış çizgisi üstünden geçiyorsa solmaz
      let hedef = 1
      if (ac) for (let i = 0; i < 11; i++) {
        const t = i * 0.088, x = p.x + dx * t - g.x, z = p.z + dz * t - g.z, c = Math.cos(g.yon), s = Math.sin(g.yon)
        if (Math.abs(x * c - z * s) < g.hx + 0.07 && Math.abs(x * s + z * c) < g.hz + 0.07 && p.y + (ty - p.y) * t < g.ust + 0.02) { hedef = this.bakis == 'yakalandi' ? 0 : ben ? 0.5 : 0.24; break }
      }
      sol(g.solan, hedef, dt); g.solan.ciz(g.kok)
    }
  }
  private ferahYan = 0
  /** Sırtı duvara gelen kamera açık tarafa döner ve kısalan mesafeyi yükselerek kapatır. */
  private ferahla(x: number, z: number, d: number, h0: number, dt: number): void {
    const yt = Math.hypot(P.x - x, P.z - z), kesik = bacaKeser(x, z, P)
    if (this.serbest <= 0 && (yt < d * 0.72 || kesik)) {
      const a = (y: number): number => { Q.set(x - Math.sin(y) * d, 1, z - Math.cos(y) * d); iceri(Q, { x, z }); return bacaKeser(x, z, Q) ? 0 : Math.hypot(Q.x - x, Q.z - z) }
      // yakın yan uzaktan iyidir, başladığı yön de sürer: iki yan arasında kararsız kalmaz. Daha açık yer yoksa durur, yoksa olduğu yerde sonsuza dek dönerdi
      let en = a(this.yaw) + 0.15, yan = 0
      for (const b of kesik ? [0.5, 1, 1.5, 2, 2.5, 3.1] : [0.5, 1, 1.5]) for (const y of [1, -1]) { const u = a(this.yaw + y * b), q = u - 0.3 * b + (y == this.ferahYan ? 0.4 : 0); if (u > a(this.yaw) + 0.15 && q > en) { en = q; yan = y } }
      this.ferahYan = yan; this.yaw += yan * dt * (kesik ? 3 : 1.5 * (1 - yt / d))
    } else this.ferahYan = 0
    P.y = Math.min(2.95, Math.max(P.y, h0 + Math.sqrt(Math.max(0, d * d - yt * yt)) * 0.8))
  }
  /** Kucaktaki eşyanın nakliyeciye bakışı; b: tam önden ne kadar yana kaydığı. */
  private kucakB = 0
  private kucakH = 0
  private kucaktan(m: Nakliyeci, il: number, b: number, y: number): void {
    const a = m.yon + b, s = Math.sin(a), c = Math.cos(a)
    P.set(m.x + s * il + c * 0.42, y, m.z + c * il - s * 0.42)
    if (m.z < 3.2 && !(m.z > 1.2 && Math.abs(m.x - KAPI_X) < 0.6 && Math.cos(m.yon) > 0.6)) iceri(P, m); else koridor(P, m.z) // kapıya yürürken önü dışarıdır
  }
  /** Nakliyeci duvara dönükse önünde kameraya yer kalmaz: en az dönerek açık yana geçer. */
  private kucakYani(m: Nakliyeci, il: number, dt: number): void {
    const puan = (b: number): number => { this.kucaktan(m, il, b, 1.8); return Math.min(il, Math.hypot(P.x - m.x, P.z - m.z)) - Math.abs(b) * 0.22 + (b == this.kucakH ? 0.15 : 0) }
    let en = puan(this.kucakH); for (const b of [0, 0.7, -0.7, 1.2, -1.2, 1.6, -1.6]) { const q = puan(b); if (q > en) { en = q; this.kucakH = b } }
    this.kucakB += (this.kucakH - this.kucakB) * sonum(7, dt)
  }
  /** Eşyanın önü en açık görünen bakış yönü: araya mobilya, baca ya da iri eşya girmesin. ilk: eşitlikte buna yakın olan seçilir. */
  acikYon(e: Esya, el: El, ilk: number): number {
    let en = -99, yon = ilk; const eski = this.yaw, d = 3.6
    for (let i = 0; i < 16; i++) {
      this.yaw = ilk + (i / 16) * Math.PI * 2; this.arka(e.x, e.y + 0.5, e.z, d, 0.42, 0); iceri(P, e)
      const dolu = bacaKeser(e.x, e.z, P) || arada({ x: P.x, z: P.z, y: P.y - 1.6, yon: 0, yuk: null }, e, el.L) || dibiKapali(P, e)
      const q = Math.min(d, Math.hypot(P.x - e.x, P.z - e.z)) - (dolu ? 4 : 0) - Math.abs(aci(ilk, this.yaw)) * 0.12
      if (q > en) { en = q; yon = this.yaw }
    }
    this.yaw = eski; return yon
  }
  private arka(x: number, y: number, z: number, d: number, el: number, sg: number): void {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw)
    P.set(x - s * d * Math.cos(el) + c * sg, y + d * Math.sin(el), z - c * d * Math.cos(el) - s * sg)
  }
  /** Sonuç yazısı alttayken sahne yukarı kayar. */
  sonucta = false
  /** Sonuç yazısının üst kenarı, ekran boyuna oranla: kısa telefonda yazı yukarı çıkar, sahne de onunla kayar. */
  yaziUst = 0.4
  /** Suçüstü sahnesi nakliyecisiz: evde unutulan, arkasında açık kapıyla tek başına. */
  tek = false
  private kayX = 0
  private kayY = 0
  /** Kapanışta kamyondaki en iri kaçağın boyu; geniş olan da uzun sayılır. */
  kacakBoy = 0
  adim(dt: number, el: El | null, ben: Saklanan | null, son: number): void {
    const o = innerWidth / innerHeight, dik = o < 1, n = el?.nak ?? null
    this.t += dt
    let f = 50, hp = 6, hh = 9, rol = 0, yX = 0, yY = 0
    if (gir.bakDX || gir.bakDY) {
      if (this.bakis == 'sak' || this.bakis == 'izle' || this.bakis == 'kedi' || (this.bakis == 'nak' && !n?.yuk)) { this.yaw -= gir.bakDX * 0.0062; this.yuk = kelepce(this.yuk + gir.bakDY * 0.004, -0.3, 0.6); this.serbest = 1.6 }
      gir.bakDX = gir.bakDY = 0
    }
    this.serbest -= dt
    let engelli = false
    switch (this.bakis) {
      case 'acilis': {
        const d = dik ? 7.3 : Math.min(8.2, 6.1 * Math.max(1, 1.78 / o)), az = 0.10 + Math.sin(this.t * 0.11) * 0.05, e = dik ? 0.27 : 0.30
        H.set(dik ? kelepce((n?.x ?? 0) * 0.75, -1.1, 1.3) : 0, dik ? 1 : 0.84, -0.35); P.set(Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e)).multiplyScalar(d).add(H); f = dik ? 60 : 41; hp = dik ? 1.6 : 5; hh = dik ? 1.6 : 9; if (dik) yY = 0.07 + kelepce(2.1 - 1 / o, 0, 0.4) * 0.2 // başlıkla düğmelerin arasında kalsın
        break
      }
      case 'hazirlik': { // nakliyeci kamyonun önünde bekler
        const a = Math.sin(this.t * 0.35) * 0.12
        P.set(-0.1 + Math.sin(a) * 2.6 + (dik ? 0 : -0.75), 1.75, 5.35 - Math.cos(a) * (dik ? 2.05 : 1.75)); H.set(-0.1 + (dik ? 0 : -0.42), dik ? 1.32 : 1.42, 5.5); f = dik ? 62 : 52; hp = 5
        break
      }
      case 'yakalandi': { // önde yakalanan ve yüzü, arkasında sevinen nakliyeci
        const e = (ben ?? el!.saklananlar.find(s => s.durum == 'yakalandi') ?? el!.saklananlar[0]!).esya, m = this.tek ? { x: KAPI_X, z: 3.2 } : n!, pay = this.tek ? (dik ? 0 : 0.12) : 0.5, iri = Math.max(e.tur.h, e.tur.en), x = e.x + (m.x - e.x) * pay, z = e.z + (m.z - e.z) * pay, uz = this.tek ? Math.min(3.6, (dik ? 1.75 : 1.5) + iri * (dik ? 1.1 : 0.9)) : dik ? 3.6 : 3.1 // tek başına kalan küçükse yaklaşılır
        const yk = this.tek ? 0.45 + e.tur.h * 0.5 : dik ? 0.85 : 1.65 // dik ekranda alçak kamera: yakındaki eşya da uzaktaki adam da yazının üstünde kalır
        H.set(x, this.tek ? e.y + e.tur.h * (dik ? 0.55 : 0.75) : (dik ? 0.72 + Math.max(0, e.tur.h - 1.3) * 0.6 : 0.8) + e.y * 0.6, z)
        if (this.aciY == null) {
          const b = Math.atan2(e.x - m.x, e.z - m.z), ayri = Math.asin(Math.min(0.85, (dik ? 0.55 : 1.5) / Math.max(0.6, uzaklik(e, m)))); let en = -99 // ikisi yan yana ekrana sığsın
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2; P.set(x + Math.sin(a) * uz, yk, z + Math.cos(a) * uz); iceri(P, null)
            const d = Math.abs(aci(b, a)), q = Math.min(Math.hypot(P.x - x, P.z - z), uz - 0.2) * 2 - this.kapali(el!, e) * 3 - Math.abs(Math.min(d, Math.PI - d) - ayri) * (dik ? 2.6 : 1.3) + (d < 1.57 ? (this.tek ? 3 : 0.8) : 0)
            if (q > en) { en = q; this.aciY = a }
          }
        }
        P.set(x + Math.sin(this.aciY!) * uz, yk + e.y * (this.tek ? 1 : 0.5), z + Math.cos(this.aciY!) * uz); iceri(P, null); f = dik ? 62 : 54; if (this.sonucta) { if (dik) { const kisa = kelepce(0.4 - this.yaziUst, 0, 0.12); yY = 0.25 + kisa; f += kisa * 130 } else yX = 0.2 }
        hp = 3; hh = 4
        break
      }
      case 'kapanis': {
        const u = yum(0.2, 2.6, son); P.set(0.55 - 0.35 * u, 2.25, 3.75 + 0.6 * u); // sonuç yazısı dik ekranda altta, yatık ekranda soldadır: sahne boş kalan yana kayar
        const uzun = kelepce((this.kacakBoy - 1.1) / 0.8, 0, 1.35) // portmanto, buzdolabı gibi uzunların başı kesilmesin
        P.z -= (dik ? 1.1 : 0.55) * uzun
        H.set(this.sonucta && !dik ? 1.15 : -0.12, (this.sonucta ? (dik ? -0.5 : 1.25) : 1.55) + (dik ? 0.76 : 0.2) * uzun, 7.7); f = dik ? 80 + 6 * Math.min(1, uzun) : this.sonucta ? 60 : 52; if (this.sonucta && dik) yY = kelepce(0.4 - this.yaziUst, 0, 0.2); hp = son < 0.05 ? 999 : 4; hh = 4
        break
      }
      case 'izle':
      case 'nak': {
        const m = n!, h = Math.abs(m.hiz), kc = m.yuk?.kucuk
        if (this.serbest <= 0) { const don = aci(this.yaw, m.yon) * sonum(0.9 + 1.5 * Math.min(1, h), dt) * (m.yuk ? 1.15 : 1); const tavan = (m.z > CEPHE.esik ? 1.6 : 1) * DONUS * dt; this.yaw += kelepce(don, -tavan, tavan) } // dışarısı dar: orada geç kalırsa duvara girer
        const d = (dik ? 4 : 3.6) * (kc ? 0.92 : 1), e = (dik ? 0.42 : 0.34) + this.yuk + this.kalk * 0.42, sg = dik ? 0 : 0.42, s = Math.sin(this.yaw), c = Math.cos(this.yaw)
        H.set(m.x + s * 0.55 + c * sg, m.y + 1.08, m.z + c * 0.55 - s * sg); this.arka(m.x, m.y + 1.12, m.z, d, e, sg)
        if (m.z >= CEPHE.esik) koridor(P, m.z); else { iceri(P, m); this.ferahla(m.x, m.z, d * 0.94, 0.95, dt) }
        f = dik ? 60 : 54; hp = 8; engelli = true
        if (this.yukeBak(el!, m, dik, dt)) { f += ((dik ? 54 : 46) - f) * this.onde; hp = hh = 18 }
        break
      }
      case 'kedi': {
        const e = this.kedi!, y = e.y + 0.34, d = dik ? 3.1 : 2.5
        H.set(e.x, y, e.z); this.arka(e.x, y, e.z, d, 0.4 + this.yuk + this.kalk * 0.4, 0); iceri(P, e); this.ferahla(e.x, e.z, d, y, dt); f = dik ? 62 : 56; hp = 8; hh = 12; engelli = true
        break
      }
      case 'sak': {
        const e = ben!.esya, m = n!
        if (e.kamyonda) { P.set(-0.1 + (e.x + 0.1) * (dik ? 0.45 : 0.2), dik ? 2.6 : 2.15, dik ? 9.3 : 8.95); H.set(-0.1 + (e.x + 0.1) * 0.25, dik ? 0.62 : 0.8, 4.6); f = dik ? 68 : 46; if (!this.kasada) { this.kasada = true; this.ilk = true } } else if (e.tasiniyor && m.kaldirma > 0.2) {
          const a = m.yon, il = e.tur.il + (dik ? 1.5 : 1.15)
          this.kucakYani(m, il, dt); this.kucaktan(m, il, this.kucakB, m.y + 1.78 + (e.kucuk ? 0.12 : 0)); H.set(m.x + Math.sin(a) * 0.15, m.y + 1.26, m.z + Math.cos(a) * 0.15)
          f = dik ? 64 : 56; rol = yalpaAci(e.yalpa) * 0.8; hp = 10; this.yaw = m.yon + Math.PI
        } else {
          const b = Math.max(0.28, Math.min(1.1, e.tur.h * 0.62)), y = e.y + b, d = (dik ? 3.4 : 2.7) + b * 0.9, k = 0.42 + this.yuk + this.kalk * 0.45
          H.set(e.x, y + 0.08, e.z); this.arka(e.x, y, e.z, d, k, 0); iceri(P, e); this.ferahla(e.x, e.z, d, y, dt); f = dik ? 62 : 56; hp = 8; hh = 12; engelli = true
        }
        break
      }
    }
    if (this.bakis != 'sak' || !ben?.esya.kamyonda) this.kasada = false
    if (engelli && el) { const b = this.kapali(el, this.bakis == 'sak' ? ben!.esya : null) > 0.3 ? 1 : 0; this.kalk += (b - this.kalk) * sonum(b ? 4.5 : 1.1, dt) } else this.kalk = 0
    if (this.odak > 0) { this.odak = Math.max(0, this.odak - dt / 0.9); f -= 9 * Math.sin(Math.PI * this.odak) }
    let k = this.ilk ? 1 : sonum(hp, dt); const k2 = this.ilk ? 1 : sonum(hh, dt)
    const izler = this.bakis == 'nak' || this.bakis == 'izle' || (this.bakis == 'sak' && !ben?.esya.kamyonda)
    if (izler) { const q = this.bakis == 'sak' && !ben!.esya.tasiniyor ? ben!.esya : n!; this.disariCikar = P.z > CEPHE.z && q.z < CEPHE.esik && this.p.z > q.z + 0.4; if (!this.ilk && this.yay(q, k, dt)) k = 1 } else this.disariCikar = false
    if (!this.ilk && izler && this.cepheS.solma > 0.4) suz(this.p, P, k); else this.p.lerp(P, k)
    this.atladi = this.ilk; this.ilk = false; this.h.lerp(H, k2);
    K.position.copy(this.p)
    if (this.sars > 0) { this.sars = Math.max(0, this.sars - dt * 2.6); K.position.x += (Math.random() - 0.5) * 0.05 * this.sars; K.position.y += (Math.random() - 0.5) * 0.05 * this.sars }
    K.lookAt(this.h); if (rol) K.rotateZ(rol)
    if (Math.abs(K.fov - f) > 0.02) { K.fov += (f - K.fov) * k; K.updateProjectionMatrix() }
    // sonuç yazısı ekranın bir yanını kaplar: görüntünün ortası boş yana kayar
    this.kayX += (yX - this.kayX) * sonum(3, dt); this.kayY += (yY - this.kayY) * sonum(3, dt)
    if (this.kayX > 0.002 || this.kayY > 0.002) K.setViewOffset(innerWidth, innerHeight, -this.kayX * innerWidth, this.kayY * innerHeight, innerWidth, innerHeight); else if (K.view?.enabled) K.clearViewOffset()
    const acik = this.bakis == 'acilis'
    this.cephe(dt, this.bakis == 'kedi' ? this.kedi!.z : this.bakis == 'yakalandi' ? this.h.z : this.bakis == 'sak' && !ben!.esya.tasiniyor ? ben!.esya.z : (n?.z ?? 0))
    // kapıdan dışarı çıkınca göz kamaşması
    const nz = n?.z ?? 0, dz = acik ? 0 : yum(2.6, 4.6, this.bakis == 'kapanis' || this.bakis == 'hazirlik' ? 4.4 : this.bakis == 'nak' || this.bakis == 'izle' ? nz : K.position.z + 0.6) * (1 - 0.55 * yum(6.2, 7.4, this.bakis == 'nak' || this.bakis == 'izle' ? nz : 0))
    this.poz += (1 - 0.46 * dz - this.poz) * sonum(3.2, dt); R.toneMappingExposure = this.poz
  }
}

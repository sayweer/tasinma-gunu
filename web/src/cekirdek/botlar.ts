// Botlar yalnız bir insanın görüp duyabileceğini bilir: gizli kimliğe bakmazlar (bkz. gorur, sup).
import { yolda } from './dizilis.ts'
import { KURAL, type El, type Saklanan, type SozAni } from './el.ts'
import type { Esya } from './esya.ts'
import { GOREVLER, type Gorev } from './gorevler.ts'
import { gorur } from './gorus.ts'
import { duvaraUzak, DUZLUKLER, KAPI_X, SINIR, disarida, mobilyadanCik, esyaDuvari } from './oda.ts'
import { aci, kis, uzaklik, kesir } from './sayi.ts'
import { Rota } from './yol.ts'

export interface Huy {
  kod: string; ad: string; soz: string; ipucu: string
  hiz: number
  /** Yelek rengi ve ses perdesi (Hz). */
  renk: string; ses: number
  /** Huyunu ele veren aksesuarın modeli. */
  aksesuar: string
  /** Sallama olasılığı ve aynı eşyayı yeniden sallama olasılığı. */
  salla: number; tekrar: number
  /** Kıpırdayanı fark etme, sesi değerlendirme, eşya yerlerini hatırlama. */
  dikkat: number; kulak: number; bellek: number
  /** Şüphe bu eşiği aşınca çiviler. */
  esik: number
  kapi: number
  pusu: number
}
export const HUYLAR: Huy[] = [
  { kod: 'aceleci', aksesuar: 'kulaklik', renk: '#f2621b', ses: 175, ad: 'Aceleci Cemal', soz: 'Hadi hadi, akşam oldu!', ipucu: 'Kapıya yakın olanı kapar, az sallar.', hiz: 1.14, salla: 0.42, tekrar: 0.08, dikkat: 0.75, kulak: 0.35, bellek: 0.08, esik: 1.05, kapi: 0.55, pusu: 0 },
  { kod: 'evhamli', aksesuar: 'baret', renk: '#d9b81c', ses: 225, ad: 'Evhamlı Nuri', soz: 'Bu koltuk bana mı baktı?', ipucu: 'Her şeyi defalarca sallar, çabuk çiviler.', hiz: 0.95, salla: 0.92, tekrar: 0.42, dikkat: 1.05, kulak: 0.8, bellek: 0.12, esik: 0.85, kapi: 0.05, pusu: 0.05 },
  { kod: 'hafiz', aksesuar: 'gozluk', renk: '#2f7fc4', ses: 130, ad: 'Hafız Recep', soz: 'Bu çaydanlık orada değildi.', ipucu: 'Eşyaların yerini aklında tutar.', hiz: 1, salla: 0.7, tekrar: 0.25, dikkat: 1, kulak: 0.55, bellek: 0.45, esik: 0.95, kapi: 0.1, pusu: 0 },
  { kod: 'kurnaz', aksesuar: 'gunes_gozlugu', renk: '#8a4bb5', ses: 155, ad: 'Kurnaz Şaban', soz: 'Ben çıkıyorum… çıktım sayılır.', ipucu: 'Çıkar gibi yapıp birden döner.', hiz: 1.05, salla: 0.78, tekrar: 0.34, dikkat: 1.2, kulak: 0.7, bellek: 0.36, esik: 0.95, kapi: 0.15, pusu: 0.42 },
]
const gorurNokta = (n: { x: number; z: number; yon: number }, k: { x: number; z: number }): boolean => Math.abs(aci(n.yon, Math.atan2(k.x - n.x, k.z - n.z))) < 0.9
type Hal = 'sec' | 'git' | 'kapi' | 'gerin' | 'tart' | 'avla' | 'don' | 'geri' | 'pusu' | 'bak'

export class BotNakliyeci {
  hal: Hal = 'don'
  /** Eşya başına şüphe. Yalnız görüp duyduklarıyla artar. */
  sup = new Map<number, number>()
  private t = 0
  private bek = 0
  private h: Esya | null = null
  private av: Esya | null = null
  private sallaK: boolean | null = null
  private kez = 0
  private yonS = 1
  private gt = 0
  private yer = new Map<number, { x: number; z: number }>()
  private gorme = new Map<number, number>()
  private yazdi = false
  /** Kapı ağzında daha önce gördükleri: yeni gelen şüphelidir. */
  private gorulen = new Set<number>()
  private rota = new Rota(0.27)
  private takT = 0
  private takYer = { x: 0, z: 0 }
  private kac = 0
  private kacY = 1
  private bakT = 0
  private bakY = 0
  /** Son sallamada gördüğü yalpa. */
  private sonYalpa: { A: number; ek: number } | null = null
  private o: El
  huy: Huy
  constructor(o: El, huy: Huy) { this.o = o; this.huy = huy; o.nakBot = this }
  private sozT = 0
  /** Arada bir söylenir; üst üste konuşmaz. */
  private soyle(an: SozAni, e?: Esya, olas = 1): void { if (this.sozT > 0 || this.o.r() > olas) return; this.sozT = 3.4; this.o.bildir(e ? { t: 'soz', an, e } : { t: 'soz', an }) }
  private artir(e: Esya, m: number): void { this.sup.set(e.id, Math.min(2, (this.sup.get(e.id) ?? 0) + m)) }
  /** Yanında gördüğü bir kedi varsa kıpırtıyı kediden bilir: kedi siperdir. */
  private kedide(e: Esya): boolean { return this.o.kediler.some(k => uzaklik(k, e) < 0.6 + e.tur.yar && Math.abs(k.y - e.y) < 0.6 && gorurNokta(this.o.nak, k)) }
  private suphe(e: Esya): number { return this.sup.get(e.id) ?? 0 }
  /** Bir ses: türü anlaşılır, yeri kabaca. Gerçek eşyalar da ses çıkardığı için tek başına kanıt değildir. */
  duydu(e: Esya): void {
    const n = this.o.nak, u = uzaklik(n, e)
    if (u > 7 || this.o.r() > this.huy.kulak) return
    const a = this.o.L.filter(q => q.serbest && q.tur.kod == e.tur.kod && uzaklik(q, e) < 0.5 + u * 0.18)
    for (const q of a) this.artir(q, 0.42 / a.length)
    if (!n.mesgul && !n.yuk && this.hal != 'avla') { this.bakT = 0.5; this.bakY = Math.atan2(e.x - n.x, e.z - n.z); this.o.bildir({ t: 'unlem', im: '?' }); this.soyle('ses', e, 0.5) }
  }
  /** Işık gözünü aldı: birkaç an durur. */
  kamasti(e: Esya): void { this.bek = Math.max(this.bek, 0.9); this.sozT = 0; this.soyle('kor', e) }
  pufladi(e: Esya): void {
    if (gorur(this.o.nak, e, this.o.L)) { this.artir(e, 1.6); this.avla(e) } else if (this.o.nak.z < 3.8 && uzaklik(this.o.nak, e) < 5) this.artir(e, 0.25)
  }
  /** Bacadan geri gelen, ona göre yeni bir eşyadır. */
  unut(e: Esya): void { this.sup.delete(e.id); this.gorme.delete(e.id); this.yer.delete(e.id) }
  yuklendi(): void { this.hal = 'don'; this.t = 0 }
  private avla(e: Esya): void {
    if (this.o.civi < 1 || this.hal == 'avla' || e.donuk) return
    this.hal = 'avla'; this.av = e; this.t = 0; this.o.bildir({ t: 'unlem', im: '!' }); this.sozT = Math.min(this.sozT, 0.4); this.soyle('gordu', e)
  }
  private sec(): Esya | null {
    const o = this.o, k = o.kalanTurler(); let b: Esya | null = null, p = Infinity
    for (const e of o.L) {
      if (!e.serbest || e.kirik || e.donuk || !k.includes(e.tur.kod)) continue
      const v = uzaklik(o.nak, e) + this.huy.kapi * Math.hypot(e.x - KAPI_X, e.z - 3) + o.r() * 2.6 + this.suphe(e) * 2.2 - (o.acele?.tur == e.tur.kod ? 3 : 0)
      if (v < p) { p = v; b = e }
    }
    return b
  }
  /** Hedefe yürür; vardıysa true. Kapıdan geçiş düz çizgidir, odada ızgara yolu kullanılır. */
  private git(h: { x: number; z: number }, dt: number, yakin = 0.12, hiz = 1): boolean {
    const o = this.o, n = o.nak; let q = h, yon: { x: number; z: number } | null
    const icer = n.z < 3.05, hIcer = h.z < 3.05
    if (icer && hIcer) yon = this.rota.yon(n, h, o.L, [n.yuk, this.h, this.av], dt, yakin, n.yuk && !n.yuk.kucuk ? 0.36 : 0.27)
    else {
      if (icer) q = Math.abs(n.x - KAPI_X) > 0.2 || n.z < 2.4 ? { x: KAPI_X, z: 2.75 } : { x: KAPI_X, z: h.z }
      else if (hIcer) q = { x: KAPI_X, z: 2.7 }
      yon = icer && q.z < 3 ? this.rota.yon(n, q, o.L, [n.yuk, this.h], dt, 0.12, n.yuk && !n.yuk.kucuk ? 0.36 : 0.27) : null
      if (!yon) { const u = Math.hypot(q.x - n.x, q.z - n.z) || 1; yon = { x: (q.x - n.x) / u, z: (q.z - n.z) / u }; if (icer && Math.abs(n.x - KAPI_X) <= 0.2) yon = { x: (KAPI_X - n.x) * 2, z: 1 } }
    }
    if (yon) {
      if (this.kac > 0) { this.kac -= dt; yon = { x: yon.x * 0.35 + yon.z * this.kacY, z: yon.z * 0.35 - yon.x * this.kacY } }
      const s = hiz * (o.sure < 18 ? 1 : 0.94); n.gir.x = yon.x * s; n.gir.z = yon.z * s
    }
    this.takT += dt
    if (this.takT > 1) { // takılınca yana dolan
      if (Math.hypot(n.x - this.takYer.x, n.z - this.takYer.z) < 0.16) { this.kac = 0.5 + o.r() * 0.5; this.kacY = o.r() < 0.5 ? 1 : -1 }
      this.takT = 0; this.takYer = { x: n.x, z: n.z }
    }
    return Math.hypot(h.x - n.x, h.z - n.z) < yakin
  }
  adim(dt: number): void {
    const o = this.o, n = o.nak, r = o.r
    this.t += dt; n.gir.x = n.gir.z = 0; n.carpan = this.huy.hiz * (1 + 0.03 * o.zor) * (o.sure < 18 ? 1.12 : 1)
    if (this.hal != 'gerin') n.geril = 0
    this.sozT -= dt; if (o.sure < 18) this.soyle('acele', undefined, 0.01)
    if (n.yuk?.yalpa) this.sonYalpa = { A: n.yuk.yalpa.A, ek: Math.max(0, ...n.yuk.yalpa.ek.map(k => k.A)) }
    for (const [k, v] of this.sup) this.sup.set(k, v - v * 0.03 * dt)
    // gözü hep açık: kıpırdayanı görür
    // tren geçerken titreyen salonda yürüyeni seçemez; yerleri ezberleyen Hafız dışında kimse oynayanı sonradan da fark etmez
    const tren = o.titreme > 0.3; if (tren && this.huy.kod != 'hafiz') for (const e of o.L) if (this.yer.has(e.id)) this.yer.set(e.id, { x: e.x, z: e.z })
    for (const e of o.L) {
      if (!e.serbest || e.kirik || e.donuk) continue
      const kip = !tren && (e.hiz > 0.35 || e.atladi), g = this.gorme.get(e.id) ?? 0
      if (kip && gorur(n, e, o.L)) {
        const v = g + dt * (uzaklik(n, e) < 3 ? 2.4 : 1.35) * this.huy.dikkat * (e.kucuk ? 0.8 : 1.1) * (e.tur.huner == 'sinsi' ? 0.6 : 1) * (this.kedide(e) ? 0.35 : 1)
        this.gorme.set(e.id, v)
        if (v > 0.62 - 0.06 * o.zor) { this.sup.set(e.id, 2); this.avla(e) } else if (v > 0.16 && g <= 0.16) { if (this.kedide(e)) this.soyle('kedi'); else o.bildir({ t: 'unlem', im: '?' }) }
      } else if (g > 0) this.gorme.set(e.id, Math.max(0, g - dt * 0.3))
    }
    for (const k of o.kediler) if (k.temas.size && uzaklik(k, n) < 3.5 && gorurNokta(n, k)) this.soyle('kedi', undefined, 0.02)
    if (n.mesgul) return
    if (this.bakT > 0 && !n.yuk && this.hal != 'avla') { this.bakT -= dt; const f = aci(n.yon, this.bakY); if (Math.abs(f) > 0.3) { n.gir.x = Math.sin(this.bakY) * 0.12; n.gir.z = Math.cos(this.bakY) * 0.12 } return }
    if (this.bek > 0) { this.bek -= dt; return }
    switch (this.hal) {
      case 'avla': {
        const e = this.av!
        if (n.yuk) { o.indir(); return }
        if (!e.serbest || e.donuk || o.civi < 1 || this.t > 5) { this.sup.set(e.id, 0.3); this.hal = 'sec'; return }
        const u = uzaklik(n, e)
        if (u < 2.6 && gorur(n, e, o.L) && Math.abs(aci(n.yon, Math.atan2(e.x - n.x, e.z - n.z))) < 0.7) { o.civile(e); this.sup.delete(e.id); this.hal = 'sec'; this.bek = 0.4 } else if (!this.git(e, dt, 1.1, 1)) { /* yaklaşıyor */ } else { n.gir.x = (e.x - n.x) * 0.2; n.gir.z = (e.z - n.z) * 0.2 }
        return
      }
      case 'sec': {
        if (o.civi > 0) for (const e of o.L) if (e.serbest && !e.kirik && this.suphe(e) > this.huy.esik * 1.25 && uzaklik(n, e) < 6) { this.avla(e); return }
        if (r() < this.huy.pusu * 0.5 && o.yuklenen && !this.yazdi) { this.hal = 'pusu'; this.t = 0; this.yazdi = true; this.soyle('dolap'); return }
        this.h = this.sec()
        if (!this.h) { this.bek = 0.5; return }
        this.hal = 'git'; this.t = 0
        return
      }
      case 'pusu': { // çıkar gibi yapar, birden döner
        if (n.z < 4.3) { this.git({ x: KAPI_X, z: 4.6 }, dt, 0.2, 0.9); if (this.t > 9) this.hal = 'sec'; this.gt = 0; return }
        this.gt += dt; if (this.gt > 0.7 + (o.zaman % 1)) { this.hal = 'don'; this.t = 0 }
        return
      }
      case 'git': {
        const h = this.h!
        if (!h.serbest || h.kirik || this.t > 13 || !o.kalanTurler().includes(h.tur.kod)) { this.hal = 'sec'; return }
        this.git(h, dt)
        if (uzaklik(n, h) - h.tur.yar < (h.y > 0.2 ? 0.95 : 0.6) && Math.abs(aci(n.yon, Math.atan2(h.x - n.x, h.z - n.z))) < 1) { this.hal = 'kapi'; this.t = 0; this.sallaK = null; this.kez = 0; o.kaldir(h); this.soyle(h.tur.boy == 'buyuk' ? 'agir' : 'kaldir', h, h.tur.boy == 'buyuk' ? 0.7 : 0.35) }
        return
      }
      case 'geri': {
        if (!n.yuk) { this.hal = 'sec'; return }
        if (this.git({ x: KAPI_X - 0.9, z: 1.7 }, dt, 0.4)) o.indir()
        return
      }
      case 'kapi': {
        const e = n.yuk
        if (!e) { this.hal = 'sec'; return }
        if (!o.kalanTurler().includes(e.tur.kod)) { if (n.z > 3.1) { this.git({ x: KAPI_X, z: 2.5 }, dt, 0.3); return } this.hal = 'geri'; o.bildir({ t: 'unlem', im: '?' }); return }
        this.sallaK ??= this.suphe(e) > 0.3 || (o.sure > 12 && r() < this.huy.salla)
        if (this.sallaK && this.t > 0.95 && n.z < 2.9) { this.sallaK = false; this.kez++; this.yonS = r() < 0.5 ? 1 : -1; this.gt = 0; this.hal = 'gerin'; o.bildir({ t: 'niyet', e, yon: this.yonS }); return }
        this.git({ x: KAPI_X, z: 7.2 }, dt)
        if (n.z > 3.2 && !this.yer.size) for (const q of o.L) if (q.serbest && r() < this.huy.bellek) this.yer.set(q.id, { x: q.x, z: q.z })
        return
      }
      case 'gerin': { // sallamadan önce ters yana gerilir: dikkatli oyuncu yönü okur
        this.gt += dt
        const u = Math.min(1, this.gt / 0.36); n.geril = -this.yonS * 0.75 * Math.sin((u * Math.PI) / 2)
        if (u >= 1) { this.sonYalpa = null; o.salla(this.yonS); this.hal = 'tart' }
        return
      }
      case 'tart': {
        n.geril = 0
        const e = n.yuk
        if (!e) { this.hal = 'sec'; return }
        const y = this.sonYalpa, s = this.suphe(e), p = e.kirik ? 0 : y && y.ek ? 0.85 * Math.min(1, y.ek / 0.09) : y && y.A > 0.2 ? 0.24 : 0.03
        if (r() < p + (s > 0.3 ? 0.55 * s : 0) && o.civi > 0) { this.artir(e, 1.2); this.av = e; this.hal = 'avla'; this.t = 0; o.bildir({ t: 'unlem', im: '?' }); this.sozT = 0; this.soyle('supheli', e); o.indir(); this.bek = 0.1 }
        else { if (this.kez < 3 && r() < (p > 0.2 ? 0.55 : this.huy.tekrar + 0.05 * o.zor)) this.sallaK = true; this.sup.set(e.id, s * 0.5); this.hal = 'kapi'; this.t = 0.4; this.soyle('temiz', e, 0.45) }
        return
      }
      case 'don':
        if (this.git({ x: KAPI_X, z: 2.35 }, dt, 0.4) || n.z < 2.55) { this.hal = 'bak'; this.t = 0; this.soyle('giris', undefined, 0.4) }
        return
      case 'bak': { // girince odaya bir göz atar; yerinden oynayanı hatırlar
        if (this.t < 0.35) return
        for (const e of o.L) { const y = this.yer.get(e.id); if (y && e.serbest && gorur(n, e, o.L) && Math.hypot(y.x - e.x, y.z - e.z) > 0.5) { if (!this.kedide(e)) this.artir(e, 0.75) } else if (!y && e.serbest && !this.gorulen.has(e.id) && Math.hypot(e.x - KAPI_X, e.z - 2.7) < 1.7 && o.yuklenen) this.artir(e, 0.3 + 0.3 * this.huy.bellek) }
        this.gorulen.clear(); for (const e of o.L) if (e.serbest && Math.hypot(e.x - KAPI_X, e.z - 2.7) < 1.8) this.gorulen.add(e.id)
        this.yer.clear(); this.yazdi = false; this.hal = 'sec'
        return
      }
    }
  }
}

export class BotSaklanan {
  private bek = 0
  private h: { x: number; y: number; z: number } | null = null
  private t = 0
  private tepki: { g: number; yon: number } | null = null
  private rota = new Rota(0.2)
  /** İnsan nakliyecinin ekranındayken yapacağı kısa hamleye ve hamlenin bitmesine kalan süre. */
  private hamleT = 5
  private hamle = 0
  /** usta: 0 acemi, 1 usta. */
  private o: El
  private s: Saklanan
  private usta: number
  constructor(o: El, s: Saklanan, usta = 0.55) { this.o = o; this.s = s; this.usta = usta; s.bot = this; this.bek = 0.6 + o.r() * 1.6 }
  sallandi(yon: number): void {
    const r = this.o.r
    this.tepki = { g: 0.22 + r() * (0.42 - 0.24 * this.usta), yon: r() < 0.16 - 0.13 * this.usta ? yon : -yon }
  }
  /** İnsan nakliyecinin kamerasına girdiğini fark eder mi: usta bot çoğu zaman, acemi arada bir. Birkaç saniyede bir değişir. */
  private cekingen(): boolean { return kesir(this.s.no * 0.37 + Math.floor(this.o.zaman / 5) * 0.618) < this.usta }
  private gorev(): Gorev | null { return this.s.gorevOldu ? null : GOREVLER[this.s.gorev] ?? null }
  private yerSec(): void {
    const o = this.o, e = this.s.esya, r = o.r; let b: { x: number; y: number; z: number } | null = null, p = -Infinity
    const gorev = this.gorev(), istenen = o.acele?.tur == e.tur.kod // müşterinin istediği kılıktaysa kapıya sokulur
    const duvarci = r() < 0.55 && !istenen // çoğu gerçek eşya duvar dibindedir: hep ortada duran bot kendini belli eder
    const ustler = e.kucuk ? DUZLUKLER.filter(d => d.yer && d.ust < 1.2) : []
    for (let i = 0; i < 26; i++) {
      const d = ustler.length && r() < 0.4 ? ustler[Math.floor(r() * ustler.length)]! : null
      const q = d ? { x: d.x + (r() - 0.5) * d.hx * 1.3, y: d.ust, z: d.z + (r() - 0.5) * d.hz * 1.3 } : { x: SINIR.x0 + r() * 8, y: 0, z: SINIR.z0 + r() * 6.4 }
      if (!d) { mobilyadanCik(q, e.tur.yar, false); esyaDuvari(q, e.tur.yar) }
      const bos = Math.min(...o.L.filter(a => a !== e && a.serbest && Math.abs(a.y - q.y) < 0.3).map(a => uzaklik(a, q) - a.tur.yar - e.tur.yar), 1)
      if (bos < 0.05 || (!d && yolda(q.x, q.z, e.tur.yar))) continue
      const v = Math.min(bos, 0.5) * 2 - (istenen ? 0.45 : 0.18) * Math.hypot(q.x - KAPI_X, q.z - 2.2) - 0.16 * uzaklik(q, e) + (gorev?.cek?.(o, q, this.s) ?? 0) * this.usta + (duvarci && !d ? 1.5 - 1.6 * Math.min(1.4, duvaraUzak(q)) : 0) + r() * 1.8
      if (v > p) { p = v; b = q }
    }
    this.h = b; this.t = 0
  }
  adim(dt: number): void {
    const o = this.o, s = this.s, e = s.esya, n = o.nak, r = o.r
    s.istek = { x: 0, z: 0 }
    if (s.durum == 'kucakta') { this.h = null; if (this.tepki && e.yalpa && e.yalpa.t >= this.tepki.g) { o.dengele(s, this.tepki.yon); this.tepki = null } return }
    const ts = o.trenSaati, tren = ts != null && ts > 0.2 && ts < KURAL.trenSure - 0.5 // ev titrerken gözün önünde bile koşar
    if (tren) this.bek = Math.min(this.bek, 0.1)
    const uzak = o.evre == 'saklan' || (disarida(n.z) && n.z > 4.4), gor = o.evre == 'tasi' && (gorur(n, e, o.L, 1.12) || (s.ekranda && this.cekingen())), yakin = uzaklik(n, e) < 1.9
    // buharlı ve parlak eşya, bakılırken hünerini kullanıp kurtulmaya çalışır
    if (gor && s.durum == 'serbest' && (e.tur.huner == 'buhar' || e.tur.huner == 'isik') && uzaklik(n, e) < 3.4 && r() < dt * 0.6 * this.usta) o.sesCikar(s)
    // karşısında insan varsa arada bir sabredemez: uzaktan, ekranda görülecek kısa bir hamle yapar. Göz ucuyla yakalamak nakliyecinin tadıdır
    if (!o.nakBot && s.ekranda && s.durum == 'serbest' && o.evre == 'tasi') {
      if ((this.hamleT -= dt) <= 0 && uzaklik(n, e) > 1.9) { this.hamleT = 6 + r() * 6 + this.usta * 12; this.hamle = 0.9 - 0.45 * this.usta; this.bek = 0; if (!this.h) this.yerSec() }
    }
    this.hamle -= dt
    if (this.hamle <= 0 && !tren && (gor || (yakin && !uzak)) && r() < 0.985 + 0.015 * this.usta) { this.bek = Math.max(this.bek, 0.3); return }
    // ses vermeyi nakliyeci dışarıdayken aradan çıkarır
    if (o.evre == 'tasi' && s.sesT < 9 && (uzak || (s.sesT < 4 && !gor)) && r() < dt * 0.9 * this.usta) o.sesCikar(s)
    this.bek -= dt
    if (this.bek > 0) return
    if (!this.h) {
      const ist = this.gorev()?.degis?.(s) ? 0.3 * this.usta : 0
      if (s.zarT <= 0 && o.acele?.tur != e.tur.kod && r() < (o.evre == 'saklan' ? 0.3 + ist : uzak ? 0.45 + ist : 0.06)) { o.zar(s); this.bek = 0.8; return }
      if (!uzak && r() < 0.6) { this.bek = 0.9 + r() * 1.4; return }
      this.yerSec()
      if (!this.h) this.bek = 1.2
      return
    }
    this.t += dt
    const h = this.h, u = Math.hypot(h.x - e.x, h.z - e.z)
    if ((u < 0.1 && Math.abs(e.y - h.y) < 0.1) || this.t > 6) { this.h = null; this.bek = (o.evre == 'saklan' ? 3 : 2.4) + r() * 5; return }
    const ustune = h.y > 0.2 && u < 1.05
    if (ustune) { if (e.yerde && e.y < h.y - 0.1) o.zipla(s); s.istek = { x: (h.x - e.x) / (u || 1), z: (h.z - e.z) / (u || 1) }; if (!e.yerde && e.y < h.y) s.istek = { x: s.istek.x * 0.35, z: s.istek.z * 0.35 } }
    else { const y = this.rota.yon(e, h, o.L, [e], dt, 0.08, Math.min(0.42, e.tur.yar)); if (y) s.istek = y }
    const f = kis(u / 0.25, 0.35, 1); s.istek.x *= f; s.istek.z *= f
  }
}

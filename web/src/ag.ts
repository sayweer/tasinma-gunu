// Cihazlar arası bağ. Nakliyecinin cihazı elin hakemidir: kuralları ve botları o yürütür, durumu yayar.
// Her saklananın cihazı yalnız kendi hareketini ve dengesini hesaplar; gerisini hakemden gelene göre çizer.
import { BotSaklanan } from './cekirdek/botlar.ts'
import { El, KURAL, yalpaPayi, type Durum, type Kurulum, type Olay, type Saklanan, type Sonuc } from './cekirdek/el.ts'
import { carpis, YER_CEKIMI, type EkYalpa } from './cekirdek/esya.ts'
import { KEDI_R, type Kedi } from './cekirdek/kedi.ts'
import { oku, yazD } from './depo.ts'
import { TUR, TURLER } from './cekirdek/katalog.ts'
import { aci, sonum } from './cekirdek/sayi.ts'

export interface Kisi { kim: string; ad: string; cift: number; bagli: boolean }
export type Mesaj =
  | { t: 'el'; kur: Kurulum; yapan: string[]; puan: Record<string, number>; mac: number }
  | { t: 'durum'; d: Goruntu }
  | { t: 'olay'; o: OlayM }
  | { t: 'h'; no: number; p: number[] }
  | { t: 'zar' | 'ses' | 'zipla'; no: number }
  | { t: 'denge'; no: number; nasil: 'iyi' | 'gec' | 'ters'; ek: EkYalpa | null }
  | { t: 'kedi'; i: number; p: number[] }
  | { t: 'miyav'; i: number }
  | { t: 'geri'; no: number }
  | { t: 'itis'; no: number; n: number; d: [number, number] }
  | { t: 'yeni' }
type Gelen = { t: 'kisiler'; L: Kisi[] } | { t: 'dolu' } | { t: 'koptu' } | { t: 'baska' } | { t: 'm'; k: string; m: Mesaj }

const HARF = 'ABCDEFGHJKLMNPRSTUVYZ23456789'
export const kodUret = (): string => [...crypto.getRandomValues(new Uint8Array(4))].map(x => HARF[x % HARF.length]).join('')
/** Bu sekmenin kimliği: sayfa yenilense de aynı yere dönülür. */
export const KIM = ((): string => { let k = oku('tg:kim', true); if (!k) { k = [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join(''); yazD('tg:kim', k, true) } return k })()

export class Bag {
  kisiler: Kisi[] = []
  private w!: WebSocket
  private bitti = false
  private selam = false
  kod: string
  private ad: string
  private f: (m: Gelen) => void
  private cift: number
  constructor(kod: string, ad: string, cift: number, f: (m: Gelen) => void) { this.kod = kod; this.ad = ad; this.cift = cift; this.f = f; this.ac() }
  /** Kilit ekranı, Wi-Fi sıçraması: aynı odaya kendiliğinden döner. */
  private ac(): void {
    const w = (this.w = new WebSocket(`${location.protocol == 'https:' ? 'wss' : 'ws'}://${location.host}/es?oda=${this.kod}&kim=${KIM}&ad=${encodeURIComponent(this.ad)}&cift=${this.cift}`))
    w.onmessage = e => {
      let d: any
      try { d = JSON.parse(e.data as string) } catch { return }
      if (d.k) { this.f({ t: 'm', k: d.k, m: d.m }); return }
      if (d.t == 'dolu') this.bitti = true
      if (d.t == 'kisiler') { this.kisiler = d.L; if (!this.selam) { this.selam = true; this.yolla({ t: 'yeni' }) } } // odaya boş elle girdi: eli yürütürken sayfası yenilenen böyle anlaşılır
      this.f(d)
    }
    w.onclose = e => { if (this.w !== w || this.bitti) return; if (e.code == 4003) { this.bitti = true; this.f({ t: 'baska' }); return } this.f({ t: 'koptu' }); setTimeout(() => { if (!this.bitti) this.ac() }, 900) }
    w.onerror = () => {}
  }
  adDegis(ad: string): void { if (ad == this.ad) return; this.ad = ad; const w = this.w; w.onclose = null; w.close(); this.ac() }
  get kurucu(): boolean { return this.kisiler.find(k => k.bagli)?.kim == KIM }
  bagli(kim: string | null): boolean { return this.kisiler.some(k => k.kim == kim && k.bagli) }
  yolla(m: Mesaj): void { if (this.w.readyState == 1) this.w.send(JSON.stringify(m)) }
  kapat(): void { this.bitti = true; this.w.onclose = null; this.w.close(4002) }
}

const y3 = (x: number): number => Math.round(x * 1000) / 1000
const DURUM: Durum[] = ['serbest', 'kucakta', 'kamyonda', 'yakalandi', 'evde']
const EVRE = ['saklan', 'tasi', 'bitti'] as const
interface Goruntu { v: number; h: number; z: number; c: number; y: number; l: number[]; n: number[]; E: number[][]; S: number[][]; K: number[][]; /** Müşterinin acele isteği: [tür, kalan süre]. */ A?: number[]; /** Kurum ya da buhar içindekiler: [eşya, kalan süre]. */ B: number[][] }
type OlayM = { t: Olay['t']; e?: number; s?: number; p?: number[]; g?: [number, number]; [k: string]: unknown }

const turNo = (e: Saklanan['esya']): [number, number] => [TURLER.indexOf(e.tur.kod), e.tur.gor.indexOf(e.gor)]

/** Onaylanmayan itiş bu kadar sonra unutulur (sn): karşı cihaz sayfayı yenilemiş olabilir. */
const ONAY_SURE = 1.5

// ---------- hakem ----------
export class Hakem {
  private son = new Map<number, string>()
  private t = 0
  private tam = 0
  private hedef = new Map<number, { p: number[]; t: number }>()
  private sus = new Map<number, number>()
  private kediP = new Map<number, number[]>()
  /** Uzaktaki saklananın yediği itişler: gönderilmeyi bekleyen toplam ve karşı cihazın henüz onaylamadıkları. Onay, yer iletisinin sonundaki sıra numarasıdır. */
  private itis = new Map<number, { sira: number; gidecek: [number, number]; yolda: { n: number; x: number; z: number; t: number }[] }>()
  /** Uzaktaki saklananın düşüşte çıktığı en yüksek yer. */
  private tepe = new Map<number, number>()
  private saat = 0
  el: El
  private bag: Bag
  constructor(el: El, bag: Bag) {
    this.el = el; this.bag = bag
    for (const s of el.saklananlar) if (s.kim && s.kim != KIM) { s.uzak = dt => this.yurut(s, dt); s.tepkiPay = 0.5 }
    el.itildi = (s, x, z) => { const q = this.itis.get(s.no) ?? { sira: 0, gidecek: [0, 0], yolda: [] }; q.gidecek[0] += x; q.gidecek[1] += z; this.itis.set(s.no, q) }
  }
  /** Çekirdek olayını ötekilere yazar; dinleyici her olayda çağırır. */
  olay(o: Olay): void {
    const { t } = o, m: OlayM = { t }
    for (const [k, v] of Object.entries(o)) if (k != 'e' && k != 's' && k != 't') m[k] = v
    if ('e' in o && o.e) { m.e = o.e.id; m.p = [y3(o.e.x), y3(o.e.y), y3(o.e.z), y3(o.e.yon)]; if (t == 'degisti') m.g = turNo(o.e) }
    if ('s' in o && o.s) { m.s = o.s.no; if (t == 'donustu' || t == 'geri') m.g = turNo(o.s.esya); if (t == 'denge') m.ek = o.s.esya.yalpa?.ek.at(-1) ?? null }
    if (t == 'indi' || t == 'geri') { const s = this.el.sahip((o as { e: Saklanan['esya'] }).e); if (s?.uzak) { this.hedef.delete(s.no); this.tepe.set(s.no, s.esya.y); this.sus.set(s.no, 0.35); const q = this.itis.get(s.no); if (q) { q.gidecek = [0, 0]; q.yolda = [] } } }
    if (o.t == 'kedi' && o.s.kim != KIM) this.kediBagla(o.kedi)
    if (t == 'dustu' || t == 'uyari' || t == 'zipladi') return
    this.bag.yolla({ t: 'olay', o: m })
  }
  al(kim: string, m: Mesaj): void {
    if (m.t == 'kedi' || m.t == 'miyav') {
      const k = this.el.kediler[m.i]
      if (!k || k.sahip < 0 || this.el.saklananlar[k.sahip]?.kim != kim) return
      if (m.t == 'miyav') this.el.miyavla(m.i); else if (m.p.length == 6 && m.p.every(Number.isFinite)) this.kediP.set(m.i, m.p)
      return
    }
    if (!('no' in m)) return
    const s = this.el.saklananlar[m.no]
    if (!s || s.kim != kim) return
    if (m.t == 'h') { if ((this.sus.get(m.no) ?? 0) <= 0 && m.p.length == 8 && m.p.every(Number.isFinite)) this.hedef.set(m.no, { p: m.p, t: 0 }) } else if (m.t == 'zar') this.el.zar(s)
    else if (m.t == 'ses') this.el.sesCikar(s)
    else if (m.t == 'geri') this.el.geriSiz(s)
    else if (m.t == 'zipla') this.el.bildir({ t: 'zipladi', e: s.esya })
    else if (m.t == 'denge' && s.tepki == 'bekle' && s.esya.yalpa) { s.tepki = 'verdi'; if (m.ek) s.esya.yalpa.ek.push({ ...m.ek, t: s.esya.yalpa.t + 0.01 }); this.el.bildir({ t: 'denge', s, nasil: m.nasil }) }
  }
  /** Kedi oyuncunun cihazında yürür; eşyaları ittiği burada hesaplanır. */
  private kediBagla(i: number): void {
    const k = this.el.kediler[i]!; k.yonet(k.sahip)
    k.uzak = dt => { const p = this.kediP.get(i); if (!p) return; kediUygula(k, p, dt); k.itilen = carpis({ x: k.x, y: k.y, z: k.z, hiz: k.hiz, temas: k.temas }, KEDI_R, 0.4, this.el.L, dt, null, true, true) }
  }
  private yurut(s: Saklanan, dt: number): void {
    const e = s.esya, h = this.hedef.get(s.no); this.sus.set(s.no, Math.max(0, (this.sus.get(s.no) ?? 0) - dt))
    if (!h) { e.hiz = 0; e.yuruyor = Math.max(0, e.yuruyor - dt * 6); this.el.otur(e, dt); if (e.yerde) this.tepe.delete(s.no); return } // yeni kondu, karşıdan haber gelene kadar gerçek eşya gibi oturur
    const q = this.itis.get(s.no), p = [...h.p]
    if (q) { q.yolda = q.yolda.filter(i => i.n > h.p[7]! && this.saat - i.t < ONAY_SURE); for (const i of q.yolda) { p[0]! += i.x; p[2]! += i.z } p[0]! += q.gidecek[0]; p[2]! += q.gidecek[1] }
    h.t += dt; uygula(e, p, dt, h.t > 0.6)
    if (!e.yerde) this.tepe.set(s.no, Math.max(this.tepe.get(s.no) ?? e.y, h.p[1]!)) // düşme sesi ve tozu gerçek eşyadaki gibi çıksın
    else if (this.tepe.has(s.no)) { const hiz = Math.sqrt(2 * YER_CEKIMI * Math.max(0, this.tepe.get(s.no)! - h.p[1]!)); this.tepe.delete(s.no); if (hiz > 1.4) this.el.bildir({ t: 'dustu', e, hiz }) }
  }
  adim(dt: number): void {
    this.t += dt; this.saat += dt
    if (this.t < 0.05) return
    this.itisYolla()
    this.t = 0; this.tam = (this.tam + 1) % 30; this.gonder(this.tam == 0)
  }
  /** Bekleyen itişler numaralanıp gider; her görüntüden önce, çünkü görüntüdeki yer onları zaten içerir. */
  private itisYolla(): void {
    for (const [no, q] of this.itis) if (q.gidecek[0] || q.gidecek[1]) { const d: [number, number] = [y3(q.gidecek[0]), y3(q.gidecek[1])]; this.bag.yolla({ t: 'itis', no, n: ++q.sira, d }); q.yolda.push({ n: q.sira, x: d[0], z: d[1], t: this.saat }); q.gidecek = [0, 0] }
  }
  gonder(tam: boolean): void {
    const o = this.el, n = o.nak, E: number[][] = []
    for (const e of o.L) {
      const a = [e.id, y3(e.x), y3(e.y), y3(e.z), y3(e.yon), (e.tasiniyor ? 1 : 0) | (e.kamyonda ? 2 : 0) | (e.kirik ? 4 : 0) | (e.yerde ? 8 : 0) | (e.atladi ? 16 : 0), y3(e.hiz), y3(e.yuruyor), y3(e.tutus), y3(e.tasYon), ...turNo(e)], k = a.join()
      if (tam || this.son.get(e.id) != k) { this.son.set(e.id, k); E.push(a) }
    }
    this.bag.yolla({ t: 'durum', d: {
      v: EVRE.indexOf(o.evre), h: y3(o.hazirlik), z: y3(o.sure), c: o.civi, y: o.yuklenen, l: o.liste.map(l => (l.tamam ? 1 : 0)),
      n: [n.x, n.z, n.yon, n.hiz, n.donHiz, n.comel, n.tut, n.kaldirma, n.itme, n.geril, n.nisan].map(y3).concat(n.yuk ? n.yuk.id : -1, y3(n.kor)),
      B: o.L.filter(e => e.kurum > 0).map(e => [e.id, y3(e.kurum)]),
      E, S: o.saklananlar.map(s => [DURUM.indexOf(s.durum), TURLER.indexOf(s.esya.tur.kod), s.esya.tur.gor.indexOf(s.esya.gor), y3(s.zarT), y3(s.sesT), s.kacinci, y3(s.metre), y3(s.bakildi), s.cesaret ? 1 : 0, s.zarP, s.sefer, s.zarCep, s.esya.git ? 0 : y3(s.karar), s.gorev, s.gorevOldu ? 1 : 0, s.gorevCep, s.aceleCep, this.itis.get(s.no)?.sira ?? 0, s.gorevIl, s.tuzakP, s.ekranda ? 1 : 0]),
      ...(o.acele ? { A: [TURLER.indexOf(o.acele.tur), y3(o.acele.t)] } : {}),
      K: o.kediler.map(k => [k.x, k.y, k.z, k.yon, k.hiz, k.yerde ? 1 : 0, k.sahip].map(y3)),
    } })
  }
  /** Kopan oyuncunun eşyasını bot devralır, dönünce geri alır. */
  kisiler(): void {
    for (const s of this.el.saklananlar) {
      if (!s.kim || s.kim == KIM) continue
      const var_ = this.bag.bagli(s.kim)
      if (!var_ && !s.bot) { s.uzak = null; this.hedef.delete(s.no); this.tepe.delete(s.no); new BotSaklanan(this.el, s, 0.5) } else if (var_ && s.bot) { s.bot = null; s.istek = { x: 0, z: 0 }; s.uzak = dt => this.yurut(s, dt) }
    }
    this.el.kediler.forEach((k, i) => {
      const s = this.el.saklananlar[k.sahip]
      if (!s?.kim || s.kim == KIM) return
      const bagli = this.bag.bagli(s.kim)
      if (!bagli && k.uzak) { this.kediP.delete(i); k.bosta() } else if (bagli && !k.uzak) this.kediBagla(i)
    })
    this.itisYolla(); this.son.clear(); this.gonder(true) // önce hâl: kopukken biten eli kaçıran, kamyonda olduğunu bilsin
    if (this.el.sonuc) this.bag.yolla({ t: 'olay', o: { t: 'son', sonuc: this.el.sonuc } })
  }
}
/** Uzaktan gelen yeri yumuşatarak uygular. p: x,y,z,yon,hiz,yuruyor,yer (0 düşüyor, 1 yerde, 2 zıpladı) */
function uygula(e: Saklanan['esya'], p: number[], dt: number, dur: boolean): void {
  const k = sonum(18, dt), [x, y, z, yon, hiz, yur, yerde] = p as [number, number, number, number, number, number, number]
  if (Math.hypot(x - e.x, z - e.z) > 1.4) { e.x = x; e.z = z; e.y = y } else { e.x += (x - e.x) * k; e.z += (z - e.z) * k; e.y += (y - e.y) * sonum(26, dt) }
  e.yon += aci(e.yon, yon) * k; e.hiz = dur ? 0 : hiz; e.yuruyor += ((dur ? 0 : yur) - e.yuruyor) * k; e.yerde = yerde == 1; e.atladi = yerde == 2; e.vy = 0; if (e.yuruyor > 0.05) e.faz += dt * (9 + e.hiz * 2.6)
}

function kediUygula(k: Kedi, p: number[], dt: number): void {
  const u = sonum(18, dt), [x, y, z, yon, hiz, yerde] = p as [number, number, number, number, number, number]
  if (Math.hypot(x - k.x, z - k.z) > 1.4) { k.x = x; k.z = z; k.y = y } else { k.x += (x - k.x) * u; k.z += (z - k.z) * u; k.y += (y - k.y) * sonum(26, dt) }
  k.yon += aci(k.yon, yon) * u; k.hiz = hiz; k.yerde = !!yerde; k.faz += dt * (hiz > 0.05 ? 5 + hiz * 4.4 : 0); k.otur += ((hiz < 0.05 && yerde ? 1 : 0) - k.otur) * sonum(2.2, dt)
}

// ---------- öteki cihazlar ----------
export class UzakEl extends El {
  private bag: Bag
  private g: Goruntu | null = null
  private hed = new Map<number, number[]>()
  private yayT = 0
  /** Uygulanan son itişin sırası; yer iletisiyle hakeme onaylanır. */
  private itisNo = 0
  private kediT = 0
  private dinle: (o: Olay) => void
  /** Hakemden son görüntüden beri geçen süre. */
  sessiz = 0
  /** Sıradaki görüntüde kendi eşyasının yeri de hakemden alınır (ilk açılış ve yeniden bağlanma). */
  esitle = true
  constructor(k: Kurulum, ol: (o: Olay) => void, bag: Bag) {
    super(k, ol); this.bag = bag; this.dinle = ol; this.kediler.forEach((_, i) => this.kediBagla(i))
  }
  private kediP: number[][] = []
  private kediBagla(i: number): void { const k = this.kediler[i]!; k.uzak = dt => { const p = this.kediP[i]; if (p) kediUygula(k, p, dt) } }
  private get benim(): Saklanan | null { return this.saklananlar.find(s => s.kim == KIM) ?? null }
  al(m: Mesaj): void {
    if (m.t == 'durum') this.goruntu(m.d)
    else if (m.t == 'olay') this.olayGeldi(m.o)
    else if (m.t == 'itis') { const s = this.saklananlar[m.no]; if (s && this.benimMi(m.no) && s.durum == 'serbest' && s.esya.serbest) { s.esya.x += m.d[0]; s.esya.z += m.d[1]; this.itisNo = m.n } }
    else if (m.t == 'h' && !this.benimMi(m.no)) this.hed.set(this.saklananlar[m.no]?.esya.id ?? -1, m.p)
  }
  private benimMi(no: number): boolean { return this.saklananlar[no]?.kim == KIM }
  private goruntu(g: Goruntu): void {
    if (this.evre == 'bitti') return
    this.g = g; this.sessiz = 0; this.hazirlik = g.h; this.sure = g.z; this.civi = g.c; this.yuklenen = g.y; g.l.forEach((v, i) => { this.liste[i]!.tamam = !!v })
    this.acele = g.A ? { tur: TURLER[g.A[0]!]!, t: g.A[1]! } : null
    if (EVRE[g.v] == 'tasi') this.basladi(g.n[0]!, g.n[1]!, g.n[2]!)
    g.S.forEach((a, i) => {
      const s = this.saklananlar[i]!, e = s.esya, t = TURLER[a[1]!]!, gor = TUR[t]!.gor[a[2]!]!
      if (e.gor != gor) e.donus(t, gor)
      s.durum = DURUM[a[0]!]!; e.donuk = s.durum == 'yakalandi'; if (Math.abs(s.zarT - a[3]!) > 0.4) s.zarT = a[3]!; if (Math.abs(s.sesT - a[4]!) > 0.4) s.sesT = a[4]!; s.kacinci = a[5]!; s.metre = a[6]!; s.bakildi = a[7]!; s.cesaret = !!a[8]; s.zarP = a[9] ?? 0; s.sefer = a[10] ?? 0; s.zarCep = a[11] ?? 0; s.karar = a[12] ?? 0; s.gorev = a[13] ?? -1; s.gorevOldu = !!a[14]; s.gorevCep = a[15] ?? 0; s.aceleCep = a[16] ?? 0; s.gorevIl = a[18] ?? 0; s.tuzakP = a[19] ?? 0; s.ekranda = a[20] == 1; if (this.esitle && s.kim == KIM) this.itisNo = a[17] ?? 0 // hakemdeki yer bu itişleri zaten içerir
    })
    this.kediP = g.K; while (this.kediler.length < g.K.length) { this.kediler.push(this.yeniKedi()); this.kediBagla(this.kediler.length - 1) }
    g.K.forEach((a, i) => { const k = this.kediler[i]!; if (a[6]! >= 0 && k.sahip != a[6]) { k.yonet(a[6]!); if (this.benimMi(a[6]!)) { k.uzak = null; k.x = a[0]!; k.y = a[1]!; k.z = a[2]!; this.dinle({ t: 'kedi', s: this.saklananlar[a[6]!]!, kedi: i }) } } else if (this.esitle && this.benimMi(a[6]!)) { k.x = a[0]!; k.y = a[1]!; k.z = a[2]! } }) // kopukken botun yürüttüğü kediyi bıraktığı yerden al
    const yuk = g.n[11]!, n = this.nak; n.kor = g.n[12] ?? 0; for (const [i, k] of g.B) this.L[i!]!.kurum = k!
    for (const a of g.E) {
      const e = this.L[a[0]!]!, f = a[5]!, s = this.sahip(e); if (f & 1 && !e.tasiniyor) e.tutuldu(); e.tasiniyor = !!(f & 1); e.kamyonda = !!(f & 2); e.kirik = !!(f & 4); e.tutus = a[8]!; e.tasYon = a[9]!
      if (!s) { const t = TURLER[a[10]!]!, gor = TUR[t]!.gor[a[11]!]!; if (e.gor != gor) e.donus(t, gor) }
      if (s && s.kim == KIM && s.durum == 'serbest') { if (this.esitle) { e.x = a[1]!; e.y = a[2]!; e.z = a[3]!; e.yon = a[4]! } continue }
      this.hed.set(e.id, [a[1]!, a[2]!, a[3]!, a[4]!, a[6]!, a[7]!, f & 8 ? 1 : f & 16 ? 2 : 0])
    }
    if (g.E.length == this.L.length) this.esitle = false
    if (n.yuk && n.yuk.id != yuk) { n.yuk.tasiniyor = false; n.yuk.yalpa = null; n.yuk = null }
    if (yuk >= 0) { n.yuk = this.L[yuk]!; n.yuk.tasiniyor = true }
  }
  private basladi(x: number, z: number, yon: number): void { if (this.evre != 'saklan') return; this.evre = 'tasi'; this.nak.yerlestir(x, z, yon); this.dinle({ t: 'evre', evre: 'tasi' }) }
  private olayGeldi(m: OlayM): void {
    const e = m.e == null ? null : this.L[m.e]!, s = m.s == null ? null : this.saklananlar[m.s]!
    if (m.t == 'evre') { if (m.evre == 'tasi') this.basladi(-0.1, 4.4, Math.PI); return }
    if (m.t == 'kedi') return // görüntüden okunur: yeniden bağlanan da kediliğini bulur
    if (m.t == 'son') { if (this.evre == 'bitti') return; this.evre = 'bitti'; this.sonuc = m.sonuc as Sonuc; for (const q of this.saklananlar) if (q.durum == 'serbest' || q.durum == 'kucakta') q.durum = 'evde'; this.dinle({ t: 'son', sonuc: this.sonuc }); return }
    if (m.t == 'salla' && e) { e.yalpa = { t: 0, yon: m.yon as number, A: e.A, k: e.k, ek: [] }; const q = this.sahip(e); if (q) { q.tepki = 'bekle'; q.bot?.sallandi(m.yon as number) } }
    if (m.t == 'niyet') this.nak.geril = 0.01
    if (m.t == 'denge' && s) { if (s.kim == KIM) return; const ek = m.ek as EkYalpa | null; if (ek && s.esya.yalpa) s.esya.yalpa.ek.push({ ...ek, t: s.esya.yalpa.t }) }
    if (m.t == 'ses' && e) { if (e.tur.huner == 'buhar') e.kurum = KURAL.buhar; if (m.kor) this.nak.kor = KURAL.kor }
    if (m.t == 'gorev' && s) s.gorevOldu = true
    if (m.t == 'tuzak' && s) s.tuzakP++
    if (m.t == 'acele') { this.acele = m.nasil == 'istek' ? { tur: m.tur as string, t: KURAL.acele } : null; const q = m.nasil == 'oldu' && e ? this.sahip(e) : null; if (q) q.aceleCep++ }
    if (m.t == 'dalga') this.dalgaT = (m.kalan as number) || KURAL.dalga
    if (m.t == 'geri' && s && m.g && m.p) { const q = s.esya, t = TURLER[m.g[0]]!; q.kamyonda = false; q.git = null; q.yalpa = null; q.donus(t, TUR[t]!.gor[m.g[1]]); q.x = m.p[0]!; q.y = m.p[1]!; q.z = m.p[2]!; q.yon = m.p[3]!; q.vy = 0; q.kurum = KURAL.kurum; s.durum = 'serbest'; s.tepki = 'yok'; this.hed.delete(q.id) }
    if (m.t == 'degisti' && e && m.g) { const t = TURLER[m.g[0]]!; e.donus(t, TUR[t]!.gor[m.g[1]]) }
    if (m.t == 'donustu' && s && m.g) { const t = TURLER[m.g[0]]!; s.esya.donus(t, TUR[t]!.gor[m.g[1]]) }
    if (e && m.t == 'indi') { const q = this.sahip(e); e.tasiniyor = false; e.yalpa = null; if (this.nak.yuk === e) this.nak.yuk = null; if (q) { q.durum = 'serbest'; q.tepki = 'yok' } if (m.p) { e.x = m.p[0]!; e.y = m.p[1]!; e.z = m.p[2]!; e.yon = m.p[3]!; this.hed.delete(e.id) } e.kondu() }
    if (e && m.t == 'kalkti') { const q = this.sahip(e); if (q) q.durum = 'kucakta' }
    if (e && m.t == 'yuklendi') { e.kamyonda = true; const q = this.sahip(e); if (q) { q.durum = 'kamyonda'; q.sefer++; q.zarCep = q.zarP; if (q.gorevOldu) { q.gorevCep++; q.gorev = -1; q.gorevOldu = false } } } // puan hemen görünsün; kesini görüntüyle gelir
    if (e && m.t == 'civi' && m.isabet) { const q = this.sahip(e); if (q) q.durum = 'yakalandi'; e.donuk = true }
    const { e: _e, s: _s, p: _p, g: _g, ek: _k, ...kalan } = m
    this.dinle({ ...kalan, ...(e ? { e } : {}), ...(s ? { s } : {}) } as unknown as Olay)
  }
  /** Görevlere hakem bakar. */
  protected override gorevOlay(): void {}
  override miyavla(i: number): void { const k = this.kediler[i]; if (k && k.miyavT <= 0) { k.miyavT = 1.2; this.bag.yolla({ t: 'miyav', i }) } }
  override zar(s: Saklanan): void { if ((s.durum == 'serbest' || s.durum == 'kamyonda') && s.zarT <= 0 && this.evre != 'bitti') { s.zarT = 1; this.bag.yolla({ t: 'zar', no: s.no }) } }
  override geriSiz(s: Saklanan): void { if (this.geriOlur(s)) this.bag.yolla({ t: 'geri', no: s.no }) }
  override sesCikar(s: Saklanan): void { if (this.evre == 'tasi' && s.durum == 'serbest') this.bag.yolla({ t: 'ses', no: s.no }) }
  override zipla(s: Saklanan): void { const y = s.esya.yerde; super.zipla(s); if (y && !s.esya.yerde) this.bag.yolla({ t: 'zipla', no: s.no }) }
  override dengele(s: Saklanan, yon: number): void {
    const y = s.esya.yalpa, n = y?.ek.length ?? 0, once = s.tepki
    super.dengele(s, yon)
    if (once == 'bekle' && s.tepki == 'verdi' && y) this.bag.yolla({ t: 'denge', no: s.no, nasil: y.ek.length > n ? (yon == y.yon ? 'ters' : 'gec') : 'iyi', ek: y.ek.length > n ? y.ek.at(-1)! : null })
  }
  override adim(dt: number): void {
    this.zaman += dt; this.sessiz += dt; if (this.evre == 'tasi') this.dalgaT = Math.max(0, this.dalgaT - dt)
    const n = this.nak, g = this.g, k = sonum(15, dt)
    if (this.evre == 'saklan') this.hazirlik = Math.max(0, this.hazirlik - dt); else if (this.evre == 'tasi') this.sure = Math.max(0, this.sure - dt)
    if (g && this.evre != 'bitti') {
      const p = g.n
      if (Math.hypot(p[0]! - n.x, p[1]! - n.z) > 1.6) { n.x = p[0]!; n.z = p[1]!; n.yon = p[2]! }
      n.hiz = p[3]!; n.donHiz = 0; n.guncelle(dt, false); n.x += (p[0]! - n.x) * k; n.z += (p[1]! - n.z) * k; n.yon += aci(n.yon, p[2]!) * k; n.donHiz = p[4]!
      n.comel += (p[5]! - n.comel) * k; n.tut += (p[6]! - n.tut) * k; n.kaldirma += (p[7]! - n.kaldirma) * k; if (p[7]! > 0.995) n.kaldirma = 1; n.itme = p[8]!; n.geril = p[9]!; n.nisan += (p[10]! - n.nisan) * k
    }
    const ben = this.benim
    for (const e of this.L) {
      if (e.kurum > 0) e.kurum -= dt
      if (e.yalpa) { e.yalpa.t += dt; if (e.yalpa.t > 1.2) { e.yalpa = null; const s = this.sahip(e); if (s) s.tepki = 'yok' } }
      if (e.git) { e.adim(dt); continue }
      if (e === n.yuk && n.kaldirma >= 1) continue
      const s = this.sahip(e)
      if (s && s === ben && s.durum == 'serbest') continue
      const h = this.hed.get(e.id)
      if (h) uygula(e, h, dt, this.sessiz > 0.6 && !s?.kim)
    }
    n.yukuTasi()
    if (this.evre != 'bitti') this.kediler.forEach((k, i) => { k.adim(dt, this.L, n); if (ben && k.sahip == ben.no && !k.uzak && (this.kediT += dt) > 0.05) { this.kediT = 0; this.bag.yolla({ t: 'kedi', i, p: [k.x, k.y, k.z, k.yon, k.hiz].map(y3).concat(k.yerde ? 1 : 0) }) } })
    if (!ben || this.evre == 'bitti') return
    ben.zarT = Math.max(0, ben.zarT - dt); if (this.evre == 'tasi' && ben.durum == 'serbest' && ben.esya.serbest) ben.sesT -= dt
    const e = ben.esya
    ben.bot?.adim(dt)
    if (ben.durum == 'serbest' && !e.tasiniyor) {
      e.yuru(ben.istek.x, ben.istek.z, dt); if (e.hiz > 0) this.esyayaCarp(e, dt, false)
      this.otur(e, dt)
      if ((this.yayT += dt) > 0.05 && !this.esitle) { this.yayT = 0; this.bag.yolla({ t: 'h', no: ben.no, p: [e.x, e.y, e.z, e.yon, e.hiz, e.yuruyor].map(y3).concat(e.yerde ? 1 : e.atladi ? 2 : 0, this.itisNo) }) }
    }
    if (ben.erken && e.yalpa && ben.tepki == 'bekle') { const y = ben.erken; ben.erken = 0; this.dengele(ben, y) }
    if (e.yalpa && ben.tepki == 'bekle' && e.yalpa.t > (e.tur.huner == 'agir' ? 0.71 : 0.66)) { ben.tepki = 'verdi'; const ek = { t: e.yalpa.t, s: 0.55, A: 0.122 * yalpaPayi(e), yon: e.yalpa.yon }; e.yalpa.ek.push(ek); this.dinle({ t: 'denge', s: ben, nasil: 'gec' }); this.bag.yolla({ t: 'denge', no: ben.no, nasil: 'gec', ek }) }
  }
}

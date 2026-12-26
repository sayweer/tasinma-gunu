// Bir elin kuralları. Çizim, ses ve giriş bilmez; olanları dinleyiciye bildirir.
import { Esya, carpis, OTURMA } from './esya.ts'
import { BOY, HUNER, TUR, TURLER } from './katalog.ts'
import { diz } from './dizilis.ts'
import { gorur } from './gorus.ts'
import { GOREVLER, gorevSec } from './gorevler.ts'
import { KAPI_X, KASA, KASA_ON, duvardanCik, mobilyadanCik } from './oda.ts'
import { Kedi } from './kedi.ts'
import { Nakliyeci } from './nakliyeci.ts'
import { aci, karistir, kis, sec, tohumla, uzaklik, type Rasgele } from './sayi.ts'
import type { BotNakliyeci, BotSaklanan } from './botlar.ts'

export const KURAL = { hazirlik: 13, sure: 120, liste: 8, civi: 3, zar: 14, ses: 24, sesMenzil: 3.6, kirCeza: 6, menzil: 4.8, dalga: 16, /** Tren: ilk gelişi, iki tren arası, geçişi ve düdüğün önceden duyulduğu süre. */ trenIlk: 9, trenAra: 18, trenSure: 3.4, trenHaber: 2.2, kamyonPuan: 5, seferPuan: 4, gorevPuan: 2, /** Zar puanı: hazırlıkta atılan bir kez 1, nakliyeci evdeyken atılan her biri 2. */ zarHazirlik: 1, zarPuan: 2, zarTavan: 5, /** Kedinin ya da kamyondakinin kurduğu tuzağın ömrü ve elde verebileceği en çok puan. */ tuzakSure: 8, tuzakTavan: 3, yakala: 3, yakalaOyuncu: 4, yakalaBot: 1, /** Müşterinin acele isteği: süresi, ilk gelişi, iki istek arası ve puanı. */ acele: 25, aceleIlk: 14, aceleAra: 16, acelePuan: 2, karar: 7, geriSon: 12, kurum: 1.6, buhar: 2.2, kor: 1.3, hunerBekle: 9 } as const
export type Durum = 'serbest' | 'kucakta' | 'kamyonda' | 'yakalandi' | 'evde'
export type Evre = 'saklan' | 'tasi' | 'bitti'

export interface Saklanan {
  no: number
  ad: string
  /** Cihaz kimliği; bot ise null. */
  kim: string | null
  esya: Esya
  durum: Durum
  istek: { x: number; z: number }
  /** Yeniden dönüşmeye ve istemsiz sese kalan süre. */
  zarT: number
  /** Attığı zarlardan biriken, kaçarsa alacağı puan. */
  zarP: number
  /** Kamyona binerken cebe giren zar sayısı: sonradan atılanlar ancak yeni seferde sayılır. */
  zarCep: number
  /** Kamyonda kal / geri sız kararına kalan süre. */
  karar: number
  /** Kamyona kaç kez taşındı; geri sızan yeniden taşınabilir. */
  sefer: number
  /** Kamyondaki botun geri sızmasına kalan süre; -1 dönmeyecek. */
  geriT: number
  sesT: number
  /** Gizli görev (GOREVLER sırası; -1 yok), yapıldı mı ve kamyona binerken cebe giren görev sayısı. */
  gorev: number
  gorevOldu: boolean
  gorevCep: number
  /** Sayılan görevde şimdiye dek yapılan (ekranda 9/14 gibi). */
  gorevIl: number
  /** Müşterinin acele istediği eşyayken kamyona bindiği seferler. */
  aceleCep: number
  /** Nakliyecinin kuşkulandığı tuzak sayısı (en çok tuzakTavan). */
  tuzakP: number
  /** İnsan nakliyecinin ekranında, önü açık duruyor: kamerası karakterinin göremediğini de gösterir. Onun cihazı yazar. */
  ekranda: boolean
  /** Nakliyeci geldiğinde durduğu yer. */
  basYer: { x: number; z: number }
  /** Görev sayaçları: biriken süre, görev verildiğindeki bakılma süresi, dolaşılan hünerler, kaldırıldığı yer. */
  sayac: number
  bakBas: number
  hunerler: Set<string>
  kalk: { x: number; y: number; z: number }
  cesaret: boolean
  tepki: 'yok' | 'bekle' | 'verdi'
  erken: number
  yakinT: number
  metre: number
  bakildi: number
  kacinci: number
  /** Uzaktaki oyuncunun karşılığı ağdan geç gelir: bu kadar beklenir. */
  tepkiPay: number
  /** Uzaktan yürütülüyorsa hareketi bu uygular. */
  uzak: ((dt: number) => void) | null
  bot: BotSaklanan | null
}
export interface Kayit { tur: string; tamam: boolean; kacak: number }
export interface Sonuc { neden: 'sure' | 'liste' | 'bosaldi' | 'oyuncu'; gercek: number; kacak: number; yakalanan: number; kirilan: number; /** Nakliyecinin yetiştirdiği acele istek. */ acele: number; puanNak: number; puan: number[] }

/** Nakliyecinin söylendiği anlar; sözleri görünüm seçer. */
export type SozAni = 'giris' | 'kaldir' | 'agir' | 'supheli' | 'temiz' | 'gordu' | 'yakaladi' | 'kirdi' | 'dolap' | 'ses' | 'acele' | 'kedi' | 'kor'
/** Dönüşmenin sebebi: kendi zarı, türünün bitmesi ya da toplu dalga. */
export type Neden = 'zar' | 'bitti' | 'dalga'
export type Olay =
  | { t: 'kalkiyor' | 'kalkti' | 'indi'; e: Esya }
  | { t: 'niyet' | 'salla'; e: Esya; yon: number }
  | { t: 'denge'; s: Saklanan; nasil: 'iyi' | 'gec' | 'ters' }
  | { t: 'civi'; e: Esya; isabet: boolean; kalan: number }
  | { t: 'yuklendi'; e: Esya; sira: number }
  | { t: 'donustu'; s: Saklanan; neden: 'ilk' | Neden }
  | { t: 'ses'; e: Esya; istemsiz: boolean; cesaret: boolean; /** Nakliyecinin gözünü aldı. */ kor?: boolean; /** Sesi çıkaran saklanan; vantrilokta e başka bir eşyadır. */ s?: Saklanan }
  | { t: 'dustu'; e: Esya; hiz: number }
  | { t: 'zipladi'; e: Esya }
  | { t: 'uyari'; yazi: string; s?: Saklanan }
  | { t: 'unlem'; im: '?' | '!' }
  | { t: 'degisti'; e: Esya; s?: Saklanan; /** Bütün salonla birlikte. */ dalga?: boolean }
  | { t: 'dalga'; kalan: number }
  | { t: 'geri'; s: Saklanan; e: Esya }
  | { t: 'acele'; tur: string; nasil: 'istek' | 'oldu' | 'bitti'; e?: Esya }
  | { t: 'gorev'; s: Saklanan }
  | { t: 'tuzak'; s: Saklanan; e: Esya }
  | { t: 'soz'; an: SozAni; e?: Esya }
  | { t: 'miyav'; kedi: number }
  | { t: 'kedi'; s: Saklanan; kedi: number }
  | { t: 'evre'; evre: Evre }
  | { t: 'tik'; kalan: number }
  | { t: 'son'; sonuc: Sonuc }

/** Günün hâli: o elin kuralını değiştirir. zar: herkes durmadan dönüşür; istila: oda tek türle dolar; kedi: beş kedi her şeyi devirir; gece: ışık yalnız nakliyecinin lambası; tren: arada bütün ev titrer, o sırada kıpırdayan seçilmez. */
export type GunHali = 'zar' | 'istila' | 'gece' | 'kedi' | 'tren'
export const GUNLER: Record<GunHali, { ad: string; soz: string }> = {
  zar: { ad: 'Zar çıldırdı', soz: 'Her 16 saniyede bir herkes ve her şey dönüşür.' },
  istila: { ad: 'İstila', soz: 'Oda tek bir eşyayla doldu. Aralarına karış.' },
  gece: { ad: 'Elektrik kesildi', soz: 'Nakliyeci yalnız lambasının vurduğu yeri görür.' },
  kedi: { ad: 'Kedi baskını', soz: 'Kedinin dibinde kıpırda: suç ona kalır!' },
  tren: { ad: 'Tren yolu', soz: 'Tren geçerken bütün ev titrer. O sırada KOŞ!' },
}
export interface Kurulum { gun?: GunHali; /** İlk eller: görev verilmez. */ gorevsiz?: boolean; nakAd: string; nakKim: string | null; saklananlar: { ad: string; kim: string | null; cift?: number }[]; tohum: number; zor?: number; liste?: number; sure?: number; hazirlik?: number }

/** Ses düğmesi dolu mu; hüneri sesle çalışan eşya daha uzun dinlenir, yoksa buhar hiç dağılmazdı. */
export const sesHazir = (s: Saklanan): boolean => s.sesT < KURAL.ses - (HUNER[s.esya.tur.huner].dugme ? KURAL.hunerBekle : 2)
/** Ağır eşya: karşılık vermeye daha çok vakti vardır, gecikirse de az yalpalar. */
const tepkiSuresi = (e: Esya): number => BOY[e.tur.boy].sure + (e.tur.huner == 'agir' ? 0.05 : 0)
export const yalpaPayi = (e: Esya): number => (e.tur.huner == 'agir' ? 0.78 : 1)

/** Saklananın puan dökümü. Yakalanan hepsini yakar; evde kalan, kamyona bindiği seferleri korur. */
export function puanla(s: Saklanan): { ad: string; p: number }[] {
  const tuzak = s.tuzakP ? [{ ad: 'Tuzak', p: s.tuzakP }] : []
  if (s.durum == 'yakalandi') return tuzak // yakalanınca eskiler yanar, kediyken kurduğu tuzaklar kalır
  const l: { ad: string; p: number }[] = tuzak
  if (s.sefer) l.push({ ad: 'Kamyon', p: KURAL.kamyonPuan })
  if (s.sefer > 1) l.push({ ad: 'Ek sefer', p: KURAL.seferPuan * (s.sefer - 1) })
  if (s.zarCep) l.push({ ad: 'Zar', p: s.zarCep })
  if (s.gorevCep) l.push({ ad: 'Görev', p: KURAL.gorevPuan * s.gorevCep })
  if (s.aceleCep) l.push({ ad: 'Acele', p: KURAL.acelePuan * s.aceleCep })
  if (s.cesaret) l.push({ ad: 'Cesaret', p: 1 })
  return l
}

export class El {
  r: Rasgele
  nak = new Nakliyeci()
  nakBot: BotNakliyeci | null = null
  L: Esya[] = []
  saklananlar: Saklanan[] = []
  kediler: Kedi[] = []
  liste: Kayit[]
  evre: Evre = 'saklan'
  sure: number
  hazirlik: number
  civi: number = KURAL.civi
  zor: number
  yuklenen = 0
  kirilan = 0
  zaman = 0
  sonuc: Sonuc | null = null
  /** Tek kişilik elde yalnız bu saklananın sonu beklenir. */
  tekOyuncu = -1
  /** Nakliyeci ya da kedi başka cihazda yaşayan bir saklananı ittiğinde: itiş o cihaza da iletilir, yoksa yerinden oynamayan eşya sahte olduğunu ele verir. */
  itildi: ((s: Saklanan, dx: number, dz: number) => void) | null = null
  /** Müşterinin o an acele istediği tür ve kalan süresi. */
  acele: { tur: string; t: number } | null = null
  private aceleT: number = KURAL.aceleIlk
  /** Nakliyecinin ilk acele yükü için iki aday ve seçtiği. */
  siparisler: string[] = []
  siparis: string | null = null
  private yetisen = 0
  private sonT = 0
  /** Gerçeklerin sıradaki sesine kalan süre; ilki her elde başka andadır, yoksa erken ses canlıyı ele verirdi. */
  private gercekSes: number
  private retT = 0
  /** Nakliyecinin yürümeye çalışıp ilerleyemediği süre; dolunca kısa bir an eşyaların arasından sıyrılır. */
  private takilT = 0
  private siyrilT = 0
  private takilYer = { x: 0, z: 0 }
  /** Cesaret gösterene gerçek eşyalardan gelen karşılıklar. */
  private yanit: { t: number; e: Esya }[] = []
  /** Zar çıldırdığında sıradaki toplu dönüşmeye kalan süre. */
  dalgaT: number = KURAL.dalga
  k: Kurulum
  private ol: (o: Olay) => void
  constructor(k: Kurulum, ol: (o: Olay) => void) {
    this.k = k; this.r3 = tohumla(k.tohum ^ 0x5bd1); this.gercekSes = tohumla(k.tohum ^ 0x2c7)() * 8; this.ol = o => { this.gorevOlay(o); ol(o) } // önce görev: yükleme yazısındaki puan onu da saysın
    this.r = tohumla(k.tohum); this.zor = k.zor ?? 0; this.sure = k.sure ?? KURAL.sure; this.hazirlik = k.hazirlik ?? KURAL.hazirlik
    const n = k.liste ?? KURAL.liste, tur = karistir(TURLER, this.r), listeTur: string[] = []
    // Listede 5-6 tür: bazısı iki kez; her listelenen türden evde fazladan bir gerçek eşya vardır.
    const istila = k.gun == 'istila' ? tur.find(t => TUR[t]!.boy == 'kucuk')! : null
    const cesit = istila ? [istila, ...tur.filter(t => t != istila).slice(0, 3)] : tur.slice(0, Math.max(4, Math.round(n * 0.7)))
    for (let i = 0; i < n; i++) listeTur.push(istila ? (i < n - 3 ? istila : cesit[i - n + 4]!) : cesit[i % cesit.length]!)
    this.liste = karistir(listeTur, this.r).map(t => ({ tur: t, tamam: false, kacak: -1 }))
    const evde: string[] = [...listeTur, ...cesit.filter((_, i) => i % 2 == 0)]
    if (istila) while (evde.length < 21) evde.push(istila)
    for (const t of tur.filter(t => !cesit.includes(t))) { if (evde.length >= 27) break; evde.push(t); if (this.r() < 0.18) evde.push(t) }
    const kacakTur = k.saklananlar.map(() => istila ?? sec(cesit, this.r))
    const yer = diz([...evde, ...kacakTur], this.r)
    yer.forEach((y, i) => {
      const e = new Esya(i, y.tur, sec(TUR[y.tur]!.gor, this.r), y.x, y.z, y.yon)
      e.y = y.y; e.gevsek = this.r() < 0.25; e.yalpaKur()
      if (i >= evde.length) e.kacak = i - evde.length
      this.L.push(e)
    })
    k.saklananlar.forEach((s, i) => this.saklananlar.push({
      no: i, ad: s.ad, kim: s.kim, esya: this.L[evde.length + i]!, durum: 'serbest', istek: { x: 0, z: 0 }, zarT: 4, zarP: 0, zarCep: 0, karar: 0, sefer: 0, geriT: -1, gorev: k.gorevsiz ? -1 : gorevSec([...new Set(listeTur)].map(t => TUR[t]!), this.r3), gorevOldu: false, gorevCep: 0, gorevIl: 0, tuzakP: 0, ekranda: false, basYer: { x: 0, z: 0 }, aceleCep: 0, sayac: 0, bakBas: 0, hunerler: new Set(), kalk: { x: 0, y: 0, z: 0 }, sesT: KURAL.hazirlik + 8 + this.r() * 12,
      cesaret: false, tepki: 'yok', erken: 0, yakinT: 0, metre: 0, bakildi: 0, kacinci: 0, tepkiPay: 0, uzak: null, bot: null,
    }))
    if (!k.gorevsiz) this.siparisler = karistir([...new Set(listeTur)], this.r3).slice(0, 2)
    for (let i = k.gun == 'kedi' ? 5 : 1; i > 0; i--) this.kediler.push(this.yeniKedi())
    if (k.gun == 'gece') this.nak.dar = 0.62
    this.nak.yerlestir(KAPI_X, 5.35, 0)
  }
  /** Kedinin kendi rastgeleliği vardır: elin dizilişini ve zarları etkilemez. */
  protected yeniKedi(): Kedi { const r = tohumla(this.k.tohum + 101 * (this.kediler.length + 1)); return new Kedi(-2.4 + r() * 1.2, 1.2 + r(), r() * 6, r) }
  /** Yakalanan oyuncu eldeki ilk sahipsiz kediye geçer; yoksa yenisi gelir. Zaten kedisi varsa onu verir. */
  kediOl(s: Saklanan): number {
    let i = this.kediler.findIndex(k => k.sahip == s.no)
    if (i >= 0) return i
    i = this.kediler.findIndex(k => k.sahip < 0)
    if (i < 0) { this.kediler.push(this.yeniKedi()); i = this.kediler.length - 1 }
    this.kediler[i]!.yonet(s.no); return i
  }
  miyavla(i: number): void { const k = this.kediler[i]; if (k && k.miyavT <= 0 && this.evre != 'bitti') { k.miyavT = 1.2; this.ol({ t: 'miyav', kedi: i }) } }
  bildir(o: Olay): void { this.ol(o) }
  sahip(e: Esya): Saklanan | null { return e.kacak >= 0 ? this.saklananlar[e.kacak]! : null }
  kalanTurler(): string[] { return [...new Set(this.liste.filter(l => !l.tamam).map(l => l.tur))] }
  get yuklu(): number { return this.liste.filter(l => l.tamam).length }

  // ---------- nakliyeci ----------
  private aday(menzil: (e: Esya) => number, genislik: number, agirlik: number): Esya | null {
    const n = this.nak; let b: Esya | null = null, s = Infinity
    for (const e of this.L) {
      if (!e.serbest || e.kirik || e.donuk || e.kurum > 0) continue // buharın içindeki seçilemez
      const u = uzaklik(n, e) - e.tur.yar, f = Math.abs(aci(n.yon, Math.atan2(e.x - n.x, e.z - n.z)))
      if (u > menzil(e) || f > genislik + (u < 0.3 ? 0.6 : 0)) continue
      const p = u * agirlik + f
      if (p < s) { s = p; b = e }
    }
    return b
  }
  yakin(): Esya | null { return this.aday(e => (e.y > 0.2 ? 1.05 : 0.85), 1.15, 1.6) }
  /** Çivinin gideceği eşya. Görünmeyen nişana girmez: ıskalayacağı şeye çivi harcatmaz. */
  nisanli(): Esya | null { return this.aday(e => (gorur(this.nak, e, this.L, 1.35) ? KURAL.menzil : -1), 0.6, 0.14) }
  ana(): void {
    const n = this.nak
    if (this.evre != 'tasi' || n.mesgul) return
    if (n.yuk) {
      if (n.z > 3.1) { this.ol({ t: 'uyari', yazi: 'Burada bırakamazsın' }); return }
      n.yap(n.indir(e => this.indi(e)))
    } else { const e = this.yakin(); if (e) this.kaldir(e) }
  }
  kaldir(e: Esya): void {
    if (e.donuk || !e.serbest) return
    this.ol({ t: 'kalkiyor', e }); const s = this.sahip(e)
    this.nak.yap(this.nak.kaldir(e, () => { if (s) { s.durum = 'kucakta'; s.istek = { x: 0, z: 0 } } this.ol({ t: 'kalkti', e }) }))
    if (s) { s.yakinT = 0; s.kalk = { x: e.x, y: e.yerde ? e.y : 0, z: e.z } }
  }
  private indi(e: Esya): void { const s = this.sahip(e); if (s) { s.durum = 'serbest'; s.tepki = 'yok'; s.erken = 0 } e.kondu(); this.ol({ t: 'indi', e }) }
  indir(): void { this.nak.yap(this.nak.indir(e => this.indi(e))) }
  salla(yon: number): void {
    const n = this.nak, e = n.yuk
    if (this.evre != 'tasi' || n.mesgul || !e || n.kaldirma < 0.9) return
    n.yap(n.salla(yon, () => {
      const s = this.sahip(e); if (s) s.tepki = 'bekle'
      this.ol({ t: 'salla', e, yon }); s?.bot?.sallandi(yon); this.tuzakIsle(e)
    }))
  }
  civile(h?: Esya): void {
    const n = this.nak
    if (this.evre != 'tasi' || n.mesgul || n.yuk) return
    if (this.civi < 1) { this.ol({ t: 'uyari', yazi: 'Çivi kalmadı' }); return }
    const e = h ?? this.nisanli()
    if (!e) { this.ol({ t: 'uyari', yazi: 'Önünde eşya yok' }); return }
    n.yap(n.civile(e, () => {
      this.civi--; const s = this.sahip(e), gorunur = gorur(n, e, this.L, 1.35) // gerçek eşya da aynı koşula bağlı: ıskalamak kimseyi ele vermez
      if (s && s.durum == 'serbest' && gorunur) {
        s.durum = 'yakalandi'; s.tuzakP = 0; for (const q of this.L) if (q.tuzak?.no == s.no) q.tuzak = null; s.istek = { x: 0, z: 0 }; e.hiz = 0; e.donuk = true
        this.ol({ t: 'civi', e, isabet: true, kalan: this.civi })
        if (s.kim && this.tekOyuncu < 0) this.ol({ t: 'kedi', s, kedi: this.kediOl(s) })
      } else if (!s && e.serbest && gorunur) {
        e.kirik = true; this.tuzakIsle(e)
        if (++this.kirilan == 1) this.topluDonus() // ilk yanlış çivi salonu karıştırır
        else if (this.kalanTurler().includes(e.tur.kod)) { const a = this.degisebilir().filter(q => q.tur !== e.tur); if (a.length) this.baskalastir(sec(a, this.r), e.tur.kod, {}) } // kırılan listedeyse yerine hep yenisi çıkar: yalnız eksilince çıksaydı geride kalanların canlı olduğu anlaşılırdı
        this.sure = Math.max(1, this.sure - KURAL.kirCeza)
        this.ol({ t: 'civi', e, isabet: false, kalan: this.civi })
      } else this.ol({ t: 'uyari', yazi: 'Iskaladın' })
    }))
  }
  private *yukle(e: Esya): Generator<undefined, void, void> {
    const n = this.nak
    yield* n.indir(() => {
      const s = this.sahip(e), onde = s != null && s.no == this.tekOyuncu // tek kişilikte kapağın önünde durur: karar anında kendini görür
      const [x, z] = onde ? KASA_ON : KASA[this.yuklenen % KASA.length]!, l = this.liste.find(l => !l.tamam && l.tur == e.tur.kod)
      e.kamyonda = true; e.git = { x0: e.x, y0: e.y, z0: e.z, a0: e.yon, x, z, a: onde ? -1.1 : Math.round(e.yon / (Math.PI / 2)) * (Math.PI / 2), t: 0, s: 0.55 }
      this.yuklenen++
      if (l) { l.tamam = true; l.kacak = s ? s.no : -1 }
      if (s) { s.durum = 'kamyonda'; s.kacinci = this.yuklenen; s.tepki = 'yok'; s.sefer++; s.zarCep = s.zarP; if (s.gorevOldu) this.gorevCebe(s); s.karar = KURAL.karar; s.geriT = s.bot && this.r() < 0.35 ? 3 + this.r() * 4 : -1 }
      if (this.acele?.tur == e.tur.kod) { if (s) s.aceleCep++; else this.yetisen++; this.aceleBitti('oldu', e) } // nakliyeciye gerçek mi kaçak mı olduğu söylenmez
      if (this.yuklenen % 2 == 0) this.civi = Math.min(KURAL.civi, this.civi + 1) // içeriğe bakmaz: kaçak taşıdığını ele vermez
      this.ol({ t: 'yuklendi', e, sira: this.yuklenen }); this.nakBot?.yuklendi()
      this.turBitti(e.tur.kod)
    })
    if (this.liste.every(l => l.tamam)) { yield* n.bekle(0.4); this.bitir('liste') }
  }
  /** Bir türün son yükü gidince o kılıktaki saklananlar açıkta kalır: kendiliğinden dönüşürler. */
  private turBitti(tur: string): void {
    const k = this.kalanTurler()
    if (k.includes(tur) || !k.length) return
    for (const s of this.saklananlar) if (s.durum == 'serbest' && s.esya.tur.kod == tur) this.donustur(s, 'bitti')
  }

  // ---------- saklananlar ----------
  /** Kör zar: listede kalan türlerden rastgele biri; sonuç geri alınmaz. */
  zar(s: Saklanan): void {
    if (s.durum == 'kamyonda') { this.kamyonZar(s); return }
    if (this.evre == 'bitti' || s.durum != 'serbest' || s.zarT > 0 || !s.esya.serbest) return
    const once = s.esya.tur.kod
    if (this.donustur(s, 'zar') && s.esya.tur.kod != once) s.zarP = this.evre == 'tasi' ? Math.min(KURAL.zarTavan, s.zarP + KURAL.zarPuan) : Math.max(KURAL.zarHazirlik, s.zarP)
  }
  /** Müşteri arada listeden bir eşyayı hemen ister: götüren nakliyeci de o kılıktaki saklanan da ek puan alır. */
  private aceleAdim(dt: number): void {
    if (this.k.gorevsiz) return
    const k = this.kalanTurler()
    if (this.acele) { this.acele.t -= dt; if (this.acele.t <= 0 || !k.includes(this.acele.tur)) this.aceleBitti('bitti'); return }
    if ((this.aceleT -= dt) > 0 || this.sure < KURAL.acele + 5) return
    const eldeki = k.filter(t => this.L.some(e => e.serbest && !e.kirik && !e.donuk && e.tur.kod == t))
    if (eldeki.length) this.aceleIste(sec(eldeki, this.r3))
  }
  private aceleIste(tur: string): void { this.acele = { tur, t: KURAL.acele }; this.ol({ t: 'acele', tur, nasil: 'istek' }) }
  /** Nakliyeci beklerken ilk acele yükünü iki adaydan seçer; seçmezse müşteri sonra kendi ister. */
  siparisSec(i: number): void { const t = this.siparisler[i]; if (this.evre == 'saklan' && t) this.siparis = t }
  private aceleBitti(nasil: 'oldu' | 'bitti', e?: Esya): void { const tur = this.acele!.tur; this.acele = null; this.aceleT = KURAL.aceleAra; this.ol({ t: 'acele', tur, nasil, ...(e ? { e } : {}) }) }
  private dalga(dt: number): void {
    const once = this.dalgaT; this.dalgaT -= dt
    if (once > 3 && this.dalgaT <= 3) this.ol({ t: 'dalga', kalan: 3 })
    if (this.dalgaT > 0) return
    this.dalgaT = KURAL.dalga; this.topluDonus()
  }
  /** Zar çıldırdı: salondaki her eşya dönüşür. Biri bile aynı kalsa gerçek olduğu, listedeyken değişse canlı olduğu anlaşılırdı. */
  private topluDonus(): void {
    this.ol({ t: 'dalga', kalan: 0 })
    const k = this.kalanTurler(), tek = k.length == 1 ? k[0]! : null, isler: (() => void)[] = []
    for (const s of this.saklananlar) if (s.durum == 'serbest' && s.esya.serbest) isler.push(() => this.donustur(s, 'dalga'))
    // Gerçekler türlerini aralarında değişir, listede eksik kalan tür tamamlanır. Listede tek tür kaldıysa canlılar ondan çıkamaz; o türün gerçekleri de yerinde kalır.
    const G = karistir(this.gercekler(), this.r), sabit = G.filter(e => e.tur.kod == tek), D = G.filter(e => e.tur.kod != tek), T = D.map(e => e.tur.kod)
    for (const t of this.eksikler(G)) { const j = T.findIndex(q => !k.includes(q)); if (j >= 0) T[j] = t }
    for (let i = 0; i < D.length; i++) if (T[i] == D[i]!.tur.kod) { const j = D.findIndex((e, j) => T[j] != D[i]!.tur.kod && e.tur.kod != T[i]); if (j >= 0) [T[i], T[j]] = [T[j]!, T[i]!] }
    for (const e of sabit) isler.push(() => this.baskalastir(e, e.tur.kod, { dalga: true }))
    D.forEach((e, i) => { const t = T[i]!, y = !k.includes(t) && this.r() < 0.4 ? sec(TURLER.filter(q => q != e.tur.kod), this.r) : t; isler.push(() => this.baskalastir(e, y, { dalga: true })) })
    for (const f of karistir(isler, this.r)) f() // karışık sırayla: önce değişen canlıdır denemesin
  }
  private stok(G: readonly Esya[]): Map<string, number> { const m = new Map<string, number>(); for (const e of G) m.set(e.tur.kod, (m.get(e.tur.kod) ?? 0) + 1); return m }
  /** Listede kalıp da salonda yeterince gerçeği bulunmayan türler; eksik kadar yinelenir. */
  private eksikler(G: readonly Esya[]): string[] {
    const stok = this.stok(G), l: string[] = []
    for (const q of this.liste) if (!q.tamam) { const n = stok.get(q.tur) ?? 0; if (n > 0) stok.set(q.tur, n - 1); else l.push(q.tur) }
    return l
  }
  private gercekler(): Esya[] { return this.L.filter(e => e.serbest && e.kacak < 0 && !e.kirik) }
  /** Dönüşse de liste taşınabilir kalan gerçek eşyalar: listede olmayanlar ve listedekilerin fazlası. */
  private degisebilir(): Esya[] {
    const G = this.gercekler(), fazla = this.stok(G); for (const l of this.liste) if (!l.tamam) fazla.set(l.tur, (fazla.get(l.tur) ?? 0) - 1)
    return G.filter(e => fazla.get(e.tur.kod)! > 0)
  }
  private baskalastir(e: Esya, t: string, ek: { s?: Saklanan; dalga?: true }): void { e.donus(t, sec(TUR[t]!.gor, this.r)); this.ol({ t: 'degisti', e, ...ek }) }
  private tuzakKur(e: Esya, s: Saklanan): void { if (e.kacak < 0 && !e.tuzakBitti) e.tuzak = { no: s.no, t: this.zaman + KURAL.tuzakSure } }
  /** Nakliyeci tuzaktaki eşyayı salladı ya da çiviledi: kandıran puan alır. */
  private tuzakIsle(e: Esya): void {
    const q = e.tuzak, s = q ? this.saklananlar[q.no]! : null; e.tuzak = null
    if (s && q!.t > this.zaman && s.tuzakP < KURAL.tuzakTavan) { s.tuzakP++; e.tuzakBitti = true; this.ol({ t: 'tuzak', s, e }) }
  }
  /** Oyuncu kedilerinin yürüyüşü: yerinden oynattıkları gerçek eşya tuzak olur. */
  private kediAdim(dt: number): void {
    this.itisle(() => this.kediler.forEach((k, i) => { k.adim(dt, this.L, this.nak); if (k.sahip < 0 && !k.uzak && this.r2() < dt / 14) this.miyavla(i) }))
    for (const k of this.kediler) if (k.sahip >= 0) for (const e of k.itilen) this.tuzakKur(e, this.saklananlar[k.sahip]!)
  }
  private kararda(s: Saklanan): boolean { return this.evre == 'tasi' && s.durum == 'kamyonda' && s.karar > 0 && this.sure > KURAL.geriSon && this.kalanTurler().length > 0 }
  geriOlur(s: Saklanan): boolean { return this.kararda(s) && !s.esya.git }
  /** Kamyondan bacaya: yeni bir eşya olarak şöminenin yanına düşer. Yeni sefer daha çok puandır, yakalanan hepsini yakar. */
  geriSiz(s: Saklanan): void {
    if (!this.geriOlur(s)) return
    const e = s.esya, t = sec(this.kalanTurler(), this.r)
    e.kamyonda = false; e.git = null; e.yalpa = null; e.hiz = 0; e.vy = 0; e.donus(t, sec(TUR[t]!.gor, this.r)); e.x = 1.2 + this.r() * 0.3; e.z = -1.95; e.y = 1.2; e.yon = 0; e.kurum = KURAL.kurum
    s.basYer = { x: e.x, z: e.z }; s.durum = 'serbest'; s.tepki = 'yok'; s.erken = 0; s.zarT = 4; s.sesT = KURAL.ses; this.nakBot?.unut(e)
    this.ol({ t: 'geri', s, e })
  }
  /** Tek kişilikte: kapak kapansın, puan cepte. */
  kal(): void { if (this.tekOyuncu >= 0 && this.saklananlar[this.tekOyuncu]!.durum == 'kamyonda') this.bitir('oyuncu') }
  /** Kamyona binen, salondaki gerçek bir eşyayı dönüştürerek kalanlara yardım eder. */
  private kamyonZar(s: Saklanan): void {
    if (this.evre != 'tasi' || s.zarT > 0 || s.no == this.tekOyuncu) return
    const a = this.degisebilir()
    if (!a.length) return
    const e = sec(a, this.r), t = TURLER.filter(t => t != e.tur.kod), liste = this.kalanTurler().filter(t => t != e.tur.kod)
    s.zarT = KURAL.zar; this.tuzakKur(e, s); this.baskalastir(e, sec(liste.length && this.r() < 0.5 ? liste : t, this.r), { s })
  }
  private donustur(s: Saklanan, neden: Neden): boolean {
    const k = this.kalanTurler(), o = k.filter(t => t != s.esya.tur.kod)
    if (!k.length) return false
    s.zarT = KURAL.zar; this.kilik(s, sec(o.length ? o : k, this.r), neden); return true
  }
  kilik(s: Saklanan, tur: string, neden: Neden): void {
    const e = s.esya
    e.donus(tur, sec(TUR[tur]!.gor, this.r))
    this.ol({ t: 'donustu', s, neden }); if (this.evre == 'tasi' && neden != 'dalga') this.nakBot?.pufladi(e)
  }
  zipla(s: Saklanan): void { if (this.evre != 'bitti' && s.durum == 'serbest' && s.esya.zipla()) this.ol({ t: 'zipladi', e: s.esya }) }
  /** Eşya sesi. Nakliyecinin dibinde kendi isteğiyle çıkaran, elde bir kez cesaret puanı alır. */
  sesCikar(s: Saklanan, istemsiz = false): void {
    if (this.evre != 'tasi' || s.durum != 'serbest' || !s.esya.serbest || (!istemsiz && !sesHazir(s))) return
    const e = s.esya, h = e.tur.huner, cesaret = !istemsiz && !s.cesaret && h != 'yanki' && uzaklik(this.nak, e) < KURAL.sesMenzil && this.nak.z < 3.4 // sesini uzağa atan cesur sayılmaz
    if (cesaret) { s.cesaret = true; this.cevapla(e) }
    s.sesT = KURAL.ses
    this.sesVer(this.agiz(e), istemsiz, cesaret, s)
  }
  /** Sesin çıktığı eşya: vantrilok sesini uzaktaki bir gerçeğe atar. Gerçek vantrilok da atar, yoksa kendi ağzıyla konuşanı gerçek bilinirdi. */
  private agiz(e: Esya): Esya { const uzak = e.tur.huner == 'yanki' ? this.gercekler().filter(q => q.tur.huner != 'yanki' && uzaklik(q, e) > 2) : []; return uzak.length ? sec(uzak, this.r) : e }
  /** En yakın iki eşya sesle karşılık verir; canlılar da verir, yoksa karşılık veren elenirdi. */
  private cevapla(e: Esya): void { this.L.filter(q => q !== e && q.serbest && !q.kirik && !q.donuk).sort((a, b) => uzaklik(a, e) - uzaklik(b, e)).slice(0, 2).forEach((q, i) => this.yanit.push({ t: 0.45 + 0.4 * i, e: q })) }
  /** Bir eşya ses verir ve hüneri işler: buhar gizler, ışık bakanın gözünü alır. Gerçek eşyada da aynıdır. */
  private sesVer(e: Esya, istemsiz: boolean, cesaret: boolean, s?: Saklanan): void {
    const n = this.nak, h = e.tur.huner
    if (h == 'buhar') e.kurum = KURAL.buhar
    const kor = h == 'isik' && n.z < 3.4 && uzaklik(n, e) < 4.5 && gorur(n, e, this.L)
    if (kor) { n.kor = KURAL.kor; this.nakBot?.kamasti(e) }
    this.ol({ t: 'ses', e, istemsiz, cesaret, kor, ...(s ? { s } : {}) }); if (n.z < 3.8) this.nakBot?.duydu(e)
  }
  /** Sallanınca ters yöne kaydırma. */
  dengele(s: Saklanan, yon: number): void {
    const y = s.esya.yalpa
    if (s.durum == 'kucakta' && s.tepki == 'yok' && this.nak.geril) { s.erken = yon; return }
    if (!y || s.tepki != 'bekle') return
    s.tepki = 'verdi'
    const sn = tepkiSuresi(s.esya) - 0.02 * this.zor, a = yalpaPayi(s.esya)
    if (yon != -y.yon) { y.ek.push({ t: y.t + 0.02, s: 0.6, A: 0.19 * a, yon: y.yon }); this.ol({ t: 'denge', s, nasil: 'ters' }) }
    else if (y.t <= sn) this.ol({ t: 'denge', s, nasil: 'iyi' })
    else { y.ek.push({ t: Math.max(0.42, y.t), s: 0.55, A: 0.096 * a, yon: y.yon }); this.ol({ t: 'denge', s, nasil: 'gec' }) }
  }

  // ---------- akış ----------
  /** Tren saati: gelişine kalan (eksi) ya da geçişinde ilerleyen (artı) saniye; tren günü değilse null. Kalan süreden okunur, her cihazda aynıdır. */
  get trenSaati(): number | null {
    if (this.k.gun != 'tren' || this.evre != 'tasi') return null
    const g = (this.k.sure ?? KURAL.sure) - this.sure - this.L.filter(e => e.kirik).length * KURAL.kirCeza - KURAL.trenIlk // kırık cezası treni öne çekmez, yoksa düdüksüz gelirdi
    if (g < 0) return g
    const t = g % KURAL.trenAra; return t < KURAL.trenSure ? t : t - KURAL.trenAra
  }
  /** Evin titremesi, 0..1. */
  get titreme(): number { const t = this.trenSaati; return t == null || t < 0 ? 0 : Math.min(1, t * 3, (KURAL.trenSure - t) * 3) }
  adim(dt: number): void {
    this.zaman += dt
    const n = this.nak
    if (this.evre == 'saklan') {
      const o = this.hazirlik; this.hazirlik = Math.max(0, this.hazirlik - dt)
      if (o > 4.5 && this.hazirlik <= 4.5) for (const s of this.saklananlar) s.zarT = 0 // yerini bulana son anda bir kumar daha
      if (this.hazirlik < 5 && Math.ceil(o) != Math.ceil(this.hazirlik)) this.ol({ t: 'tik', kalan: Math.ceil(this.hazirlik) })
      if (this.hazirlik <= 0) { this.evre = 'tasi'; n.yerlestir(KAPI_X, 4.4, Math.PI); for (const s of this.saklananlar) s.basYer = { x: s.esya.x, z: s.esya.z }; this.ol({ t: 'evre', evre: 'tasi' }); if (this.siparis) this.aceleIste(this.siparis) }
    } else if (this.evre == 'tasi') {
      const o = this.sure; this.sure = Math.max(0, this.sure - dt)
      if (this.sure < 10 && Math.ceil(o) != Math.ceil(this.sure)) this.ol({ t: 'tik', kalan: Math.ceil(this.sure) })
      if (this.sure <= 0) this.bitir('sure')
      if (this.tekOyuncu >= 0 && this.saklananlar[this.tekOyuncu]!.durum == 'yakalandi') n.gir.x = n.gir.z = 0 // av bitti: yakaladığı yerde kalır
      else this.nakBot?.adim(dt)
      if (this.k.gun == 'zar') this.dalga(dt)
      this.aceleAdim(dt)
    }
    if (this.evre != 'tasi') { n.gir.x = n.gir.z = 0 }
    for (const s of this.saklananlar) this.saklananAdim(s, dt)
    if (this.evre != 'bitti') { this.nakAdim(dt); this.gercekSesler(dt) } else n.dur(dt)
    for (const e of this.L) {
      e.adim(dt)
      if (e.bekle > 0) e.bekle -= dt
      if (e.kurum > 0) e.kurum -= dt
      if (e.serbest && !(this.sahip(e)?.uzak && this.sahip(e)!.durum == 'serbest')) this.otur(e, dt)
    }
    if (this.evre != 'bitti') this.kediAdim(dt)
    this.bittiMi(dt)
  }
  private r2 = tohumla(5)
  /** Görevlerin kendi rastgeleliği vardır: elin dizilişini ve zarları etkilemez. */
  private r3: Rasgele
  /** Olay bir saklananın görevini tamamladı mı; yalnız eli yürüten cihaz bakar. */
  protected gorevOlay(o: Olay): void {
    if (this.evre != 'tasi' || o.t == 'gorev') return
    for (const s of this.saklananlar) if (s.gorev >= 0 && !s.gorevOldu && GOREVLER[s.gorev]!.olay?.(this, s, o)) this.gorevTamam(s)
  }
  private gorevTamam(s: Saklanan): void { s.gorevOldu = true; if (s.durum == 'kamyonda') this.gorevCebe(s); this.ol({ t: 'gorev', s }) }
  /** Yapılan görev ancak kamyona binince puandır. */
  private gorevCebe(s: Saklanan): void { s.gorevCep++; s.gorev = -1; s.gorevOldu = false }
  private nakAdim(dt: number): void {
    const n = this.nak
    n.guncelle(dt, this.evre == 'tasi')
    if (!n.mesgul || !n.tut) {
      const x0 = n.x, z0 = n.z
      this.siyrilT = Math.max(0, this.siyrilT - dt)
      if (n.z < 3.3 && !this.siyrilT) this.itisle(() => carpis(n, 0.27, 1.5, this.L, dt, n.yuk, true))
      const p = { x: n.x, y: 0, z: n.z }; mobilyadanCik(p, 0.26, false); duvardanCik(p, 0.27, true)
      const u = Math.hypot(p.x - x0, p.z - z0), k = Math.min(1, (CEKILME * dt) / (u || 1)) // yeni bıraktığı eşyadan sıçrayarak değil, yürüyerek çekilir
      n.x = x0 + (p.x - x0) * k; n.z = z0 + (p.z - z0) * k
      // Eşyayla duvar arasında kalıp yürüyemeyen, zorlarsa sıyrılıp geçer.
      if (n.hiz < 0.5 || !n.temas.size || uzaklik(n, this.takilYer) > 0.2) { this.takilT = 0; this.takilYer = { x: n.x, z: n.z } } else this.takilT += dt
      if (this.takilT > SIKISMA) { this.takilT = 0; this.siyrilT = 0.8 }
    }
    this.retT = Math.max(0, this.retT - dt)
    if (n.yuk && n.z > 6.45 && !n.mesgul && this.evre == 'tasi') {
      if (this.kalanTurler().includes(n.yuk.tur.kod)) n.yap(this.yukle(n.yuk))
      else { n.z = 6.45; if (this.retT <= 0) { this.retT = 2.5; this.ol({ t: 'uyari', yazi: `${n.yuk.tur.ad} listede yok` }) } }
    }
    if (!n.yuk && n.z > 6.9 && !n.mesgul) n.z = 6.9
    n.yukuTasi()
    if (n.yuk) { const s = this.sahip(n.yuk); if (s) s.metre += Math.abs(n.hiz) * dt }
  }
  private saklananAdim(s: Saklanan, dt: number): void {
    const e = s.esya
    s.zarT = Math.max(0, s.zarT - dt)
    if (s.durum == 'kamyonda' && this.evre == 'tasi' && !e.git) s.karar = Math.max(0, s.karar - dt)
    if (s.durum == 'kamyonda' && s.bot) { if (s.zarT <= 0 && this.r() < dt / 5) this.kamyonZar(s); if (s.geriT > 0 && (s.geriT -= dt) <= 0) this.geriSiz(s) }
    if (this.evre == 'bitti' || (s.durum != 'serbest' && s.durum != 'kucakta')) return
    if (s.durum == 'serbest' && e.serbest) {
      if (s.uzak) s.uzak(dt)
      else { s.bot?.adim(dt); e.yuru(s.istek.x, s.istek.z, dt); if (e.hiz > 0) this.itisle(() => this.esyayaCarp(e, dt)) }
      if (this.evre == 'tasi') {
        s.sesT -= dt; if (s.sesT <= 0) this.sesCikar(s, true)
        if (gorur(this.nak, e, this.L)) s.bakildi += dt
        const g = GOREVLER[s.gorev]; if (g && !s.gorevOldu) { if (g.an?.(this, s, dt)) this.gorevTamam(s); s.gorevIl = g.ilerle ? Math.min(g.hedef!, Math.floor(g.ilerle(s))) : 0 }
      }
    } else if (s.bot) s.bot.adim(dt)
    // sallanıp karşılık vermeyen fazladan yalpalar
    const y = e.yalpa, sn = tepkiSuresi(e)
    if (s.erken && y && s.tepki == 'bekle') { const yon = s.erken; s.erken = 0; this.dengele(s, yon) }
    if (y && s.tepki == 'bekle' && y.t > Math.min(1, sn + 0.16 + s.tepkiPay)) { s.tepki = 'verdi'; y.ek.push({ t: y.t, s: 0.55, A: 0.122 * yalpaPayi(e), yon: y.yon }); this.ol({ t: 'denge', s, nasil: 'gec' }) }
    if (!y && s.tepki == 'verdi') s.tepki = 'yok'
  }
  /** Yer çekimi ve komşuların içinden sıyrılma: gerçek de canlı da aynı yoldan geçer. */
  otur(e: Esya, dt: number): void {
    if (e.oturma > 0) {
      e.oturma -= dt; this.esyayaCarp(e, dt, false, false); this.dus(e, dt)
      if (e.oturma <= 0) for (const q of this.L) if (q !== e && q.serbest && q.oturma <= 0 && e.oturSay < 6 && Math.abs(q.y - e.y) < 0.1 && uzaklik(q, e) < (q.tur.yar + e.tur.yar) * 0.6) { q.oturma = OTURMA; q.oturSay = e.oturSay + 1 } // duvarla sıkıştıysa komşusu yer açar
    } else this.dus(e, dt)
  }
  private dus(e: Esya, dt: number): void { const v = e.fizik(dt, this.L); if (v > 1.4) this.ol({ t: 'dustu', e, hiz: v }) }
  /** fn sırasında başka cihazda yaşayan bir eşya yerinden oynadıysa itişi o cihaza da bildirir. */
  private itisle(fn: () => void): void {
    const uzaktaki = this.itildi ? this.saklananlar.filter(s => s.uzak && s.durum == 'serbest').map(s => ({ s, x: s.esya.x, z: s.esya.z })) : []
    fn()
    for (const { s, x, z } of uzaktaki) if (s.esya.x != x || s.esya.z != z) this.itildi!(s, s.esya.x - x, s.esya.z - z)
  }
  /** Öteki eşyalara (iter: gerçeği itebilir) ve nakliyeciye (nakli) çarpar. */
  esyayaCarp(e: Esya, dt: number, iter = e.tur.boy != 'kucuk', nakli = true): void {
    const k = kaydirici(e)
    carpis(k, e.tur.yar * 0.9, e.tur.h, this.L, dt, e, iter)
    e.x = k.x; e.z = k.z
    if (!nakli) return
    const n = this.nak, u = uzaklik(e, n), m = 0.25 + e.tur.yar * 0.9
    if (u < m && !n.mesgul && e.y < 1.2) { e.x = n.x + ((e.x - n.x) / (u || 1)) * m; e.z = n.z + ((e.z - n.z) / (u || 1)) * m }
  }
  /** Gerçek eşyalar da arada ses çıkarır: ses tek başına kanıt değildir. */
  private gercekSesler(dt: number): void {
    for (const y of this.yanit) if ((y.t -= dt) <= 0 && y.e.serbest && !y.e.donuk) { const s = this.sahip(y.e); if (s) s.sesT = KURAL.ses; this.sesVer(this.agiz(y.e), true, false, s ?? undefined) }
    this.yanit = this.yanit.filter(y => y.t > 0)
    if (this.evre != 'tasi' || (this.gercekSes -= dt) > 0) return
    this.gercekSes = 7 + this.r() * 8
    const a = this.gercekler()
    if (a.length) { const e = sec(a, this.r); this.sesVer(this.agiz(e), true, false); if (this.r() < 0.35) this.cevapla(e) } // zincir yalnız saklananda olsaydı ilk öten belli olurdu
  }
  private bittiMi(dt: number): void {
    if (this.evre != 'tasi') return
    const acik = this.saklananlar.some(s => s.durum == 'serbest' || s.durum == 'kucakta'), o = this.tekOyuncu >= 0 ? this.saklananlar[this.tekOyuncu]! : null
    const kararli = o ? this.kararda(o) : this.saklananlar.some(s => s.kim && !s.bot && this.kararda(s)) // geri sızabilecek oyuncu beklenir
    if (!kararli && (o ? o.durum == 'yakalandi' || o.durum == 'kamyonda' : !acik)) this.sonT += dt; else this.sonT = 0
    if (this.sonT > (o?.durum != 'kamyonda' ? 1.6 : o.karar > 0 ? 2.6 : 0.3)) this.bitir(o ? 'oyuncu' : 'bosaldi')
  }
  /** Oyuncuların olduğu elde arkadaşını yakalamak bot yakalamaktan çok değerlidir; yoksa iki kişilik maçı bot avlayan kazanırdı. */
  yakalamaPuani(s: Saklanan): number { return this.saklananlar.some(q => q.kim) ? (s.kim ? KURAL.yakalaOyuncu : KURAL.yakalaBot) : KURAL.yakala }
  /** Liste tamam ve içinde hiç kaçak taşınmadı. */
  get temizListe(): boolean { return this.liste.every(l => l.tamam && l.kacak < 0) }
  bitir(neden: Sonuc['neden']): void {
    if (this.evre == 'bitti') return
    this.evre = 'bitti'
    for (const s of this.saklananlar) if (s.durum == 'serbest' || s.durum == 'kucakta') s.durum = 'evde'
    const say = (d: Durum) => this.saklananlar.filter(s => s.durum == d).length, gercek = this.liste.filter(l => l.tamam && l.kacak < 0).length
    const yakalanan = say('yakalandi'), kacak = say('kamyonda')
    this.sonuc = { neden, gercek, kacak, yakalanan, kirilan: this.kirilan, acele: this.yetisen, puanNak: Math.max(0, gercek + this.yetisen * KURAL.acelePuan + this.saklananlar.reduce((a, s) => a + (s.durum == 'yakalandi' ? this.yakalamaPuani(s) : 0), 0) - this.kirilan + (this.temizListe ? 3 : 0)), puan: this.saklananlar.map(s => puanla(s).reduce((a, q) => a + q.p, 0)) }
    this.ol({ t: 'evre', evre: 'bitti' }); this.ol({ t: 'son', sonuc: this.sonuc })
  }
}
/** Nakliyecinin çarptığı şeyden en çok uzaklaşma hızı (m/sn); yürüme hızından büyük olmalı ki içine giremesin. */
const CEKILME = 3.4
/** Bu kadar (sn) yürüyüp ilerleyemeyen nakliyeci sıkışmıştır. */
const SIKISMA = 1.6
const TEMAS = new WeakMap<Esya, Map<number, number>>()
function kaydirici(e: Esya) {
  let t = TEMAS.get(e)
  if (!t) TEMAS.set(e, (t = new Map()))
  return { x: e.x, y: e.y, z: e.z, hiz: e.hiz, temas: t }
}
export { kis }

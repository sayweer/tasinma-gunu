// Akış: açılış (botların oynadığı el) -> rol -> el -> kapanış -> sonuç. Çekirdeği görünüme, sese ve ekrana bağlar.
import * as T from 'three'
import { renderSVG } from 'uqr'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { $, afis, ayar, civiler, dokunmatik, etkin, goster, hafta, halka, hunerRozet, kediYaz, hunerYaz, ikon, ipucu, istek, liste, sureYaz, tusBirak, uzerine, yaz, yaziSil, dersGeriAl, yaziAdim } from './arayuz.ts'
import { BotNakliyeci, BotSaklanan, HUYLAR } from './cekirdek/botlar.ts'
import { El, GUNLER, KURAL, puanla, sesHazir, type GunHali, type Kurulum, type Olay, type Saklanan, type Sonuc } from './cekirdek/el.ts'
import type { Esya } from './cekirdek/esya.ts'
import { gorur } from './cekirdek/gorus.ts'
import { HUNER, TUR, TURLER } from './cekirdek/katalog.ts'
import { GOREVLER } from './cekirdek/gorevler.ts'
import { KAPI_X, SABITLER, yukseklik } from './cekirdek/oda.ts'
import { aci, sonum, yum } from './cekirdek/sayi.ts'
import { EsyaGorunum, sarsinti } from './gorunum/esya-gorunum.ts'
import { Efekt } from './gorunum/efekt.ts'
import { KediGorunum } from './gorunum/kedi-gorunum.ts'
import { NakliyeciGorunum } from './gorunum/nakliyeci-gorunum.ts'
import { AY, G, K, P, R, S, Y, adam, bekleyen, disi, duvarOn, esya as kalip, gl, kal, karart, kor, kur, pr0, yan, yelek, zaman } from './gorunum/dunya.js'
import { Bag, Hakem, KIM, UzakEl, kodUret, type Mesaj } from './ag.ts'
import { Kamera, type SabitGorunum } from './kamera.ts'
import { oku, yazD } from './depo.ts'
import { fotoVer, polaroid } from './foto.ts'
import { gunlukEl, gunlukIsle, tarih, tarihYaz } from './gunluk.ts'
import { GUN_SAYISI, acikGun, gunBitti, gunu, haftaNo, zorluk, type Gun } from './hafta.ts'
import { albumeYaz, kayit, sakla } from './kayit.ts'
import { ayakkabiDagit, CIFTLER } from './cekirdek/ayakkabi.ts'
import { ayakkabi } from './gorunum/ayakkabi-gorunum.ts'
import { tamEkran } from './uyanik.ts'
import { HAVALAR, havaAdim, havaKur, saatHavasi, vagonGolgesi, type Hava } from './gorunum/hava.ts'
import { Lamba } from './gorunum/lamba.ts'
import { Solan, solanHazirla } from './gorunum/solan.ts'
import { gece } from './gorunum/malzeme.js'
import { sozSec } from './sozler.ts'
import { dinle, muzik, ses, sesDegis, titret, yagmurSesi, acik as sesAcik } from './ses.ts'

type Rol = 'nak' | 'sak' | 'izle'
type Mod = 'acilis' | 'el' | 'kapanis' | 'sonuc'
const BOT_AD = ['Fıstık', 'Tombik', 'Zıpır', 'Cingöz', 'Minnoş', 'Pofuduk', 'Bızdık', 'Lokum', 'Çıtır', 'Boncuk', 'Paytak', 'Kıtır', 'Pıtırcık', 'Bıdık', 'Maviş', 'Tarçın', 'Karamel', 'Zeytin', 'Kestane', 'Çakıl', 'Limon', 'Fırfır', 'Ponçik', 'Tıngır', 'Gofret', 'Yumak', 'Badem', 'Cıvıl']
const V = (x = 0, y = 0, z = 0): T.Vector3 => new T.Vector3(x, y, z)
const kalipler = kalip as Record<string, T.Group>

let mod: Mod = 'acilis', rol: Rol = 'sak', el: El | null = null, ben: Saklanan | null = null, dt = 0.016, sonT = 0, sonSonuc: Sonuc | null = null
let nakG: NakliyeciGorunum, ef: Efekt, lamba: Lamba, dersT = 0, sesYonT = 0, sesYonK = { x: 0, z: 0 }, hizlan = 0
let kediNo = -1
const kediG: KediGorunum[] = [], KEDI_RENK = [null, '#9aa6b6', '#3a3431', '#fbe3c0', '#7d4b34'] // tekir, duman, kömür, krem, çikolata
const sabitG: SabitGorunum[] = []
const kam = new Kamera(), gorunum = new Map<Esya, EsyaGorunum>(), bakilan = V()
/** Bu elde gösterilen dersler: her ders iki ayrı elde birer kez çıkar. */
const buEl = new Set<string>()
const ders = (ad: string, metin: string, sn: number): boolean => { if (buEl.has(ad) || (kayit.ders[ad] ?? 0) >= 2) return false; buEl.add(ad); kayit.ders[ad] = (kayit.ders[ad] ?? 0) + 1; sakla(); ipucu(metin, sn, 1, ad); return true }
dersGeriAl(ad => { buEl.delete(ad); kayit.ders[ad] = Math.max(0, (kayit.ders[ad] ?? 0) - 1); sakla() })
/** Tek kişilikte ilk sallanmalar ağır çekimde: oku görüp kaydırmayı öğrenmeye vakit kalsın. */
let agir = 0
/** İlk elde yalnız yürümek, zıplamak ve durmak vardır; zar ve hüner sonraki elde açılır. */
const ilkEl = (): boolean => !bag && kayit.el <= 1
const benMi = (e: Esya): boolean => ben != null && ben.esya === e

// ---------- el kurma ----------
const okSozu = (): string => (dokunmatik ? 'Ok çıkınca o yöne KAYDIR!' : 'Ok çıkınca o yöne bas! (A / D)')
function temizle(): void { agir = 0; if (nakG) nakG.solan.solma = 1; bekle = []; kediNo = -1; for (const k of kediG) k.sil(); kediG.length = 0; for (const g of gorunum.values()) g.sil(); gorunum.clear(); ef.temizle(); yaziSil(); tusBirak(); $('#ok').dataset.yon = '' }
/** Haftanın oynanan günü ve açılışta seçili olanın sırası; nakliyecilikte ve çok oyunculuda gün yoktur. */
let buGun: Gun | null = null, secGun = 0, basHafta = 0
/** Oynanan günün eli (20261226 gibi); 0: haftanın bir günü. */
let gunluk = 0
/** Günün saati: açılışta oyuncunun kendi saati, haftada günün havası, ötekilerde elin tohumundan; yani herkeste aynı. */
function havaSec(k: Kurulum): Hava {
  const p = P.get('hava') as Hava | null
  if (p && HAVALAR.includes(p)) return p
  if (k.gun == 'gece') return 'ogle'
  if (buGun) return buGun.hava
  if (!k.nakAd) return saatHavasi()
  return k.gorevsiz && kayit.el < 2 ? 'ogle' : (['ogle', 'ogle', 'sabah', 'batim', 'batim', 'yagmur'] as const)[k.tohum % 6]!
}
function elKur(k: Kurulum, huy: number): void {
  temizle(); sonSonuc = null; kapanisTemizle(); karart(k.gun == 'gece'); const hava = havaSec(k); havaKur(hava); yagmurSesi(hava == 'yagmur')
  bugun = HUYLAR[huy]!; const kilik = k.nakKim ? HUYLAR[k.tohum % HUYLAR.length]! : bugun // insan nakliyeci de her elde başka görünür
  yelek.value.set(kilik.renk); nakG.tak(kilik.aksesuar)
  const uzakta = bag != null && k.nakKim != null && k.nakKim != KIM
  hakem = null
  el = uzakta ? new UzakEl(k, dinleyici, bag!) : new El(k, o => { hakem?.olay(o); dinleyici(o) })
  if (!uzakta) {
    const usta = !bag && k.nakKim ? Math.min(0.9, 0.35 + 0.1 * kayit.nakUsta) : 0.55
    if (!k.nakKim) new BotNakliyeci(el, HUYLAR[huy]!)
    for (const s of el.saklananlar) if (!s.kim) new BotSaklanan(el, s, usta)
    if (bag && mod != 'acilis') hakem = new Hakem(el, bag)
  }
  for (const e of el.L) gorunum.set(e, new EsyaGorunum(e))
  const cift = ayakkabiDagit(k.saklananlar.map(s => s.cift ?? null), k.tohum); el.saklananlar.forEach((s, i) => { gorunum.get(s.esya)!.cift = cift[i]! })
  nakG.bagla(el.nak); nakG.gorunur = true
  nakG.adimda = a => { ses.adim(a, mod == 'acilis' ? null : el!.nak); if (mod == 'acilis') return }
}
/** Oyun zamanına bağlı gecikmeli iş; el değişince silinir. */
let bekle: { t: number; f: () => void }[] = []
const sonra = (sn: number, f: () => void): void => { bekle.push({ t: sn, f }) }
/** Adresten istenen hâl (sınama için). */
function halIste(): GunHali | undefined { const g = P.get('gun') as GunHali | null; return g && g in GUNLER ? g : undefined }
/** Nakliyecilikte ve çok oyunculuda: ilk üç el sade; sonra yaklaşık iki elden biri günün hâliyle gelir, aynısı üst üste gelmez. */
let sonGun: GunHali | undefined
function gunSec(el: number): GunHali | undefined {
  const istenen = halIste()
  if (istenen) return istenen
  if (el <= 3 || Math.random() > 0.55) { sonGun = undefined; return undefined }
  const l = (Object.keys(GUNLER) as GunHali[]).filter(g => g != sonGun); sonGun = l[Math.floor(Math.random() * l.length)]; return sonGun
}
const tohum = (): number => Math.floor(Math.random() * 2 ** 31)
const botAdlari = (n: number): string[] => [...BOT_AD].sort(() => Math.random() - 0.5).slice(0, n)

/** Kaçışı albüme işler; ilk kez kaçtığı eşya ve açılan ayakkabı için sonuç yazısı döner. */
function kacisYaz(kod: string, ad: string): string {
  if (!albumeYaz(kod, 'kac')) return ''
  const n = kacti(), i = CIFTLER.findIndex(c => c.esik == n)
  if (i < 0) return ` Albüme yeni eşya: ${ad}!`
  if (!kayit.ciftSecti) { kayit.cift = i; sakla() }
  return ` Yeni ayakkabı kazandın: ${CIFTLER[i]!.ad}!`
}
/** Kaç ayrı eşya olarak kaçtı. */
function kacti(): number { return TURLER.filter(t => kayit.album[t]?.kac).length }
/** Açılış sahnesi. koru: arkadaki gösteri yenilenirken oyuncunun seçtiği gün değişmez. */
function acilis(koru = false): void {
  mod = 'acilis'; ben = null; buGun = null; gunluk = 0; if (!koru) secGun = acikGun(kayit)
  document.body.dataset.mod = mod
  elKur({ nakAd: '', nakKim: null, saklananlar: botAdlari(4).map(ad => ({ ad, kim: null })), tohum: tohum(), hazirlik: 0.1, sure: 600 }, gunu(kayit, secGun).huy)
  for (const s of el!.saklananlar) s.zarT = 0
  kam.gec('acilis', true); goster('hud', false); goster('sonuc', false); goster('album', false); goster('acilis', true)
  const n = kacti(); yaz('albumB', `Albüm ${n}/${TURLER.length}`); goster('gunlukB', kayit.el > 0); const bugunku = kayit.gunluk.gun == tarih(); yaz('gunlukB', bugunku ? `Günün eli: ${kayit.gunluk.puan}` : 'Günün eli'); $('#gunlukB').classList.toggle('yeni', !bugunku)
  haftaCiz()
  muzik(0.5)
}
/** Açılıştaki hafta şeridi. İlk elden önce gizlidir: yeni gelen yalnız oyunun adını ve ne yaptığını görür. */
function haftaCiz(): void {
  goster('hafta', kayit.el > 0)
  if (!kayit.el) return
  const g = gunu(kayit, secGun), acik = acikGun(kayit), no = haftaNo(kayit)
  yaz('altY', `${no ? `${no + 1}. hafta, ` : ''}${g.ad}: ${HUYLAR[g.huy]!.ad}${g.hal ? `. ${GUNLER[g.hal].ad}!` : ''}`)
  hafta(Array.from({ length: GUN_SAYISI }, (_, i) => ({ ...gunu(kayit, i), yildiz: kayit.yildiz[i] ?? 0, kilit: i > acik, sec: i == secGun })))
}
function basla(r: Rol, t = 0): void {
  const g = t ? gunlukEl(t) : null; gunluk = t
  mod = 'el'; kayit.el++; sakla(); buGun = g ?? (r == 'sak' ? gunu(kayit, secGun) : null); basHafta = haftaNo(kayit)
  const huy = buGun?.huy ?? 0, zor = buGun && !g ? zorluk(kayit, secGun) : 0, ad = botAdlari(3)
  elKur({ nakAd: r == 'nak' ? 'Sen' : HUYLAR[huy]!.ad, nakKim: r == 'nak' ? 'ben' : null, saklananlar: ad.map((a, i) => (r == 'sak' && i == 0 ? { ad: 'Sen', kim: 'ben', cift: kayit.cift } : { ad: a, kim: null })), tohum: g?.tohum ?? tohum(), zor, gorevsiz: !g && kayit.el < 3, hazirlik: r == 'nak' ? 6 : KURAL.hazirlik, gun: g ? g.hal : buGun ? halIste() ?? buGun.hal : gunSec(kayit.el) }, huy)
  sahneAc(r, r == 'sak' ? el!.saklananlar[0]! : null)
  if (ben) el!.tekOyuncu = 0
}
/** Elin ekranını role göre açar: tek kişilik ve çok oyunculu aynı yoldan geçer. */
function sahneAc(r: Rol, b: Saklanan | null): void {
  rol = r; ben = b; mod = 'el'; ayar.denge = false; document.body.dataset.mod = r; goster('lobi', false); goster('kopuk', false)
  goster('acilis', false); goster('sonuc', false); goster('hud', true); goster('nakTus', r == 'nak'); goster('sakTus', r == 'sak'); goster('karar', false); goster('gorev', false); goster('huner', false); goster('nisan', false); for (const q of ['#nakYon', '#sesYon']) $(q).classList.remove('gor'); goster('civiler', r != 'sak'); buEl.clear(); goster('goz', r == 'sak'); goster('degis', true)
  civiCiz(); dersT = 0; siparisCiz()
  if (ben) { kam.yaw = kam.acikYon(ben.esya, el!, ben.esya.yon + Math.PI); kam.gec('sak', true); gorunum.get(ben.esya)!.donusGoster(1.25, true); albumeYaz(ben.esya.tur.kod, 'gor'); sonra(1.25, () => { if (ben) { ef.konfeti(ben.esya.x, ben.esya.y + ben.esya.tur.h * 0.6, ben.esya.z, 26); afis(ben.esya.tur.ad + ' oldun!', kayit.el > 3 ? HUNER[ben.esya.tur.huner].soz : 'Görünür yerde dur, seni taşısın!', 2.6); ses.oturdu() } }); gunAfis(3.9); if (!bag) sonra(el!.k.gun || kayit.el < 3 ? 7.4 : 4, () => afis(bugun.ad, bugun.ipucu, 2.6)) }
  else { kam.yaw = Math.PI; kam.gec('hazirlik', true); nakG.poz = 'bekle'; if (r == 'nak') afis('Nakliyeci sensin', 'Listedekileri kamyona taşı. İçlerinden bazıları canlı.', 3.2); else afis('İzliyorsun', 'Sonraki elde sen de varsın.', 2.4); gunAfis(r == 'nak' ? 3.4 : 2.6) }
}
function gunAfis(sn: number): void {
  const g = el!.k.gun, ad = g == 'istila' ? `${el!.saklananlar[0]!.esya.tur.ad} istilası` : g && GUNLER[g].ad
  if (g) sonra(sn, () => { if (mod == 'el') { afis(ad + '!', GUNLER[g].soz, 2.8); ses.gun(g) } }) }

// ---------- çok oyunculu: odayı kuran maçı yürütür, nakliyeci sırayla değişir ----------
let bag: Bag | null = null, hakem: Hakem | null = null, macNo = 0, yapan: string[] = [], puan: Record<string, number> = {}, koptuT = 0, kopuk = false, sonKur: Kurulum | null = null
const adim_ = (): string => { let a = oku('tg:ad') ?? ''; if (!a) { a = botAdlari(1)[0]!; yazD('tg:ad', a) } return a }
function lobi(kod?: string): void {
  bagKapat(); const k = kod ?? kodUret(); yaz('lobiKod', k); ($('#lobiAd') as HTMLInputElement).value = adim_()
  const u = new URL(location.href); u.search = '?oda=' + k; u.hash = ''
  const link = (): void => { yaz('lobiLink', u.href.replace(/^https?:\/\//, '')); $('#lobiLink').dataset.u = u.href; $('#lobiQr').innerHTML = renderSVG(u.href, { ecc: 'M', border: 2, whiteColor: '#fffaf0', blackColor: '#2a1a10' }) }
  link(); if (/^(localhost|127\.)/.test(location.hostname)) fetch('/adres').then(r => r.json()).then((a: string[]) => { if (a[0]) { u.hostname = a[0]; link() } }).catch(() => {})
  yaz('lobiY', 'Bağlanıyor…'); goster('acilis', false); goster('sonuc', false); goster('lobi', true); lobiCiz()
  bag = new Bag(k, adim_(), kayit.cift, bagMesaj)
}
function lobiCiz(): void {
  const L = bag?.kisiler ?? [], b = L.filter(k => k.bagli).length, kur = !!bag?.kurucu
  $('#lobiKisi').replaceChildren(...L.map(k => { const s = document.createElement('span'), im = document.createElement('img'); im.src = ikon(`ayak-${Math.min(k.cift, CIFTLER.length - 1)}`); im.alt = ''; s.append(im, k.ad); s.className = (k.kim == KIM ? 'ben' : '') + (k.bagli ? '' : ' bos'); return s }))
  goster('lobiBasla', kur); etkin('lobiBasla', b > 1)
  if (L.length) yaz('lobiY', b < 2 ? 'Arkadaşların linki açsın. Aynı Wi-Fi’da olun.' : kur ? `${b} kişi hazır. Boş yerleri botlar doldurur.` : 'Kurucunun başlatması bekleniyor…')
}
/** Bu odada oynanan el; özel günler ilk ikisinden sonra başlar. */
let odaEl = 0
function bagKapat(): void { odaEl = 0; bag?.kapat(); bag = null; hakem = null; sonKur = null; koptuT = 0; kopuk = false; goster('kopuk', false); goster('lobi', false) }
function macBasla(): void { if (!bag?.kurucu) return; if (bag.kisiler.filter(k => k.bagli).length < 2) return; macNo = tohum(); yapan = []; puan = {}; elKurAg() }
/** Maçta herkes bir kez nakliyeci olur. Bitiş, yeni gelen kadroya girmeden belli olur. */
const macBitti = (): boolean => !bag || bag.kisiler.filter(k => k.bagli && puan[k.kim] != null).every(k => yapan.includes(k.kim))
function sonrakiEl(): void { if (!bag?.kurucu) return; if (macBitti()) macBasla(); else elKurAg() }
function elKurAg(): void {
  const bagli = bag!.kisiler.filter(k => k.bagli), nak = bagli.find(k => !yapan.includes(k.kim))
  if (bagli.length < 2 || !nak) { yaz('sonY', 'Arkadaşların ayrıldı.'); return }
  for (const k of bagli) puan[k.kim] ??= 0
  yapan = [...yapan, nak.kim]
  const diger = bagli.filter(s => s !== nak), bot = botAdlari(Math.max(0, 3 - diger.length))
  const kur: Kurulum = { nakAd: nak.ad, nakKim: nak.kim, saklananlar: [...diger.map(d => ({ ad: d.ad, kim: d.kim as string | null, cift: d.cift })), ...bot.map(ad => ({ ad, kim: null }))], tohum: tohum(), liste: diger.length > 3 ? 10 : 8, gun: gunSec(++odaEl) }
  const m: Mesaj = { t: 'el', kur, yapan, puan, mac: macNo }
  bag!.yolla(m); agEl(m)
}
function agEl(m: Extract<Mesaj, { t: 'el' }>): void {
  if (sonKur?.tohum == m.kur.tohum) return
  sonKur = m.kur; yapan = [...m.yapan]; macNo = m.mac; puan = { ...m.puan }; mod = 'el'
  elKur(m.kur, 0); const b = el!.saklananlar.find(s => s.kim == KIM) ?? null
  if (b || m.kur.nakKim == KIM) { kayit.el++; sakla() } // dersler ve açılış, arkadaşlarla oynanan elleri de sayar
  sahneAc(m.kur.nakKim == KIM ? 'nak' : b ? 'sak' : 'izle', b)
}
function bagMesaj(m: Parameters<ConstructorParameters<typeof Bag>[3]>[0]): void {
  if (m.t == 'baska') { bagKapat(); acilis(); yaz('altY', 'Bu oyun başka bir sekmede açıldı.'); return }
  if (m.t == 'dolu') { yaz('lobiY', 'Bu oda dolu (en çok 6 kişi).'); return }
  if (m.t == 'koptu') { if (mod == 'el') { if (el instanceof UzakEl) el.esitle = true; bekletKopan('Bağlantın koptu, yeniden deneniyor…') } else yaz('lobiY', 'Bağlanamadı, yeniden deniyor…'); return }
  if (m.t == 'kisiler') {
    lobiCiz(); if (!sonKur) return
    const n = sonKur.nakKim, nk = m.L.find(k => k.kim == n)
    if (hakem) { if (el!.evre != 'bitti') bag!.yolla({ t: 'el', kur: sonKur, yapan, puan, mac: macNo }); hakem.kisiler() }
    if (mod == 'el' && !hakem) { if (nk?.bagli) { koptuT = 0; kopuk = false; goster('kopuk', false) } else if (nk) bekletKopan(`${nk.ad} bekleniyor…`); else { lobiyeDon('Nakliyeci ayrıldı.'); return } } else if (kopuk && m.L.some(k => k.kim == KIM && k.bagli)) { koptuT = 0; kopuk = false; goster('kopuk', false) }
    if (mod == 'sonuc') sonucDugme()
    return
  }
  const d = m.m
  if (d.t == 'el') { agEl(d); return }
  if (d.t == 'yeni') { if (mod == 'el' && !hakem && m.k == sonKur?.nakKim) lobiyeDon('Nakliyecinin sayfası yenilendi. Yeniden başlatabilirsiniz.'); return }
  if (hakem) hakem.al(m.k, d); else if (el instanceof UzakEl && m.k == sonKur?.nakKim) el.al(d); else if (el instanceof UzakEl && d.t == 'h') el.al(d)
}
function bekletKopan(y: string): void { if (!kopuk) { kopuk = true; koptuT = 28 } yaz('kopukY', y); goster('kopuk', true) }
function lobiyeDon(y: string): void { const b = bag; bag = null; acilis(); bag = b; sonKur = null; hakem = null; goster('acilis', false); goster('kopuk', false); koptuT = 0; kopuk = false; goster('lobi', true); lobiCiz(); yaz('lobiY', y) }

// ---------- olaylar ----------
/** Bütün salon birden dönüşürken eşya başına toz: 30 eşya parçacık havuzuna sığmalı. */
const DALGA_TOZ = 8
function dinleyici(o: Olay): void {
  if (!el) return
  const demo = mod == 'acilis', n = el.nak
  switch (o.t) {
    case 'kalkiyor': if (!demo) ses.kaldir(n); break
    case 'kalkti':
      if (demo) break
      if (benMi(o.e)) { yaziSil(); titret([30, 40, 30]); ipucu(okSozu(), 3, 2) } else if (rol == 'nak') { titret(18); if (!el.kalanTurler().includes(o.e.tur.kod)) { ses.ret(); ipucu(`${o.e.tur.ad} listede yok, geri bırak`, 2.4, 2) } else ders('salla', dokunmatik ? 'Sağda hızla kaydır: SALLA' : 'Q ya da E ile SALLA', 3.5) }
      break
    case 'indi': if (!demo) ses.indir(n); ef.toz(o.e, o.e.tur.yar, 8); if (benMi(o.e)) $('#ok').dataset.yon = ''; break
    case 'niyet': if (benMi(o.e)) $('#ok').dataset.yon = String(o.yon); break
    case 'salla': if (!demo) { ses.salla(n); if (o.e.gevsek) sonra(0.5, () => { if (n.yuk === o.e) ses.yalpa(n) }) } // gevşek gerçek de tıkırdar: tıkırtı tek başına kanıt değildir
       if (benMi(o.e)) { titret([14, 30, 14]); $('#ok').dataset.yon = String(o.yon); if (!bag && (kayit.ders.denge ?? 0) < 2) { agir = 3; kayit.ders.denge = (kayit.ders.denge ?? 0) + 1; ipucu(okSozu(), 2.4, 2) } } else if (rol == 'nak') ders('yalpa', 'Her eşya biraz sallanır. FAZLADAN yalpalayan şüphelidir, bir daha salla!', 3.6); break
    case 'denge':
      if (!demo && o.nasil != 'iyi' && !o.s.esya.gevsek) ses.yalpa(n) // gevşek olan zaten bir kez tıkırdadı
      if (o.s === ben) { agir = 0; $('#ok').dataset.yon = ''; ipucu(o.nasil == 'iyi' ? 'Dengeni korudun!' : o.nasil == 'gec' ? 'Geç kaldın, yalpaladın' : 'Ters yöne kaydın!', 1.3, 2); titret(o.nasil == 'iyi' ? 10 : 60) }
      break
    case 'civi': {
      if (!demo) { ses.civi(n); kam.sars = 0.5; titret(40) }
      nakG.tepme = 1; ef.atis(n, o.e); civiCiz(o.kalan)
      const g = gorunum.get(o.e)!; g.civili = true; ef.civi(g.kok, Math.min(o.e.tur.h * 0.62, 1), o.e.tur.derin * 0.42); g.esnet(-7)
      if (o.isabet) { g.saskin = 1; if (benMi(o.e)) { afis('Yakalandın!', '', 1.8); goster('sakTus', false); $('#kenar').classList.remove('g'); } ef.konfeti(o.e.x, o.e.y + 0.7, o.e.z, 30); if (!demo) ses.yakala(); if (!demo && el.nakBot) konus('yakaladi', o.e); if (rol == 'nak' && !demo) afis(`Yakaladın! +${el.yakalamaPuani(el.sahip(o.e)!)}`, `${el.sahip(o.e)!.ad} bir ${kucult(o.e.tur.ad)} olmuştu.`, 1.6); else if (!demo && !benMi(o.e)) ipucu(`${el.sahip(o.e)!.ad} yakalandı`, 1.8) } else { if (!demo) ses.kir(o.e); ef.kirik(o.e); if (!demo && el.nakBot) konus('kirdi', o.e); if (rol == 'nak' && !demo) ipucu(`Gerçek ${kucult(o.e.tur.ad)} çıktı! −1 puan, −${KURAL.kirCeza} saniye`, 2.4) }
      break
    }
    case 'yuklendi':
      ef.toz(o.e, o.e.tur.yar, 8); if (demo) break
      ses.teslim(); civiCiz()
      if (benMi(o.e)) {
        afis('Kamyondasın!', `${topla(ben!)} puanın var.${bag ? (el.sure > KURAL.geriSon ? ' Zar at ya da geri sız!' : ' Zar at, salonu karıştır!') : ''}`, 2.4); ses.cesaret()
        if (bag) sonra(2.6, () => { if (mod == 'el' && ben?.durum == 'kamyonda') { kam.yaw = n.yon; kam.gec('izle') } })
      }
      break
    case 'donustu': {
      const g = gorunum.get(o.s.esya)!
      ef.puf(o.s.esya, o.neden == 'dalga' ? DALGA_TOZ : 30); if (!demo && o.neden != 'dalga') ses.puf(o.s.esya)
      g.donusGoster(o.s === ben ? 0.75 : 0.5, o.s === ben); if (o.s === ben) kam.odakla()
      if (o.s === ben) { const e = o.s.esya; albumeYaz(e.tur.kod, 'gor'); titret([20, 30, 40]); const kazanc = o.neden != 'zar' ? 0 : el.evre == 'saklan' ? KURAL.zarHazirlik - Math.min(KURAL.zarHazirlik, o.s.zarP) : Math.min(KURAL.zarPuan, KURAL.zarTavan - o.s.zarP), on = o.neden == 'bitti' ? 'Eski eşyanın sonuncusu gitti. ' : kazanc ? `Kaçarsan +${kazanc}. ` : ''; sonra(0.75, () => { if (mod == 'el') { afis(`${e.tur.ad} oldun!`, el!.acele?.tur == e.tur.kod ? `Müşteri SENİ istiyor! Şimdi taşınırsan +${KURAL.acelePuan}` : on + HUNER[e.tur.huner].soz, 1.9); ses.oturdu(); ef.puf(e, 18); ef.konfeti(e.x, e.y + e.tur.h * 0.6, e.z, 26); kam.sars = Math.max(kam.sars, 0.5) } }) }
      break
    }
    case 'ses': {
      ef.sesHalka(o.e, o.cesaret && (o.s ? o.s === ben : false)); // sarı halkayı yalnız sahibi görür: rengi kaçağı ele verirdi
       gorunum.get(o.e)?.esnet(2.2); if (o.e.tur.huner == 'buhar') ef.buhar(o.e); else if (o.e.tur.huner == 'isik') ef.isik(o.e)
      if (demo) break
      const benim = o.s ? o.s === ben : benMi(o.e)
      ses.esya(o.e.tur.ses, benMi(o.e) ? null : o.e, 1); if (o.e.tur.huner == 'buhar') ses.buhar(o.e); if (o.kor) ses.isik(o.e)
      if (rol == 'nak') { sesYonT = 1.4; sesYonK = { x: o.e.x, z: o.e.z }; ders('ses', 'Eşyalar arada ses çıkarır. Saklananlar da kendini tutamaz!', 3.6) }
      if (benim) {
        titret(30)
        if (o.cesaret) { afis('+1', o.kor ? 'Gözünün içine çaktın!' : 'Dibinde ses çıkardın!', 1.3); ses.cesaret() } else if (o.istemsiz) ipucu('Kendini tutamadın!', 1.4, 1)
        else if (o.kor) ipucu('Gözü kamaştı, kıpırda!', 1.3, 2); else if (o.e === ben!.esya && o.e.tur.huner == 'buhar') ipucu('Buhar seni gizliyor, kıpırda!', 1.6, 2); else if (o.e !== ben!.esya) ipucu(`Sesini attın: ${o.e.tur.ad}`, 1.6, 1)
      }
      break
    }
    case 'dustu': if (!demo) ses.dustu(o.e, o.hiz); if (o.hiz > 2.4) ef.toz(o.e, o.e.tur.yar * 0.8, 5); break
    case 'zipladi': if (!demo) ses.zipla(benMi(o.e) ? null : o.e); break
    case 'uyari': if (!demo && rol == 'nak') { ses.ret(); ipucu(o.yazi, 1.6, 2) } break
    case 'unlem': ef.unlem(o.im, n); nakG.sup = o.im == '!' ? 1.8 : 1.1; if (!demo && o.im == '!' && rol != 'nak') ses.fark(); break
    case 'degisti':
      ef.puf(o.e, o.dalga ? DALGA_TOZ : 30); if (!demo && !o.dalga) ses.puf(o.e); gorunum.get(o.e)!.donusGoster(0.5)
      if (o.s && !demo && rol != 'nak') ipucu(o.s === ben ? `Kamyondan zar attın: ${o.e.tur.ad}!` : `${o.s.ad} kamyondan zar attı`, 1.6) // nakliyeciye söylenmez: neyin değiştiğini kendi fark etmeli
      break
    case 'dalga': if (!demo) { if (o.kalan) { ipucu('Zar geliyor: 3 saniye!', 2, 2); ses.tik() } else { kam.sars = 0.5; ses.puf(null); if (el.k.gun != 'zar') afis('Salon karıştı!', 'İlk yanlış çivi herkesi dönüştürdü.', 1.8) } } break
    case 'geri': {
      ef.is(o.e); if (!demo) ses.baca(o.e); const g = gorunum.get(o.e)!; g.donusGoster(o.s === ben ? 0.75 : 0.5)
      if (o.s === ben) { bekle = []; albumeYaz(o.e.tur.kod, 'gor'); kam.yaw = kam.acikYon(o.e, el, o.e.yon + Math.PI); kam.gec('sak', true); sonra(0.75, () => { if (mod == 'el') { afis(`${o.e.tur.ad} oldun!`, `${HUNER[o.e.tur.huner].soz} Yakalanırsan hepsi yanar!`, 2.6); ses.oturdu() } }) } else if (!demo && rol != 'nak') ipucu(`${o.s.ad} bacadan geri döndü`, 1.8)
      break
    }
    case 'acele': aceleYaz(o); break
    case 'gorev':
      if (o.s === ben) { ses.cesaret(); titret([15, 25, 15]); ipucu(o.s.durum == 'kamyonda' ? `Görev tamam: +${KURAL.gorevPuan} cebinde!` : `Görev tamam! Kaçarsan +${KURAL.gorevPuan}`, 2.2, 1) }
      break
    case 'tuzak':
      if (o.s === ben) { ses.cesaret(); titret([15, 25, 15]); afis('+1', kediNo >= 0 ? `Nakliyeci ittiğin eşyadan kuşkulandı: ${o.e.tur.ad}` : `Nakliyeci tuzağına düştü: ${o.e.tur.ad}`, 2) }
      break
    case 'miyav': { const k = el.kediler[o.kedi]; if (!demo && k) { const yer = o.kedi == kediNo ? null : k; if (k.sahip >= 0) ses.esya(el.saklananlar[k.sahip]!.esya.tur.ses, yer); /* yakalanan kedi eski eşyası gibi öter */ ses.miyav(yer); ef.sesHalka(k, false) } break }
    case 'kedi':
      if (o.s !== ben) break
      kediNo = o.kedi; kam.kedi = el.kediler[kediNo]!; sonra(1.6, () => { if (mod != 'el') return; kam.yaw = kam.kedi ? el!.kediler[kediNo]!.yon : 0; kam.gec('kedi', true); afis('Artık kedisin!', `Eşyaları it. ${KURAL.tuzakSure} saniye içinde sallanırsa +1 senin!`, 3); ses.miyav(null) })
      break
    case 'soz': if (!demo) konus(o.an, o.e ?? null); break
    case 'evre':
      if (demo || o.evre != 'tasi') break
      nakG.poz = ''; nakG.otur()
      if (rol == 'izle') { kam.gec('izle', true); kam.yaw = Math.PI; break }
      if (rol == 'nak') { goster('siparis', false); kam.gec('nak', true); kam.yaw = Math.PI; ders('kaldir', dokunmatik ? 'Sola basıp sürükle, eşyaya yaklaş, KALDIR.' : 'WASD ile yürü, eşyaya yaklaş, BOŞLUK ile kaldır.', 4.5) } else { const yeni = kayit.el <= 2; afis('Nakliyeci geldi!', yeni ? 'Seni görüyorsa KIPIRDAMA!' : bag ? el.k.nakAd : `${bugun.ad}: “${bugun.soz}”`, yeni ? 3.2 : 2.4); ses.kapak() }
      break
    case 'tik': if (!demo) ses.tik(); break
    case 'son':
      sonSonuc = o.sonuc; if (demo) { hizlan = 0; demoT = 2.5; break }
      if (bag) bitisAg = ben?.durum == 'kamyonda' ? kacisYaz(ben.esya.tur.kod, ben.esya.tur.ad).trim() : ''; else bitis = elIsle(el!, o.sonuc)
      kapanisBasla(); break
  }
}
let demoT = 0, balonT = 0, bugun = HUYLAR[0]!
function konus(an: Parameters<typeof sozSec>[1], e: Esya | null): void {
  const y = sozSec(bugun.kod, an, e?.tur.ad ?? null)
  yaz('balon', y); balonT = 1.3 + y.length * 0.045; ses.miril(el!.nak, Math.min(9, Math.max(3, Math.round(y.length / 3.2))), bugun.ses, y.endsWith('?'))
}
const _b = new T.Vector3()
function balonCiz(): void {
  const b = $('#balon'), n = el!.nak; balonT -= dt
  let ac = balonT > 0 && mod == 'el' && rol != 'nak' && !$('#afis').classList.contains('gor') // büyük yazıyla üst üste binmesin
  if (ac) {
    _b.set(n.x, n.y + 1.98, n.z).project(K); let x = (_b.x * 0.5 + 0.5) * innerWidth; const y = (0.5 - _b.y * 0.5) * innerHeight, enUst = $('#ipucu').classList.contains('gor') ? 205 : innerWidth < 620 ? 178 : 132
    if (y < enUst && innerWidth > innerHeight) x -= Math.min(230, innerWidth * 0.25) // yukarıda yer yok: yüzünü örtmesin, yanına geçsin
    ac = _b.z < 1 && x > -80 && x < innerWidth + 80; if (ac) b.style.transform = `translate(${Math.min(innerWidth - 125, Math.max(125, x))}px,${Math.max(enUst, Math.min(innerHeight - 60, y))}px) translate(-50%,-100%)`
  }
  b.classList.toggle('gor', ac); ef.unlemGoster = !ac
}
const kucult = (s: string): string => s.toLocaleLowerCase('tr')

// ---------- kapanış: kapak açılır, kaçaklar sırayla sıçrar ----------
interface Kacak { g: EsyaGorunum; s: Saklanan; t0: number; x: number; z: number; yon: number; hx: number; adim: number }
let kareNo = 0
let kac: Kacak[] = [], kapT = 0, kapBitti = false, kapYakalama = false
function kapanisTemizle(): void { kac = []; kapT = 0; kapBitti = false; kapYakalama = false }
function kapanisBasla(): void {
  sayildi = false; koptuT = 0; kopuk = false; goster('kopuk', false)
  mod = 'kapanis'; document.body.dataset.mod = mod; goster('hud', false); yaziSil(); kapT = 0; kapBitti = false; sonT = 0
  karart(false); ef.yonOk = null
  const o = el!, n = o.nak, k = o.saklananlar.filter(s => s.durum == 'kamyonda')
  kapYakalama = !bag && rol == 'sak' && ben?.durum != 'kamyonda'; kam.tek = ben?.durum == 'evde'
  if (kapYakalama && !kam.tek) { nakG.poz = 'sevinc'; kam.gec('yakalandi'); return }
  if (n.yuk) { const e = n.yuk; n.birak(e); gorunum.get(e)!.el = null }
  n.yerlestir(KAPI_X - 0.74, 5.15, 0.9); nakG.otur(); nakG.bakis = { don: -0.2, egim: 0.02, yat: 0 }; ses.kapak(); ses.motor()
  if (kapYakalama) { kam.gec('yakalandi', true); return }
  kam.gec('kapanis', true)
  if (!k.length) { n.yerlestir(KAPI_X, 6.75, Math.PI); nakG.otur(); nakG.bakis = null; kam.kacakBoy = 1.9 } // kaçak yok: yükünün önünde poz verir
  else kam.kacakBoy = Math.max(...k.map(s => Math.max(s.esya.tur.h, s.esya.tur.en * 1.3 + 0.3)))
  // yan yana dizilirler: iri olan komşusunun içine girmez, sığmazlarsa hepsi birden sıkışır
  const en = k.map(s => Math.max(0.6, s.esya.tur.en)), top = en.reduce((a, b) => a + b, 0.12 * (k.length - 1)), oran = Math.min(1, 1.75 / top); let sol = 0.05 + (top * oran) / 2
  const yer = en.map(w => { const x = sol - (w * oran) / 2; sol -= (w + 0.12) * oran; return x })
  kac = k.map((s, i) => ({ g: gorunum.get(s.esya)!, s, t0: 0.9 + i * 0.85, x: s.esya.x, z: s.esya.z, yon: s.esya.yon, hx: yer[i]!, adim: 0 }))
}
function kapanisAdim(): void {
  kapT += dt
  const o = el!
  if (kapYakalama && kapT > 0.5) for (const q of kam.tek ? [ben!.esya] : [ben!.esya, o.nak]) q.yon += aci(q.yon, Math.atan2(K.position.x - q.x, K.position.z - q.z)) * sonum(4, dt) // suçüstü: ikisi de kameraya döner
  for (const q of kac) {
    const w = kapT - q.t0, e = q.s.esya
    if (w < 0) continue
    if (q.adim == 0) { q.adim = 1; q.g.canli = true; ses.esya(e.tur.ses, null, 0.8) }
    if (w < 0.6) q.g.esnet(Math.sin(w * 40) * 1.4)
    else if (q.adim < 3) {
      const u = yum(0.6, 1.15, w), v = Math.min(1, (w - 0.6) / 0.55)
      if (q.adim == 1) { q.adim = 2; ses.zipla(null) }
      e.x = q.x + (q.hx - q.x) * u; e.z = q.z + (6.85 - q.z) * u; e.y = yukseklik(e.z) + 4 * v * (1 - v) * 0.8; e.yon = q.yon + aci(q.yon, Math.PI + (q.hx + 0.1) * -0.3) * u; e.yerde = v >= 1; e.atladi = !e.yerde
      if (v >= 1) { q.adim = 3; ses.indir(null); ef.toz(e, e.tur.yar, 10); ef.konfeti(e.x, e.y + e.tur.h, e.z, 46); kam.sars = 0.6; nakG.poz = 'uzgun'; nakG.bakis = null; ef.isim(q.s.ad, q.s === ben ? '#f3b822' : '#fff3dc', () => bakilan.clone().set(e.x, e.y + e.tur.h + 0.22, e.z)); titret(30) }
    } else { q.g.dans = Math.min(1, q.g.dans + dt * 4); e.faz += dt * 11 }
  }
  if (!kac.length && !kapYakalama && kapT > 1.6 && !nakG.poz) { nakG.bakis = null; nakG.poz = o.liste.every(l => l.tamam) ? 'sevinc' : 'uzgun' }
  if (!kapBitti && kapT > (kapYakalama ? 1.7 : 1.7 + kac.length * 0.85 + (kac.length ? 1 : 0))) { kapBitti = true; sonucGoster() }
}

// ---------- sonuç ----------
const topla = (s: Saklanan): number => puanla(s).reduce((a, q) => a + q.p, 0)
/** Müşterinin acele isteği: nakliyeciye iş, o kılıktaki saklanana fırsat. */
function aceleYaz(o: Olay & { t: 'acele' }): void {
  if (mod != 'el') return
  const ad = TUR[o.tur]!.ad
  if (o.nasil == 'istek') {
    ses.zil()
    if (rol == 'nak') ipucu(`Müşteri acele istiyor: ${ad}! +${KURAL.acelePuan}`, 3.4, 1)
    else if (ben?.durum == 'serbest' && ben.esya.tur.kod == o.tur) { ipucu(`Müşteri SENİ istiyor: ${ad}! Şimdi taşınırsan +${KURAL.acelePuan}`, 3.6, 2); titret([20, 40, 20, 40, 20]) } else if (ben?.durum == 'serbest') ipucu(`Müşteri acele istiyor: ${ad}`, 2.2)
  } else if (rol == 'nak') ipucu(o.nasil == 'oldu' ? 'Yetiştin! Gerçekse +2' : 'Müşteri vazgeçti', 1.8)
}
/** Biten elin ekrana yazılacak hâli. Kayıt el biter bitmez işlenir; kapanış sahnesinde çıkan ya da yenileyen ilerlemesini yitirmez. */
interface ElSonucu { b: string; a: string; iyi: boolean; p: number; dokum: string; rekor: string; y: [string, boolean][] }
let bitis: ElSonucu | null = null, bitisAg = ''
function rekorYaz(p: number, ad: 'rekor' | 'rekorN'): string { const yeni = p > kayit[ad]; if (yeni) kayit[ad] = p; return yeni && p > 0 ? 'Yeni rekor!' : `Rekor ${kayit[ad]}` }
function elIsle(o: El, s: Sonuc): ElSonucu {
  let b: string, a: string, iyi: boolean, p: number, dokum: string, rekor: string, y: [string, boolean][]
  if (rol == 'sak') {
    const k = ben!, e = k.esya.tur.ad
    iyi = k.durum == 'kamyonda' || (k.durum == 'evde' && k.sefer > 0); p = topla(k)
    if (k.durum == 'evde' && k.sefer) { b = 'Kıl payı!'; a = `Süre bitti, son seferin yarım kaldı. Önceki ${k.sefer > 1 ? 'seferlerin' : 'seferin'} cebinde.` } else if (iyi) { b = k.sefer > 1 ? `${k.sefer} kez kaçtın!` : 'Kaçtın!'; a = `${o.k.nakAd} seni ${Math.max(1, Math.round(k.metre))} metre taşıdı${k.bakildi > 3 ? `, ${Math.round(k.bakildi)} saniye baktı` : ''}, ruhu duymadı.`; a += kacisYaz(k.esya.tur.kod, e) } else if (k.durum == 'yakalandi') { b = 'Çivilendin!'; a = k.sefer ? `${k.sefer} seferin puanı yandı. ${e} biraz fazla canlıydı.` : `${o.k.nakAd} seni tanıdı. ${e} biraz fazla canlıydı.` } else { b = 'Evde unutuldun'; a = 'Kamyon sensiz gitti. Listedeki eşyaya dönüşüp görünür bir yerde dur.' }
    dokum = puanla(k).map(q => `${q.ad} ${q.p}`).join(' + ') || 'Puan yok'; rekor = rekorYaz(p, 'rekor'); y = [5, 9, 13].map(n => [`${n} puan`, p >= n])
    if (gunluk) { gunlukIsle(kayit.gunluk, gunluk, p); const { gun, puan, seri } = kayit.gunluk; if (gun == gunluk) rekor = `Bugünkü rekorun ${puan}${seri > 1 ? `, üst üste ${seri}. gün` : ''}` }
    const no = basHafta + 1, bitti = gunluk || haftaNo(kayit) != basHafta ? -1 : gunBitti(kayit, secGun, y.filter(q => q[1]).length, iyi)
    if (bitti >= 0) { b = `${no}. hafta bitti!`; a = `Yedi günde ${bitti}/21 yıldız topladın.`; secGun = 0 } else if (iyi && !gunluk) secGun = Math.min(secGun + 1, acikGun(kayit))
  } else {
    const tamam = o.liste.every(l => l.tamam); iyi = s.kacak == 0 && (tamam || s.yakalanan == o.saklananlar.length); p = s.puanNak
    b = iyi ? 'Temiz iş!' : s.kacak ? 'Kandırıldın!' : 'Süre doldu'; a = s.kacak ? `${s.kacak} kişi kaçtı${s.yakalanan ? `, ${s.yakalanan} kişiyi yakaladın` : ''}.` : `${s.gercek} eşya taşıdın, ${s.yakalanan} kaçak yakaladın.`
    dokum = [`${s.gercek} yük`, `${s.yakalanan} yakalama ×3`, s.kirilan ? `${s.kirilan} kırık −${s.kirilan}` : '', s.acele ? `Acele ${s.acele * KURAL.acelePuan}` : '', o.temizListe ? 'Temiz liste 3' : ''].filter(Boolean).join(' + '); rekor = rekorYaz(p, 'rekorN'); y = [5, 10, 15].map(n => [`${n} puan`, p >= n])
    kayit.nakUsta = Math.max(0, Math.min(6, kayit.nakUsta + (iyi ? 1 : s.kacak ? -1 : 0)))
  }
  sakla(); return { b, a, iyi, p, dokum, rekor, y }
}
const yildizSvg = '<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>'
function sonucGoster(): void {
  mod = 'sonuc'; document.body.dataset.mod = mod
  if (bag) { sonucAg(); return }
  const { b, a, iyi, p, dokum, rekor, y } = bitis!
  $('#sonPuan').innerHTML = `<b>${p}</b><span>${dokum}</span><i>${rekor}</i>`; goster('sonPuan', true)
  yaz('sonB', b); yaz('sonY', a); $('#yildizlar').innerHTML = y.map(([t, v]) => `<div class="${v ? 'var' : ''}">${yildizSvg}<span>${t}</span></div>`).join('')
  document.querySelectorAll<HTMLElement>('#yildizlar .var svg').forEach((e, i) => { e.style.animationDelay = `${0.25 + i * 0.22}s`; setTimeout(() => mod == 'sonuc' && ses.yildiz(i), 250 + i * 220) })
  $('#tablo').innerHTML = ''
  goster('tekrar', true); yaz('tekrar', gunluk ? 'Bir daha dene' : rol == 'sak' ? (iyi ? `Sıradaki: ${gunu(kayit, secGun).ad}` : 'Yeniden dene') : 'Tekrar oyna'); yaz('degis', rol == 'sak' ? 'Nakliyeci ol' : 'Eşyaya dönüş')
  goster('sonuc', true); goster('fotoB', rol == 'sak' && ben?.durum == 'kamyonda'); if (iyi) ses.kazan(); else ses.kaybet()
  muzik(0.4)
}

function sonucAg(): void {
  const o = el!, s = sonSonuc!, son = macBitti()
  const satir = [{ ad: o.k.nakAd, kim: o.k.nakKim, p: s.puanNak, im: '', ne: `${s.gercek} yük, ${s.yakalanan} yakalama${s.kirilan ? `, ${s.kirilan} kırık` : ''}` }, ...o.saklananlar.map((q, i) => ({ ad: q.ad, kim: q.kim, p: s.puan[i]!, im: q.esya.tur.kod, ne: q.durum == 'kamyonda' || (q.durum == 'evde' && q.sefer) ? (q.sefer > 1 ? `${q.sefer} kez kaçtı` : 'kaçtı') : q.durum == 'yakalandi' ? 'yakalandı' : 'evde kaldı' }))]
  if (!sayildi) { sayildi = true; for (const q of satir) if (q.kim) puan[q.kim] = (puan[q.kim] ?? 0) + q.p }
  const insan = satir.filter(q => q.kim).sort((a, b) => (puan[b.kim!] ?? 0) - (puan[a.kim!] ?? 0)), lider = insan[0]
  yaz('sonB', son && lider ? (insan[1] && puan[insan[1].kim!] == puan[lider.kim!] ? 'Berabere!' : `Şampiyon: ${lider.ad}`) : s.kacak ? `${s.kacak} kaçak!` : 'Kaçak yok!')
  yaz('sonY', son ? 'Maç bitti.' : s.kacak ? `${o.k.nakAd} kamyonu kontrol etmeliydi.` : `${o.k.nakAd} kamyonu temiz götürdü.`)
  $('#yildizlar').innerHTML = ''; goster('sonPuan', false)
  $('#tablo').replaceChildren(...insan.map(q => {
    const d = document.createElement('div'), im = document.createElement('img'), a = document.createElement('span'), n = document.createElement('small'), b = document.createElement('b')
    d.className = q.kim == KIM ? 'ben' : ''; im.alt = ''; im.src = q.im ? ikon(q.im) : '/ikon.svg'; a.textContent = q.ad; n.textContent = `${q.ne} · +${q.p}`; b.textContent = String(puan[q.kim!] ?? 0); d.append(im, a, n, b); return d
  }))
  goster('sonuc', true); goster('fotoB', ben?.durum == 'kamyonda'); goster('degis', false); sonucDugme(); const b = o.saklananlar.find(q => q.kim == KIM); if (b ? b.durum == 'kamyonda' : s.kacak == 0) ses.kazan(); else ses.kaybet()
  if (bitisAg) yaz('sonY', bitisAg)
}
let sayildi = false
function sonucDugme(): void { if (!bag) return; const k = bag.kurucu; goster('tekrar', k); yaz('tekrar', macBitti() ? 'Yeni maç' : 'Sonraki el'); if (!k) yaz('sonY', 'Kurucu sonraki eli başlatacak…') }

// ---------- giriş ----------
const nakta = (): boolean => mod == 'el' && rol == 'nak', sakta = (): boolean => mod == 'el' && rol == 'sak' && ben != null
uzerine('ana', () => { if (nakta()) el!.ana() }); uzerine('civi', () => { if (nakta()) el!.civile() })
const kedi = (): boolean => mod == 'el' && kediNo >= 0 && kam.bakis == 'kedi' && el != null
const atla = (): void => { if (kedi()) { if (el!.kediler[kediNo]!.zipla()) ses.zipla(null) } else if (sakta()) el!.zipla(ben!) }, seslen = (): void => { if (kedi()) el!.miyavla(kediNo); else if (sakta()) el!.sesCikar(ben!) }
uzerine('zipla', atla)
uzerine('zar', () => { if (sakta() && kediNo < 0 && !ilkEl() && !gorunum.get(ben!.esya)!.donuyor) el!.zar(ben!) })
uzerine('ses_', seslen)
uzerine('bosluk', () => { if (nakta()) el!.ana(); else if (kamyonda()) { if (!bag) el!.kal() } else atla() })
const kamyonda = (): boolean => sakta() && ben!.durum == 'kamyonda' && kediNo < 0
uzerine('geriSiz', () => { if (kamyonda()) el!.geriSiz(ben!) }); uzerine('kal', () => { if (kamyonda() && !bag) el!.kal() })
const kaydir = (y = 1): void => { if (nakta()) el!.salla(y); else if (sakta()) el!.dengele(ben!, y) }
uzerine('kaydir', kaydir); uzerine('q', kaydir); uzerine('e', y => { if (kamyonda()) el!.geriSiz(ben!); else if (kedi() || (sakta() && ben!.durum == 'serbest')) seslen(); else kaydir(y) })
uzerine('yon', (y = 1) => { if (sakta() && ben!.durum == 'kucakta') el!.dengele(ben!, y) })
const tel = (): void => { if (dokunmatik) tamEkran() }
uzerine('oynaNak', () => { ses.dugme(); tel(); basla('nak') }); uzerine('oynaSak', () => { ses.dugme(); tel(); basla('sak') }); uzerine('gunluk', () => { ses.dugme(); tel(); basla('sak', tarih()) })
uzerine('foto', () => {
  if (mod != 'sonuc' || !ben) return
  ses.dugme(); yan.ciz(R, S, K); R.render(S, K) // tuval aynı görevde okunmalı, yoksa boş çıkar
  const c = polaroid(R.domElement, `${ben.esya.tur.ad} olarak kaçtım!`, gunluk ? `Günün eli, ${tarihYaz(gunluk)}: ${topla(ben)} puan. Geçebilir misin?` : `Taşınma Günü · ${el!.k.nakAd} hiçbir şey anlamadı`)
  document.body.classList.add('flas'); setTimeout(() => document.body.classList.remove('flas'), 260); void fotoVer(c)
})
uzerine('gunAc', (n = 0) => { if (mod != 'acilis' || n > acikGun(kayit)) return; ses.dugme(); secGun = n; const h = HUYLAR[gunu(kayit, n).huy]!; yelek.value.set(h.renk); nakG.tak(h.aksesuar); haftaCiz() })
uzerine('tekrar', () => { ses.dugme(); if (bag) sonrakiEl(); else basla(rol, gunluk && tarih()) }); uzerine('degis', () => { ses.dugme(); basla(rol == 'nak' ? 'sak' : 'nak') })
uzerine('cik', () => { if (!$('#album').classList.contains('yok')) goster('album', false); else if (mod != 'acilis' || bag) { bagKapat(); acilis() } })
uzerine('arkadas', () => { ses.dugme(); tel(); lobi() }); uzerine('lobiCik', () => { bagKapat(); acilis() }); uzerine('lobiBasla', () => { ses.dugme(); macBasla() })
$('#lobiAd').addEventListener('change', e => { const a = (e.target as HTMLInputElement).value.trim().slice(0, 12) || adim_(); yazD('tg:ad', a); bag?.adDegis(a) }); $('#lobiAd').addEventListener('keydown', e => { e.stopPropagation(); if (e.key == 'Enter') (e.target as HTMLElement).blur() })
uzerine('paylas', async () => {
  const u = $('#lobiLink').dataset.u!
  try {
    if (navigator.share) { await navigator.share({ title: 'Taşınma Günü', text: 'Gel, eşya ol.', url: u }); return }
    if (navigator.clipboard && isSecureContext) await navigator.clipboard.writeText(u)
    else { const a = document.createElement('textarea'); a.value = u; a.style.cssText = 'position:fixed;opacity:0;user-select:text;-webkit-user-select:text'; document.body.append(a); a.select(); a.setSelectionRange(0, 999); const k = document.execCommand('copy'); a.remove(); if (!k) throw new Error('kopya') }
    yaz('lobiY', 'Link kopyalandı. Arkadaşlarına gönder.')
  } catch { yaz('lobiY', 'Linki elle yaz ya da kopyala.') }
})
uzerine('ses', () => { const a = sesDegis(); $('#sesB').setAttribute('aria-pressed', String(!a)) }); $('#sesB').setAttribute('aria-pressed', String(!sesAcik))
uzerine('album', () => {
  ses.dugme(); const n = kacti()
  const yeni = CIFTLER.find(c => c.esik > n); yaz('albumY', `${n} eşyayla kaçtın. ${yeni ? `${yeni.esik - n} eşya sonra yeni ayakkabı.` : 'Hepsi tamam!'}`)
  $('#albumI').innerHTML = TURLER.map(t => { const a = kayit.album[t]; return `<div class="${a?.kac ? '' : 'yk'}"><img src="${ikon(t)}" alt="" loading="lazy">${a?.gor ? `${TUR[t]!.ad}<em>${hunerRozet(TUR[t]!.huner)}</em>` : '???'}${a?.kac ? `<i>${a.kac}</i>` : ''}</div>` }).join(''); goster('album', true); ayakkabiCiz(); $('#albumK').scrollTop = 0; $('#ayakI .secili')?.scrollIntoView({ block: 'nearest', inline: 'center' })
})
/** Ayakkabı rafı: açılan çiftler seçilir, kilitliler kaç eşya kaldığını söyler. */
function ayakkabiCiz(): void {
  const n = kacti()
  $('#ayakI').replaceChildren(...CIFTLER.map((c, i) => {
    const b = document.createElement('button'), acik = n >= c.esik; b.type = 'button'; b.className = acik ? (i == kayit.cift ? 'secili' : '') : 'yk'; b.disabled = !acik; b.setAttribute('aria-pressed', String(i == kayit.cift))
    b.innerHTML = `<img src="${ikon(`ayak-${i}`)}" alt=""><span>${acik ? c.ad : `${c.esik} eşya`}</span>`
    b.addEventListener('click', e => { e.stopPropagation(); ses.dugme(); kayit.cift = i; kayit.ciftSecti = true; sakla(); ayakkabiCiz() }); return b
  }))
}
uzerine('albumKapat', () => goster('album', false))

// ---------- kare ----------
function girdi(): { x: number; z: number } { const g = istek(), y = kam.yon(), s = Math.sin(y), c = Math.cos(y); return { x: -g.z * s - g.x * c, z: -g.z * c + g.x * s } }
function adim(): void {
  zaman.value += dt
  const t = zaman.value, titre = 0.75 + 0.18 * Math.sin(t * 7.3) + 0.12 * Math.sin(t * 12.7 + 1); havaAdim(titre); kor.color.setRGB(3, 0.9, 0.2).multiplyScalar(titre)
  for (const b of bekle) b.t -= dt
  const hazir = bekle.filter(b => b.t <= 0); if (hazir.length) { bekle = bekle.filter(b => b.t > 0); for (const b of hazir) b.f() }
  if (koptuT > 0) { koptuT -= dt; yaz('kopukS', Math.max(0, Math.ceil(koptuT))); if (koptuT <= 0) { bagKapat(); acilis(); yaz('altY', 'Bağlantı koptu.'); return } return } // kopukken el durur: hakem süreyi tek başına bitirmesin
  hakem?.adim(dt)
  if (mod == 'el' && el instanceof UzakEl && el.sessiz > 7) { lobiyeDon('Nakliyeci eli yarıda bıraktı. Yeniden başlatabilirsiniz.'); return }
  if (!el) return
  const g = girdi(), n = el.nak
  if (kedi()) el.kediler[kediNo]!.istek = g
  if (nakta()) { n.gir.x = g.x; n.gir.z = g.z; if (el.evre != 'tasi') n.gir.x = n.gir.z = 0 } else if (sakta()) { const d = gorunum.get(ben!.esya)!.donuyor; ben!.istek = ben!.durum == 'serbest' && !d ? g : { x: 0, z: 0 } }
  if (mod == 'kapanis' || mod == 'sonuc') { kapanisAdim(); n.dur(dt) } else { agir = Math.max(0, agir - dt); el.adim(agir ? dt * 0.28 : dt) }
  yaziAdim(dt); trenAdim()
  if (mod == 'acilis' && demoT > 0 && (demoT -= dt) <= 0) { acilis(true); return }
  // görünüm
  const yuk = n.yuk ? gorunum.get(n.yuk)! : null
  for (const g of gorunum.values()) if (g !== yuk) g.el = null
  nakG.ciz(dt, yuk); nakG.solan.ciz(nakG.kok)
  lamba.ciz(dt, n, G.bas.egim, gece[0]! > 0)
  const gozleyen = mod == 'el' && (rol == 'nak' || !ben) // elde olmayan izleyici de nakliyeci kadar görür: ikinci cihaz hile aracı olmasın
  for (const [e, q] of gorunum) {
    let c = 0
    if (e.kacak >= 0) {
      const s = el.saklananlar[e.kacak]!, son = mod == 'kapanis' || mod == 'sonuc'
      if (son) c = q.canli || s.durum == 'yakalandi' || (s === ben && s.durum == 'evde') ? 1 : 0
      else if (s.durum == 'yakalandi') c = 1
      else if (s.durum == 'kucakta') c = 0
      else if (s.durum == 'kamyonda') c = s === ben ? 1 : 0
      else if (gozleyen && e.kurum > 0) c = 0
      else if (gozleyen && el.titreme > 0.3) c = 0 // tren geçerken herkes titrer, yürüyenin ayağı seçilmez
      else if (gozleyen) c = (e.yuruyor > 0.15 && (e.tur.huner != 'sinsi' || q.yolT > 0.9)) || e.atladi || (gece[0]! > 0 && el.evre == 'tasi' && Math.sin(el.zaman * 0.8 + e.kacak * 2.3) > 0.62 && !gorur(n, e, el.L)) ? 1 : 0 // karanlıkta lambanın dışındaki gözler arada parlar
      else c = el.evre == 'saklan' || e.yuruyor > 0.15 || !gorur(n, e, el.L) ? 1 : 0
      if (q.donuyor) c = 0
    }
    if (mod == 'kapanis' || mod == 'sonuc') bakilan.copy(K.position); else bakilan.set(n.x, n.y + 1.5, n.z)
    // sallama kamerası arkayı da gösterir: nakliyecinin göremediği eşya o sırada yerinde donuk çizilir, saklanan haksız yere görünmez
    q.don(gozleyen && kam.onden && e !== n.yuk && !gorur(n, e, el.L)); if (q.donuk) c = 0
    if (rol == 'nak' && e.kacak >= 0) el.saklananlar[e.kacak]!.ekranda = mod == 'el' && gece[0]! == 0 && kam.gorunuyor(e, el) // karanlıkta yalnız lambasının vurduğu yer sayılır
    q.ciz(dt, c ? bakilan : null, c)
  }
  const elBitti = mod == 'kapanis' || mod == 'sonuc'
  el.kediler.forEach((k, i) => {
    const g = (kediG[i] ??= new KediGorunum(k, KEDI_RENK[i % KEDI_RENK.length]!)); g.kok.visible = true
    if (elBitti) { if (k.sahip >= 0) k.istek = { x: 0, z: 0 }; k.adim(dt, el!.L, n) } // el biter, kedi gezmeye devam eder
    bakilan.set(n.x, n.y + 1.4, n.z); g.ciz(dt, Math.hypot(n.x - k.x, n.z - k.z) < 4 ? bakilan : null)
  })
  $('#kamas').style.opacity = String(rol == 'nak' && mod == 'el' ? Math.min(0.92, n.kor / 0.7) : 0)
  if (mod == 'el') ekran(); else ef.halka = ef.benim = null
  balonCiz()
  kam.sonucta = mod == 'sonuc'; if (kam.sonucta && kareNo++ % 20 == 0) { kam.yaziUst = $('#sonB').getBoundingClientRect().top / innerHeight; $('#sonuc').style.setProperty('--u', (kam.yaziUst * 100).toFixed(1) + '%') }
  ef.adim(dt); sonT += dt; kam.adim(dt, el, ben, sonT); kam.solma(gorunum.values(), gozleyen, kediG, sabitG, nakG, ben?.esya ?? n.yuk, dt); dinle(K.position.x, K.position.z, kam.yon())
}
let adimT = 0
let trenOnce: number | null = null
/** Tren günü: düdük, gürültü, dökülen toz ve pencereden geçen gölge. Saat kuraldan okunur, ağdan mesaj gelmez. */
function trenAdim(): void {
  const oyunda = mod == 'el', t = oyunda ? el!.trenSaati : null, v = oyunda ? el!.titreme : 0, once = trenOnce; trenOnce = t
  sarsinti.v = v; sarsinti.t += dt; vagonGolgesi(v, zaman.value)
  if (t != null && once != null && once < -KURAL.trenHaber && t >= -KURAL.trenHaber && t < 0) { ses.duduk(); ipucu(rol == 'nak' ? 'Tren geliyor: yerleri aklında tut!' : ben?.durum == 'serbest' ? 'Tren geliyor: KOŞMAYA hazırlan!' : 'Tren geliyor!', KURAL.trenHaber, 2) }
  if (t != null && once != null && once < 0 && t >= 0) { ses.tren(KURAL.trenSure); titret([60, 40, 60, 40, 60]); if (rol == 'sak' && ben?.durum == 'serbest') ipucu('KOŞ! Titrerken seçilmezsin', KURAL.trenSure - 0.6, 2) }
  if (v > 0) { kam.sars = Math.max(kam.sars, 0.4 * v); if (Math.random() < dt * 12 * v) ef.tavan() }
}
/** Bekleyen nakliyecinin iki sipariş adayı. */
function siparisCiz(): void {
  const o = el!, gor = mod == 'el' && rol == 'nak' && o.evre == 'saklan' && o.siparisler.length > 1; goster('siparis', gor); if (!gor) return
  document.querySelectorAll<HTMLElement>('#siparis button').forEach((b, i) => { const t = o.siparisler[i]!; b.innerHTML = `<img src="${ikon(t)}" alt="">${TUR[t]!.ad}`; b.setAttribute('aria-pressed', String(o.siparis == t)) })
}
uzerine('siparis', (n = 0) => { if (mod != 'el' || rol != 'nak') return; ses.dugme(); el!.siparisSec(n); siparisCiz() })
const civiCiz = (n = el!.civi): void => civiler(n, KURAL.civi, el!.yuklenen % 2 == 1)
/** Ekranın ortasından hedefin yönünü gösteren işaret. */
function yonIm(id: string, gor: boolean, m: { x: number; z: number }, h: { x: number; z: number }): void {
  const s = $(id); s.classList.toggle('gor', gor); if (!gor) return
  const r = -aci(kam.bakisYon(), Math.atan2(h.x - m.x, h.z - m.z)) - Math.PI / 2, a = (r * 180) / Math.PI, alt = Math.sin(r) > 0, en = Math.min(300, innerWidth * (alt ? 0.3 : 0.33)), boy = Math.min(300, innerHeight * (!alt ? 0.33 : innerWidth < innerHeight ? 0.19 : 0.2)) // alt yarıda düğmelerin ve görev kutusunun üstünde kalır
  s.style.setProperty('--r', `${(1 / Math.hypot(Math.cos(r) / en, Math.sin(r) / boy)).toFixed(0)}px`); s.style.transform = `rotate(${a}deg)`; (s.firstElementChild as HTMLElement).style.transform = `rotate(${-a}deg)`
}
/** Çivinin gideceği eşyanın çevresine ekranda çerçeve çizer. */
function nisanCiz(e: Esya | null): void {
  goster('nisan', !!e); if (!e) return
  const u = bakilan.set(e.x, e.y + e.tur.h / 2, e.z).distanceTo(K.position), p = bakilan.project(K), k = (K.projectionMatrix.elements[5]! * innerHeight) / 2 / u, en = Math.max(34, e.tur.yar * 2.1 * k), boy = Math.max(34, e.tur.h * 1.08 * k), s = $('#nisan').style
  s.width = en + 'px'; s.height = boy + 'px'; s.transform = `translate(${(p.x * 0.5 + 0.5) * innerWidth - en / 2}px,${(0.5 - p.y * 0.5) * innerHeight - boy / 2}px)`
}
const ekranda = (n: { x: number; y: number; z: number }): boolean => { const p = bakilan.set(n.x, n.y + 1.1, n.z).project(K); return p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.2 }
function ekran(): void {
  const o = el!, n = o.nak
  dersT += dt; yaz('sure', sureYaz(o.evre == 'saklan' ? o.hazirlik : o.sure)); yaz('sureY', o.evre != 'saklan' ? '' : rol == 'sak' ? 'Saklan' : 'Hazırlık'); $('#sureK').classList.toggle('az', o.evre == 'tasi' && o.sure < 15)
  const eldeki = rol == 'nak' && !(o instanceof UzakEl) && o.evre == 'tasi' ? (n.yuk ?? o.yakin()) : null, listede = !eldeki || o.kalanTurler().includes(eldeki.tur.kod)
  liste(o.liste, eldeki ? eldeki.tur.kod : ben && ben.durum == 'serbest' ? ben.esya.tur.kod : null, mod == 'el' && o.acele ? { ...o.acele, tam: KURAL.acele } : null)
  if (rol == 'nak' && !(o instanceof UzakEl)) {
    goster('nakTus', o.evre == 'tasi')
    const y = !!n.yuk, e = y || o.evre != 'tasi' ? null : o.yakin()
    ef.halka = n.mesgul ? null : e; yaz('anaY', y ? 'İndir' : listede ? 'Kaldır' : 'Listede yok'); yaz('anaE', (y ? n.yuk : e)?.tur.ad ?? ''); etkin('bAna', (y && n.z < 3.1) || !!e); goster('bCivi', !y); goster('bSallaG', y)
    const h = !y && o.civi > 0 && o.evre == 'tasi' ? n.hedef ? (n.hedef.kurum > 0 ? null : n.hedef) : n.mesgul ? null : o.nisanli() : null; etkin('bCivi', !!h); yaz('civiY', h ? h.tur.ad : ''); nisanCiz(h)
    ef.yonOk = y && n.z < 5 && o.yuklu < 2 ? n : null
    if (n.kaldirma == 0 && o.yuklu > 0 && !y && dersT > 14) ders('civi', dokunmatik ? 'Şüphelendiğine karşıdan bak ve ÇİVİLE.' : 'Şüphelendiğine bak, F ile çivile.', 3.6)
    sesYonT -= dt; yonIm('#sesYon', sesYonT > 0, n, sesYonK)
  } else if (ben) {
    const s = ben, e = s.esya, serbest = s.durum == 'serbest', tren = o.titreme > 0.3, bakiyor = serbest && o.evre == 'tasi' && !tren && gorur(n, e, o.L), g = bakiyor || (serbest && o.evre == 'tasi' && !tren && s.ekranda)
    ayar.denge = s.durum == 'kucakta'; $('#goz').dataset.g = !serbest ? '2' : g ? '1' : '0'; yaz('gozY', s.durum == 'kucakta' ? 'Kucakta' : s.durum == 'kamyonda' ? `Kamyonda, ${topla(s)} puan` : s.durum == 'yakalandi' ? 'Yakalandın' : o.evre == 'saklan' ? 'Dışarıda' : tren ? 'Tren geçiyor' : bakiyor ? 'Seni görüyor' : g ? 'Ekranında' : e.kurum > 0 ? 'Gizlisin' : n.kor > 0 ? 'Gözü kamaştı' : 'Görmüyor'); if (kediNo < 0 && !gorunum.get(e)!.donuyor) hunerYaz(e.tur.huner); goster('huner', serbest && kediNo < 0 && !ilkEl()); const gv = s.gorev >= 0 && kediNo < 0 && (serbest || s.durum == 'kucakta'); goster('gorev', gv); if (gv) { const q = GOREVLER[s.gorev]!; yaz('gorevY', q.soz + (q.hedef && !s.gorevOldu ? ` (${s.gorevIl}/${q.hedef})` : '')); $('#gorev').classList.toggle('oldu', s.gorevOldu) }
    $('#kenar').classList.toggle('g', g && (e.hiz > 0.3 || !e.yerde)); const kasada = s.durum == 'kamyonda' && bag != null && o.evre == 'tasi', secer = o.geriOlur(s) && kediNo < 0; goster('karar', secer); if (secer) { goster('kalB', !bag); yaz('geriY', `Yine taşınırsan +${KURAL.seferPuan}, yakalanırsan sıfır`); yaz('kalY', `${topla(s)} puanı koru`); $('#karar').style.setProperty('--k', String(Math.min(s.karar, o.sure - KURAL.geriSon) / KURAL.karar)) } goster('sakTus', serbest || kediNo >= 0 || kasada); goster('bZip', !kasada); goster('bSes', !kasada && !(ilkEl() && o.evre == 'saklan')); goster('bZar', kediNo < 0 && !ilkEl()); goster('zarP', s.zarP > 0 && !kasada); yaz('zarP', `+${s.zarP}`); $('#zarP').classList.toggle('dolu', s.zarP == KURAL.zarTavan); etkin('bZar', s.zarT <= 0); halka('bZar', 1 - s.zarT / KURAL.zar); halka('bSes', Math.max(0, s.sesT / KURAL.ses)); $('#bSes').classList.toggle('acil', s.sesT < 5 && o.evre == 'tasi'); ef.benim = serbest && !gorunum.get(e)!.donuyor ? e : null; ef.benimBakiliyor = g; $('#bSes').classList.toggle('arti', serbest && !s.cesaret && o.evre == 'tasi' && sesHazir(s) && e.tur.huner != 'yanki' && n.z < 3.4 && Math.hypot(n.x - e.x, n.z - e.z) < KURAL.sesMenzil); etkin('bSes', kediNo >= 0 || (o.evre == 'tasi' && sesHazir(s))); yaz('zarY', kasada ? 'Salonu karıştır' : 'Dönüş'); if (kediNo >= 0) { kediYaz(); const k = o.kediler[kediNo]!; halka('bSes', 1 - k.miyavT / 1.2); etkin('bSes', k.miyavT <= 0); $('#bSes').classList.remove('acil'); yaz('gozY', s.tuzakP ? `Kedisin, ${s.tuzakP} puan` : 'Kedisin'); $('#goz').dataset.g = '2' }
    $('#nakYon').classList.toggle('bakiyor', g); yonIm('#nakYon', serbest && o.evre == 'tasi' && n.z < 3.6 && !ekranda(n), e, n)
    if (serbest) {
      if (dersT > 3.6) ders('yuru', dokunmatik ? 'Solda sürükle: yürü. Sağda sürükle: çevrene bak.' : 'WASD ile yürü, fareyle sürükleyip çevrene bak.', 3.6)
      if ((kayit.el > 1 || bag) && s.zarT <= 0 && o.evre == 'tasi' && o.sure < KURAL.sure - 5 && n.z > 4.6 && !g && ders('zar', `Nakliyeci dışarıda: ZAR AT! Rastgele eşya olursun, kaçarsan +${KURAL.zarPuan}.`, 4)) { $('#bZar').classList.add('parla'); sonra(4, () => $('#bZar').classList.remove('parla')) }
      if (s.sesT < 10 && o.evre == 'tasi') ders('sesTut', 'Halka bitince istemsiz ses çıkarırsın. Uzaktayken kendin çıkar!', 3.8)
      if (e.yuruyor > 0.5 && (adimT += dt) > 0.17) { adimT = 0; ses.pat(null, e.tur.boy == 'buyuk' ? 1.5 : 0.8) }
    }
  }
  const yakin = ben && ben.durum == 'serbest' && o.evre == 'tasi' ? Math.max(0, 1 - Math.hypot(n.x - ben.esya.x, n.z - ben.esya.z) / 3.5) : 0
  muzik(o.evre == 'saklan' ? 0.34 : 0.23, o.sure < 20 ? 0.8 : ben?.durum == 'kucakta' ? 0.5 : yakin)
}
function boyut(): void { R.setSize(innerWidth, innerHeight, false); K.aspect = innerWidth / innerHeight; K.updateProjectionMatrix(); kam.ilk = true }
addEventListener('resize', boyut); boyut()
let top = 0, say = 0, sonK = 0, yavas = 0, pr = pr0
function dongu(s: number): void {
  requestAnimationFrame(dongu)
  const g = (s - sonK) / 1000; sonK = s
  if (document.hidden) return
  dt = Math.min(0.05, Math.max(0.001, g)); adim(); yan.ciz(R, S, K); R.render(S, K); top += g; say++
  if (top < 1) return
  const f = say / top
  if (P.has('olcu')) $('#olcu').textContent = `${Math.round(f)} kare/sn · ${kal}${yan.acik ? ' · yansıma' : ''} · ${pr.toFixed(2)}x · ${R.info.render.calls} çizim`
  ;(window as any).__f = f
  if (!P.has('sabit')) { yavas = f < 46 ? yavas + 1 : 0; if (yavas >= 3 && yan.acik) { yan.acik = false; yavas = 0 } else if (yavas >= 3 && pr > 0.7) { pr = Math.max(0.7, pr * 0.85); R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false); yavas = 0 } }
  top = 0; say = 0
}

// ---------- denetim araçları (yalnız ?kare ve ?denetim) ----------
function denetim(): void {
  const w = window as any, ilerle = (s: number): void => { for (let i = 0; i < Math.round(s * 60); i++) { dt = 1 / 60; adim() } }
  w.__o = { get kediNo() { return kediNo }, resimCek, ses, muzik, lobi, macBasla, sonrakiEl, get bag() { return bag }, get hakem() { return hakem }, get puan() { return puan }, basla, acilis, ilerle, elKur, T, K, S, R, kam, gorunum, nakG, ef, kayit, TUR, HUYLAR, gorur, BotNakliyeci, BotSaklanan, get el() { return el }, get ben() { return ben }, get mod() { return mod }, set hiz(v: number) { hizlan = v }, get hiz() { return hizlan } }
  w.__serit = (bas: number, ara: number, n: number, ko: number, ww: number, h: number, f?: (i: number) => void): string => {
    const c = document.createElement('canvas'); c.width = ko * ww; c.height = Math.ceil(n / ko) * h; const x = c.getContext('2d')!
    R.setPixelRatio(1); Object.defineProperty(window, 'innerWidth', { value: ww, configurable: true }); Object.defineProperty(window, 'innerHeight', { value: h, configurable: true }); boyut(); f?.(-1); ilerle(bas)
    for (let i = 0; i < n; i++) { if (i) ilerle(ara); f?.(i); K.updateMatrixWorld(); yan.ciz(R, S, K); R.render(S, K); x.drawImage(R.domElement, (i % ko) * ww, Math.floor(i / ko) * h) }
    return c.toDataURL('image/jpeg', 0.9)
  }
  w.__olc = (n: number, ww: number, h: number, p: number): string => {
    R.setPixelRatio(p); R.setSize(ww, h, false); K.aspect = ww / h; K.updateProjectionMatrix()
    const b = new Uint8Array(4), bir = (): void => { dt = 1 / 60; adim(); K.updateMatrixWorld(); yan.ciz(R, S, K); R.render(S, K); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b) }
    for (let i = 0; i < 10; i++) bir()
    const t = performance.now(); for (let i = 0; i < n; i++) bir()
    return JSON.stringify({ kal, mod, w: Math.round(ww * p), h: Math.round(h * p), ms: +((performance.now() - t) / n).toFixed(2), cizim: R.info.render.calls, ucgen: R.info.render.triangles })
  }
}
const filmik = (v: number): number => Math.min(1, (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14))
/** Resmi kadraja sığdırır ve çevresine koyu bir kenar çeker: beyaz eşya krem zeminde erimesin. */
function kenarla(c: HTMLCanvasElement, n: number): string {
  const px = c.getContext('2d')!.getImageData(0, 0, n, n).data; let x0 = n, x1 = 0, y0 = n, y1 = 0
  for (let i = 0; i < n * n; i++) if (px[i * 4 + 3]! > 20) { const x = i % n, y = Math.floor(i / n); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = (n - 10) / Math.max(w, h), W = w * o, H = h * o, X = (n - W) / 2, Y = (n - H) / 2, r = document.createElement('canvas'); r.width = r.height = n
  const g = r.getContext('2d')!; g.imageSmoothingQuality = 'high'
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; g.drawImage(c, x0, y0, w, h, X + Math.cos(a) * 2.6, Y + Math.sin(a) * 2.6, W, H) }
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#5a3418'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'source-over'; g.drawImage(c, x0, y0, w, h, X, Y, W, H); return r.toDataURL('image/webp', 0.88)
}
/** Liste ve albüm resimleri gerçek modelden çekilip dosyaya yazılır (ikon.mjs). */
function resimCek(): Record<string, string> {
  const resim: Record<string, string> = {}, n = 192, rt = new T.WebGLRenderTarget(n, n, { type: T.HalfFloatType, samples: 4 }), s = new T.Scene(), k = new T.PerspectiveCamera(26, 1, 0.05, 20), l = new T.DirectionalLight('#fff2dd', 5)
  s.environment = S.environment; s.environmentIntensity = 1.6; l.position.set(-2, 3, 3); s.add(l)
  const b = new Uint16Array(n * n * 4), c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d')!; R.setClearColor(0, 0)
  const L: [string, T.Object3D][] = TURLER.map(t => { const g = kalipler[TUR[t]!.gor[0]!]!.clone(true); g.visible = true; g.position.set(0, 0, 0); g.traverse(o => { if (o.name == 'golge') o.visible = false }); g.rotation.y = -0.45; return [t, g] })
  CIFTLER.forEach((_, i) => { const g = new T.Group(); for (const y of [-1, 1]) { const a = ayakkabi(i); a.position.set(y * 0.075, 0, y * 0.04); a.rotation.y = 0.75 + y * 0.12; g.add(a) } L.push([`ayak-${i}`, g]) })
  for (const [t, g] of L) {
    s.add(g); g.updateMatrixWorld(true)
    const q = new T.Box3(); g.traverse(o => { if ((o as T.Mesh).isMesh && o.name != 'golge') q.expandByObject(o) })
    const m = q.getCenter(V()), y = V(0, 0.34, 1).normalize(), sag = V(1, 0, 0), ust = V().crossVectors(y, sag)
    let e = 0; for (const dx of [q.min.x, q.max.x]) for (const dy of [q.min.y, q.max.y]) for (const dz of [q.min.z, q.max.z]) { const p = V(dx, dy, dz).sub(m); e = Math.max(e, Math.abs(p.dot(sag)), Math.abs(p.dot(ust))) }
    k.position.copy(m).addScaledVector(y, (e * 1.02) / Math.tan((13 * Math.PI) / 180)); k.lookAt(m); k.updateMatrixWorld(); R.setRenderTarget(rt); R.clear(); R.render(s, k); R.readRenderTargetPixels(rt, 0, 0, n, n, b)
    const d = x.createImageData(n, n)
    for (let i = 0; i < n * n; i++) { const j = ((n - 1 - Math.floor(i / n)) * n + (i % n)) * 4, al = Math.min(1, T.DataUtils.fromHalfFloat(b[j + 3]!)); for (let r = 0; r < 3; r++) { const v = T.DataUtils.fromHalfFloat(b[j + r]!) / Math.max(0.01, al); d.data[i * 4 + r] = 255 * Math.pow(filmik(v * 0.5), 1 / 2.2) } d.data[i * 4 + 3] = 255 * al }
    x.putImageData(d, 0, 0); resim[t] = kenarla(c, n); s.remove(g)
  }
  R.setRenderTarget(null); R.setClearColor(0, 1); rt.dispose(); return resim
}

async function ac(): Promise<void> {
  await MeshoptDecoder.ready; await kur(); await Promise.all(bekleyen)
  if (kal == 'dusuk') { for (const g of [...Object.values(kalipler), adam as T.Group]) g.traverse(o => { o.castShadow = false }); R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true } // zayıf cihaz: pencere gölgesi bir kez çizilir
  for (const s of SABITLER) { const g = kalipler[s.model]!.clone(true); g.visible = true; g.position.set(s.x, 0, s.z); g.rotation.y = s.yon; g.traverse(o => { if (o.name == 'golge') yan.gizle.push(o) }); S.add(g); const b = new T.Box3(); kalipler[s.model]!.traverse(o => { if ((o as T.Mesh).isMesh && o.name != 'golge') b.expandByObject(o) }); sabitG.push({ kok: g, solan: new Solan(true), x: s.x, z: s.z, yon: s.yon, hx: (b.max.x - b.min.x) / 2, hz: (b.max.z - b.min.z) / 2, ust: b.max.y }) }
  nakG = new NakliyeciGorunum(adam, G, Y); ef = new Efekt(); lamba = new Lamba(); nakG.fenerTak(lamba.fener); acilis()
  const r = P.get('rol') as Rol | null, oda = (P.get('oda') ?? '').toUpperCase()
  if (/^[A-Z0-9]{4}$/.test(oda)) lobi(oda); else if (r) basla(r)
  for (let i = 0; i < +(P.get('t') ?? 0) * 60; i++) { dt = 1 / 60; adim() }
  kam.ilk = true; dt = 0.016; adim()
  const a = duvarOn.visible, b = disi.visible; duvarOn.visible = disi.visible = true; await R.compileAsync(S, K); duvarOn.visible = a; disi.visible = b
  $('#yukle').classList.add('bitti'); if (P.has('kare') || P.has('denetim')) denetim()
  ;(window as any).__hazir = 1
  void solanHazirla(R, S, K, [...Object.values(kalipler), adam as T.Group, ...kediG.map(k => k.kok), duvarOn, disi], yan.acik ? yan.h : null)
  if (P.has('kare')) { yan.ciz(R, S, K); R.render(S, K) } else requestAnimationFrame(x => { sonK = x; dongu(x) })
}
ac().catch(e => { console.error(e); $('#hata').textContent = 'Sahne açılamadı: ' + (e as Error).message })
void AY

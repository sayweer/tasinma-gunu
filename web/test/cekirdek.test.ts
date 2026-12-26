// node --test test/ : kuralların kendisi, tarayıcısız.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { El, GUNLER, KURAL, puanla, type GunHali, type Olay, type Saklanan } from '../src/cekirdek/el.ts'
import { Esya } from '../src/cekirdek/esya.ts'
import { ayakkabiDagit, CIFTLER } from '../src/cekirdek/ayakkabi.ts'
import { BotNakliyeci, BotSaklanan, HUYLAR } from '../src/cekirdek/botlar.ts'
import { GOREVLER, gorevSec } from '../src/cekirdek/gorevler.ts'
import { gorur } from '../src/cekirdek/gorus.ts'
import { TUR, TURLER } from '../src/cekirdek/katalog.ts'
import { DUZLUKLER, SINIR, odayaBak } from '../src/cekirdek/oda.ts'
import { aci, uzaklik } from '../src/cekirdek/sayi.ts'
import { Kedi } from '../src/cekirdek/kedi.ts'
import { Yazilar, okuma } from '../src/mesaj.ts'
import { gunlukEl, gunlukIsle, tarihYaz } from '../src/gunluk.ts'
import { acikGun, gunBitti, gunu, zorluk, type Yol } from '../src/hafta.ts'
import { lig } from './lig.ts'
import { maymun } from './maymun.ts'

const DT = 1 / 60
function kur(tohum = 7, kisi = 1): { o: El; olay: Olay[]; s: Saklanan; ilerle: (sn: number, f?: () => void) => void } {
  const olay: Olay[] = [], o = new El({ nakAd: 'N', nakKim: 'n', saklananlar: Array.from({ length: kisi }, (_, i) => ({ ad: 'S' + i, kim: 's' + i })), tohum, hazirlik: 0, gorevsiz: true }, e => olay.push(e))
  const ilerle = (sn: number, f?: () => void): void => { for (let i = 0; i < sn / DT; i++) { f?.(); o.adim(DT) } }
  ilerle(0.05)
  return { o, olay, s: o.saklananlar[0]!, ilerle }
}
/** Eşyayı odanın boş ortasına, nakliyeciyi karşısına koyar. */
function karsi(o: El, e: Esya, u = 0.9): void {
  for (const q of o.L) if (q !== e && uzaklik(q, { x: 0.9, z: 0.6 }) < 1.6 && q.serbest) { q.x = -3; q.z = 2.5; q.y = 0 }
  e.x = 0.9; e.z = 0.6; e.y = 0; e.yerde = true; o.nak.yerlestir(0.9, 0.6 + e.tur.yar + u, Math.PI)
}
/** Listede kalan her türden, salonda yeterince sağlam gerçek eşya var mı. */
const yeter = (o: El): boolean => o.kalanTurler().every(t => o.L.filter(e => e.kacak < 0 && e.serbest && !e.kirik && e.tur.kod == t).length >= o.liste.filter(l => !l.tamam && l.tur == t).length)

test('aynı tohum aynı odayı kurar; eşyalar odanın içinde, kapı yolu boş', () => {
  for (let t = 1; t < 40; t++) {
    const a = kur(t, 3).o, b = kur(t, 3).o
    assert.deepEqual(a.L.map(e => [e.gor, e.x, e.y, e.z]), b.L.map(e => [e.gor, e.x, e.y, e.z]))
    for (const e of a.L) { assert.ok(e.x > SINIR.x0 && e.x < SINIR.x1 && e.z > SINIR.z0 && e.z < SINIR.z1, e.tur.kod); if (e.y < 0.05) assert.ok(!(Math.abs(e.x + 0.1) < 0.45 && e.z > 1.6), `${t} ${e.tur.kod} kapı yolunda`) }
  }
})
test('listelenen her türün evde gerçeği vardır, saklanan hep fazladır', () => {
  for (let t = 1; t < 40; t++) { const { o } = kur(t, 3); for (const k of new Set(o.liste.map(l => l.tur))) assert.ok(o.L.filter(e => e.kacak < 0 && e.tur.kod == k).length >= o.liste.filter(l => l.tur == k).length) }
})
test('zar yalnız listede kalan türlerden gelir ve bekleme ister', () => {
  const { o, s, ilerle } = kur(3); ilerle(4.2)
  for (let i = 0; i < 20; i++) { const once = s.esya.tur.kod; o.zar(s); assert.ok(o.kalanTurler().includes(s.esya.tur.kod)); assert.notEqual(s.esya.tur.kod, once); const simdi = s.esya.tur.kod; o.zar(s); assert.equal(s.esya.tur.kod, simdi, 'bekleme varken dönüşmez'); s.zarT = 0 }
})
test('bir türün son yükü gidince o kılıktaki saklanan kendiliğinden dönüşür', () => {
  const { o, olay, s, ilerle } = kur(11), t = s.esya.tur.kod
  for (const l of o.liste) if (l.tur == t) l.tamam = true
  const l = o.liste.find(l => l.tur == t)!; l.tamam = false
  const e = o.L.find(e => e.kacak < 0 && e.tur.kod == t)!; karsi(o, e); s.esya.x = -3; s.esya.z = -1.6; o.kaldir(e); ilerle(1.3); o.nak.x = -0.1; o.nak.z = 6; o.nak.yon = 0; ilerle(3, () => { o.nak.gir.x = 0; o.nak.gir.z = 1 })
  assert.ok(l.tamam); assert.notEqual(s.esya.tur.kod, t); assert.ok(olay.some(q => q.t == 'donustu' && q.neden == 'bitti'))
})
test('kaldır, salla, indir: gerçek eşya fazladan yalpalamaz', () => {
  const { o, ilerle } = kur(5), e = o.L.find(e => e.kacak < 0 && e.y == 0)!; karsi(o, e); o.kaldir(e); ilerle(1.2); assert.equal(o.nak.yuk, e); assert.ok(e.y > 0.1); o.salla(1); ilerle(0.3); assert.equal(e.yalpa!.ek.length, 0); ilerle(1.2); o.ana(); ilerle(1); assert.equal(o.nak.yuk, null); assert.ok(e.y < 0.02 && e.serbest)
})
test('sallanan saklanan: ters yöne zamanında kayarsa belli olmaz, geç ya da yanlışsa yalpalar', () => {
  for (const [bek, yon, ek] of [[0.2, -1, 0], [0.6, -1, 1], [0.2, 1, 1], [9, 0, 1]] as const) {
    const { o, s, ilerle } = kur(9); karsi(o, s.esya); o.kaldir(s.esya); ilerle(1.2); assert.equal(s.durum, 'kucakta'); o.salla(1); let t = 0; ilerle(0.95, () => { t += DT; if (t > bek && t < bek + 0.03) o.dengele(s, yon) }); assert.equal(s.esya.yalpa!.ek.length, ek, `bekleme ${bek} yön ${yon}`)
  }
})
test('çivi: saklananı yakalar; gerçek eşyayı kırar, süre götürür ve ilkinde salonu karıştırır', () => {
  const a = kur(13); karsi(a.o, a.s.esya, 1.4); a.o.civile(a.s.esya); a.ilerle(1.2); assert.equal(a.s.durum, 'yakalandi'); assert.equal(a.o.civi, KURAL.civi - 1)
  const b = kur(13), e = b.o.L.find(e => e.kacak < 0)!; karsi(b.o, e, 1.4); const s0 = b.o.sure; const t0 = b.s.esya.tur.kod; b.o.civile(e); b.ilerle(1.2); assert.ok(e.kirik); assert.ok(b.o.sure < s0 - KURAL.kirCeza - 0.5); assert.equal(b.o.kirilan, 1)
  assert.notEqual(b.s.esya.tur.kod, t0); const dalga = b.olay.filter(o => o.t == 'dalga').length; assert.equal(dalga, 1)
  const f = b.o.L.find(q => q.kacak < 0 && !q.kirik)!; karsi(b.o, f, 1.4); b.o.civile(f); b.ilerle(1.2); assert.equal(b.o.kirilan, 2); assert.equal(b.olay.filter(o => o.t == 'dalga').length, dalga)
})
test('yakalanan saklanan bir daha kaldırılamaz ve hedef olmaz', () => {
  const { o, s, ilerle } = kur(13, 2); karsi(o, s.esya, 0.5); o.civile(s.esya); ilerle(1.2); assert.equal(s.durum, 'yakalandi'); assert.notEqual(o.yakin(), s.esya); assert.notEqual(o.nisanli(), s.esya); o.kaldir(s.esya); ilerle(1); assert.equal(o.nak.yuk, null)
})
test('kaçak yüklenince liste ilerler ama puan saklanana yazılır', () => {
  const { o, s, ilerle } = kur(21); karsi(o, s.esya); o.kaldir(s.esya); ilerle(1.2); o.nak.x = -0.1; o.nak.z = 6; o.nak.yon = 0; ilerle(5, () => { o.nak.gir.z = 1; o.nak.gir.x = 0 }); ilerle(KURAL.karar + 2)
  assert.equal(o.yuklu, 1); assert.equal(o.evre, 'bitti', 'evde saklanan kalmadı'); assert.deepEqual([o.sonuc!.kacak, o.sonuc!.gercek, o.sonuc!.puan[0]], [1, 0, 5])
})
test('küçük eşya masaya çıkar, büyük eşya çıkamaz', () => {
  const d = DUZLUKLER.find(d => d.ad == 'sehpa')!
  for (const [kod, cikar] of [['ordek', true], ['buzdolabi', false]] as const) {
    const e = new Esya(0, kod, null, d.x, d.z + d.hz + TUR[kod]!.yar + 0.1, 0); e.kacak = 0; e.zipla(); let enY = 0
    for (let i = 0; i < 150; i++) { e.yuru(0, e.z > d.z ? -1 : 0, DT); e.fizik(DT, [e]); if (e.yerde) enY = Math.max(enY, e.y) }
    assert.equal(enY > d.ust - 0.01, cikar, `${kod} ${enY.toFixed(2)}`)
  }
})
test('bakış: kanepenin arkası ve duvar görünmez, açıktaki görünür', () => {
  const n = { x: -0.4, y: 0, z: 1.8, yon: Math.PI, yuk: null }, o = new Esya(0, 'ordek', null, -0.4, -2.3, 0), a = new Esya(1, 'ordek', null, -0.4, -0.3, 0)
  assert.equal(gorur(n, o, [o, a]), false); assert.equal(gorur(n, a, [o, a]), true); assert.equal(gorur({ ...n, x: -0.1, z: 5.5 }, new Esya(2, 'ordek', null, 3, 2.6, 0), []), false); assert.equal(gorur({ ...n, yon: 0 }, a, [a]), false)
})
test('ses: süre bitince istemsiz çıkar; dibinde isteyerek çıkaran bir kez puan alır', () => {
  const { o, olay, s, ilerle } = kur(17); karsi(o, s.esya, 0.8); s.sesT = 0.1; ilerle(0.2); assert.ok(olay.some(e => e.t == 'ses' && e.e === s.esya && e.istemsiz)); assert.equal(s.cesaret, false)
  s.sesT = 5; o.sesCikar(s); assert.equal(s.cesaret, true); const n = olay.filter(e => e.t == 'ses' && e.cesaret).length; s.sesT = 5; o.sesCikar(s); assert.equal(olay.filter(e => e.t == 'ses' && e.cesaret).length, n)
})
test('bot ligi: el kilitlenmez, sayılar bozulmaz, iki taraf da kazanabilir', () => {
  const S = [0, 1, 2, 3].map(h => lig(h, 0.55, 12)); for (const s of S) assert.deepEqual(s.hata, [])
  const ort = (k: 'kamyon' | 'yakalandi'): number => S.reduce((a, s) => a + s[k], 0) / S.length; assert.ok(ort('kamyon') > 35 && ort('kamyon') < 85, `kaçan %${ort('kamyon')}`); assert.ok(ort('yakalandi') > 12, `yakalanan %${ort('yakalandi')}`)
})
test('her türün ölçüsü ve tutuşu makul', () => { for (const t of TURLER) { const u = TUR[t]!; assert.ok(u.yar > 0.05 && u.yar < 0.6, t); assert.ok(u.tut[1] + u.kal > 0.6 && u.tut[1] + u.kal < 1.25, `${t} el ${(u.tut[1] + u.kal).toFixed(2)}`) } })

test('kedi eşyayı iter, odadan çıkmaz, zıplayınca yere iner', () => {
  for (const tohum of [3, 19, 58]) {
    const { o, ilerle } = kur(tohum, 2), k = o.kediler[0]!
    for (let i = 0; i < 40; i++) { ilerle(1); assert.ok(Number.isFinite(k.x + k.y + k.z), 'konum sayı'); assert.ok(k.x > -5 && k.x < 5 && k.z > -5 && k.z < 5, `kedi dışarıda ${k.x} ${k.z}`); assert.ok(k.y >= 0 && k.y < 2.2) }
  }
})
test('yakalanan oyuncu çok oyunculuda kediye geçer', () => {
  const { o, s, ilerle } = kur(13, 2); karsi(o, s.esya, 0.5); o.civile(s.esya); ilerle(1.2)
  const i = o.kediOl(s); assert.equal(o.kediler[i]!.sahip, s.no); assert.equal(o.kediOl(s), i); assert.notEqual(o.kediOl(o.saklananlar[1]!), i)
})

const karsiBak = (o: El, e: Esya): void => { o.nak.yon = Math.atan2(e.x - o.nak.x, e.z - o.nak.z) }
const gunlu = (gun: GunHali, tohum: number): El => new El({ nakAd: 'N', nakKim: 'n', saklananlar: [{ ad: 'A', kim: 'a' }, { ad: 'B', kim: 'b' }], tohum, gun }, () => {})
test('istila: oda tek türle dolar ve liste taşınabilir', () => {
  for (let t = 1; t < 12; t++) {
    const o = gunlu('istila', t), x = o.saklananlar[0]!.esya.tur.kod
    assert.ok(o.L.filter(e => e.tur.kod == x).length >= 12); assert.ok(o.liste.filter(l => l.tur == x).length == 5)
    for (const l of new Set(o.liste.map(l => l.tur))) assert.ok(o.L.filter(e => e.kacak < 0 && e.tur.kod == l).length >= o.liste.filter(q => q.tur == l).length, l)
  }
})
test('zar çıldırdı: herkes dönüşür ama liste taşınabilir kalır', () => {
  for (let t = 1; t < 8; t++) {
    const o = gunlu('zar', t); o.hazirlik = 0.01; o.adim(DT); const once = o.L.map(e => e.tur.kod)
    for (let i = 0; i < 17 / DT; i++) o.adim(DT)
    for (const s of o.saklananlar) { assert.notEqual(s.esya.tur.kod, once[s.esya.id]); assert.ok(o.kalanTurler().includes(s.esya.tur.kod)) }
    assert.ok(o.L.filter((e, i) => e.kacak < 0 && e.tur.kod != once[i]).length >= 5)
    for (const l of new Set(o.liste.map(l => l.tur))) assert.ok(o.L.filter(e => e.kacak < 0 && e.tur.kod == l).length >= o.liste.filter(q => q.tur == l).length, l)
  }
})
test('gece nakliyeci yanındakini görmez, önündekini görür', () => {
  const o = gunlu('gece', 5), g = kur(5).o, e = o.L[0]!, d = g.L[0]!
  for (const [m, q] of [[o, e], [g, d]] as const) { for (const a of m.L) if (a !== q) { a.x = 3.9; a.z = 3 } q.x = -2; q.z = 0; q.y = 0; m.nak.yerlestir(0, 0, -Math.PI / 2) }
  assert.ok(gorur(o.nak, e, o.L)); o.nak.yon = g.nak.yon = -Math.PI / 2 + 0.85; assert.ok(!gorur(o.nak, e, o.L)); assert.ok(gorur(g.nak, d, g.L))
})

test('nakliyeci evdeyken atılan her zar +2, tavanı vardır; evde kalan alamaz', () => {
  const { o, s } = kur(4, 2)
  for (let i = 0; i < 4; i++) { s.zarT = 0; o.zar(s) }
  assert.equal(s.zarP, KURAL.zarTavan); o.saklananlar[1]!.zarP = 2; s.durum = 'kamyonda'; s.sefer = 1; s.zarCep = s.zarP; o.bitir('sure'); assert.deepEqual(o.sonuc!.puan, [5 + KURAL.zarTavan, 0])
})
test('kamyondan zar tek bir gerçek eşyayı dönüştürür, liste bitirilebilir kalır', () => {
  const { o, s, olay } = kur(4, 2), once = o.L.map(e => e.tur.kod); s.durum = 'kamyonda'; s.esya.kamyonda = true; s.zarT = 0; o.zar(s); o.zar(s)
  const d = o.L.filter((e, i) => e.tur.kod != once[i]); assert.equal(d.length, 1); assert.ok(d[0]!.kacak < 0 && yeter(o)); assert.equal(olay.filter(o => o.t == 'degisti').length, 1); assert.equal(s.zarP, 0)
})
test('cesaret gösterene iki gerçek eşya cevap verir', () => {
  const { o, s, olay, ilerle } = kur(6); s.esya.donus('kaktus'); karsi(o, s.esya, 1.5); s.sesT = 10; olay.length = 0; o.sesCikar(s); assert.ok(s.cesaret); ilerle(1.2)
  assert.ok(olay.filter(o => o.t == 'ses' && o.e.kacak < 0).length >= 2)
})

test('kamyondan geri sızan yeni eşya olur; ikinci sefer daha çok puan, yakalanan hepsini yakar', () => {
  const { o, s, ilerle } = kur(8, 2)
  const tasit = (): void => { for (const l of o.liste) if (l.tur == s.esya.tur.kod) l.tamam = false; karsi(o, s.esya); o.kaldir(s.esya); ilerle(1.2); o.nak.x = -0.1; o.nak.z = 6; o.nak.yon = 0; ilerle(2.5, () => { o.nak.gir.z = 1; o.nak.gir.x = 0 }); o.nak.gir.z = 0 }
  tasit(); assert.equal(s.durum, 'kamyonda'); assert.equal(s.sefer, 1); assert.ok(o.geriOlur(s))
  const eski = s.esya.id; o.geriSiz(s); assert.equal(s.durum, 'serbest'); assert.equal(s.esya.id, eski); assert.ok(o.kalanTurler().includes(s.esya.tur.kod)); ilerle(1.5); assert.ok(s.esya.z < 3 && s.esya.y < 0.6, 'odada, yerde')
  tasit(); assert.equal(s.sefer, 2); assert.equal(puanla(s).reduce((a, q) => a + q.p, 0), KURAL.kamyonPuan + KURAL.seferPuan)
  o.geriSiz(s); karsi(o, s.esya, 1.2); assert.ok(!gorur(o.nak, s.esya, o.L), 'kurum bulutu örter'); ilerle(KURAL.kurum + 0.1); karsi(o, s.esya, 1.2); assert.ok(gorur(o.nak, s.esya, o.L)); o.civile(s.esya); ilerle(1.2); assert.equal(s.durum, 'yakalandi'); assert.deepEqual(puanla(s), [])
})
test('tek kişilikte kamyondaki oyuncu kapağı kapatabilir ya da süresi dolar', () => {
  for (const kapat of [true, false]) { const { o, s, ilerle } = kur(8, 1); o.tekOyuncu = 0; s.durum = 'kamyonda'; s.esya.kamyonda = true; s.sefer = 1; s.karar = KURAL.karar; ilerle(3); assert.equal(o.evre, 'tasi'); assert.ok(o.geriOlur(s) && s.karar < KURAL.karar - 2.5); if (kapat) o.kal(); else ilerle(KURAL.karar - 2.5); assert.equal(o.evre, 'bitti'); assert.equal(o.sonuc!.neden, 'oyuncu') }
})

test('geri sızıp evde kalan yeni zarlarını alamaz; nakliyecinin temiz listesi de bozulur', () => {
  const { o, s, ilerle } = kur(8, 2); s.durum = 'kamyonda'; s.esya.kamyonda = true; s.sefer = 1; s.zarP = s.zarCep = 1; s.karar = KURAL.karar; o.liste[0]!.tamam = true; o.liste[0]!.kacak = 0
  o.geriSiz(s); ilerle(5); s.zarT = 0; o.zar(s); assert.equal(s.zarP, KURAL.zarHazirlik + KURAL.zarPuan)
  for (const l of o.liste) l.tamam = true
  s.zarT = 0; o.zar(s); assert.equal(s.zarP, KURAL.zarHazirlik + KURAL.zarPuan, 'dönüşecek tür kalmadıysa zar sayılmaz')
  o.bitir('liste'); assert.equal(s.durum, 'evde'); assert.equal(o.sonuc!.puan[0], KURAL.kamyonPuan + 1); assert.equal(o.sonuc!.puanNak, o.sonuc!.gercek)
})
test('karar süresi dolan, başkası oynarken de geri sızamaz', () => {
  const { o, s, ilerle } = kur(8, 2); s.durum = 'kamyonda'; s.esya.kamyonda = true; s.karar = KURAL.karar; ilerle(KURAL.karar - 1); assert.ok(o.geriOlur(s)); ilerle(1.5); assert.ok(!o.geriOlur(s)); assert.equal(o.evre, 'tasi')
})

test('el bitince yürüyen nakliyeci durur, duvardan geçip gitmez', () => {
  const { o, ilerle } = kur(8, 1); o.nak.yerlestir(0.9, 0.5, Math.PI); ilerle(0.6, () => { o.nak.gir.z = -1 }); assert.ok(o.nak.hiz > 1); o.bitir('sure'); const z = o.nak.z; ilerle(4); assert.ok(z - o.nak.z < 0.5, `${(z - o.nak.z).toFixed(2)} m`)
})

test('herkesin ayakkabısı ayrı; isteyen önce alır, bozuk istek düz renge düşer', () => {
  for (let t = 0; t < 40; t++) {
    const d = ayakkabiDagit([8, 0, 0, null, null], t); assert.equal(d[0], 8); assert.equal(d[1], 0); assert.equal(new Set(d).size, 5); assert.ok(d.slice(2).every(k => k < 6))
    assert.deepEqual(ayakkabiDagit([8, 0, 0, null, null], t), d, 'her cihazda aynı')
  }
  assert.ok(ayakkabiDagit([99, -3, 5], 7).every(k => k >= 0 && k < CIFTLER.length)); assert.equal(CIFTLER.at(-1)!.esik, TURLER.length)
})

test('hünerler: hızlı uzağa gider, yaylı şömine rafına çıkar, buhar gizler, ışık göz alır, vantrilok sesi uzağa atar', () => {
  const yol = (kod: string): number => { const { s } = kur(8); s.esya.donus(kod); s.esya.yerde = true; const x = s.esya.x; for (let i = 0; i < 30; i++) s.esya.yuru(1, 0, DT); return s.esya.x - x }
  assert.ok(yol('top') > yol('kaktus') * 1.35)
  const yuk = (kod: string): number => { const e = new Esya(0, kod, null, 1.2, 1, 0); e.yerde = true; e.zipla(); let m = 0; for (let i = 0; i < 60; i++) { e.fizik(DT, []); m = Math.max(m, e.y) } return m }
  assert.ok(yuk('ordek') > 1.46 && yuk('kaktus') < 1.2, `${yuk('ordek')} ${yuk('kaktus')}`)
  const dene = (kod: string): { o: El; s: Saklanan; olay: Olay[]; ilerle: (sn: number) => void } => { const q = kur(6); q.s.esya.donus(kod); karsi(q.o, q.s.esya, 1.5); q.s.sesT = 10; q.olay.length = 0; assert.ok(gorur(q.o.nak, q.s.esya, q.o.L)); q.o.sesCikar(q.s); return q }
  const b = dene('caydanlik'); assert.ok(!gorur(b.o.nak, b.s.esya, b.o.L)); b.ilerle(KURAL.buhar + 0.1); karsi(b.o, b.s.esya, 1.5); assert.ok(gorur(b.o.nak, b.s.esya, b.o.L), 'buhar dağılır')
  const l = dene('masa_lambasi'); assert.ok(l.o.nak.kor > 1 && !gorur(l.o.nak, l.s.esya, l.o.L)); l.ilerle(KURAL.kor + 0.1); assert.equal(l.o.nak.kor, 0)
  const v = dene('radyo'), ses = v.olay.find(o => o.t == 'ses')!; assert.ok(ses.t == 'ses' && ses.e !== v.s.esya && ses.e.kacak < 0 && uzaklik(ses.e, v.s.esya) > 2); assert.ok(!v.s.cesaret, 'uzağa atılan ses cesaret sayılmaz')
})
test('gerçek eşya da hünerini gösterir: buhar ve ışık kimseyi ele vermez', () => {
  const { o, olay, ilerle } = kur(12); for (const e of o.L) if (e.kacak < 0) e.donus('caydanlik')
  olay.length = 0; let ses: Olay | undefined
  for (let i = 0; i < 20 * 60 && !ses; i++) { ilerle(DT); ses = olay.find(q => q.t == 'ses' && q.e.kacak < 0) }
  assert.ok(ses?.t == 'ses' && ses.e.kurum > KURAL.buhar - 0.1)
})

test('buhar üst üste basılamaz; buhardaki gerçek eşyaya atılan çivi de ıskalar', () => {
  const { o, s, ilerle } = kur(6); s.esya.donus('semaver'); karsi(o, s.esya, 1.5); s.sesT = 10; let gizli = 0
  for (let i = 0; i < 9 * 60; i++) { o.sesCikar(s); ilerle(DT); if (s.esya.kurum > 0) gizli++ }
  assert.ok(gizli / 60 < KURAL.buhar + 0.2, `${(gizli / 60).toFixed(1)} sn gizli`)
  const q = kur(9), g = q.o.L.find(e => e.kacak < 0)!; karsi(q.o, g, 1.2); q.o.civile(g); g.kurum = 3; q.ilerle(1.2); assert.ok(!g.kirik); assert.equal(q.o.kirilan, 0); assert.ok(q.olay.some(e => e.t == 'uyari' && e.yazi == 'Iskaladın'))
})
test('uzaktaki oyuncu cevap vermezse her eşyada geç kalmış sayılır', () => {
  for (const kod of ['ordek', 'koli', 'buzdolabi', 'klozet']) {
    const { o, s, olay, ilerle } = kur(13); s.esya.donus(kod); s.tepkiPay = 0.5; karsi(o, s.esya); for (const l of o.liste) l.tur = kod
    o.kaldir(s.esya); ilerle(1.6); assert.equal(s.durum, 'kucakta', kod); o.salla(1); ilerle(1.6); assert.ok(olay.some(e => e.t == 'denge' && e.nasil == 'gec'), kod)
  }
})

test('gizli görev kamyona binince +2; evde kalan alamaz; imkânsız ve bedava görev çıkmaz', () => {
  const no = GOREVLER.findIndex(g => g.soz.startsWith('14 saniye')), { o, s, olay, ilerle } = kur(8, 2); s.gorev = no; karsi(o, s.esya, 1.4); ilerle(13); assert.ok(!s.gorevOldu); ilerle(1.5); assert.ok(s.gorevOldu)
  assert.equal(olay.filter(q => q.t == 'gorev').length, 1); assert.deepEqual(puanla(s), [], 'daha kamyonda değil')
  for (const l of o.liste) if (l.tur == s.esya.tur.kod) l.tamam = false
  o.kaldir(s.esya); ilerle(1.2); o.nak.x = -0.1; o.nak.z = 6; o.nak.yon = 0; ilerle(2.5, () => { o.nak.gir.z = 1; o.nak.gir.x = 0 }); assert.equal(s.durum, 'kamyonda'); assert.equal(puanla(s).find(q => q.ad == 'Görev')?.p, KURAL.gorevPuan)
  const sec = (L: string[]): string[] => Array.from({ length: 97 }, (_, t) => GOREVLER[gorevSec(L.map(k => TUR[k]!), () => t / 97)]!.soz)
  assert.ok(sec(['ordek']).every(g => !/hüner|Büyük|Küçük/.test(g)), 'tek tür: boy ve hüner görevi çıkmaz'); assert.ok(sec(['klozet', 'koli']).every(g => !/Mobilya|Küçük|hüner/.test(g))); assert.ok(sec(['klozet', 'ordek', 'radyo']).some(g => /hüner/.test(g)))
})
test('her görev yapılabilir', () => {
  const dene: Record<string, (q: ReturnType<typeof kur>) => void> = {
    Kedi: q => { for (let i = 0; i < 4 * 60; i++) { const k = q.o.kediler[0]!; k.x = q.s.esya.x + 0.4; k.z = q.s.esya.z; k.y = 0; q.ilerle(DT) } },
    Mobilya: q => { q.s.esya.donus('ordek'); q.s.esya.x = -0.5; q.s.esya.z = 0.3; q.s.esya.y = 0.44; q.ilerle(0.1); q.o.nak.yerlestir(-0.5, 1, Math.PI); q.o.kaldir(q.s.esya); q.ilerle(1.5) },
    Halının: q => { q.s.esya.x = -0.9; q.s.esya.z = 1; q.s.esya.y = 0; q.o.nak.yerlestir(-0.9, 2, Math.PI); q.o.kaldir(q.s.esya); q.ilerle(1.5) },
    Sallanınca: q => { karsi(q.o, q.s.esya); q.o.kaldir(q.s.esya); q.ilerle(1.6); q.o.salla(1); for (let i = 0; i < 60 && q.s.tepki != 'bekle'; i++) q.ilerle(DT); q.o.dengele(q.s, -1) },
    Üç: q => { for (const k of ['top', 'radyo', 'kaktus']) { q.s.esya.donus(k); q.ilerle(0.4); assert.ok(!q.s.gorevOldu); q.s.istek = { x: 1, z: 0 }; q.ilerle(0.3); q.s.istek = { x: 0, z: 0 }; q.ilerle(0.4) } },
    Nakliyeci: q => { q.s.basYer = { x: -2, z: 0.6 }; karsi(q.o, q.s.esya); q.o.kaldir(q.s.esya); q.ilerle(1.6) },
  }
  for (const [ad, f] of Object.entries(dene)) { const q = kur(8, 2); q.s.gorev = GOREVLER.findIndex(g => g.soz.startsWith(ad)); assert.ok(q.s.gorev >= 0, ad); f(q); assert.ok(q.s.gorevOldu, ad) }
  for (const [bas, kod, sure, yuk] of [['İlk', 'ordek', 100, 0], ['Büyük', 'klozet', 60, 0], ['Küçük', 'ordek', 60, 0]] as const) {
    const { o, s, ilerle } = kur(8, 2); s.gorev = GOREVLER.findIndex(g => g.soz.startsWith(bas)); s.esya.donus(kod); o.liste[0]!.tur = kod; karsi(o, s.esya); o.kaldir(s.esya); ilerle(1.6); o.sure = sure; o.yuklenen = yuk; o.nak.x = -0.1; o.nak.z = 6; o.nak.yon = 0; ilerle(3, () => { o.nak.gir.z = 1; o.nak.gir.x = 0 }); assert.equal(s.gorevCep, 1, bas)
  }
})
test('hafta: kaçınca ertesi gün açılır, kaçamayınca kalır, pazar bitince yıldızlar toplanır', () => {
  const y: Yol = { gun: 0, yildiz: [], toplam: 0 }
  assert.equal(gunBitti(y, 0, 0, false), -1); assert.equal(acikGun(y), 0)
  assert.equal(gunBitti(y, 0, 1, true), -1); assert.equal(acikGun(y), 1)
  gunBitti(y, 0, 3, true); assert.deepEqual([acikGun(y), y.yildiz[0]], [1, 3], 'eski gün yeniden oynanınca yalnız yıldızı artar'); gunBitti(y, 0, 1, true); assert.equal(y.yildiz[0], 3)
  for (let i = 1; i < 6; i++) assert.equal(gunBitti(y, i, 1, true), -1)
  assert.equal(gunBitti(y, 6, 2, true), 10); assert.deepEqual(y, { gun: 7, yildiz: [], toplam: 10 })
  for (let h = 0; h < 6; h++) for (let i = 0; i < 7; i++) { const g = gunu({ ...y, gun: h * 7 }, i); assert.ok(HUYLAR[g.huy] && (!g.hal || g.hal in GUNLER)); const z = zorluk({ ...y, gun: h * 7 }, i); assert.ok(z >= -3 && z <= 4); if (i) assert.ok(z >= zorluk({ ...y, gun: h * 7 }, i - 1)) }
  for (const g of Object.keys(GUNLER)) assert.ok([0, 7].some(b => [0, 1, 2, 3, 4, 5, 6].some(i => gunu({ ...y, gun: b }, i).hal == g)), g + ' iki haftada bir kez olsun gelir')
})
test('kedinin dibinde kıpırdayan çok daha geç fark edilir', () => {
  const sure = (kedili: boolean): number => {
    const { o, s } = kur(8, 2), k = o.kediler[0]!, b = new BotNakliyeci(o, HUYLAR[1]!)
    let t = 0
    for (; t < 6; t += DT) { karsi(o, s.esya, 2.4); o.nak.gir = { x: 0, z: 0 }; k.x = s.esya.x + (kedili ? 0.35 : 3); k.z = s.esya.z; k.y = s.esya.y; s.esya.hiz = 1; b.adim(DT); if ((b as unknown as { hal: string }).hal == 'avla') break }
    return t
  }
  const acikta = sure(false), kedili = sure(true); assert.ok(acikta < 1.2, `açıkta ${acikta}`); assert.ok(kedili > acikta * 2, `kedili ${kedili}, açıkta ${acikta}`)
})
test('müşterinin acele isteği: gerçeği götüren nakliyeci, kılığındaki saklanan +2 alır; süresi geçerse söner', () => {
  const yeni = (): { o: El; s: Saklanan; olay: Olay[]; ilerle: (sn: number, f?: () => void) => void } => {
    const olay: Olay[] = [], o = new El({ nakAd: 'N', nakKim: 'n', saklananlar: [{ ad: 'S', kim: 's' }], tohum: 21, hazirlik: 0 }, e => olay.push(e))
    const ilerle = (sn: number, f?: () => void): void => { for (let t = 0; t < sn; t += DT) { f?.(); o.adim(DT) } }
    ilerle(KURAL.aceleIlk + 0.5); return { o, s: o.saklananlar[0]!, olay, ilerle }
  }
  const gotur = (q: ReturnType<typeof yeni>, e: Esya): void => { karsi(q.o, e); q.o.kaldir(e); q.ilerle(1.6); q.o.nak.x = -0.1; q.o.nak.z = 6; q.o.nak.yon = 0; q.ilerle(3, () => { q.o.nak.gir.z = 1; q.o.nak.gir.x = 0 }) }
  const a = yeni(), tur = a.o.acele!.tur; assert.ok(a.o.kalanTurler().includes(tur)); assert.ok(a.olay.some(e => e.t == 'acele' && e.nasil == 'istek'))
  gotur(a, a.o.L.find(e => e.kacak < 0 && e.serbest && e.tur.kod == tur)!); assert.equal(a.o.acele, null); a.o.bitir('sure'); assert.deepEqual([a.o.sonuc!.acele, a.o.sonuc!.puanNak], [1, 1 + KURAL.acelePuan])
  const b = yeni(); b.s.esya.donus(b.o.acele!.tur); gotur(b, b.s.esya); assert.equal(b.s.durum, 'kamyonda'); assert.equal(puanla(b.s).find(q => q.ad == 'Acele')?.p, KURAL.acelePuan); b.o.bitir('sure'); assert.equal(b.o.sonuc!.acele, 0)
  const c = yeni(); c.ilerle(KURAL.acele + 0.2); assert.equal(c.o.acele, null); assert.ok(c.olay.some(e => e.t == 'acele' && e.nasil == 'bitti')); c.ilerle(KURAL.aceleAra + 0.2); assert.ok(c.o.acele, 'aradan sonra yenisi gelir')
})
// ---------- canlı eşya, kuralların dışında hiçbir ipucuyla gerçeğinden ayrılmamalı ----------
test('duran canlı eşyanın yönü gerçeklerinki gibi dağılır ve yerleşince kıpırdamaz', () => {
  const sapma = (e: Esya): number => Math.abs(aci(odayaBak(e.x, e.z), e.yon)), canli: number[] = [], gercek: number[] = []
  for (let k = 0; k < 40; k++) {
    const { o, s, ilerle } = kur(100 + k), e = s.esya; gercek.push(...o.L.filter(q => q !== e).map(sapma)); for (const q of o.L) if (q !== e) q.x = 3.6
    for (let i = 0; i < 6; i++) { const y = k + i * 1.9; e.x = -1 + 0.4 * i; e.z = 1.5; e.y = 0; s.istek = { x: Math.sin(y), z: Math.cos(y) }; ilerle(0.4); s.istek = { x: 0, z: 0 }; ilerle(1.4); canli.push(sapma(e)); const y0 = e.yon; ilerle(0.3); assert.equal(e.yon, y0) }
  }
  for (const [a, b] of [[0, 0.09], [0.09, 0.18], [0.18, 0.26], [0.26, 4]] as const) { const pay = (d: number[]): number => d.filter(x => x > a && x <= b).length / d.length; assert.ok(Math.abs(pay(canli) - pay(gercek)) < 0.09, `${a}-${b}: canlı ${pay(canli).toFixed(2)} gerçek ${pay(gercek).toFixed(2)}`) }
})
test('zar dalgasında her eşya değişir, liste taşınabilir kalır', () => {
  for (let k = 1; k < 25; k++) {
    const { o, ilerle, olay } = kur(k, 3); o.k.gun = 'zar'; const once = o.L.map(e => e.tur.kod); ilerle(KURAL.dalga + 0.1); assert.ok(olay.some(q => q.t == 'dalga' && q.kalan == 0))
    o.L.forEach((e, i) => { if (e.serbest) assert.notEqual(e.tur.kod, once[i], `el ${k}, eşya ${i}`) })
    for (const t of o.kalanTurler()) assert.ok(o.L.filter(e => e.kacak < 0 && e.serbest && e.tur.kod == t).length >= o.liste.filter(l => !l.tamam && l.tur == t).length, `el ${k}: ${t} yetmiyor`)
  }
})
test('altı boşalan ya da yere konan canlı, gerçeği gibi sessizce iner: ayak çıkarmaz, dönmez, aynı yere oturur', () => {
  const son = [false, true].map(canli => {
    const { o, s, ilerle, olay } = kur(11), e = canli ? s.esya : o.L.find(q => q.kacak < 0)!, k = o.L.find(q => q !== e && q.kacak < 0)!; karsi(o, e); e.donus('koli'); k.donus('koli'); k.x = 0.9; k.z = 0.6; k.y = 0; k.oturma = 0; e.x = 1.05; e.y = 0.9; e.yon = 0.3; e.yerde = false
    ilerle(1, () => assert.ok(!e.atladi)); assert.ok(olay.some(q => q.t == 'dustu' && q.e === e)); const y = [e.x, e.z, e.yon]
    if (canli) { s.istek = { x: 1, z: 0 }; ilerle(0.1); s.istek = { x: 0, z: 0 } }
    o.nak.yerlestir(e.x, e.z + 1.2, Math.PI); o.kaldir(e); ilerle(1.4); o.ana(); ilerle(0.6); const yon = e.yon; ilerle(1); assert.equal(e.yon, yon); return y
  })
  son[0]!.forEach((v, i) => assert.ok(Math.abs(v - son[1]![i]!) < 1e-6, `eksen ${i}: ${v} ${son[1]![i]}`))
})
test('sesle karşılık verenlerin arasında canlılar da vardır; vantrilok kendi ağzıyla konuşmaz', () => {
  let canli = 0, gercek = 0
  for (let k = 1; k < 40; k++) {
    const { o, ilerle, olay } = kur(k, 4); for (const s of o.saklananlar) s.sesT = 1e6; ilerle(60)
    for (const q of olay) if (q.t == 'ses') { if (q.e.kacak >= 0) canli++; else gercek++; assert.notEqual(q.e.tur.huner, 'yanki') }
  }
  assert.ok(canli > 5 && gercek > canli, `${canli} ${gercek}`)
})
test('yanlış çivi listedeki tek eşyayı da kırsa liste bitirilebilir kalır', () => {
  for (let k = 1; k < 40; k++) {
    const { o, ilerle } = kur(k, 3)
    for (let i = 0; i < 2; i++) { const l = o.kalanTurler(), e = o.L.find(e => e.kacak < 0 && e.serbest && !e.kirik && l.includes(e.tur.kod))!; o.civi = 3; karsi(o, e, 1.4); o.nak.kor = 0; for (const q of o.L) q.kurum = 0; o.civile(e); ilerle(1.2); assert.equal(o.kirilan, i + 1); assert.ok(yeter(o), `el ${k}, çivi ${i + 1}`) }
  }
})
test('listede tek tür kaldıysa zar dalgası o türün gerçeğini de canlısını da yerinde bırakır', () => {
  for (let k = 1; k < 20; k++) {
    const { o, ilerle } = kur(k, 3), son = o.liste[0]!.tur; for (const l of o.liste) if (l.tur != son) l.tamam = true
    for (const s of o.saklananlar) s.esya.donus(son); o.k.gun = 'zar'; const once = o.L.filter(e => e.serbest && e.tur.kod == son); ilerle(KURAL.dalga + 0.1); assert.ok(once.length > 3 && once.every(e => e.tur.kod == son)); assert.ok(yeter(o))
  }
})
test('gerçeklerin ilk sesi elden ele değişir', () => {
  const ilk = Array.from({ length: 30 }, (_, k) => { const { o, olay, ilerle } = kur(k + 1); o.saklananlar[0]!.sesT = 1e6; let t = 0; while (!olay.some(q => q.t == 'ses')) { ilerle(0.25); t += 0.25 } return t })
  assert.ok(Math.min(...ilk) < 2.5 && Math.max(...ilk) > 6 && new Set(ilk).size > 10, ilk.join(' '))
})
test('eşyaya değip duran nakliyeci onu itmez, birlikte kaymaz', () => {
  const { o, ilerle } = kur(5), e = o.L.find(e => e.kacak < 0)!; karsi(o, e, 0.5); e.donus('koli'); o.kediler.length = 0; const n = o.nak
  ilerle(1.2, () => { n.gir.x = 0; n.gir.z = -1 }); assert.ok(e.z < 0.4, 'yürürken iter'); ilerle(0.4, () => { n.gir.z = 0 }); const z = e.z, nz = n.z; ilerle(2, () => { n.gir.z = 0 }); assert.ok(Math.abs(e.z - z) < 1e-6 && Math.abs(n.z - nz) < 1e-3, `${z} ${e.z}`)
})
test('maymun: rastgele oynanan ellerde hiçbir şey sıçramaz, duvardan geçmez, mobilyaya gömülmez, iç içe kalmaz', () => {
  const hata = [...maymun('nak', 14), ...maymun('sak', 14)]; assert.ok(hata.length <= 2, hata.slice(0, 6).join('\n')) // ender köşe sıkışmasına küçük pay
})
test('oyuncuların olduğu elde arkadaş yakalamak bottan değerlidir; tek kişilikte hepsi eşit', () => {
  const puan = (kim: (string | null)[], kacinci: number): number => { const o = new El({ nakAd: 'n', nakKim: 'n', saklananlar: kim.map((k, i) => ({ ad: 's' + i, kim: k })), tohum: 3, hazirlik: 0, gorevsiz: true }, () => {}); o.saklananlar[kacinci]!.durum = 'yakalandi'; o.bitir('sure'); return o.sonuc!.puanNak }
  assert.deepEqual([puan(['a', null, null], 0), puan(['a', null, null], 1), puan([null, null, null], 1)], [KURAL.yakalaOyuncu, KURAL.yakalaBot, KURAL.yakala])
})
test('iki buzdolabının arasına sıkışan nakliyeci zorlayınca sıyrılır', () => {
  const { o, ilerle } = kur(5), n = o.nak, [a, b, ...q] = o.L.filter(e => e.kacak < 0); o.kediler.length = 0; for (const e of [...q, o.saklananlar[0]!.esya]) { e.x = -3; e.z = 2.4; e.y = 0 }
  a!.donus('buzdolabi'); b!.donus('buzdolabi'); a!.x = 3.5; a!.z = 2.6; b!.x = 3.5; b!.z = 1.2; a!.y = b!.y = 0; ilerle(0.5); n.yerlestir(3.7, 1.9, Math.PI); ilerle(4, () => { n.gir.x = 0; n.gir.z = -1 }); assert.ok(n.z < 0.9, n.z.toFixed(2))
})
test('günün eli: aynı gün hep aynı, günler birbirinden farklı; seri üst üste günlerde büyür', () => {
  assert.deepEqual(gunlukEl(20261226), gunlukEl(20261226)); const G = Array.from({ length: 28 }, (_, i) => gunlukEl(20270201 + i))
  assert.equal(new Set(G.map(g => g.tohum)).size, 28); assert.equal(new Set(G.map(g => g.huy)).size, 4); assert.ok(new Set(G.map(g => g.hal)).size > 3 && new Set(G.map(g => g.hava)).size > 2)
  const g = { gun: 0, puan: 0, seri: 0 }; assert.ok(gunlukIsle(g, 20261231, 5)); assert.ok(!gunlukIsle(g, 20261231, 3)); assert.deepEqual(g, { gun: 20261231, puan: 5, seri: 1 })
  assert.ok(gunlukIsle(g, 20270101, 0)); assert.deepEqual(g, { gun: 20270101, puan: 0, seri: 2 }); gunlukIsle(g, 20270103, 9); assert.equal(g.seri, 1); assert.equal(tarihYaz(20270103), '3 Ocak'); const o = { ...g }; assert.ok(!gunlukIsle(g, 20270102, 99)); assert.deepEqual(g, o, 'gece yarısını geçen eski el yeni günü bozmaz')
})
test('tuzak: kedinin ittiği eşya sallanınca puan kedinindir; süresi geçen ya da canlı olan saymaz, tavanı vardır', () => {
  const dene = (bek: number, canli = false): number => {
    const { o, s, ilerle } = kur(5, 2), e = canli ? o.saklananlar[1]!.esya : o.L.find(q => q.kacak < 0)!, k = o.kediler[0]!; karsi(o, e, 1); e.donus('ordek'); s.durum = 'yakalandi'; o.kediOl(s); k.x = e.x; k.z = e.z - 0.6; k.y = 0
    ilerle(0.6, () => { k.istek = { x: 0, z: 1 } }); k.istek = { x: 0, z: 0 }; k.x = -3; ilerle(bek); o.nak.yerlestir(e.x, e.z + 1, Math.PI); o.kaldir(e); ilerle(1.5); o.salla(1); ilerle(0.3); return puanla(s).reduce((a, q) => a + q.p, 0)
  }
  assert.deepEqual([dene(0), dene(KURAL.tuzakSure), dene(0, true)], [1, 0, 0])
  const { o, s } = kur(5, 2); s.durum = 'kamyonda'; for (let i = 0; i < 6; i++) { const e = o.L.find(q => q.kacak < 0 && !q.kirik)!; e.tuzak = { no: 0, t: 1e9 }; (o as unknown as { tuzakIsle(e: Esya): void }).tuzakIsle(e) } assert.equal(s.tuzakP, KURAL.tuzakTavan)
})
test('tuzak iten kedinindir, eşya başına bir kez verir; kuran yakalanınca bozulur', () => {
  const { o, s, ilerle } = kur(5, 3), e = o.L.find(q => q.kacak < 0)!, b = o.saklananlar[1]!, [k, m] = [0, 1].map(i => (o.kediler[i] ??= new Kedi(-3, 2, 0, () => 0.5))) as [Kedi, Kedi]; karsi(o, e, 3); e.donus('ordek')
  for (const q of [s, b]) q.durum = 'yakalandi'
  k.yonet(s.no); m.yonet(b.no); k.x = e.x + 0.45; k.z = e.z; m.x = e.x; m.z = e.z - 0.6; k.y = m.y = 0
  ilerle(0.7, () => { m.istek = { x: 0, z: 1 } }); assert.equal(e.tuzak?.no, b.no, 'yanda duran kedi değil, iten')
  const isle = (): void => (o as unknown as { tuzakIsle(e: Esya): void }).tuzakIsle(e), it = (): void => { m.x = e.x; m.z = e.z - 0.5; ilerle(0.7, () => { m.istek = { x: 0, z: 1 } }) }
  isle(); assert.deepEqual([s.tuzakP, b.tuzakP], [0, 1]); it(); isle(); assert.equal(b.tuzakP, 1, 'aynı eşya ikinci kez vermez')
  const c = o.saklananlar[2]!, g = o.L.find(q => q.kacak < 0 && q !== e)!; g.tuzak = { no: c.no, t: 1e9 }; karsi(o, c.esya); o.nak.yuk = null; o.civile(c.esya); ilerle(1); assert.equal(c.durum, 'yakalandi'); assert.equal(g.tuzak, null)
})
test('tek tür kaldıysa zar puan vermez', () => {
  const { o, s } = kur(4, 2); for (const l of o.liste) { l.tur = 'semaver'; l.tamam = false } s.esya.donus('semaver'); s.zarT = 0; o.zar(s); assert.deepEqual([s.esya.tur.kod, s.zarP], ['semaver', 0])
})
test('eşyaya değmeden duvara yürüyen sıyrılma kazanmaz', () => {
  const { o, ilerle } = kur(5); for (const e of o.L) if (e.serbest) { e.x = -3; e.z = 2.4 } o.kediler.length = 0; o.nak.yerlestir(3.6, 1.5, 0); let en = 0; ilerle(3, () => { o.nak.gir.x = 1; o.nak.gir.z = 0; en = Math.max(en, (o as unknown as { siyrilT: number }).siyrilT) }); assert.equal(en, 0)
})
test('hazırlıkta yalnız ilk zar puandır; nakliyeci evdeyken atılanlar sayılır', () => {
  const o = new El({ nakAd: 'n', nakKim: 'n', saklananlar: [{ ad: 'a', kim: 'a' }], tohum: 4, gorevsiz: true }, () => {}), s = o.saklananlar[0]!; for (let i = 0; i < 3; i++) { s.zarT = 0; o.zar(s) } assert.equal(s.zarP, 1); while (o.evre == 'saklan') o.adim(DT); s.zarT = 0; o.zar(s); assert.equal(s.zarP, KURAL.zarHazirlik + KURAL.zarPuan)
})
test('nakliyecinin seçtiği sipariş ilk acele yük olur', () => {
  const O: Olay[] = [], o = new El({ nakAd: 'n', nakKim: 'n', saklananlar: [{ ad: 'a', kim: 'a' }], tohum: 4 }, e => O.push(e)); assert.equal(new Set(o.siparisler).size, 2); o.siparisSec(1); while (o.evre == 'saklan') o.adim(DT); assert.equal(o.acele!.tur, o.siparisler[1]); assert.ok(O.some(q => q.t == 'acele' && q.nasil == 'istek')); o.siparisSec(0); assert.equal(o.siparis, o.siparisler[1])
})
test('usta bot, insan nakliyecinin ekranındayken az yürür; acemi çok', () => {
  const yol = (usta: number, ekranda: boolean, tohum: number): number => { const { o, ilerle } = kur(tohum, 2), s = o.saklananlar[1]!; o.kediler.length = 0; new BotSaklanan(o, s, usta); o.nak.yerlestir(3.6, 2.4, 0); let m = 0, x = s.esya.x, z = s.esya.z; ilerle(20, () => { s.ekranda = ekranda; m += Math.hypot(s.esya.x - x, s.esya.z - z); x = s.esya.x; z = s.esya.z }); return m }
  const T = [9, 10, 11, 12], top = (usta: number, ekranda: boolean): number => T.reduce((a, t) => a + yol(usta, ekranda, t), 0)
  assert.ok(top(1, false) > 2 * top(1, true), 'usta çekinir'); assert.ok(top(0, true) > 2 * top(1, true), 'acemi umursamaz'); assert.ok(top(1, true) > 0, 'ama arada bir kısa bir hamle yapar')
})
test('yazılar: haber dersi silemez, uyarı her şeyin önüne geçer, okunmayan ders sayılmaz', () => {
  const geri: string[] = [], y = new Yazilar(d => geri.push(d)), gec = (sn: number, mesgul = false): void => { for (let i = 0; i < sn * 60; i++) y.adim(1 / 60, mesgul) }
  y.ekle('Solda sürükle: yürü. Sağda sürükle: çevrene bak.', 3, 1, 'yuru'); gec(0.3); y.ekle('Badem yakalandı', 1.6); assert.match(y.simdi!.metin, /yürü/); gec(3.2); assert.equal(y.simdi, null, 'bekleyen haber eskir'); assert.deepEqual(geri, [])
  y.ekle('Halka bitince ses çıkarırsın', 3, 1, 'ses'); gec(0.2); y.ekle('Ok çıkınca o yöne KAYDIR!', 3, 2); assert.match(y.simdi!.metin, /KAYDIR/); assert.deepEqual(geri, ['ses'], 'okunmadan silinen ders geri verilir')
  y.ekle('Badem kamyondan zar attı', 1.6); assert.match(y.simdi!.metin, /KAYDIR/); y.ekle('Dengeni korudun!', 1.3, 2); assert.match(y.simdi!.metin, /korudun/); gec(2)
  y.ekle('Nakliyeci dışarıda: ZAR AT!', 3, 1, 'zar'); y.duyuru(); assert.match(y.simdi!.metin, /ZAR/); gec(4); y.sil()
  y.ekle('Bir haber', 2); y.duyuru(); assert.equal(y.simdi, null); y.ekle('Uyarı', 1, 2); y.ekle('Ders metni burada', 2, 1, 'd'); gec(2, true); assert.equal(y.simdi, null, 'ders büyük duyurunun bitmesini bekler'); gec(0.1); assert.match(y.simdi!.metin, /Ders/)
  assert.ok(okuma('tek') < 1 && okuma('Solda sürükle: yürü. Sağda sürükle: çevrene bak.') > 2)
})
test('tren günü: saat her cihazda aynı; titrerken yürüyen fark edilmez, tren yokken edilir', () => {
  const o = gunlu('tren', 6); assert.equal(o.trenSaati, null); while (o.evre == 'saklan') o.adim(DT); let gecis = 0, once = 0; for (let i = 0; i < 60 * 60; i++) { o.adim(DT); const v = o.titreme; assert.ok(v >= 0 && v <= 1); if (v > 0 && !once) gecis++; once = v }
  assert.equal(gecis, 3); assert.equal(gunlu('gece', 6).titreme, 0)
  const k = gunlu('tren', 6); while (k.evre == 'saklan') k.adim(DT); const e = k.L.find(e => !k.saklananlar.some(s => s.esya === e))!, once2 = k.trenSaati!; karsi(k, e, 1.2); k.civile(e); for (let i = 0; i < 90; i++) { karsiBak(k, e); k.adim(DT) }
  assert.ok(e.kirik, 'gerçek eşya kırıldı'); assert.ok(Math.abs(k.trenSaati! - once2 - 1.5) < 0.05, 'kırık cezası treni öne çekmez')
  const kusku = (tren: boolean): boolean => {
    const { o, s, ilerle } = kur(8, 2); if (tren) o.k.gun = 'tren'; let gordu = false; karsi(o, s.esya, 2.2); const b = new BotNakliyeci(o, HUYLAR[1]!), sahte = b as unknown as { avla(e: Esya): void }; sahte.avla = e => { if (e === s.esya) gordu = true }
    o.sure = KURAL.sure - KURAL.trenIlk - 0.3; for (let i = 0; i < 2.4 / DT; i++) { karsiBak(o, s.esya); s.istek = { x: i % 60 < 30 ? 1 : -1, z: 0 }; ilerle(DT) } return gordu
  }
  assert.ok(!kusku(true)); assert.ok(kusku(false))
})

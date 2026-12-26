// node test/insan.ts [hafta=1] [dur|hali|gez|nak] : insan tepkisiyle oynayan basit oyuncular haftanın her gününde ne yaşar?
// nak: nakliyeci rolü; üç oyuncu biçiminin yıldız dağılımı.
// dur: hiç kıpırdamaz. hali: saklanma süresinde halıya gidip durur (ipucunu anlayan yeni oyuncu). gez: sürekli dolaşır.
import { BotNakliyeci, BotSaklanan, HUYLAR, type Huy } from '../src/cekirdek/botlar.ts'
import { El, puanla, type Saklanan, type Sonuc } from '../src/cekirdek/el.ts'
import { tohumla } from '../src/cekirdek/sayi.ts'
import { GUN_SAYISI, gunu, zorluk } from '../src/hafta.ts'

const hafta = +(process.argv[2] ?? 1), tip = process.argv[3] ?? 'hali', EL = 60, DT = 1 / 30, r = tohumla(7)
if (tip == 'nak') nakliyeci(); else saklanan()

function saklanan(): void {
  for (let i = 0; i < GUN_SAYISI; i++) {
    const yol = { gun: (hafta - 1) * GUN_SAYISI + i, yildiz: [], toplam: 0 }, gun = gunu(yol, i), say = { kacti: 0, yakalandi: 0, evde: 0, puan: 0, salla: 0, tuttu: 0 }
    for (let k = 0; k < EL; k++) {
      let tepki: { t: number; yon: number } | null = null, ben: Saklanan
      const o: El = new El({ nakAd: 'b', nakKim: null, saklananlar: [{ ad: 'Sen', kim: 'ben' }, { ad: 'a', kim: null }, { ad: 'b', kim: null }], tohum: 31 + k * 7919 + i, zor: zorluk(yol, i), gorevsiz: hafta == 1 && i < 2, ...(gun.hal ? { gun: gun.hal } : {}) }, e => {
        if (e.t == 'salla' && e.e === ben.esya) say.salla++
        if (e.t == 'niyet' && e.e === ben.esya) tepki = { t: o.zaman + 0.46 + r() * 0.36, yon: r() < 0.12 ? e.yon : -e.yon } // oku görüp kaydırma süresi; %12 yanlış yön
        if (e.t == 'denge' && e.s === ben && e.nasil == 'iyi') say.tuttu++
      })
      ben = o.saklananlar[0]!; o.tekOyuncu = 0
      new BotNakliyeci(o, HUYLAR[gun.huy]!); for (const s of o.saklananlar.slice(1)) new BotSaklanan(o, s, 0.55)
      let hx = -0.4 + r() * 0.9, hz = 0.6 + r(), son = 0
      while (o.evre != 'bitti' && o.zaman < 170) {
        const e = ben.esya, t = tepki as { t: number; yon: number } | null; ben.istek = { x: 0, z: 0 }
        if (t && o.zaman >= t.t) { o.dengele(ben, t.yon); tepki = null }
        if (tip == 'gez' && o.zaman - son > 5) { hx = -3 + r() * 6; hz = -2 + r() * 4.4; son = o.zaman }
        const u = Math.hypot(hx - e.x, hz - e.z)
        if (ben.durum == 'serbest' && u > 0.15 && o.zaman > 2 && (tip == 'gez' || (tip == 'hali' && o.zaman < 14))) ben.istek = { x: (hx - e.x) / u, z: (hz - e.z) / u }
        if (ben.durum == 'kamyonda') o.kal()
        o.adim(DT)
      }
      if (ben.durum == 'kamyonda') say.kacti++; else if (ben.durum == 'yakalandi') say.yakalandi++; else say.evde++
      say.puan += puanla(ben).reduce((a, q) => a + q.p, 0)
    }
    const y = (n: number, b = EL): string => `%${Math.round((100 * n) / (b || 1))}`.padStart(4)
    console.log(gun.ad.padEnd(10), HUYLAR[gun.huy]!.kod.padEnd(8), (gun.hal ?? '').padEnd(7), 'kaçtı', y(say.kacti), ' yakalandı', y(say.yakalandi), ' evde', y(say.evde), ' puan', (say.puan / EL).toFixed(1), ' sallamayı tuttu', y(say.tuttu, say.salla))
  }
}
/** tasi: hiç sallamadan taşır. salla: elindekini bir kez sallar, belirgin yalpayı çiviler. dikkatli: sesi, yeri değişeni ve kıpırtıyı da kollar. Her karardan önce bakınırlar. */
function nakliyeci(): void {
  const B = HUYLAR[0]!, TIP: Huy[] = [
    { ...B, kod: 'tasi', hiz: 0.85, salla: 0, tekrar: 0, kulak: 0, bellek: 0, pusu: 0, esik: 9 },
    { ...B, kod: 'salla', hiz: 0.88, salla: 0.9, tekrar: 0.15, kulak: 0.3, bellek: 0.3, pusu: 0, esik: 0.9 },
    { ...B, kod: 'dikkatli', hiz: 0.94, salla: 0.9, tekrar: 0.3, kulak: 0.7, bellek: 0.7, pusu: 0.1, esik: 0.6 },
  ]
  for (const huy of TIP) for (const usta of [0, 3, 6]) {
    const S: Sonuc[] = []
    for (let k = 0; k < EL; k++) {
      const o = new El({ nakAd: 'b', nakKim: null, saklananlar: ['a', 'b', 'c'].map(ad => ({ ad, kim: null })), tohum: 77 + k * 7919 }, () => {}), bot = new BotNakliyeci(o, huy), asil = bot.adim.bind(bot); let bek = 0, bostu = true
      for (const s of o.saklananlar) new BotSaklanan(o, s, 0.35 + 0.1 * usta)
      bot.adim = dt => { const bos = !o.nak.yuk && !o.nak.mesgul; if (bos && !bostu) bek = 0.8; bostu = bos; if (bek > 0) { bek -= dt; o.nak.gir.x = o.nak.gir.z = 0 } else asil(dt) }
      while (o.evre != 'bitti' && o.zaman < 170) o.adim(DT)
      S.push(o.sonuc!)
    }
    const ort = (f: (s: Sonuc) => number): string => (S.reduce((a, s) => a + f(s), 0) / EL).toFixed(1), y = (e: number): string => `%${Math.round((100 * S.filter(s => s.puanNak >= e).length) / EL)}`.padStart(4)
    console.log(huy.kod.padEnd(9), 'rakip ustalığı', usta, ' yıldız 5/10/15:', y(5), y(10), y(15), ' puan', ort(s => s.puanNak), ' gerçek', ort(s => s.gercek), ' kaçak', ort(s => s.kacak), ' yakalanan', ort(s => s.yakalanan), ' kırılan', ort(s => s.kirilan))
  }
}

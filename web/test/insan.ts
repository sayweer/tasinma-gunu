// node test/insan.ts [hafta=1] [dur|hali|gez] : insan tepkisiyle oynayan basit oyuncular haftanın her gününde ne yaşar?
// dur: hiç kıpırdamaz. hali: saklanma süresinde halıya gidip durur (ipucunu anlayan yeni oyuncu). gez: sürekli dolaşır.
import { BotNakliyeci, BotSaklanan, HUYLAR } from '../src/cekirdek/botlar.ts'
import { El, puanla, type Saklanan } from '../src/cekirdek/el.ts'
import { tohumla } from '../src/cekirdek/sayi.ts'
import { GUN_SAYISI, gunu, zorluk } from '../src/hafta.ts'

const hafta = +(process.argv[2] ?? 1), tip = process.argv[3] ?? 'hali', EL = 60, DT = 1 / 30, r = tohumla(7)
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

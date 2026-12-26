// Bot ligi: tarayıcısız, tohumlu eller. node test/lig.ts [el sayısı] [zar|istila|gece] ; denge ayarı bununla ölçülür.
import { El, type GunHali, type Olay } from '../src/cekirdek/el.ts'
import { BotNakliyeci, BotSaklanan, HUYLAR } from '../src/cekirdek/botlar.ts'

const N = +(process.argv[2] ?? 60), dt = 1 / 30
export interface Ozet { el: number; kamyon: number; yakalandi: number; evde: number; gercek: number; kirilan: number; donus: number; sureOrt: number; liste: number; hata: string[]; takili: number; sallama: number; ses: number; puanNak: number; puanSak: number }
export function lig(huyNo: number, usta: number, el: number, kisi = 3, kur: (o: El) => void = () => {}, gun?: GunHali): Ozet {
  const o: Ozet = { el, kamyon: 0, yakalandi: 0, evde: 0, gercek: 0, kirilan: 0, donus: 0, sureOrt: 0, liste: 0, hata: [], takili: 0, sallama: 0, ses: 0, puanNak: 0, puanSak: 0 }
  for (let i = 0; i < el; i++) {
    const say: Partial<Record<Olay['t'], number>> = {}
    const g = new El({ nakAd: 'bot', nakKim: null, saklananlar: Array.from({ length: kisi }, (_, k) => ({ ad: 'B' + k, kim: null })), tohum: 1000 + i * 7919 + huyNo, gun }, e => { say[e.t] = (say[e.t] ?? 0) + 1 })
    new BotNakliyeci(g, HUYLAR[huyNo]!)
    for (const s of g.saklananlar) new BotSaklanan(g, s, usta)
    kur(g)
    let dur = 0, x = 0, z = 0
    while (g.evre != 'bitti' && g.zaman < 170) {
      g.adim(dt)
      const n = g.nak
      if (Math.hypot(n.x - x, n.z - z) > 0.15 || g.evre != 'tasi') { x = n.x; z = n.z; dur = 0 } else if ((dur += dt) > 14) { o.takili++; o.hata.push(`${i}: ${g.nakBot!.hal} ${n.x.toFixed(2)},${n.z.toFixed(2)} ${n.yuk?.tur.kod ?? ''}`); dur = -99 }
      for (const e of g.L) if (![e.x, e.y, e.z, e.yon].every(Number.isFinite)) { o.hata.push(`${i}: sayı bozuk ${e.tur.kod}`); g.bitir('sure'); break }
    }
    const s = g.sonuc!
    o.kamyon += s.kacak; o.yakalandi += s.yakalanan; o.evde += kisi - s.kacak - s.yakalanan; o.gercek += s.gercek; o.kirilan += s.kirilan; o.liste += +g.liste.every(l => l.tamam); o.sureOrt += g.zaman; o.donus += say.donustu ?? 0; o.sallama += say.salla ?? 0; o.ses += say.ses ?? 0; o.puanNak += s.puanNak; o.puanSak += s.puan.reduce((a, b) => a + b, 0) / kisi
  }
  for (const k of ['kamyon', 'yakalandi', 'evde'] as const) o[k] = +((o[k] / el / kisi) * 100).toFixed(0)
  for (const k of ['gercek', 'kirilan', 'donus', 'sureOrt', 'liste', 'sallama', 'ses', 'puanNak', 'puanSak'] as const) o[k] = +(o[k] / el).toFixed(2)
  return o
}
if (import.meta.main) {
  const t = performance.now()
  for (const u of [0.1, 0.55, 0.95]) for (let h = 0; h < HUYLAR.length; h++) { const { hata, ...o } = lig(h, u, N, 3, undefined, process.argv[3] as GunHali | undefined); console.log(HUYLAR[h]!.kod.padEnd(9), 'usta', u, JSON.stringify(o), hata.slice(0, 2).join(' | ')) }
  console.log(((performance.now() - t) / 1000).toFixed(1), 'sn')
}

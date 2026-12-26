// Rastgele tuşlara basan oyuncu: kuralı değil fiziği sınar. Bozulan her değişmezi bir satırla bildirir.
// node test/maymun.ts nak|sak [el=60]
import { BotNakliyeci, BotSaklanan, HUYLAR } from '../src/cekirdek/botlar.ts'
import { El, type GunHali } from '../src/cekirdek/el.ts'
import type { Esya } from '../src/cekirdek/esya.ts'
import { mobilyadanCik, SINIR } from '../src/cekirdek/oda.ts'
import { tohumla, uzaklik } from '../src/cekirdek/sayi.ts'

const DT = 1 / 60, HAL: (GunHali | undefined)[] = [undefined, 'zar', 'istila', 'gece', 'kedi', 'tren']
const ustUste = (a: Esya, b: Esya): boolean => a.y > b.y + b.tur.h - 0.05 || (!!b.tur.ustu && a.y >= b.y + b.tur.ustu - 0.05)

export function maymun(rol: 'nak' | 'sak', eller: number): string[] {
  const hata: string[] = []
  for (let k = 0; k < eller; k++) {
    const r = tohumla(k * 31 + 5), gun = HAL[k % HAL.length], o = new El({ nakAd: 'n', nakKim: rol == 'nak' ? 'ben' : null, saklananlar: ['a', 'b', 'c'].map((ad, i) => ({ ad, kim: rol == 'sak' && !i ? 'ben' : null })), tohum: k * 7919 + 3, ...(gun ? { gun } : {}) }, () => {})
    const n = o.nak, ben = rol == 'sak' ? o.saklananlar[0]! : null, ic = new Set<string>(); let ix = 0, iz = 0, son = 0, durT = 0
    for (const s of o.saklananlar) if (s !== ben) new BotSaklanan(o, s, 0.6)
    if (ben) new BotNakliyeci(o, HUYLAR[k % HUYLAR.length]!)
    const yaz = (ne: string, e?: Esya): void => { hata.push(`${rol} el ${k} t=${o.zaman.toFixed(1)} ${gun ?? ''} ${ne}${e ? ` ${e.tur.kod}${e.kacak >= 0 ? '*' : ''} (${e.x.toFixed(2)}, ${e.y.toFixed(2)}, ${e.z.toFixed(2)})` : ''}`) }
    while (o.evre != 'bitti' && o.zaman < 150) {
      if (o.zaman - son > 0.3 + r() * 1.5) { son = o.zaman; const a = r() * Math.PI * 2, dur = r() < 0.3; ix = dur ? 0 : Math.sin(a); iz = dur ? 0 : Math.cos(a); if (!ben && !n.yuk && r() < 0.5) iz = -Math.abs(iz) }
      if (!ben) { n.gir.x = ix; n.gir.z = iz; if (r() < 0.03) o.ana(); if (r() < 0.006) o.salla(r() < 0.5 ? 1 : -1); if (r() < 0.002) o.civile() }
      else if (ben.durum == 'serbest') { ben.istek = { x: ix, z: iz }; if (r() < 0.02) o.zipla(ben); if (r() < 0.01) o.zar(ben); if (r() < 0.01) o.sesCikar(ben) }
      else if (ben.durum == 'kamyonda' && r() < 0.05) o.geriSiz(ben)
      else if (ben.durum == 'kucakta' && r() < 0.05) o.dengele(ben, r() < 0.5 ? 1 : -1)
      const nx = n.x, nz = n.z, mesgul = n.mesgul, once = o.L.map(e => ({ x: e.x, z: e.z, kod: e.tur.kod })), evre = o.evre
      o.adim(DT)
      const u = Math.hypot(n.x - nx, n.z - nz); if (!(u < 0.2) && o.evre == evre) yaz(`nakliyeci sıçradı ${u.toFixed(2)} m`)
      durT = !ben && !ix && !iz && !mesgul && o.evre == 'tasi' ? durT + DT : 0; if (durT > 0.8 && u > 0.002) yaz('nakliyeci girdisiz kaydı')
      o.L.forEach((e, i) => {
        if (![e.x, e.y, e.z, e.yon].every(Number.isFinite)) yaz('sayı bozuk', e)
        if (!e.serbest) return
        const q = once[i]!; if (Math.hypot(e.x - q.x, e.z - q.z) > 0.25 && e.oturma <= 0 && e.kurum <= 0 && q.kod == e.tur.kod && e.y < 0.4) yaz('eşya sıçradı', e) // yüksekten bir eşyanın içine düşen yana atılır
        if (e.x < SINIR.x0 - 0.05 || e.x > SINIR.x1 + 0.05 || e.z < SINIR.z0 - 0.05 || e.y < -0.01 || e.y + e.tur.h > 3.01) yaz('eşya odanın dışında', e)
        if (!e.yerde || e.oturma > 0) return
        const p = { x: e.x, y: e.y, z: e.z }; mobilyadanCik(p, e.tur.yar * 0.6, e.kucuk); if (uzaklik(p, e) > 0.1) yaz('eşya mobilyanın içinde', e)
      })
      if (Math.round(o.zaman / DT) % 60) continue
      const Y = o.L.filter(e => e.serbest && e.yerde && e.oturma <= 0)
      for (const a of Y) for (const b of Y) if (a.id < b.id) { const ad = a.id + '-' + b.id, icte = !ustUste(a, b) && !ustUste(b, a) && uzaklik(a, b) < (a.tur.yar + b.tur.yar) * 0.6; if (icte && !ic.has(ad)) yaz(`${b.tur.kod} ile iç içe`, a); if (icte) ic.add(ad); else ic.delete(ad) }
    }
  }
  return hata
}
if (process.argv[1]?.endsWith('maymun.ts')) { const h = maymun(process.argv[2] == 'sak' ? 'sak' : 'nak', +(process.argv[3] ?? 60)); console.log(h.slice(0, 30).join('\n')); console.log(h.length + ' bozulma') }

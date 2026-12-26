// Taşınma günü dağınıklığı: her elde eşyalar odaya yeniden, çakışmadan dağıtılır.
import { TUR } from './katalog.ts'
import { DUZLUKLER, SINIR, mobilyadanCik, esyaDuvari } from './oda.ts'
import { karistir, type Rasgele } from './sayi.ts'

export interface Yer { tur: string; x: number; y: number; z: number; yon: number }
/** Kapıdan odanın ortasına giden yol boş kalsın. */
const yolda = (x: number, z: number, r: number): boolean => z > 0.95 - r && x > -0.72 - r && x < 0.52 + r && z > 1.0

export function diz(turler: readonly string[], r: Rasgele): Yer[] {
  const S: (Yer | null)[] = turler.map(() => null), kon: Yer[] = []
  const sira = turler.map((t, i) => ({ t, i, b: TUR[t]!.yar + (TUR[t]!.boy == 'buyuk' ? 1 : 0) + r() * 0.1 })).sort((a, b) => b.b - a.b)
  const ust = karistir(DUZLUKLER.flatMap(d => {
    const n = d.yer ?? 0
    return Array.from({ length: n }, (_, i) => {
      if (d.r) { const a = (i / n) * Math.PI * 2 + 0.5; return { d, x: d.x + Math.cos(a) * d.r! * 0.56, z: d.z + Math.sin(a) * d.r! * 0.56 } }
      const u = (i + 0.5) / n * 2 - 1
      return d.hx > d.hz ? { d, x: d.x + u * d.hx * 0.86, z: d.z } : { d, x: d.x, z: d.z + u * d.hz * 0.86 }
    })
  }), r)
  let ustSay = 0
  for (const { t, i } of sira) {
    const n = TUR[t]!, ustte = n.boy == 'kucuk' && ustSay < 9 && r() < 0.62 ? ust.findIndex(u => (u.d.r ? 0.28 : Math.min(u.d.hx, u.d.hz)) * 1.25 >= Math.min(n.en, n.derin) / 2 && !(u.d.ad == 'somine' && n.h > 0.6)) : -1
    if (ustte >= 0) {
      const u = ust.splice(ustte, 1)[0]!, y = { tur: t, x: u.x + (r() - 0.5) * 0.06, y: u.d.ust, z: u.z + (r() - 0.5) * 0.04, yon: yuz(u.x, u.z, r) }
      S[i] = y; kon.push(y); ustSay++; continue
    }
    let en: Yer | null = null, enP = -Infinity
    for (let k = 0; k < 90; k++) {
      const p = { x: SINIR.x0 + r() * (SINIR.x1 - SINIR.x0), y: 0, z: SINIR.z0 + r() * (SINIR.z1 - SINIR.z0) }
      mobilyadanCik(p, n.yar + 0.05, false); esyaDuvari(p, n.yar + 0.04)
      if (p.x > -0.95 && p.x < 1.85 && p.z < -2.36 + n.yar) continue
      if (yolda(p.x, p.z, n.yar)) continue
      const bos = Math.min(...kon.filter(o => o.y < 0.3).map(o => Math.hypot(o.x - p.x, o.z - p.z) - (TUR[o.tur]!.yar + n.yar)), 1.2)
      const duvar = Math.min(p.x - SINIR.x0, SINIR.x1 - p.x, p.z - SINIR.z0, SINIR.z1 - p.z)
      const puan = Math.min(0.32, bos) * 9 - (n.boy == 'buyuk' ? duvar * 1.3 : n.boy == 'orta' ? duvar * 0.35 : 0) + r() * 0.6 - (n.h > 1.2 && p.z > 1.4 && Math.abs(p.x) < 1.6 ? 2 : 0)
      if (puan > enP) { enP = puan; en = { tur: t, x: p.x, y: 0, z: p.z, yon: yuz(p.x, p.z, r) } }
    }
    en ??= { tur: t, x: -3 + r() * 6, y: 0, z: 2.6, yon: 0 }
    S[i] = en; kon.push(en)
  }
  return S as Yer[]
}
/** Eşya duvara sırtını verir, odaya bakar. */
function yuz(x: number, z: number, r: Rasgele): number {
  const d = [[x - SINIR.x0, Math.PI / 2], [SINIR.x1 - x, -Math.PI / 2], [z - SINIR.z0, 0], [SINIR.z1 - z, Math.PI]] as const, [u, a] = [...d].sort((p, q) => p[0] - q[0])[0]!
  return (u < 0.9 ? a : Math.atan2(-x * 0.7, 0.6 - z)) + (r() - 0.5) * 0.5
}

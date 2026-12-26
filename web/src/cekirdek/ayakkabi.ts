// Saklananların ayakkabıları: kimlik ve albüm ödülü. Çizimi gorunum/ayakkabi-gorunum.ts yapar.
import { TURLER } from './katalog.ts'

export interface Cift { ad: string; /** Kaç ayrı eşya olarak kaçınca açılır. */ esik: number }
export const CIFTLER: readonly Cift[] = [
  { ad: 'Klasik kırmızı', esik: 0 }, { ad: 'Deniz mavisi', esik: 1 }, { ad: 'Fıstık yeşili', esik: 3 }, { ad: 'Limon', esik: 6 }, { ad: 'Mor', esik: 10 },
  { ad: 'Kömür', esik: 15 }, { ad: 'Puantiye', esik: 21 }, { ad: 'Dama', esik: 28 }, { ad: 'Leopar', esik: 36 }, { ad: 'Altın', esik: TURLER.length },
]
const DUZ = 6 // ilk altısı düz renk: botlar ve çakışanlar bunlardan alır, özel çiftler yalnız kazananındır

/** Herkes ayrı renkte olsun: isteyen önce alır, çakışan ve botlar boştaki düz renklerden birini. */
export function ayakkabiDagit(istek: readonly (number | null)[], tohum: number): number[] {
  const dolu = new Set<number>(), son = istek.map(i => { const k = i ?? -1; if (k < 0 || k >= CIFTLER.length || dolu.has(k)) return -1; dolu.add(k); return k })
  return son.map((k, i) => {
    if (k >= 0) return k
    for (let j = 0; j < DUZ; j++) { const a = (tohum + i + j) % DUZ; if (!dolu.has(a)) { dolu.add(a); return a } }
    return (tohum + i) % DUZ
  })
}

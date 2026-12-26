// Gizli görevler: her saklananın elde bir küçük hedefi olur. Yapıp kamyona binen ek puan alır.
import type { El, Olay, Saklanan } from './el.ts'
import type { Tur } from './katalog.ts'
import { halida } from './oda.ts'
import { uzaklik } from './sayi.ts'

interface Nokta { x: number; y: number; z: number }
export interface Gorev {
  soz: string
  /** Listedeki türlerle yapılabilir mi; yoksa hep yapılabilir. */
  olur?: (L: readonly Tur[]) => boolean
  /** Serbestken her adımda bakılır. */
  an?: (o: El, s: Saklanan, dt: number) => boolean
  /** Sayılan görevin hedefi ve şimdiye dek yapılan. */
  hedef?: number
  ilerle?: (s: Saklanan) => number
  /** Saklananın başına gelen olayda bakılır. */
  olay?: (o: El, s: Saklanan, q: Olay) => boolean
  /** Bot için: bu yer göreve ne kadar yarar. */
  cek?: (o: El, q: Nokta, s: Saklanan) => number
  /** Bot için: bu eşya göreve yaramıyor, zar atsa iyi olur. */
  degis?: (s: Saklanan) => boolean
}
const yuklendi = (s: Saklanan, q: Olay): boolean => q.t == 'yuklendi' && q.e === s.esya, kalkti = (s: Saklanan, q: Olay): boolean => q.t == 'kalkti' && q.e === s.esya
export const GOREVLER: readonly Gorev[] = [
  { soz: '14 saniye gözünün önünde dur', an: (_, s) => s.bakildi - s.bakBas >= 14, hedef: 14, ilerle: s => s.bakildi - s.bakBas },
  { soz: 'Kedinin dibinde 3 saniye dur', an: (o, s, dt) => { const y = o.kediler.some(k => uzaklik(k, s.esya) < 0.55 + s.esya.tur.yar); s.sayac = y ? s.sayac + dt : Math.max(0, s.sayac - dt * 0.5); return s.sayac >= 3 }, hedef: 3, ilerle: s => s.sayac, cek: (o, q) => -0.7 * Math.min(...o.kediler.map(k => uzaklik(k, q))) },
  { soz: 'Mobilyanın üstünden kucaklan', olur: L => L.some(t => t.boy == 'kucuk'), olay: (_, s, q) => kalkti(s, q) && s.kalk.y > 0.35, cek: (_, q) => q.y > 0.35 ? 1.4 : 0, degis: s => !s.esya.kucuk },
  { soz: 'Halının üstünden kucaklan', olay: (_, s, q) => kalkti(s, q) && halida(s.kalk), cek: (_, q) => halida(q) ? 1.2 : 0 },
  { soz: 'Sallanınca dengeni tuttur', olay: (_, s, q) => q.t == 'denge' && q.s === s && q.nasil == 'iyi' },
  { soz: 'Üç ayrı hünerle yürü', olur: L => new Set(L.map(t => t.huner)).size >= 3, an: (_, s) => { if (s.esya.yuruyor > 0.5) s.hunerler.add(s.esya.tur.huner); return s.hunerler.size >= 3 }, hedef: 3, ilerle: s => s.hunerler.size, degis: s => s.hunerler.has(s.esya.tur.huner) },
  { soz: 'İlk 45 saniyede kamyona bin', olay: (o, s, q) => yuklendi(s, q) && o.sure > 75 },
  { soz: 'Nakliyeci gelince 2 metre öteye taşın, orada kucaklan', olay: (_, s, q) => kalkti(s, q) && uzaklik(s.kalk, s.basYer) >= 2, hedef: 2, ilerle: s => uzaklik(s.esya, s.basYer), cek: (o, q, s) => o.evre == 'tasi' && uzaklik(q, s.basYer) >= 2.1 ? 1.6 : 0 },
  { soz: 'Büyük bir eşya olarak kaç', olur: L => L.some(t => t.boy == 'buyuk') && L.some(t => t.boy != 'buyuk'), olay: (_, s, q) => yuklendi(s, q) && s.esya.tur.boy == 'buyuk', degis: s => s.esya.tur.boy != 'buyuk' },
  { soz: 'Küçük bir eşya olarak kaç', olur: L => L.some(t => t.boy == 'kucuk') && L.some(t => t.boy != 'kucuk'), olay: (_, s, q) => yuklendi(s, q) && s.esya.kucuk, degis: s => !s.esya.kucuk },
]
/** Listedeki türlerle yapılabilen görevlerden biri: imkânsız ya da bedava olan çıkmaz. */
export function gorevSec(L: readonly Tur[], r: () => number): number {
  const l = GOREVLER.map((_, i) => i).filter(i => GOREVLER[i]!.olur?.(L) ?? true)
  return l[Math.floor(r() * l.length)]!
}

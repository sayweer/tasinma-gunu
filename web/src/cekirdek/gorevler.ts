// Gizli görevler: her saklananın elde bir küçük hedefi olur. Yapıp kamyona binen ek puan alır.
import type { El, Olay, Saklanan } from './el.ts'
import type { Tur } from './katalog.ts'
import { KAPI_X } from './oda.ts'
import { uzaklik } from './sayi.ts'

export interface Gorev {
  soz: string
  /** Listedeki türlerle yapılabilir mi; yoksa hep yapılabilir. */
  olur?: (L: readonly Tur[]) => boolean
  /** Serbestken her adımda bakılır. */
  an?: (o: El, s: Saklanan, dt: number) => boolean
  /** Saklananın başına gelen olayda bakılır. */
  olay?: (o: El, s: Saklanan, q: Olay) => boolean
}
const yuklendi = (s: Saklanan, q: Olay): boolean => q.t == 'yuklendi' && q.e === s.esya, kalkti = (s: Saklanan, q: Olay): boolean => q.t == 'kalkti' && q.e === s.esya
export const GOREVLER: readonly Gorev[] = [
  { soz: '8 saniye gözünün önünde dur', an: (_, s) => s.bakildi - s.bakBas >= 8 },
  { soz: 'Kedinin dibinde 3 saniye dur', an: (o, s, dt) => { const y = o.kediler.some(k => uzaklik(k, s.esya) < 0.55 + s.esya.tur.yar); s.sayac = y ? s.sayac + dt : Math.max(0, s.sayac - dt * 0.5); return s.sayac >= 3 } },
  { soz: 'Mobilyanın üstünden kucaklan', olur: L => L.some(t => t.boy == 'kucuk'), olay: (_, s, q) => kalkti(s, q) && s.kalk.y > 0.35 },
  { soz: 'Kapıya en uzak yerden kucaklan', olay: (_, s, q) => kalkti(s, q) && Math.hypot(s.kalk.x - KAPI_X, s.kalk.z - 3) > 4.3 },
  { soz: 'Sallanınca dengeni tuttur', olay: (_, s, q) => q.t == 'denge' && q.s === s && q.nasil == 'iyi' },
  { soz: 'Üç ayrı hünerle yürü', olur: L => new Set(L.map(t => t.huner)).size >= 3, an: (_, s) => { if (s.esya.yuruyor > 0.5) s.hunerler.add(s.esya.tur.huner); return s.hunerler.size >= 3 } },
  { soz: 'İlk 45 saniyede kamyona bin', olay: (o, s, q) => yuklendi(s, q) && o.sure > 75 },
  { soz: 'Son 40 saniyede kamyona bin', olay: (o, s, q) => yuklendi(s, q) && o.sure < 40 },
  { soz: 'Büyük bir eşya olarak kaç', olur: L => L.some(t => t.boy == 'buyuk') && L.some(t => t.boy != 'buyuk'), olay: (_, s, q) => yuklendi(s, q) && s.esya.tur.boy == 'buyuk' },
  { soz: 'Küçük bir eşya olarak kaç', olur: L => L.some(t => t.boy == 'kucuk') && L.some(t => t.boy != 'kucuk'), olay: (_, s, q) => yuklendi(s, q) && s.esya.kucuk },
]
/** Listedeki türlerle yapılabilen görevlerden biri: imkânsız ya da bedava olan çıkmaz. */
export function gorevSec(L: readonly Tur[], r: () => number): number {
  const l = GOREVLER.map((_, i) => i).filter(i => GOREVLER[i]!.olur?.(L) ?? true)
  return l[Math.floor(r() * l.length)]!
}

// Oyuncunun kendi cihazında kalan ilerlemesi.
import { oku, yazD } from './depo.ts'

export interface Kayit { cift: number; /** Ayakkabısını kendi seçti; yeni açılan kendiliğinden giyilmez. */ ciftSecti: boolean; rekor: number; rekorN: number; gun: number; enIyi: number; album: Record<string, { gor: number; kac: number }>; ders: Record<string, number>; el: number }
const AD = 'tg:kayit', bos = (): Kayit => ({ cift: 0, ciftSecti: false, rekor: 0, rekorN: 0, gun: 0, enIyi: 0, album: {}, ders: {}, el: 0 })
export const kayit: Kayit = (() => { try { return { ...bos(), ...JSON.parse(oku(AD) ?? '{}') } } catch { return bos() } })()
export const sakla = (): void => yazD(AD, JSON.stringify(kayit))
export function albumeYaz(tur: string, ne: 'gor' | 'kac'): boolean { const a = (kayit.album[tur] ??= { gor: 0, kac: 0 }), ilk = a[ne] == 0; a[ne]++; sakla(); return ilk }

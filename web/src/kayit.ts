// Oyuncunun kendi cihazında kalan ilerlemesi.
export interface Kayit { gun: number; enIyi: number; album: Record<string, { gor: number; kac: number }>; ders: Record<string, number>; el: number }
const AD = 'tg:kayit', bos = (): Kayit => ({ gun: 0, enIyi: 0, album: {}, ders: {}, el: 0 })
export const kayit: Kayit = (() => { try { return { ...bos(), ...JSON.parse(localStorage.getItem(AD) ?? '{}') } } catch { return bos() } })()
export const sakla = (): void => { try { localStorage.setItem(AD, JSON.stringify(kayit)) } catch { /* gizli pencere */ } }
export function albumeYaz(tur: string, ne: 'gor' | 'kac'): boolean { const a = (kayit.album[tur] ??= { gor: 0, kac: 0 }), ilk = a[ne] == 0; a[ne]++; sakla(); return ilk }

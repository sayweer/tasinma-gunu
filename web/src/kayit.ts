// Oyuncunun kendi cihazında kalan ilerlemesi.
import { oku, yazD } from './depo.ts'
import type { Gunluk } from './gunluk.ts'
import type { Yol } from './hafta.ts'

export interface Kayit extends Yol { gunluk: Gunluk; cift: number; /** Ayakkabısını kendi seçti; yeni açılan kendiliğinden giyilmez. */ ciftSecti: boolean; rekor: number; rekorN: number; /** Nakliyecilikte ustalık: temiz işte artar, kandırılınca azalır; botlar buna göre keskinleşir. */ nakUsta: number; album: Record<string, { gor: number; kac: number }>; ders: Record<string, number>; el: number }
const AD = 'tg:kayit', bos = (): Kayit => ({ cift: 0, ciftSecti: false, rekor: 0, rekorN: 0, gun: 0, yildiz: [], toplam: 0, nakUsta: 0, album: {}, ders: {}, el: 0, gunluk: { gun: 0, puan: 0, seri: 0 } })
const depodan = (): Partial<Kayit> => { try { return JSON.parse(oku(AD) ?? '{}') } catch { return {} } }
export const kayit: Kayit = { ...bos(), ...depodan() }
// başka sekmede oynanan el bu sekmenin eski hâliyle ezilmesin
addEventListener('storage', e => { if (e.key == AD) Object.assign(kayit, depodan()) })
// uykuya alınan sekmeye haber gitmez: uyanınca kendisi bakar
document.addEventListener('visibilitychange', () => { if (!document.hidden) Object.assign(kayit, depodan()) })
export const sakla = (): void => yazD(AD, JSON.stringify(kayit))
export function albumeYaz(tur: string, ne: 'gor' | 'kac'): boolean { const a = (kayit.album[tur] ??= { gor: 0, kac: 0 }), ilk = a[ne] == 0; a[ne]++; sakla(); return ilk }

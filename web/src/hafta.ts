// Tek kişilik oyunun yolculuğu: yedi gün. Her günün kendi nakliyecisi, havası ve hâli vardır; bir gün kaçınca ertesi gün açılır.
import type { GunHali } from './cekirdek/el.ts'
import type { Hava } from './gorunum/hava.ts'

export interface Gun { ad: string; kisa: string; /** HUYLAR sırası. */ huy: number; hal?: GunHali; hava: Hava }
/** Haftanın kayıtta duran kısmı. gun: toplam geçilen gün; yildiz: bu haftanın günlerinin en iyi yıldızı; toplam: biten haftalardan kalan yıldız. */
export interface Yol { gun: number; yildiz: number[]; toplam: number }
export const GUN_SAYISI = 7
const AD = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'], KISA = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
type Kisa = readonly [huy: number, hava: Hava, hal?: GunHali]
/** İlk hafta her gün tek yeni şey tanıtır; sonraki haftalar iki düzen arasında gidip gelir. */
const DUZEN: readonly (readonly Kisa[])[] = [
  [[0, 'ogle'], [1, 'sabah'], [2, 'batim'], [3, 'yagmur'], [0, 'ogle', 'zar'], [1, 'ogle', 'gece'], [2, 'batim', 'kedi']],
  [[0, 'sabah', 'istila'], [3, 'ogle', 'zar'], [1, 'batim'], [2, 'sabah', 'tren'], [3, 'yagmur', 'kedi'], [0, 'ogle', 'gece'], [2, 'batim', 'istila']],
]
export const haftaNo = (y: Yol): number => Math.floor(y.gun / GUN_SAYISI)
/** Bu haftanın açık olan son günü. */
export const acikGun = (y: Yol): number => y.gun % GUN_SAYISI
export function gunu(y: Yol, i: number): Gun {
  const [huy, hava, hal] = DUZEN[haftaNo(y) % DUZEN.length]![i]!
  return { ad: AD[i]!, kisa: KISA[i]!, huy, hava, hal }
}
/** İlk haftanın başında nakliyeci dalgındır; hafta sonuna doğru ve her hafta keskinleşir. 0: ligde ölçülen düz hâl. */
export const zorluk = (y: Yol, i: number): number => Math.min(4, haftaNo(y) * 2 - 3 + Math.floor(i / 2))
export const haftaYildizi = (y: Yol): number => y.yildiz.reduce((a, b) => a + (b || 0), 0)
/** Günün sonucu işlenir. Dönen: haftayı bitirdiyse toplanan yıldız, yoksa -1. */
export function gunBitti(y: Yol, i: number, yildiz: number, kacti: boolean): number {
  if (!kacti) return -1
  y.yildiz[i] = Math.max(y.yildiz[i] ?? 0, yildiz)
  if (i < acikGun(y)) return -1
  y.gun++
  if (i < GUN_SAYISI - 1) return -1
  const n = haftaYildizi(y); y.toplam += n; y.yildiz = []; return n
}

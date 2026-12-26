// Günün eli: aynı gün herkese aynı salon, liste, ilk eşya, nakliyeci ve hava düşer; puanlar elden ele kıyaslanır. Sunucu yoktur, tohum tarihten gelir.
import type { GunHali } from './cekirdek/el.ts'
import { sec, tohumla } from './cekirdek/sayi.ts'
import type { Hava } from './gorunum/hava.ts'
import type { Gun } from './hafta.ts'

/** gun: 20261226 gibi; puan: o günün en iyisi; seri: üst üste oynanan gün. */
export interface Gunluk { gun: number; puan: number; seri: number }
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
const HAVA: readonly Hava[] = ['ogle', 'sabah', 'batim', 'yagmur'], HAL: readonly (GunHali | undefined)[] = [undefined, undefined, 'zar', 'istila', 'gece', 'kedi', 'tren']

export const tarih = (d = new Date()): number => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
export const tarihYaz = (t: number): string => `${t % 100} ${AY[(Math.floor(t / 100) % 100) - 1]}`
const onceki = (t: number): number => tarih(new Date(Math.floor(t / 10000), (Math.floor(t / 100) % 100) - 1, (t % 100) - 1))

export function gunlukEl(t: number): Gun & { tohum: number } {
  const r = tohumla(t); for (let i = 0; i < 4; i++) r() // ardışık günlerin ilk sayıları birbirine benzemesin
  return { ad: 'Günün eli', kisa: '', huy: Math.floor(r() * 4), hava: sec(HAVA, r), hal: sec(HAL, r), tohum: Math.floor(r() * 2 ** 31) }
}
/** Biten eli işler; o günün en iyisi yenilendiyse true. Gece yarısını geçen eski el, yeni günün kaydını bozmaz. */
export function gunlukIsle(g: Gunluk, t: number, puan: number): boolean {
  if (t < g.gun) return false
  if (g.gun != t) { g.seri = g.gun == onceki(t) ? g.seri + 1 : 1; g.gun = t; g.puan = -1 }
  const yeni = puan > g.puan; g.puan = Math.max(g.puan, puan); return yeni
}

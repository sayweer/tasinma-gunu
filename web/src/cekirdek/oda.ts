// Salonun düzeni: yerinden oynamayan mobilya, üstüne çıkılan düzlükler, duvarlar, rampa ve kamyon.
import { kis, yum } from './sayi.ts'

const D = Math.PI / 180
export interface Sabit { model: string; x: number; z: number; yon: number }
/** Yerinden oynamayan mobilya; üstleri küçük eşyalara saklanma yeridir. */
export const duvaraUzak = (q: { x: number; z: number }): number => Math.min(q.x - SINIR.x0, SINIR.x1 - q.x, q.z - SINIR.z0, SINIR.z1 - q.z)
/** Doğal yönden en çok sapma (iki yana toplam, radyan) ve büsbütün ters duranların payı: gerçekte de canlıda da aynıdır. */
export const YON_SAPMA = 0.5, TERS_PAYI = 0.12
/** Bir eşyanın o yerdeki doğal yönü: duvar dibinde sırtını duvara verir, ortada odaya bakar. */
export function odayaBak(x: number, z: number): number {
  const d = [[x - SINIR.x0, Math.PI / 2], [SINIR.x1 - x, -Math.PI / 2], [z - SINIR.z0, 0], [SINIR.z1 - z, Math.PI]] as const, [u, a] = [...d].sort((p, q) => p[0] - q[0])[0]!
  return u < 0.9 ? a : Math.atan2(-x * 0.7, 0.6 - z)
}
/** Salondaki halının üstü. */
export const halida = (q: { x: number; y: number; z: number }): boolean => q.y < 0.1 && Math.abs(q.x + 0.35) < 1.65 && Math.abs(q.z - 0.45) < 1.1
export const SABITLER: Sabit[] = [
  { model: 'kanepe', x: -0.45, z: -1.45, yon: 0 },
  { model: 'sehpa', x: -0.55, z: 0.3, yon: 0 },
  { model: 'sifonyer', x: 3.76, z: -0.55, yon: -90 * D },
  { model: 'masa', x: 2.25, z: 1.35, yon: 20 * D },
]
/** Dikdörtgen (r yoksa) ya da yuvarlak (r) düzlük. ust: üst yüzey; alt: çarpışmanın başladığı yükseklik. duvar: sırtını dayadığı yön, cisim oraya itilemez. */
export interface Duzluk { ad: string; duvar?: readonly [number, number]; x: number; z: number; hx: number; hz: number; r?: number; dip?: number; ust: number; yer?: number }
export const DUZLUKLER: Duzluk[] = [
  { ad: 'minder', x: -0.45, z: -1.375, hx: 0.86, hz: 0.335, ust: 0.53, yer: 3 },
  { ad: 'sirt', x: -0.45, z: -1.81, hx: 0.98, hz: 0.12, ust: 1.06 },
  { ad: 'kol1', x: -1.39, z: -1.47, hx: 0.085, hz: 0.38, ust: 0.7 },
  { ad: 'kol2', x: 0.49, z: -1.47, hx: 0.085, hz: 0.38, ust: 0.7 },
  { ad: 'sehpa', x: -0.55, z: 0.3, hx: 0.59, hz: 0.34, ust: 0.43, yer: 3 },
  { ad: 'sifonyer', duvar: [1, 0], x: 3.76, z: -0.55, hx: 0.25, hz: 0.53, ust: 0.842, yer: 3 },
  { ad: 'masa', x: 2.25, z: 1.35, hx: 0.53, hz: 0.53, r: 0.53, dip: 0.36, ust: 0.76, yer: 4 },
  { ad: 'ocak', x: 0.45, z: -2.55, hx: 1.2, hz: 0.12, ust: 0.064 },
  { ad: 'somine', duvar: [0, -1], x: 0.45, z: -2.8, hx: 1.16, hz: 0.15, ust: 1.46, yer: 4 },
]
/** Yerdeki cisim için kanepe tek gövdedir: minder, sırt ve kollar ayrı ayrı iterse ortasına düşen eşya aralarında kalır. */
const KANEPE: Duzluk = { ad: 'kanepe', x: -0.45, z: -1.485, hx: 1.025, hz: 0.445, ust: 0.53 }
const YERDEKI = [KANEPE, ...DUZLUKLER.filter(d => !['minder', 'sirt', 'kol1', 'kol2'].includes(d.ad))]
export const KAPI_X = -0.1
export const SINIR = { x0: -3.98, x1: 4.06, z0: -3.2, z1: 3.24 }
// nakliyecinin giremediği köşeler: şömine, kitaplık
const ENGEL = [[-0.95, 1.85, -2.42], [-3.75, -1.15, -2.78]] as const
export const EV_ONU = 3.55
export const disarida = (z: number): boolean => z > EV_ONU
export const yukseklik = (z: number): number => (z < 3.93 ? 0 : z < 6.35 ? (0.95 * (z - 3.93)) / 2.42 : 0.967)

export interface Nokta { x: number; y: number; z: number }
const ADIM = 0.09 // bu kadar yükselti yürürken kendiliğinden çıkılır

const icinde = (d: Duzluk, x: number, z: number, pay = 0): boolean =>
  d.r ? Math.hypot(x - d.x, z - d.z) < d.r + pay : Math.abs(x - d.x) < d.hx + pay && Math.abs(z - d.z) < d.hz + pay

/** (x,z) noktasında y'nin altındaki en yüksek zemin. buyuk eşya düzlüklere sığmaz. */
export function zemin(x: number, z: number, y: number, sigar: boolean): number {
  let h = z > 3.3 ? yukseklik(z) : 0
  for (const d of DUZLUKLER) if (d.ust > h && d.ust <= y + ADIM && (sigar || d.ust < 0.1) && icinde(d, x, z)) h = d.ust
  return h
}
/** Cismi mobilyanın içinden dışarı iter; üstündeyse dokunmaz. */
export function mobilyadanCik(p: Nokta, r: number, sigar: boolean): void {
  for (const d of sigar && p.y > KANEPE.ust - ADIM ? DUZLUKLER : YERDEKI) {
    if (d.ust < 0.1 || (sigar && p.y > d.ust - ADIM)) continue
    if (d.r) {
      const dx = p.x - d.x, dz = p.z - d.z, u = Math.hypot(dx, dz) || 1e-3, m = d.dip! + r
      if (u < m) { p.x = d.x + (dx / u) * m; p.z = d.z + (dz / u) * m }
      continue
    }
    const ax = d.hx + r - Math.abs(p.x - d.x), az = d.hz + r - Math.abs(p.z - d.z)
    if (ax <= 0 || az <= 0) continue
    // köşede daire gibi davran: takılmadan kaysın
    const kx = Math.abs(p.x - d.x) - d.hx, kz = Math.abs(p.z - d.z) - d.hz
    if (kx > 0 && kz > 0) {
      const u = Math.hypot(kx, kz)
      if (u >= r) continue
      const g = (r - u) / (u || 1)
      p.x += Math.sign(p.x - d.x) * kx * g; p.z += Math.sign(p.z - d.z) * kz * g
      continue
    }
    // en kısa yoldan, ama arkasındaki duvara doğru değil: duvar geri iter, cisim mobilyanın içinde kalırdı
    const sx = d.duvar?.[0] ? -d.duvar[0] : p.x >= d.x ? 1 : -1, sz = d.duvar?.[1] ? -d.duvar[1] : p.z >= d.z ? 1 : -1, tx = d.x + sx * (d.hx + r) - p.x, tz = d.z + sz * (d.hz + r) - p.z
    if (Math.abs(tx) < Math.abs(tz)) p.x += tx; else p.z += tz
  }
}
/** Oda ve kapı duvarları. disari: rampaya ve kamyona çıkabilir (yalnız nakliyeci). */
export function duvardanCik(p: { x: number; z: number }, r: number, disari: boolean): void {
  const kapida = Math.abs(p.x - KAPI_X) < 0.52
  if (p.z > 3.3 - r) {
    if (disari && (p.z > 3.34 || kapida)) {
      const g = p.z > 6.5 ? 0.8 : 0.4
      p.x = kis(p.x, KAPI_X - g, KAPI_X + g); p.z = Math.min(p.z, 8.2)
    } else p.z = 3.3 - r
  }
  if (p.z < 3.34) {
    p.x = kis(p.x, SINIR.x0 + r, SINIR.x1 - r); p.z = Math.max(SINIR.z0 + r, p.z)
    for (const [a, b, d] of ENGEL) if (p.x > a - r && p.x < b + r && p.z < d + r) {
      const u = [p.x - (a - r), b + r - p.x, d + r - p.z], m = Math.min(...u)
      if (m == u[2]) p.z = d + r; else if (m == u[0]) p.x = a - r; else p.x = b + r
    }
  }
}
/** Şömine rafına çıkabilen küçük eşya için sınır: ocak ve raf serbest, kitaplık değil. */
export function esyaDuvari(p: Nokta, r: number): void {
  p.x = kis(p.x, SINIR.x0 + r, SINIR.x1 - r); p.z = kis(p.z, SINIR.z0 + r, SINIR.z1 - r)
  const [a, b, d] = ENGEL[1]!
  if (p.x > a - r && p.x < b + r && p.z < d + r) { const u = b + r - p.x, w = d + r - p.z; if (w < u) p.z = d + r; else p.x = b + r }
  const sol = p.x + 0.86, sag = 1.76 - p.x, on = -2.94 + r - p.z // şöminenin yanındaki girintiden gelen yana, önünden gelen öne çıkar
  if (sol > 0 && sag > 0 && on > 0) { const solaSigar = r < 0.2 && sol < sag; if (on <= (solaSigar ? sol : sag)) p.z += on; else p.x = solaSigar ? -0.86 : 1.76 } // soldaki girinti dardır
}
/** Bakışı kesen mobilya: [x, z, yarı en x, yarı en z, yükseklik] */
export const PERDE: readonly (readonly [number, number, number, number, number])[] = [[-0.45, -1.8, 1.0, 0.16, 1.03], [3.76, -0.55, 0.25, 0.53, 0.84], [-0.55, 0.3, 0.55, 0.3, 0.3]]
/** Kamyon içi yerler: önce dip sıra dolar, öndeki boşluk kapanışta kaçakların sahnesi olur. */
/** Kasanın ağzında, rampanın sağ yanı. */
export const KASA_ON: readonly [number, number] = [0.55, 6.95]
export const KASA: readonly (readonly [number, number])[] = [[-0.74, 9.32], [-0.1, 9.32], [0.54, 9.32], [-0.74, 8.62], [0.54, 8.62], [-0.1, 8.62], [-0.74, 7.92], [0.54, 7.92], [-0.1, 7.92], [-0.74, 7.25], [0.54, 7.25]]
export { yum }

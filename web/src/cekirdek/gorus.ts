// Kim kimi görüyor: bakış açısı, uzaklık, kapı ve arada duran iri eşya.
import type { Esya } from './esya.ts'
import { KAPI_X, PERDE } from './oda.ts'
import { aci, uzaklik } from './sayi.ts'

interface Goz { x: number; z: number; y: number; yon: number; yuk: Esya | null; dar?: number; kor?: number }
const GOZ_Y = 1.6

/** genis: bakış açısı çarpanı. */
export function gorur(n: Goz, e: Esya, L: readonly Esya[], genis = 1): boolean {
  const u = uzaklik(n, e)
  if (u > 9.5 || e.kurum > 0 || (n.kor ?? 0) > 0) return false
  if (n.z > 3.35 && e.z < 3.3) {
    const t = (n.z - 3.3) / (n.z - e.z || 1), kx = n.x + (e.x - n.x) * t // kapı boşluğundan geçiyor mu
    if (Math.abs(kx - KAPI_X) > 0.5) return false
  }
  if (Math.abs(aci(n.yon, Math.atan2(e.x - n.x, e.z - n.z))) > (n.yuk ? 0.92 : 1.05) * genis * (n.dar ?? 1)) return false
  return !arada(n, e, L)
}
/** Gözle eşyanın arasına mobilya ya da iri bir eşya giriyor mu; bakış yönüne ve uzaklığa bakmaz. */
export function arada(n: Goz, e: Esya, L: readonly Esya[]): boolean {
  const u = uzaklik(n, e), hy = e.y + Math.min(e.tur.h, 1.5) * 0.7, y0 = n.y + GOZ_Y
  for (const [x, z, hx, hz, h] of PERDE) if (kutuKeser(n, e, x, z, hx, hz, h, y0, hy)) return true
  for (const o of L) {
    if (o === e || o === n.yuk || o.tur.yar < 0.24 || !o.serbest || o.tur.h + o.y < 0.8) continue
    const dx = e.x - n.x, dz = e.z - n.z, t = ((o.x - n.x) * dx + (o.z - n.z) * dz) / (u * u)
    if (t < 0.05 || t > 0.95) continue
    if (Math.hypot(n.x + dx * t - o.x, n.z + dz * t - o.z) < o.tur.yar * 0.75 && y0 + (hy - y0) * t < o.y + o.tur.h * 0.95) return true
  }
  return false
}
function kutuKeser(a: Goz, b: Esya, x: number, z: number, hx: number, hz: number, h: number, y0: number, y1: number): boolean {
  let t0 = 0, t1 = 1
  for (const [p, d, c, r] of [[a.x, b.x - a.x, x, hx], [a.z, b.z - a.z, z, hz]] as const) {
    if (Math.abs(d) < 1e-6) { if (Math.abs(p - c) > r) return false; continue }
    const u = (c - r - p) / d, v = (c + r - p) / d
    t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v))
  }
  return t0 < t1 && t0 < 0.97 && Math.max(y0 + (y1 - y0) * t0, y0 + (y1 - y0) * t1) < h
}

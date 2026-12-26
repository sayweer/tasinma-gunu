// Botların yol bulması: 20 cm'lik ızgarada en ucuz yol. Eşya engel değil pahalıdır (itilebilir), mobilya geçilmez.
import type { Esya } from './esya.ts'
import { DUZLUKLER, SINIR } from './oda.ts'

const A = 0.2, W = Math.ceil((SINIR.x1 - SINIR.x0) / A), H = Math.ceil((SINIR.z1 - SINIR.z0) / A), N = W * H
const sabitler = new Map<number, Uint8Array>()
const cx = (i: number): number => SINIR.x0 + ((i % W) + 0.5) * A
const cz = (i: number): number => SINIR.z0 + (Math.floor(i / W) + 0.5) * A
const kare = (x: number, z: number): number => Math.min(W - 1, Math.max(0, Math.floor((x - SINIR.x0) / A))) + W * Math.min(H - 1, Math.max(0, Math.floor((z - SINIR.z0) / A)))

function sabitIzgara(r: number): Uint8Array {
  const k = Math.round(r * 20), v = sabitler.get(k)
  if (v) return v
  const g = new Uint8Array(N)
  for (let i = 0; i < N; i++) {
    const x = cx(i), z = cz(i)
    if (x < SINIR.x0 + r * 0.8 || x > SINIR.x1 - r * 0.8 || z < SINIR.z0 + r * 0.8 || z > SINIR.z1 - r * 0.5) g[i] = 1
    if (x > -0.95 - r && x < 1.85 + r && z < -2.42 + r * 0.9) g[i] = 1
    if (x > -3.75 - r && x < -1.15 + r && z < -2.78 + r * 0.9) g[i] = 1
    for (const d of DUZLUKLER) if (d.ust > 0.1 && (d.r ? Math.hypot(x - d.x, z - d.z) < d.dip! + r * 0.92 : Math.abs(x - d.x) < d.hx + r * 0.92 && Math.abs(z - d.z) < d.hz + r * 0.92)) g[i] = 1
  }
  sabitler.set(k, g)
  return g
}
const bedel = new Float32Array(N), geldi = new Int32Array(N), ek = new Float32Array(N)

/** Başlangıçtan hedefe kısaltılmış köşe listesi; yol yoksa doğrudan hedef. */
export function yolBul(p: { x: number; z: number }, h: { x: number; z: number }, r: number, L: readonly Esya[], haric: readonly (Esya | null)[]): { x: number; z: number }[] {
  const g = sabitIzgara(r), bas = kare(p.x, p.z), son = kare(h.x, h.z)
  ek.fill(0)
  for (const e of L) {
    if (haric.includes(e) || !e.serbest || e.y > 0.3) continue
    const m = r + e.tur.yar * 0.95, c = kare(e.x, e.z), n = Math.ceil(m / A), i0 = c % W, j0 = Math.floor(c / W)
    for (let j = Math.max(0, j0 - n); j <= Math.min(H - 1, j0 + n); j++) for (let i = Math.max(0, i0 - n); i <= Math.min(W - 1, i0 + n); i++) {
      const q = j * W + i, u = Math.hypot(cx(q) - e.x, cz(q) - e.z)
      if (u < m) ek[q] = Math.max(ek[q]!, e.kucuk ? 1.5 : 7) ; else if (u < m + 0.1) ek[q] = Math.max(ek[q]!, 0.6)
    }
  }
  bedel.fill(Infinity); geldi.fill(-1); bedel[bas] = 0
  const y: number[] = [bas], o = (i: number): number => bedel[i]! + Math.hypot(cx(i) - h.x, cz(i) - h.z) / A
  const it = (i: number): void => { y.push(i); for (let k = y.length - 1; k > 0;) { const u = (k - 1) >> 1; if (o(y[u]!) <= o(y[k]!)) break; [y[u], y[k]] = [y[k]!, y[u]!]; k = u } }
  const al = (): number => {
    const b = y[0]!, s = y.pop()!
    if (y.length) { y[0] = s; for (let k = 0; ;) { let m = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < y.length && o(y[c]!) < o(y[m]!)) m = c; if (m == k) break; [y[m], y[k]] = [y[k]!, y[m]!]; k = m } }
    return b
  }
  let enYakin = bas, enU = Infinity
  while (y.length) {
    const c = al()
    if (c == son) { enYakin = son; break }
    const u = Math.hypot(cx(c) - h.x, cz(c) - h.z)
    if (u < enU) { enU = u; enYakin = c }
    const i = c % W, j = Math.floor(c / W)
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if ((!di && !dj) || i + di < 0 || i + di >= W || j + dj < 0 || j + dj >= H) continue
      const q = c + di + dj * W
      if (g[q] && !g[c]) continue
      if (di && dj && (g[c + di] || g[c + dj * W])) continue
      const b = bedel[c]! + (di && dj ? 1.414 : 1) + ek[q]!
      if (b < bedel[q]! - 1e-4) { bedel[q] = b; geldi[q] = c; it(q) }
    }
  }
  const s: number[] = []
  for (let c = enYakin; c != bas && c >= 0; c = geldi[c]!) s.push(c)
  s.reverse()
  // düz görülebilen köşeleri at
  const c: { x: number; z: number }[] = []
  let a = bas
  for (let k = 0; k < s.length; k++) if (k == s.length - 1 || !duz(a, s[k + 1]!, g)) { a = s[k]!; c.push({ x: cx(a), z: cz(a) }) }
  if (enYakin == son || !c.length) c.push({ x: h.x, z: h.z })
  return c
}
function duz(a: number, b: number, g: Uint8Array): boolean {
  const x0 = cx(a), z0 = cz(a), x1 = cx(b), z1 = cz(b), n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (A * 0.5))
  for (let i = 1; i <= n; i++) { const q = kare(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n); if (g[q] || ek[q]! > 0.7) return false }
  return true
}
/** Yolu izler; yönü döndürür, vardıysa null. */
export class Rota {
  private n: { x: number; z: number }[] = []
  private yas = 9
  private h = { x: 0, z: 0 }
  private r: number
  constructor(r: number) { this.r = r }
  yon(p: { x: number; z: number }, h: { x: number; z: number }, L: readonly Esya[], haric: readonly (Esya | null)[], dt: number, yakin = 0.12, r = this.r): { x: number; z: number } | null {
    this.yas += dt
    if (Math.hypot(h.x - p.x, h.z - p.z) < yakin) { this.yas = 9; return null }
    if (this.yas > 0.7 || Math.hypot(h.x - this.h.x, h.z - this.h.z) > 0.25 || r != this.r) { this.r = r; this.n = yolBul(p, h, r, L, haric); this.yas = 0; this.h = { x: h.x, z: h.z } }
    while (this.n.length > 1 && Math.hypot(this.n[0]!.x - p.x, this.n[0]!.z - p.z) < 0.16) this.n.shift()
    const q = this.n[0] ?? h, dx = q.x - p.x, dz = q.z - p.z, u = Math.hypot(dx, dz) || 1
    return { x: dx / u, z: dz / u }
  }
}

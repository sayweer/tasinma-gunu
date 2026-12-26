// Küçük matematik yardımcıları ve tohumlu rastgelelik. Çekirdek, tarayıcı olmadan da (Node) çalışır.
export type Rasgele = () => number

/** Tohumlu üreteç: aynı tohum aynı eli verir; testler ve ligler bununla tekrarlanır. */
export function tohumla(t: number): Rasgele {
  let a = t >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let x = Math.imul(a ^ (a >>> 15), 1 | a)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

export const TAU = Math.PI * 2
/** a açısından b açısına en kısa dönüş (-π, π]. */
export const aci = (a: number, b: number): number => ((((b - a + Math.PI * 3) % TAU) + TAU) % TAU) - Math.PI
export const kis = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x))
/** Yumuşak geçiş (smoothstep). */
export const yum = (a: number, b: number, x: number): number => {
  const t = kis((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
/** Kare hızından bağımsız üstel yaklaşma katsayısı. */
export const sonum = (k: number, dt: number): number => 1 - Math.exp(-k * dt)
export const uzaklik = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z)
export const sec = <T>(l: readonly T[], r: Rasgele): T => l[Math.floor(r() * l.length)]!
export function karistir<T>(l: readonly T[], r: Rasgele): T[] {
  const a = [...l]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}
/** Bir sayıdan 0..1 arası karışık ama hep aynı değer. */
export const kesir = (x: number): number => { const v = Math.sin(x) * 43758.5453; return v - Math.floor(v) }

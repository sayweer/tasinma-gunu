// Ayakkabı çiftlerinin malzemesi: kırmızı bez, tarayıcıda çiftin rengine ve desenine boyanır. Yeni dosya inmez.
import * as T from 'three'
import { esya as kalip } from './dunya.js'

type Boya = (x: number, y: number) => readonly [number, number, number]
const C = (h: string): readonly [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const duz = (h: string): Boya => { const c = C(h); return () => c }
const puantiye = (z: string, n: string): Boya => { const a = C(z), b = C(n); return (x, y) => { const s = Math.floor(y / 17), u = ((x + (s % 2) * 11) % 22) - 11, v = (y % 17) - 8.5; return u * u + v * v < 24 ? b : a } }
const dama = (z: string, n: string): Boya => { const a = C(z), b = C(n); return (x, y) => ((Math.floor(x / 15) + Math.floor(y / 15)) % 2 ? a : b) }
/** Hücrelere dağılmış, ortası açık koyu halkalar. 96 piksellik karo bir kez hesaplanır ve tekrarlanır: her pikselde hesaplamak telefonda yarım saniye sürerdi. */
const leopar = (z: string, orta: string, n: string): Boya => {
  const a = C(z), o = C(orta), b = C(n), H = 24, K = 4, N = H * K, kar = (i: number, j: number): number => { const s = Math.sin(((i + K) % K) * 127.1 + ((j + K) % K) * 311.7) * 43758.5453; return s - Math.floor(s) }
  let karo: (readonly [number, number, number])[] | null = null
  const ciz = (): (readonly [number, number, number])[] => Array.from({ length: N * N }, (_, k) => {
    const x = k % N, y = Math.floor(k / N), i = Math.floor(x / H), j = Math.floor(y / H); let en = 99
    for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const u = (i + p + 0.2 + kar(i + p, j + q) * 0.6) * H - x, v = (j + q + 0.2 + kar(j + q, i + p + 2) * 0.6) * H - y; en = Math.min(en, Math.hypot(u, v * 1.25) + Math.sin(Math.atan2(v, u) * 3 + ((i + p + K) % K) * 2.1) * 1.4) }
    return en < 4 ? o : en < 8.2 ? b : a
  })
  return (x, y) => (karo ??= ciz())[(Math.floor(y) % N) * N + (Math.floor(x) % N)]!
}
const BOYA: (Boya | null)[] = [null, duz('#2c7fd0'), duz('#58a63a'), duz('#f4c51d'), duz('#8748bd'), duz('#35302f'), puantiye('#ec5f97', '#fff6ec'), dama('#22201f', '#fbf3e4'), leopar('#dda24a', '#a8621f', '#33200f'), duz('#ffc53d')]
const ALTIN = 9
const hazir = new Map<number, T.MeshStandardMaterial>()

function malzeme(asil: T.MeshStandardMaterial, no: number): T.MeshStandardMaterial {
  let m = hazir.get(no); if (m) return m
  const im = asil.map!.image as CanvasImageSource & { width: number; height: number }, c = document.createElement('canvas'); c.width = im.width; c.height = im.height
  const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data, f = BOYA[no]!, ol = 512 / c.width
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i]!, g = p[i + 1]!, b = p[i + 2]!, k = Math.min(1, Math.max(0, (r - Math.max(g, b) - 40) / 70)) // yalnız kırmızı bez
    if (k > 0) { const n = i / 4, q = f((n % c.width) * ol, Math.floor(n / c.width) * ol); for (let j = 0; j < 3; j++) p[i + j] = p[i + j]! + (q[j]! - p[i + j]!) * k } else if (no == ALTIN && r > 200) { p[i] = 255; p[i + 1] = 226; p[i + 2] = 150 }
  }
  x.putImageData(d, 0, 0)
  const y = new T.CanvasTexture(c); y.colorSpace = asil.map!.colorSpace; y.flipY = asil.map!.flipY; y.wrapS = asil.map!.wrapS; y.wrapT = asil.map!.wrapT; y.channel = asil.map!.channel; y.anisotropy = asil.map!.anisotropy
  m = asil.clone(); m.onBeforeCompile = asil.onBeforeCompile; m.customProgramCacheKey = asil.customProgramCacheKey; m.map = y
  if (no == ALTIN) { m.metalness = 1; m.metalnessMap = null; m.roughness = 0.26; m.roughnessMap = null; m.envMapIntensity = 1.5 }
  hazir.set(no, m); return m
}
/** Tek ayakkabı: kalıbın kopyası, çiftin malzemesiyle. */
export function ayakkabi(no: number): T.Group {
  const g = (kalip as Record<string, T.Group>).ayak!.clone(true); g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0)
  const at: T.Object3D[] = []; g.traverse(o => { if (o.name == 'golge') at.push(o); else if ((o as T.Mesh).isMesh && no > 0 && BOYA[no]) { const m = o as T.Mesh; if ((m.material as T.MeshStandardMaterial).map) m.material = malzeme(m.material as T.MeshStandardMaterial, no) } })
  for (const o of at) o.removeFromParent()
  return g
}

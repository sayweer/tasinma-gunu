// blender/cikti -> web/public/v : ağları sıkıştırır (meshopt), dokuları kopyalar, eşya ölçülerini çekirdeğe yazar
import { NodeIO, PropertyType } from '@gltf-transform/core'
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'
import { dedup, prune, weld, reorder, quantize } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import fs from 'node:fs'
import path from 'node:path'

const GIRIS = '../blender/cikti', CIKIS = 'public/v', OLCU = 'src/cekirdek/olculer.json'
fs.mkdirSync(CIKIS, { recursive: true })
await MeshoptEncoder.ready
await MeshoptDecoder.ready
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
// Gözler için ön yüzde (+Z) iki yana denk, dik ve öne çıkan yeri arar: [aralığın yarısı, yükseklik, derinlik, göz yarıçapı]
function gozYeri(dugum, e) {
  const U = []
  for (const p of dugum.getMesh().listPrimitives()) {
    const k = p.getAttribute('POSITION'), ix = p.getIndices(), v = i => k.getElement(i, [0, 0, 0])
    for (let i = 0; i < ix.getCount(); i += 3) U.push([v(ix.getScalar(i)), v(ix.getScalar(i + 1)), v(ix.getScalar(i + 2))])
  }
  const on = (x, y) => { // önden gelen ışının ilk değdiği z ve yüzeyin öne bakışı
    let en = -9, dik = 0
    for (const [a, b, c] of U) {
      const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
      if (Math.abs(d) < 1e-10) continue
      const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d
      if (u < 0 || w < 0 || u + w > 1) continue
      const z = a[2] + u * (b[2] - a[2]) + w * (c[2] - a[2])
      if (z > en) { en = z; const n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), d]; dik = Math.abs(d) / Math.hypot(...n) }
    }
    return en > -9 ? { z: en, dik } : null
  }
  const r = Math.min(0.062, Math.max(0.024, 0.1 * Math.sqrt(Math.min(e.en, 0.7) * Math.min(e.boy, 0.9)))), zs = U.flat().map(v => v[2]), z0 = Math.min(...zs), z1 = Math.max(...zs)
  let en = null
  for (let i = 0; i < 18; i++) {
    const y = e.boy * (0.3 + 0.6 * i / 17), a = r * 1.12, p = on(a, y), n = on(-a, y), o = on(0, y)
    if (!o && !p && !n) continue
    const z = Math.max(p?.z ?? -9, n?.z ?? -9, o?.z ?? -9), puan = (p && n ? 1.2 + 0.8 * (p.dik + n.dik) / 2 - 9 * Math.abs(p.z - n.z) : 0) + 0.9 * (z - z0) / (z1 - z0) + 0.55 * y / e.boy
    if (!en || puan > en.puan) en = { puan, g: [a, y, p && n ? (p.z + n.z) / 2 : z, r].map(v => +v.toFixed(3)) }
  }
  return en?.g ?? [r, e.boy * 0.7, z1, r]
}
const yalniz = process.argv.slice(2), olculer = fs.existsSync(OLCU) ? JSON.parse(fs.readFileSync(OLCU, 'utf8')) : {}
let toplam = 0
for (const f of fs.readdirSync(GIRIS)) {
  if (f.startsWith('_') || (yalniz.length && !yalniz.some(y => f == y + '.glb' || f.startsWith(y + '-')))) continue
  const a = path.join(GIRIS, f), b = path.join(CIKIS, f)
  if (f.endsWith('.glb')) {
    const d = await io.read(a)
    for (const n of d.getRoot().listNodes()) {
      const e = n.getExtras()
      if (e.boy && e.derin) olculer[f.slice(0, -4)] = { en: +e.en.toFixed(3), derin: +e.derin.toFixed(3), boy: +e.boy.toFixed(3), goz: gozYeri(n, e) }
    }
    await d.transform(dedup({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.TEXTURE] }), weld(), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 16, quantizeTexcoord: 16, quantizeNormal: 10, quantizeColor: 8, quantizeWeight: 8 }), prune({ keepAttributes: true, keepExtras: true }))
    d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
    await io.write(b, d)
  } else fs.copyFileSync(a, b)
  const s = fs.statSync(b).size
  toplam += s
  if (s > 250e3) console.log(f, ((s / 1024) | 0) + ' KB')
}
fs.writeFileSync(OLCU, JSON.stringify(Object.fromEntries(Object.entries(olculer).sort()), null, 1) + '\n')
console.log('TOPLAM', (toplam / 1048576).toFixed(2), 'MB,', Object.keys(olculer).length, 'eşya ölçüsü')

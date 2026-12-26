// node ikon.mjs : geliştirme sunucusundaki (5199) modellerden liste ve albüm resimlerini üretir -> public/v/ikon-*.webp
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const D = fs.mkdtempSync(path.join(os.tmpdir(), 'ikon-')), json = path.join(D, 'ikon.json')
execFileSync('node', ['test/kare.mjs', path.join(D, 'kare.png'), '?kare&k=yuksek', '400', '300'], { env: { ...process.env, DOSYA: json, JSF: 'JSON.stringify(__o.resimCek())' } })
const d = JSON.parse(fs.readFileSync(json, 'utf8'))
for (const k in d) fs.writeFileSync(`public/v/ikon-${k}.webp`, Buffer.from(d[k].split(',')[1], 'base64'))
console.log(Object.keys(d).length, 'ikon yazıldı')

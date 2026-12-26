// pnpm sina : tip denetimi + kural testleri, derleme, sonra tarayıcı sınamaları ikişer ikişer (~1 dk)
import { spawn } from 'node:child_process'
import path from 'node:path'

const KOK = path.join(import.meta.dirname, '..')
const cocuk = new Set() // yarıda kesilirse alt sınamalar da kapanır
for (const n of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(n, () => { for (const p of cocuk) p.kill(); process.exit(1) })
const is = (ad, komut, arg, env = {}) => new Promise(r => { let c = ''; const p = spawn(komut, arg, { cwd: KOK, env: { ...process.env, ...env } }); cocuk.add(p); p.stdout.on('data', d => { c += d }); p.stderr.on('data', d => { c += d }); p.on('close', k => { const ok = k === 0; console.log(`${ok ? '✔' : '✖'} ${ad}`); if (!ok || process.env.UZUN) console.log(c.slice(-3000)); r(ok) }) })
const bir = await Promise.all([is('tip denetimi', 'npx', ['tsc', '--noEmit', '-p', '.']), is('kural testleri', 'node', ['--test', 'test/'])])
const iki = [await is('derleme', 'npx', ['vite', 'build'])]
// Hepsi birden 11 sayfa açar ve açılış 16 sn'ye çıkar; ikişer ikişer hem güvenli hem aynı hızda.
const sira = [
  () => is('üç cihaz, tam el', 'node', ['test/ag.mjs', '3']), () => is('görüntü', 'node', ['test/goruntu.mjs']), () => is('dokunma ve tuşlar', 'node', ['test/dokunus.mjs']),
  () => is('kopma ve yenileme', 'node', ['test/ag.mjs', '2'], { EL: '0', KOPMA: '1' }), () => is('yarıda giren ve çıkan', 'node', ['test/ag.mjs', '2'], { EL: '0', YARIM: '1' }),
]
const uc = [], isci = async () => { for (let f; (f = sira.shift());) uc.push(await f()) }
await Promise.all([isci(), isci()])
process.exit([...bir, ...iki, ...uc].every(Boolean) ? 0 : 1)

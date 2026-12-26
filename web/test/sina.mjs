// pnpm sina : tip denetimi + kural testleri, derleme, sonra tarayıcı sınamaları aynı anda (~1 dk)
import { spawn } from 'node:child_process'
import path from 'node:path'

const KOK = path.join(import.meta.dirname, '..')
const is = (ad, komut, arg, env = {}) => new Promise(r => { let c = ''; const p = spawn(komut, arg, { cwd: KOK, env: { ...process.env, ...env } }); p.stdout.on('data', d => { c += d }); p.stderr.on('data', d => { c += d }); p.on('close', k => { console.log(`${k ? '✖' : '✔'} ${ad}`); if (k || process.env.UZUN) console.log(c.slice(-3000)); r(!k) }) })
const bir = await Promise.all([is('tip denetimi', 'npx', ['tsc', '--noEmit', '-p', '.']), is('kural testleri', 'node', ['--test', 'test/'])])
const iki = [await is('derleme', 'npx', ['vite', 'build'])]
const uc = await Promise.all([is('görüntü', 'node', ['test/goruntu.mjs']), is('dokunma ve tuşlar', 'node', ['test/dokunus.mjs']), is('üç cihaz, tam el', 'node', ['test/ag.mjs', '3']), is('kopma ve yenileme', 'node', ['test/ag.mjs', '2'], { EL: '0', KOPMA: '1' }), is('yarıda giren ve çıkan', 'node', ['test/ag.mjs', '2'], { EL: '0', YARIM: '1' })])
process.exit([...bir, ...iki, ...uc].every(Boolean) ? 0 : 1)

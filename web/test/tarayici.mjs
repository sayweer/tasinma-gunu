// Başsız Chrome ile sınama araçları: aç, çalıştır, bekle, dokun.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'

export const uyu = t => new Promise(r => setTimeout(r, t))
/** Boş kapıyı işletim sistemi verir: aynı anda çalışan sınamalar birbirinin sunucusuna bağlanmasın. */
export const bosPort = () => new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)) }) })
const cikista = [] // süreç nasıl biterse bitsin açılan her şey kapanır
process.once('exit', () => { for (const f of cikista) f() })
const ac = (komut, arg, secenek) => { const c = spawn(komut, arg, { stdio: 'ignore', ...secenek }); cikista.push(() => c.kill('SIGKILL')); return c }
/** Oyunun kendi sunucusunu boş bir kapıda açar. */
export async function oyunSunucusu() { const port = await bosPort(); ac('node', ['sunucu.mjs', String(port)], { cwd: path.join(import.meta.dirname, '..') }); return port }
/** Başsız Chrome'u geçici profille açar ve hazır olunca döner. Profil silinir, yoksa her sınama ~50 MB bırakır. Yük altında açılırken takılırsa yenisi denenir. */
export async function chrome(ek = []) {
  for (let kez = 0; kez < 3; kez++) {
    const port = await bosPort(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tasinma-'))
    const c = ac('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', ...ek, 'about:blank'])
    cikista.push(() => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 8, retryDelay: 60 }) } catch { /* sistem temizler */ } })
    for (const b = Date.now(); Date.now() - b < 12000; await uyu(120)) {
      try { const l = await (await fetch(`http://127.0.0.1:${port}/json`, { signal: AbortSignal.timeout(2000) })).json(); if (l.some(x => x.type == 'page')) return { c, port } } catch { /* daha açılmadı */ }
    }
    c.kill('SIGKILL')
  }
  throw new Error('Chrome üç denemede de açılmadı')
}
for (const n of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(n, () => process.exit(1))
export async function tarayici({ en = 700, boy = 400, dokunur = false, dpr = 1 } = {}) {
  const { c, port } = await chrome(['--disable-background-timer-throttling', '--disable-renderer-backgrounding'])
  let ws
  for (let i = 0; i < 80 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type == 'page')?.webSocketDebuggerUrl } catch { await uyu(120) } }
  const s = new WebSocket(ws), bek = new Map(), hatalar = []
  await new Promise((r, j) => { s.onopen = r; s.onerror = () => j(new Error('Chrome bağlantısı açılmadı')); setTimeout(() => j(new Error('Chrome bağlantısı 15 sn açılmadı')), 15000).unref() })
  let n = 0
  const y = (method, params = {}) => new Promise((r, j) => { const no = ++n, t = setTimeout(() => { bek.delete(no); j(new Error('Chrome 30 sn cevap vermedi: ' + method)) }, 30000); bek.set(no, v => { clearTimeout(t); r(v) }); s.send(JSON.stringify({ id: no, method, params })) })
  s.onmessage = e => {
    const d = JSON.parse(e.data)
    if (d.id) { bek.get(d.id)?.(d.result ?? d.error); bek.delete(d.id) } else if (d.method == 'Runtime.exceptionThrown') hatalar.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 400)); else if (d.method == 'Runtime.consoleAPICalled' && d.params.type == 'error') hatalar.push(d.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 300))
  }
  await y('Runtime.enable'); await y('Page.enable'); await y('Network.enable'); await y('Emulation.setDeviceMetricsOverride', { width: en, height: boy, deviceScaleFactor: dpr, mobile: dokunur })
  if (dokunur) await y('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  const de = async x => { const r = await y('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(x.slice(0, 80) + ' -> ' + r.exceptionDetails.exception?.description); return r.result?.value }
  const t = {
    y, de, hatalar,
    async ac(url) { await y('Page.navigate', { url }); await t.bekle('window.__hazir===1', 25000) },
    async bekle(kosul, ms = 10000) { const b = Date.now(); while (Date.now() - b < ms) { try { if (await de(kosul)) return true } catch { /* sayfa yükleniyor */ } await uyu(60) } throw new Error('beklenen olmadı: ' + kosul) },
    async tus(code, sn = 0.06) { const k = { code, key: code.replace('Key', '').toLowerCase(), windowsVirtualKeyCode: code == 'Space' ? 32 : code.charCodeAt(3) }; await y('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...k }); await uyu(sn * 1000); await y('Input.dispatchKeyEvent', { type: 'keyUp', ...k }) },
    async dokun(x, yy) { await y('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: yy }] }); await uyu(50); await y('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) },
    /** Parmak sayfayı beklemez: takılan sayfada hareketler birikir, gerçekte olduğu gibi. */
    async sur(x0, y0, x1, y1, sn) { void y('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] }); for (let i = 1; i <= 10; i++) { void y('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * Math.min(1, i / 5), y: y0 + (y1 - y0) * Math.min(1, i / 5) }] }); await uyu(sn * 100) } await y('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) },
    async foto(dosya) { const r = await y('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(dosya, Buffer.from(r.data, 'base64')) },
    kopar: v => y('Network.emulateNetworkConditions', { offline: v, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }),
    kapat() { s.close(); c.kill() },
  }
  return t
}

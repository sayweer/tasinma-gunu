// node cek.mjs on-ek "?denetim&rol=sak" en boy dpr adım... : gerçek zamanlı oynatıp ekran görüntüsü alır.
// adım: sayı = saniye bekle, "foto" = görüntü, "tus:KeyW:1.2" = tuşu basılı tut, "dokun:x:y", "sur:x0:y0:x1:y1:sn", başka her şey = sayfada çalışan JS (dönen değer yazılır)
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const [, , on, sorgu, en, boy, dpr, ...adimlar] = process.argv, port = 9300 + Math.floor(Math.random() * 600), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cek-'))
const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' })
const uyu = t => new Promise(r => setTimeout(r, t))
let ws
for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type == 'page')?.webSocketDebuggerUrl } catch { await uyu(150) } }
const s = new WebSocket(ws), bek = new Map(), gun = new Set()
await new Promise(r => { s.onopen = r })
let n = 0, foto = 0
const y = (method, params = {}) => new Promise(r => { bek.set(++n, r); s.send(JSON.stringify({ id: n, method, params })) })
s.onmessage = e => {
  const d = JSON.parse(e.data)
  if (d.id) { bek.get(d.id)?.(d.result ?? d.error); bek.delete(d.id) } else if (d.method == 'Runtime.consoleAPICalled' && /error|warn/.test(d.params.type)) gun.add(d.params.type + ': ' + d.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 300))
  else if (d.method == 'Runtime.exceptionThrown') gun.add('HATA ' + (d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 500))
}
for (const m of ['Runtime', 'Log', 'Page']) await y(m + '.enable')
const dokunur = +en < 1000
await y('Emulation.setDeviceMetricsOverride', { width: +en, height: +boy, deviceScaleFactor: +dpr, mobile: dokunur }); if (dokunur) await y('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
await y('Page.navigate', { url: (process.env.ADRES ?? 'http://127.0.0.1:5199/') + sorgu })
const de = async x => { const r = await y('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? 'JS HATASI ' + r.exceptionDetails.exception?.description : r.result?.value }
let hazir = false
for (let i = 0; i < 160 && !hazir; i++) { hazir = await de('window.__hazir===1'); if (!hazir) await uyu(120) }
if (!hazir) console.log('AÇILMADI', await de('document.querySelector("#hata")?.textContent'))
const tk = (type, code) => y('Input.dispatchKeyEvent', { type, code, key: code.replace('Key', '').toLowerCase(), windowsVirtualKeyCode: code == 'Space' ? 32 : code.charCodeAt(3) })
const dk = (type, p) => y('Input.dispatchTouchEvent', { type, touchPoints: p })
for (const a of adimlar) {
  const p = a.split(':')
  if (/^[\d.]+$/.test(a)) await uyu(+a * 1000)
  else if (a == 'foto') { const r = await y('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); fs.writeFileSync(`${on}-${foto++}.jpg`, Buffer.from(r.data, 'base64')) } else if (p[0] == 'tus') { await tk('rawKeyDown', p[1]); await uyu(+(p[2] ?? 0.06) * 1000); await tk('keyUp', p[1]) } else if (p[0] == 'dokun') { await dk('touchStart', [{ x: +p[1], y: +p[2] }]); await uyu(60); await dk('touchEnd', []) } else if (p[0] == 'sur') {
    const [x0, y0, x1, y1, sn] = p.slice(1).map(Number), k = 12; await dk('touchStart', [{ x: x0, y: y0 }])
    for (let i = 1; i <= k; i++) { await dk('touchMove', [{ x: x0 + (x1 - x0) * Math.min(1, i / 6), y: y0 + (y1 - y0) * Math.min(1, i / 6) }]); await uyu(sn * 1000 / k) }
    await dk('touchEnd', [])
  } else { const r = await de(a); if (r !== undefined) console.log('>', typeof r == 'string' ? r : JSON.stringify(r)) }
}
if (gun.size) console.log([...gun].slice(0, 8).join('\n'))
s.close(); c.kill(); await uyu(200); process.exit(0)

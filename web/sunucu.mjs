// Oyunu yerel ağda sunar ve odadaki cihazları birbirine bağlar. node sunucu.mjs [port] ; oyun kuralı bilmez, yalnız mesaj taşır.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { WebSocketServer } from 'ws'

const EN_COK = 6, BEKLE = 25_000 // kopan oyuncunun yeri bu kadar ms tutulur
const KOK = path.join(import.meta.dirname, 'dist')
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.hdr': 'application/octet-stream', '.svg': 'image/svg+xml', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
let port = +(process.argv[2] || 5198)

const adresler = () => Object.entries(os.networkInterfaces()).sort(([a], [b]) => /^en/.test(b) - /^en/.test(a) || a.localeCompare(b)).flatMap(([, l]) => l).filter(i => i.family == 'IPv4' && !i.internal).map(i => i.address)

const s = http.createServer((q, r) => {
  let p
  try { p = decodeURIComponent(new URL(q.url, 'http://x').pathname) } catch { r.writeHead(400).end(); return }
  if (p == '/adres') { r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(adresler())); return }
  const f = path.join(KOK, p == '/' ? 'index.html' : p)
  if (!f.startsWith(KOK + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404).end('yok'); return }
  r.writeHead(200, { 'content-type': TIP[path.extname(f)] || 'application/octet-stream', 'content-length': fs.statSync(f).size, 'cache-control': p.startsWith('/assets/') ? 'public,max-age=31536000,immutable' : 'no-cache', 'x-content-type-options': 'nosniff' })
  if (q.method == 'HEAD') r.end(); else fs.createReadStream(f).pipe(r)
})

/** oda kodu -> Map(kimlik -> {ad, cift, ws, sil}); ilk bağlı kişi odanın kurucusudur. */
const odalar = new Map()
const w = new WebSocketServer({ server: s, path: '/es', maxPayload: 32768 })
const yolla = (c, m) => { if (c?.readyState == 1) c.send(JSON.stringify(m)) }
const duyur = oda => { const m = { t: 'kisiler', L: [...oda].map(([kim, k]) => ({ kim, ad: k.ad, cift: k.cift, bagli: !!k.ws })) }; for (const k of oda.values()) yolla(k.ws, m) }

/** Aynı odada iki kişi aynı adı taşımasın: ikincisi numara alır. */
const tekAd = (oda, kim, ad) => { const var_ = new Set([...oda].filter(([k]) => k != kim).map(([, k]) => k.ad)); let y = ad; for (let i = 2; var_.has(y); i++) y = `${[...ad].slice(0, 10).join('')} ${i}`; return y }

w.on('connection', (c, q) => {
  const u = new URL(q.url, 'http://x').searchParams, kod = (u.get('oda') || '').toUpperCase(), kim = u.get('kim') || '', istenen = [...(u.get('ad') || 'Oyuncu').replace(/[\p{C}<>&"]/gu, '').trim()].slice(0, 12).join('') || 'Oyuncu'
  if (!/^[A-Z0-9]{4}$/.test(kod) || !/^[a-z0-9]{8,16}$/.test(kim)) { c.close(4000, 'kod'); return }
  const oda = odalar.get(kod) ?? new Map(), eski = oda.get(kim), ad = tekAd(oda, kim, istenen), cift = Math.min(99, Math.max(0, parseInt(u.get('cift') || '0', 10) || 0))
  if (!eski && oda.size >= EN_COK) { yolla(c, { t: 'dolu' }); c.close(4001, 'dolu'); return }
  if (eski) { clearTimeout(eski.sil); const o = eski.ws; eski.ws = c; eski.ad = ad; eski.cift = cift; if (o && o !== c) { o.close(4003, 'baska sekme'); setTimeout(() => o.terminate(), 2000).unref() } } else oda.set(kim, { ad, cift, ws: c, sil: 0 })
  odalar.set(kod, oda); c.canli = true; c.on('pong', () => { c.canli = true }); c.on('error', () => {}); duyur(oda)
  c.on('message', m => { const k = oda.get(kim); if (k?.ws !== c) return; const d = `{"k":"${kim}","m":${m.toString()}}`; for (const [b, o] of oda) if (b != kim && o.ws?.readyState == 1) o.ws.send(d) })
  c.on('close', kapanis => {
    const k = oda.get(kim)
    if (k?.ws !== c) return
    const cik = () => { oda.delete(kim); if (!oda.size) odalar.delete(kod); else duyur(oda) }
    k.ws = null
    if (kapanis == 4002) { cik(); return } // kendi isteğiyle çıktı
    k.sil = setTimeout(cik, BEKLE); duyur(oda)
  })
})
setInterval(() => { for (const c of w.clients) { if (!c.canli) { c.terminate(); continue } c.canli = false; c.ping() } }, 8000)
w.on('error', () => {})
s.on('error', e => { // kapı doluysa sıradakini dener
  if (e.code == 'EADDRINUSE' && !process.argv[2] && port < 5212) { port++; s.listen(port, '0.0.0.0') } else { console.error('Sunucu açılamadı:', e.message); process.exit(1) }
})
s.on('listening', () => console.log('Oyun hazır:\n  bu bilgisayar  http://localhost:' + port + '\n' + adresler().map(i => `  telefon        http://${i}:${port}`).join('\n')))
s.listen(port, '0.0.0.0')

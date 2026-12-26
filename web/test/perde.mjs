// node test/perde.mjs [el] : botlar oynarken kameranın kaç kez duvarın, kapı kanadının ya da mobilyanın içinde kaldığını sayar (saniyede 10 örnek, iki rol).
// Eşyalar sayılmaz: önü kesen eşya zaten saydamlaşır. Temiz sonuç: duvarda en çok 4 örnek (silinirken yakalanan kare); solan mobilya ve önünden geçen kedi birkaç örnek çıkabilir.
import { oyunSunucusu, tarayici } from './tarayici.mjs'
const EL = +(process.argv[2] ?? 4), PORT = await oyunSunucusu(), kur = (rol, k) => `(() => { const o = __o; o.kayit.el = 9; o.basla('${rol}'); if ('${rol}' == 'nak') new o.BotNakliyeci(o.el, o.HUYLAR[${k} % 4]); else new o.BotSaklanan(o.el, o.ben, .8) })()`, dene = `(() => {
  const o = __o, T = o.T, r = Object.assign(new T.Raycaster(), { camera: o.K }), A = new T.Vector3(), sonuc = {}; let ornek = 0, kapali = 0, i = 0
  const ad = m => { for (let q = m; q && q !== o.S; q = q.parent) if (q.name) return q.name; return [m.type, m.geometry.type, ...m.getWorldPosition(new T.Vector3()).toArray().map(v => v.toFixed(1))].join(' ') }, icinde = (m, L) => { for (let w = m; w; w = w.parent) if (L.has(w) || !w.visible) return true; return false }
  for (; i < 50 && o.mod == 'el' && o.el.evre != 'bitti'; i++) {
    o.ilerle(.1); const n = o.el.nak, b = o.ben, q = o.kam.kedi, e = b?.esya, bakis = o.kam.bakis
    if (!['nak', 'sak', 'kedi'].includes(bakis) || b?.durum == 'kamyonda') continue
    const [h, Y] = bakis == 'kedi' ? [q, [.15, .3]] : bakis == 'nak' || e.tasiniyor ? [n, [.9, 1.3, 1.65]] : [e, [.3, .6, .9].map(p => p * e.tur.h)], haric = new Set([o.nakG.kok, ...[...o.gorunum.values()].map(g => g.kok)]); ornek++
    let ilk = null, gor = false
    for (const y of Y) { A.set(h.x, h.y + y, h.z).sub(o.K.position); const u = A.length(); r.set(o.K.position, A.normalize()); r.near = .02; r.far = u - .15; const v = r.intersectObjects(o.S.children, true).find(q => q.object.isMesh && !q.object.material?.transparent && !icinde(q.object, haric)); if (v) ilk ??= ad(v.object); else gor = true }
    if (!gor) { kapali++; (sonuc[ilk] ??= []).push('hedef ' + [h.x, h.y, h.z].map(v => v.toFixed(2)) + ' kamera ' + o.K.position.toArray().map(v => v.toFixed(2))) }
  }
  return JSON.stringify({ bitti: i < 50, ornek, kapali, sonuc: Object.fromEntries(Object.entries(sonuc).map(([a, l]) => [a, l.length + ' örnek, ilki ' + l[0]])) }) })()`
let kotu = 0
await Promise.all([['nak', 402, 874], ['sak', 402, 874], ['sak', 844, 390]].map(async ([rol, en, boy]) => {
  const t = await tarayici({ en, boy }); await t.ac(`http://127.0.0.1:${PORT}/?denetim&k=dusuk&sessiz`)
  let ornek = 0, kapali = 0; const sonuc = {}
  for (let i = 0; i < EL; i++) { await t.de(kur(rol, i)); for (let s; !s?.bitti;) { s = JSON.parse(await t.de(dene)); ornek += s.ornek; kapali += s.kapali; Object.assign(sonuc, s.sonuc) } }
  kotu += Object.entries(sonuc).filter(([a, y]) => !/masa|koltuk|sehpa|kedi/.test(a) && parseInt(y) > 4).length; console.log(rol, `${en}x${boy}`, `${kapali}/${ornek} örnek kapalı`, sonuc); t.kapat()
}))
// Duran eşyanın kamerası da durulur: odanın her noktasında, şömine rafında bile kendi kendine dönüp durmaz.
const t = await tarayici({ en: 402, boy: 874 }); await t.ac(`http://127.0.0.1:${PORT}/?denetim&k=dusuk&sessiz`)
const donen = JSON.parse(await t.de(`(() => { const o = __o, L = []; o.kayit.el = 9; o.basla('sak'); o.el.adim = () => {}; const e = o.ben.esya; o.kam.gec('sak', true)
  for (const y of [0, 1.46]) for (let x = -3.4; x <= 3.41; x += .2) for (let z = -2.9; z <= (y ? -2.6 : 2.5); z += .2) { if (y && (x < -.7 || x > 1.6)) continue
    e.x = x; e.z = z; e.y = y; o.kam.yaw = 0; o.kam.serbest = 0; for (let i = 0; i < 90; i++) o.kam.adim(1 / 30, o.el, o.ben, 9); const a = o.kam.yaw; for (let i = 0; i < 45; i++) o.kam.adim(1 / 30, o.el, o.ben, 9); if (Math.abs(o.kam.yaw - a) > .5) L.push([x.toFixed(1), y, z.toFixed(1)].join('/')) }
  return JSON.stringify(L) })()`)); t.kapat(); console.log('kendi kendine dönen kamera:', donen.length, donen.slice(0, 8).join('  '))
process.exit(kotu || donen.length ? 1 : 0)

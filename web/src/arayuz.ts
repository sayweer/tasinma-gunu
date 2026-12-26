// Dokunmatik, fare ve klavye girişi + ekran yazıları. Oyun kuralı bilmez; yalnız niyet üretir.
import { HUNER, type Huner } from './cekirdek/katalog.ts'
import { sesAc } from './ses.ts'
import { uyanikTut } from './uyanik.ts'
import { Yazilar, type Onem } from './mesaj.ts'

export const $ = <E extends HTMLElement = HTMLElement>(s: string): E => document.querySelector<E>(s)!
export const gir = { x: 0, z: 0, bakDX: 0, bakDY: 0 }
export const dokunmatik = matchMedia('(pointer:coarse)').matches
document.body.classList.toggle('dokunmatik', dokunmatik)
type Is = (n?: number) => void
const olay = new Map<string, Is>()
export const uzerine = (ad: string, f: Is): void => { olay.set(ad, f) }
const at = (ad: string, n?: number): void => olay.get(ad)?.(n)
/** Kucaktayken bütün ekran denge alanıdır: kaydırma yönü sorulur. */
export const ayar = { denge: false }

const cub = $('#cubuk2'), topuz = $('#topuz'), tv = $('#c'), YR = 56
interface Parmak { id: number; x: number; y: number; son: number; iz: [number, number, number][] }
let sol: Parmak | null = null, sag: Parmak | null = null
const parmak = (e: PointerEvent): Parmak => ({ id: e.pointerId, x: e.clientX, y: e.clientY, son: 0, iz: [[e.timeStamp, e.clientX, e.clientY]] })
tv.addEventListener('pointerdown', e => {
  sesAc(); tv.setPointerCapture(e.pointerId)
  const solda = e.pointerType != 'mouse' && e.clientX < innerWidth * 0.5 && !ayar.denge
  if (solda && !sol) { sol = parmak(e); cub.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;opacity:1`; topuz.style.transform = '' } else if (!sag) sag = parmak(e)
})
tv.addEventListener('pointermove', e => {
  if (sol && e.pointerId == sol.id) {
    let dx = e.clientX - sol.x, dy = e.clientY - sol.y
    const u = Math.hypot(dx, dy)
    if (u > YR) { sol.x += dx * (1 - YR / u); sol.y += dy * (1 - YR / u); dx *= YR / u; dy *= YR / u; cub.style.left = sol.x + 'px'; cub.style.top = sol.y + 'px' }
    topuz.style.transform = `translate(${dx}px,${dy}px)`; gir.x = dx / YR; gir.z = dy / YR
    if (ayar.denge) kayma(sol, e)
  } else if (sag && e.pointerId == sag.id) { gir.bakDX += e.clientX - sag.x; gir.bakDY += e.clientY - sag.y; sag.x = e.clientX; sag.y = e.clientY; kayma(sag, e) }
})
/**
 * Hızlı yatay kaydırma: sallama ya da denge. Süre, olayın işlendiği an değil parmağın hareket ettiği anla ölçülür;
 * kare atlayan cihazda birleşen ara konumlar da sayılır.
 */
function kayma(p: Parmak, e: PointerEvent): void {
  const ara = e.getCoalescedEvents?.() ?? []
  for (const q of ara.length ? ara : [e]) {
    const t = q.timeStamp
    p.iz = p.iz.filter(a => t - a[0] < 190); p.iz.push([t, q.clientX, q.clientY])
    const a = p.iz[0]!, dx = q.clientX - a[1], dy = q.clientY - a[2]
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5 && t - p.son > 260) { p.son = t; p.iz = []; at('kaydir', Math.sign(dx)) }
  }
}
const birak = (e: PointerEvent): void => { if (sol && e.pointerId == sol.id) { sol = null; gir.x = gir.z = 0; cub.style.opacity = '0' } if (sag && e.pointerId == sag.id) sag = null }
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) tv.addEventListener(n, birak as EventListener)

const tus: Record<string, boolean> = {}
const YON: Record<string, string> = { KeyW: 'i', ArrowUp: 'i', KeyS: 'g', ArrowDown: 'g', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }
const TUS: Record<string, [string, number?]> = { Space: ['bosluk'], KeyQ: ['q', -1], KeyE: ['e', 1], KeyF: ['civi'], KeyR: ['zar'], Escape: ['cik'] }
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey) return
  sesAc(); const h = YON[e.code]
  if (h) { if (!tus[h] && (h == 'l' || h == 'r')) at('yon', h == 'r' ? 1 : -1); tus[h] = true; e.preventDefault() }
  if (e.repeat) return
  const t = TUS[e.code]
  if (t) { if (e.code == 'Space') { if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur(); e.preventDefault() } at(t[0], t[1]) }
})
addEventListener('keyup', e => { const h = YON[e.code]; if (h) tus[h] = false })
addEventListener('blur', () => { for (const k in tus) tus[k] = false; gir.x = gir.z = 0; sol = sag = null; cub.style.opacity = '0' })
export function istek(): { x: number; z: number } {
  let x = gir.x + (tus.r ? 1 : 0) - (tus.l ? 1 : 0), z = gir.z + (tus.g ? 1 : 0) - (tus.i ? 1 : 0)
  const u = Math.hypot(x, z)
  if (u > 1) { x /= u; z /= u }
  return { x, z }
}
export const tusBirak = (): void => { for (const k in tus) tus[k] = false }
for (const b of document.querySelectorAll<HTMLElement>('[data-is]')) {
  const n = b.dataset.n == null ? undefined : +b.dataset.n
  // oyun içi düğmeler dokunur dokunmaz, menü düğmeleri parmak kalkınca çalışır
  const oyunIci = !!b.closest('.tus')
  b.addEventListener(oyunIci ? 'pointerdown' : 'click', e => { if (oyunIci) e.preventDefault(); e.stopPropagation(); sesAc(); at(b.dataset.is!, n) })
  if (oyunIci) b.addEventListener('keydown', e => { if (e.key == 'Enter') at(b.dataset.is!, n) })
}
for (const n of ['pointerup', 'touchend', 'click']) addEventListener(n, () => { sesAc(); if (dokunmatik) uyanikTut() }, { passive: true }) // iOS sesi ve videoyu parmak kalkınca açar

// ---------- yazılar ----------
export const yaz = (id: string, t: string | number): void => { const e = $('#' + id), s = String(t); if (e.textContent !== s) e.textContent = s }
export const goster = (id: string, v: boolean): void => { $('#' + id).classList.toggle('yok', !v) }
export const etkin = (id: string, v: boolean): void => { $('#' + id).toggleAttribute('data-kapali', !v) }
let afT = 0, dersGeri: (ad: string) => void = () => {}
const yazilar = new Yazilar(ad => dersGeri(ad))
/** Okunamadan silinen dersi geri alan işlev. */
export const dersGeriAl = (f: (ad: string) => void): void => { dersGeri = f }
/** Her karede: sıradaki yazıyı gösterir. */
export function yaziAdim(dt: number): void { yazilar.adim(dt, $('#afis').classList.contains('gor')); const y = yazilar.simdi, e = $('#ipucu'); if (y && e.textContent != y.metin) e.textContent = y.metin; e.classList.toggle('gor', !!y) }
export function ipucu(t: string, s = 3, onem: Onem = 0, ders: string | null = null): void { yazilar.ekle(t, s, onem, ders) }
export function afis(b: string, y = '', s = 1.8): void { yaz('afisB', b); yaz('afisY', y); $('#afis').classList.add('gor'); yazilar.duyuru(); clearTimeout(afT); afT = window.setTimeout(() => $('#afis').classList.remove('gor'), s * 1000) }
export const yaziSil = (): void => { yazilar.sil(); $('#ipucu').classList.remove('gor'); $('#afis').classList.remove('gor') }
/** Hüner simgeleri: hem rozette hem ses düğmesinde. */
const HUNER_IM: Record<Huner, string> = {
  hizli: '<path d="M4 5l7 7-7 7M12 5l7 7-7 7"/>', yayli: '<path d="M6 21l12-3-12-3 12-3-12-3M12 9V2.5M8.5 5.5 12 2l3.5 3.5"/>', yanki: '<path d="M4.5 12h.01M9 8a6 6 0 0 1 0 8M13.5 5a10.5 10.5 0 0 1 0 14M18 2.5a15 15 0 0 1 0 19"/>',
  agir: '<path d="M7.5 9h9l3 11h-15zM12 9a3 3 0 1 0-.01 0"/>', buhar: '<path d="M7 21c-3-4 3-6 0-10s2-6 1-8M12.5 21c-3-4 3-6 0-10s2-6 1-8M18 21c-3-4 3-6 0-10s2-6 1-8"/>', isik: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  sinsi: '<path d="M3 12c3-5 6-7 9-7s6 2 9 7c-3 5-6 7-9 7s-6-2-9-7zM4 20 20 4"/>',
}
const hunerIm = (h: Huner): string => `<g fill="none" stroke="#3a1f0d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${HUNER_IM[h]}</g>`
/** Hüner rozeti: simge ve adı. */
export const hunerRozet = (h: Huner): string => `<svg viewBox="0 0 24 24" aria-hidden="true">${hunerIm(h)}</svg>${HUNER[h].ad}`
const NOTA = $('#bSes svg.im').innerHTML
let hunerSon = ''
/** Oyuncunun eşyasının hüneri: rozet ve ses düğmesi. */
export function hunerYaz(h: Huner): void {
  if (h == hunerSon) return
  hunerSon = h; const { dugme } = HUNER[h], r = $('#huner')
  r.innerHTML = hunerRozet(h); r.classList.remove('yeni'); void r.offsetWidth; r.classList.add('yeni')
  $('#bSes svg.im').innerHTML = dugme ? hunerIm(h) : NOTA; $('#bSes .tusAd').textContent = dugme ?? 'Ses çıkar'
}
/** Kedi olan oyuncunun ses düğmesi. */
export function kediYaz(): void { if (hunerSon == 'miyav') return; hunerSon = 'miyav'; $('#bSes svg.im').innerHTML = NOTA; $('#bSes .tusAd').textContent = 'Miyavla' }
export const ikon = (tur: string): string => `v/ikon-${tur}.webp`
let listeSon = ''
/** acele: müşterinin o an istediği tür ve kalan süresi; listede çerçevesi yanar, süresi altında erir. */
export function liste(L: { tur: string; tamam: boolean }[], ben: string | null, acele: { tur: string; t: number; tam: number } | null): void {
  const s = L.map(l => l.tur + +l.tamam).join() + ben + (acele?.tur ?? '')
  if (acele) $('#liste').style.setProperty('--u', (acele.t / acele.tam).toFixed(3))
  if (s == listeSon) return
  listeSon = s; let b = ben, a = acele?.tur
  $('#liste').innerHTML = L.map(l => { const o = !l.tamam && l.tur == b; const h = !l.tamam && l.tur == a; if (o) b = null; if (h) a = undefined; return `<span class="es${l.tamam ? ' ok' : ''}${o ? ' ben' : ''}${h ? ' acele' : ''}"><img src="${ikon(l.tur)}" alt=""></span>` }).join('')
}
/** Haftanın yedi günü: geçilenin yıldızları, açık gün ve kilitliler. */
export function hafta(L: { ad: string; kisa: string; yildiz: number; kilit: boolean; sec: boolean }[]): void {
  document.querySelectorAll<HTMLButtonElement>('#hafta button').forEach((b, i) => {
    const g = L[i]!; b.disabled = g.kilit; b.className = g.sec ? 'sec' : ''; b.setAttribute('aria-pressed', String(g.sec)); b.setAttribute('aria-label', `${g.ad}, ${g.kilit ? 'kilitli' : g.yildiz + ' yıldız'}`)
    b.innerHTML = `${g.kisa}<i>${[1, 2, 3].map(n => `<b class="${n <= g.yildiz ? 'var' : ''}"></b>`).join('')}</i>`
  })
}
/** yarim: bir yük daha götürünce sıradaki çivi geri gelir. */
export function civiler(n: number, top: number, yarim = false): void { $('#civiler').innerHTML = Array.from({ length: top }, (_, i) => `<i class="${i < n ? '' : i == n && yarim ? 'yarim' : 'bos'}"></i>`).join('') }
/** Düğme çevresindeki halka: u 0 boş, 1 dolu. */
export function halka(id: string, u: number): void { $(`#${id} .d`).style.strokeDashoffset = String(240 * (1 - u)) }
export const sureYaz = (s: number): string => { s = Math.ceil(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }

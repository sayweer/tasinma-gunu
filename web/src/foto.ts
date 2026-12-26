// Kaçış fotoğrafı: sonuç sahnesi polaroid çerçeveye konur; telefonda paylaşılır, paylaşım yoksa dosya olarak iner.
const EN = 1080, KENAR = 60, ALT = 210

/** kaynak: az önce çizilmiş oyun tuvali. Dik ekranda sahnenin üst yarısı, yatayda yazının karşısındaki sağ yan alınır. */
export function polaroid(kaynak: HTMLCanvasElement, baslik: string, alt: string): HTMLCanvasElement {
  const c = document.createElement('canvas'), x = c.getContext('2d')!, ic = EN - 2 * KENAR, w = kaynak.width, h = kaynak.height, dik = h > w
  const k = dik ? w : h, sx = dik ? 0 : Math.min(w - k, w * 0.7 - k / 2), sy = dik ? Math.min(h * 0.02, h - k) : 0
  c.width = EN; c.height = ic + KENAR + ALT
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(kaynak, sx, sy, k, k, KENAR, KENAR, ic, ic)
  x.strokeStyle = '#3a1f0d22'; x.lineWidth = 2; x.strokeRect(KENAR, KENAR, ic, ic)
  const yazi = (t: string, y: number, boy: number, kalin: number, renk: string): void => { x.font = `${kalin} ${boy}px ${getComputedStyle(document.body).fontFamily}`; const o = Math.min(1, (ic - 20) / x.measureText(t).width); x.font = `${kalin} ${Math.floor(boy * o)}px ${getComputedStyle(document.body).fontFamily}`; x.fillStyle = renk; x.textAlign = 'center'; x.fillText(t, EN / 2, y) }
  yazi(baslik, KENAR + ic + 92, 62, 900, '#3a1f0d'); yazi(alt, KENAR + ic + 152, 34, 600, '#8a5a2c')
  return c
}
/** Paylaşım penceresi ya da indirme. Kullanıcı vazgeçerse sessizce biter. */
export async function fotoVer(c: HTMLCanvasElement): Promise<void> {
  const b = await new Promise<Blob | null>(r => c.toBlob(r, 'image/jpeg', 0.92)); if (!b) return
  const f = new File([b], 'tasinma-gunu.jpg', { type: 'image/jpeg' })
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Taşınma Günü' }); return } catch (e) { if ((e as Error).name == 'AbortError') return } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000)
}

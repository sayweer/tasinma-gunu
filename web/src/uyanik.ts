// Ekranı açık tutar: saklanan oyuncu kıpırdamadan, yani ekrana dokunmadan bekler; telefon kilitlenirse elden düşer.
// Güvenli adreste tarayıcının kendi izni kullanılır. Yerel ağdaki http adresinde bu izin yoktur; sessiz bir video oynatılır (uyanik.mp4: NoSleep.js, MIT).
import mp4 from './uyanik.mp4?inline'

let kilit: WakeLockSentinel | null = null, video: HTMLVideoElement | null = null, istek = false, bekliyor = false

/** Dokunuş içinden çağrılmalı: video yalnız kullanıcı hareketiyle başlar. Kilidi sistem bırakırsa sonraki dokunuş yeniden alır. */
export function uyanikTut(): void {
  istek = true
  if (navigator.wakeLock) { al(); return }
  if (video) { if (video.paused) void video.play().catch(() => {}); return }
  video = document.createElement('video'); video.src = mp4; video.title = 'Taşınma Günü'
  video.setAttribute('playsinline', ''); video.disableRemotePlayback = true
  // `loop` kullanılmaz: WebKit döngüdeki videoda ekranın kapanmasına izin verir
  video.addEventListener('timeupdate', () => { if (video && video.currentTime > 0.5) video.currentTime = Math.random() * 0.2 })
  video.play().catch(() => { video = null })
}
/** Telefonda adres çubuğu yer kaplamasın; iPhone Safari desteklemez, orada Ana Ekrana Ekle aynı işi görür. */
export function tamEkran(): void { if (document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}) }
function al(): void {
  if (kilit || bekliyor) return
  bekliyor = true
  navigator.wakeLock.request('screen').then(k => { kilit = k; k.addEventListener('release', () => { kilit = null }) }).catch(() => {}).finally(() => { bekliyor = false })
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && istek) uyanikTut() })

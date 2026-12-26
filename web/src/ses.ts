// Bütün sesler kodla üretilir; dosya inmez. İlk dokunuşta açılır. Yer verilen ses uzaklığa ve yöne göre duyulur.
import type { SesAdi } from './cekirdek/katalog.ts'
import { kis } from './cekirdek/sayi.ts'
import { oku, yazD } from './depo.ts'

/** Ölçülerek seçildi: en gür ses (çivi) 0,9'u geçmez, eşyalar telefon hoparlöründe duyulur. */
const ANA_SES = 0.98
let c: AudioContext | null = null, ana: GainNode | null = null, gur: AudioBuffer | null = null, muzikK: GainNode | null = null
export let acik = oku('tg:ses') != '0'
const kulak = { x: 0, z: 0, yon: 0, icerde: true }
export interface Yer { x: number; z: number }

export function sesAc(): void {
  if (!c) {
    try {
      c = new AudioContext(); ana = c.createGain(); ana.gain.value = acik ? ANA_SES : 0
      const s = c.createDynamicsCompressor(); ana.connect(s).connect(c.destination)
      muzikK = c.createGain(); muzikK.gain.value = 0.0; muzikK.connect(ana)
      gur = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      if (yagmurIst) yagmurSesi(true)
    } catch { return }
  }
  if (c.state != 'running') c.resume().catch(() => {})
}
document.addEventListener('visibilitychange', () => { if (!c) return; if (document.hidden) c.suspend().catch(() => {}); else c.resume().catch(() => {}) })
let yagmurIst = false, yagmurDur: (() => void) | null = null
/** Yağmurlu elin sürekli hışırtısı: iki ayrı hızda dönen gürültü, tekrar ettiği duyulmaz. Yağmur bitince kaynaklar kapanır. */
export function yagmurSesi(v: boolean): void {
  yagmurIst = v
  if (!v) { yagmurDur?.(); yagmurDur = null; return }
  if (!c || !gur || !ana || yagmurDur) return
  const x = c, k = x.createGain(), L: AudioBufferSourceNode[] = []; k.gain.value = 0; k.connect(ana)
  for (const [hiz, f, guc] of [[0.83, 900, 0.5], [1.13, 3400, 0.22]] as const) { const n = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(); n.buffer = gur; n.loop = true; n.playbackRate.value = hiz; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 0.5; g.gain.value = guc; n.connect(b).connect(g).connect(k); n.start(); L.push(n) }
  k.gain.setTargetAtTime(0.11, x.currentTime, 0.7)
  yagmurDur = () => { k.gain.setTargetAtTime(0, x.currentTime, 0.4); for (const n of L) n.stop(x.currentTime + 2); L[0]!.onended = () => k.disconnect() }
}
export function sesDegis(): boolean { acik = !acik; yazD('tg:ses', acik ? '1' : '0'); if (ana) ana.gain.value = acik ? ANA_SES : 0; return acik }
export function dinle(x: number, z: number, yon: number): void { kulak.x = x; kulak.z = z; kulak.yon = yon; kulak.icerde = z < 3.4 }

/** Sesin gideceği düğüm: yer verilirse uzaklık, yön ve duvar boğukluğu eklenir. */
function cikis(yer?: Yer | null, guc = 1): AudioNode {
  if (!yer || !c || !ana) return ana!
  const dx = yer.x - kulak.x, dz = yer.z - kulak.z, u = Math.hypot(dx, dz), g = c.createGain()
  g.gain.value = guc * kis(1.15 - u / 9.5, 0.06, 1)
  let son: AudioNode = g
  if (kulak.icerde != yer.z < 3.4) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; g.connect(f); g.gain.value *= 0.45; son = f }
  if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = u < 0.3 ? 0 : kis(-Math.sin(Math.atan2(dx, dz) - kulak.yon) * Math.min(1, u / 2), -0.85, 0.85); son.connect(p); son = p }
  son.connect(ana)
  return g
}
const zarf = (g: GainNode, t: number, a: number, p: number, s: number): void => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, p), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + s) }
interface Ayar { tip?: OscillatorType; ge?: number; c?: AudioNode; a?: number; tit?: [number, number] }
function ton(f0: number, f1: number, s: number, p = 0.2, o: Ayar = {}): void {
  if (!c || !acik) return
  const t = c.currentTime + (o.ge ?? 0), os = c.createOscillator(), g = c.createGain()
  os.type = o.tip ?? 'sine'; os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + s)
  if (o.tit) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.tit[0]; lg.gain.value = o.tit[1]; l.connect(lg).connect(os.frequency); l.start(t); l.stop(t + s) }
  zarf(g, t, o.a ?? 0.006, p, s); os.connect(g).connect(o.c ?? ana!); os.start(t); os.stop(t + s + 0.02)
}
function hisir(f: number, q: number, s: number, p = 0.2, o: Ayar & { f1?: number } = {}): void {
  if (!c || !acik) return
  const t = c.currentTime + (o.ge ?? 0), n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain()
  n.buffer = gur; n.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (o.f1) b.frequency.exponentialRampToValueAtTime(o.f1, t + s); b.Q.value = q
  zarf(g, t, o.a ?? 0.004, p, s); n.connect(b).connect(g).connect(o.c ?? ana!); n.start(t, Math.random() * 0.5); n.stop(t + s + 0.02)
}
const rs = (a: number, b: number): number => a + Math.random() * (b - a)

/** Eşyaların kendi sesleri. */
const ESYA: Record<SesAdi, (c: AudioNode) => void> = {
  islik: c => { ton(1500, 2350, 0.85, 0.16, { c, a: 0.18, tit: [28, 60] }); hisir(3200, 2, 0.85, 0.10, { c, a: 0.12 }) },
  vak: c => { for (const g of [0, 0.19]) { ton(430, 250, 0.15, 0.30, { c, tip: 'sawtooth', ge: g, tit: [60, 50] }); hisir(1200, 4, 0.13, 0.25, { c, ge: g }) } },
  zil: c => { for (let i = 0; i < 14; i++) { ton(i % 2 ? 1480 : 1860, i % 2 ? 1470 : 1850, 0.05, 0.25, { c, tip: 'triangle', ge: (i > 6 ? 0.16 : 0) + i * 0.043 }) } },
  can: c => { for (const [f, p] of [[392, 0.19], [784, 0.09], [1080, 0.05], [1570, 0.035]] as const) ton(f, f * 0.995, 1.5, p, { c }) },
  tel: c => { [196, 247, 294, 392, 494, 588].forEach((f, i) => ton(f, f * 0.997, 0.9, 0.12, { c, tip: 'triangle', ge: i * 0.028 })) },
  metal: c => { for (const f of [rs(700, 900), 1730, 2590, 3380]) ton(f, f * 0.99, rs(0.2, 0.45), 0.11, { c, tip: 'triangle' }); hisir(4000, 2, 0.05, 0.2, { c }) },
  ahsap: c => { for (const g of [0, 0.15]) { ton(260, 150, 0.09, 0.25, { c, ge: g }); hisir(900, 3, 0.05, 0.2, { c, ge: g }) } ton(310, 420, 0.24, 0.05, { c, tip: 'sawtooth', ge: 0.3, tit: [31, 60] }) },
  cam: c => { for (const f of [2093, 3136, 4400]) ton(f, f * 0.998, 0.6, 0.09, { c }); ton(2500, 2490, 0.4, 0.07, { c, ge: 0.13 }) },
  plastik: c => { ton(210, 640, 0.13, 0.26, { c, tip: 'triangle' }); ton(520, 180, 0.17, 0.18, { c, tip: 'triangle', ge: 0.13 }) },
  kumas: c => { hisir(420, 0.8, 0.32, 1, { c, a: 0.05, f1: 240 }); ton(720, 1150, 0.13, 0.17, { c, ge: 0.1 }) },
  motor: c => { ton(72, 128, 0.9, 0.22, { c, tip: 'sawtooth', a: 0.2 }); hisir(1500, 0.7, 0.9, 0.13, { c, a: 0.2, f1: 2600 }) },
  radyo: c => { hisir(1800, 1.2, 0.8, 0.07, { c, a: 0.05 }); [523, 659, 587, 784].forEach((f, i) => ton(f, f, 0.15, 0.10, { c, tip: 'square', ge: 0.06 + i * 0.16 })) },
  su: c => { for (let i = 0; i < 5; i++) { const f = rs(280, 620); ton(f, f * 1.9, 0.09, 0.20, { c, ge: i * 0.12 + rs(0, 0.05) }) } hisir(700, 1, 0.6, 0.08, { c, f1: 380 }) },
  domuz: c => { for (const g of [0, 0.2]) { hisir(650, 5, 0.14, 0.5, { c, ge: g, f1: 420 }); ton(190, 130, 0.14, 0.16, { c, tip: 'sawtooth', ge: g, tit: [44, 40] }) } },
  kisne: c => { ton(1250, 480, 0.75, 0.16, { c, tip: 'sawtooth', a: 0.05, tit: [13, 130] }); hisir(1700, 1.5, 0.6, 0.10, { c, f1: 700 }) },
  top: c => { [0, 0.2, 0.34, 0.43].forEach((g, i) => { ton(190 + i * 16, 95, 0.12, 0.27 * (1 - i * 0.2), { c, ge: g }); hisir(1100, 3, 0.03, 0.12, { c, ge: g }) }) },
  fis: c => { hisir(5200, 0.8, 0.5, 0.22, { c, a: 0.02 }); ton(150, 420, 0.1, 0.24, { c, ge: 0.46 }) },
}
/** Düzeyler ölçülerek ayarlandı: eşya sesleri birbirine yakın (yaklaşık −17 dB), elde müzik onların en az 6 dB altında. */
export const ses = {
  esya: (ad: SesAdi, yer: Yer | null, guc = 1): void => { if (c && acik) ESYA[ad](cikis(yer, guc)) },
  adim: (agir: number, yer: Yer | null): void => { const k = cikis(yer), p = agir > 0.5 ? 0.17 : 0.1; ton(agir > 0.5 ? 105 : 140, 60, 0.09, p, { c: k }); hisir(rs(900, 1400), 1.2, 0.05, p * 0.6, { c: k }) },
  pat: (yer: Yer | null, guc = 1): void => { const k = cikis(yer, guc); ton(rs(330, 460), 210, 0.045, 0.09, { c: k, tip: 'triangle' }); hisir(rs(1500, 2200), 3, 0.03, 0.08, { c: k }) },
  zipla: (yer: Yer | null): void => { const k = cikis(yer); ton(240, 560, 0.14, 0.14, { c: k, tip: 'triangle' }) },
  dustu: (yer: Yer | null, hiz: number): void => { const k = cikis(yer), p = Math.min(0.34, hiz * 0.06); ton(150, 60, 0.12, p, { c: k }); hisir(600, 1, 0.08, p * 0.6, { c: k }) },
  kaldir: (yer: Yer | null): void => { const k = cikis(yer); ton(150, 215, 0.22, 0.18, { c: k, tip: 'sawtooth' }); hisir(500, 1, 0.25, 0.2, { c: k, ge: 0.05, f1: 900 }) },
  indir: (yer: Yer | null): void => { const k = cikis(yer); ton(120, 48, 0.2, 0.34, { c: k }); hisir(420, 0.8, 0.14, 0.22, { c: k }) },
  salla: (yer: Yer | null): void => { const k = cikis(yer); for (let i = 0; i < 5; i++) { ton(330 + i * 22, 250, 0.07, 0.19 * (1 - i * 0.15), { c: k, tip: 'triangle', ge: i * 0.105 }); hisir(1500, 4, 0.05, 0.12 * (1 - i * 0.15), { c: k, ge: i * 0.105 }) } },
  yalpa: (yer: Yer | null): void => { const k = cikis(yer); ton(260, 190, 0.13, 0.12, { c: k, tip: 'triangle', ge: 0.02 }); hisir(1200, 3, 0.07, 0.1, { c: k, ge: 0.03 }) },
  civi: (yer: Yer | null): void => { const k = cikis(yer); hisir(2600, 0.7, 0.1, 0.6, { c: k }); ton(240, 55, 0.16, 0.5, { c: k, tip: 'square' }); ton(1900, 1500, 0.05, 0.12, { c: k, tip: 'triangle', ge: 0.03 }) },
  kir: (yer: Yer | null): void => { const k = cikis(yer); for (let i = 0; i < 6; i++) hisir(rs(700, 2900), 2.5, 0.1, 0.3, { c: k, ge: 0.02 + i * 0.035 }); ton(170, 55, 0.25, 0.3, { c: k }) },
  puf: (yer: Yer | null): void => { const k = cikis(yer); hisir(700, 0.7, 0.3, 0.8, { c: k, f1: 2600 }); ton(340, 760, 0.16, 0.22, { c: k, tip: 'triangle', ge: 0.04 }) },
  /** Nakliyecinin mırıltısı: anlaşılmaz ama tonu bellidir. */
  miril: (yer: Yer | null, hece: number, tiz: number, soru: boolean): void => {
    const k = cikis(yer, 1.15)
    for (let i = 0; i < hece; i++) { const f = tiz * rs(0.88, 1.12) * (soru && i > hece - 3 ? 1.12 + 0.14 * (i - hece + 3) : 1), ge = i * 0.105 + rs(0, 0.018); ton(f, f * rs(0.86, 1.05), 0.095, 0.17, { c: k, tip: 'sawtooth', ge, a: 0.012 }); hisir(rs(500, 1100), 5, 0.08, 0.16, { c: k, ge }) }
  },
  /** Buhar: uzun bir fıs. */
  buhar: (yer: Yer | null): void => { const k = cikis(yer); hisir(5200, 0.5, 0.9, 0.2, { c: k, f1: 2400 }) },
  /** Göz alan çakma: kısa, parlak bir çınlama. */
  isik: (yer: Yer | null): void => { const k = cikis(yer); ton(1900, 3400, 0.09, 0.12, { c: k }); ton(2600, 2500, 0.5, 0.09, { c: k, ge: 0.05 }) },
  /** Bacadan düşüş: hışırtı, sonra tok bir çarpma. */
  baca: (yer: Yer | null): void => { const k = cikis(yer, 1.2); hisir(900, 0.7, 0.34, 0.3, { c: k, f1: 260 }); ton(520, 90, 0.34, 0.16, { c: k, tip: 'triangle' }); ton(110, 46, 0.2, 0.42, { c: k, ge: 0.33 }); hisir(420, 0.8, 0.22, 0.3, { c: k, ge: 0.33 }) },
  miyav: (yer: Yer | null): void => { const k = cikis(yer, 1.1), f = rs(0.92, 1.12); ton(620 * f, 980 * f, 0.16, 0.13, { c: k, tip: 'sawtooth', a: 0.05, tit: [7, 20] }); ton(980 * f, 520 * f, 0.34, 0.15, { c: k, tip: 'sawtooth', ge: 0.13, a: 0.04, tit: [7, 25] }); hisir(1500 * f, 6, 0.4, 0.1, { c: k, a: 0.06, f1: 900 }) },
  slot: (i: number): void => ton(520 + i * 34, 500 + i * 34, 0.05, 0.11, { tip: 'square' }),
  oturdu: (): void => { ton(660, 660, 0.14, 0.16, { tip: 'triangle' }); ton(990, 990, 0.26, 0.16, { tip: 'triangle', ge: 0.09 }) },
  teslim: (): void => { ton(523, 523, 0.12, 0.14, { tip: 'triangle' }); ton(784, 784, 0.18, 0.14, { tip: 'triangle', ge: 0.09 }) },
  /** Müşterinin zili: iki kısa çalış. */
  zil: (): void => { for (let i = 0; i < 8; i++) ton(i % 2 ? 1560 : 1240, i % 2 ? 1560 : 1240, 0.05, 0.19, { tip: 'triangle', ge: i * 0.045 + (i > 3 ? 0.16 : 0) }) },
  cesaret: (): void => { [784, 988, 1175].forEach((f, i) => ton(f, f, 0.12, 0.13, { tip: 'triangle', ge: i * 0.07 })) },
  ret: (): void => ton(200, 150, 0.2, 0.16, { tip: 'square' }),
  fark: (): void => { ton(880, 1240, 0.12, 0.2, { tip: 'square' }); ton(1240, 1240, 0.16, 0.16, { tip: 'square', ge: 0.1 }) },
  gun: (g: string): void => {
    if (g == 'gece') { ton(180, 42, 0.9, 0.3, { tip: 'sawtooth' }); hisir(240, 2, 0.7, 0.2, { ge: 0.05 }); ton(1900, 60, 0.12, 0.12, { tip: 'square' }) } // şalter atar
    else for (let i = 0; i < 7; i++) ton(330 * 1.122 ** i, 340 * 1.122 ** i, 0.09, 0.13, { tip: 'triangle', ge: i * 0.06 })
  },
  /** Uzaktan gelen trenin iki sesli düdüğü. */
  duduk: (): void => { for (const [ge, s] of [[0, 0.32], [0.42, 0.85]] as const) for (const f of [311, 370, 466]) ton(f * 0.985, f, s, 0.075, { tip: 'sawtooth', ge, a: 0.05 }) },
  /** Evin dibinden geçen tren: gürültü, ray ekleri, tıngırdayan camlar. */
  tren: (sn: number): void => {
    hisir(85, 0.7, sn, 0.5, { a: sn * 0.25 }); hisir(420, 0.6, sn, 0.13, { a: sn * 0.25 })
    for (let t = 0.25; t < sn - 0.3; t += 0.46) for (const [d, g] of [[0, 1], [0.13, 0.75]] as const) { ton(120, 52, 0.09, 0.26 * g, { ge: t + d }); hisir(900, 1.4, 0.05, 0.13 * g, { ge: t + d }) }
    for (let i = 0; i < 16; i++) ton(rs(2300, 3600), rs(2200, 3400), 0.05, 0.022, { tip: 'triangle', ge: rs(0.3, sn - 0.4) })
  },
  tik: (): void => ton(1100, 1000, 0.04, 0.13, { tip: 'square' }),
  dugme: (): void => ton(620, 760, 0.05, 0.08, { tip: 'triangle' }),
  yakala: (): void => [392, 523, 659, 784].forEach((f, i) => ton(f, f, 0.2, 0.16, { tip: 'triangle', ge: i * 0.08 })),
  kazan: (): void => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, f, 0.24, 0.16, { tip: 'triangle', ge: i * 0.12 })),
  kaybet: (): void => [392, 349, 311, 262].forEach((f, i) => ton(f, f * 0.98, 0.3, 0.15, { tip: 'triangle', ge: i * 0.17 })),
  yildiz: (i: number): void => { ton(784 * 1.189 ** (i * 2), 784 * 1.189 ** (i * 2), 0.3, 0.17, { tip: 'triangle' }); hisir(5000, 2, 0.12, 0.08) },
  kapak: (): void => { ton(90, 38, 0.5, 0.4); hisir(260, 0.8, 0.4, 0.3) },
  motor: (): void => { for (let i = 0; i < 16; i++) ton(62 + i * 1.5, 48, 0.12, 0.22, { tip: 'sawtooth', ge: i * 0.1 }) },
}
export const titret = (m: number | number[]): void => { try { if ((navigator as any).userActivation?.hasBeenActive) navigator.vibrate?.(m) } catch { /* titreşim yok */ } }

// ---------- müzik: sinsi bir pizzicato; gerilim yükselince vurmalı eklenir ----------
let calan = 0, sonraki = 0, vurus = 0, gerilim = 0, hedefSes = 0
const N = (n: number): number => 440 * 2 ** ((n - 69) / 12)
const BAS = [38, 0, 45, 0, 41, 0, 45, 0, 36, 0, 43, 0, 40, 0, 43, 0, 34, 0, 41, 0, 38, 0, 41, 0, 33, 0, 40, 0, 37, 0, 40, 43]
const EZGI = [0, 0, 74, 0, 77, 0, 0, 76, 0, 0, 72, 0, 74, 0, 0, 0, 0, 0, 70, 0, 74, 0, 0, 72, 0, 73, 0, 76, 0, 0, 69, 0, 0, 0, 74, 77, 0, 81, 0, 79, 0, 0, 76, 0, 72, 0, 0, 0, 0, 70, 0, 74, 0, 77, 0, 76, 0, 73, 0, 69, 0, 0, 0, 0]
export function muzik(ses: number, ger = 0): void { hedefSes = ses; gerilim = ger; if (!calan && c) { calan = 1; sonraki = c.currentTime + 0.1; setInterval(sira, 60) } }
function sira(): void {
  if (!c || !muzikK || c.state != 'running') return
  muzikK.gain.setTargetAtTime(acik ? hedefSes : 0, c.currentTime, 0.4)
  if (sonraki < c.currentTime - 0.5) sonraki = c.currentTime + 0.05
  while (sonraki < c.currentTime + 0.16) {
    const i = vurus++, sek = 60 / (gerilim > 0.6 ? 126 : 104) / 2, salin = i % 2 ? sek * 0.16 : 0, ge = sonraki + salin - c.currentTime, k = { c: muzikK as AudioNode, ge }
    const b = BAS[i % 32]!, e = EZGI[i % 64]!
    if (b) { ton(N(b), N(b) * 0.99, 0.26, 0.42, { ...k, tip: 'triangle' }); hisir(300, 2, 0.03, 0.12, k) }
    if (e && (i >> 6) % 3 != 2) { ton(N(e), N(e), 0.2, 0.13, { ...k, tip: 'triangle' }); ton(N(e + 12), N(e + 12), 0.08, 0.035, k) }
    if (i % 2) hisir(7000, 1, 0.03, 0.035, k)
    if (gerilim > 0.3 && i % 4 == 2) hisir(1900, 0.8, 0.07, 0.13, k)
    if (gerilim > 0.6 && i % 2 == 0) ton(N(b || 38) * 2, N(b || 38) * 2, 0.06, 0.07, { ...k, tip: 'square' })
    sonraki += sek
  }
}

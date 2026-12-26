// Kamerayı kapatınca cam gibi saydamlaşan nesne. Solan örnek malzemenin kendi kopyasıyla çizilir; öbür eşler etkilenmez.
import * as T from 'three'

/** Halkalardan sonra, toz ve ışık huzmesinden önce: solan nesne arkasındaki her şeyin üstüne biner. */
const SIRA = 8
/** Önce yalnız derinlik yazılır: nesnenin iç ve arka yüzleri kendi içinden görünmesin. */
const derinlik = new T.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, transparent: true })
const saydam = (a: T.Material): T.Material => { const k = a.clone(); k.userData.solma = { value: 1 }; k.onBeforeCompile = a.onBeforeCompile; k.customProgramCacheKey = a.customProgramCacheKey; k.transparent = true; k.depthWrite = false; return k }
const cizilir = (m: T.Mesh): boolean => m.isMesh && m.visible

export class Solan {
  /** 1 görünür, 0 saydam. */
  solma = 1
  /** Işığı dokusuna pişmiş düz malzemeler de solsun mu (evin dış cephesi). */
  private duzler: boolean
  /** Modeli hiç değişmeyen ve sık solan nesnede kopyalar elde tutulur, her solmada yeniden üretilmez. */
  private kalici: boolean
  private acik = false
  constructor(kalici = false, duzler = false) { this.kalici = kalici; this.duzler = duzler }
  private soluk: { m: T.Mesh; asil: T.Material; kopya: T.Material; on: T.Mesh; sira: number }[] = []
  /** Solmayı bilmeyen parçalar (abajur, cam): yarıdan sonra bütünüyle gizlenir. */
  private duz: T.Mesh[] = []
  sil(): void { for (const q of this.soluk) { q.m.material = q.asil; q.m.visible = true; q.m.renderOrder = q.sira; q.m.remove(q.on); q.kopya.dispose() } for (const m of this.duz) m.visible = true; this.soluk = []; this.duz = [] }
  private kapat(): void {
    this.acik = false; if (!this.kalici) { this.sil(); return }
    for (const q of this.soluk) { q.m.material = q.asil; q.m.visible = true; q.m.renderOrder = q.sira; q.on.visible = false } for (const m of this.duz) m.visible = true
  }
  ciz(model: T.Object3D): void {
    if (this.solma >= 1) { if (this.acik) this.kapat(); return }
    if (!this.acik && this.soluk.length) for (const q of this.soluk) { q.m.material = q.kopya; q.m.renderOrder = SIRA + 0.5 }
    this.acik = true
    if (!this.soluk.length && !this.duz.length) {
      const L: T.Mesh[] = []; model.traverse(o => { if (cizilir(o as T.Mesh)) L.push(o as T.Mesh) })
      for (const m of L) {
        const a = m.material as T.Material
        if (!(a as T.MeshStandardMaterial).isMeshStandardMaterial && !(this.duzler && (a as T.MeshBasicMaterial).isMeshBasicMaterial)) { if (m.name != 'golge' && m.name != 'gok') this.duz.push(m); continue }
        const on = m.clone(false); on.position.set(0, 0, 0); on.quaternion.identity(); on.scale.set(1, 1, 1); on.material = derinlik; on.renderOrder = SIRA; on.castShadow = false; m.add(on)
        this.soluk.push({ m, asil: a, kopya: (m.material = saydam(a)), on, sira: m.renderOrder }); m.renderOrder = SIRA + 0.5
      }
    }
    for (const m of this.duz) m.visible = this.solma > 0.5
    for (const q of this.soluk) { if ((q.kopya as T.MeshBasicMaterial).isMeshBasicMaterial) q.kopya.opacity = this.solma; else (q.kopya.userData.solma as { value: number }).value = this.solma; q.m.visible = q.on.visible = this.solma > 0.02 }
  }
}

const hazir: T.Material[] = []
/** Saydam çizimin gölgelendiricilerini önceden derler: ilk solmada kare takılmasın. Malzemeler elde tutulur, yoksa derlenen silinir. */
export async function solanHazirla(R: T.WebGLRenderer, S: T.Scene, K: T.Camera, modeller: Iterable<T.Object3D>, yansima: T.WebGLRenderTarget | null): Promise<void> {
  const g = new T.Group(), var_ = new Map<T.Material, T.Material>()
  for (const q of modeller) q.traverse(o => {
    const m = o as T.Mesh, a = m.material as T.Material
    if (!m.isMesh || !((a as T.MeshStandardMaterial).isMeshStandardMaterial || (a as T.MeshBasicMaterial).isMeshBasicMaterial) || a.transparent || var_.has(a)) return
    const k = saydam(a), e = m.clone(false); var_.set(a, k); hazir.push(k); e.material = k; e.visible = true; g.add(e)
  })
  if (g.children[0]) { const d = (g.children[0] as T.Mesh).clone(false); d.material = derinlik; g.add(d) }
  const isler = [R.compileAsync(g, K, S)]
  if (yansima) { const t = R.getRenderTarget(); R.setRenderTarget(yansima); isler.push(R.compileAsync(g, K, S)); R.setRenderTarget(t) } // yansıma dokusuna çizimin renk ayarı başkadır
  await Promise.all(isler)
}

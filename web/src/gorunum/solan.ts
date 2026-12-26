// Kamerayı kapatınca noktalı biçimde saydamlaşan nesne. Solan örnek malzemenin kendi kopyasıyla çizilir; öbür eşler etkilenmez.
import * as T from 'three'

export class Solan {
  /** 1 görünür, 0 saydam. */
  solma = 1
  private soluk: { m: T.Mesh; asil: T.Material; kopya: T.Material }[] = []
  /** Noktalı solmayı bilmeyen parçalar (abajur, cam): yarıdan sonra bütünüyle gizlenir. */
  private duz: T.Mesh[] = []
  sil(): void { for (const q of this.soluk) { q.m.material = q.asil; q.kopya.dispose() } for (const m of this.duz) m.visible = true; this.soluk = []; this.duz = [] }
  ciz(model: T.Object3D): void {
    if (this.solma >= 1) { if (this.soluk.length || this.duz.length) this.sil(); return }
    if (!this.soluk.length && !this.duz.length) model.traverse(o => {
      const m = o as T.Mesh, a = m.material as T.Material
      if (!m.isMesh || !m.visible) return
      if (!(a as T.MeshStandardMaterial).isMeshStandardMaterial) { if (m.name != 'golge') this.duz.push(m); return }
      const k = a.clone(); k.userData.solma = { value: 1 }; k.onBeforeCompile = a.onBeforeCompile; k.customProgramCacheKey = a.customProgramCacheKey; m.material = k; this.soluk.push({ m, asil: a, kopya: k })
    })
    for (const m of this.duz) m.visible = this.solma > 0.5
    for (const q of this.soluk) (q.kopya.userData.solma as { value: number }).value = this.solma
  }
}

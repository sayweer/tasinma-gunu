// Ekrandaki tek satırlık yazının sırası: önemsiz haber, okunmakta olan dersi ya da uyarıyı silemez.
/** 0 haber (başkasının başına gelen), 1 ders ya da sonuç, 2 hemen yapılacak iş. */
export type Onem = 0 | 1 | 2
interface Yazi { metin: string; sure: number; onem: Onem; ders: string | null; /** Sırada en çok bu kadar bekler. */ omur: number }

/** Yazıyı bir kez rahat okumaya yeten süre. */
export const okuma = (metin: string): number => 0.5 + metin.split(/\s+/).length * 0.28

export class Yazilar {
  simdi: Yazi | null = null
  private gecen = 0
  private sirada: Yazi[] = []
  private geri: (ders: string) => void
  /** geri: ders okunamadan gitti, gösterilmiş sayılmasın. */
  constructor(geri: (ders: string) => void) { this.geri = geri }
  ekle(metin: string, sure: number, onem: Onem = 0, ders: string | null = null): void {
    const y: Yazi = { metin, sure: Math.max(sure, okuma(metin)), onem, ders, omur: onem ? 5 : 1.2 }, s = this.simdi
    if (!s || onem > s.onem || (onem == s.onem && onem != 1)) this.ac(y); else this.sirada.push(y)
  }
  private ac(y: Yazi): void { this.birak(this.simdi); this.simdi = y; this.gecen = 0 }
  private birak(y: Yazi | null): void { if (y?.ders && (y !== this.simdi || this.gecen < okuma(y.metin))) this.geri(y.ders) }
  /** mesgul: ekranın ortasında büyük duyuru var; ders onun bitmesini bekler. */
  adim(dt: number, mesgul: boolean): void {
    this.gecen += dt
    if (this.simdi && this.gecen >= this.simdi.sure) { this.birak(this.simdi); this.simdi = null }
    if (!mesgul) for (const y of this.sirada) y.omur -= dt
    for (const y of this.sirada) if (y.omur <= 0) this.birak(y)
    this.sirada = this.sirada.filter(y => y.omur > 0)
    if (this.simdi) return
    const i = this.sirada.findIndex(y => !(mesgul && y.onem == 1)); if (i >= 0) this.ac(this.sirada.splice(i, 1)[0]!)
  }
  /** Büyük duyuru açıldı: haber silinir, ders ve uyarı kalır. */
  duyuru(): void { if (this.simdi?.onem == 0) this.simdi = null; this.sirada = this.sirada.filter(y => y.onem) }
  sil(): void { for (const y of [this.simdi, ...this.sirada]) this.birak(y); this.simdi = null; this.sirada = [] }
}

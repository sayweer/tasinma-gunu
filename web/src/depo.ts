// Cihazda saklama; tarayıcı depolamayı kapattıysa (gizli pencere, engel) oyun bellekte sürer.
const bellek = new Map<string, string>()
const al = (ad: 'localStorage' | 'sessionStorage'): Storage | null => { try { return window[ad] } catch { return null } }
export function oku(ad: string, sekme = false): string | null { try { return al(sekme ? 'sessionStorage' : 'localStorage')?.getItem(ad) ?? bellek.get(ad) ?? null } catch { return bellek.get(ad) ?? null } }
export function yazD(ad: string, deger: string, sekme = false): void { bellek.set(ad, deger); try { al(sekme ? 'sessionStorage' : 'localStorage')?.setItem(ad, deger) } catch { /* yalnız bellekte */ } }

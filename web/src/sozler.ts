// Nakliyecilerin sözleri. {e}: eşyanın küçük harfli adı.
import type { SozAni } from './cekirdek/el.ts'

const ORTAK: Record<SozAni, string[]> = {
  giris: ['Sırada ne var?', 'Bu evde eşya bitmiyor.', 'Bir şey mi kıpırdadı?'],
  kaldir: ['Gel bakalım {e}.', 'Bu {e} kaç yıllık acaba?', '{e} de tamam.'],
  agir: ['Ooof, belim!', 'İçine taş mı koydunuz?', 'Bu {e} beni mezara götürür.'],
  supheli: ['Dur bir dakika…', 'Eşya dediğin böyle sallanmaz.', 'Bu {e} nefes mi alıyor?'],
  temiz: ['Yok, bildiğin {e}.', 'Tamam, normal.', 'Kuruntu yapıyorum.'],
  gordu: ['HEY! {e}!', 'Gördüm seni!', 'O {e} yürüdü!'],
  yakaladi: ['Yakaladım!', 'Bir tane daha!', 'Kaçamazsın {e}!'],
  kirdi: ['Eyvah, gerçekmiş.', 'Bunu maaşımdan keserler.', 'Kimse görmedi.'],
  dolap: ['Ben biraz dışarı çıkayım.', 'Kamyona bakıp geleyim.', 'Çay molası!'],
  ses: ['O ses ne?', 'Kim o?', '{e} mi öttü?'],
  kedi: ['Pist!', 'Kedi, rahat dur!', 'Onu bırak!', 'Sen de mi gidiyorsun?'],
  kor: ['Ah, gözüm!', 'Kim açtı bu ışığı?', 'Hiçbir şey göremiyorum!'],
  acele: ['Kamyon kalkıyor!', 'Hadi hadi hadi!', 'Son yük!'],
}
const OZEL: Record<string, Partial<Record<SozAni, string[]>>> = {
  aceleci: { giris: ['Hızlı hızlı!', 'Akşam oldu, akşam!'], kaldir: ['Hop, {e}!', 'Al götür!'], temiz: ['Boş ver, yükle.', 'Vakit yok, tamam.'] },
  evhamli: { giris: ['Biri beni izliyor.', 'Bu ev bana bakıyor.'], supheli: ['BİLİYORDUM!', 'Bu {e} canlı, yemin ederim!'], temiz: ['Bir daha sallasam mı?', 'Emin değilim ama…'], ses: ['ANNECİĞİM!', 'Duydunuz mu?!'] },
  hafiz: { giris: ['Üç adım soldaydı o.', 'Hepsini saydım ben.'], supheli: ['Bu {e} demin orada değildi.', 'Hafızam yanılmaz.'], kaldir: ['{e}, listede var.', 'Yerini biliyorum.'] },
  kurnaz: { giris: ['Sürpriz!', 'Ben geldim bile.'], dolap: ['Ben çıkıyorum, uzun sürer!', 'Oh, eve gidiyorum.'], temiz: ['Şimdilik inandım.', 'Peki… peki.'] },
}
export function sozSec(huy: string, an: SozAni, esya: string | null): string {
  const o = OZEL[huy]?.[an], l = o && Math.random() < 0.7 ? o : ORTAK[an], s = l[Math.floor(Math.random() * l.length)]!, e = (esya ?? 'eşya').toLocaleLowerCase('tr')
  const y = s.replaceAll('{e}', e)
  return y[0]!.toLocaleUpperCase('tr') + y.slice(1)
}

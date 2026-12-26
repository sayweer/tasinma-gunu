// Eşya türleri. Ölçüler modellerden gelir (olculer.json, `pnpm varlik` yazar); burada yalnız ad, ses ve özel tutuşlar var.
import olculer from './olculer.json' with { type: 'json' }
import { kis } from './sayi.ts'

export type Boy = 'kucuk' | 'orta' | 'buyuk'
export type SesAdi = 'islik' | 'vak' | 'zil' | 'can' | 'tel' | 'metal' | 'ahsap' | 'cam' | 'plastik' | 'kumas' | 'motor' | 'radyo' | 'su' | 'domuz' | 'kisne' | 'top' | 'fis'

interface Ham {
  ad: string
  ses: SesAdi
  gor?: string[] // aynı türün görünüşleri (renkleri)
  ustu?: number // üstüne küçük eşya konabilen düzlüğün yüksekliği
  /** Ellerin değdiği yer: gövdenin yarı genişliği, gerekirse yükseklik ve öne kayma. Kulpu, kolu, yaprağı olan eşyada dış ölçü yanıltır; yüzeyden ölçülmüştür. */
  kavra?: [number, number?, number?]
  elle?: Partial<Tutus>
  boy?: Boy
}
/** Kucakta duruş: don nakliyeciye göre dönüş, sim bakışım (2: iki yönlü, 0: her yön), il öne uzaklık, kal kaldırma, egim kendine yaslama, tut elin yeri. */
export interface Tutus { don: number; sim: 0 | 1 | 2; il: number; kal: number; egim: number; tut: [number, number, number]; tut2?: [number, number, number]; alttan?: boolean }
/** Eşyanın hüneri: her dönüşüm başka bir taktik demektir. Gerçek eşyalar da ses çıkarınca aynısını yapar, yoksa hüner kullanan kendini ele verirdi. */
export type Huner = 'hizli' | 'yayli' | 'yanki' | 'agir' | 'buhar' | 'isik' | 'sinsi'
export const HUNER: Record<Huner, { ad: string; soz: string; /** Ses düğmesinin adı; hüneri sesle çalışanlarda. */ dugme?: string }> = {
  hizli: { ad: 'Hızlı', soz: 'Yuvarlanırsın, çok hızlısın.' },
  yayli: { ad: 'Yaylı', soz: 'Çok yükseğe zıplarsın.' },
  yanki: { ad: 'Vantrilok', soz: 'Sesin uzaktaki bir eşyadan gelir.', dugme: 'Sesini at' },
  agir: { ad: 'Ağır', soz: 'Sallanınca az yalpalarsın.' },
  buhar: { ad: 'Buharlı', soz: 'Buhar salıp gizlenebilirsin.', dugme: 'Buhar sal' },
  isik: { ad: 'Parlak', soz: 'Yakındakinin gözünü alırsın.', dugme: 'Göz al' },
  sinsi: { ad: 'Sinsi', soz: 'Yürürken geç fark edilirsin.' },
}
const HUNERLI: Partial<Record<Huner, string>> = {
  hizli: 'top dunya puf fici pazar_arabasi',
  yayli: 'ordek ayi pompa tost kumbara sallanan_at',
  yanki: 'radyo televizyon gramofon telefon calar_saat gitar saat',
  agir: 'buzdolabi camasir klozet berjer bust damacana kitaplar',
  buhar: 'caydanlik semaver tencere davul_firin supurge',
  isik: 'lambader masa_lambasi kupa akvaryum',
}
const hunerBul = (kod: string): Huner => (Object.keys(HUNERLI) as Huner[]).find(h => HUNERLI[h]!.split(' ').includes(kod)) ?? 'sinsi'

export interface Tur extends Tutus { huner: Huner; kod: string; ad: string; ses: SesAdi; gor: string[]; boy: Boy; yar: number; h: number; en: number; derin: number; ustu: number }

const HAM: Record<string, Ham> = {
  berjer: { ad: 'Koltuk', ses: 'kumas', gor: ['berjer', 'berjer2'], elle: { il: 0.6, kal: 0.33, egim: -0.17, tut: [0.495, 0.555, -0.335] } },
  koli: { ad: 'Koli', ses: 'ahsap', ustu: 0.32, elle: { sim: 2, il: 0.41, kal: 0.7, egim: -0.06, tut: [0.275, 0.07, -0.03], alttan: true }, boy: 'orta' },
  bitki: { ad: 'Salon bitkisi', ses: 'kumas', elle: { sim: 0, il: 0.42, kal: 0.42, egim: -0.09, tut: [0.21, 0.24, -0.02] } },
  lambader: { ad: 'Lambader', ses: 'metal', elle: { sim: 0, il: 0.33, kal: 0.17, egim: -0.13, tut: [0.045, 0.92, -0.02], tut2: [0.045, 0.68, -0.02] } },
  saat: { ad: 'Sarkaçlı saat', ses: 'can', elle: { il: 0.42, kal: 0.15, egim: -0.2, tut: [0.2, 0.7, -0.06] } },
  caydanlik: { ad: 'Çaydanlık', kavra: [0.136], ses: 'islik' },
  semaver: { ad: 'Semaver', kavra: [0.152], ses: 'islik' },
  tencere: { ad: 'Düdüklü tencere', kavra: [0.122], ses: 'fis' },
  tost: { ad: 'Kızartma makinesi', kavra: [0.184], ses: 'zil' },
  vazo: { ad: 'Vazo', ses: 'cam' },
  televizyon: { ad: 'Televizyon', ses: 'radyo' },
  radyo: { ad: 'Radyo', ses: 'radyo' },
  masa_lambasi: { ad: 'Masa lambası', ses: 'metal', elle: { sim: 0, tut: [0.045, 0.19, -0.01], tut2: [0.045, 0.08, -0.01], kal: 0.86 } },
  gramofon: { ad: 'Gramofon', kavra: [0.165, 0.17, -0.06], ses: 'radyo' },
  dunya: { ad: 'Yerküre', kavra: [0.152], ses: 'ahsap' },
  telefon: { ad: 'Telefon', kavra: [0.14], ses: 'zil' },
  calar_saat: { ad: 'Çalar saat', ses: 'zil' },
  kupa: { ad: 'Kupa', kavra: [0.195, 0.3, 0], ses: 'metal' },
  bavul: { ad: 'Bavul', ses: 'kumas' },
  gitar: { ad: 'Gitar', kavra: [0.144], ses: 'tel' },
  sandalye: { ad: 'Sandalye', ses: 'ahsap' },
  puf: { ad: 'Puf', kavra: [0.262], ses: 'kumas', ustu: 0.355, elle: { sim: 0 } },
  ordek: { ad: 'Lastik ördek', ses: 'vak' },
  ayi: { ad: 'Oyuncak ayı', kavra: [0.143], ses: 'kumas' },
  kumbara: { ad: 'Kumbara', ses: 'domuz' },
  top: { ad: 'Futbol topu', ses: 'top', elle: { sim: 0 } },
  sallanan_at: { ad: 'Sallanan at', ses: 'kisne', elle: { don: Math.PI / 2, sim: 2, tut: [0.27, 0.42, 0], il: 0.38, kal: 0.44 } },
  klozet: { ad: 'Klozet', ses: 'su' },
  camasir: { ad: 'Çamaşır makinesi', ses: 'motor', ustu: 0.85 },
  buzdolabi: { ad: 'Buzdolabı', ses: 'motor' },
  supurge: { ad: 'Elektrik süpürgesi', ses: 'motor', elle: { tut: [0.165, 0.2, -0.1], il: 0.48, kal: 0.66 } },
  koni: { ad: 'Trafik konisi', kavra: [0.106], ses: 'plastik', elle: { sim: 0 } },
  cuce: { ad: 'Bahçe cücesi', kavra: [0.16], ses: 'cam' },
  kova: { ad: 'Kova', kavra: [0.147], ses: 'metal', elle: { sim: 0 } },
  pompa: { ad: 'Lavabo pompası', ses: 'fis', elle: { sim: 0, tut: [0.042, 0.42, -0.01], tut2: [0.042, 0.28, -0.01], kal: 0.65 } },
  kaktus: { ad: 'Kaktüs', kavra: [0.142], ses: 'plastik' },
  vantilator: { ad: 'Vantilatör', ses: 'motor', elle: { sim: 0, tut: [0.045, 0.6, -0.02], tut2: [0.045, 0.42, -0.02], il: 0.36, kal: 0.35 } },
  akvaryum: { ad: 'Akvaryum', ses: 'su' },
  semsiyelik: { ad: 'Şemsiyelik', kavra: [0.146], ses: 'metal', elle: { sim: 0 } },
  fici: { ad: 'Fıçı', kavra: [0.238], ses: 'ahsap', elle: { sim: 0 }, boy: 'orta' },
  bust: { ad: 'Büst', kavra: [0.138], ses: 'cam' },
  kitaplar: { ad: 'Kitap yığını', ses: 'ahsap' },
  portmanto: { ad: 'Portmanto', ses: 'ahsap', elle: { sim: 0, tut: [0.045, 0.72, -0.02], tut2: [0.045, 0.5, -0.02], il: 0.36, kal: 0.16, egim: -0.12 } },
  damacana: { ad: 'Damacana', ses: 'su', elle: { sim: 0 } },
  pazar_arabasi: { ad: 'Pazar arabası', kavra: [0.175], ses: 'metal' },
  davul_firin: { ad: 'Davul fırın', kavra: [0.242], ses: 'metal' },
  legen: { ad: 'Leğen', kavra: [0.212], ses: 'su' },
  camasirlik: { ad: 'Çamaşırlık', ses: 'metal', elle: { don: Math.PI / 2, sim: 2, tut: [0.22, 0.62, -0.29], il: 0.65, kal: 0.24 } },
}

type Olcu = { en: number; derin: number; boy: number }
const O = olculer as Record<string, Olcu>

function kur(kod: string, h: Ham): Tur {
  const gor = h.gor ?? [kod], o = O[gor[0]!]
  if (!o) throw new Error(`Ölçüsü yok: ${kod} (pnpm varlik)`)
  const genis = o.en > 0.78 && o.en > o.derin * 1.25 // çok geniş eşya yan çevrilip taşınır
  const uzun = !genis && o.derin > 0.8 && o.derin > o.en * 1.6
  const w = genis ? o.derin : o.en, d = genis ? o.en : o.derin
  const boy: Boy = h.boy ?? (o.boy < 0.68 && Math.max(o.en, o.derin) < 0.56 ? 'kucuk' : o.boy > 1.3 || o.en * o.derin > 0.3 ? 'buyuk' : 'orta')
  const elY = boy == 'kucuk' ? 1.0 : 0.86, tutY = h.kavra?.[1] ?? kis(o.boy * (boy == 'kucuk' ? 0.42 : 0.45), 0.07, 0.72), il = 0.23 + d / 2
  const tutus: Tutus = {
    don: genis ? Math.PI / 2 : 0, sim: genis ? 2 : 1, il, kal: Math.max(boy == 'buyuk' ? 0.15 : 0.2, elY - tutY), egim: boy == 'kucuk' ? -0.05 : o.boy > 0.9 ? -0.15 : -0.09,
    tut: [h.kavra?.[0] ?? Math.min(0.5, w / 2 + 0.012), tutY, h.kavra?.[2] ?? -kis(il - 0.36, 0, Math.max(0, d / 2 - 0.05))], alttan: false, ...h.elle,
  }
  return { ...tutus, huner: hunerBul(kod), kod, ad: h.ad, ses: h.ses, gor, boy, yar: h.elle?.sim === 0 && !uzun ? (o.en + o.derin) / 4 : 0.27 * (o.en + o.derin), h: o.boy, en: o.en, derin: o.derin, ustu: h.ustu ?? 0 }
}
export const TUR: Record<string, Tur> = Object.fromEntries(Object.entries(HAM).map(([k, h]) => [k, kur(k, h)]))
export const TURLER = Object.keys(TUR)
export const SABIT_OLCU = (ad: string): Olcu => O[ad]!
/** Boyun oyundaki karşılığı: hız (m/sn), sıçrama hızı, sallanınca yatma, karşılık süresi (sn). */
export const BOY: Record<Boy, { hiz: number; zipla: number; yalpa: number; sure: number }> = {
  kucuk: { hiz: 2.35, zipla: 4.75, yalpa: 1.2, sure: 0.4 },
  orta: { hiz: 1.95, zipla: 3.2, yalpa: 1, sure: 0.46 },
  buyuk: { hiz: 1.45, zipla: 2.1, yalpa: 0.75, sure: 0.52 },
}

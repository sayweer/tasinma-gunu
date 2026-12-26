# Taşınma Günü: durum ve plan

Güncelleme: 2026-12-26 gecesi. Kullanıcı uyurken tam yetkiyle ilerliyor. Oyun kuralları: `../research_notes/Taşınma Günü/ortak-karar.md`.
Cihazlar: iPhone 16 Pro, Realme C55 (en zayıf ölçüt), MacBook Air M2. Tarayıcıdan, linkle. Çalıştırma: `README.md`.

## 1. Görüntü denemesi
- [x] Salon, 8 eşya, nakliyeci: "pahalı oyuncak" stili, hepsi Blender betiği
- [x] Işık haritası + canlı güneş gölgesi, parkede gerçek yansıma, ön duvar, kapı, kamyon
- [x] Zayıf telefon yolu (güneş haritada, yansıma kapalı, dokular yarım)
- [x] Son kalite ışık pişirmesi
- [ ] **Kullanıcı kendi telefonlarında açar ve karar verir**

## 2. Oynanabilir ilk deneme
- [x] Tek başına iki rol, iki bot, 100 saniyelik el, kamyon kapağı finali
- [x] Denge ölçüldü (bot-bot, 150'şer el): yerinden kalkmayan %23, dengeyi kötü tutan %31, orta %75, iyi tutan %85 kaçıyor
- [x] İki cihaz: linkle oda, herkes kendi karakterini yürütür, nakliyecinin cihazı hakem
- [x] Codex kod incelemesi: iki turda 21 bulgu, hepsi düzeltildi
- [x] Safari motorunda (WebKit, Mac üzerinde) hatasız açılıyor ve dokunmayla oynanıyor; gerçek iPhone denenmedi
- [x] Kopan cihaz ~3 sn'de eline döner; aynı anda rövanşa basmak kilitlemez; 20 elde bellek artmıyor
- [x] Kapanış: kaçak kıpırdar, kasanın önüne sıçrar, kameraya döner; "sana N saniye baktı" satırı
- [ ] İki gerçek telefonla on el. **Ölüm sorusu:** nakliyeci gerçek koltuktan bile şüpheleniyor mu?

## Sonra (onayla)
Kedi, "sana 6 saniye baktı" karesi, evin kamyondan döşenmesi, kayıtlı saklanış, 3+ kişi. İnternetten oynamak için bir sunucuya koymak gerekir (yayın kullanıcı onayı ister).

## Bilinen tuzaklar
- İki Blender ya da Blender+Chrome aynı anda pişirirse ekran kartı belleği biter, doku siyah çıkar. `hepsi.sh` sırayla çalışır ve hatada durur.
- Blender'da 8 bit resmin pikselleri sRGB kodlu gelir; ikinci kez kodlama rengi soldurur.
- `dedup()` aynı görünen malzemeleri birleştirir; yalnız accessor ve texture için aç.
- Başsız Chrome'un kare/sn değeri büyük pencerede yanıltıcı; `?kare` ile `__olc()` kullan.
- Kare süresi (M2): yüksek 2880×1800 ~9 ms, orta 804×1748 4–10 ms (gürültülü), düşük 414×920 ~2–3 ms; düşükte piksel yükü ~0,7 ms/megapiksel. Realme için ~30 kare/sn TAHMİN, ölçülmedi.
- Gömlek ağırlığı kola uzaklıkla hesaplanır; x eşiğiyle yapınca kol kalkınca gövde yanı sürükleniyordu.
- Python modülüne `dis` adı verme (standart kütüphaneyle çakışır).

## Denetim araçları (web/)
`kare.mjs` tek kare/şerit/JS · `iki.mjs` iki tarayıcıyla otomatik el · `iki-kopma.mjs` kopma ve rövanş · `dokun.mjs` gerçek dokunma/tuş girişi · `ikon.mjs` liste ikonları · adres parametreleri: `?k=dusuk|orta|yuksek`, `?olcu`, `?rol=nak|sak`, `?kare`, `?denetim`

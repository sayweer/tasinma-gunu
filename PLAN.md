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
- [x] Denge ölçüldü (bot-bot, 150'şer el): oturan %21, dengeyi kötü tutan %29, orta %69, iyi tutan %88 kaçıyor
- [x] İki cihaz: linkle oda, herkes kendi karakterini yürütür, nakliyecinin cihazı hakem
- [x] Codex kod incelemesi: 15 bulgu, hepsi düzeltildi
- [ ] İki gerçek telefonla on el. **Ölüm sorusu:** nakliyeci gerçek koltuktan bile şüpheleniyor mu?

## Sonra (onayla)
Kedi, "sana 6 saniye baktı" karesi, evin kamyondan döşenmesi, kayıtlı saklanış, 3+ kişi. İnternetten oynamak için bir sunucuya koymak gerekir (yayın kullanıcı onayı ister).

## Bilinen tuzaklar
- İki Blender ya da Blender+Chrome aynı anda pişirirse ekran kartı belleği biter, doku siyah çıkar. `hepsi.sh` sırayla çalışır ve hatada durur.
- Blender'da 8 bit resmin pikselleri sRGB kodlu gelir; ikinci kez kodlama rengi soldurur.
- `dedup()` aynı görünen malzemeleri birleştirir; yalnız accessor ve texture için aç.
- Başsız Chrome'un kare/sn değeri büyük pencerede yanıltıcı; `?kare` ile `__olc()` kullan.
- Python modülüne `dis` adı verme (standart kütüphaneyle çakışır).

## Denetim araçları (web/)
`kare.mjs` tek kare/şerit/JS · `iki.mjs` iki tarayıcıyla otomatik el · `ikon.mjs` liste ikonları · adres parametreleri: `?k=dusuk|orta|yuksek`, `?olcu`, `?rol=nak|sak`, `?kare`, `?denetim`

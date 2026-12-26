# Taşınma Günü: durum ve plan

Güncelleme: 2026-12-26 gecesi. Kullanıcı uyurken tam yetkiyle ilerliyor. Oyun kuralları: `../research_notes/Taşınma Günü/ortak-karar.md`.
Cihazlar: iPhone 16 Pro, Realme C55 (en zayıf ölçüt), MacBook Air M2. Tarayıcıdan, linkle.

## 1. Görüntü denemesi
- [x] Blender betikle çalışıyor (5.3.1)
- [x] Salon, eşyalar, nakliyeci: referans 5'in ışığı ve renkleri, "pahalı oyuncak" stili
- [x] Işık haritası + canlı güneş gölgesi, parkede gerçek yansıma
- [x] Yürüyüş (ayak kaymıyor), koltuğu kavrayıp taşıma, "arkanı dönünce koltuk kıpırdıyor" sahnesi
- [x] Ön duvar, açık kapı, dışarıda kamyon
- [ ] Zayıf telefon yolu: güneş haritada, yansıma kapalı, dokular yarım
- [ ] Son kalite ışık pişirmesi (tek başına çalışmalı; Chrome açıkken bellek yetmiyor)
- [ ] Kullanıcı kendi telefonlarında açar ve karar verir

## 2. Oynanabilir ilk deneme (aynı oda)
Codex ile netleşiyor; ayrıntı aşağıya.

## Bilinen tuzaklar
- İki Blender aynı anda pişirirse ekran kartı belleği biter, doku siyah çıkar. `hepsi.sh` sırayla çalışır ve hatada durur.
- Blender'da 8 bit resmin pikselleri sRGB kodlu gelir; ikinci kez kodlama rengi soldurur.
- `dedup()` aynı görünen malzemeleri birleştirir; yalnız accessor ve texture için aç.
- Başsız Chrome'un kare/sn değeri büyük pencerede yanıltıcı; `?kare` ile `__olc()` kullan.

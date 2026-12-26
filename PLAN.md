# Taşınma Günü: durum ve plan

Güncelleme: 2026-12-26. Kullanıcının son yönü: rastgele eşyalara dönüşme oyunun kalbi; tek odada tam kapsamlı oyun; durmadan geliştir.
Cihazlar: iPhone 16 Pro, Realme C55 (en zayıf ölçüt), MacBook Air M2. Tarayıcıdan, linkle. Çalıştırma ve kurallar: `README.md`.

## Bitti
- [x] 48 eşya türü, hepsi Blender betiği; gözler, spor ayakkabılar, dönüşürken dönen eşya makarası
- [x] Zar, boy sınıfları, istemsiz ses, sallama düellosu, çivi, kamyon finali, üç yıldız, 48'lik albüm
- [x] Dört huylu nakliyeci: yelek rengi, konuşma balonu, mırıltı
- [x] Günün hâli: zar çıldırdı, istila, elektrik kesildi
- [x] Ev kedisi; çok oyunculuda yakalanan oyuncu kedi olur
- [x] 2-6 cihaz: oda kodu, sırayla nakliyeci, kopma ve geri dönme, ortada giren izler
- [x] Codex: tasarım eleştirisi ve kod incelemesi (14 bulgu, hepsi kapandı)
- [x] Sınama: `pnpm sina` (kurallar, dokunma, 3 cihaz, kopma, yarıda giren, her kalitede görüntü)

## Ölçülen (bot-bot, tür başına 50 el; insanla henüz oynanmadı)
Kamyona varan saklanan, acemi / orta / usta: Cemal %65/76/87, Nuri %35/49/70, Recep %43/57/69, Şaban %36/53/69. Yakalanmaların çoğu sallama düellosundan gelir.

## Bekleyen
- [ ] **Kullanıcı kendi telefonlarında oynar.** Realme'de kare hızı ölçülmedi, sesleri kimse dinlemedi
- [ ] İki gerçek telefonla on el. **Ölüm sorusu:** nakliyeci gerçek eşyadan bile şüpheleniyor mu?
- [ ] İnternetten oynamak için sunucuya koymak (yayın kullanıcı onayı ister)

## Bilinen tuzaklar
- İki Blender ya da Blender+Chrome aynı anda pişirirse ekran kartı belleği biter, doku siyah çıkar. `hepsi.sh` sırayla çalışır ve hatada durur.
- Blender'da 8 bit resmin pikselleri sRGB kodlu gelir; ikinci kez kodlama rengi soldurur. Tuvalden üretilen renkli dokuda da `colorSpace` şart.
- `dedup()` aynı görünen malzemeleri birleştirir; yalnız accessor ve texture için aç.
- Başsız Chrome'un kare/sn değeri büyük pencerede yanıltıcı; `?kare` ile `__olc()` kullan.
- Girişte süreyi olayın işlendiği anla değil `timeStamp` ile ölç: takılan sayfada kaydırma kaybolur.
- Yakalanan eşya bir daha kaldırılabilirse "kaçtı" sayılır ve lig tablosu 30 puan şişer (yaşandı). Denge ayarından önce sayımın doğruluğuna bak.
- Adres parametreleri: `gun` günün hâli, `gunes` güneş gücü.

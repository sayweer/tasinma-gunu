# Taşınma Günü: durum ve plan

Güncelleme: 2026-12-26. Kullanıcının son yönü: rastgele eşyalara dönüşme oyunun kalbi; tek odada tam kapsamlı oyun; durmadan geliştir.
Cihazlar: iPhone 16 Pro, Realme C55 (en zayıf ölçüt), MacBook Air M2. Tarayıcıdan, linkle. Çalıştırma ve kurallar: `README.md`.

## Bitti
- [x] 48 eşya türü, hepsi Blender betiği; gözler, spor ayakkabılar, dönüşürken dönen eşya makarası
- [x] Zar, boy sınıfları, istemsiz ses, sallama düellosu, çivi, kamyon finali, üç yıldız, 48'lik albüm
- [x] Dört huylu nakliyeci: yelek rengi, konuşma balonu, mırıltı
- [x] Günün hâli: zar çıldırdı, istila, elektrik kesildi
- [x] Ev kedisi; çok oyunculuda yakalanan oyuncu kedi olur, kaçan oyuncu kamyondan zar atar
- [x] Her zar kaçana +1 puan: ustalaşan da dönüşmeye devam etsin (el başına dönüş 3'ten 4,5'e çıktı)
- [x] Telefon: karekodla katılma, ekran kilidini engelleme, tam ekran, ana ekran simgesi
- [x] 2-6 cihaz: oda kodu, sırayla nakliyeci, kopma ve geri dönme, ortada giren izler
- [x] Codex: tasarım eleştirisi ve kod incelemesi (14 bulgu, hepsi kapandı)
- [x] Sınama: `pnpm sina` (kurallar, dokunma, 3 cihaz, kopma, yarıda giren, her kalitede görüntü)

## Ölçülen (bot-bot, tür başına 50 el; insanla henüz oynanmadı)
Kamyona varan saklanan, acemi / orta / usta: Cemal %66/66/82, Nuri %33/51/79, Recep %36/50/73, Şaban %33/49/58. Yakalanmaların çoğu sallama düellosundan gelir.

## Bekleyen
- [ ] **Kullanıcı kendi telefonlarında oynar.** Realme'de kare hızı ölçülmedi, sesleri kimse dinlemedi
- [ ] İki gerçek telefonla on el. **Ölüm sorusu:** nakliyeci gerçek eşyadan bile şüpheleniyor mu?
- [ ] İnternetten oynamak için sunucuya koymak (yayın kullanıcı onayı ister)

## Bilinen tuzaklar
- Başsız Chrome her açılışta ~50 MB profil bırakır; 700 açılış diski doldurdu (yaşandı). `test/tarayici.mjs` profili kendisi siler, yeni betikler de `chrome()` kullansın.
- iPhone'da ekranı açık tutan video `loop` ile çalışmaz; başa elle sarılır (`src/uyanik.ts`).
- İki Blender ya da Blender+Chrome aynı anda pişirirse ekran kartı belleği biter, doku siyah çıkar. `hepsi.sh` sırayla çalışır ve hatada durur.
- Blender'da 8 bit resmin pikselleri sRGB kodlu gelir; ikinci kez kodlama rengi soldurur. Tuvalden üretilen renkli dokuda da `colorSpace` şart.
- `dedup()` aynı görünen malzemeleri birleştirir; yalnız accessor ve texture için aç.
- Başsız Chrome'un kare/sn değeri büyük pencerede yanıltıcı; `?kare` ile `__olc()` kullan.
- Girişte süreyi olayın işlendiği anla değil `timeStamp` ile ölç: takılan sayfada kaydırma kaybolur.
- Yakalanan eşya bir daha kaldırılabilirse "kaçtı" sayılır ve lig tablosu 30 puan şişer (yaşandı). Denge ayarından önce sayımın doğruluğuna bak.
- Adres parametreleri: `gun` günün hâli, `gunes` güneş gücü.

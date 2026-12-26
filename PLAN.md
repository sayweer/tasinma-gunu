# Taşınma Günü: durum ve plan

Güncelleme: 2026-12-26. Kullanıcının son yönü: rastgele eşyalara dönüşme oyunun kalbi; tek odada tam kapsamlı oyun; durmadan geliştir.
Cihazlar: iPhone 16 Pro, Realme C55 (en zayıf ölçüt), MacBook Air M2. Tarayıcıdan, linkle. Çalıştırma ve kurallar: `README.md`.

## Bitti
- [x] 48 eşya türü, hepsi Blender betiği; gözler, spor ayakkabılar, dönüşürken dönen eşya makarası
- [x] Zar, boy sınıfları, istemsiz ses, sallama düellosu, çivi, kamyon finali, üç yıldız, 48'lik albüm
- [x] Dört huylu nakliyeci: yelek rengi, konuşma balonu, mırıltı
- [x] Günün hâli: zar çıldırdı, istila, elektrik kesildi
- [x] Ev kedisi; çok oyunculuda yakalanan oyuncu kedi olur, kaçan oyuncu kamyondan zar atar
- [x] Boş bekleme bırakmayan kurallar: kedi ve kamyondaki tuzak kurup puan alır, nakliyeci beklerken ilk acele yükü seçer, hazırlıkta yalnız ilk zar sayılır, bekleten gizli görevin yerini yer değiştirme aldı
- [x] Günün eli (`gunluk.ts`): tarih tohumuyla ortak el, günlük en iyi ve üst üste gün sayısı
- [x] Kaçış fotoğrafı (`foto.ts`): resim yalnız cihazda üretilir, hiçbir yere yüklenmez
- [x] Müşterinin acele isteği: iki tarafa da +2, elde 2-3 kez (`el.ts` aceleAdim)
- [x] Taşınma haftası: yedi günlük yolculuk, gün başına üç yıldız, iki hafta düzeni (`hafta.ts`)
- [x] Tren yolu günü: saat `trenSaati` ile kalan süreden okunur, ağ mesajı yok; canlı ve gerçek aynı titrer (`sarsinti`)
- [x] Kedi baskını günü, kedi siperi (bot `kedide`), kedilerin kürk rengi
- [x] Günün saati: öğle, sabah, gün batımı, yağmur. Tek renk çarpanı ve güneşin rengi, ek ışık yok (`gorunum/hava.ts`, `?hava=`)
- [x] Gizli görevler: on küçük hedef, kamyona binince +2 (`cekirdek/gorevler.ts`)
- [x] Eşya hünerleri: 48 eşya, yedi hüner; her zar yeni bir taktik (bot liginde kaçış payı %54-73, Ağır sonradan törpülendi)
- [x] Oyuncu başına ayakkabı; albümde yeni eşya olarak kaçtıkça açılan on çift
- [x] Bacadan geri sızma: "kal ya da risk al" kararı, puan dökümü, rekor, puana bağlı üç yıldız (5 / 9 / 13)
- [x] Her zar kaçana +1 puan: ustalaşan da dönüşmeye devam etsin (el başına dönüş 3'ten 4,5'e çıktı)
- [x] Telefon: karekodla katılma, ekran kilidini engelleme, tam ekran, ana ekran simgesi
- [x] 2-6 cihaz: oda kodu, sırayla nakliyeci, kopma ve geri dönme, ortada giren izler
- [x] Codex: tasarım eleştirisi ve kod incelemesi (14 bulgu, hepsi kapandı)
- [x] Sınama: `pnpm sina` (kurallar, dokunma, 3 cihaz, kopma, yarıda giren, her kalitede görüntü)

## Ölçülen (bot-bot, tür başına 60 el; insanla henüz oynanmadı)
El sonunda kamyonda olan saklanan, acemi / orta / usta: Cemal %67/73/81, Nuri %30/41/56, Recep %33/44/52, Şaban %33/42/52 (görev, kedi siperi ve acele isteklerden sonra). Haftada zorluk −3'ten 4'e çıkar: Nuri'ye karşı acemi −2'de %42, 0'da %30, 4'te %21. Nakliyeci yıldızı 5 / 10 / 15 puan.

İnsan tepkisiyle (0,46-0,82 sn, %12 yanlış yön) oynayıp halıda duran yeni oyuncu: ilk hafta %88'den %60-80'e, dördüncü hafta ortalama %53 kaçar; sürekli dolaşan %8. Denge değişince `node test/insan.ts [hafta]` ile yeniden bak. Nakliyecide (`node test/insan.ts 1 nak`) hiç sallamadan taşıyan 6,5 puanda kalır (3 yıldız %2-5); sallayıp çivileyen 8-10, dikkatli olan 10-11 puan alır: oyunu anlayan ödüllenir.

Zar kararı (halıda duran insan, dört nakliyeci, puan): hiç atmayan 3,8; hazırlıkta bir kez atan 4,8; bir de nakliyeci dışarıdayken atan 5,5; görülürken bile hep atan 0,2. Doğru an kazandırır, düşünmeden atmak yakar.

Geri sızma kararı, hep kalan ile hep geri sızanın ortalama puanı: acemi kaybeder (Nuri'de 1,9 → 1,2), orta seviye başa baş (Cemal dışında), usta kazanır (Recep'te 4,1 → 5,5). Ek sefer 3 puanken orta seviye hep kaybediyordu, 5 puanken usta için kalmanın anlamı yoktu.

## Bekleyen
- [ ] **Kullanıcı kendi telefonlarında oynar.** Realme'de kare hızı ölçülmedi, sesleri kimse dinlemedi
- [ ] İki gerçek telefonla on el. **Ölüm sorusu:** nakliyeci gerçek eşyadan bile şüpheleniyor mu?
- [ ] İnternetten oynamak için sunucuya koymak (yayın kullanıcı onayı ister)

## Bilinen tuzaklar
- Bacadan düşen eşya kapıdan görülünce anında yakalanıyordu (geri sızanların yarısı, yaşandı). Kurum bulutu 1,6 sn görüşü örter: `Esya.kurum`.
- Zar puanı kamyona binerken sabitlenir (`zarCep`); yoksa geri sızıp zar atan evde kalsa da kazanır.
- Başsız Chrome her açılışta ~50 MB profil bırakır; 700 açılış diski doldurdu (yaşandı). `test/tarayici.mjs` profili kendisi siler, yeni betikler de `chrome()` kullansın.
- iPhone'da ekranı açık tutan video `loop` ile çalışmaz; başa elle sarılır (`src/uyanik.ts`).
- İki Blender ya da Blender+Chrome aynı anda pişirirse ekran kartı belleği biter, doku siyah çıkar. `hepsi.sh` sırayla çalışır ve hatada durur.
- Blender'da 8 bit resmin pikselleri sRGB kodlu gelir; ikinci kez kodlama rengi soldurur. Tuvalden üretilen renkli dokuda da `colorSpace` şart.
- `dedup()` aynı görünen malzemeleri birleştirir; yalnız accessor ve texture için aç.
- Başsız Chrome'un kare/sn değeri büyük pencerede yanıltıcı; `?kare` ile `__olc()` kullan.
- İnsan nakliyeci sahteyi duruşundan tanıyabiliyordu: gerçeklerin yönü odaya ±20°, sahtelerinki rastgele 116° sapıyordu (yaşandı). Duruş ya da diziliş değişince gerçek ve sahtenin yön, konum ve komşu dağılımlarını yan yana ölç.
- **Canlı ile gerçek aynı yoldan geçmeli.** Ayrı koddan geçen her şey (düşme, yere konma, itilme, iç içe geçme, dönüşme tozu, karşılık verme sırası) canlıyı ele verdi. Yeni bir eşya davranışı eklerken `kacak >= 0` ya da `sahip(e)` ile ayrılan her dalı sor: nakliyeci bunu görür ya da duyar mı? `cekirdek.test.ts` sonundaki sınamalar bunu bekler.
- Oyuncunun bilmesi gerekeni kamera göstermeli: yük gövdenin arkasında kaldığından yalpa hiç görünmüyordu (`kamera.ts` yukeBak). Yeni bir bakışı kapı, köşe, rampa ve kamyonda kare kare dene.
- Hedefe düz süzülen kamera duvarın içinden geçer: eşikte ekran kararıyor, kucaktaki oyuncu duvarın içinden bakıyordu (yaşandı). Kapıdan geçiş `suz`, kucak bakışı `kucakYani` ile. İçerideki hedefe dışarıdan bakılınca ön duvar silinir (`cephe`): kamera duvara sıkışıp tepeye çıkmaz, pervaz ekranı kapatmaz. Kamera değişince `node test/perde.mjs` çalıştır, duvar en çok birkaç örnek olmalı.
- Kamera hedefin öbür yanına düz çizgide geçerse dibinden geçer ve bakış birkaç karede ters döner (yaşandı, saniyede 5000 derece). `yay` çevresinden dolandırır. Bakış hızını sınırlamak çözüm değil: denendi, nakliyeci karelerin %5'inde kadrajdan çıktı.
- Kendi kendine açık yan arayan kamera (`ferahla`) ancak daha iyi bir yer varsa dönsün: şömine rafındaki eşyada hiçbir yön açık sayılmıyordu, kamera sonsuza dek dönüyordu. `test/perde.mjs` odanın her noktasını dener.
- Nakliyecinin kamerası karakterinin göremediğini de gösterir. İnsan nakliyeciye karşı saklanana "Görmüyor" demek yalan olur: onun cihazı `ekranda` bilgisini yollar, saklanan "Ekranında" görür. Kamerayı genişleten her değişiklikte bu bilgiyi yeniden sına.
- Ekrandaki yazılar birbirini siliyordu: ilk elde "kucağındasın" talimatı 0,24 saniye kalmıştı (yaşandı). Yeni yazı eklerken `ipucu` çağrısına önem ver (0 haber, 1 ders, 2 hemen yapılacak iş); sıra ve okuma süresi `mesaj.ts` içinde.
- Kural sınamaları fizik hatasını görmez. `node test/maymun.ts nak|sak [el]` rastgele oynar; sıçrama, duvardan geçme, mobilyaya gömülme ve iç içe kalmayı sayar (120 elde 6-11 olmalı). Mobilya ya da çarpışma değişince çalıştır.
- Duvara dayalı mobilya cismi duvara doğru itmemeli (`Duzluk.duvar`): duvar geri itiyor, eşya şifonyerin içinde kalıyordu.
- Temas mesafesi yuvarlama yüzünden hiç kesilmiyordu: eşyaya değip duran nakliyeci tuşa basmadan duvara kadar kayıyordu. İtme yalnız yürüyenden gelir (`carpis` hiz).
- Başka cihazdaki eşyayı hakem itince sıra numaralı onay beklenir (`ag.ts` itis); süreyle tahmin etmek eşyayı geri sektiriyordu.
- Ses düzeyi göz kararı ayarlanınca dönüşme sesi ve zil müziğin altında kalmıştı (yaşandı). Yeni ses ekleyince `node test/ses.mjs` ile ölç.
- Girişte süreyi olayın işlendiği anla değil `timeStamp` ile ölç: takılan sayfada kaydırma kaybolur.
- Yakalanan eşya bir daha kaldırılabilirse "kaçtı" sayılır ve lig tablosu 30 puan şişer (yaşandı). Denge ayarından önce sayımın doğruluğuna bak.
- Adres parametreleri: `gun` günün hâli, `gunes` güneş gücü.

# Taşınma Günü

Evin bütün eşyası salona yığılmış, kamyon kapıda. Bazı eşyalar canlı: rastgele bir şeye dönüşüyorlar (çaydanlık, klozet, davul fırın…) ve nakliyeciye kendilerini **kucakta kamyona taşıtmaya** çalışıyorlar. Tarayıcıda oynanır; telefon, tablet, bilgisayar.

![48 eşya](web/ekran/esyalar.jpg)
![Salon](web/ekran/acilis.jpg)
![Nakliyeci](web/ekran/nakliyeci.jpg)
![Saklanan](web/ekran/saklanan.jpg)
![Kapanış](web/ekran/kapanis.jpg)
![Sallama](web/ekran/sallama.jpg)
![Yakalandın](web/ekran/yakalandi.jpg)
![Albüm](web/ekran/album.jpg)
![Gün batımı](web/ekran/batim.jpg)
![Yağmur](web/ekran/yagmur.jpg)
![Elektrik kesildi](web/ekran/gece.jpg)

## Oyna
```sh
cd web
pnpm install
pnpm oyna        # derler ve http://localhost:5198 adresinde sunar; aynı Wi-Fi'daki telefon adresi de yazılır
```
Telefon açamıyorsa macOS güvenlik duvarı Node'a izin istiyordur: çıkan pencerede **İzin Ver**. Pencere çıkmadıysa Sistem Ayarları › Ağ › Güvenlik Duvarı › Seçenekler'den `node` için gelen bağlantılara izin ver.

Arkadaşların, lobideki karekodu telefon kamerasıyla okutup odaya girer. iPhone'da tam ekran için Safari'de Paylaş › Ana Ekrana Ekle; Android oyuna girince kendiliğinden tam ekran olur. Saklanırken ekran kilitlenmez.

## Kurallar
- **Saklanan:** El başında rastgele bir eşyaya dönüşürsün. 13 saniyede yerini al. Durunca gerçek bir eşya gibi odaya dönersin. Nakliyeci bakarken kıpırdama; ekranda yoksa turuncu şapka nereden geldiğini, kırmızıysa seni gördüğünü söyler.
- **İlk el:** Yalnız yürümek, zıplamak ve durmak vardır; zar ve hünerler ikinci elde açılır. İlk iki sallanma ağır çekimdir, oku görüp kaydırmayı öğrenirsin.
- **Göz işareti:** Nakliyeci sana bakıyorsa "Seni görüyor" yazar. Nakliyeci bir arkadaşınsa sana dönük olmasa da kamerasına girebilirsin: o zaman "Ekranında" yazar.
- **Zar:** 14 saniyede bir yeniden dönüşebilirsin; ne çıkarsa o. **Zar, kaçabilirsen puandır: hazırlıkta +1, nakliyeci geldikten sonra her biri +2 (en çok 5).** Nakliyeci dönüştüğünü görürse peşine düşer. Bulunduğun türün son yükü kamyona giderse kendiliğinden dönüşürsün.
- **Boy:** Küçük eşya hızlıdır, masaya ve şömineye zıplar. Büyük eşya yavaştır ama sallanınca az yalpalar.
- **Ses:** 24 saniyede bir istemsizce kendi sesini çıkarırsın. Önce davranıp uzaktayken çıkarabilir, ya da nakliyecinin dibinde çıkarıp +1 alabilirsin. Dibinde ses çıkarınca yakındaki iki gerçek eşya da cevap verir. Gerçek eşyalar arada kendiliğinden de öter.
- **Kucakta:** Nakliyeci seni sallarsa ok yönünde karşılık ver; gecikirsen fazladan yalpalarsın.
- **Hüner:** Her eşyanın bir hüneri var; zar yalnız görünüşünü değil taktiğini de değiştirir. Gerçek eşyalar da ses çıkarınca aynısını yapar, yani çaydanlığın buharı kimseyi ele vermez.

  | Hüner | Eşyalar | Ne yapar |
  |---|---|---|
  | Hızlı | top, yerküre, puf, fıçı, pazar arabası | yuvarlanır, 1,5 kat hızlıdır |
  | Yaylı | ördek, ayı, pompa, kızartma makinesi, kumbara, sallanan at | şömine rafına bile zıplar |
  | Vantrilok | radyo, televizyon, gramofon, telefon, saatler, gitar | sesi uzaktaki başka bir eşyadan gelir |
  | Buharlı | çaydanlık, semaver, düdüklü tencere, davul fırın, süpürge | ses çıkarınca buhar 2 saniye gizler |
  | Parlak | lambalar, kupa, akvaryum | ses çıkarınca bakan nakliyecinin gözünü alır |
  | Ağır | buzdolabı, çamaşır makinesi, klozet, koltuk, büst, damacana, kitaplar | sallanınca az yalpalar |
  | Sinsi | geri kalanlar | yürürken geç fark edilir |
- **Gizli görev:** Üçüncü elden başlayarak her elde (çok oyunculuda hep) sana özel küçük bir hedef gelir: "14 saniye gözünün önünde dur", "Kedinin dibinde 3 saniye dur", "Üç ayrı hünerle yürü"… Yapıp kaçarsan +2.
- **Müşteri acele ediyor:** Üçüncü elden başlayarak arada listeden bir eşya öne çıkar, 25 saniyesi vardır. Onu kamyona götüren nakliyeci +2 alır; o eşya sensen +2 senin olur. Nakliyeci götürdüğünün gerçek olup olmadığını el bitince öğrenir.
- **Kamyonda karar anı:** Puanın cebinde. Kapağı kapatıp bitir ya da 7 saniye içinde **bacadan geri sız**: yeni bir eşya olursun, kamyona yeniden binersen +4. Yakalanırsan bütün puanın yanar; evde kalırsan önceki seferlerin durur. Çok oyunculuda kamyondan zar atıp salondaki gerçek bir eşyayı da dönüştürebilirsin.
- **Günün eli:** Aynı gün herkese aynı salon, liste, ilk eşya ve nakliyeci düşer. Sunucu yoktur: tohum tarihten gelir. Kaçış fotoğrafındaki puanı arkadaşınla kıyasla.
- **Tuzak:** Yakalanıp kedi olduysan bir eşyayı it; kamyondaysan zarla salondan birini dönüştür. Nakliyeci 8 saniye içinde onu sallar ya da çivilerse +1 (en çok 3).
- **Kaçış fotoğrafı:** Kaçınca sonuç ekranındaki makineyle sahnenin polaroidini paylaş ya da indir. ([örnek](web/ekran/polaroid.jpg))
- **Nakliyeci:** Beklerken ilk acele yükü iki adaydan sen seçersin (+2). Listedeki eşyaları taşır, şüphelendiğini çiviler. Üç çivisi var, iki yükte bir çivi geri gelir. Gerçek eşyayı kırmak 6 saniye götürür; elin ilk yanlış çivisi ayrıca bütün salonu karıştırır.
- **Salla:** Elindeki yükü sallayınca kamera öne geçer. Her eşya biraz sallanır; fazladan yalpalayan büyük olasılıkla canlıdır. Gevşek gerçekler de seni yanıltır, bir daha salla.
- **Puan:** Kamyona binen saklanan +5 (ve zarları), her ek sefer +4, dibinde ses çıkaran +1. Nakliyeciye gerçek yük +1, yakalama +3 (çok oyunculuda arkadaşın +4, bot +1), kırık −1, kaçaksız tam liste +3. Evde kalan taşınma puanı alamaz.

## Taşınma haftası
Tek başına oyun yedi gündür: her günün kendi nakliyecisi, havası ve hâli var. Kaçınca ertesi gün açılır; geçtiğin güne dönüp yıldızını artırabilirsin. İlk hafta her gün yeni bir şey tanıtır, sonraki haftalarda düzen değişir ve nakliyeci keskinleşir.

![Hafta](web/ekran/hafta.jpg)

## Günün hâli
Haftanın bazı günleri, nakliyeciyken ve çok oyunculuda da ara ara gelir:
- **Günün saati:** Aynı salon sabah serin, gün batımında turuncu, yağmurda loştur; oynanışı değiştirmez.
- **Zar çıldırdı:** Her 16 saniyede bir salondaki bütün eşyalar birden dönüşür.
- **İstila:** Oda tek bir eşyayla dolar (kitap, ördek, tuvalet pompası…), herkes onlardan biridir.
- **Kedi baskını:** Beş kedi her şeyi devirir. Nakliyeci, kedinin dibinde kıpırdayanı kediden bilir.
- **Elektrik kesildi:** Işık yalnız nakliyecinin kafa lambasından ve şömineden gelir. Lambanın dışındaki gözler arada parlar.
- **Tren yolu:** 18 saniyede bir tren geçer, bütün ev 3 saniye titrer. O sırada yürüyen seçilmez: düdüğü duyunca hazırlan, titreyince koş. Eşyaların yerini aklında tutan Hafız Recep yine de aldanmaz.

![Kedi baskını](web/ekran/kedi-baskini.jpg)

Evde her zaman bir **kedi** var: gezer, eşyaları iter, devirir. Yeri değişen her eşya canlı değildir; dibinde kıpırdarsan suç ona kalır. Çok oyunculuda yakalanan oyuncu kediye dönüşüp oyuna devam eder; miyavlayınca eski eşyası gibi öter.

Tek başına dört nakliyeciye karşı oynanır: kulaklığıyla az duyan **Aceleci Cemal**, baretli **Evhamlı Nuri**, her eşyanın yerini bilen gözlüklü **Hafız Recep**, çıkar gibi yapıp dönen güneş gözlüklü **Kurnaz Şaban**.

![Dört nakliyeci](web/ekran/nakliyeciler.jpg)

48 eşyanın her birini başka türlü tutar:

![48 eşyanın taşınışı](web/ekran/tasima.jpg)

 Arkadaşlarla 2-6 cihaz: herkes sırayla nakliyeci olur, boş yerleri botlar doldurur.

| | Telefon | Bilgisayar |
|---|---|---|
| Yürü / çevrene bak | solda sürükle / sağda sürükle | WASD / fareyle sürükle |
| Saklanan | Zıpla, Dönüş, Ses çıkar düğmeleri | Boşluk, R, E |
| Kucakta denge | ok yönünde kaydır | A / D |
| Nakliyeci | Kaldır, Çivile; sağda kaydır: salla | Boşluk, F, Q / E |

## Geliştir
```sh
pnpm dev     # canlı geliştirme (5199: pnpm dev --port 5199)
pnpm sina    # tip denetimi, kural testleri, dokunma, üç cihazla tam el, kopma (~1 dk)
pnpm lig     # botlar tarayıcısız yüzlerce el oynar, denge tablosu (tek hâl için: node test/lig.ts 40 gece)
```
- `web/src/cekirdek/` kurallar, fizik ve botlar: tarayıcısız çalışır, testleri `web/test/`.
- `web/src/gorunum/` three.js görünümü; `web/src/ana.ts` akış; `web/src/ag.ts` ağ (nakliyecinin cihazı hakemdir); `web/sunucu.mjs` yalnız mesaj taşır.
- `blender/` bütün modeller Python betiği (Blender 5.3): `./hepsi.sh`, tek tek `YALNIZ="evdekiler" ./hepsi.sh`. Yeni eşya: `esyalar2.py`'a işlev ekle, pişir, `pnpm varlik`, `katalog.ts`'e bir satır, `node ikon.mjs`.

Dokular: [Poly Haven](https://polyhaven.com) (CC0). `web/src/uyanik.mp4` (ekranı açık tutan sessiz video): [NoSleep.js](https://github.com/richtr/NoSleep.js) (MIT). Geri kalan her şey bu depodaki betiklerden üretilir.

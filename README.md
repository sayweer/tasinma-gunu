# Taşınma Günü

Sen evdeki bir koltuksun. Nakliyeciler evi boşaltıyor; seni fark etmeden kamyona taşırlarsa kazanıyorsun.

Şu an: tek odalık oynanabilir deneme. Yalnızken bota karşı iki rol, ya da linkle iki cihaz. Durum ve sıradaki işler `PLAN.md` içinde.

![Nakliyeci](referans/ekran-1.jpg)
![Kapanış](referans/ekran-2.jpg)

Tuşlar: WASD/oklar yürü · Boşluk kaldır/indir · Q/E salla · F çivile · 1-2-3 kılık değiştir · kucaktayken A/D denge. Telefonda ekrandaki düğmeler ve kaydırma.

`pnpm dev` yalnız geliştirme içindir; iki cihaz modu `pnpm oyna` ister. `pnpm sina` bütün sınamaları koşar (~1 dk, Chrome ister).

## Çalıştırma
```sh
cd web && pnpm install && pnpm oyna    # derler, yerel ağda sunar; terminalde yazan "telefon" adresini aç (aynı Wi-Fi)
```

Telefon adresi açılmıyorsa: macOS güvenlik duvarı `node` için izin bekliyordur. Çıkan "gelen bağlantıları kabul etsin mi" penceresinde **İzin Ver** de; pencere yoksa Sistem Ayarları > Ağ > Güvenlik Duvarı > Seçenekler'den `node` ekle. Node güncellenince izin yeniden istenir.

## Modelleri yeniden üretme (Blender 5.3, macOS)
```sh
cd blender
./calis.sh pisir.py berjer             # tek eşya: berjer, berjer2, kanepe, sehpa, saat, lambader, bitki, sifonyer, koli, hali
./calis.sh adam_pisir.py               # nakliyeci
./calis.sh ev_pisir.py --son           # ev ve ışık haritası (yüksek kalite)
cd ../web && pnpm varlik               # sıkıştırıp web/public/v içine koyar
```

Dokular: [Poly Haven](https://polyhaven.com/license) (CC0). Modellerin tamamı buradaki betiklerle üretiliyor.

# Taşınma Günü

Sen evdeki bir koltuksun. Nakliyeciler evi boşaltıyor; seni fark etmeden kamyona taşırlarsa kazanıyorsun.

Şu an: tek odalık görüntü denemesi (oynanış yok). Durum ve sıradaki işler `PLAN.md` içinde.

## Çalıştırma
```sh
cd web && pnpm install && pnpm dev     # telefonda aynı Wi-Fi'dan, terminalde yazan Network adresi
```

## Modelleri yeniden üretme (Blender 5.3, macOS)
```sh
cd blender
./calis.sh pisir.py berjer             # tek eşya: berjer, berjer2, kanepe, sehpa, saat, lambader, bitki, sifonyer, koli, hali
./calis.sh adam_pisir.py               # nakliyeci
./calis.sh ev_pisir.py --son           # ev ve ışık haritası (yüksek kalite)
cd ../web && pnpm varlik               # sıkıştırıp web/public/v içine koyar
```

Dokular: [Poly Haven](https://polyhaven.com/license) (CC0). Modellerin tamamı buradaki betiklerle üretiliyor.

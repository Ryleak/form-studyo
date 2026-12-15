# Kas modelinin üretimi

`public/modeller/sporcu.glb` ve `sporcu-doku.jpg` bu betiklerle üretilir. Uygulama çalışırken kullanılmazlar; model değişmeyecekse dokunmaya gerek yoktur. Çıktının lisansı CC BY-SA 4.0'dır (bkz. [docs/varliklar.md](../../docs/varliklar.md)).

## Kaynaklar

- Kas, kemik ve yüz yüzeyleri: Z-Anatomy FBX dosyaları `MuscularSystem100.fbx`, `SkeletalSystem100.fbx`, `Regions.fbx` (<https://github.com/LluisV/Z-Anatomy>). Boyutları büyük olduğu için repoda durmazlar; `araclar/model/za/` içine indirilir (git dışı).
- İskelet, deri ağırlığı, el ve ayak: `kaynak/iskelet-cc0.glb` (MakeHuman/MPFB, CC0).

## Çalıştırma

Python 3 ile `numpy scipy trimesh embreex fast-simplification xatlas open3d shapely pillow networkx`, Node ile `three` gerekir.

1. `betik/fbx.mjs` her FBX'i `za/<ad>.json` ve `za/<ad>.bin` olarak açar (`Muscular`, `Skeletal`, `Regions`).
2. `bash betik/hepsi.sh` sırayla: `kayit` (iskeleti anatomiye oturtur), `kafa` (tek parça yüz), `hazirla` (ağırlık ve kas hacmi), `uret` (görünmeyen yüzeyi atar, sadeleştirir), `pisir` (normal ve gölge dokusu), `yaz` (GLB'yi `public/modeller/` altına koyar), `kanat` (kanat kasını yalnız koltuk altında kola bağlar).
3. `dinlenme.json` içindeki eklem yerleri `src/lib/dinlenme.ts`'e, artırılmış sürüm `src/uygulama/sporcu.ts` içindeki `MODEL_SURUM`'a yazılır.

Kas sırası `betik/liste.py` ile `src/veri/kaslar.ts` içinde aynıdır; sıra değişirse ikisi birlikte değişir.

# ADR-0004: Hareket kimlikleri ve life-app bağlantısı

- Durum: Kabul edildi · 2026-12-15
- İlgili değişmezler: CLAUDE.md §3 madde 3

## Bağlam

life-app programdaki her harekete bu uygulamaya giden bir bağlantı verecek. İki uygulama ayrı repodadır, ortak kod paylaşmaz.

## Karar

- Kimlikler life-app `HAREKETLER_3D` dizisindeki kimliklerdir (ör. `deep_squat`, `rdl`, `lat_pulldown`); yeniden adlandırılmaz.
- Adres biçimi: `https://ryleak.github.io/form-studyo/#<hareket-id>`. Bilinmeyen kimlik listeyi açar, hata vermez.
- Hareket metni (form, nefes, hatalar, faz süreleri) bu repoda yaşar; life-app'teki metinle ayrışırsa bu repodaki geçerlidir.

## Sonuçlar

- Bağlantı sunucusuz çalışır; hash sunucuya gitmez.
- Kimlik listesi bir testle sabitlenir; silinen ya da değişen kimlik testi kırar.

## Reddedilen seçenekler

- Sorgu dizgisi (`?h=`): Pages'te de çalışır ama hash, sayfa yenilenmeden hareket değiştirmeye ve geri tuşuna uygun.

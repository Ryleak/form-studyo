# Yol haritası

## Faz 1: İskelet ve ana bileşik hareketler

Hedef: Uygulama yayında; 5 ana hareket inandırıcı biçimde oynuyor.

- [x] Astro + Preact + three iskeleti, CI ve Pages yayını
- [x] Anatomik kas modeli: 47 kas grubu ayrı boyanır, dokununca adı yazar (ADR-0005)
- [x] Doğal tutuş: avuç sapta, bilek ön kolun devamında; omuz ve ön kol burulması
- [x] Hedef nokta + iki kemik IK ile poz çözücü (saf, testli)
- [x] Faz zaman çizelgesi: oynat/durdur, faz faz ilerle, hız, tekrar sayacı
- [x] Nefes göstergesi (al / tut / "tıss" ver) zaman çizelgesiyle eşzamanlı
- [x] 360° döndürme, hazır kamera açıları
- [x] `#<hareket-id>` adresi; 24 hareketin listesi, hazır olmayanlar "hazırlanıyor"
- [x] Animasyonu hazır: Deep Squat, Romanian Deadlift, Hip Thrust, Lat Pulldown, 30° Incline Press
- [x] İki temada, 320 ve 375 px'te gezildi; kullanıcı onayı

Çıktı: PR, canlı adres `https://ryleak.github.io/form-studyo/`.

## Faz 2: Makine hareketleri

- [x] Seated Leg Curl, Leg Extension, Horizontal Leg Press, Seated Cable Row
- [x] Başlangıç ve bitiş pozunu yarı saydam gölge olarak üst üste gösterme

## Faz 3: Karın ve nefes

- [x] Kneeling Cable Crunch, Hanging Knee Raise
- [x] 360° diyafram nefesi görselleştirmesi (gövde çevresinin genişlemesi)

## Faz 4: Kalan hareketler

- [x] Bulgarian, Calf Raise, Shoulder Press, Lateral Raise, Overhead Triceps, Incline Curl, Hip Abduction, Pull-Up, Pec Deck, Single-Arm Row, Face Pull, Rope Pushdown, Hammer Curl

- [x] Tek yanlı hareketlerde (Single-Arm Row, Bulgarian) yalnız çalışan yan boyanır

Çıktı: 24 hareketin hepsi animasyonlu.

## Faz 5: life-app içinde açılma

- [x] Gömülü kip: başlıksız, life-app temasıyla; seçilen hareketi bildirir (ADR-0006)
- [x] Hip Abduction sahnesinde içe sıkıştırma (adduction) yönü: `#hip_abduction/ice` (ADR-0007)

## Faz 6: Isınma ve soğuma

- [x] 9 ısınma, 6 soğuma sahnesi; tek yanlı hareketlerde sağ ve sol (ADR-0008)
- [x] Hazır sıralar: alt ve üst gün için ısınma ve soğuma, süre dolunca sıradaki hareket
- [ ] İki temada, 320 ve 375 px'te gezildi; kullanıcı onayı

## Açık sorular

- Kod lisansı: repo herkese açık; açık kaynak lisansı (MIT vb.) eklensin mi?

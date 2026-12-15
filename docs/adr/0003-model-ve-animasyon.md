# ADR-0003: CC0 karakter, hedef nokta + IK animasyonu

- Durum: Kabul edildi · 2026-12-15 · karakter maddesi ADR-0005 ile değişti
- İlgili değişmezler: CLAUDE.md §3 madde 4, 5, 6

## Bağlam

life-app'teki stüdyo (ADR-0007) Xbot üzerinde eklem eklem yazılmış açılarla çalışıyordu. Açılar doğrusal geçtiği için ayak yerde kayıyor, el bara oturmuyor, ekipman vücuttan kopuyordu; hareketin nasıl yapılacağı inandırıcı görünmüyordu. Xbot bir Mixamo karakteridir; Mixamo koşulları karakter ve animasyon dosyalarının ayrıca dağıtılmasını kısıtlar, herkese açık sitede `.glb` indirilebilir durumdadır.

## Karar

- Karakter: MakeHuman/MPFB çekirdek varlıklarıyla üretilmiş CC0 insan modeli (`public/modeller/sporcu.glb`), oyun motoru iskeleti (pelvis, spine_01-03, thigh/calf/foot, upperarm/lowerarm/hand). Kas bölgeleri ayrı malzemelerdir; çalışan kas boyanır.
- Animasyon hazır dosyadan gelmez. Her hareket birkaç anahtar poz tanımlar; anahtar poz eklem açısı değil, hedeftir: leğen konumu ve eğimi, gövde eğimi, ayak ve el konumu, diz ve dirsek yönü.
- Kol ve bacak analitik iki kemik IK ile çözülür; ekipman (bar, dambıl, kablo) aynı hedeflerden konumlanır, böylece el ve ekipman birlikte hareket eder.
- Kemik yönlendirme modelden bağımsızdır: dinlenme pozundaki kemik yönü hedef yöne döndürülür. Başka bir CC0 modele geçmek yalnız kemik adı eşlemesini değiştirir.
- Fazlar arası geçiş yumuşatılmış (ease) ara değerdir; süreler hareket verisindeki saniyelerdir.

## Sonuçlar

- Yere basan ayak ve tutulan ekipman faz boyunca sabit kalır; bunun testi saf fonksiyonlarda yazılır.
- Yeni hareket eklemek kod yazmayı gerektirir (anahtar pozlar + hedef fonksiyonu); karşılığında hareketler gerçek eklem sınırlarına göre denetlenebilir.

## Reddedilen seçenekler

- Xbot ile devam: lisans gri alanı ve elle açı yazımının sorunları sürer.
- Mixamo animasyonları: dağıtım kısıtı var; makine hareketleri (leg curl, pulldown, pec deck) yok.
- Kodla çizilen kapsül manken: lisans riski yok ama insan gibi görünmüyor; ileride yedek seçenek.

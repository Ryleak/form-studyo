# ADR-0008: Isınma ve soğuma hareketleri

- Durum: Kabul edildi · 2026-12-15
- İlgili: CLAUDE.md §3 madde 3, ADR-0004, ADR-0006, ADR-0007

## Bağlam

Stüdyoda yalnız life-app'in 24 ağırlık hareketi vardı. Programdaki "dinamik mobilite" ve "soğuma esnetme" satırları hangi hareketlerin yapılacağını söylemiyordu. life-app'te bunların kaydı yoktur.

## Karar

- 9 ısınma ve 6 soğuma hareketi bu uygulamada tanımlanır. Kimlikleri life-app'in 24 kimliğiyle çakışmaz ve değişmez.
- Tek yanlı hareket sol yan için yazılır; sağ yanı aynalanır ve `#<hareket-id>/sag` adresinde açılır.
- Dört hazır sıra vardır: `#sira_alt_isinma`, `#sira_ust_isinma`, `#sira_alt_soguma`, `#sira_ust_soguma`. Adımın süresi dolunca sıradaki hareket açılır.
- Yürüyüş ve cross trainer sürekli döngüdür; faz sınırında yavaşlamaz.
- Isınma ve esnetmede nefes rahattır; ağırlıktaki karın kilidi ve "tıssss" yazılmaz. Esnetmede boyanan kas çalışan değil gerilen kastır ve ekranda öyle yazar.
- Hareketler programdaki günlere göre seçilmiştir; bir kaynağın hazır programı değildir. Esnetmenin kas ağrısını önlediği yazılmaz.

## Sonuçlar

- 24 kimlik ve ADR-0006 ileti biçimi değişmez. Gömülü kipte bildirilen kimlik bu 15 hareketten biri de olabilir; tanımayan taraf yok sayar.
- Sıra süresi yalnız ekran açıkken ilerler.

## Reddedilen seçenekler

- life-app `HAREKETLER_3D` dizisine eklemek: ağırlık kaydı tutulan hareketlerle karışır, iki repo birlikte değişmek zorunda kalır.
- Sağ ve sol yanı ayrı yazmak: iki kopya ayrışır.

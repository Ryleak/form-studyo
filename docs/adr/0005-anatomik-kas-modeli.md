# ADR-0005: Anatomik kas modeli, CC BY-SA 4.0

- Durum: Kabul edildi · 2026-12-15
- İlgili değişmezler: CLAUDE.md §3 madde 4
- ADR-0003'ün karakter maddesinin yerine geçer; hedef nokta ve IK kararı geçerli kalır.

## Bağlam

İlk sürümdeki CC0 insan modelinde tek bir deri yüzeyi vardı; kas bölgesi bu yüzeyin boyanmasıyla gösteriliyordu. Karakter zayıf görünüyor, boyanan bölgenin kenarı kırık çizgi oluyor, dış oblik gibi kaslar ayırt edilemiyordu. Kullanıcı her kasın net görünmesini istedi.

## Karar

- Model, Z-Anatomy kas ve kemik yüzeylerinden üretilir (BodyParts3D türevi). 47 kas grubu ayrı kimlik taşır; boyama köşe verisinden gölgelendiricide yapılır, kirişler boyanmaz.
- İskelet, deri ağırlığı, el ve ayak önceki CC0 modelden gelir. Kas hacmi sporcu görünümü için büyütülür; model eğitim çizimidir, ölçülü anatomi kaynağı değildir.
- Dosyada yalnız sol yarı durur, sağ yarı yüklenirken aynalanır. Kas lifi ayrıntısı tek bir normal + gölge dokusundadır.
- Lisans CC BY-SA 4.0'dır: kaynak adı uygulamanın altında, `docs/varliklar.md`'de ve GLB'nin `asset.copyright` alanında yazar; modelin türevi aynı lisansla dağıtılır. Kod bu lisansın kapsamında değildir.

## Sonuçlar

- Değişmez 4 artık CC BY ve CC BY-SA varlığa, kaynağı görünür yazılmak koşuluyla izin verir. Ticari olmayan (NC) ve türetmeyi yasaklayan (ND) lisanslar girmez.
- İndirilen model ve doku toplamı yaklaşık 3 MB'tır.
- Yeni kas ya da oran değişikliği `araclar/model/` betiklerinin yeniden çalışmasını ister.

## Reddedilen seçenekler

- Önceki CC0 modeli daha kaslı üretmek: kas ayarı zaten en üst düzeydeydi; kaslar yine tek yüzey olurdu.
- BodyParts3D'nin CC BY 4.0 kümesi: düz karın ve kanat kası yüzeyleri eksik.
- Ücretli anatomi modelleri: ücretli lisans ve herkese açık sitede dağıtım kısıtı.

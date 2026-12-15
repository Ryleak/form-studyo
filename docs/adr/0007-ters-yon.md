# ADR-0007: Aynı makinedeki ters yön

- Durum: Kabul edildi · 2026-12-15
- İlgili: CLAUDE.md §3 madde 3, ADR-0004, ADR-0006

## Bağlam

`hip_abduction` kimliği iki hareketi adlandırır: dışa açma (abduction) ve içe sıkıştırma (adduction). Sahne yalnız birincisini gösteriyordu; life-app bu yüzden içe sıkıştırmaya bağlantı vermiyordu. Kullanıcı ikincisinin de eklenmesini istedi.

## Karar

- Ters yön, hareketin içinde bir seçimdir: kendi pozu, fazları, metni ve kasları vardır.
- Adresi `#<hareket-id>/<yon>` olur: `#hip_abduction/ice`. `#hip_abduction` eskisi gibi dışa açmayı açar.
- Gömülü kipte üst sayfaya yine yalnız ana kimlik (`hip_abduction`) bildirilir.

## Sonuçlar

- 24 kimlik ve ADR-0006 sözleşmesi değişmez.
- Hareket listesinde ters yön ayrı satır olmaz.

## Reddedilen seçenekler

- 25. kimlik (`hip_adduction`): life-app kimlikleriyle birebir eşleşme bozulur.
- İki yönü tek tekrarda art arda oynatmak: pedler yer değiştirir, gerçekte tek tekrar değildir.

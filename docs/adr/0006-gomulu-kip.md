# ADR-0006: life-app içinde gömülü açılma

- Durum: Kabul edildi · 2026-12-15
- İlgili: ADR-0002, ADR-0004

## Bağlam

Kullanıcı stüdyoya life-app'ten çıkmadan erişmek istiyor. Ayrı sayfa açılınca telefonda uygulama dışına çıkılıyor, çift başlık ve iki ayrı tema görünüyor.

## Karar

- `?gomulu=acik|koyu#<hareket-id>` adresi stüdyoyu başlıksız ve verilen temayla açar. Bu tema tercih olarak saklanmaz.
- Gömülüyken seçilen hareketin kimliği `postMessage` ile üst sayfaya bildirilir: `{ tur: 'form-studyo:hareket', id }`. Hedef yalnız aynı alan adıdır; başka veri gönderilmez.
- Parametresiz adres ve hareket kimlikleri değişmez.

## Sonuçlar

- İki repo ayrı kalır; ortak kod yoktur.
- Parametre adı ve ileti biçimi iki uygulama arasında sözleşmedir; değişirse iki taraf birlikte değişir.

## Reddedilen seçenekler

- Modeli ve sahneyi life-app'e kopyalamak: iki kopya ayrışır, CC BY-SA atfı orada da gerekir.

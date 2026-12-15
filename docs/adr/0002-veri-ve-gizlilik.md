# ADR-0002: Kişisel veri yok, yalnız tercih

- Durum: Kabul edildi · 2026-12-15
- İlgili değişmezler: CLAUDE.md §3 madde 1, 2

## Bağlam

Uygulama genel içerik gösterir. ryleak.github.io alan adı life-app ve diğer projelerle ortaktır; localStorage alan adı başına paylaşılır.

## Karar

- Kişisel ölçü, program ya da kullanıcı kimliği istenmez ve saklanmaz.
- Yalnız görünüm tercihleri (tema, oynatma hızı, kamera) `form-studyo:` önekli anahtarlarla localStorage'da durur.
- Analitik, çerez ve dış istek yoktur.

## Sonuçlar

- Yedek, oturum, eşitleme gerekmez. Tercihler silinirse yalnız varsayılana dönülür.

## Reddedilen seçenekler

- Kişisel programı bu uygulamada da tutmak: life-app'in işi; veri iki yerde çoğalırdı.

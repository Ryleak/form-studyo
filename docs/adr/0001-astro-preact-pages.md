# ADR-0001: Astro + Preact + three, GitHub Pages

- Durum: Kabul edildi · 2026-12-15
- İlgili değişmezler: CLAUDE.md §3 madde 7

## Bağlam

Hareket stüdyosu life-app içinde yetersiz kaldı ve ayrı bir uygulama olarak yürütülecek. Sunucu gerekmez; içerik statiktir.

## Karar

- Astro 7 statik çıktı, tek sayfa; etkileşim Preact 11 adası. Sürümler life-app ile aynı tutulur.
- three yerel npm paketi; dinamik `import()` ile tembel yüklenir. CDN yok.
- Katı CSP Astro'nun `security.csp` ayarıyla her sayfada; model ve yazı tipi aynı kökten.
- GitHub Actions `pnpm check` + `pnpm audit` çalıştırır; ana dalda Pages'e yayımlar.

## Sonuçlar

- life-app'teki alışkanlıklar (ESLint ham HTML yasağı, Prettier, Vitest) aynen geçerli.
- Tek ekran için Astro fazladan bir katman; çok sayfalı içerik (hareket başına sayfa) gerekirse hazır.

## Reddedilen seçenekler

- Vite + Preact: daha hafif ama life-app'ten farklı yığın; kullanıcı aynı yığını seçti.
- Vite + düz TS: arayüz büyüdükçe elle DOM yönetimi zorlaşır.

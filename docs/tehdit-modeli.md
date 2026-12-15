# Tehdit modeli

## Varlıklar

- Uygulamanın bütünlüğü (kullanıcıya gösterilen içerik ve betik)
- Ortak alan adındaki (ryleak.github.io) diğer uygulamaların localStorage verisi
- Yayın hattı (GitHub Actions, Pages)

## Güven sınırları

- Tarayıcı ↔ GitHub Pages (statik dosya, HTTPS)
- Adres çubuğu: `#<hareket-id>` kullanıcı ya da başka sitenin verdiği girdidir
- npm bağımlılıkları ↔ derleme

## Tehditler ve önlemler

| Tehdit                                               | Önlem                                                                               | Faz | Durum |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------- | --- | ----- |
| Hash ile betik/HTML enjeksiyonu                      | Hash yalnız bilinen kimlik listesiyle eşleştirilir; ham HTML basma ESLint ile yasak | 1   | var   |
| Dış betik ya da CDN ele geçirilmesi                  | Dış kaynak yok; CSP `default-src 'self'`                                            | 1   | var   |
| Diğer uygulamaların localStorage anahtarlarını ezmek | Bütün anahtarlar `form-studyo:` önekli                                              | 1   | var   |
| Bağımlılıkta bilinen açık                            | CI'da `pnpm audit --audit-level=high`; kilit dosyası                                | 1   | var   |
| Actions eylemlerinin değiştirilmesi                  | Eylemler commit SHA'sıyla sabit; en az yetki                                        | 1   | var   |
| Lisanssız varlık girmesi                             | `docs/varliklar.md` zorunlu; ADR-0003                                               | 1   | var   |
| Sağlık açısından yanlış form bilgisi                 | Metin genel bilgidir, tıbbi tavsiye değildir notu arayüzde                          | 1   | var   |

## Açık riskler

- WebGL desteklemeyen eski cihazlarda sahne açılmaz; metin ve zaman çizelgesi yine görünür.

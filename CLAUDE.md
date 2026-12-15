# form-studyo çalışma kuralları

Bu dosya bağlayıcıdır. Değişmezler (§3) yalnız ADR ile değişir.
Yol haritası: [docs/PLAN.md](docs/PLAN.md) · Kararlar: [docs/adr/](docs/adr/README.md) · Tehdit modeli: [docs/tehdit-modeli.md](docs/tehdit-modeli.md)

## 1. Amaç

Spor hareketlerinin doğru yapılışını üç boyutlu animasyonla gösterir: başlangıç ve bitiş pozisyonu, her fazın kaç saniye sürdüğü, nefesin ne zaman alınıp verildiği, sık yapılan hatalar. life-app bu uygulamayı bağlantıyla ya da kendi içinde çerçevede açar (ADR-0006).

Akış: hareket seçilir (`#<hareket-id>`) → tempo fazları sırayla oynar → kullanıcı durdurur, faz faz ilerler, sahneyi 360° döndürür.

## 2. Yığın (sürüm değişikliği = ADR)

Astro 7 (statik), Preact 11, TypeScript 6, three 0.187 (yerel paket), Vitest 5, pnpm 12. Yayın: GitHub Actions ile GitHub Pages. → ADR-0001

## 3. Değişmezler

**Veri ve bağlantı**

1. Uygulama kişisel veri toplamaz ve saklamaz; cihazda yalnız görünüm tercihleri durur. → ADR-0002
2. Bütün depolama ve önbellek adları `form-studyo` önekini taşır; alan adı diğer projelerle ortaktır. → ADR-0002
3. Ağırlık hareketlerinin kimlikleri life-app `HAREKETLER_3D` kimlikleriyle aynıdır; ısınma ve soğuma kimlikleri bu uygulamaya aittir. Hiçbiri değişmez; `#<hareket-id>` adresi her zaman o hareketi açar. → ADR-0004, ADR-0008

**Model ve animasyon (ADR-0003, ADR-0005)** 4. Repoya giren her model, doku ve animasyon ya kendi ürettiğimizdir ya da CC0, CC BY veya CC BY-SA lisanslıdır; kaynağı `docs/varliklar.md`'de, atıf isteyeninki uygulamada da görünür. → ADR-0005 5. Animasyon hedef noktalarla tanımlanır (leğen, ayak, el); kol ve bacak IK ile çözülür. Yere basan ayak ve ekipmanı tutan el bir faz boyunca yerinden kaymaz. 6. Faz süreleri ve nefes yalnız hareket verisinden gelir; ekran ile animasyon aynı zaman çizelgesini kullanır.

**Güvenlik** 7. Ham HTML basılmaz, dış betik, yazı tipi ya da model yüklenmez; içerik güvenlik politikası her sayfada vardır. → ADR-0001

## 4. Kod kuralları

- Kod adları ve yorumlar Türkçe (ASCII); arayüz metni sade Türkçe.
- İş mantığı (zaman çizelgesi, IK, poz hedefleri) `src/lib/` altında saf fonksiyon ve testli; three'ye bağlı kod yalnız `src/uygulama/Sahne.tsx` ve `src/uygulama/sporcu.ts` içinde.
- Her hareket `src/lib/hareketler/<id>.ts` dosyasıdır: anahtar pozlar ve hedef fonksiyonu. Metin (form, nefes, hatalar, fazlar) `src/veri/hareketMetin.ts`'te, ısınma ve soğumanınki `src/veri/isinmaMetin.ts`'tedir. Tek yanlı hareket sol yan için yazılır; sağ yanı `sagYan()` üretir.
- Elin ekipmanı tutuşu `kavra()` ile çözülür: avuç tam saptadır, bilek ön kolun devamındadır.
- Kas kimlikleri `src/veri/kaslar.ts`'tedir; sırası modelle aynıdır, değişmez. Model `araclar/model/` ile üretilir.
- Her iç bağlantı `yol()` ile yazılır (site alt klasörde yayımlanır).
- Renkler ve yazı boyları yalnız `src/stil/tema.css` değişkenlerinden gelir; açık ve koyu tema birlikte sınanır.
- Hiçbir öğe başka bir öğenin üstüne binmez; sabit kontroller akışta yer kaplar. Her ekran 320 ve 375 px genişlikte sınanır. Dokunma alanı en az 44 px, kontrast WCAG AA.
- Commit: `faz-N: kısa açıklama`.
- Faz bitti: `pnpm check` yeşil, tarayıcıda iki temada gezildi, PLAN kutuları işaretli, onay alındı.

## 5. Komutlar

`pnpm dev` (port 4322) · `pnpm check` (hepsi) · `pnpm test` · `pnpm lint` · `pnpm typecheck` · `pnpm build` · `pnpm preview`

## 6. Çalışma kuralları

- İş bir dalda yapılır; ana dala birleştirme canlıya yayın demektir ve onay ister.
- `onizleme/` yereldir, repoya girmez.
- Yeni hareket animasyonu eklenince yan, ön ve çapraz açıdan bakılır: ayak kayması, elin ekipmandan ayrılması, eklemin ters bükülmesi yoksa hazır sayılır.

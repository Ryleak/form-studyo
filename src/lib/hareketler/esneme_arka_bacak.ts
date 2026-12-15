// Arka bacak esnetme: topuk alcak sehpada, diz duze yakin; govde kalcadan, sirt duz egilir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3, birim, cikar, topla } from '../vektor';
import { ACIK_ELLER, acikEl, ara, ayakY, cubuk, kalca, kutu, nokta3 } from './ortak';

const SEHPA_Y = 0.36;

export const esnemeArkaBacak: HareketAnimasyonu = {
  id: 'esneme_arka_bacak',
  anahtarPozlar: { bas: { t: 0 }, gergin: { t: 1 }, derin: { t: 1.1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = {
      legen: [-0.03, ara(0.872, 0.862, t), ara(0, -0.05, t)] as V3,
      legenAci: [ara(0, 0.55, t), 0, 0] as V3,
      govdeAci: [ara(0.02, 0.72, t), 0, 0] as V3,
      basAci: [ara(0, -0.2, t), 0, 0] as V3,
      kurek: { yuk: -0.06, geri: 0.02 },
    };
    const topuk: V3 = [0.09, SEHPA_Y + 0.07, 0.61];
    const k = kalca(g, d);
    const yon = birim(cikar(topuk, k));
    // Iki el esneyen bacagin uylugunda; egildikce dize dogru kayar, dize bastirmaz.
    const el = (x: number, oran: number): V3 => topla(nokta3(k, topuk, oran), [x, 0.1, 0.04]);
    const poz: Poz = {
      ...g,
      el: {
        l: acikEl(el(0.05, ara(0.16, 0.4, t)), [-0.15, yon[1], yon[2]], [-1, 0, 0.1], [1, 0, -0.5]),
        r: acikEl(el(-0.07, ara(0.1, 0.34, t)), [0.2, yon[1], yon[2]], [1, 0, 0.1], [-1, 0, -0.5]),
      },
      ayak: {
        l: { bilek: topuk, aci: [-1.0, 0, 0], diz: [0, 1, 0.5] },
        r: { bilek: [-0.1, ayakY(d), -0.03], aci: [0, -0.12, 0], diz: [-0.1, 0, 1] },
      },
      ...ACIK_ELLER,
    };
    return poz;
  },
  ekipman: () => [
    kutu([0.09, SEHPA_Y - 0.04, 0.7], [0.5, 0.08, 0.32]),
    cubuk([-0.1, 0.01, 0.7], [-0.1, SEHPA_Y - 0.08, 0.7], 0.025),
    cubuk([0.28, 0.01, 0.7], [0.28, SEHPA_Y - 0.08, 0.7], 0.025),
  ],
  kamera: { hedef: [0, 0.8, 0.2], uzaklik: 3.4, genis: 0.85 },
  baslangic: 'Topuğu alçak bir sehpaya koy, ayak burnu yukarıda, diz düze yakın. Gövde dik.',
  bitis:
    'Gövde kalçadan öne eğilmiş, sırt düz. Gerilme uyluğun arkasında; dizin arkasında batma varsa dizi biraz kır.',
};

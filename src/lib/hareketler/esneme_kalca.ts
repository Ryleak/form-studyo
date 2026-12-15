// Kalca esnetme (4 figuru): otururken ayak bilegi karsi dizin ustunde; govde kalcadan egilir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, ikiKemik } from '../iskelet';
import { type V3, topla, uzaklik } from '../vektor';
import { ACIK_ELLER, acikEl, ara, ayakY, kalca, nokta3, oturak } from './ortak';

const OTURAK_Y = 0.43;

export const esnemeKalca: HareketAnimasyonu = {
  id: 'esneme_kalca',
  anahtarPozlar: { bas: { t: 0 }, gergin: { t: 1 }, derin: { t: 1.1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = {
      legen: [0, OTURAK_Y + 0.1, -0.12] as V3,
      legenAci: [ara(0, 0.42, t), 0, 0] as V3,
      govdeAci: [ara(0.04, 0.78, t), 0, 0] as V3,
      basAci: [ara(0, -0.2, t), 0, 0] as V3,
      kurek: { yuk: -0.06, geri: 0.04 },
    };
    const bilek: V3 = [-0.14, OTURAK_Y + 0.21, 0.22];
    const kutup: V3 = [1, 0.12, 0.45];
    const l1 = uzaklik(d.thigh_l, d.calf_l);
    const l2 = uzaklik(d.calf_l, d.foot_l);
    const diz = ikiKemik(kalca(g, d), bilek, l1, l2, kutup).orta;
    const poz: Poz = {
      ...g,
      el: {
        l: acikEl(topla(diz, [-0.06, 0.09, -0.04]), [0.35, -0.25, 1], [-1, 0, 0.3], [1, 0.2, -0.6]),
        r: acikEl(
          topla(nokta3(bilek, diz, 0.16), [-0.02, 0.085, -0.06]),
          [0.35, -0.15, 1],
          [1, 0, -0.3],
          [-1, 0.2, -0.6],
        ),
      },
      ayak: {
        l: { bilek, aci: [-0.25, 0, -Math.PI / 2 + 0.1], diz: kutup },
        r: { bilek: [-0.11, ayakY(d), 0.3], aci: [0, -0.08, 0], diz: [-0.1, 0.4, 1] },
      },
      ...ACIK_ELLER,
    };
    return poz;
  },
  ekipman: () => oturak(OTURAK_Y, -0.14),
  kamera: { hedef: [0, 0.7, 0.05], uzaklik: 3.1, genis: 0.7 },
  baslangic:
    'Sehpaya otur, bir ayak yerde. Diğer ayağın bileğini karşı dizin hemen üstüne koy, ayağını kendine çek.',
  bitis:
    'Gövde kalçadan öne eğilmiş, sırt uzun. Gerilme üstteki bacağın kalçasında; dize elle bastırılmıyor.',
};

// Halat pushdown: dirsekler kaburga yaninda sabit, altta halat iki yana ayrilir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3 } from '../vektor';
import { ara, ayakta, ciftEl, halat, istasyon, kolYon, omuz, yanYon } from './ortak';

const MAKARA: V3 = [0, 2.1, 0.5];

export const ropePushdown: HareketAnimasyonu = {
  id: 'rope_pushdown',
  anahtarPozlar: { up: { t: 0 }, down: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const b = ara(1.95, 0.12, t);
    const on = yanYon(b);
    const g = ayakta(d, {
      x: 0.12,
      diz: 0.2,
      legenAci: 0.14,
      govdeAci: 0.16,
      basAci: -0.08,
      kalcaZ: -0.04,
      kurek: { yuk: -0.1, geri: 0.12 },
    });
    const poz: Poz = {
      ...g,
      el: ciftEl(
        kolYon(
          d,
          omuz(g, d),
          [0.1, -1, 0.06],
          // Yukarida eller halatta yan yana, altta iki yana acik.
          [ara(-0.55, 0.12, t), on[1], on[2]],
          yanYon(b + Math.PI / 2),
          [0.1, 0, -1],
        ),
      ),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    return [...halat(c.avuc.l, c.avuc.r, MAKARA, 0.24), ...istasyon(MAKARA, 0.75)];
  },
  iz: (c) => c.avuc.l,
  kamera: { hedef: [0, 1.05, 0.15], uzaklik: 3.7 },
  baslangic:
    'Gövde hafif önde, omuzlar aşağıda. Dirsekler kaburgaların yanında, ön kollar yere paralelden biraz yukarıda.',
  bitis:
    'Dirsekler aynı yerde ve tam düz. Halatın uçları uylukların iki yanına ayrılmış, triceps sıkılı, omuz öne düşmemiş.',
};

// Pull-up: eller barda sabit, govde yukari gider; dirsekler yanlardan kaburgaya iner.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, kavra } from '../iskelet';
import { type V3 } from '../vektor';
import { ara, bacakYon, ciftAyak, ciftEl, cubuk, kalca, omuz, omuzdanLegen, yanYon } from './ortak';

const BAR_Y = 2.2;
const TUTUS_X = 0.36;

export const pullup: HareketAnimasyonu = {
  id: 'pullup',
  anahtarPozlar: { low: { t: 0 }, high: { t: 1 } },
  ayakSabit: false,
  poz(p, d) {
    const t = p['t'] ?? 0;
    const aci = {
      legenAci: [ara(0.05, -0.14, t), 0, 0] as V3,
      govdeAci: [ara(0, -0.3, t), 0, 0] as V3,
      basAci: [ara(0.05, -0.1, t), 0, 0] as V3,
      kurek: { yuk: ara(0.35, -0.12, t), geri: ara(-0.08, 0.26, t) },
    };
    // Altta kollar neredeyse duz, ustte bar ust goguse yakin.
    const y = ara(BAR_Y - 0.58, BAR_Y - 0.1, t);
    const z = ara(-0.03, -0.2, t) - Math.sin(Math.PI * t) * 0.03;
    const g = { ...aci, legen: omuzdanLegen(aci, d, y, z) };
    const poz: Poz = {
      ...g,
      el: ciftEl(
        kavra(
          d,
          omuz(g, d),
          [TUTUS_X, BAR_Y, 0],
          [-1, 0, 0],
          [ara(1, 0.6, t), ara(0.1, -1, t), ara(0.1, -0.25, t)],
          0.05,
        ),
      ),
      ayak: ciftAyak(
        bacakYon(d, kalca(g, d), yanYon(ara(0.06, 0.18, t)), yanYon(-0.95), [1.35, 0.05, 0]),
      ),
      kavrama: 1,
    };
    return poz;
  },
  ekipman() {
    return [
      cubuk([-0.62, BAR_Y, 0], [0.62, BAR_Y, 0], 0.016),
      cubuk([-0.62, 0, 0], [-0.62, BAR_Y, 0], 0.028),
      cubuk([0.62, 0, 0], [0.62, BAR_Y, 0], 0.028),
    ];
  },
  iz: (c) => c.eklem.spine_03,
  kamera: { hedef: [0, 1.4, -0.05], uzaklik: 4.4 },
  baslangic:
    'Omuzdan biraz geniş tutuş, kollar tam açık, kürekler yukarı salınmış. Bacaklar sallanmıyor, kaburgalar kapalı.',
  bitis:
    'Çene barın üstünde, göğüs bara yakın. Dirsekler kaburgaların yanına inmiş, kürekler aşağıda ve geride.',
};

// Bacak savurma: destek bacagi ve govde sabit, serbest bacak kalcadan sarkac gibi gider gelir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3 } from '../vektor';
import { ayakY, bacakYon, cubuk, kalca, kavraSag, kutu, omuz, yanYon } from './ortak';

const DIREK: V3 = [-0.52, 1.02, 0.18];

export const bacakSavurma: HareketAnimasyonu = {
  id: 'bacak_savurma',
  anahtarPozlar: { geri: { s: -0.42 }, on: { s: 1.05 } },
  ayakSabit: false,
  poz(p, d) {
    const s = p['s'] ?? 0;
    const g = {
      legen: [-0.055, 0.885, 0] as V3,
      legenAci: [s < 0 ? -s * 0.2 : -s * 0.08, 0, 0] as V3,
      govdeAci: [0.02, 0, 0] as V3,
      basAci: [0, 0, 0] as V3,
      kurek: { yuk: -0.05, geri: 0.06 },
    };
    const poz: Poz = {
      ...g,
      el: {
        // Serbest el belde.
        l: {
          bilek: [0.2, 1.0, 0.03],
          parmak: [-0.75, -0.45, 0.5],
          basparmak: [-0.2, 0.2, -1],
          dirsek: [1, 0, -0.5],
        },
        r: kavraSag(d, omuz(g, d, 'r'), DIREK, [0, 1, 0], [-0.4, -1, -0.5]),
      },
      ayak: {
        l: bacakYon(d, kalca(g, d), yanYon(s), yanYon(s - 0.28), [-s + 0.35, 0.06, 0]),
        r: { bilek: [-0.1, ayakY(d), -0.02], aci: [0, -0.1, 0], diz: [-0.1, 0, 1] },
      },
      kavrama: 1,
      kavramaEl: { l: 0 },
    };
    return poz;
  },
  ekipman: () => [
    cubuk([DIREK[0], 0.03, DIREK[2]], [DIREK[0], 1.75, DIREK[2]], 0.022),
    kutu([DIREK[0], 0.015, DIREK[2]], [0.34, 0.03, 0.34], 'metal'),
  ],
  iz: (c) => c.eklem.foot_l,
  kamera: { hedef: [-0.05, 0.85, 0.15], uzaklik: 3.5, genis: 0.85 },
  baslangic:
    'Bir elinle sabit bir yere tutun. Destek bacağı yerde, dizi hafif kırık; diğer bacak arkada, gövde dik.',
  bitis: 'Bacak öne, rahat gittiği yere kadar kalkmış. Bel yuvarlanmamış, gövde yerinde kalmış.',
};

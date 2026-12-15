// Hammer curl: avuclar birbirine bakar, dirsek kaburga yaninda sabit, yalniz on kol doner.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { ayakta, ciftEl, dambillar, kolYon, omuz, yanYon } from './ortak';

export const hammerCurl: HareketAnimasyonu = {
  id: 'hammer_curl',
  anahtarPozlar: { down: { b: 0.1 }, up: { b: 2.35 } },
  poz(p, d) {
    const b = p['b'] ?? 0;
    const on = yanYon(b);
    const g = ayakta(d, { x: 0.11, diz: 0.14, legenAci: 0.03, govdeAci: 0.02 });
    const poz: Poz = {
      ...g,
      el: ciftEl(
        kolYon(
          d,
          omuz(g, d),
          [0.16, -1, -0.02],
          [0.12, on[1], on[2]],
          yanYon(b + Math.PI / 2),
          [0.1, 0, -1],
        ),
      ),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    return dambillar(c);
  },
  iz: (c) => c.avuc.l,
  kamera: { hedef: [0, 0.95, 0.05], uzaklik: 3.4 },
  baslangic:
    'Gövde dik, omuzlar aşağıda. Kollar yanlarda tam açık, avuçlar birbirine bakıyor, dambıl sapı öne bakıyor.',
  bitis:
    'Dirsekler hâlâ kaburgaların yanında, dambıllar omuz önünde. Avuçlar birbirine bakmaya devam ediyor, gövde geriye yatmamış.',
};

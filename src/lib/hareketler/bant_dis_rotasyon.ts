// Bantla omuz dis rotasyon: dirsekler 90 derece ve govdeye yapisik, yalniz on kollar disa doner.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { ayakta, ciftEl, cubuk, kolYon, omuz } from './ortak';

export const bantDisRotasyon: HareketAnimasyonu = {
  id: 'bant_dis_rotasyon',
  anahtarPozlar: { ic: { a: -0.12 }, dis: { a: 0.85 } },
  poz(p, d) {
    const a = p['a'] ?? 0;
    const g = ayakta(d, {
      x: 0.12,
      diz: 0.12,
      legenAci: 0.02,
      govdeAci: 0,
      kurek: { yuk: -0.1, geri: 0.06 + 0.14 * ((a + 0.12) / 0.97) },
    });
    const poz: Poz = {
      ...g,
      el: ciftEl(
        kolYon(
          d,
          omuz(g, d),
          [0.1, -1, 0.04],
          [Math.sin(a), 0.02, Math.cos(a)],
          [0, 1, 0],
          [0.2, 0, -1],
        ),
      ),
      kavrama: 1,
    };
    return poz;
  },
  ekipman: (c) => [
    cubuk(c.avuc.l, c.avuc.r, 0.007, 'ped'),
    ...(['l', 'r'] as const).map((t) =>
      cubuk(
        [c.avuc[t][0], c.avuc[t][1] - 0.055, c.avuc[t][2]],
        [c.avuc[t][0], c.avuc[t][1] + 0.055, c.avuc[t][2]],
        0.012,
        'ped',
      ),
    ),
  ],
  iz: (c) => c.avuc.l,
  kamera: { hedef: [0, 0.95, 0.05], uzaklik: 3.2, genis: 0.62 },
  baslangic:
    'Dik dur, dirsekler 90° kırık ve kaburgalara yapışık. Hafif bir bandı iki elinle tut, başparmaklar yukarıda.',
  bitis:
    'Ön kollar dışa açılmış, dirsekler yerinde, kürekler hafif geride ve aşağıda. Bel çukurlaşmamış.',
};

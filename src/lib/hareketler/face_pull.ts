// Face pull: halat yuz hizasina gelir, dirsekler yuksek kalir, eller kulak yaninda disa doner.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, kavra } from '../iskelet';
import { type V3, topla } from '../vektor';
import { ara, ayakta, ciftEl, halat, istasyon, nokta3, omuz } from './ortak';

const MAKARA: V3 = [0, 1.62, 1.2];

export const facePull: HareketAnimasyonu = {
  id: 'face_pull',
  anahtarPozlar: { out: { t: 0 }, in: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const govde = (u: number) =>
      ayakta(d, {
        x: 0.13,
        diz: 0.2,
        legenAci: 0.02,
        govdeAci: ara(0.04, -0.04, u),
        kurek: { yuk: ara(0.1, 0.02, u), geri: ara(-0.2, 0.3, u) },
      });
    const g = govde(t);
    const on = topla(omuz(govde(0), d), [-0.1, 0.14, 0.56]);
    const son = topla(omuz(govde(1), d), [0.14, 0.2, 0.14]);
    const poz: Poz = {
      ...g,
      el: ciftEl(
        kavra(
          d,
          omuz(g, d),
          nokta3(on, son, t),
          nokta3([0.15, 1, -0.2], [0.6, 0.9, -0.4], t),
          nokta3([1, 0.1, -0.2], [1, 0, -0.35], t),
          0.05,
        ),
      ),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    return [...halat(c.avuc.l, c.avuc.r, MAKARA, 0.24), ...istasyon(MAKARA, 1.35)];
  },
  iz: (c) => c.avuc.l,
  kamera: { hedef: [0, 1.05, 0.2], uzaklik: 3.9, genis: 0.85 },
  baslangic:
    'Gövde dik, dizler yumuşak. Kollar yüz hizasında öne uzanmış, kürekler öne salınmış: arka omuz gerili.',
  bitis:
    'Dirsekler omuz hizasında ve yanda, eller kulakların yanında dışa dönmüş, halat alna yakın. Kürekler sıkışmış, bel geriye yatmamış.',
};

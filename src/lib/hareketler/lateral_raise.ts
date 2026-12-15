// Lateral raise: kol kurek duzleminde (20 derece onde) omuz hizasina kadar acilir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3 } from '../vektor';
import { ara, ayakta, ciftEl, dambillar, kolYon, omuz } from './ortak';

const ON = 0.35; // kurek duzlemi: yanin 20 derece onu

const yon = (a: number, on: number): V3 => [
  Math.sin(a) * Math.cos(on),
  -Math.cos(a),
  Math.sin(a) * Math.sin(on),
];

export const lateralRaise: HareketAnimasyonu = {
  id: 'lateral_raise',
  anahtarPozlar: { down: { t: 0 }, up: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = ayakta(d, {
      x: 0.12,
      diz: 0.16,
      legenAci: 0.1,
      govdeAci: 0.08,
      basAci: -0.05,
      kurek: { yuk: ara(-0.06, 0.1, t), geri: 0.04 },
    });
    const a = ara(0.17, 1.5, t);
    const poz: Poz = {
      ...g,
      el: ciftEl(
        kolYon(
          d,
          omuz(g, d),
          yon(a, ON),
          // Dirsek hafif kirik: on kol biraz daha one bakar.
          yon(a, ON + 0.18),
          [-Math.sin(ON), 0, Math.cos(ON)],
          [0.3, 0, -1],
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
  kamera: { hedef: [0, 1, 0.05], uzaklik: 3.6, genis: 0.9 },
  baslangic:
    'Gövde dik, çok hafif önde. Dambıllar uyluk yanında, dirsekler hafif kırık, omuzlar kulaklardan uzak.',
  bitis:
    'Kollar omuz hizasında ve gövdenin 20° kadar önünde. Dirsek ile el aynı yükseklikte, omuzlar kulağa silkilmemiş.',
};

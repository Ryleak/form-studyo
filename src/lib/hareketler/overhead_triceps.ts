// Bas ustu triceps: ust kol basin yaninda sabit, yalniz on kol bas arkasina bukulur.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3 } from '../vektor';
import { ayakta, ciftEl, halat, istasyon, kolYon, omuz, yanYon } from './ortak';

const MAKARA: V3 = [0, 1.72, -0.75];
const UST_KOL = Math.PI - 0.62;

export const overheadTriceps: HareketAnimasyonu = {
  id: 'overhead_triceps',
  anahtarPozlar: { stretch: { b: 2.2 }, ext: { b: 0.04 } },
  poz(p, d) {
    const b = p['b'] ?? 0;
    const g = {
      ...ayakta(d, {
        x: 0.12,
        diz: 0.62,
        legenAci: 0.3,
        govdeAci: 0.36,
        basAci: -0.2,
        kalcaZ: -0.06,
        kurek: { yuk: 0.3, geri: -0.05 },
      }),
    };
    const u = yanYon(UST_KOL);
    const on = yanYon(UST_KOL + b);
    const poz: Poz = {
      ...g,
      el: ciftEl(
        kolYon(
          d,
          omuz(g, d),
          [0.06, u[1], u[2]],
          [-0.02, on[1], on[2]],
          yanYon(UST_KOL + b + Math.PI / 2),
          [0.3, 0.4, 1],
        ),
      ),
      ayak: {
        l: { ...g.ayak.l, bilek: [0.1, g.ayak.l.bilek[1], 0.16] },
        r: {
          ...g.ayak.r,
          bilek: [-0.12, g.ayak.r.bilek[1] + 0.035, -0.4],
          aci: [0.4, -0.1, 0],
          parmakAci: [0, -0.1, 0],
        },
      },
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    return [...halat(c.avuc.l, c.avuc.r, MAKARA, 0.2), ...istasyon(MAKARA, -0.95)];
  },
  iz: (c) => c.avuc.l,
  kamera: { hedef: [0, 1.05, 0], uzaklik: 3.8, genis: 0.85 },
  baslangic:
    'Kablo arkanda, bir ayak önde, gövde hafif öne eğik. Üst kollar başın yanında, eller baş arkasında: triceps uzun başı tam gerili.',
  bitis:
    'Üst kollar yerinden oynamamış, dirsekler tam düz. Eller öne ve yukarı uzanmış, bel çukurlaşmamış.',
};

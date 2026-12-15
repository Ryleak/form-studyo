// Kalca bukucu esnetme: arka diz minderde, kuyruk sokumu iceride; kalca one kayar.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3, topla, uzaklik } from '../vektor';
import { ACIK_ELLER, MINDER_Y, acikEl, ara, ayakY, kalca, minder } from './ortak';

const DIZ: V3 = [0.09, MINDER_Y + 0.055, -0.22];

export const esnemeKalcaBukucu: HareketAnimasyonu = {
  id: 'esneme_kalca_bukucu',
  anahtarPozlar: { bas: { t: 0 }, gergin: { t: 1 }, derin: { t: 1.12 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g0 = {
      legen: [0, 0, 0] as V3,
      legenAci: [ara(0.04, -0.2, Math.min(t, 1)), 0, 0] as V3,
      govdeAci: [ara(0.02, -0.02, t), 0, 0] as V3,
      basAci: [0, 0, 0] as V3,
      kurek: { yuk: -0.06, geri: 0.08 },
    };
    // Sol kalca, yerde sabit dizin cevresinde uyluk boyu kadar uzakta yay cizer.
    const a = ara(0.02, 0.6, t);
    const l = uzaklik(d.thigh_l, d.calf_l);
    const hedef: V3 = [0.087, DIZ[1] + l * Math.cos(a), DIZ[2] + l * Math.sin(a)];
    const k = kalca(g0, d);
    const g = { ...g0, legen: [0, hedef[1] - k[1], hedef[2] - k[2]] as V3 };
    const sag = kalca(g, d, 'r');
    const poz: Poz = {
      ...g,
      el: {
        l: acikEl(
          topla(g.legen, [0.2, 0.12, 0.03]),
          [-0.75, -0.45, 0.5],
          [-0.2, 0.2, -1],
          [1, 0, -0.5],
        ),
        r: acikEl(topla(sag, [-0.05, 0.1, 0.16]), [0.15, -0.15, 1], [1, 0, 0], [-1, 0.1, -0.5]),
      },
      ayak: {
        l: {
          bilek: [0.09, MINDER_Y + 0.07, DIZ[2] - 0.395],
          aci: [2.85, 0, 0],
          diz: [0, -0.35, 1],
        },
        r: { bilek: [-0.12, ayakY(d), 0.4], aci: [0, -0.05, 0], diz: [-0.12, 0.6, 1] },
      },
      ...ACIK_ELLER,
    };
    return poz;
  },
  ekipman: () => [minder(-0.38, 0.8, 0.5, 0.06)],
  kamera: { hedef: [0, 0.6, -0.05], uzaklik: 3.1, genis: 0.75 },
  baslangic: 'Esnetilecek tarafın dizi minderde, diğer ayak önde ve diz 90°. Gövde dik.',
  bitis:
    'Önce kalçayı sıkıp kuyruk sokumunu içeri al, sonra kalçayı öne kaydır. Gerilme arka bacağın kasık önünde; bel çukurlaşmamış.',
};

// Cross trainer: ayaklar pedalda elips cizer, kollar karsi ayakla birlikte gider gelir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, kavra } from '../iskelet';
import { type V3 } from '../vektor';
import { cubuk, kavraSag, kutu, omuz } from './ortak';

const ADIM = 0.2;
const MIL: V3 = [0.25, 0.72, 0.42];
const pedal = (a: number): V3 => [0.1, 0.23 + 0.07 * Math.sin(a), -0.02 + ADIM * Math.cos(a)];
/** Ayak arkadayken topuk biraz kalkar. */
const pedalAci = (a: number): number => 0.12 - 0.16 * Math.cos(a);
const sapZ = (a: number): number => 0.3 - 0.11 * Math.cos(a);

export const crossTrainer: HareketAnimasyonu = {
  id: 'cross_trainer',
  // Dort adim nefes al, dort adim ver.
  anahtarPozlar: { bas: { a: 0 }, orta: { a: 4 * Math.PI }, son: { a: 8 * Math.PI } },
  dongu: true,
  ayakSabit: false,
  poz(p, d) {
    const a = p['a'] ?? 0;
    const g = {
      legen: [0, 1.025 + 0.006 * Math.cos(2 * a), -0.04] as V3,
      legenAci: [0.08, 0.07 * Math.cos(a) * -1, 0] as V3,
      govdeAci: [0.1, 0.07 * Math.cos(a), 0] as V3,
      basAci: [-0.06, -0.07 * Math.cos(a), 0] as V3,
      kurek: { yuk: -0.05, geri: 0 },
    };
    const ayak = (s: 1 | -1, b: number) => {
      const [x, y, z] = pedal(b);
      return {
        bilek: [s * x, y + 0.065, z - 0.03] as V3,
        aci: [pedalAci(b), s * 0.05, 0] as V3,
        diz: [s * 0.08, 0, 1] as V3,
      };
    };
    const poz: Poz = {
      ...g,
      el: {
        l: kavra(d, omuz(g, d), [0.24, 1.25, sapZ(a)], [0, 1, 0.1], [0.5, -1, -0.4]),
        r: kavraSag(
          d,
          omuz(g, d, 'r'),
          [-0.24, 1.25, sapZ(a + Math.PI)],
          [0, 1, 0.1],
          [-0.5, -1, -0.4],
        ),
      },
      ayak: { l: ayak(1, a), r: ayak(-1, a + Math.PI) },
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c, p) {
    const a = p['a'] ?? 0;
    const parcalar = [
      kutu([0, 0.04, 0.2], [0.16, 0.08, 1.3], 'metal'),
      kutu([0, 0.34, 0.78], [0.2, 0.56, 0.36], 'metal'),
      cubuk([0, 0.6, 0.72], [0, 1.26, 0.6], 0.03),
      kutu([0, 1.3, 0.59], [0.3, 0.18, 0.04], 'metal', [-0.4, 0, 0]),
      cubuk([-MIL[0], MIL[1], MIL[2]], MIL, 0.018),
      cubuk([0, MIL[1], MIL[2]], [0, MIL[1], 0.7], 0.025),
    ];
    for (const s of [1, -1] as const) {
      const b = s === 1 ? a : a + Math.PI;
      const [x, y, z] = pedal(b);
      const mil: V3 = [s * MIL[0], MIL[1], MIL[2]];
      const el = c.avuc[s === 1 ? 'l' : 'r'];
      // Kol: elden milin icinden gecip pedal koluna inen tek parca.
      const alt: V3 = [mil[0], mil[1] - (el[1] - mil[1]) * 0.95, mil[2] - (el[2] - mil[2]) * 0.95];
      const ust: V3 = [el[0], el[1] + 0.12, el[2] + ((el[2] - mil[2]) * 0.12) / (el[1] - mil[1])];
      parcalar.push(
        kutu([s * x, y - 0.015, z + 0.03], [0.13, 0.03, 0.34], 'ped', [pedalAci(b), 0, 0]),
        cubuk([s * (x + 0.07), y - 0.02, z + 0.1], alt, 0.016),
        cubuk(alt, mil, 0.016),
        cubuk(mil, ust, 0.016),
      );
    }
    return parcalar;
  },
  kamera: { hedef: [0, 0.94, 0.12], uzaklik: 3.5, genis: 0.75 },
  baslangic:
    'Dik dur, omuzlar gevşek, ayak tabanı pedalda tam basılı. Elleri hafif tut, ağırlığı kollara verme.',
  bitis:
    'Bir ayak öne giderken karşı kol öne gelir. Dizler hiç kilitlenmez, kalça sağa sola sallanmaz.',
};

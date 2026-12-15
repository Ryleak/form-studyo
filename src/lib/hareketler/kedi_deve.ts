// Kedi-deve: el ve dizler yerde sabit; omurga sirayla yuvarlanir ve cukurlasir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3, uzaklik } from '../vektor';
import { ACIK_ELLER, MINDER_Y, acikEl, ara, ciftAyak, ciftEl, minder, kalca } from './ortak';

const EL: V3 = [0.2, MINDER_Y + 0.035, 0.42];
const DIZ_Y = MINDER_Y + 0.055;
const DIZ_Z = -0.1;

export const kediDeve: HareketAnimasyonu = {
  id: 'kedi_deve',
  anahtarPozlar: { deve: { k: -1 }, kedi: { k: 1 } },
  poz(p, d) {
    const k = p['k'] ?? 0;
    const g = {
      legenAci: [ara(1.9, 0.95, (k + 1) / 2), 0, 0] as V3,
      govdeAci: [ara(1.24, 1.74, (k + 1) / 2), 0, 0] as V3,
      basAci: [ara(-0.05, 0.45, k), 0, 0] as V3,
      kurek: { yuk: 0, geri: ara(0, -0.22, k) },
    };
    // Kalca, yerde sabit dizin cevresinde uyluk boyu kadar uzakta durur; kollar duz kalir.
    const l = uzaklik(d.thigh_l, d.calf_l);
    const b = ara(0.02, 0.1, (k + 1) / 2);
    const kalcaN = kalca({ ...g, legen: [0, 0, 0] }, d);
    const legen: V3 = [0, DIZ_Y + l * Math.cos(b) - kalcaN[1], DIZ_Z + l * Math.sin(b) - kalcaN[2]];
    const poz: Poz = {
      ...g,
      legen,
      el: ciftEl(acikEl(EL, [0, -0.03, 1], [-1, 0, 0], [0.4, 0, -1])),
      ayak: ciftAyak({
        bilek: [0.1, MINDER_Y + 0.07, -0.5],
        aci: [2.85, 0, 0],
        diz: [0.02, -1, 0.75],
      }),
      ...ACIK_ELLER,
    };
    return poz;
  },
  ekipman: () => [minder(-0.02, 1.35)],
  kamera: { hedef: [0, 0.38, -0.02], uzaklik: 3, genis: 0.85 },
  baslangic:
    'Eller omuzların, dizler kalçanın altında. Göğüs yere yaklaşmış, kuyruk sokumu yukarıda, bakış hafif önde.',
  bitis:
    'Yerden iterek sırt tavana yuvarlanmış, karın içeride, çene göğse yakın. Kollar düz, eller yerinden oynamamış.',
};

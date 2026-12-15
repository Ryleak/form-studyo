// Tek kol row: sol el sehpada, sag dirsek omza degil kalcaya dogru kavis cizer.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3, topla } from '../vektor';
import { ara, ayakY, cubuk, kavraSag, kutu, nokta3, omuz } from './ortak';

const SEHPA_Y = 0.46;

function govde(t: number) {
  return {
    legen: [0, 0.765, -0.16] as V3,
    legenAci: [1, 0, 0] as V3,
    // Esnemede sag omuz biraz asagi salinir; tepede govde duz kalir.
    govdeAci: [1.17, 0, ara(0.1, 0, t)] as V3,
    basAci: [-0.35, 0, 0] as V3,
    kurek: { yuk: ara(0.06, -0.08, t), geri: ara(-0.12, 0.18, t) },
  };
}

export const singleArmRow: HareketAnimasyonu = {
  id: 'single_arm_row',
  anahtarPozlar: { down: { t: 0 }, up: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = govde(t);
    const sol = omuz(govde(0.5), d, 'l');
    const alt = topla(omuz(govde(0), d, 'r'), [0, -0.59, 0.04]);
    const ust = topla(omuz(govde(1), d, 'r'), [-0.05, -0.33, -0.29]);
    const sap = nokta3(alt, ust, t);
    const poz: Poz = {
      ...g,
      el: {
        // Dayanan el: avuc sehpada duz, omzun altinda.
        l: {
          bilek: [sol[0] + 0.02, SEHPA_Y + 0.035, sol[2] + 0.02],
          parmak: [0, -0.05, 1],
          basparmak: [-1, 0, 0],
          dirsek: [0.5, 0, -1],
        },
        r: kavraSag(d, omuz(g, d, 'r'), sap, [0.1, 0, 1], [-0.25, 0.7, -1], 0.05),
      },
      ayak: {
        l: { bilek: [0.15, ayakY(d), -0.02], aci: [0, 0.1, 0], diz: [0.15, 0, 1] },
        r: { bilek: [-0.17, ayakY(d), -0.36], aci: [0, -0.2, 0], diz: [-0.15, 0, 1] },
      },
      kavrama: 1,
      kavramaEl: { l: 0 },
    };
    return poz;
  },
  ekipman(c) {
    const z = c.eklem.hand_l[2] + 0.28;
    return [
      kutu([0.24, SEHPA_Y - 0.04, z], [0.28, 0.08, 0.95]),
      cubuk([0.24, 0.02, z - 0.35], [0.24, SEHPA_Y - 0.08, z - 0.35], 0.025),
      cubuk([0.24, 0.02, z + 0.35], [0.24, SEHPA_Y - 0.08, z + 0.35], 0.025),
      { tur: 'dambil', merkez: c.avuc.r, yon: c.elEksen.r },
    ];
  },
  iz: (c) => c.avuc.r,
  kamera: { hedef: [0, 0.75, 0.15], uzaklik: 3.5, genis: 0.85, sagdan: true },
  baslangic:
    'Sol el sehpada, sırt düz, gövde yere 30° kadar açıda. Sağ kol omuzdan aşağı tam sarkmış, kürek salınmış: kanat gerili.',
  bitis:
    'Dirsek gövdeye yakın, kalçaya doğru çekilmiş. Dambıl alt kaburga ile kalça arasında, gövde yana dönmemiş.',
};

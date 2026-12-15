// Cocuk pozu: eller ve dizler yerde sabit, kalca topuklara dogru oturur; kanatlar uzar.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3 } from '../vektor';
import { ACIK_ELLER, MINDER_Y, acikEl, ara, ciftAyak, ciftEl, minder } from './ortak';

export const esnemeKanat: HareketAnimasyonu = {
  id: 'esneme_kanat',
  anahtarPozlar: { bas: { t: 0 }, gergin: { t: 1 }, derin: { t: 1.05 } },
  poz(p) {
    const t = p['t'] ?? 0;
    const g = {
      legen: [0, ara(0.48, 0.285, t), ara(-0.12, -0.46, t)] as V3,
      legenAci: [ara(1.45, 1.35, t), 0, 0] as V3,
      govdeAci: [ara(1.5, 1.74, t), 0, 0] as V3,
      basAci: [ara(-0.05, 0, t), 0, 0] as V3,
      kurek: { yuk: ara(0, 0.22, t), geri: -0.05 },
    };
    const poz: Poz = {
      ...g,
      el: ciftEl(acikEl([0.2, MINDER_Y + 0.035, 0.58], [0, -0.03, 1], [-1, 0, 0], [1, 0.3, -0.6])),
      ayak: ciftAyak({
        bilek: [0.1, MINDER_Y + 0.07, -0.52],
        aci: [2.85, 0, 0],
        diz: [0.16, -0.42, 1],
      }),
      ...ACIK_ELLER,
    };
    return poz;
  },
  ekipman: () => [minder(0.02, 1.6)],
  kamera: { hedef: [0, 0.32, 0.02], uzaklik: 3.1, genis: 0.92 },
  baslangic: 'Dizler ve eller yerde, eller omuzların biraz önünde. Sırt düz, boyun uzun.',
  bitis:
    'Kalça topuklara oturmuş, kollar önde uzamış, göğüs yere yaklaşmış. Gerilme koltuk altından kaburga yanına iner.',
};

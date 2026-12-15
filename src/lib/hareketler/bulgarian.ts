// Bulgarian split squat: yuk on ayakta, arka ayak sehpada; govde one egik inip on topuktan kalkar.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3 } from '../vektor';
import { ara, ayakY, ciftEl, cubuk, dambillar, kolYon, kutu, omuz } from './ortak';

const SEHPA_Y = 0.42;

export const bulgarian: HareketAnimasyonu = {
  id: 'bulgarian',
  anahtarPozlar: { top: { t: 0 }, bot: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = {
      legen: [0, ara(0.85, 0.425, t), ara(0.08, -0.02, t)] as V3,
      legenAci: [ara(0.14, 0.26, t), 0, 0] as V3,
      govdeAci: [ara(0.16, 0.34, t), 0, 0] as V3,
      basAci: [ara(-0.1, -0.2, t), 0, 0] as V3,
      kurek: { yuk: -0.04, geri: 0.1 },
    };
    const poz: Poz = {
      ...g,
      el: ciftEl(kolYon(d, omuz(g, d), [0.3, -1, 0], [0.2, -1, 0.06], [0, 0, 1], [0.2, 0, -1])),
      ayak: {
        l: { bilek: [0.1, ayakY(d), 0.27], aci: [0, 0.08, 0], diz: [0.12, 0.2, 1] },
        r: { bilek: [-0.1, SEHPA_Y + 0.075, -0.62], aci: [2.5, 0, 0], diz: [-0.05, -1, 0.5] },
      },
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    return [
      kutu([0, SEHPA_Y - 0.04, -0.72], [0.9, 0.08, 0.28]),
      cubuk([-0.35, 0.02, -0.72], [-0.35, SEHPA_Y - 0.08, -0.72], 0.025),
      cubuk([0.35, 0.02, -0.72], [0.35, SEHPA_Y - 0.08, -0.72], 0.025),
      ...dambillar(c),
    ];
  },
  kamera: { hedef: [0, 0.8, -0.1], uzaklik: 3.6, genis: 0.85 },
  baslangic:
    'Ön ayak yerde tam basılı, arka ayak üstü sehpada. Gövde hafif önde, dambıllar yanda, ağırlık ön ayakta.',
  bitis:
    'Arka diz yere yaklaşmış, ön uyluk yere paralel ya da altında. Gövde 18–20° önde, ön topuk yerde, diz ayak burnu yönünde.',
};

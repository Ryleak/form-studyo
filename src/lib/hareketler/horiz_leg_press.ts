// Oturarak yatay leg press: sirt ve legen koltukta sabit, platform ayakla ileri gider.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, kavra } from '../iskelet';
import { type V3 } from '../vektor';
import { ara, ciftAyak, ciftEl, cubuk, kutu, omuz, oturak } from './ortak';

const OTURAK_Y = 0.45;
const GOVDE = {
  legen: [0, OTURAK_Y + 0.1, -0.35] as V3,
  legenAci: [-0.2, 0, 0] as V3,
  govdeAci: [-0.28, 0, 0] as V3,
  basAci: [0.25, 0, 0] as V3,
  kurek: { yuk: -0.08, geri: 0.12 },
};
const TUTAMAC: V3 = [0.27, OTURAK_Y + 0.02, -0.3];
const BILEK_Y = 0.62;

export const horizLegPress: HareketAnimasyonu = {
  id: 'horiz_leg_press',
  anahtarPozlar: { ext: { z: 0.43 }, flex: { z: 0.03 } },
  ayakSabit: false,
  poz(p, d) {
    const z = p['z'] ?? 0;
    const poz: Poz = {
      ...GOVDE,
      el: ciftEl(kavra(d, omuz(GOVDE, d), TUTAMAC, [0, 0.1, 1], [0.5, 0, -1])),
      ayak: ciftAyak({
        bilek: [0.15, BILEK_Y, z],
        aci: [-Math.PI / 2, 0.12, 0],
        diz: [ara(0.28, 0.2, (z - 0.03) / 0.4), 1, 0],
      }),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    const z = c.eklem.foot_l[2] + 0.09;
    return [
      ...oturak(OTURAK_Y, -0.3, { n: [0, OTURAK_Y + 0.4, -0.6], aci: -0.26 }),
      kutu([0, BILEK_Y + 0.02, z], [0.62, 0.52, 0.04]),
      kutu([0, 0.2, 0.25], [0.1, 0.07, 1.5], 'metal'),
      cubuk([0, 0.22, z + 0.03], [0, 0.5, z + 0.03], 0.03),
      cubuk([0.27, TUTAMAC[1], -0.42], [0.27, TUTAMAC[1], -0.2], 0.014),
      cubuk([-0.27, TUTAMAC[1], -0.42], [-0.27, TUTAMAC[1], -0.2], 0.014),
    ];
  },
  kamera: { hedef: [0, 0.7, -0.05], uzaklik: 3.1, genis: 0.85 },
  baslangic:
    'Sırt ve kuyruk sokumu koltukta. Ayaklar platformun üst yarısında, omuz genişliğinde. Dizler neredeyse düz ama kilitli değil.',
  bitis:
    'Dizler göğse yaklaşmış ve ayak burnu yönünde, topuklar platformda. Kuyruk sokumu hâlâ koltukta.',
};

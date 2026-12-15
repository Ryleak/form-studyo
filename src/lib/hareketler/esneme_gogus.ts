// Kapi esiginde gogus esnetme: on kollar pervazda sabit, govde esikten one gecer.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3 } from '../vektor';
import { ACIK_ELLER, acikEl, ara, ayakY, burundaAyak, ciftEl, kutu, omuzdanLegen } from './ortak';

const PERVAZ_X = 0.48;
const DIRSEK_Y = 1.36;
const ON_KOL_Z = 0.1;

export const esnemeGogus: HareketAnimasyonu = {
  id: 'esneme_gogus',
  anahtarPozlar: { bas: { t: 0 }, gergin: { t: 1 }, derin: { t: 1.12 } },
  ayakSabit: false,
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = {
      legenAci: [ara(0.02, 0.06, t), 0, 0] as V3,
      govdeAci: [ara(0.02, 0.08, t), 0, 0] as V3,
      basAci: [0, 0, 0] as V3,
      kurek: { yuk: -0.06, geri: ara(0.0, 0.24, t) },
    };
    const poz: Poz = {
      ...g,
      legen: omuzdanLegen(g, d, 1.35, ara(0.0, 0.19, t)),
      el: ciftEl(
        acikEl(
          [PERVAZ_X - 0.01, DIRSEK_Y + 0.262, ON_KOL_Z],
          [0, 1, 0.04],
          [-1, 0, 0],
          [1, -1.1, ara(0.5, -0.5, t)],
        ),
      ),
      ayak: {
        l: { bilek: [0.1, ayakY(d), 0.26], aci: [0, 0.05, 0], diz: [0.1, 0, 1] },
        r: burundaAyak(d, { x: -0.1, z: -0.2, aci: ara(0, 0.42, t), diz: [-0.08, 0, 1] }),
      },
      ...ACIK_ELLER,
    };
    return poz;
  },
  ekipman: () => [
    ...[1, -1].map((s) =>
      kutu([s * (PERVAZ_X + 0.02), 1.04, ON_KOL_Z + 0.11], [0.12, 2.08, 0.1], 'metal'),
    ),
    kutu([0, 2.13, ON_KOL_Z + 0.11], [1.12, 0.1, 0.1], 'metal'),
  ],
  kamera: { hedef: [0, 1.02, 0.08], uzaklik: 3.9, genis: 0.75 },
  baslangic:
    'Kapı eşiğinde dur, bir ayak önde. Dirsekler omuz hizasında ve 90° kırık, ön kollar pervazda.',
  bitis:
    'Göğüs eşikten öne geçmiş, kürekler hafif geride. Gerilme göğsün önünde; omuz önünde batma varsa dirsekleri indir.',
};

// Kurek sinavi: dirsekler duz, eller ve ayaklar sabit; gogus yalniz kurek hareketiyle iner kalkar.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3 } from '../vektor';
import { ACIK_ELLER, acikEl, ara, burundaAyak, ciftAyak, ciftEl, omuzdanLegen } from './ortak';

const EGIM = 1.23;

export const kurekSinavi: HareketAnimasyonu = {
  id: 'kurek_sinavi',
  anahtarPozlar: { alt: { t: 0 }, ust: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = {
      legenAci: [EGIM + ara(0.12, -0.08, t), 0, 0] as V3,
      govdeAci: [EGIM + ara(0.09, 0, t), 0, 0] as V3,
      basAci: [-0.1, 0, 0] as V3,
      kurek: { yuk: 0, geri: ara(0.34, -0.34, t) },
    };
    const poz: Poz = {
      ...g,
      legen: omuzdanLegen(g, d, 0.582, 0.6),
      el: ciftEl(acikEl([0.2, 0.035, 0.62], [0.05, -0.03, 1], [-1, 0, 0.05], [0.5, 0, -1])),
      ayak: ciftAyak(burundaAyak(d, { x: 0.08, z: -0.785, aci: 1.15, diz: [0.02, -0.3, 1] })),
      ...ACIK_ELLER,
    };
    return poz;
  },
  ekipman: () => [],
  iz: (c) => c.eklem.spine_03,
  kamera: { hedef: [0, 0.4, -0.05], uzaklik: 3.3, genis: 0.98 },
  baslangic:
    'Şınav duruşu: eller omuzların altında, vücut düz. Dirsekler düzken göğüs biraz sarkmış, kürekler birbirine yaklaşmış.',
  bitis:
    'Yeri iterek sırtın üstü hafif yükselmiş, kürekler kaburgaların yanına açılmış. Dirsekler hiç bükülmemiş, kalça aynı hizada.',
};

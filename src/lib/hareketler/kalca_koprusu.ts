// Kalca koprusu: sirtin ustu minderde sabit, ayaklar yerde; kalca topuktan itilerek kalkar.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, govdeNoktasi, govdeZinciri } from '../iskelet';
import { type V3, cikar, uzaklik } from '../vektor';
import { ACIK_ELLER, MINDER_Y, acikEl, ara, ayakY, ciftAyak, ciftEl, minder } from './ortak';

type D = Parameters<HareketAnimasyonu['poz']>[1];
const TEMAS_YEREL: V3 = [0, 0.2, -0.11];

function govde(t: number, d: D) {
  const a = -Math.PI / 2 - 0.5 * t;
  const g = {
    legen: [0, 0, 0] as V3,
    legenAci: [a - 0.06 * t, 0, 0] as V3,
    govdeAci: [a, 0, 0] as V3,
    basAci: [ara(0.05, 0.52, t), 0, 0] as V3,
    kurek: { yuk: -0.06, geri: 0.1 },
  };
  const temas = govdeNoktasi(govdeZinciri(g, d), g, TEMAS_YEREL);
  return { ...g, legen: cikar([0, MINDER_Y, -0.35], temas) };
}

export const kalcaKoprusu: HareketAnimasyonu = {
  id: 'kalca_koprusu',
  anahtarPozlar: { alt: { t: 0 }, ust: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = govde(t, d);
    const ayakZ = govde(1, d).legen[2] + uzaklik(d.thigh_l, d.calf_l) * 0.97;
    const poz: Poz = {
      ...g,
      el: ciftEl(acikEl([0.36, 0.05, 0.02], [0.1, -0.04, 1], [-1, 0, 0.1], [1, 0.35, 0])),
      ayak: ciftAyak({ bilek: [0.13, ayakY(d), ayakZ], aci: [0, 0.08, 0], diz: [0.12, 1, 0.3] }),
      ...ACIK_ELLER,
    };
    return poz;
  },
  ekipman: () => [minder(-0.2, 1.25)],
  iz: (c) => c.eklem.pelvis,
  kamera: { hedef: [0, 0.3, 0.05], uzaklik: 3.1, genis: 0.92 },
  baslangic:
    'Sırtüstü yat, dizler kırık, ayak tabanları kalça genişliğinde yerde. Kollar yanda, bel nötr.',
  bitis:
    'Omuz, kalça ve diz bir çizgide; kaval kemikleri dik. Kalça sıkılı, kaburgalar aşağıda, bel çukurlaşmamış.',
};

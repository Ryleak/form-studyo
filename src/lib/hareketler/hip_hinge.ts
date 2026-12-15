// Agirliksiz hip hinge: dizler hafif kirik kalir, kalca geriye gider; eller uylukta diz ustune kayar.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, ikiKemik } from '../iskelet';
import { birim, cikar, topla, uzaklik } from '../vektor';
import { ACIK_ELLER, acikEl, ara, ayakta, ciftEl, kalca, nokta3 } from './ortak';

export const hipHinge: HareketAnimasyonu = {
  id: 'hip_hinge',
  anahtarPozlar: { dik: { t: 0 }, egik: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = ayakta(d, {
      x: 0.13,
      diz: ara(0.16, 0.42, t),
      legenAci: ara(0.03, 1.02, t),
      govdeAci: ara(0.03, 1.0, t),
      basAci: ara(0, -0.28, t),
      kalcaZ: ara(-0.02, -0.25, t),
      kurek: { yuk: -0.06, geri: ara(0.08, 0.02, t) },
    });
    const k = kalca(g, d);
    const bacak = ikiKemik(
      k,
      g.ayak.l.bilek,
      uzaklik(d.thigh_l, d.calf_l),
      uzaklik(d.calf_l, d.foot_l),
      g.ayak.l.diz,
    );
    const boyunca = birim(cikar(bacak.orta, k));
    const bilek = topla(nokta3(k, bacak.orta, ara(0, 0.62, t)), [
      ara(0.075, 0.035, t),
      ara(0.035, 0.06, t),
      0.094,
    ]);
    const poz: Poz = {
      ...g,
      el: ciftEl(
        acikEl(bilek, [boyunca[0] - 0.12, boyunca[1], boyunca[2]], [-1, 0, 0.1], [0.9, 0.1, -0.9]),
      ),
      ...ACIK_ELLER,
    };
    return poz;
  },
  ekipman: () => [],
  kamera: { hedef: [0, 0.8, -0.02], uzaklik: 3.4, genis: 0.75 },
  baslangic: 'Dik dur, dizler hafif kırık, eller uylukların üstünde. Ağırlık ayak ortasında.',
  bitis:
    'Kalça geriye gitmiş, sırt dümdüz, eller diz üstüne kaymış. Dizler öne kaçmamış, arka bacakta gerilme var.',
};

// Yan yatarak gogus acma (open book): dizler ve kalca sabit, ust kol ve gogus kafesi arkaya acilir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3 } from '../vektor';
import { ACIK_ELLER, MINDER_Y, ara, bacakYon, kalca, kolYon, kutu, omuz } from './ortak';

const YAN = Math.PI / 2;

export const gogusAcma: HareketAnimasyonu = {
  id: 'gogus_acma',
  anahtarPozlar: { kapali: { t: 0 }, acik: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = {
      legen: [0.3, MINDER_Y + 0.17, -0.1] as V3,
      legenAci: [-0.1 * t, 0, YAN] as V3,
      govdeAci: [-1.12 * t, 0, YAN - 0.1] as V3,
      basAci: [0, 0.3 * t, 0.1] as V3,
      kurek: { yuk: 0, geri: ara(-0.2, 0.2, t) },
    };
    const aci = ara(-0.62, Math.PI + 0.02, t);
    const ust: V3 = [-0.06, Math.sin(aci), Math.cos(aci)];
    const sagOmuz = omuz(g, d, 'r');
    const bacak = (tr: 'l' | 'r') =>
      bacakYon(
        d,
        kalca({ ...g, legenAci: [0, 0, YAN] }, d, tr),
        [0.12, tr === 'l' ? -0.06 : 0, 1],
        [1, 0, -0.18],
        [0, 0, YAN],
      );
    const poz: Poz = {
      ...g,
      el: {
        l: kolYon(d, omuz(g, d), ust, ust, [-1, 0, 0], [1, 0, 0]),
        r: {
          bilek: [sagOmuz[0] + 0.02, MINDER_Y + 0.04, Math.min(sagOmuz[2] + 0.53, 0.5)],
          parmak: [0, 0, 1],
          basparmak: [-1, 0, 0],
          dirsek: [1, 0.1, 0],
        },
      },
      ayak: { l: bacak('l'), r: bacak('r') },
      ...ACIK_ELLER,
    };
    return poz;
  },
  ekipman: (c) => [
    kutu([0.05, MINDER_Y / 2, 0.05], [1.75, MINDER_Y, 0.8]),
    kutu([c.eklem.head[0] - 0.06, MINDER_Y + 0.05, -0.08], [0.26, 0.1, 0.42]),
  ],
  iz: (c) => c.avuc.l,
  kamera: { hedef: [0, 0.3, 0], uzaklik: 3.2, genis: 0.95 },
  baslangic:
    'Yan yat, başın yastıkta. Kalça ve dizler 90° kırık, dizler üst üste. Kollar önde, avuçlar birleşik.',
  bitis: 'Üst kol arkaya açılmış, göğüs tavana dönmüş, bakış elde. Dizler hâlâ üst üste ve yerde.',
};

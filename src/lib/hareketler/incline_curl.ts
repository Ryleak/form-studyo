// Incline curl: 45 derece sehpada ust kol yere dik ve govdenin gerisinde sabit kalir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz } from '../iskelet';
import { type V3 } from '../vektor';
import { ayakY, ciftAyak, ciftEl, cubuk, dambillar, kolYon, kutu, omuz, yanYon } from './ortak';

const OTURAK_Y = 0.46;
const EGIM = -0.72;
const GOVDE = {
  legen: [0, OTURAK_Y + 0.11, -0.05] as V3,
  legenAci: [EGIM, 0, 0] as V3,
  govdeAci: [EGIM, 0, 0] as V3,
  basAci: [0.3, 0, 0] as V3,
  kurek: { yuk: -0.04, geri: 0.16 },
};

export const inclineCurl: HareketAnimasyonu = {
  id: 'incline_curl',
  anahtarPozlar: { down: { b: 0.06 }, up: { b: 2.3 } },
  poz(p, d) {
    const b = p['b'] ?? 0;
    const on = yanYon(b);
    const poz: Poz = {
      ...GOVDE,
      el: ciftEl(
        kolYon(d, omuz(GOVDE, d), [0.2, -1, -0.04], [0.16, on[1], on[2]], [1, 0.1, 0], [0, 0, -1]),
      ),
      ayak: ciftAyak({ bilek: [0.17, ayakY(d), 0.4], aci: [0, 0.15, 0], diz: [0.2, 1, 0.7] }),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    // Sirtlik govdenin arkasinda, govde egimine paralel.
    const s: V3 = [0, OTURAK_Y + 0.33, -0.46];
    return [
      kutu([0, OTURAK_Y - 0.05, 0], [0.28, 0.08, 0.36]),
      kutu(s, [0.26, 0.8, 0.07], 'ped', [EGIM, 0, 0]),
      cubuk([0, 0.03, 0.12], [0, OTURAK_Y - 0.09, 0.05], 0.025),
      cubuk([0, 0.03, -0.75], [0, s[1] - 0.05, s[2]], 0.025),
      cubuk([0, 0.03, 0.2], [0, 0.03, -0.8], 0.025),
      ...dambillar(c),
    ];
  },
  iz: (c) => c.avuc.l,
  kamera: { hedef: [0, 0.7, -0.15], uzaklik: 3.2, genis: 0.8 },
  baslangic:
    'Sırt ve baş 45° sehpada. Kollar gövdenin gerisinde yere dik sarkıyor, dirsekler tam açık, avuçlar öne bakıyor: biceps uzun boyda.',
  bitis:
    'Üst kol yerinden oynamamış, yere dik duruyor. Yalnız ön kol kalkmış, avuçlar omuza bakıyor, biceps sıkılı.',
};

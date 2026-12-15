// Oturarak kablo cekis: onde kurek kemikleri salinir, dirsekler govdeye yakin geriye suruklenir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, kavra } from '../iskelet';
import { type V3, topla } from '../vektor';
import { ara, ciftAyak, ciftEl, cubuk, kutu, nokta3, omuz } from './ortak';

const OTURAK_Y = 0.4;
const MAKARA: V3 = [0, 0.78, 1.3];
const BILEK: V3 = [0.13, 0.27, 0.6];
const AYAK_ACI = -0.95;

function govde(t: number) {
  const a = ara(0.34, -0.08, t);
  return {
    legen: [0, OTURAK_Y + 0.1, -0.12] as V3,
    legenAci: [a * 0.7, 0, 0] as V3,
    govdeAci: [a, 0, 0] as V3,
    basAci: [-a * 0.6, 0, 0] as V3,
    kurek: { yuk: ara(0.06, -0.08, t), geri: ara(-0.22, 0.3, t) },
  };
}

export const seatedRow: HareketAnimasyonu = {
  id: 'seated_row',
  anahtarPozlar: { reach: { t: 0 }, pull: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = govde(t);
    const on = topla(omuz(govde(0), d), [0, -0.15, 0.58]);
    const sap = nokta3([0.065, on[1], on[2]], [0.065, 0.76, 0.13], t);
    const poz: Poz = {
      ...g,
      el: ciftEl(kavra(d, omuz(g, d), sap, [0, 1, 0.1], [0.3, -0.7, -1])),
      ayak: ciftAyak({ bilek: BILEK, aci: [AYAK_ACI, 0.1, 0], diz: [0.15, 1, 0.2] }),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    const l = c.avuc.l;
    const r = c.avuc.r;
    const uc: V3 = [0, (l[1] + r[1]) / 2, l[2] + 0.12];
    return [
      kutu([0, OTURAK_Y - 0.04, -0.2], [0.34, 0.08, 0.72]),
      kutu([0, (OTURAK_Y - 0.08) / 2, -0.2], [0.08, OTURAK_Y - 0.08, 0.5], 'metal'),
      // Ayak tabanina paralel basamak
      kutu([0, BILEK[1] - 0.045, BILEK[2] + 0.1], [0.5, 0.03, 0.34], 'ped', [AYAK_ACI, 0, 0]),
      cubuk([l[0], l[1] - 0.06, l[2]], [l[0], l[1] + 0.06, l[2]], 0.014),
      cubuk([r[0], r[1] - 0.06, r[2]], [r[0], r[1] + 0.06, r[2]], 0.014),
      cubuk(l, uc, 0.01),
      cubuk(r, uc, 0.01),
      { tur: 'kablo', bas: uc, son: MAKARA },
      kutu([0, 0.85, MAKARA[2] + 0.06], [0.14, 1.7, 0.12], 'metal'),
    ];
  },
  iz: (c) => [0, c.avuc.l[1], c.avuc.l[2]],
  kamera: { hedef: [0, 0.75, 0.2], uzaklik: 3.1, genis: 0.85 },
  baslangic:
    'Ayaklar basamakta, dizler hafif kırık. Gövde kalçadan biraz önde, sırt düz; kollar uzun, kürek kemikleri ileri salınmış.',
  bitis:
    'Gövde dik, göğüs açık. Dirsekler gövdeye yakın geride, tutamaç göbek hizasında, kürekler birbirine sıkışmış.',
};

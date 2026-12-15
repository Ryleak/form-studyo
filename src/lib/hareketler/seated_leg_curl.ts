// Seated leg curl: uyluk pedle kilitli, yalniz diz bukulur; topuk silindiri koltugun altina ceker.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, kavra } from '../iskelet';
import { type V3, topla } from '../vektor';
import { bacakYon, ciftAyak, ciftEl, cubuk, kalca, kutu, omuz, oturak, yanYon } from './ortak';

const OTURAK_Y = 0.66;
const UYLUK = 1.5;
const GOVDE = {
  legen: [0, OTURAK_Y + 0.1, -0.05] as V3,
  legenAci: [0.05, 0, 0] as V3,
  govdeAci: [0.2, 0, 0] as V3,
  basAci: [-0.1, 0, 0] as V3,
  kurek: { yuk: -0.06, geri: 0.1 },
};
const TUTAMAC: V3 = [0.2, OTURAK_Y + 0.27, 0.27];

export const seatedLegCurl: HareketAnimasyonu = {
  id: 'seated_leg_curl',
  anahtarPozlar: { open: { b: 1.36 }, curled: { b: -0.5 } },
  ayakSabit: false,
  poz(p, d) {
    const b = p['b'] ?? 0;
    const poz: Poz = {
      ...GOVDE,
      el: ciftEl(kavra(d, omuz(GOVDE, d), TUTAMAC, [-0.2, 0.9, 0.3], [0.5, -0.6, -1])),
      // Ayak ucu hafif cekik: ayak baldirla birlikte doner.
      ayak: ciftAyak(bacakYon(d, kalca(GOVDE, d), yanYon(UYLUK), yanYon(b), [-b - 0.1, 0, 0])),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c, p) {
    const b = p['b'] ?? 0;
    const diz = c.eklem.calf_l;
    const bilek = c.eklem.foot_l;
    // Silindir topugun arkasinda: baldira dik, arka tarafta.
    const arka: V3 = [0, -Math.sin(b) * 0.095, -Math.cos(b) * 0.095];
    const rulo = topla([0, bilek[1], bilek[2]], arka);
    const kol = 0.3;
    return [
      ...oturak(OTURAK_Y, -0.03, { n: [0, OTURAK_Y + 0.45, -0.18], aci: 0.12 }),
      { tur: 'silindir', merkez: rulo, yon: [1, 0, 0], boy: 0.36, yaricap: 0.045, renk: 'ped' },
      cubuk([kol, diz[1], diz[2]], [kol, rulo[1], rulo[2]], 0.018),
      cubuk([0.16, rulo[1], rulo[2]], [kol, rulo[1], rulo[2]], 0.014),
      // Uyluk pedi dizin hemen ustunde, tutamaclar ona bagli.
      {
        tur: 'silindir',
        merkez: [0, diz[1] + 0.135, diz[2] - 0.1],
        yon: [1, 0, 0],
        boy: 0.42,
        yaricap: 0.05,
        renk: 'ped',
      },
      cubuk([0.2, TUTAMAC[1] - 0.08, 0.25], [0.2, TUTAMAC[1] + 0.07, 0.3], 0.014),
      cubuk([-0.2, TUTAMAC[1] - 0.08, 0.25], [-0.2, TUTAMAC[1] + 0.07, 0.3], 0.014),
      kutu([kol, diz[1] / 2, diz[2]], [0.05, diz[1], 0.08], 'metal'),
    ];
  },
  kamera: { hedef: [0, 0.8, 0.15], uzaklik: 3 },
  baslangic:
    'Dik otur, gövde hafif önde, uyluklar pedin altında kilitli. Bacaklar önde neredeyse düz, silindir topuğun hemen üstünde.',
  bitis:
    'Dizler 110° kadar bükülmüş, topuklar koltuğun altına çekilmiş. Kalça koltuktan kalkmamış, gövde hâlâ hafif önde.',
};

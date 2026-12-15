// Leg extension: kalca koltukta kilitli, baldir dizden one acilir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, kavra } from '../iskelet';
import { type V3, topla } from '../vektor';
import { bacakYon, ciftAyak, ciftEl, cubuk, kalca, kutu, omuz, oturak, yanYon } from './ortak';

const OTURAK_Y = 0.58;
const GOVDE = {
  legen: [0, OTURAK_Y + 0.1, -0.05] as V3,
  legenAci: [-0.16, 0, 0] as V3,
  govdeAci: [-0.22, 0, 0] as V3,
  basAci: [0.2, 0, 0] as V3,
  kurek: { yuk: -0.08, geri: 0.12 },
};
const TUTAMAC: V3 = [0.27, OTURAK_Y + 0.03, 0.02];

export const legExtension: HareketAnimasyonu = {
  id: 'leg_extension',
  anahtarPozlar: { bot: { b: -0.2 }, top: { b: 1.42 } },
  ayakSabit: false,
  poz(p, d) {
    const b = p['b'] ?? 0;
    const poz: Poz = {
      ...GOVDE,
      el: ciftEl(kavra(d, omuz(GOVDE, d), TUTAMAC, [0, 0.1, 1], [0.5, 0, -1])),
      ayak: ciftAyak(bacakYon(d, kalca(GOVDE, d), yanYon(1.5), yanYon(b), [-b, 0.05, 0])),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c, p) {
    const b = p['b'] ?? 0;
    const diz = c.eklem.calf_l;
    const bilek = c.eklem.foot_l;
    // Silindir ayak bileginin onunde, ayak sirtinin hemen ustunde.
    const yukari: V3 = [0, Math.cos(b) * 0.06, -Math.sin(b) * 0.06];
    const on: V3 = [0, Math.sin(b) * 0.09, Math.cos(b) * 0.09];
    const rulo = topla(topla([0, bilek[1], bilek[2]], on), yukari);
    const kol = 0.28;
    return [
      ...oturak(OTURAK_Y, 0, { n: [0, OTURAK_Y + 0.42, -0.27], aci: -0.2 }),
      { tur: 'silindir', merkez: rulo, yon: [1, 0, 0], boy: 0.36, yaricap: 0.045, renk: 'ped' },
      cubuk([kol, diz[1], diz[2]], [kol, rulo[1], rulo[2]], 0.018),
      cubuk([0.16, rulo[1], rulo[2]], [kol, rulo[1], rulo[2]], 0.014),
      cubuk([0.27, TUTAMAC[1], -0.09], [0.27, TUTAMAC[1], 0.12], 0.014),
      cubuk([-0.27, TUTAMAC[1], -0.09], [-0.27, TUTAMAC[1], 0.12], 0.014),
      kutu([kol, diz[1] / 2, diz[2]], [0.05, diz[1], 0.08], 'metal'),
    ];
  },
  kamera: { hedef: [0, 0.75, 0.15], uzaklik: 3 },
  baslangic:
    'Sırt koltuğa yaslı, eller yan tutamaçta, kalça kilitli. Dizler 90° ya da biraz fazla bükülü, silindir ayak bileğinin önünde.',
  bitis: 'Bacaklar tam düz, ön bacak sıkılı. Kalça koltuktan kalkmamış, gövde yaslı kalmış.',
};

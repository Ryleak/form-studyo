// Cable crunch: diz ustu, kalca sabit; yalniz omurga kaburgadan legene dogru yuvarlanir.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, govdeNoktasi, govdeZinciri, kavra } from '../iskelet';
import { type V3, dondur, qAci } from '../vektor';
import {
  ara,
  bacakYon,
  ciftAyak,
  ciftEl,
  halat,
  istasyon,
  kalca,
  kutu,
  omuz,
  yanYon,
} from './ortak';

const MAKARA: V3 = [0, 1.95, 0.62];

export const cableCrunch: HareketAnimasyonu = {
  id: 'cable_crunch',
  anahtarPozlar: { open: { t: 0 }, flex: { t: 1 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = {
      legen: [0, 0.52, -0.12] as V3,
      legenAci: [0.42, 0, 0] as V3,
      govdeAci: [ara(0.3, 1.95, t), 0, 0] as V3,
      basAci: [ara(0, 0.5, t), 0, 0] as V3,
      kurek: { yuk: 0.08, geri: -0.12 },
    };
    const q = qAci(g.govdeAci);
    // Eller bastan hic ayrilmaz: halat alnin iki yaninda sabit.
    const sap = govdeNoktasi(govdeZinciri(g, d), g, [0.15, ara(0.4, 0.36, t), ara(0.16, 0.27, t)]);
    const poz: Poz = {
      ...g,
      el: ciftEl(
        kavra(d, omuz(g, d), sap, dondur(q, [0, -0.35, -1]), dondur(q, [0.45, -1, 0.5]), 0.05),
      ),
      ayak: ciftAyak(bacakYon(d, kalca(g, d), yanYon(0.22), [0.02, 0.03, -1], [2.75, 0, 0])),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    return [
      kutu([0, 0.012, -0.2], [0.62, 0.024, 1.05]),
      ...halat(c.avuc.l, c.avuc.r, MAKARA, 0.2),
      ...istasyon(MAKARA, 0.95),
    ];
  },
  kamera: { hedef: [0, 0.75, 0.1], uzaklik: 3.5, genis: 0.8 },
  baslangic:
    'Dizüstü, kalça dizlerin biraz gerisinde. Halat başın iki yanında, sırt uzun, karın gerili.',
  bitis:
    'Kaburgalar leğen kemiğine yaklaşmış, sırt C harfi gibi yuvarlak. Kalça aynı yerde: topuklara oturmamış.',
};

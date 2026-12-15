// Oturarak dambil press: altta on kol dikey ve dirsek 30 derece onde, ustte dambil omzun ustunde.
import type { HareketAnimasyonu } from '../hareket';
import { type Poz, kavra } from '../iskelet';
import { type V3, topla } from '../vektor';
import { ara, ayakY, ciftAyak, ciftEl, dambillar, nokta3, omuz, oturak } from './ortak';

const OTURAK_Y = 0.46;
const EGIM = -0.12;

const govde = (t: number) => ({
  legen: [0, OTURAK_Y + 0.1, -0.02] as V3,
  legenAci: [EGIM, 0, 0] as V3,
  govdeAci: [EGIM, 0, 0] as V3,
  basAci: [0.1, 0, 0] as V3,
  kurek: { yuk: ara(0.02, 0.3, t), geri: ara(0.1, 0, t) },
});

export const shoulderPress: HareketAnimasyonu = {
  id: 'shoulder_press',
  anahtarPozlar: { top: { t: 1 }, bot: { t: 0 } },
  poz(p, d) {
    const t = p['t'] ?? 0;
    const g = govde(t);
    const alt = topla(omuz(govde(0), d), [0.23, 0.23, 0.13]);
    const ust = topla(omuz(govde(1), d), [0.02, 0.61, 0.03]);
    const sap = nokta3(alt, ust, t);
    const yay = Math.sin(Math.PI * t) * 0.03;
    const poz: Poz = {
      ...g,
      el: ciftEl(
        kavra(
          d,
          omuz(g, d),
          [sap[0] + yay, sap[1], sap[2]],
          [-1, 0, 0.12],
          nokta3([0.8, -0.8, 0.45], [1, 0, 0.5], t),
          0.05,
        ),
      ),
      ayak: ciftAyak({ bilek: [0.18, ayakY(d), 0.4], aci: [0, 0.2, 0], diz: [0.25, 1, 0.7] }),
      kavrama: 1,
    };
    return poz;
  },
  ekipman(c) {
    return [
      ...oturak(OTURAK_Y, 0.02, { n: [0, OTURAK_Y + 0.42, -0.2], aci: EGIM }),
      ...dambillar(c),
    ];
  },
  iz: (c) => c.avuc.l,
  kamera: { hedef: [0, 1, 0], uzaklik: 3.7 },
  baslangic:
    'Sırt ve bel sehpada, ayaklar yerde. Dambıllar başın üstünde, bilek, dirsek ve omuz üst üste; kaburgalar kapalı.',
  bitis:
    'Dambıllar kulak hizasında, ön kollar yere dik. Dirsekler tam yanda değil, 30° kadar önde. Bel sehpadan ayrılmamış.',
};
